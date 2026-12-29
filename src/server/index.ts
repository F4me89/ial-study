import { loadConfig } from "./config";
import { openDb } from "./db/client";
import { buildApp, createContext } from "./app";
import { scheduleBackups } from "./services/backup";
import { recomputeAll } from "./services/progress";
import { pruneSyncOps } from "./services/ink";
import { catalogueNeedsSeeding, seedPearsonCatalogue } from "./services/catalogue";
import type { Catalogue } from "@shared/pearson/types";
import { cardsNeedSeeding, seedBuiltInCards } from "./services/builtInCards";
import type { BuiltInCards } from "@shared/cards/parse";
import cardsJson from "@shared/cards/cards.json";
import catalogueJson from "@shared/pearson/catalogue.json";

async function main() {
  const config = loadConfig();
  const db = openDb({ dbPath: config.dbPath, migrationsDir: config.migrationsDir });
  const ctx = createContext(config, db);
  const app = await buildApp(ctx, { logger: true });
  const log = (msg: string) => app.log.info(msg);

  if (catalogueNeedsSeeding(db)) {
    const r = seedPearsonCatalogue(db, catalogueJson as unknown as Catalogue);
    log(`Pearson catalogue ready: ${r.papers} papers, ${r.documents} new documents, ${r.questions} new questions.`);
  }

  if (cardsNeedSeeding(db)) {
    const r = seedBuiltInCards(db, cardsJson as unknown as BuiltInCards);
    log(`Built-in flashcards ready: ${r.added} added, ${r.updated} updated, ${r.removed} removed.`);
  }

  recomputeAll(db);
  pruneSyncOps(db);
  const stopBackups = scheduleBackups(db, config.backupsDir, config.backupIntervalHours, config.backupKeep, log);

  // Report the model status at startup. The configured model is used as is; nothing is swapped.
  if (ctx.ai.configured) {
    ctx.ai
      .verifyModel()
      .then((c) => (c.ok ? log(`Claude model ${c.model} is available (${c.displayName ?? "no display name"}).`) : app.log.warn(`Claude model ${c.model} is not usable: ${c.error}`)))
      .catch((err) => app.log.warn(`Model check failed: ${err instanceof Error ? err.message : String(err)}`));
  } else {
    app.log.warn("ANTHROPIC_API_KEY is not set. AI features (tutor, marking, lessons, question generation) are off.");
  }

  await app.listen({ port: config.port, host: config.host });

  const shutdown = async (signal: string) => {
    log(`${signal} received, shutting down.`);
    stopBackups();
    await app.close();
    db.$client.close();
    process.exit(0);
  };
  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
