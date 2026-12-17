import { describe, expect, it } from "vitest";
import {
  bboxIntersects,
  decodePoints,
  distToSegment,
  encodePoints,
  freehandOptions,
  hasRealPressure,
  isValidEncodedPoints,
  outlineToSvgPath,
  pointsBBox,
  strokeHitTest,
} from "@shared/ink";
import { syncOp } from "@shared/sync";
import { backgroundPath, geometry, LINE_SPACING, sortKeyAfter, splitOutside, strokePath, touchesRect } from "../../src/client/features/workspace/inkModel";
import { applyOpToRecords, type LocalPage, type LocalStroke } from "../../src/client/lib/db";

const DOC = "doc_12345678";
const PAGE = "page_1234567";

function page(id: string, sortKey: number, kind: LocalPage["kind"] = "lined"): LocalPage {
  return {
    id,
    documentId: DOC,
    kind,
    fileId: null,
    pdfPage: kind === "pdf" ? 1 : null,
    questionId: null,
    label: id,
    width: 595.28,
    height: 841.89,
    sortKey,
    createdAt: new Date(0).toISOString(),
    deletedAt: null,
  };
}

describe("point encoding", () => {
  it("round-trips points at the stored precision", () => {
    const pts = [10.04, 20.06, 0.333, -5.55, 7, 1];
    const enc = encodePoints(pts);
    expect(enc).toBe("10,20.1,0.33;-5.5,7,1");
    expect(isValidEncodedPoints(enc)).toBe(true);
    expect(decodePoints(enc)).toEqual([10, 20.1, 0.33, -5.5, 7, 1]);
  });

  it("ignores a trailing incomplete point and rejects malformed strings", () => {
    expect(encodePoints([1, 2, 0.5, 3, 4])).toBe("1,2,0.5");
    expect(isValidEncodedPoints("")).toBe(false);
    expect(isValidEncodedPoints("1,2")).toBe(false);
    expect(isValidEncodedPoints("1,2,0.5;")).toBe(false);
    expect(isValidEncodedPoints("1,2,-0.5")).toBe(false);
    expect(isValidEncodedPoints("1e3,2,0.5")).toBe(false);
    expect(decodePoints("")).toEqual([]);
    expect(decodePoints("1,2;x,3,0.4;5,6,0.7")).toEqual([1, 2, 0.5, 5, 6, 0.7]);
  });

  it("refuses stroke operations with invalid points or colours", () => {
    const base = { opId: "op_12345678", kind: "stroke.add", documentId: DOC, ts: 1 };
    const stroke = { id: "stk_12345678", pageId: PAGE, tool: "pen", color: "#1e293b", width: 0.9, points: "1,2,0.5;3,4,0.5", createdAt: 1 };
    expect(syncOp.safeParse({ ...base, stroke }).success).toBe(true);
    expect(syncOp.safeParse({ ...base, stroke: { ...stroke, points: "1,2" } }).success).toBe(false);
    expect(syncOp.safeParse({ ...base, stroke: { ...stroke, color: "red" } }).success).toBe(false);
    expect(syncOp.safeParse({ ...base, stroke: { ...stroke, width: 0 } }).success).toBe(false);
  });
});

