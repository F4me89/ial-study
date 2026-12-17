import { z } from "zod";
import { PAGE_KINDS } from "./constants";
import { MAX_POINTS_PER_STROKE, isValidEncodedPoints } from "./ink";

// Offline operation log for the handwriting workspace. Each operation has a client-generated
// opId; the server records applied opIds so a retried batch is applied once. State changes on
// strokes carry the client timestamp `ts`, and the latest change wins.

const id = z.string().min(8).max(64);

export const strokeAddOp = z.object({
  opId: id,
  kind: z.literal("stroke.add"),
  documentId: id,
  ts: z.number().int().nonnegative(),
  stroke: z.object({
    id,
    pageId: id,
    tool: z.enum(["pen", "highlighter"]),
    color: z.string().regex(/^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/),
    width: z.number().positive().max(60),
    points: z
      .string()
      .max(MAX_POINTS_PER_STROKE * 24)
      .refine(isValidEncodedPoints, "invalid point encoding"),
    createdAt: z.number().int().nonnegative(),
  }),
});

export const strokeDeleteOp = z.object({
  opId: id,
  kind: z.literal("stroke.delete"),
  documentId: id,
  ts: z.number().int().nonnegative(),
  strokeIds: z.array(id).min(1).max(5000),
});

export const strokeRestoreOp = z.object({
  opId: id,
  kind: z.literal("stroke.restore"),
  documentId: id,
  ts: z.number().int().nonnegative(),
  strokeIds: z.array(id).min(1).max(5000),
});

export const pageAddOp = z.object({
  opId: id,
  kind: z.literal("page.add"),
  documentId: id,
  ts: z.number().int().nonnegative(),
  page: z.object({
    id,
    kind: z.enum(PAGE_KINDS),
    label: z.string().max(120).nullable(),
    questionId: z.string().max(64).nullable(),
    width: z.number().positive().max(5000),
    height: z.number().positive().max(5000),
    sortKey: z.number(),
  }),
});

export const pageDeleteOp = z.object({
  opId: id,
  kind: z.literal("page.delete"),
  documentId: id,
  ts: z.number().int().nonnegative(),
  pageId: id,
});

export const pageRestoreOp = z.object({
  opId: id,
  kind: z.literal("page.restore"),
  documentId: id,
  ts: z.number().int().nonnegative(),
  pageId: id,
});

export const timerOp = z.object({
  opId: id,
  kind: z.literal("document.timer"),
  documentId: id,
  ts: z.number().int().nonnegative(),
  elapsedSec: z.number().int().nonnegative(),
});

export const syncOp = z.discriminatedUnion("kind", [strokeAddOp, strokeDeleteOp, strokeRestoreOp, pageAddOp, pageDeleteOp, pageRestoreOp, timerOp]);
export type SyncOp = z.infer<typeof syncOp>;

export const syncRequest = z.object({ ops: z.array(syncOp).min(1).max(500) });
export type SyncRequest = z.infer<typeof syncRequest>;

export interface SyncResponse {
  /** opIds that are now applied (including ones applied earlier). */
  applied: string[];
  /** opIds rejected permanently, with the reason. The client drops these from its queue. */
  rejected: { opId: string; reason: string }[];
}
