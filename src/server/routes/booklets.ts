import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AppContext } from "../app";
import { badRequest, body, idParam, params, query } from "../lib/http";
import { SELF_MARKS } from "@shared/constants";
import { tutorTurnsForDocument } from "../ai/tutor";
import { answerBookletQuestion, bookletDetail, downloadBooklet, listBooklets, removeBooklet, saveBookletIndex, saveQuestionImages, selfMarkAttempt, uploadBooklet } from "../services/booklets";
import { topicalSetsOn } from "../services/topical";
import { readUpload } from "./questions";

/** A MadAsMaths booklet's path on its site, or the name of a set of questions by topic. */
const file = z.string().min(5).max(200);
const topicId = z.string().max(40).nullable().optional();
const fileId = z.string().regex(/^[a-f0-9]{64}$/);

const size = z.number().finite().min(10).max(5000);
const at = z.number().finite().min(-50).max(5000);
const page = z.number().int().min(1).max(1000);
const box = z.object({ page, x0: at, y0: at, x1: at, y1: at });

export function registerBookletRoutes(app: FastifyInstance, { db, storage }: AppContext) {
  app.get("/api/booklets", async () => listBooklets(db));

  /** Sets of questions by topic that have questions on this one. */
  app.get("/api/topical", async (req) => topicalSetsOn(db, query(req, z.object({ topicId: z.string().max(40) })).topicId));

  app.get("/api/booklet", async (req) => {
    const input = query(req, z.object({ file, topicId }));
    return bookletDetail(db, storage, input.file, input.topicId ?? null);
  });

  app.post("/api/booklet/download", async (req) => {
    const input = body(req, z.object({ file, topicId }));
    return downloadBooklet(db, storage, input.file, input.topicId ?? null);
  });

  app.post("/api/booklet/upload", async (req) => {
    const up = await readUpload(req);
    const input = z.object({ file, topicId: z.string().max(40).optional() }).safeParse(up.fields);
    if (!input.success) throw badRequest("Say which booklet this PDF is.");
    return uploadBooklet(db, storage, input.data.file, up, input.data.topicId || null);
  });

  // The questions are found in the page by the PDF reader, which only runs in the browser.
  app.post("/api/booklet/index", async (req) => {
    const input = body(
      req,
      z.object({
        file,
        fileId,
        pages: z.array(z.object({ width: size, height: size })).min(1).max(1000),
        questions: z
          .array(
            z.object({
              number: z.string().min(1).max(20),
              stars: z.string().max(10).nullable(),
              section: z.string().max(200).nullable(),
              parts: z.array(z.object({ page, top: at, bottom: at })).min(1).max(20),
              answers: z.array(box).max(200),
              solutions: z.array(box).max(100),
              covers: z.array(box).max(300),
            }),
          )
          .max(2000),
      }),
    );
    return saveBookletIndex(db, storage, input.file, input);
  });

  app.post("/api/booklet/remove", async (req) => {
    const input = body(req, z.object({ file, topicId }));
    return removeBooklet(db, storage, input.file, input.topicId ?? null);
  });

  // ------------------------------------------------------------------ answers, one question at a time
  const images = z.array(fileId).max(20);

  app.post("/api/documents/:id/answers", async (req) => {
    const { id } = params(req, idParam);
    const input = body(
      req,
      z.object({
        questionId: z.string(),
        pageIds: z.array(z.string()).max(60),
        imageFileIds: images,
        typedAnswer: z.string().max(60_000).nullable().optional(),
        questionImageIds: images.optional(),
        solutionImageIds: images.optional(),
        selfMark: z.enum(SELF_MARKS).optional(),
      }),
    );
    return answerBookletQuestion(db, id, input, { tutorAssisted: tutorTurnsForDocument(db, id, input.questionId) > 0 });
  });

  app.post("/api/questions/:id/images", async (req) => {
    saveQuestionImages(db, params(req, idParam).id, body(req, z.object({ questionImageIds: images, solutionImageIds: images })));
    return { ok: true };
  });

  app.post("/api/attempts/:id/self-mark", async (req) => selfMarkAttempt(db, params(req, idParam).id, body(req, z.object({ mark: z.enum(SELF_MARKS) })).mark));
}
