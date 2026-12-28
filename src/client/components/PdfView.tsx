import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { ChevronLeft, ChevronRight, Maximize2, Minimize2, Minus, Plus, ScanLine } from "lucide-react";
import { isCancel, loadPdf, renderPage, type PDFDocumentProxy } from "../lib/pdf";
import { usePinchZoom } from "../lib/usePinchZoom";
import { api, ApiError, errorMessage } from "../lib/api";
import { LOCAL } from "../lib/mode";
import { Button, IconButton, LinkButton, Spinner } from "./ui";

interface Props {
  fileId: string;
  /** Show only these pages (1-based, inclusive). */
  pageStart?: number | null;
  pageEnd?: number | null;
  /** Height of the viewer when not full screen. */
  height?: string;
  label?: string;
  className?: string;
}

const GAP = 12;

/** A scrolling PDF viewer: page navigation, zoom (buttons, pinch, ctrl+wheel) and full screen. */
export function PdfView({ fileId, pageStart, pageEnd, height = "75vh", label, className }: Props) {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [full, setFull] = useState(false);
  const [current, setCurrent] = useState(1);
  const [fitWidth, setFitWidth] = useState(0);
  const [ratios, setRatios] = useState<Record<number, number>>({});
  const box = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const slots = useRef(new Map<number, HTMLDivElement>());

  const [slow, setSlow] = useState(false);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    setDoc(null);
    setError(null);
    setDownloadFailed(false);
    setSlow(false);
    const t = setTimeout(() => alive && setSlow(true), 1500);
    loadPdf(fileId).finally(() => clearTimeout(t)).then(
      (d) => alive && setDoc(d),
      (err) => {
        if (!alive) return;
        setError(errorMessage(err));
        setDownloadFailed(err instanceof ApiError && err.code === "download_failed");
      },
    );
    return () => {
      alive = false;
    };
  }, [fileId, attempt]);

  const pages = useMemo(() => {
    if (!doc) return [];
    const first = Math.max(1, Math.min(pageStart ?? 1, doc.numPages));
    const last = Math.max(first, Math.min(pageEnd ?? doc.numPages, doc.numPages));
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  }, [doc, pageStart, pageEnd]);

  // Page shapes, so placeholders have the right height before each page is drawn.
  useEffect(() => {
    if (!doc || pages.length === 0) return;
    let alive = true;
    void (async () => {
      const out: Record<number, number> = {};
      for (const n of pages.slice(0, 80)) {
        const p = await doc.getPage(n);
        const v = p.getViewport({ scale: 1 });
        out[n] = v.height / v.width;
      }
      if (alive) setRatios(out);
    })().catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [doc, pages]);

  // Fit-to-width follows the viewer's size (rotation, split view, full screen).
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => setFitWidth(Math.max(200, el.clientWidth - 2 * GAP));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [doc, full]);

  const zoomBy = usePinchZoom(scroller, content, { zoom, setZoom, min: 0.5, max: 5 });

  const onScroll = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const mid = el.scrollTop + el.clientHeight * 0.35;
    let best = pages[0] ?? 1;
    for (const n of pages) {
      const s = slots.current.get(n);
      if (s && s.offsetTop <= mid) best = n;
    }
    setCurrent(best);
  }, [pages]);

  const goTo = (n: number) => {
    const target = Math.max(pages[0] ?? 1, Math.min(n, pages.at(-1) ?? 1));
    const s = slots.current.get(target);
    if (s && scroller.current) scroller.current.scrollTo({ top: s.offsetTop - GAP, behavior: "smooth" });
  };

  // Full screen uses the browser's full-screen mode where allowed and a full-window view otherwise.
  const toggleFull = async () => {
    const el = box.current;
    if (!full) {
      setFull(true);
      if (el?.requestFullscreen && document.fullscreenEnabled) await el.requestFullscreen().catch(() => undefined);
    } else {
      setFull(false);
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => undefined);
    }
  };
  useEffect(() => {
    const sync = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [full]);

  const pageWidth = fitWidth * zoom;
  const defaultRatio = ratios[pages[0]] ?? 1.414;

  return (
    <div
      ref={box}
      className={clsx("flex flex-col overflow-hidden border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-950", full ? "fixed inset-0 z-50 rounded-none" : "rounded-2xl", className)}
      style={full ? undefined : { height }}
    >
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-white px-2 py-1.5 dark:border-slate-700 dark:bg-slate-900">
        {label && <span className="mr-2 truncate text-sm font-medium">{label}</span>}
        <IconButton label="Previous page" onClick={() => goTo(current - 1)} disabled={!doc || current <= (pages[0] ?? 1)}>
          <ChevronLeft className="size-5" />
        </IconButton>
        <span className="min-w-20 text-center text-sm tabular-nums text-slate-600 dark:text-slate-300">
          {doc ? `${current} / ${pageEnd || pageStart ? `${pages[0]}–${pages.at(-1)}` : doc.numPages}` : "…"}
        </span>
        <IconButton label="Next page" onClick={() => goTo(current + 1)} disabled={!doc || current >= (pages.at(-1) ?? 1)}>
          <ChevronRight className="size-5" />
        </IconButton>
        <span className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" />
        <IconButton label="Zoom out" onClick={() => zoomBy(1 / 1.25)} disabled={zoom <= 0.5}>
          <Minus className="size-5" />
        </IconButton>
        <span className="w-12 text-center text-sm tabular-nums text-slate-600 dark:text-slate-300">{Math.round(zoom * 100)}%</span>
        <IconButton label="Zoom in" onClick={() => zoomBy(1.25)} disabled={zoom >= 5}>
          <Plus className="size-5" />
        </IconButton>
        <IconButton label="Fit to width" onClick={() => setZoom(1)} active={zoom === 1}>
          <ScanLine className="size-5" />
        </IconButton>
        <span className="flex-1" />
        <IconButton label={full ? "Exit full screen" : "Full screen"} onClick={() => void toggleFull()}>
          {full ? <Minimize2 className="size-5" /> : <Maximize2 className="size-5" />}
        </IconButton>
      </div>
      <div ref={scroller} onScroll={onScroll} className="pdf-scroll relative min-h-0 flex-1 overflow-auto overscroll-contain">
        {error && <p className="m-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-950 dark:text-rose-200">{error}</p>}
        {error && downloadFailed && <DownloadFallback fileId={fileId} onStored={() => setAttempt((n) => n + 1)} />}
        {!doc && !error && (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <Spinner />
            {slow && <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">Still opening. Official papers download from Pearson the first time you open them, then stay on this device.</p>}
          </div>
        )}
        {doc && fitWidth > 0 && (
          <div ref={content} className="origin-top-left" style={{ padding: GAP, width: pageWidth + 2 * GAP, minWidth: "100%" }}>
            {pages.map((n) => (
              <div
                key={n}
                ref={(el) => {
                  if (el) slots.current.set(n, el);
                  else slots.current.delete(n);
                }}
                className="relative mx-auto bg-white shadow-sm ring-1 ring-slate-200 dark:ring-slate-700"
                style={{ width: pageWidth, height: pageWidth * (ratios[n] ?? defaultRatio), marginBottom: GAP }}
              >
                <PageCanvas doc={doc} pageNumber={n} cssWidth={pageWidth} root={scroller} />
                <span className="pointer-events-none absolute bottom-1 right-2 text-[10px] text-slate-400">{n}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** Draws one page when it is near the visible area, and frees the canvas when it is far away. */
export function PageCanvas({ doc, pageNumber, cssWidth, root, className }: { doc: PDFDocumentProxy; pageNumber: number; cssWidth: number; root: React.RefObject<HTMLElement | null>; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    const el = canvas.current?.parentElement;
    if (!el) return;
    const io = new IntersectionObserver((entries) => setNear(entries.some((e) => e.isIntersecting)), { root: root.current, rootMargin: "150% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [root]);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    if (!near) {
      // Release memory held by pages far from view (iPad Safari limits total canvas memory).
      c.width = 0;
      c.height = 0;
      return;
    }
    let cancel: (() => void) | null = null;
    let alive = true;
    const t = setTimeout(() => {
      doc
        .getPage(pageNumber)
        .then((page) => {
          if (!alive) return;
          const r = renderPage(page, c, cssWidth);
          cancel = r.cancel;
          return r.promise;
        })
        .then(() => alive && setFailed(null))
        .catch((err) => {
          if (alive && !isCancel(err)) setFailed(errorMessage(err));
        });
    }, 120);
    return () => {
      alive = false;
      clearTimeout(t);
      cancel?.();
    };
  }, [doc, pageNumber, cssWidth, near]);

  return (
    <>
      <canvas ref={canvas} className={clsx("absolute inset-0 h-full w-full", className)} aria-label={`Page ${pageNumber}`} />
      {failed && <span className="absolute inset-x-2 top-2 rounded bg-rose-50 p-2 text-xs text-rose-800">Page {pageNumber} could not be drawn: {failed}</span>}
    </>
  );
}

/** When a Pearson PDF cannot be downloaded: try again, open Pearson's copy, or upload one saved from it. */
function DownloadFallback({ fileId, onStored }: { fileId: string; onStored: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [info, setInfo] = useState<{ name: string; sourceUrl: string | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    api.get<{ name: string; sourceUrl: string | null }>(`/api/files/${fileId}/info`).then((i) => alive && setInfo(i), () => undefined);
    return () => {
      alive = false;
    };
  }, [fileId]);

  const upload = async (file: File) => {
    setBusy(true);
    setProblem(null);
    try {
      const form = new FormData();
      form.append("file", file, file.name);
      await api.upload(`/api/files/${fileId}/upload`, form);
      onStored();
    } catch (err) {
      setProblem(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-4 mb-4 space-y-3 text-sm">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" onClick={onStored}>
          Try again
        </Button>
        {LOCAL && (
          <LinkButton to="/settings#pearson-papers" size="sm">
            Set up paper downloads
          </LinkButton>
        )}
        {info?.sourceUrl && (
          <a href={info.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-xl border border-slate-200 px-3 py-1.5 font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
            Open it on Pearson's website
          </a>
        )}
        <Button size="sm" variant="primary" loading={busy} onClick={() => input.current?.click()}>
          Upload the PDF
        </Button>
        <input
          ref={input}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          data-testid="pearson-upload-input"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (f) void upload(f);
          }}
        />
      </div>
      <p className="text-slate-600 dark:text-slate-400">
        To upload: open it on Pearson's website, tap the share button, choose Save to Files, then come back and tap Upload the PDF{info ? ` and pick ${info.name}` : ""}. It then stays on this device.
      </p>
      {problem && (
        <p className="text-rose-700 dark:text-rose-400" role="alert">
          {problem}
        </p>
      )}
    </div>
  );
}
