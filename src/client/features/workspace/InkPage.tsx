import { memo, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import clsx from "clsx";
import { MAX_POINTS_PER_STROKE, strokeHitTest, type BBox, type InkTool } from "@shared/ink";
import type { Box } from "@shared/booklet";
import type { LocalPage, LocalStroke } from "../../lib/db";
import type { PDFDocumentProxy } from "../../lib/pdf";
import { PageCanvas } from "../../components/PdfView";
import { Markdown } from "../../components/Markdown";
import { Spinner } from "../../components/ui";
import { BACKGROUND_STROKE, backgroundPath, geometry, strokePath } from "./inkModel";
import { HIGHLIGHTER_WIDTH } from "./presets";

export type Tool = "pen" | "highlighter" | "eraser" | "area";

export interface PenSettings {
  tool: Tool;
  color: string;
  width: number;
  highlighterColor: string;
}

export interface InputPrefs {
  /** Fingers write instead of scrolling (two fingers still scroll and zoom). */
  drawWithFinger: boolean;
  /** While the pencil is in use, touches (a resting hand) never write. */
  palmRejection: boolean;
}

export interface PageQuestion {
  title: string;
  contentMd: string | null;
  source: string;
  marks: number | null;
}

interface Props {
  page: LocalPage;
  strokes: LocalStroke[];
  cssWidth: number;
  pdf: PDFDocumentProxy | Error | undefined;
  question: PageQuestion | null;
  /** Printed answers to hide, in page units. Keep the same array between renders. */
  covers?: readonly Box[];
  pen: PenSettings;
  input: InputPrefs;
  readOnly: boolean;
  root: RefObject<HTMLElement | null>;
  onStroke: (pageId: string, pts: number[], tool: InkTool, color: string, width: number) => void;
  onErase: (pageId: string, ids: string[]) => void;
  onArea: (pageId: string, rect: BBox) => void;
}

interface Gesture {
  pointerId: number;
  pointerType: string;
  mode: "draw" | "erase" | "area";
  tool: InkTool;
  color: string;
  width: number;
  rect: DOMRect;
  /** Page units per CSS pixel. */
  k: number;
  pts: number[];
  raf: number;
  erased: Set<string>;
  last: [number, number] | null;
  start: [number, number] | null;
}

/** Eraser radius in CSS pixels, so it feels the same at any zoom. */
const ERASER_RADIUS_PX = 10;
const EMPTY: ReadonlySet<string> = new Set();

// Shared by all pages: the pencil being in use on any page blocks touches everywhere.
let penDown = false;
let penLastAt = 0;

const round = (v: number, f: number) => Math.round(v * f) / f;

/** One workspace page: its background (PDF page, question text or ruling) and the handwriting. */
export const InkPage = memo(function InkPage({ page, strokes, cssWidth, pdf, question, covers, pen, input, readOnly, root, onStroke, onErase, onArea }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const live = useRef<SVGPathElement>(null);
  const area = useRef<SVGRectElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [erasing, setErasing] = useState<ReadonlySet<string>>(EMPTY);
  const [near, setNear] = useState(false);
  const visible = useMemo(() => strokes.filter((s) => !s.deleted), [strokes]);
  const visibleRef = useRef(visible);
  visibleRef.current = visible;
  const ruling = useMemo(() => backgroundPath(page.kind, page.width, page.height), [page.kind, page.width, page.height]);
  const cssHeight = (cssWidth * page.height) / page.width;

  // Handwriting is drawn only for pages near the visible area, which keeps long papers fast.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver((entries) => setNear(entries.some((e) => e.isIntersecting)), { root: root.current, rootMargin: "120% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [root]);

  const clearLive = () => {
    live.current?.setAttribute("d", "");
    area.current?.setAttribute("visibility", "hidden");
  };

  const cancel = () => {
    const g = gesture.current;
    if (!g) return;
    if (g.raf) cancelAnimationFrame(g.raf);
    gesture.current = null;
    clearLive();
    setErasing(EMPTY);
  };
  // A gesture in progress when the tool changes or the page goes away is dropped.
  useEffect(() => cancel, [pen.tool, readOnly]);

  const toPage = (g: Gesture, e: { clientX: number; clientY: number }): [number, number] => [(e.clientX - g.rect.left) * g.k, (e.clientY - g.rect.top) * g.k];

  const addPoints = (g: Gesture, e: PointerEvent) => {
    const coalesced = typeof e.getCoalescedEvents === "function" ? e.getCoalescedEvents() : [];
    for (const ev of coalesced.length ? coalesced : [e]) {
      const [x, y] = toPage(g, ev);
      const p = g.pointerType === "pen" ? (ev.pressure > 0 ? Math.min(1, ev.pressure) : 0.5) : 0.5;
      const n = g.pts.length;
      if (n >= 3 && Math.abs(g.pts[n - 3] - x) < 0.2 && Math.abs(g.pts[n - 2] - y) < 0.2) continue;
      g.pts.push(round(x, 10), round(y, 10), round(p, 100));
    }
    // Very long strokes are saved in pieces so each stays within the sync limits.
    if (g.pts.length >= (MAX_POINTS_PER_STROKE - 10) * 3) {
      onStroke(page.id, g.pts, g.tool, g.color, g.width);
      g.pts = g.pts.slice(-3);
    }
  };

  const drawLive = (g: Gesture) => {
    if (g.raf) return;
    g.raf = requestAnimationFrame(() => {
      g.raf = 0;
      if (gesture.current === g) live.current?.setAttribute("d", strokePath(g.pts, g.width, g.tool, false));
    });
  };

  const eraseAt = (g: Gesture, x: number, y: number) => {
    const r = ERASER_RADIUS_PX * g.k;
    let changed = false;
    for (const s of visibleRef.current) {
      if (g.erased.has(s.id)) continue;
      const gm = geometry(s);
      if (x < gm.bbox.minX - r || x > gm.bbox.maxX + r || y < gm.bbox.minY - r || y > gm.bbox.maxY + r) continue;
      if (strokeHitTest(gm.pts, x, y, r + s.width)) {
        g.erased.add(s.id);
        changed = true;
      }
    }
    if (changed) setErasing(new Set(g.erased));
  };

  const eraseAlong = (g: Gesture, e: PointerEvent) => {
    const [x, y] = toPage(g, e);
    if (g.last) {
      // Fast movements skip over strokes, so test points along the path between events.
      const [lx, ly] = g.last;
      const d = Math.hypot(x - lx, y - ly);
      const step = Math.max(0.5, (ERASER_RADIUS_PX * g.k) / 2);
      for (let t = step; t < d; t += step) eraseAt(g, lx + ((x - lx) * t) / d, ly + ((y - ly) * t) / d);
    }
    eraseAt(g, x, y);
    g.last = [x, y];
  };

  const showArea = (g: Gesture, e: PointerEvent) => {
    const el = area.current;
    if (!el || !g.start) return;
    const [x, y] = toPage(g, e);
    el.setAttribute("x", String(Math.min(x, g.start[0])));
    el.setAttribute("y", String(Math.min(y, g.start[1])));
    el.setAttribute("width", String(Math.abs(x - g.start[0])));
    el.setAttribute("height", String(Math.abs(y - g.start[1])));
    el.setAttribute("visibility", "visible");
    g.last = [x, y];
  };

  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (readOnly) return;
    const type = e.pointerType;
    if (type === "mouse" && e.button !== 0) return;
    if (type === "pen") {
      penDown = true;
      penLastAt = Date.now();
    }
    if (type === "touch") {
      if (!input.drawWithFinger) return;
      if (input.palmRejection && (penDown || Date.now() - penLastAt < 1500)) return;
    }
    const current = gesture.current;
    if (current) {
      // The palm often lands before the pencil: the pencil takes over. A second finger means
      // a pinch or a two-finger scroll, so the finger stroke is dropped.
      if (type === "pen" && current.pointerType !== "pen") cancel();
      else {
        if (type === "touch" && current.pointerType === "touch") cancel();
        return;
      }
    }
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // capture is optional
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const eraserEnd = type === "pen" && (e.buttons & 32) !== 0;
    const mode: Gesture["mode"] = eraserEnd || pen.tool === "eraser" ? "erase" : pen.tool === "area" ? "area" : "draw";
    const tool: InkTool = pen.tool === "highlighter" ? "highlighter" : "pen";
    const g: Gesture = {
      pointerId: e.pointerId,
      pointerType: type,
      mode,
      tool,
      color: tool === "highlighter" ? pen.highlighterColor : pen.color,
      width: tool === "highlighter" ? HIGHLIGHTER_WIDTH : pen.width,
      rect,
      k: page.width / rect.width,
      pts: [],
      raf: 0,
      erased: new Set(),
      last: null,
      start: null,
    };
    gesture.current = g;
    if (mode === "draw") {
      const path = live.current;
      if (path) {
        path.setAttribute("fill", g.color);
        path.setAttribute("fill-opacity", tool === "highlighter" ? "0.35" : "1");
      }
      addPoints(g, e.nativeEvent);
      drawLive(g);
    } else if (mode === "erase") eraseAlong(g, e.nativeEvent);
    else {
      g.start = toPage(g, e.nativeEvent);
      g.last = g.start;
    }
  };

  const onPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    const g = gesture.current;
    if (!g || e.pointerId !== g.pointerId) return;
    e.preventDefault();
    if (g.mode === "draw") {
      addPoints(g, e.nativeEvent);
      drawLive(g);
    } else if (g.mode === "erase") eraseAlong(g, e.nativeEvent);
    else showArea(g, e.nativeEvent);
  };

  const finish = (e: ReactPointerEvent<SVGSVGElement>, cancelled: boolean) => {
    if (e.pointerType === "pen") {
      penDown = false;
      penLastAt = Date.now();
    }
    const g = gesture.current;
    if (!g || e.pointerId !== g.pointerId) return;
    // The system cancels touches it takes over (a scroll or a palm); pencil and mouse strokes
    // that were cancelled are kept, since the writing really happened.
    if (cancelled && g.pointerType === "touch") {
      cancel();
      return;
    }
    gesture.current = null;
    if (g.raf) cancelAnimationFrame(g.raf);
    if (g.mode === "draw") {
      if (g.pts.length >= 3) onStroke(page.id, g.pts, g.tool, g.color, g.width);
      // The saved stroke replaces the live one in the same frame; clear the live one after.
      requestAnimationFrame(() => {
        if (!gesture.current) live.current?.setAttribute("d", "");
      });
    } else if (g.mode === "erase") {
      if (g.erased.size) onErase(page.id, [...g.erased]);
      setErasing(EMPTY);
    } else {
      area.current?.setAttribute("visibility", "hidden");
      if (g.start && g.last) {
        const r: BBox = { minX: Math.min(g.start[0], g.last[0]), minY: Math.min(g.start[1], g.last[1]), maxX: Math.max(g.start[0], g.last[0]), maxY: Math.max(g.start[1], g.last[1]) };
        if (r.maxX - r.minX > 2 && r.maxY - r.minY > 2) onArea(page.id, r);
      }
    }
  };

  return (
    <div ref={box} className="ink-page relative bg-white shadow-sm ring-1 ring-slate-300" style={{ width: cssWidth, height: cssHeight }}>
      {page.kind === "pdf" &&
        (pdf instanceof Error ? (
          <p className="absolute inset-x-4 top-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">This page could not be shown: {pdf.message}</p>
        ) : pdf ? (
          <PageCanvas doc={pdf} pageNumber={page.pdfPage ?? 1} cssWidth={cssWidth} root={root} />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Spinner label="Loading the page" />
          </div>
        ))}
      {covers?.map((c, i) => (
        <div
          key={i}
          aria-hidden
          className="absolute flex items-end justify-end overflow-hidden bg-white p-1 text-[10px] text-slate-300 select-none"
          style={{ left: `${(100 * c.x0) / page.width}%`, top: `${(100 * c.y0) / page.height}%`, width: `${(100 * (c.x1 - c.x0)) / page.width}%`, height: `${(100 * (c.y1 - c.y0)) / page.height}%` }}
        >
          {c.x1 - c.x0 > 90 && c.y1 - c.y0 > 14 && "Answer hidden"}
        </div>
      ))}
      {page.kind === "question" && <QuestionText question={question} width={page.width} scale={cssWidth / page.width} />}
      <svg
        viewBox={`0 0 ${page.width} ${page.height}`}
        className={clsx("absolute inset-0 h-full w-full", !readOnly && (pen.tool === "eraser" || pen.tool === "area" ? "cursor-cell" : "cursor-crosshair"))}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => finish(e, false)}
        onPointerCancel={(e) => finish(e, true)}
        onContextMenu={(e) => e.preventDefault()}
        role="img"
        aria-label={`${page.label ?? "Page"}: ${visible.length} handwritten ${visible.length === 1 ? "stroke" : "strokes"}`}
      >
        {ruling && <path d={ruling} fill="none" stroke={page.kind === "grid" ? BACKGROUND_STROKE.grid.color : BACKGROUND_STROKE.lined.color} strokeWidth={page.kind === "grid" ? BACKGROUND_STROKE.grid.width : BACKGROUND_STROKE.lined.width} />}
        {near && <StrokeLayer strokes={visible} hidden={erasing} />}
        <path ref={live} d="" />
        <rect ref={area} visibility="hidden" fill="rgba(79,70,229,0.08)" stroke="#4f46e5" strokeDasharray="4 3" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
});

