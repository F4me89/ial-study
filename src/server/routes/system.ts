import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AppContext } from "../app";
import { badRequest, body, query } from "../lib/http";
import { settings } from "../db/schema";
import { SUBJECT_CONFIGS } from "@shared/subjects";
import { aiCosts } from "../services/aiCosts";
import { USER_SETTING_KEYS, setSetting } from "../services/settings";

const subjectIds = z.enum(SUBJECT_CONFIGS.map((s) => s.id) as [string, ...string[]]);

const settingValidators: Record<(typeof USER_SETTING_KEYS)[number], z.ZodType> = {
  "flashcards.retention": z.number().min(0.75).max(0.97),
  "flashcards.newPerDay": z.number().int().min(0).max(200),
  "tutor.style": z.enum(["concise", "detailed"]),
  "ink.palmRejection": z.boolean(),
  "ink.defaultColor": z.string().regex(/^#[0-9a-fA-F]{6}$/),
  "ink.defaultWidth": z.number().min(0.5).max(12),
  "display.theme": z.enum(["light", "dark", "system"]),
  "study.subject": subjectIds,
  "study.visibleSubjects": z.array(subjectIds).min(1).max(SUBJECT_CONFIGS.length),
};

export function registerSystemRoutes(app: FastifyInstance, { db, ai }: AppContext) {
  app.get("/api/settings", async () => {
    const rows = db.select().from(settings).all();
    return Object.fromEntries(rows.filter((r) => (USER_SETTING_KEYS as readonly string[]).includes(r.key)).map((r) => [r.key, r.value]));
  });

  app.patch("/api/settings", async (req) => {
    const input = body(req, z.record(z.string(), z.unknown()));
    for (const [key, value] of Object.entries(input)) {
      const validator = settingValidators[key as keyof typeof settingValidators];
      if (!validator) throw badRequest(`Unknown setting ${key}.`);
      const parsed = validator.safeParse(value);
      if (!parsed.success) throw badRequest(`Invalid value for ${key}.`);
      setSetting(db, key, parsed.data);
    }
    return { ok: true };
  });

  app.get("/api/ai/status", async () => ai.status());

  app.post("/api/ai/verify", async () => {
    const check = await ai.verifyModel();
    return { ...ai.status(), check };
  });

  // The app sends the start of the month where the student is.
  app.get("/api/ai/usage", async (req) => {
    const { since, subjectId } = query(req, z.object({ since: z.iso.datetime({ offset: true }).optional(), subjectId: z.string().optional() }));
    const now = new Date();
    return aiCosts(db, since ? new Date(since) : new Date(now.getFullYear(), now.getMonth(), 1), subjectId);
  });
}
