import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import clsx from "clsx";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  Eraser,
  FilePlus2,
  Hand,
  Highlighter,
  Maximize2,
  Minimize2,
  Minus,
  MoreHorizontal,
  PenLine,
  Plus,
  Redo2,
  ScanLine,
  Send,
  Sparkles,
  SquareDashed,
  Trash2,
  Undo2,
} from "lucide-react";
import type { BBox, InkTool } from "@shared/ink";
import { questionAt } from "@shared/booklet";
import { madBookletNamed } from "@shared/madasmaths";
import { EXAM_CONDITION_MODES, WORKSPACE_MODE_LABELS, type WorkspaceMode } from "@shared/constants";
import { api, errorMessage, qs, uploadFile } from "../../lib/api";
import type { BookletDetail } from "../../lib/types";
import { MarkPanel } from "../booklets/MarkPanel";
import { addedPages, openBooklet, workingPictures, type BookletItem, type Paper } from "../booklets/pictures";
import { MarkButton, type Latest } from "../booklets/status";
import { useMarking, type Answer } from "../booklets/useMarking";
import { updateLocalDocMeta, type LocalPage } from "../../lib/db";
import { loadPdf, type PDFDocumentProxy } from "../../lib/pdf";
import { useSettings } from "../../lib/queries";
import { useScreenContext, useUi } from "../../lib/store";
import { useSync, waitForSync } from "../../lib/sync";
import { usePinchZoom } from "../../lib/usePinchZoom";
import { fmtDateTime, plural } from "../../lib/format";
import { Button, ErrorNote, IconButton, Modal, Notice, PageLoading, Spinner, Textarea } from "../../components/ui";
import { SyncIndicator } from "../../components/SyncIndicator";
import { InkPage, type InputPrefs, type PageQuestion, type PenSettings, type Tool } from "./InkPage";
import { clearGeometryCache } from "./inkModel";
import { canvasToJpeg, drawPage, IMAGE_WIDTH_PX } from "./rasterise";
import { DEFAULT_INK_COLOR, DEFAULT_PEN_WIDTH, HIGHLIGHTER_COLORS, INK_COLORS, PEN_WIDTHS } from "./presets";
import { useInkDocument, type DocMeta, type LoadedDoc } from "./useInkDocument";
import { openApiFile } from "../../lib/download";

type DocQuestion = DocMeta["questions"][number];
type AnswerKind = "lined" | "grid" | "blank";

const GAP = 16;
const MAX_FIT_WIDTH = 1000;
const TIMER_SAVE_EVERY_SEC = 30;
const FINGER_KEY = "ink.drawWithFinger";
const NO_ANSWER: Answer = { typed: "", whole: false };

/** What follows a question in the list: its marks, or a booklet's stars. */
const weight = (q: DocQuestion) => (q.layout ? (q.layout.stars ? ` (${q.layout.stars})` : "") : q.marks != null ? ` (${q.marks})` : "");

function questionLabel(q: DocQuestion) {
  return q.questionNumber ? `Question ${q.questionNumber}` : q.title;
}

