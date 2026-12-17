// Stroke encoding shared by the client ink engine, the sync endpoint and PDF export.
// Points are in page units (PDF points, 1/72 inch) with the origin at the top-left of the page,
// so they stay in place at any zoom level. Pressure is 0..1.

export type InkTool = "pen" | "highlighter";

export interface StrokeData {
  id: string;
  pageId: string;
  tool: InkTool;
  color: string;
  /** Base width in page units at pressure 0.5. */
  width: number;
  /** Flat array: x0, y0, p0, x1, y1, p1, ... */
  points: number[];
  createdAt: number;
}

export const MAX_POINTS_PER_STROKE = 20_000;

export function encodePoints(points: number[]): string {
  const parts: string[] = [];
  for (let i = 0; i + 2 < points.length; i += 3) {
    parts.push(`${round(points[i], 1)},${round(points[i + 1], 1)},${round(points[i + 2], 2)}`);
  }
  return parts.join(";");
}

export function decodePoints(encoded: string): number[] {
  if (!encoded) return [];
  const out: number[] = [];
  for (const triple of encoded.split(";")) {
    const [x, y, p] = triple.split(",");
    const nx = Number(x);
    const ny = Number(y);
    const np = Number(p);
    if (Number.isFinite(nx) && Number.isFinite(ny)) out.push(nx, ny, Number.isFinite(np) ? np : 0.5);
  }
  return out;
}

export function isValidEncodedPoints(encoded: string): boolean {
  return /^-?\d+(\.\d+)?,-?\d+(\.\d+)?,\d+(\.\d+)?(;-?\d+(\.\d+)?,-?\d+(\.\d+)?,\d+(\.\d+)?)*$/.test(encoded);
}

function round(v: number, dp: number) {
  const f = 10 ** dp;
  return Math.round(v * f) / f;
}

export interface BBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function pointsBBox(points: number[], pad = 0): BBox {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let i = 0; i + 1 < points.length; i += 3) {
    const x = points[i];
    const y = points[i + 1];
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  if (!Number.isFinite(minX)) return { minX: 0, minY: 0, maxX: 0, maxY: 0 };
  return { minX: minX - pad, minY: minY - pad, maxX: maxX + pad, maxY: maxY + pad };
}

export function bboxIntersects(a: BBox, b: BBox): boolean {
  return a.minX <= b.maxX && a.maxX >= b.minX && a.minY <= b.maxY && a.maxY >= b.minY;
}

/** Distance from point (px, py) to segment (ax, ay)-(bx, by). */
export function distToSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number): number {
  const dx = bx - ax;
  const dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 ? ((px - ax) * dx + (py - ay) * dy) / len2 : 0;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

/** True when any segment of the stroke passes within `radius` of (x, y). */
export function strokeHitTest(points: number[], x: number, y: number, radius: number): boolean {
  if (points.length < 3) return false;
  if (points.length < 6) return Math.hypot(points[0] - x, points[1] - y) <= radius;
  for (let i = 0; i + 5 < points.length; i += 3) {
    if (distToSegment(x, y, points[i], points[i + 1], points[i + 3], points[i + 4]) <= radius) return true;
  }
  return false;
}

/** Standard page sizes in PDF points. */
export const PAGE_SIZES = {
  A4: { width: 595.28, height: 841.89 },
} as const;

/** Options for perfect-freehand, shared so screen rendering and PDF export match. */
export function freehandOptions(width: number, tool: InkTool, simulatePressure: boolean) {
  return {
    size: tool === "highlighter" ? width * 4 : width * 2,
    thinning: tool === "highlighter" ? 0 : 0.6,
    smoothing: 0.5,
    streamline: 0.35,
    simulatePressure,
    last: true,
    start: { cap: true, taper: 0 },
    end: { cap: true, taper: 0 },
  };
}

/** True when the points carry real pen pressure (not the constant value mice and fingers give). */
export function hasRealPressure(points: number[]): boolean {
  if (points.length < 6) return false;
  const first = points[2];
  for (let i = 5; i < points.length; i += 3) if (Math.abs(points[i] - first) > 0.01) return true;
  return false;
}

/** Converts a perfect-freehand outline polygon to an SVG path string. */
export function outlineToSvgPath(outline: number[][]): string {
  if (!outline.length) return "";
  const r = (v: number) => Math.round(v * 100) / 100;
  let d = `M ${r(outline[0][0])} ${r(outline[0][1])}`;
  for (let i = 1; i < outline.length; i++) d += ` L ${r(outline[i][0])} ${r(outline[i][1])}`;
  return `${d} Z`;
}

/** Points as [x, y, pressure] tuples for perfect-freehand. */
export function toFreehandInput(points: number[]): number[][] {
  const out: number[][] = [];
  for (let i = 0; i + 2 < points.length; i += 3) out.push([points[i], points[i + 1], points[i + 2]]);
  return out;
}
