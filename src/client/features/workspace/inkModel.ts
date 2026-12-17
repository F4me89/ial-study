import { getStroke } from "perfect-freehand";
import { decodePoints, freehandOptions, hasRealPressure, outlineToSvgPath, pointsBBox, toFreehandInput, type BBox, type InkTool } from "@shared/ink";
import type { LocalPage, LocalStroke } from "../../lib/db";

// Geometry and drawing for the handwriting workspace. Page coordinates are PDF points with the
// origin at the top-left, so the same numbers work on screen, in page images and in PDF export.

export interface StrokeGeometry {
  pts: number[];
  path: string;
  bbox: BBox;
}

// A stroke's points never change after it is drawn, so its outline is computed once.
const geometryCache = new Map<string, StrokeGeometry>();

export function strokePath(pts: number[], width: number, tool: InkTool, last = true): string {
  const opts = { ...freehandOptions(width, tool, !hasRealPressure(pts)), last };
  return outlineToSvgPath(getStroke(toFreehandInput(pts), opts));
}

export function geometry(s: Pick<LocalStroke, "id" | "points" | "width" | "tool">): StrokeGeometry {
  let g = geometryCache.get(s.id);
  if (!g) {
    const pts = decodePoints(s.points);
    g = { pts, path: strokePath(pts, s.width, s.tool), bbox: pointsBBox(pts, s.width * 2) };
    geometryCache.set(s.id, g);
  }
  return g;
}

export function clearGeometryCache() {
  geometryCache.clear();
}

/** Ruling for answer pages, as one SVG path in page units. */
export const LINE_SPACING = 24;
export const GRID_SPACING = 14.173; // 5 mm

export function backgroundPath(kind: string, w: number, h: number): string {
  const r = (v: number) => Math.round(v * 100) / 100;
  let d = "";
  if (kind === "lined") {
    for (let y = 72; y <= h - 40; y += LINE_SPACING) d += `M36 ${r(y)}H${r(w - 36)}`;
  } else if (kind === "grid") {
    for (let x = GRID_SPACING; x < w; x += GRID_SPACING) d += `M${r(x)} 0V${r(h)}`;
    for (let y = GRID_SPACING; y < h; y += GRID_SPACING) d += `M0 ${r(y)}H${r(w)}`;
  }
  return d;
}

export const BACKGROUND_STROKE = { lined: { color: "#cbd5e1", width: 0.7 }, grid: { color: "#dbe4ee", width: 0.5 } } as const;

/** Splits a stroke's points into the runs that lie outside a rectangle. */
export function splitOutside(pts: number[], r: BBox): number[][] {
  const runs: number[][] = [];
  let cur: number[] = [];
  for (let i = 0; i + 2 < pts.length; i += 3) {
    const inside = pts[i] >= r.minX && pts[i] <= r.maxX && pts[i + 1] >= r.minY && pts[i + 1] <= r.maxY;
    if (inside) {
      if (cur.length >= 6) runs.push(cur);
      cur = [];
    } else cur.push(pts[i], pts[i + 1], pts[i + 2]);
  }
  if (cur.length >= 6) runs.push(cur);
  return runs;
}

export function touchesRect(pts: number[], r: BBox): boolean {
  for (let i = 0; i + 2 < pts.length; i += 3) {
    if (pts[i] >= r.minX && pts[i] <= r.maxX && pts[i + 1] >= r.minY && pts[i + 1] <= r.maxY) return true;
  }
  return false;
}

/** Sort key for a page inserted after `index` in pages sorted by sortKey. */
export function sortKeyAfter(sorted: LocalPage[], index: number): number {
  const cur = sorted[index]?.sortKey ?? 0;
  const next = sorted[index + 1]?.sortKey;
  return next == null ? cur + 1000 : (cur + next) / 2;
}

