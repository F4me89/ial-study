import { useCallback, useEffect, useRef, useState } from "react";
import { encodePoints, PAGE_SIZES, type BBox, type InkTool } from "@shared/ink";
import type { PageKind } from "@shared/constants";
import type { SyncOp } from "@shared/sync";
import { api, ApiError } from "../../lib/api";
import { loadLocalDocument, storeBundle, type LocalDoc, type LocalPage, type LocalStroke } from "../../lib/db";
import { enqueue } from "../../lib/sync";
import { uuid } from "../../lib/uuid";
import type { DocumentBundle } from "../../lib/types";
import { geometry, sortKeyAfter, splitOutside, touchesRect } from "./inkModel";

// State of one workspace document. Every change is written to the device first (with the
// operation that will reproduce it on the server) and then shown; the sync queue sends it on.

export type DocMeta = LocalDoc["meta"];

interface Ref {
  id: string;
  pageId: string;
}

type Action = { kind: "strokes"; created: Ref[]; deleted: Ref[] } | { kind: "page"; pageId: string; added: boolean };

export interface LoadedDoc {
  meta: DocMeta;
  /** "device" when the server could not be reached and the copy on this device is shown. */
  source: "server" | "device";
  cachedAt: number | null;
}

const MAX_IDS_PER_OP = 5000;
const UNDO_LIMIT = 200;

function byCreated(a: LocalStroke, b: LocalStroke) {
  return a.createdAt - b.createdAt;
}