function clock(sec: number) {
  const s = Math.max(0, Math.floor(Math.abs(sec)));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${r}` : `${m}:${r}`;
}

/** Pages that hold a question's answer: its PDF pages (by page range) and its own answer pages. */
function pagesForQuestion(q: DocQuestion, pages: LocalPage[], paperFileId: string | null): LocalPage[] {
  return pages.filter((p) => {
    if (p.deletedAt) return false;
    if (p.kind === "pdf" && paperFileId && p.fileId === paperFileId && q.pageStart != null && q.pageEnd != null && p.pdfPage != null) {
      return p.pdfPage >= q.pageStart && p.pdfPage <= q.pageEnd;
    }
    return p.questionId === q.id;
  });
}

export function WorkspacePage() {
  const { documentId = "" } = useParams();
  const doc = useInkDocument(documentId);
  if (doc.error) {
    return (
      <div className="p-6">
        <ErrorNote error={doc.error} retry={() => location.reload()} />
        <Link to="/" className="mt-4 inline-block text-sm text-indigo-700 underline dark:text-indigo-300">
          Back to the dashboard
        </Link>
      </div>
    );
  }
  if (!doc.loaded) return <PageLoading />;
  return <Workspace key={documentId} documentId={documentId} doc={doc} loaded={doc.loaded} />;
}

function Workspace({ documentId, doc, loaded }: { documentId: string; doc: ReturnType<typeof useInkDocument>; loaded: LoadedDoc }) {
  const navigate = useNavigate();
  const { meta, source, cachedAt } = loaded;
  const document_ = meta.document;
  const mode = document_.mode as WorkspaceMode;
  const examConditions = EXAM_CONDITION_MODES.includes(mode);
  const paperFileId = meta.resource?.fileId ?? null;
  const [submitted, setSubmitted] = useState(document_.status !== "in_progress");
  const readOnly = submitted;
  const settings = useSettings().data;
  const { focusMode, setFocusMode, setTutorOpen, toggleTutor, tutorOpen, setCaptureWorking, setShareQuestion } = useUi();

  // ------------------------------------------------------------------ tools
  const [penChoice, setPenChoice] = useState<Partial<PenSettings>>({});
  // Kept as one stable object so pages only redraw when a setting really changes.
  const pen = useMemo<PenSettings>(
    () => ({
      tool: penChoice.tool ?? "pen",
      color: penChoice.color ?? settings?.["ink.defaultColor"] ?? DEFAULT_INK_COLOR,
      width: penChoice.width ?? settings?.["ink.defaultWidth"] ?? DEFAULT_PEN_WIDTH,
      highlighterColor: penChoice.highlighterColor ?? HIGHLIGHTER_COLORS[0].value,
    }),
    [penChoice, settings],
  );
  const setPen = (change: Partial<PenSettings>) => setPenChoice((c) => ({ ...c, ...change }));
  const [drawWithFinger, setDrawWithFinger] = useState(() => {
    try {
      return localStorage.getItem(FINGER_KEY) === "1";
    } catch {
      return false;
    }
  });
  const toggleFinger = () => {
    setDrawWithFinger((v) => {
      try {
        localStorage.setItem(FINGER_KEY, v ? "0" : "1");
      } catch {
        // not stored: applies to this visit only
      }
      return !v;
    });
  };
  const input: InputPrefs = useMemo(() => ({ drawWithFinger, palmRejection: settings?.["ink.palmRejection"] ?? true }), [drawWithFinger, settings]);

  // ------------------------------------------------------------------ pages and layout
  const visiblePages = useMemo(() => doc.pages.filter((p) => !p.deletedAt), [doc.pages]);
  const qById = useMemo(() => new Map(meta.questions.map((q) => [q.id, q])), [meta.questions]);
  const pageQuestions = useMemo(() => {
    const out = new Map<string, PageQuestion>();
    for (const p of visiblePages) {
      const q = p.kind === "question" && p.questionId ? qById.get(p.questionId) : undefined;
      if (q) out.set(p.id, { title: questionLabel(q), contentMd: q.contentMd, source: q.source, marks: q.marks });
    }
    return out;
  }, [visiblePages, qById]);
  // A MadAsMaths booklet: questions sit in bands on shared pages and are marked one at a time.
  const isBooklet = document_.kind === "booklet";
  const booklet = useMemo(() => (isBooklet ? openBooklet(meta.questions) : null), [isBooklet, meta.questions]);
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const slots = useRef(new Map<string, HTMLElement>());
  const [fitWidth, setFitWidth] = useState(0);
  const [zoom, setZoom] = useState(1);
  const zoomBy = usePinchZoom(scroller, content, { zoom, setZoom, min: 0.5, max: 4 });
  const pageWidth = Math.round(fitWidth * zoom);

  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => setFitWidth(Math.max(240, Math.min(MAX_FIT_WIDTH, el.clientWidth - 2 * GAP)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const [currentId, setCurrentId] = useState<string | null>(visiblePages[0]?.id ?? null);
  /** The booklet question level with the reader's eye: pages there hold several. */
  const [bandId, setBandId] = useState<string | null>(booklet?.questions[0]?.id ?? null);
  const scrollRaf = useRef(0);
  const onScroll = useCallback(() => {
    if (scrollRaf.current) return;
    scrollRaf.current = requestAnimationFrame(() => {
      scrollRaf.current = 0;
      const el = scroller.current;
      if (!el) return;
      const mid = el.scrollTop + el.clientHeight * 0.35;
      let best: string | null = visiblePages[0]?.id ?? null;
      for (const p of visiblePages) {
        const s = slots.current.get(p.id);
        if (s && s.offsetTop <= mid) best = p.id;
      }
      setCurrentId(best);
      const page = booklet && visiblePages.find((p) => p.id === best);
      const paper = best && slots.current.get(best)?.querySelector(".ink-page")?.getBoundingClientRect();
      if (page && paper) {
        const y = ((el.getBoundingClientRect().top + el.clientHeight * 0.35 - paper.top) * page.width) / paper.width;
        setBandId(page.questionId ?? questionAt(booklet.bands, page.pdfPage ?? 0, y)?.id ?? null);
      }
    });
  }, [visiblePages, booklet]);
  const currentIndex = Math.max(
    0,
    visiblePages.findIndex((p) => p.id === currentId),
  );
  const currentPage = visiblePages[currentIndex] ?? null;
  const currentQuestionId = isBooklet ? bandId : (currentPage?.questionId ?? null);
  const currentQuestion = currentQuestionId ? (qById.get(currentQuestionId) ?? null) : null;

  const scrollToPage = (id: string | undefined, smooth = true) => {
    if (!id) return;
    const s = slots.current.get(id);
    if (s && scroller.current) scroller.current.scrollTo({ top: s.offsetTop - GAP, behavior: smooth ? "smooth" : "auto" });
  };

  /** Brings a question's heading to the top of the screen. */
  const scrollToQuestion = (q: DocQuestion, smooth = true) => {
    const part = q.layout?.parts[0];
    const page = part ? visiblePages.find((p) => p.kind === "pdf" && p.pdfPage === part.page) : undefined;
    if (!part || !page) return scrollToPage(pagesForQuestion(q, visiblePages, paperFileId)[0]?.id, smooth);
    const el = scroller.current;
    const paper = slots.current.get(page.id)?.querySelector(".ink-page")?.getBoundingClientRect();
    if (el && paper) el.scrollTo({ top: el.scrollTop + paper.top - el.getBoundingClientRect().top + (part.top * paper.width) / page.width - GAP, behavior: smooth ? "smooth" : "auto" });
  };

  // Opened at one question, from the booklet's list.
  const [search] = useSearchParams();
  const startAt = useRef(search.get("q"));
  useLayoutEffect(() => {
    const q = startAt.current ? qById.get(startAt.current) : undefined;
    if (!fitWidth || !q) return;
    startAt.current = null;
    scrollToQuestion(q, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fitWidth]);

  // PDF files used by the pages.
  const [pdfs, setPdfs] = useState<Record<string, PDFDocumentProxy | Error>>({});
  const pdfsRef = useRef(pdfs);
  pdfsRef.current = pdfs;
  const fileIds = useMemo(() => [...new Set(doc.pages.filter((p) => p.kind === "pdf" && p.fileId).map((p) => p.fileId as string))], [doc.pages]);
  useEffect(() => {
    for (const id of fileIds) {
      if (id in pdfsRef.current) continue;
      loadPdf(id).then(
        (d) => setPdfs((m) => ({ ...m, [id]: d })),
        (err) => setPdfs((m) => ({ ...m, [id]: new Error(errorMessage(err)) })),
      );
    }
  }, [fileIds]);
  const pdfFor = useCallback(async (page: LocalPage) => {
    if (page.kind !== "pdf" || !page.fileId) return null;
    const known = pdfsRef.current[page.fileId];
    if (known instanceof Error) throw known;
    return known ?? (await loadPdf(page.fileId));
  }, []);

  useEffect(() => () => clearGeometryCache(), []);

  // ------------------------------------------------------------------ marking a booklet
  const paperNow = useRef<Pick<Paper, "booklet" | "pages"> | null>(null);
  paperNow.current = booklet && { booklet, pages: visiblePages };
  const paper = useCallback((): Paper => {
    if (!paperNow.current) throw new Error("This document is not a booklet.");
    return { ...paperNow.current, strokes: doc.getStrokes, pdf: pdfFor };
  }, [doc.getStrokes, pdfFor]);
  const marking = useMarking(documentId, paper);
  const bookletFile = meta.resource?.booklet ? madBookletNamed(meta.resource.booklet)?.file : undefined;
  const standings = useQuery({ queryKey: ["booklet", bookletFile], queryFn: () => api.get<BookletDetail>(`/api/booklet${qs({ file: bookletFile })}`), enabled: Boolean(booklet && bookletFile) });
  const latestOf = useMemo(() => new Map<string, Latest>(standings.data?.questions.map((q) => [q.id, q.latest])), [standings.data]);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const closeMarking = useCallback(() => setMarkingId(null), []);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const beingMarked = markingId ? booklet?.questions.find((q) => q.id === markingId) : undefined;
  /** Questions by the page their heading is on. */
  const headingsOn = useMemo(() => {
    const out = new Map<number, BookletItem[]>();
    for (const q of booklet?.questions ?? []) out.set(q.layout.parts[0]!.page, [...(out.get(q.layout.parts[0]!.page) ?? []), q]);
    return out;
  }, [booklet]);

  // ------------------------------------------------------------------ editing
  const onStroke = useCallback((pageId: string, pts: number[], tool: InkTool, color: string, width: number) => doc.addStroke(pageId, pts, tool, color, width), [doc.addStroke]);
  const onErase = useCallback((pageId: string, ids: string[]) => doc.eraseStrokes(pageId, ids), [doc.eraseStrokes]);
  const onArea = useCallback((pageId: string, rect: BBox) => void doc.eraseArea(pageId, rect), [doc.eraseArea]);

  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const addAnswerPage = (after: LocalPage | null, kind: AnswerKind) => {
    const anchor = after ?? visiblePages.at(-1) ?? null;
    const q = anchor?.questionId ? qById.get(anchor.questionId) : null;
    const id = doc.addPage(anchor?.id ?? null, kind, q ? `Answer: ${questionLabel(q)} (continued)` : "Extra page", q?.id ?? null);
    requestAnimationFrame(() => requestAnimationFrame(() => scrollToPage(id)));
  };
  /** Extra paper for one booklet question, after its last page. */
  const addPageFor = (q: BookletItem, kind: AnswerKind) => {
    const last = addedPages({ pages: visiblePages }, q.id).at(-1) ?? visiblePages.find((p) => p.kind === "pdf" && p.pdfPage === q.layout.parts.at(-1)?.page);
    const id = doc.addPage(last?.id ?? null, kind, `Answer: ${questionLabel(q)} (continued)`, q.id);
    requestAnimationFrame(() => requestAnimationFrame(() => scrollToPage(id)));
  };
  const deletePage = (page: LocalPage) => {
    doc.deletePage(page.id);
    setToast(`${page.label ?? "Page"} deleted.`);
  };

  // Keyboard shortcuts for a keyboard attached to the iPad or a computer.
  useEffect(() => {
    if (readOnly) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) doc.redo();
        else doc.undo();
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        doc.redo();
      } else if (!mod && !e.altKey) {
        const tool = ({ p: "pen", h: "highlighter", e: "eraser", r: "area" } as Record<string, Tool>)[e.key.toLowerCase()];
        if (tool) setPen({ tool });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [readOnly, doc.undo, doc.redo]);

  // Apple Pencil touches would scroll the page; stopping them leaves the pencil for writing.
  useEffect(() => {
    const el = scroller.current;
    if (!el || readOnly) return;
    const stop = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) {
        if ((t as Touch & { touchType?: string }).touchType === "stylus") {
          e.preventDefault();
          return;
        }
      }
    };
    el.addEventListener("touchstart", stop, { passive: false });
    el.addEventListener("touchmove", stop, { passive: false });
    return () => {
      el.removeEventListener("touchstart", stop);
      el.removeEventListener("touchmove", stop);
    };
  }, [readOnly]);

  // Changes kept only in memory (device storage failed) would be lost on leaving.
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      const s = useSync.getState();
      if (s.memoryOnly && s.pending > 0) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  // ------------------------------------------------------------------ timer
  const [elapsed, setElapsed] = useState(document_.timerElapsedSec);
  const elapsedRef = useRef(elapsed);
  elapsedRef.current = elapsed;
  const savedElapsed = useRef(document_.timerElapsedSec);
  const saveTimer = doc.saveTimer;
  const persistTimer = useCallback(() => {
    if (elapsedRef.current > savedElapsed.current) {
      savedElapsed.current = elapsedRef.current;
      saveTimer(elapsedRef.current);
    }
  }, [saveTimer]);
  useEffect(() => {
    if (readOnly || isBooklet) return;
    // The clock runs while the document is open and on screen.
    const iv = setInterval(() => {
      if (window.document.visibilityState === "visible") setElapsed((e) => e + 1);
    }, 1000);
    const onHide = () => window.document.visibilityState === "hidden" && persistTimer();
    window.document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", persistTimer);
    return () => {
      clearInterval(iv);
      window.document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", persistTimer);
      persistTimer();
    };
  }, [readOnly, isBooklet, persistTimer]);
  useEffect(() => {
    if (!readOnly && elapsed - savedElapsed.current >= TIMER_SAVE_EVERY_SEC) persistTimer();
  }, [elapsed, readOnly, persistTimer]);
  const limit = document_.timeLimitSec;
  const remaining = limit != null ? limit - elapsed : null;
  const [timeUpSeen, setTimeUpSeen] = useState(remaining != null && remaining <= 0);
  const showTimeUp = !readOnly && remaining != null && remaining <= 0 && !timeUpSeen;

  // ------------------------------------------------------------------ modes, tutor, focus
  useEffect(() => {
    if (mode === "tutor_assisted" && !readOnly) setTutorOpen(true);
    // only when the document opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useScreenContext({
    screen: `Handwriting workspace: ${document_.title}${currentPage?.label ? `, ${currentPage.label}` : ""}`,
    documentId,
    unitId: document_.unitId,
    questionId: currentQuestion?.id ?? null,
    mode,
    note: readOnly ? "This work has been submitted." : examConditions ? "The student chose exam conditions for this document." : null,
  });

  const currentRef = useRef(currentPage);
  currentRef.current = currentPage;
  const questionRef = useRef(currentQuestion);
  questionRef.current = currentQuestion;
  const { savePictures } = marking;
  useEffect(() => {
    if (!isBooklet) return;
    setShareQuestion(async () => {
      const q = questionRef.current;
      if (q?.layout) await savePictures(q as BookletItem);
    });
    return () => setShareQuestion(null);
  }, [isBooklet, setShareQuestion, savePictures]);
  useEffect(() => {
    // Lets the tutor see the page the student is working on, when the student ticks the option.
    setCaptureWorking(async () => {
      const q = questionRef.current;
      if (isBooklet) {
        const canvases = q?.layout ? await workingPictures(paper(), q as BookletItem) : [];
        const ids: string[] = [];
        for (const c of canvases.slice(-3)) ids.push((await uploadFile(await canvasToJpeg(c), "working.jpg")).id);
        return ids;
      }
      const page = currentRef.current;
      if (!page) return [];
      const canvas = await drawPage(page, doc.getStrokes(page.id), IMAGE_WIDTH_PX, await pdfFor(page));
      const f = await uploadFile(await canvasToJpeg(canvas), "working.jpg");
      return [f.id];
    });
    return () => setCaptureWorking(null);
  }, [setCaptureWorking, doc.getStrokes, pdfFor, isBooklet, paper]);

  const toggleFocus = async () => {
    const on = !focusMode;
    setFocusMode(on);
    const root = window.document.documentElement;
    if (on && root.requestFullscreen && window.document.fullscreenEnabled && !window.document.fullscreenElement) await root.requestFullscreen().catch(() => undefined);
    if (!on && window.document.fullscreenElement) await window.document.exitFullscreen().catch(() => undefined);
  };
  useEffect(
    () => () => {
      setFocusMode(false);
      if (window.document.fullscreenElement) void window.document.exitFullscreen().catch(() => undefined);
    },
    [setFocusMode],
  );

  // ------------------------------------------------------------------ export and submit
  const [exporting, setExporting] = useState<string | null>(null);
  const exportPdf = async () => {
    setExporting(null);
    const ok = await waitForSync(documentId, 15000);
    if (!ok) {
      setExporting("Some writing has not reached the server yet, so the PDF would be missing it. Connect to the internet and try again.");
      return;
    }
    await openApiFile(`/api/documents/${documentId}/export.pdf${readOnly ? "?feedback=1" : ""}`, "answers.pdf").catch((e: unknown) => setExporting(e instanceof Error ? e.message : String(e)));
  };

  const [submitOpen, setSubmitOpen] = useState(false);
  const canSubmit = !readOnly && !isBooklet && meta.questions.length > 0;

  const back = () => {
    if (((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0) navigate(-1);
    else navigate(document_.sessionId ? `/sessions/${document_.sessionId}` : meta.resource?.booklet ? `/booklets/${meta.resource.booklet}` : document_.resourceId ? `/papers/${document_.resourceId}` : "/");
  };

  const questionStarts = useMemo(() => {
    return meta.questions.filter((q) => pagesForQuestion(q, visiblePages, paperFileId).length > 0);
  }, [meta.questions, visiblePages, paperFileId]);

  return (
    <div className="flex h-full flex-col bg-slate-100 dark:bg-slate-950">
      {/* Header */}
      <div className="safe-top shrink-0 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <IconButton label="Back" onClick={back}>
            <ArrowLeft className="size-5" />
          </IconButton>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-semibold">{document_.title}</h1>
            <div className="truncate text-xs text-slate-500 dark:text-slate-400">
              {isBooklet ? "MadAsMaths booklet by Dr Trifon Madas" : (WORKSPACE_MODE_LABELS[mode] ?? mode)}
              {!isBooklet && meta.resource && (meta.resource.isOfficial ? " · Official Pearson paper" : " · Your upload")}
            </div>
          </div>
          {!isBooklet && <TimerChip elapsed={elapsed} remaining={remaining} />}
          <SyncIndicator compact />
          <Button size="md" variant={tutorOpen ? "primary" : "secondary"} icon={<Sparkles className="size-4" />} onClick={toggleTutor} aria-pressed={tutorOpen}>
            <span className="hidden sm:inline">Tutor</span>
          </Button>
          <IconButton label={focusMode ? "Leave focus mode" : "Focus mode (hide navigation)"} onClick={() => void toggleFocus()} active={focusMode}>
            {focusMode ? <Minimize2 className="size-5" /> : <Maximize2 className="size-5" />}
          </IconButton>
          {canSubmit && (
            <Button variant="primary" icon={<Send className="size-4" />} onClick={() => setSubmitOpen(true)}>
              Submit
            </Button>
          )}
          {readOnly && (
            <Link to={`/workspace/${documentId}/submitted`} className="rounded-xl bg-indigo-600 px-3 py-2 text-sm font-medium text-white">
              Marking
            </Link>
          )}
        </div>

        {/* Tools */}
        <div className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-2 py-1 dark:border-slate-800">
          {!readOnly && (
            <>
              <IconButton label="Pen (P)" active={pen.tool === "pen"} onClick={() => setPen({ tool: "pen" })}>
                <PenLine className="size-5" />
              </IconButton>
              <IconButton label="Highlighter (H)" active={pen.tool === "highlighter"} onClick={() => setPen({ tool: "highlighter" })}>
                <Highlighter className="size-5" />
              </IconButton>
              <IconButton label="Eraser: removes whole strokes (E)" active={pen.tool === "eraser"} onClick={() => setPen({ tool: "eraser" })}>
                <Eraser className="size-5" />
              </IconButton>
              <IconButton label="Clear an area: drag a box over writing to remove it (R)" active={pen.tool === "area"} onClick={() => setPen({ tool: "area" })}>
                <SquareDashed className="size-5" />
              </IconButton>
              <PenStyle pen={pen} onChange={setPen} />
              <Divider />
              <IconButton label="Undo" onClick={doc.undo} disabled={!doc.canUndo}>
                <Undo2 className="size-5" />
              </IconButton>
              <IconButton label="Redo" onClick={doc.redo} disabled={!doc.canRedo}>
                <Redo2 className="size-5" />
              </IconButton>
              <IconButton label={drawWithFinger ? "Fingers write (two fingers scroll). Tap to scroll with one finger" : "Fingers scroll. Tap to write with a finger"} active={drawWithFinger} onClick={toggleFinger}>
                <Hand className="size-5" />
              </IconButton>
              <Divider />
            </>
          )}
          <IconButton label="Zoom out" onClick={() => zoomBy(1 / 1.25)} disabled={zoom <= 0.5}>
            <Minus className="size-5" />
          </IconButton>
          <span className="w-12 shrink-0 text-center text-sm tabular-nums text-slate-600 dark:text-slate-300">{Math.round(zoom * 100)}%</span>
          <IconButton label="Zoom in" onClick={() => zoomBy(1.25)} disabled={zoom >= 4}>
            <Plus className="size-5" />
          </IconButton>
          <IconButton label="Fit to width" onClick={() => setZoom(1)} active={zoom === 1}>
            <ScanLine className="size-5" />
          </IconButton>
          <Divider />
          <IconButton label="Previous page" onClick={() => scrollToPage(visiblePages[currentIndex - 1]?.id)} disabled={currentIndex <= 0}>
            <ChevronLeft className="size-5" />
          </IconButton>
          <span className="shrink-0 text-center text-sm tabular-nums text-slate-600 dark:text-slate-300">
            {currentIndex + 1} / {visiblePages.length}
          </span>
          <IconButton label="Next page" onClick={() => scrollToPage(visiblePages[currentIndex + 1]?.id)} disabled={currentIndex >= visiblePages.length - 1}>
            <ChevronRight className="size-5" />
          </IconButton>
          {questionStarts.length > 1 && (
            <select
              aria-label="Go to a question"
              className="ml-1 h-10 shrink-0 rounded-xl border border-slate-200 bg-white px-2 text-sm dark:border-slate-700 dark:bg-slate-900"
              value={questionStarts.find((q) => q.id === currentQuestion?.id)?.id ?? ""}
              onChange={(e) => {
                const q = qById.get(e.target.value);
                if (q) scrollToQuestion(q);
              }}
            >
              <option value="" disabled>
                Go to question
              </option>
              {questionStarts.map((q) => (
                <option key={q.id} value={q.id}>
                  {questionLabel(q)}
                  {weight(q)}
                </option>
              ))}
            </select>
          )}
          <span className="flex-1" />
          <MoreMenu
            readOnly={readOnly}
            onExport={() => void exportPdf()}
            onAddPage={(kind) => (currentQuestion?.layout ? addPageFor(currentQuestion as BookletItem, kind) : addAnswerPage(currentPage, kind))}
            addLabel={currentQuestion?.layout ? `for ${questionLabel(currentQuestion).toLowerCase()}` : "after this one"}
            onClearPage={
              currentPage && (doc.strokes[currentPage.id] ?? []).some((s) => !s.deleted)
                ? () => {
                    const n = doc.clearPage(currentPage.id);
                    if (n) setToast(`Cleared ${plural(n, "stroke")} from ${currentPage.label ?? "this page"}. Undo brings them back.`);
                  }
                : null
            }
          />
        </div>
      </div>

      {/* Notices */}
      <div className="shrink-0 px-3 empty:hidden [&>*]:mt-2">
        {source === "device" && (
          <Notice tone="warning">
            You are offline, so this is the copy saved on this device{cachedAt ? ` (from ${fmtDateTime(cachedAt)})` : ""}. Keep writing: your work is saved here and sent to the server when you are back online.
          </Notice>
        )}
        {readOnly && (
          <Notice tone="info">
            You submitted this{document_.submittedAt ? ` on ${fmtDateTime(document_.submittedAt)}` : ""}. The writing can no longer be changed.{" "}
            <Link to={`/workspace/${documentId}/submitted`} className="font-medium underline">
              See the marking
            </Link>
          </Notice>
        )}
        {!readOnly && examConditions && (
          <Notice tone="info">
            Exam conditions. The tutor stays closed unless you open it, and any help you ask for is recorded with your answers.
          </Notice>
        )}
        {!readOnly && document_.kind === "paper" && meta.questions.length === 0 && (
          <Notice tone="warning">
            This paper's questions are not indexed yet, so answers cannot be submitted for marking. Your writing is saved.{" "}
            {document_.resourceId && (
              <Link to={`/papers/${document_.resourceId}`} className="font-medium underline">
                Index the paper or add its questions
              </Link>
            )}
            , then open this paper again.
          </Notice>
        )}
        {!readOnly && document_.kind === "notebook" && <Notice tone="info">This is a notebook: it is saved as you write and has nothing to submit.</Notice>}
        {exporting && <Notice tone="warning">{exporting}</Notice>}
      </div>

      {/* Pages */}
      <div ref={scroller} onScroll={onScroll} className={clsx("ink-viewport relative min-h-0 flex-1 overflow-auto", drawWithFinger && !readOnly && "draw-with-finger")}>
        {fitWidth > 0 && (
          <div ref={content} className="origin-top-left" style={{ padding: GAP, width: pageWidth + 2 * GAP, minWidth: "100%" }}>
            {visiblePages.map((page, i) => {
              const q = page.questionId ? (qById.get(page.questionId) ?? null) : null;
              const deletable = !readOnly && visiblePages.length > 1 && (page.kind === "lined" || page.kind === "grid" || page.kind === "blank");
              return (
                <section
                  key={page.id}
                  ref={(el) => {
                    if (el) slots.current.set(page.id, el);
                    else slots.current.delete(page.id);
                  }}
                  className="mx-auto mb-5"
                  style={{ width: pageWidth }}
                  aria-label={page.label ?? `Page ${i + 1}`}
                >
                  <div className="mb-1 flex min-h-8 items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{page.label ?? `Page ${i + 1}`}</span>
                    {q && page.kind === "pdf" && <span>· {questionLabel(q)}</span>}
                    <span className="flex-1" />
                    {!readOnly && !isBooklet && <AddPageButton onAdd={(kind) => addAnswerPage(page, kind)} />}
                    {deletable && (
                      <button type="button" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-slate-200 dark:hover:bg-slate-800" onClick={() => deletePage(page)}>
                        <Trash2 className="size-3.5" aria-hidden /> Delete page
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <InkPage
                      page={page}
                      strokes={doc.strokes[page.id] ?? EMPTY_STROKES}
                      cssWidth={pageWidth}
                      pdf={page.fileId ? pdfs[page.fileId] : undefined}
                      question={pageQuestions.get(page.id) ?? null}
                      covers={page.kind === "pdf" ? booklet?.covers.get(page.pdfPage ?? 0) : undefined}
                      pen={pen}
                      input={input}
                      readOnly={readOnly}
                      root={scroller}
                      onStroke={onStroke}
                      onErase={onErase}
                      onArea={onArea}
                    />
                    {page.kind === "pdf" &&
                      headingsOn.get(page.pdfPage ?? 0)?.map((b) => (
                        <div key={b.id} className="absolute right-2 flex items-center gap-1.5" style={{ top: Math.max(4, (b.layout.parts[0]!.top * pageWidth) / page.width) }}>
                          <MarkButton label={questionLabel(b)} latest={latestOf.get(b.id) ?? null} job={marking.jobs[b.id]} onClick={() => setMarkingId(b.id)} />
                          <button
                            type="button"
                            aria-label={`Add a page for ${questionLabel(b).toLowerCase()}`}
                            title="Add a page"
                            className="inline-flex size-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm"
                            onClick={() => addPageFor(b, "lined")}
                          >
                            <FilePlus2 className="size-4" aria-hidden />
                          </button>
                        </div>
                      ))}
                  </div>
                </section>
              );
            })}
            {!readOnly && !isBooklet && (
              <div className="mx-auto flex justify-center pb-10" style={{ width: pageWidth }}>
                <Button icon={<FilePlus2 className="size-4" />} onClick={() => addAnswerPage(null, "lined")}>
                  Add a page at the end
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4">
          <div className="pointer-events-auto flex items-center gap-3 rounded-2xl bg-slate-900 px-4 py-2.5 text-sm text-white shadow-lg">
            {toast}
            {doc.canUndo && (
              <button
                type="button"
                className="font-semibold text-indigo-300"
                onClick={() => {
                  doc.undo();
                  setToast(null);
                }}
              >
                Undo
              </button>
            )}
          </div>
        </div>
      )}

      <Modal
        open={showTimeUp}
        onClose={() => setTimeUpSeen(true)}
        title="Time is up"
        footer={
          <>
            <Button onClick={() => setTimeUpSeen(true)}>Keep writing</Button>
            {canSubmit && (
              <Button
                variant="primary"
                onClick={() => {
                  setTimeUpSeen(true);
                  setSubmitOpen(true);
                }}
              >
                Submit now
              </Button>
            )}
          </>
        }
      >
        <p className="text-sm">The time for this paper has run out. In the exam you would stop writing now. If you keep going, the extra time is recorded with your answers.</p>
      </Modal>

      {beingMarked && (
        <MarkPanel
          key={beingMarked.id}
          q={beingMarked}
          latest={latestOf.get(beingMarked.id) ?? null}
          marking={marking}
          paper={paper}
          answer={answers[beingMarked.id] ?? NO_ANSWER}
          onAnswer={(a) => setAnswers((all) => ({ ...all, [beingMarked.id]: a }))}
          onClose={closeMarking}
        />
      )}

      {submitOpen && (
        <SubmitDialog
          documentId={documentId}
          questions={meta.questions}
          pages={visiblePages}
          paperFileId={paperFileId}
          hasInk={(pageId) => (doc.strokes[pageId] ?? []).some((s) => !s.deleted)}
          getStrokes={doc.getStrokes}
          pdfFor={pdfFor}
          elapsed={() => {
            persistTimer();
            return elapsedRef.current;
          }}
          onClose={() => setSubmitOpen(false)}
          onSubmitted={(examConditionsKept) => {
            setSubmitted(true);
            void updateLocalDocMeta(documentId, (m) => {
              m.document.status = "submitted";
              m.document.submittedAt = new Date().toISOString();
            });
            navigate(`/workspace/${documentId}/submitted`, { state: { examConditionsKept } });
          }}
        />
      )}
    </div>
  );
}

const EMPTY_STROKES: never[] = [];

function Divider() {
  return <span className="mx-1 h-6 w-px shrink-0 bg-slate-200 dark:bg-slate-700" aria-hidden />;
}

function TimerChip({ elapsed, remaining }: { elapsed: number; remaining: number | null }) {
  if (remaining == null) {
    return (
      <span className="hidden shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-xs tabular-nums text-slate-600 sm:inline dark:bg-slate-800 dark:text-slate-300" title="Time spent on this document">
        {clock(elapsed)}
      </span>
    );
  }
  const over = remaining <= 0;
  return (
    <span
      className={clsx(
        "shrink-0 rounded-lg px-2 py-1 text-sm font-semibold tabular-nums",
        over ? "bg-rose-600 text-white" : remaining <= 300 ? "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200" : remaining <= 600 ? "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
      )}
      role="timer"
      aria-label={over ? `Over time by ${clock(-remaining)}` : `${clock(remaining)} remaining`}
    >
      {over ? `+${clock(-remaining)}` : clock(remaining)}
    </span>
  );
}

/** A small menu anchored to a button. Fixed positioning keeps it clear of scrolling toolbars. */
function usePopover(width: number) {
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const open = pos !== null;
  const toggle = () => {
    if (open) return setPos(null);
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos({ top: r.bottom + 6, left: Math.max(8, Math.min(r.right - width, window.innerWidth - width - 8)) });
  };
  const close = () => setPos(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setPos(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPos(null);
    const onMove = () => setPos(null);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onMove);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onMove);
    };
  }, [open]);
  const style = pos ? { position: "fixed" as const, top: pos.top, left: pos.left, width } : undefined;
  return { open, toggle, close, ref, style };
}

const MENU = "z-40 rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900";

function PenStyle({ pen, onChange }: { pen: PenSettings; onChange: (c: Partial<PenSettings>) => void }) {
  const pop = usePopover(260);
  const highlighter = pen.tool === "highlighter";
  const colors = highlighter ? HIGHLIGHTER_COLORS : INK_COLORS;
  const current = highlighter ? pen.highlighterColor : pen.color;
  const width = PEN_WIDTHS.find((w) => w.value === pen.width);
  return (
    <div ref={pop.ref} className="shrink-0">
      <button
        type="button"
        onClick={pop.toggle}
        aria-expanded={pop.open}
        aria-label={`Pen colour and width: ${colors.find((c) => c.value === current)?.label ?? "custom"}${highlighter ? " highlighter" : `, ${width?.label ?? "custom"}`}`}
        className="flex h-10 items-center gap-2 rounded-xl px-2 hover:bg-slate-100 dark:hover:bg-slate-800"
      >
        <span className="size-6 rounded-full ring-1 ring-slate-300" style={{ background: current }} aria-hidden />
        {!highlighter && <span className="text-xs text-slate-600 dark:text-slate-300">{width?.label ?? "Custom"}</span>}
      </button>
      {pop.open && (
        <div className={MENU} style={pop.style} role="dialog" aria-label="Pen colour and width">
          <div className="px-2 pt-1 text-xs font-medium text-slate-500">{highlighter ? "Highlighter colour" : "Ink colour"}</div>
          <div className="flex flex-wrap gap-1 p-1">
            {colors.map((c) => (
              <button
                key={c.value}
                type="button"
                aria-label={c.label}
                title={c.label}
                aria-pressed={current === c.value}
                onClick={() => onChange(highlighter ? { highlighterColor: c.value } : { color: c.value, tool: "pen" })}
                className="flex size-11 items-center justify-center rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <span className={clsx("size-7 rounded-full ring-offset-2 dark:ring-offset-slate-900", current === c.value && "ring-2 ring-indigo-500")} style={{ background: c.value }} />
              </button>
            ))}
          </div>
          {!highlighter && (
            <>
              <div className="px-2 pt-1 text-xs font-medium text-slate-500">Width</div>
              <div className="flex gap-1 p-1">
                {PEN_WIDTHS.map((w) => (
                  <button
                    key={w.value}
                    type="button"
                    aria-pressed={pen.width === w.value}
                    onClick={() => onChange({ width: w.value })}
                    className={clsx("flex h-11 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-xs", pen.width === w.value ? "bg-indigo-600 text-white" : "hover:bg-slate-100 dark:hover:bg-slate-800")}
                  >
                    <span className="rounded-full bg-current" style={{ width: 3 + w.value * 6, height: 3 + w.value * 6 }} aria-hidden />
                    {w.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const PAGE_KIND_LABELS: Record<AnswerKind, string> = { lined: "Lined page", grid: "Squared page", blank: "Blank page" };

function AddPageButton({ onAdd }: { onAdd: (kind: AnswerKind) => void }) {
  const pop = usePopover(180);
  return (
    <div ref={pop.ref}>
      <button type="button" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 hover:bg-slate-200 dark:hover:bg-slate-800" onClick={pop.toggle} aria-expanded={pop.open}>
        <FilePlus2 className="size-3.5" aria-hidden /> Add page after
      </button>
      {pop.open && (
        <div className={MENU} style={pop.style} role="menu">
          {(Object.keys(PAGE_KIND_LABELS) as AnswerKind[]).map((k) => (
            <button
              key={k}
              type="button"
              role="menuitem"
              className="block w-full rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
              onClick={() => {
                pop.close();
                onAdd(k);
              }}
            >
              {PAGE_KIND_LABELS[k]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function MoreMenu({ readOnly, onExport, onAddPage, addLabel, onClearPage }: { readOnly: boolean; onExport: () => void; onAddPage: (kind: AnswerKind) => void; addLabel: string; onClearPage: (() => void) | null }) {
  const pop = usePopover(270);
  const item = (label: string, action: () => void, icon: React.ReactNode, danger = false) => (
    <button
      key={label}
      type="button"
      role="menuitem"
      className={clsx("flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800", danger && "text-rose-700 dark:text-rose-300")}
      onClick={() => {
        pop.close();
        action();
      }}
    >
      {icon}
      {label}
    </button>
  );
  return (
    <div ref={pop.ref} className="shrink-0">
      <IconButton label="More" onClick={pop.toggle} active={pop.open}>
        <MoreHorizontal className="size-5" />
      </IconButton>
      {pop.open && (
        <div className={MENU} style={pop.style} role="menu">
          {item("Download as PDF", onExport, <Download className="size-4" aria-hidden />)}
          {!readOnly && (
            <>
              {(Object.keys(PAGE_KIND_LABELS) as AnswerKind[]).map((k) => item(`Add a ${PAGE_KIND_LABELS[k].toLowerCase()} ${addLabel}`, () => onAddPage(k), <FilePlus2 className="size-4" aria-hidden />))}
              {onClearPage && item("Clear all writing on this page", onClearPage, <Trash2 className="size-4" aria-hidden />, true)}
            </>
          )}
        </div>
      )}
    </div>
  );
}

interface SubmitProps {
  documentId: string;
  questions: DocQuestion[];
  pages: LocalPage[];
  paperFileId: string | null;
  hasInk: (pageId: string) => boolean;
  getStrokes: ReturnType<typeof useInkDocument>["getStrokes"];
  pdfFor: (page: LocalPage) => Promise<PDFDocumentProxy | null>;
  elapsed: () => number;
  onClose: () => void;
  onSubmitted: (examConditionsKept: boolean) => void;
}

const MAX_IMAGES_PER_ANSWER = 20;

/**
 * Sends the answers for marking: waits until every stroke is on the server, draws each page
 * that has writing into an image, uploads the images and creates one attempt per question.
 */
function SubmitDialog({ documentId, questions, pages, paperFileId, hasInk, getStrokes, pdfFor, elapsed, onClose, onSubmitted }: SubmitProps) {
  const plan = useMemo(
    () =>
      questions.map((q) => {
        const qPages = pagesForQuestion(q, pages, paperFileId);
        const inked = qPages.filter((p) => hasInk(p.id));
        return { q, pages: qPages, inked };
      }),
    [questions, pages, paperFileId, hasInk],
  );
  const [chosen, setChosen] = useState<Set<string>>(() => new Set(plan.filter((x) => x.inked.length > 0).map((x) => x.q.id)));
  // Typed answers, for questions answered on the keyboard (alone or with handwriting).
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [typing, setTyping] = useState<Set<string>>(() => new Set());
  const [step, setStep] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = step !== null;
  const hasTyped = (id: string) => Boolean(typed[id]?.trim());
  const answerable = (x: (typeof plan)[number]) => x.inked.length > 0 || hasTyped(x.q.id);
  const selected = plan.filter((x) => chosen.has(x.q.id) && answerable(x));

  const submit = async () => {
    setError(null);
    try {
      setStep("Saving your writing to the server");
      if (!(await waitForSync(documentId, 30000))) {
        throw new Error(
          navigator.onLine
            ? "Some of your writing has not reached the server yet. It is safe on this device. Try again in a moment."
            : "You are offline. Your writing is safe on this device; connect to the internet to submit.",
        );
      }
      const imageIds = new Map<string, string>();
      const toDraw = [...new Map(selected.flatMap((x) => x.inked.slice(0, MAX_IMAGES_PER_ANSWER)).map((p) => [p.id, p])).values()];
      let n = 0;
      for (const page of toDraw) {
        n++;
        setStep(`Preparing page images (${n} of ${toDraw.length})`);
        const canvas = await drawPage(page, getStrokes(page.id), IMAGE_WIDTH_PX, await pdfFor(page));
        const blob = await canvasToJpeg(canvas);
        setStep(`Uploading page images (${n} of ${toDraw.length})`);
        const f = await uploadFile(blob, `${page.label ?? "page"}.jpg`);
        imageIds.set(page.id, f.id);
      }
      setStep("Submitting your answers");
      const answers = selected.map((x) => ({
        questionId: x.q.id,
        pageIds: x.pages.map((p) => p.id),
        imageFileIds: x.inked
          .slice(0, MAX_IMAGES_PER_ANSWER)
          .map((p) => imageIds.get(p.id))
          .filter((id): id is string => Boolean(id)),
        typedAnswer: typed[x.q.id]?.trim() || null,
      }));
      const res = await api.post<{ attemptIds: string[]; examConditionsKept: boolean }>(`/api/documents/${documentId}/submit`, { answers, timeSpentSec: elapsed() });
      onSubmitted(res.examConditionsKept);
    } catch (err) {
      setError(errorMessage(err));
      setStep(null);
    }
  };

  const unanswered = plan.filter((x) => !answerable(x));
  return (
    <Modal
      open
      onClose={() => !busy && onClose()}
      title="Submit for marking"
      wide
      footer={
        <>
          <Button onClick={onClose} disabled={busy}>
            Keep working
          </Button>
          <Button variant="primary" icon={<Send className="size-4" />} onClick={() => void submit()} loading={busy} disabled={!selected.length}>
            Submit {selected.length ? plural(selected.length, "answer") : ""}
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <p>
          Your answers are read from your handwriting (or taken as typed) and then marked by AI against the mark scheme. The marking is AI-generated feedback, not official examiner marking. After you submit, the writing can no longer be changed.
        </p>
        <div>
          <div className="mb-1 font-medium">Answers to submit</div>
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
            {plan.map(({ q, inked, pages: qPages }) => (
              <li key={q.id} className="flex flex-wrap items-center gap-3 px-3 py-2">
                <input
                  type="checkbox"
                  className="size-5 accent-indigo-600"
                  checked={chosen.has(q.id) && (inked.length > 0 || hasTyped(q.id))}
                  disabled={busy || (inked.length === 0 && !hasTyped(q.id))}
                  onChange={(e) =>
                    setChosen((s) => {
                      const next = new Set(s);
                      if (e.target.checked) next.add(q.id);
                      else next.delete(q.id);
                      return next;
                    })
                  }
                  aria-label={`Submit ${questionLabel(q)}${q.questionNumber && q.title ? `: ${q.title}` : ""}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">
                    {questionLabel(q)}
                    {q.questionNumber && q.title && <span className="font-normal text-slate-500"> · {q.title}</span>}
                  </div>
                  <div className="text-xs text-slate-500">
                    {q.marks != null ? `${q.marks} marks · ` : ""}
                    {inked.length ? `writing on ${plural(inked.length, "page")} of ${qPages.length}` : hasTyped(q.id) ? "typed answer" : "no writing yet: not submitted"}
                    {inked.length && hasTyped(q.id) ? " and a typed answer" : ""}
                    {inked.length > MAX_IMAGES_PER_ANSWER ? `. Only the first ${MAX_IMAGES_PER_ANSWER} pages are sent.` : ""}
                  </div>
                </div>
                {!typing.has(q.id) && (
                  <Button size="sm" variant="ghost" disabled={busy} onClick={() => setTyping((s) => new Set(s).add(q.id))}>
                    Type an answer
                  </Button>
                )}
                {typing.has(q.id) && (
                  <Textarea
                    className="basis-full"
                    rows={4}
                    disabled={busy}
                    aria-label={`Typed answer for ${questionLabel(q)}`}
                    placeholder="Type your answer. LaTeX maths such as $x^2$ is fine."
                    value={typed[q.id] ?? ""}
                    onChange={(e) => {
                      const v = e.target.value;
                      setTyped((t) => ({ ...t, [q.id]: v }));
                      if (v.trim()) setChosen((s) => new Set(s).add(q.id));
                    }}
                  />
                )}
              </li>
            ))}
          </ul>
          {paperFileId && plan.some((x) => x.inked.length > 0) && (
            <p className="mt-2 text-xs text-slate-500">When two questions share a printed page, both answers include that page. Untick a question you did not answer so its marking does not pick up the other answer.</p>
          )}
        </div>
        {unanswered.length > 0 && unanswered.length < plan.length && <p className="text-xs text-slate-500">{plural(unanswered.length, "question")} without writing will not be submitted.</p>}
        {step && (
          <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800">
            <Spinner />
            {step}
          </div>
        )}
        {error && <ErrorNote error={error} />}
      </div>
    </Modal>
  );
}
