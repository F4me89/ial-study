import type { FastifyInstance } from "fastify";
import { gte, sql } from "drizzle-orm";
import { z } from "zod";
import type { AppContext } from "../app";
import { badRequest, body } from "../lib/http";
import { aiUsage, settings } from "../db/schema";
import { SUBJECTS } from "@shared/curriculum";
import { USER_SETTING_KEYS, setSetting } from "../services/settings";

const settingValidators: Record<(typeof USER_SETTING_KEYS)[number], z.ZodType> = {
  "flashcards.retention": z.number().min(0.75).max(0.97),
  "flashcards.newPerDay": z.number().int().min(0).max(200),
  "tutor.style": z.enum(["concise", "detailed"]),
  "ink.palmRejection": z.boolean(),
  "ink.defaultColor": z.string().regex(/^#[0-9a-fA-F]{6}$/),
  "ink.defaultWidth": z.number().min(0.5).max(12),
  "display.theme": z.enum(["light", "dark", "system"]),
  "study.subject": z.enum(SUBJECTS.map((s) => s.id) as [string, ...string[]]),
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

  app.get("/api/ai/usage", async () => {
    const since = new Date(Date.now() - 30 * 86_400_000);
    return db
      .select({
        feature: aiUsage.feature,
        model: aiUsage.model,
        requests: sql<number>`count(*)`,
        inputTokens: sql<number>`sum(${aiUsage.inputTokens})`,
        outputTokens: sql<number>`sum(${aiUsage.outputTokens})`,
        cacheReadTokens: sql<number>`sum(${aiUsage.cacheReadTokens})`,
      })
      .from(aiUsage)
      .where(gte(aiUsage.createdAt, since))
      .groupBy(aiUsage.feature, aiUsage.model)
      .all();
  });
}
