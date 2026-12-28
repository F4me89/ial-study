import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AppContext } from "../app";
import { body, idParam, params, query } from "../lib/http";
import { Rating } from "ts-fsrs";
import {
  buildQueue,
  cardReviews,
  cardsInScope,
  createCard,
  createCards,
  deleteCard,
  flashcardStats,
  formulaCardsForTopics,
  previewIntervals,
  QUEUE_KINDS,
  reviewCard,
  updateCard,
} from "../services/flashcards";
import { flashcardsFromText } from "../ai/features";
import { recomputeUnit } from "../services/progress";
import { requireSubject, subjectQuery } from "../services/subjectScope";
import { FLASHCARD_SOURCES } from "@shared/constants";

const csv = z
  .string()
  .optional()
  .transform((v) => (v ? v.split(",").filter(Boolean) : undefined));

export function registerFlashcardRoutes(app: FastifyInstance, { db, ai }: AppContext) {
  app.get("/api/flashcards", async (req) => {
    const q = query(
      req,
      z.object({
        subjectId: z.string().optional(),
        unitId: z.string().optional(),
        topicId: z.string().optional(),
        source: z.enum(FLASHCARD_SOURCES).optional(),
        search: z.string().max(200).optional(),
        limit: z.coerce.number().int().optional(),
        offset: z.coerce.number().int().optional(),
      }),
    );
    requireSubject(db, q);
    return cardsInScope(db, q);
  });

  app.post("/api/flashcards", async (req) => {
    const input = body(
      req,
      z.object({ unitId: z.string(), topicId: z.string().nullable().optional(), front: z.string().min(1).max(2000), back: z.string().min(1).max(4000), explanation: z.string().max(4000).nullable().optional() }),
    );
    return createCard(db, { ...input, source: "manual" });
  });

  app.patch("/api/flashcards/:id", async (req) => {
    const { id } = params(req, idParam);
    const input = body(
      req,
      z.object({
        front: z.string().min(1).max(2000).optional(),
        back: z.string().min(1).max(4000).optional(),
        explanation: z.string().max(4000).nullable().optional(),
        topicId: z.string().nullable().optional(),
        suspended: z.boolean().optional(),
      }),
    );
    return updateCard(db, id, input);
  });

  app.delete("/api/flashcards/:id", async (req) => {
    deleteCard(db, params(req, idParam).id);
    return { ok: true };
  });

  app.get("/api/flashcards/queue", async (req) => {
    const q = query(
      req,
      z.object({ kind: z.enum(QUEUE_KINDS).default("due"), unitIds: csv, topicIds: csv, subjectId: z.string().optional(), limit: z.coerce.number().int().min(1).max(200).optional() }),
    );
    const now = new Date();
    const cards = buildQueue(db, { ...q, now });
    return { cards: cards.map((c) => ({ ...c, intervals: previewIntervals(db, c, now) })) };
  });

  app.post("/api/flashcards/:id/review", async (req) => {
    const { id } = params(req, idParam);
    const input = body(req, z.object({ rating: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]), durationMs: z.number().int().min(0).max(3_600_000).optional(), sessionId: z.string().nullable().optional() }));
    const card = reviewCard(db, id, input.rating as Rating.Again | Rating.Hard | Rating.Good | Rating.Easy, { durationMs: input.durationMs, sessionId: input.sessionId });
    if (input.rating === Rating.Again && card.topicId) recomputeUnit(db, card.unitId);
    return { card, intervals: previewIntervals(db, card) };
  });

  app.get("/api/flashcards/stats", async (req) => flashcardStats(db, requireSubject(db, query(req, subjectQuery))));

  app.get("/api/flashcards/:id/reviews", async (req) => cardReviews(db, params(req, idParam).id));

  app.post("/api/flashcards/formula", async (req) => {
    const input = body(req, z.object({ unitId: z.string(), topicIds: z.array(z.string()).max(100).optional() }));
    const r = createCards(db, formulaCardsForTopics(db, input.unitId, input.topicIds));
    return { created: r.created.length, duplicates: r.duplicates.length };
  });

  app.post("/api/flashcards/from-text", async (req) => {
    const input = body(req, z.object({ unitId: z.string(), topicId: z.string().nullable().optional(), text: z.string().min(20).max(60_000), max: z.number().int().min(1).max(15).optional() }));
    const r = await flashcardsFromText(db, ai, { ...input, source: "ai_generated" });
    return { created: r.created, duplicates: r.duplicates };
  });
}