const StrokeLayer = memo(function StrokeLayer({ strokes, hidden }: { strokes: LocalStroke[]; hidden: ReadonlySet<string> }) {
  return (
    <g>
      {strokes.map((s) =>
        hidden.has(s.id) ? null : (
          <path key={s.id} d={geometry(s).path} fill={s.color} fillOpacity={s.tool === "highlighter" ? 0.35 : undefined} className={s.tool === "highlighter" ? "ink-highlighter" : undefined} />
        ),
      )}
    </g>
  );
});

/** Question text laid out at paper size and scaled with the page, so writing stays aligned with it. */
function QuestionText({ question, width, scale }: { question: PageQuestion | null; width: number; scale: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden={!question}>
      <div style={{ width, transform: `scale(${scale})`, transformOrigin: "0 0", padding: "36px 40px" }} className="text-[10.5px] leading-snug text-slate-900">
        {question ? (
          <>
            <div className="mb-2 flex flex-wrap items-center gap-x-2 text-[9px] text-slate-500">
              <span className="font-semibold text-slate-700">{question.title}</span>
              {question.marks != null && <span>{question.marks} marks</span>}
              {question.source === "ai_generated" && <span className="rounded bg-violet-100 px-1 text-violet-800">AI-generated question, not Pearson material</span>}
              {question.source === "user" && <span className="rounded bg-slate-100 px-1 text-slate-700">Your question</span>}
            </div>
            <div className="prose-ial max-w-none text-[10.5px]">
              <Markdown>{question.contentMd ?? "The question text is not available."}</Markdown>
            </div>
          </>
        ) : (
          <p className="text-slate-500">The question for this page is no longer available.</p>
        )}
      </div>
    </div>
  );
}