describe("geometry helpers", () => {
  it("computes padded bounding boxes and intersections", () => {
    const b = pointsBBox([10, 20, 0.5, 30, 5, 0.5], 2);
    expect(b).toEqual({ minX: 8, minY: 3, maxX: 32, maxY: 22 });
    expect(pointsBBox([])).toEqual({ minX: 0, minY: 0, maxX: 0, maxY: 0 });
    expect(bboxIntersects(b, { minX: 32, minY: 22, maxX: 40, maxY: 40 })).toBe(true);
    expect(bboxIntersects(b, { minX: 33, minY: 0, maxX: 40, maxY: 40 })).toBe(false);
  });

  it("measures distance to a segment, including its ends", () => {
    expect(distToSegment(5, 3, 0, 0, 10, 0)).toBeCloseTo(3);
    expect(distToSegment(-4, 3, 0, 0, 10, 0)).toBeCloseTo(5);
    expect(distToSegment(1, 1, 2, 2, 2, 2)).toBeCloseTo(Math.SQRT2);
  });

  it("hit-tests strokes along their segments, not only at the points", () => {
    const line = [0, 0, 0.5, 100, 0, 0.5];
    expect(strokeHitTest(line, 50, 4, 5)).toBe(true);
    expect(strokeHitTest(line, 50, 6, 5)).toBe(false);
    expect(strokeHitTest([10, 10, 0.5], 12, 12, 3)).toBe(true);
    expect(strokeHitTest([], 0, 0, 100)).toBe(false);
  });

  it("tells real pen pressure from the constant value of a mouse or finger", () => {
    expect(hasRealPressure([0, 0, 0.5, 1, 1, 0.5, 2, 2, 0.5])).toBe(false);
    expect(hasRealPressure([0, 0, 0.2, 1, 1, 0.5])).toBe(true);
    expect(hasRealPressure([0, 0, 0.2])).toBe(false);
    expect(freehandOptions(1, "pen", false)).toMatchObject({ size: 2, thinning: 0.6, simulatePressure: false });
    expect(freehandOptions(3, "highlighter", true)).toMatchObject({ size: 12, thinning: 0, simulatePressure: true });
  });

  it("builds closed SVG outlines", () => {
    expect(outlineToSvgPath([])).toBe("");
    expect(outlineToSvgPath([[0, 0], [1.234, 2], [3, 4.5678]])).toBe("M 0 0 L 1.23 2 L 3 4.57 Z");
    const d = strokePath([10, 10, 0.5, 20, 20, 0.5, 30, 10, 0.5], 1, "pen");
    expect(d.startsWith("M ")).toBe(true);
    expect(d.endsWith(" Z")).toBe(true);
  });

  it("caches stroke geometry by id", () => {
    const s = { id: "stk_cache01", points: "10,10,0.5;20,20,0.5", width: 1, tool: "pen" as const };
    const g = geometry(s);
    expect(geometry(s)).toBe(g);
    expect(g.pts).toEqual([10, 10, 0.5, 20, 20, 0.5]);
    expect(g.bbox).toEqual({ minX: 8, minY: 8, maxX: 22, maxY: 22 });
  });
});

describe("area erase and page layout", () => {
  const rect = { minX: 40, minY: -10, maxX: 60, maxY: 10 };

  it("keeps the parts of a stroke outside the cleared area", () => {
    const pts: number[] = [];
    for (let x = 0; x <= 100; x += 10) pts.push(x, 0, 0.5);
    const runs = splitOutside(pts, rect);
    expect(runs).toHaveLength(2);
    expect(runs[0].filter((_, i) => i % 3 === 0)).toEqual([0, 10, 20, 30]);
    expect(runs[1].filter((_, i) => i % 3 === 0)).toEqual([70, 80, 90, 100]);
    expect(touchesRect(pts, rect)).toBe(true);
  });

  it("drops single points left over after a split", () => {
    const pts = [30, 0, 0.5, 50, 0, 0.5, 70, 0, 0.5, 80, 0, 0.5];
    const runs = splitOutside(pts, rect);
    expect(runs).toEqual([[70, 0, 0.5, 80, 0, 0.5]]);
    expect(touchesRect([0, 50, 0.5, 100, 50, 0.5], rect)).toBe(false);
  });

  it("places new pages between neighbours or after the last page", () => {
    const pages = [page("p1", 1000), page("p2", 2000)];
    expect(sortKeyAfter(pages, 0)).toBe(1500);
    expect(sortKeyAfter(pages, 1)).toBe(3000);
    expect(sortKeyAfter([], -1)).toBe(1000);
  });

  it("rules lined pages inside the margins and leaves blank pages empty", () => {
    const d = backgroundPath("lined", 595.28, 841.89);
    const lines = d.split("M").filter(Boolean);
    expect(lines[0]).toBe("36 72H559.28");
    expect(lines).toHaveLength(Math.floor((841.89 - 40 - 72) / LINE_SPACING) + 1);
    expect(backgroundPath("grid", 100, 100).length).toBeGreaterThan(0);
    expect(backgroundPath("blank", 100, 100)).toBe("");
  });
});

