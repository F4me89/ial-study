import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

interface Options {
  zoom: number;
  setZoom: (z: number) => void;
  min: number;
  max: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Fingers only: on iPad, Apple Pencil also produces touch events, with touchType "stylus". */
function fingerTouches(list: TouchList): Touch[] {
  return Array.from(list).filter((t) => (t as Touch & { touchType?: string }).touchType !== "stylus");
}

/**
 * Two-finger pinch, two-finger pan and ctrl+wheel zoom for a scrolling container. While the
 * fingers move, the content is moved and scaled with a CSS transform (cheap); when they lift,
 * the new zoom is committed and the scroll position is adjusted so the point that was under the
 * fingers ends up under them.
 */
export function usePinchZoom(scrollRef: RefObject<HTMLElement | null>, contentRef: RefObject<HTMLElement | null>, opts: Options) {
  const o = useRef(opts);
  o.current = opts;
  // Where to scroll after the zoomed layout renders: content point (at the old zoom) and the
  // viewport point it should appear under.
  const anchor = useRef<{ cx: number; cy: number; vx: number; vy: number; from: number } | null>(null);

  useLayoutEffect(() => {
    const el = scrollRef.current;
    const a = anchor.current;
    if (!el || !a) return;
    anchor.current = null;
    const k = opts.zoom / a.from;
    el.scrollLeft = a.cx * k - a.vx;
    el.scrollTop = a.cy * k - a.vy;
  }, [opts.zoom, scrollRef]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    let pinch: { dist: number; zoom: number; cx: number; cy: number; vx: number; vy: number; scale: number; dx: number; dy: number } | null = null;

    const distance = (a: Touch, b: Touch) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const commit = (newZoom: number, cx: number, cy: number, vx: number, vy: number) => {
      const z = clamp(newZoom, o.current.min, o.current.max);
      if (Math.abs(z - o.current.zoom) < 0.001) return false;
      anchor.current = { cx, cy, vx, vy, from: o.current.zoom };
      o.current.setZoom(z);
      return true;
    };
    const resetTransform = () => {
      const c = contentRef.current;
      if (c) {
        c.style.transform = "";
        c.style.transformOrigin = "";
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const t = fingerTouches(e.touches);
      if (t.length !== 2) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const vx = (t[0].clientX + t[1].clientX) / 2 - rect.left;
      const vy = (t[0].clientY + t[1].clientY) / 2 - rect.top;
      pinch = { dist: distance(t[0], t[1]), zoom: o.current.zoom, cx: el.scrollLeft + vx, cy: el.scrollTop + vy, vx, vy, scale: 1, dx: 0, dy: 0 };
      const c = contentRef.current;
      if (c) c.style.transformOrigin = `${pinch.cx}px ${pinch.cy}px`;
    };
    // Two fingers both zoom and move the view: the content point first under the fingers
    // follows their midpoint.
    const onTouchMove = (e: TouchEvent) => {
      if (!pinch) return;
      const t = fingerTouches(e.touches);
      if (t.length !== 2) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const scale = clamp(distance(t[0], t[1]) / pinch.dist, o.current.min / pinch.zoom, o.current.max / pinch.zoom);
      pinch.scale = scale;
      pinch.dx = (t[0].clientX + t[1].clientX) / 2 - rect.left - pinch.vx;
      pinch.dy = (t[0].clientY + t[1].clientY) / 2 - rect.top - pinch.vy;
      const c = contentRef.current;
      if (c) c.style.transform = `translate(${pinch.dx}px, ${pinch.dy}px) scale(${scale})`;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!pinch) return;
      if (fingerTouches(e.touches).length >= 2) return;
      const p = pinch;
      pinch = null;
      resetTransform();
      if (!commit(p.zoom * p.scale, p.cx, p.cy, p.vx + p.dx, p.vy + p.dy)) {
        el.scrollLeft -= p.dx;
        el.scrollTop -= p.dy;
      }
    };
    // Safari fires its own gesture events; cancelling them stops the whole page from zooming.
    const stopGesture = (e: Event) => e.preventDefault();
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const vx = e.clientX - rect.left;
      const vy = e.clientY - rect.top;
      commit(o.current.zoom * Math.exp(-e.deltaY * 0.01), el.scrollLeft + vx, el.scrollTop + vy, vx, vy);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: false });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    el.addEventListener("gesturestart", stopGesture, { passive: false } as AddEventListenerOptions);
    el.addEventListener("gesturechange", stopGesture, { passive: false } as AddEventListenerOptions);
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
      el.removeEventListener("gesturestart", stopGesture);
      el.removeEventListener("gesturechange", stopGesture);
      el.removeEventListener("wheel", onWheel);
      resetTransform();
    };
  }, [scrollRef, contentRef]);

  /** Zoom by a factor around the centre of the visible area (for toolbar buttons). */
  return (factor: number) => {
    const el = scrollRef.current;
    if (!el) return o.current.setZoom(clamp(o.current.zoom * factor, o.current.min, o.current.max));
    const vx = el.clientWidth / 2;
    const vy = el.clientHeight / 2;
    const z = clamp(o.current.zoom * factor, o.current.min, o.current.max);
    if (Math.abs(z - o.current.zoom) < 0.001) return;
    anchor.current = { cx: el.scrollLeft + vx, cy: el.scrollTop + vy, vx, vy, from: o.current.zoom };
    o.current.setZoom(z);
  };
}
