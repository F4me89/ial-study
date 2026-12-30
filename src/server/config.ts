import { existsSync } from "node:fs";
import path from "node:path";
import { DEFAULT_STRONG_MODEL, EFFORT_LEVELS, type EffortLevel } from "@shared/constants";

// Loads .env (if present) and exposes typed configuration. The API key is read here and only
// ever used server-side.

if (existsSync(".env") && typeof process.loadEnvFile === "function") {
  process.loadEnvFile(".env");
}

function effort(name: string, fallback: EffortLevel): EffortLevel {
  const v = process.env[name];
  return v && (EFFORT_LEVELS as readonly string[]).includes(v) ? (v as EffortLevel) : fallback;
}

export interface AppConfig {
  port: number;
  host: string;
  dataDir: string;
  dbPath: string;
  uploadsDir: string;
  backupsDir: string;
  clientDir: string;
  migrationsDir: string;
  secureCookies: boolean;
  isProduction: boolean;
  anthropicApiKey: string | null;
  model: string;
  /** The model that marks answers. null: the same model as everything else. */
  markingModel: string | null;
  /** The model that answers in the tutor chat. null: the same model as everything else. */
  tutorModel: string | null;
  /** The stronger model behind the "Re-mark" button. */
  strongModel: string;
  /** "off": a declined request stays declined. "default": opt in to Anthropic's server-side fallback. */
  refusalFallback: "off" | "default";
  efforts: { tutor: EffortLevel; marking: EffortLevel; remark: EffortLevel; transcription: EffortLevel; generation: EffortLevel; light: EffortLevel };
  backupIntervalHours: number;
  backupKeep: number;
  /** Where the student adds the API key, for messages when it is missing. */
  apiKeyHelp: string;
  /** True in the iPad-only version, where Claude is called from the browser. */
  browser?: boolean;
}

export function loadConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  const dataDir = path.resolve(overrides.dataDir ?? process.env.DATA_DIR ?? "./data");
  const root = process.cwd();
  const cfg: AppConfig = {
    port: Number(process.env.PORT ?? 3000),
    host: process.env.HOST ?? "0.0.0.0",
    dataDir,
    dbPath: path.join(dataDir, "ial.sqlite"),
    uploadsDir: path.join(dataDir, "uploads"),
    backupsDir: path.join(dataDir, "backups"),
    clientDir: path.resolve(root, "dist/client"),
    migrationsDir: path.resolve(root, "drizzle"),
    secureCookies: process.env.SECURE_COOKIES === "true",
    isProduction: process.env.NODE_ENV === "production",
    anthropicApiKey: process.env.ANTHROPIC_API_KEY?.trim() || null,
    model: process.env.CLAUDE_MODEL?.trim() || "claude-sonnet-5-5",
    markingModel: process.env.CLAUDE_MARKING_MODEL?.trim() || null,
    tutorModel: process.env.CLAUDE_TUTOR_MODEL?.trim() || null,
    strongModel: process.env.CLAUDE_STRONG_MODEL?.trim() || DEFAULT_STRONG_MODEL,
    refusalFallback: process.env.AI_REFUSAL_FALLBACK === "default" ? "default" : "off",
    efforts: {
      tutor: effort("AI_EFFORT_TUTOR", "medium"),
      marking: effort("AI_EFFORT_MARKING", "medium"),
      remark: effort("AI_EFFORT_REMARK", "high"),
      transcription: effort("AI_EFFORT_TRANSCRIPTION", "medium"),
      generation: effort("AI_EFFORT_GENERATION", "high"),
      light: effort("AI_EFFORT_LIGHT", "low"),
    },
    backupIntervalHours: Number(process.env.BACKUP_INTERVAL_HOURS ?? 12),
    backupKeep: Number(process.env.BACKUP_KEEP ?? 30),
    apiKeyHelp: "Set ANTHROPIC_API_KEY in the server's .env file and restart the server.",
  };
  return { ...cfg, ...overrides, dataDir };
}