export function useInkDocument(documentId: string) {
  const [loaded, setLoaded] = useState<LoadedDoc | null>(null);
  const [error, setError] = useState<unknown>(null);
  const pagesRef = useRef<LocalPage[]>([]);
  const [pages, setPagesState] = useState<LocalPage[]>([]);
  const strokesRef = useRef<Record<string, LocalStroke[]>>({});
  const [strokes, setStrokesState] = useState<Record<string, LocalStroke[]>>({});
  const undoStack = useRef<Action[]>([]);
  const redoStack = useRef<Action[]>([]);
  const [history, setHistory] = useState({ undo: 0, redo: 0 });
  const lastTs = useRef(0);

  const setPages = (next: LocalPage[]) => {
    pagesRef.current = next;
    setPagesState(next);
  };
  const setStrokes = (next: Record<string, LocalStroke[]>) => {
    strokesRef.current = next;
    setStrokesState(next);
  };
  const refreshHistory = () => setHistory({ undo: undoStack.current.length, redo: redoStack.current.length });

  useEffect(() => {
    let alive = true;
    setLoaded(null);
    setError(null);
    undoStack.current = [];
    redoStack.current = [];
    refreshHistory();
    void (async () => {
      // Opening also links a paper to questions indexed since it was started.
      await api.post(`/api/documents/${documentId}/open`).catch(() => undefined);
      let result: { pages: LocalPage[]; strokes: LocalStroke[]; meta: DocMeta; source: "server" | "device"; cachedAt: number | null };
      try {
        const bundle = await api.get<DocumentBundle>(`/api/documents/${documentId}`);
        result = { ...(await storeBundle(bundle)), source: "server", cachedAt: null };
      } catch (err) {
        if (!(err instanceof ApiError && err.isNetwork)) throw err;
        const local = await loadLocalDocument(documentId);
        if (!local) throw new Error("This document has not been opened on this device before, and the server cannot be reached. Connect to the internet and open it again.");
        result = { ...local, source: "device" };
      }
      if (!alive) return;
      const grouped: Record<string, LocalStroke[]> = {};
      for (const s of result.strokes) (grouped[s.pageId] ??= []).push(s);
      for (const list of Object.values(grouped)) list.sort(byCreated);
      setPages([...result.pages].sort((a, b) => a.sortKey - b.sortKey));
      setStrokes(grouped);
      setLoaded({ meta: result.meta, source: result.source, cachedAt: result.cachedAt });
    })().catch((err) => {
      if (alive) setError(err);
    });
    return () => {
      alive = false;
    };
  }, [documentId]);

  const nextTs = () => {
    const t = Math.max(Date.now(), lastTs.current + 1);
    lastTs.current = t;
    return t;
  };

  /** Shows changed strokes, keeping each page's strokes in drawing order. */
  const putStrokes = (records: LocalStroke[]) => {
    if (!records.length) return;
    const next = { ...strokesRef.current };
    const touched = new Map<string, LocalStroke[]>();
    for (const s of records) {
      let list = touched.get(s.pageId);
      if (!list) {
        list = [...(next[s.pageId] ?? [])];
        touched.set(s.pageId, list);
      }
      const i = list.findIndex((x) => x.id === s.id);
      if (i >= 0) list[i] = s;
      else {
        const sorted = !list.length || list[list.length - 1].createdAt <= s.createdAt;
        list.push(s);
        if (!sorted) list.sort(byCreated);
      }
    }
    for (const [pageId, list] of touched) next[pageId] = list;
    setStrokes(next);
  };

  const record = (ops: SyncOp[], changed: LocalStroke[], changedPages?: LocalPage[]) => {
    if (!ops.length) return;
    void enqueue(documentId, ops, { strokes: changed, pages: changedPages });
  };

  const find = (r: Ref) => strokesRef.current[r.pageId]?.find((s) => s.id === r.id);

  /** Marks strokes deleted or restored, returning the operations and the updated records. */
  const flip = (refs: Ref[], deleted: boolean, ts: number): { ops: SyncOp[]; records: LocalStroke[] } => {
    const records = refs
      .map(find)
      .filter((s): s is LocalStroke => Boolean(s))
      .map((s) => ({ ...s, deleted, stateTs: ts }));
    const ops: SyncOp[] = [];
    for (let i = 0; i < records.length; i += MAX_IDS_PER_OP) {
      ops.push({ opId: uuid(), kind: deleted ? "stroke.delete" : "stroke.restore", documentId, ts, strokeIds: records.slice(i, i + MAX_IDS_PER_OP).map((r) => r.id) });
    }
    return { ops, records };
  };

  const pushUndo = (a: Action) => {
    undoStack.current.push(a);
    if (undoStack.current.length > UNDO_LIMIT) undoStack.current.shift();
    redoStack.current = [];
    refreshHistory();
  };

  const newStroke = (pageId: string, pts: number[], tool: InkTool, color: string, width: number, createdAt: number, ts: number): { op: SyncOp; record: LocalStroke } => {
    const id = uuid();
    const points = encodePoints(pts);
    return {
      op: { opId: uuid(), kind: "stroke.add", documentId, ts, stroke: { id, pageId, tool, color, width, points, createdAt } },
      record: { id, documentId, pageId, tool, color, width, points, createdAt, deleted: false, stateTs: ts },
    };
  };

  const addStroke = useCallback(
    (pageId: string, pts: number[], tool: InkTool, color: string, width: number) => {
      const ts = nextTs();
      const { op, record: s } = newStroke(pageId, pts, tool, color, width, Date.now(), ts);
      record([op], [s]);
      putStrokes([s]);
      pushUndo({ kind: "strokes", created: [{ id: s.id, pageId }], deleted: [] });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [documentId],
  );

  const eraseStrokes = useCallback(
    (pageId: string, ids: string[]) => {
      const refs = ids.map((id) => ({ id, pageId }));
      const { ops, records } = flip(refs, true, nextTs());
      record(ops, records);
      putStrokes(records);
      pushUndo({ kind: "strokes", created: [], deleted: refs });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [documentId],
  );

  /** Clears the part of every stroke inside a rectangle; the parts outside are kept as new strokes. */
  const eraseArea = useCallback(
    (pageId: string, rect: BBox) => {
      const ts = nextTs();
      const removed: LocalStroke[] = [];
      const added: LocalStroke[] = [];
      const ops: SyncOp[] = [];
      for (const s of strokesRef.current[pageId] ?? []) {
        if (s.deleted) continue;
        const g = geometry(s);
        if (g.bbox.maxX < rect.minX || g.bbox.minX > rect.maxX || g.bbox.maxY < rect.minY || g.bbox.minY > rect.maxY) continue;
        if (!touchesRect(g.pts, rect)) continue;
        removed.push(s);
        for (const run of splitOutside(g.pts, rect)) {
          const piece = newStroke(pageId, run, s.tool, s.color, s.width, s.createdAt, ts);
          ops.push(piece.op);
          added.push(piece.record);
        }
      }
      if (!removed.length) return 0;
      const del = flip(
        removed.map((s) => ({ id: s.id, pageId })),
        true,
        ts,
      );
      record([...ops, ...del.ops], [...added, ...del.records]);
      putStrokes([...added, ...del.records]);
      pushUndo({ kind: "strokes", created: added.map((s) => ({ id: s.id, pageId })), deleted: removed.map((s) => ({ id: s.id, pageId })) });
      return removed.length;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [documentId],
  );

  const clearPage = useCallback(
    (pageId: string) => {
      const ids = (strokesRef.current[pageId] ?? []).filter((s) => !s.deleted).map((s) => s.id);
      if (ids.length) eraseStrokes(pageId, ids);
      return ids.length;
    },
    [eraseStrokes],
  );

  const setPageDeleted = (pageId: string, deleted: boolean, ts: number) => {
    const page = pagesRef.current.find((p) => p.id === pageId);
    if (!page) return;
    const updated: LocalPage = { ...page, deletedAt: deleted ? new Date(ts).toISOString() : null };
    record([{ opId: uuid(), kind: deleted ? "page.delete" : "page.restore", documentId, ts, pageId }], [], [updated]);
    setPages(pagesRef.current.map((p) => (p.id === pageId ? updated : p)));
  };

  const applyAction = (a: Action, inverse: boolean) => {
    const ts = nextTs();
    if (a.kind === "page") {
      // Undoing an added page removes it; undoing a removal brings the page back.
      setPageDeleted(a.pageId, inverse === a.added, ts);
      return;
    }
    const hide = flip(inverse ? a.created : a.deleted, true, ts);
    const show = flip(inverse ? a.deleted : a.created, false, ts);
    record([...hide.ops, ...show.ops], [...hide.records, ...show.records]);
    putStrokes([...hide.records, ...show.records]);
  };

  const undo = useCallback(() => {
    const a = undoStack.current.pop();
    if (!a) return;
    applyAction(a, true);
    redoStack.current.push(a);
    refreshHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documentId]);

  const redo = useCallback(() => {
    const a = redoStack.current.pop();
    if (!a) return;
    applyAction(a, false);
    undoStack.current.push(a);
    refreshHistory();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [documentId]);

  /** Adds an answer page after another page and returns its id. */
  const addPage = useCallback(
    (afterPageId: string | null, kind: Extract<PageKind, "lined" | "grid" | "blank">, label: string, questionId: string | null) => {
      const sorted = pagesRef.current;
      const idx = afterPageId ? sorted.findIndex((p) => p.id === afterPageId) : sorted.length - 1;
      const ts = nextTs();
      const page: LocalPage = {
        id: uuid(),
        documentId,
        kind,
        fileId: null,
        pdfPage: null,
        questionId,
        label,
        width: PAGE_SIZES.A4.width,
        height: PAGE_SIZES.A4.height,
        sortKey: sortKeyAfter(sorted, idx),
        createdAt: new Date(ts).toISOString(),
        deletedAt: null,
      };
      record(
        [{ opId: uuid(), kind: "page.add", documentId, ts, page: { id: page.id, kind, label, questionId, width: page.width, height: page.height, sortKey: page.sortKey } }],
        [],
        [page],
      );
      setPages([...sorted, page].sort((a, b) => a.sortKey - b.sortKey));
      pushUndo({ kind: "page", pageId: page.id, added: true });
      return page.id;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [documentId],
  );

  const deletePage = useCallback(
    (pageId: string) => {
      setPageDeleted(pageId, true, nextTs());
      pushUndo({ kind: "page", pageId, added: false });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [documentId],
  );

  const saveTimer = useCallback(
    (elapsedSec: number) => {
      void enqueue(documentId, [{ opId: uuid(), kind: "document.timer", documentId, ts: nextTs(), elapsedSec: Math.floor(elapsedSec) }], { timerElapsedSec: Math.floor(elapsedSec) });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [documentId],
  );

  const getStrokes = useCallback((pageId: string) => (strokesRef.current[pageId] ?? []).filter((s) => !s.deleted), []);

  return {
    loaded,
    error,
    /** All pages in order, including ones deleted in this visit (so they can be restored). */
    pages,
    strokes,
    canUndo: history.undo > 0,
    canRedo: history.redo > 0,
    addStroke,
    eraseStrokes,
    eraseArea,
    clearPage,
    undo,
    redo,
    addPage,
    deletePage,
    saveTimer,
    getStrokes,
  };
}