describe("local copy of a document", () => {
  const stroke = (id: string): LocalStroke => ({
    id,
    documentId: DOC,
    pageId: PAGE,
    tool: "pen",
    color: "#1e293b",
    width: 0.9,
    points: "1,2,0.5;3,4,0.5",
    createdAt: 1,
    deleted: false,
    stateTs: 1,
  });

  it("applies stroke changes with the latest timestamp winning", () => {
    const strokes = new Map<string, LocalStroke>();
    const pages = new Map<string, LocalPage>();
    const s = stroke("stk_aaaaaaaa");
    const { documentId: _d, deleted: _x, stateTs: _t, ...wire } = s;
    applyOpToRecords({ opId: "op_000001a", kind: "stroke.add", documentId: DOC, ts: 10, stroke: wire }, strokes, pages);
    applyOpToRecords({ opId: "op_000002a", kind: "stroke.delete", documentId: DOC, ts: 30, strokeIds: [s.id] }, strokes, pages);
    // An older restore that arrives late must not bring the stroke back.
    applyOpToRecords({ opId: "op_000003a", kind: "stroke.restore", documentId: DOC, ts: 20, strokeIds: [s.id] }, strokes, pages);
    expect(strokes.get(s.id)).toMatchObject({ deleted: true, stateTs: 30 });
    applyOpToRecords({ opId: "op_000004a", kind: "stroke.restore", documentId: DOC, ts: 40, strokeIds: [s.id] }, strokes, pages);
    expect(strokes.get(s.id)).toMatchObject({ deleted: false, stateTs: 40 });
    // Adding the same stroke again is a no-op.
    applyOpToRecords({ opId: "op_000005a", kind: "stroke.add", documentId: DOC, ts: 50, stroke: { ...wire, color: "#b91c1c" } }, strokes, pages);
    expect(strokes.get(s.id)?.color).toBe("#1e293b");
  });

  it("adds and deletes answer pages but never printed pages", () => {
    const strokes = new Map<string, LocalStroke>();
    const pages = new Map<string, LocalPage>([["pdf_page01", page("pdf_page01", 1000, "pdf")]]);
    applyOpToRecords(
      {
        opId: "op_000006a",
        kind: "page.add",
        documentId: DOC,
        ts: 5,
        page: { id: "pg_added01", kind: "lined", label: "Extra page", width: 595.28, height: 841.89, sortKey: 2000, questionId: null },
      },
      strokes,
      pages,
    );
    expect(pages.get("pg_added01")).toMatchObject({ kind: "lined", deletedAt: null });
    applyOpToRecords({ opId: "op_000007a", kind: "page.delete", documentId: DOC, ts: 6, pageId: "pg_added01" }, strokes, pages);
    applyOpToRecords({ opId: "op_000008a", kind: "page.delete", documentId: DOC, ts: 6, pageId: "pdf_page01" }, strokes, pages);
    expect(pages.get("pg_added01")?.deletedAt).not.toBeNull();
    expect(pages.get("pdf_page01")?.deletedAt).toBeNull();
    applyOpToRecords({ opId: "op_000009a", kind: "page.restore", documentId: DOC, ts: 7, pageId: "pg_added01" }, strokes, pages);
    expect(pages.get("pg_added01")?.deletedAt).toBeNull();
  });

  it("only moves the exam timer forward", () => {
    const doc = { timerElapsedSec: 300 };
    applyOpToRecords({ opId: "op_00000aa", kind: "document.timer", documentId: DOC, ts: 1, elapsedSec: 200 }, new Map(), new Map(), doc);
    expect(doc.timerElapsedSec).toBe(300);
    applyOpToRecords({ opId: "op_00000bb", kind: "document.timer", documentId: DOC, ts: 2, elapsedSec: 420 }, new Map(), new Map(), doc);
    expect(doc.timerElapsedSec).toBe(420);
  });
});
