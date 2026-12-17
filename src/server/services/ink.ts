import { and, eq, inArray, isNull, lt, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { inkStrokes, questions, syncOps, workspaceDocuments, workspacePages } from "../db/schema";
import { decodePoints, pointsBBox } from "@shared/ink";
import type { SyncOp, SyncResponse } from "@shared/sync";

// Applies offline handwriting operations. Every op has a client opId; applied opIds are recorded
// so a retried batch is a no-op. Stroke state changes carry the client time `ts`, and the latest
// change wins, so a delete and a later undo arriving out of order still end in the right state.

export function applySyncOps(db: Db, ops: SyncOp[]): SyncResponse {
  const applied: string[] = [];
  const rejected: { opId: string; reason: string }[] = [];
  const now = new Date();

  const tx = db.$client.transaction(() => {
    const known = new Set(
      db
        .select({ opId: syncOps.opId })
        .from(syncOps)
        .where(
          inArray(
            syncOps.opId,
            ops.map((o) => o.opId),
          ),
        )
        .all()
        .map((r) => r.opId),
    );
    const docCache = new Map<string, boolean>();
    const docExists = (id: string) => {
      if (!docCache.has(id)) {
        docCache.set(id, Boolean(db.select({ id: workspaceDocuments.id }).from(workspaceDocuments).where(eq(workspaceDocuments.id, id)).get()));
      }
      return docCache.get(id)!;
    };
    const touched = new Set<string>();

    for (const op of ops) {
      if (known.has(op.opId)) {
        applied.push(op.opId);
        continue;
      }
      if (!docExists(op.documentId)) {
        rejected.push({ opId: op.opId, reason: "document not found" });
        continue;
      }
      const reason = applyOne(db, op);
      if (reason) {
        rejected.push({ opId: op.opId, reason });
        continue;
      }
      db.insert(syncOps).values({ opId: op.opId, appliedAt: now }).onConflictDoNothing().run();
      known.add(op.opId);
      applied.push(op.opId);
      touched.add(op.documentId);
    }
    for (const docId of touched) {
      db.update(workspaceDocuments).set({ updatedAt: now }).where(eq(workspaceDocuments.id, docId)).run();
    }
  });
  tx();
  return { applied, rejected };
}

/** Returns a rejection reason, or null when applied. */
function applyOne(db: Db, op: SyncOp): string | null {
  switch (op.kind) {
    case "stroke.add": {
      const page = db
        .select({ id: workspacePages.id, documentId: workspacePages.documentId })
        .from(workspacePages)
        .where(eq(workspacePages.id, op.stroke.pageId))
        .get();
      if (!page || page.documentId !== op.documentId) return "page not found in this document";
      const pts = decodePoints(op.stroke.points);
      if (pts.length < 3) return "stroke has no points";
      const bb = pointsBBox(pts, op.stroke.width * 2);
      const existing = db.select({ id: inkStrokes.id, documentId: inkStrokes.documentId }).from(inkStrokes).where(eq(inkStrokes.id, op.stroke.id)).get();
      if (existing) return existing.documentId === op.documentId ? null : "stroke id already used";
      db.insert(inkStrokes)
        .values({
          id: op.stroke.id,
          pageId: op.stroke.pageId,
          documentId: op.documentId,
          tool: op.stroke.tool,
          color: op.stroke.color,
          width: op.stroke.width,
          points: op.stroke.points,
          minX: bb.minX,
          minY: bb.minY,
          maxX: bb.maxX,
          maxY: bb.maxY,
          createdAt: new Date(op.stroke.createdAt),
          stateTs: op.ts,
        })
        .run();
      return null;
    }
    case "stroke.delete":
    case "stroke.restore": {
      const deletedAt = op.kind === "stroke.delete" ? new Date(op.ts) : null;
      // Unknown ids are ignored. Among known strokes the latest client time wins.
      for (let i = 0; i < op.strokeIds.length; i += 500) {
        const chunk = op.strokeIds.slice(i, i + 500);
        db.update(inkStrokes)
          .set({ deletedAt, stateTs: op.ts })
          .where(and(inArray(inkStrokes.id, chunk), eq(inkStrokes.documentId, op.documentId), sql`${inkStrokes.stateTs} <= ${op.ts}`))
          .run();
      }
      return null;
    }
    case "page.add": {
      const existing = db.select({ id: workspacePages.id, documentId: workspacePages.documentId }).from(workspacePages).where(eq(workspacePages.id, op.page.id)).get();
      if (existing) return existing.documentId === op.documentId ? null : "page id already used";
      let questionId = op.page.questionId;
      if (questionId && !db.select({ id: questions.id }).from(questions).where(eq(questions.id, questionId)).get()) questionId = null;
      db.insert(workspacePages)
        .values({
          id: op.page.id,
          documentId: op.documentId,
          kind: op.page.kind,
          pdfPage: null,
          questionId,
          label: op.page.label,
          width: op.page.width,
          height: op.page.height,
          sortKey: op.page.sortKey,
          createdAt: new Date(op.ts),
        })
        .run();
      return null;
    }
    case "page.delete":
    case "page.restore": {
      const page = db.select().from(workspacePages).where(eq(workspacePages.id, op.pageId)).get();
      if (!page || page.documentId !== op.documentId) return null;
      if (page.kind === "pdf" && op.kind === "page.delete") return "pages of the paper itself cannot be removed";
      db.update(workspacePages)
        .set({ deletedAt: op.kind === "page.delete" ? new Date(op.ts) : null })
        .where(eq(workspacePages.id, op.pageId))
        .run();
      return null;
    }
    case "document.timer": {
      // The timer only moves forward, so a stale op cannot rewind it.
      db.update(workspaceDocuments)
        .set({ timerElapsedSec: sql`max(${workspaceDocuments.timerElapsedSec}, ${op.elapsedSec})` })
        .where(eq(workspaceDocuments.id, op.documentId))
        .run();
      return null;
    }
  }
}

/** Strokes for a document, optionally including soft-deleted ones (needed for undo across reloads). */
export function documentStrokes(db: Db, documentId: string, includeDeleted = false) {
  const rows = db
    .select()
    .from(inkStrokes)
    .where(includeDeleted ? eq(inkStrokes.documentId, documentId) : and(eq(inkStrokes.documentId, documentId), isNull(inkStrokes.deletedAt)))
    .orderBy(inkStrokes.createdAt)
    .all();
  return rows;
}

export function documentPages(db: Db, documentId: string, includeDeleted = false) {
  return db
    .select()
    .from(workspacePages)
    .where(includeDeleted ? eq(workspacePages.documentId, documentId) : and(eq(workspacePages.documentId, documentId), isNull(workspacePages.deletedAt)))
    .orderBy(workspacePages.sortKey)
    .all();
}

/** Removes sync op records older than 90 days; strokes are already persisted. */
export function pruneSyncOps(db: Db) {
  const cutoff = new Date(Date.now() - 90 * 86_400_000);
  db.delete(syncOps).where(lt(syncOps.appliedAt, cutoff)).run();
}

/** Count of strokes per page, used for submission checks. */
export function strokeCountsByPage(db: Db, documentId: string): Map<string, number> {
  const rows = db
    .select({ pageId: inkStrokes.pageId, n: sql<number>`count(*)` })
    .from(inkStrokes)
    .where(and(eq(inkStrokes.documentId, documentId), isNull(inkStrokes.deletedAt)))
    .groupBy(inkStrokes.pageId)
    .all();
  return new Map(rows.map((r) => [r.pageId, r.n]));
}

