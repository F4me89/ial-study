import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import type { AppConfig } from "../config";
import type { Db } from "../db/client";
import { aiUsage } from "../db/schema";
import { newId } from "../lib/ids";
import { HttpError } from "../lib/http";
import { getSetting, setSetting } from "../services/settings";
import { costUsd } from "@shared/aiPrices";
import type { EffortLevel } from "@shared/constants";

// One place for every Claude call. The model comes from configuration and is never swapped
// for another one by this code. Each result records the model that actually answered.

export type Feature = "tutor" | "marking" | "remark" | "tips" | "transcription" | "generation" | "light" | "indexing" | "lesson" | "summary" | "flashcards" | "verify";

export interface ModelCheck {
  ok: boolean;
  model: string;
  checkedAt: string;
  displayName?: string;
  error?: string;
}

export interface AiStatus {
  configured: boolean;
  model: string;
  /** The model chosen for marking, or null when marking uses the main model. */
  markingModel: string | null;
  /** The model chosen for the tutor, or null when the tutor uses the main model. */
  tutorModel: string | null;
  /** The stronger model behind the "Re-mark" button. */
  strongModel: string;
  refusalFallback: "off" | "default";
  check: ModelCheck | null;
  markingCheck: ModelCheck | null;
  tutorCheck: ModelCheck | null;
  message: string;
}

export interface CacheControl {
  type: "ephemeral";
  ttl?: "5m" | "1h";
}

/** Content block shapes we send. Kept loose so tests can use a fake client. */
export type ContentBlock =
  | { type: "text"; text: string; cache_control?: CacheControl }
  | { type: "image"; source: { type: "base64"; media_type: "image/jpeg" | "image/png" | "image/webp"; data: string } }
  | { type: "document"; source: { type: "base64"; media_type: "application/pdf"; data: string }; title?: string; cache_control?: CacheControl };

export interface ApiMessage {
  role: "user" | "assistant" | "system";
  content: string | ContentBlock[] | unknown[];
}

export interface ApiResponse {
  id?: string;
  model: string;
  content: Array<{ type: string; text?: string; [k: string]: unknown }>;
  stop_reason: string | null;
  stop_details?: { category?: string | null; explanation?: string | null } | null;
  usage?: {
    input_tokens?: number;
    output_tokens?: number;
    cache_read_input_tokens?: number | null;
    cache_creation_input_tokens?: number | null;
    /** The written tokens again, split by how long the cache keeps them. */
    cache_creation?: { ephemeral_5m_input_tokens?: number; ephemeral_1h_input_tokens?: number } | null;
  };
}

export interface StreamLike {
  on(event: "text", cb: (delta: string) => void): unknown;
  finalMessage(): Promise<ApiResponse>;
  abort(): void;
}

/** The subset of the SDK client this service uses. Tests pass a fake with the same shape. */
export interface ClaudeClient {
  messages: {
    create(params: Record<string, unknown>, options?: Record<string, unknown>): Promise<ApiResponse>;
    stream(params: Record<string, unknown>, options?: Record<string, unknown>): StreamLike;
  };
  beta?: {
    messages: {
      create(params: Record<string, unknown>, options?: Record<string, unknown>): Promise<ApiResponse>;
      stream(params: Record<string, unknown>, options?: Record<string, unknown>): StreamLike;
    };
  };
  models: { retrieve(id: string): Promise<{ id: string; display_name?: string }> };
}

export class AiUnavailableError extends HttpError {
  constructor(message: string) {
    super(503, message, "ai_unavailable");
  }
}

export class AiRefusalError extends HttpError {
  constructor(
    public category: string | null,
    public model: string,
  ) {
    super(
      422,
      `Claude (${model}) declined this request${category ? ` (safety category: ${category})` : ""}. ` +
        "This sometimes happens with sensitive historical topics. Nothing was sent to another model. " +
        "Try rephrasing the request, or ask about a narrower part of the topic.",
      "ai_refusal",
    );
  }
}

export class AiOutputError extends HttpError {
  constructor(message: string) {
    super(502, message, "ai_output");
  }
}

export interface CallOptions {
  feature: Feature;
  effortKey: keyof AppConfig["efforts"];
  system: string | ContentBlock[];
  messages: ApiMessage[];
  maxTokens: number;
  signal?: AbortSignal;
  /** Caches the whole request, so the next one that starts the same way reads it at a fraction of the price. */
  cache?: CacheControl;
  /** What the request is about, to add up the cost of each question. */
  about?: { questionId?: string | null; attemptId?: string | null };
}

export interface StructuredResult<T> {
  data: T;
  model: string;
  stopReason: string | null;
  usage: ApiResponse["usage"];
}

const MODEL_CHECK_KEY = "ai.modelCheck";
/** The kinds of request that can have a model of their own, and where the last check of it is kept. */
const OWN_MODEL_CHECKS = { marking: "ai.markingModelCheck", tutor: "ai.tutorModelCheck" } as const;

export class AiService {
  private current: ClaudeClient | null;

  constructor(
    private config: AppConfig,
    private db: Db,
    client?: ClaudeClient | null,
  ) {
    this.current = client !== undefined ? client : this.makeClient(config.anthropicApiKey);
  }

  private makeClient(apiKey: string | null): ClaudeClient | null {
    if (!apiKey) return null;
    // In the iPad-only version the request goes straight from the browser to Anthropic,
    // with the key the student entered on this device.
    return new Anthropic({ apiKey, maxRetries: 2, timeout: 10 * 60_000, dangerouslyAllowBrowser: this.config.browser === true }) as unknown as ClaudeClient;
  }

  get client(): ClaudeClient | null {
    return this.current;
  }

  /** Used by the iPad-only version when the key is entered or removed in Settings. */
  setApiKey(apiKey: string | null) {
    this.config.anthropicApiKey = apiKey;
    this.current = this.makeClient(apiKey);
  }

  get model() {
    return this.config.model;
  }

  /** The model for one kind of request. Marking and the tutor can have their own if the student chose one, and "Re-mark" uses the stronger model. */
  modelFor(feature: Feature): string {
    if (feature === "remark") return this.config.strongModel;
    return (feature === "marking" && this.config.markingModel) || (feature === "tutor" && this.config.tutorModel) || this.config.model;
  }

  /** The model that marking or the tutor has to itself, and the last check of it. null: it uses the main model. */
  private ownModel(feature: keyof typeof OWN_MODEL_CHECKS): { model: string | null; check: ModelCheck | null } {
    const model = this.modelFor(feature);
    if (model === this.model) return { model: null, check: null };
    const check = getSetting<ModelCheck | null>(this.db, OWN_MODEL_CHECKS[feature], null);
    return { model, check: check?.model === model ? check : null };
  }

  get configured() {
    return this.client !== null;
  }

  get apiKeyHelp() {
    return this.config.apiKeyHelp;
  }

  status(): AiStatus {
    const check = getSetting<ModelCheck | null>(this.db, MODEL_CHECK_KEY, null);
    const relevant = check && check.model === this.model ? check : null;
    const marking = this.ownModel("marking");
    const tutor = this.ownModel("tutor");
    let message: string;
    if (!this.configured) message = `No API key is configured. ${this.config.apiKeyHelp} AI features are switched off until then.`;
    else if (!relevant) message = `Model ${this.model} has not been checked yet.`;
    else if (relevant.ok) message = `Model ${this.model} is available${relevant.displayName ? ` (${relevant.displayName})` : ""}.`;
    else message = `Model ${this.model} could not be used: ${relevant.error}`;
    return {
      configured: this.configured,
      model: this.model,
      markingModel: marking.model,
      tutorModel: tutor.model,
      strongModel: this.config.strongModel,
      refusalFallback: this.config.refusalFallback,
      check: relevant,
      markingCheck: marking.check,
      tutorCheck: tutor.check,
      message,
    };
  }

  /** Checks the configured model IDs against the Models API. Does not try any other model. */
  async verifyModel(): Promise<ModelCheck> {
    const own = (Object.keys(OWN_MODEL_CHECKS) as (keyof typeof OWN_MODEL_CHECKS)[]).filter((f) => this.ownModel(f).model);
    const [main, ...others] = await Promise.all([this.model, ...own.map((f) => this.modelFor(f))].map((m) => this.checkModel(m)));
    if (this.client) {
      setSetting(this.db, MODEL_CHECK_KEY, main);
      own.forEach((f, i) => setSetting(this.db, OWN_MODEL_CHECKS[f], others[i]));
    }
    return main!;
  }

  private async checkModel(model: string): Promise<ModelCheck> {
    const checkedAt = new Date().toISOString();
    if (!this.client) {
      return { ok: false, model, checkedAt, error: "No API key configured." };
    }
    try {
      const info = await this.client.models.retrieve(model);
      return { ok: true, model, checkedAt, displayName: info.display_name };
    } catch (err) {
      return { ok: false, model, checkedAt, error: describeApiError(err, model).message };
    }
  }

  private requireClient(): ClaudeClient {
    if (!this.client) {
      throw new AiUnavailableError(`AI features need an Anthropic API key. ${this.config.apiKeyHelp}`);
    }
    return this.client;
  }

  private baseParams(opts: CallOptions) {
    const effort: EffortLevel = this.config.efforts[opts.effortKey];
    const params: Record<string, unknown> = {
      model: this.modelFor(opts.feature),
      max_tokens: opts.maxTokens,
      system: opts.system,
      messages: opts.messages,
      thinking: { type: "adaptive" },
      output_config: { effort },
    };
    if (opts.cache) params.cache_control = opts.cache;
    return params;
  }

  private endpoint(client: ClaudeClient, params: Record<string, unknown>) {
    if (this.config.refusalFallback === "default" && client.beta) {
      params.betas = ["server-side-fallback-2026-07-01"];
      params.fallbacks = "default";
      return client.beta.messages;
    }
    return client.messages;
  }

  /** Single request with a JSON schema for the answer. Validates the result with zod. */
  async structured<S extends z.ZodType>(opts: CallOptions & { schema: S }): Promise<StructuredResult<z.infer<S>>> {
    const client = this.requireClient();
    const params = this.baseParams(opts);
    const format = zodOutputFormat(opts.schema as never) as unknown as Record<string, unknown>;
    params.output_config = { ...(params.output_config as object), format: { type: format.type, schema: format.schema } };
    let res: ApiResponse;
    try {
      res = await this.endpoint(client, params).create(params, { signal: opts.signal });
    } catch (err) {
      throw describeApiError(err, this.modelFor(opts.feature));
    }
    this.logUsage(opts, res);
    if (res.stop_reason === "refusal") throw new AiRefusalError(res.stop_details?.category ?? null, res.model);
    if (res.stop_reason === "max_tokens") throw new AiOutputError("Claude's answer was cut off before it finished. Try again; if it keeps happening, split the request into smaller parts.");
    if (res.stop_reason === "schema_enforcement_failed") throw new AiOutputError("Claude's answer did not match the expected format. Try again.");
    const text = res.content
      .filter((b) => b.type === "text")
      .map((b) => b.text ?? "")
      .join("");
    let json: unknown;
    try {
      json = JSON.parse(text);
    } catch {
      throw new AiOutputError("Claude's answer was not valid JSON. Try again.");
    }
    const parsed = opts.schema.safeParse(json);
    if (!parsed.success) throw new AiOutputError(`Claude's answer did not match the expected format: ${parsed.error.issues[0]?.message ?? "unknown issue"}`);
    return { data: parsed.data, model: res.model, stopReason: res.stop_reason, usage: res.usage };
  }

  /** Streaming request for free text (the tutor). Calls onText with each text delta. */
  async streamText(opts: CallOptions & { onText: (delta: string) => void }): Promise<ApiResponse> {
    const client = this.requireClient();
    const params = this.baseParams(opts);
    let stream: StreamLike;
    try {
      stream = this.endpoint(client, params).stream(params, { signal: opts.signal });
    } catch (err) {
      throw describeApiError(err, this.modelFor(opts.feature));
    }
    stream.on("text", opts.onText);
    let res: ApiResponse;
    try {
      res = await stream.finalMessage();
    } catch (err) {
      throw describeApiError(err, this.modelFor(opts.feature));
    }
    this.logUsage(opts, res);
    return res;
  }

  private logUsage(opts: CallOptions, res: ApiResponse) {
    try {
      const model = res.model ?? this.modelFor(opts.feature);
      const tokens = {
        inputTokens: res.usage?.input_tokens ?? 0,
        outputTokens: res.usage?.output_tokens ?? 0,
        cacheReadTokens: res.usage?.cache_read_input_tokens ?? 0,
        cacheWriteTokens: res.usage?.cache_creation_input_tokens ?? 0,
        cacheWrite1hTokens: res.usage?.cache_creation?.ephemeral_1h_input_tokens ?? 0,
      };
      this.db
        .insert(aiUsage)
        .values({
          id: newId(),
          feature: opts.feature,
          model,
          ...tokens,
          costUsd: costUsd(model, tokens),
          questionId: opts.about?.questionId ?? null,
          attemptId: opts.about?.attemptId ?? null,
          stopReason: res.stop_reason,
        })
        .run();
    } catch {
      // Usage logging must never break a request.
    }
  }
}

/** Maps SDK errors to messages a student can act on. Most specific error classes first. */
export function describeApiError(err: unknown, model: string): HttpError {
  if (err instanceof HttpError) return err;
  if (err instanceof Anthropic.AuthenticationError) return new AiUnavailableError("The Anthropic API rejected the API key (401). Check ANTHROPIC_API_KEY.");
  if (err instanceof Anthropic.PermissionDeniedError) return new AiUnavailableError(`This API key is not allowed to use ${model} (403).`);
  if (err instanceof Anthropic.NotFoundError) return new AiUnavailableError(`Model ${model} was not found for this API key (404). Check the model ID. The app does not switch models on its own.`);
  if (err instanceof Anthropic.RateLimitError) return new HttpError(429, "Claude's rate limit was reached. Wait a minute and try again.", "ai_rate_limited");
  if (err instanceof Anthropic.BadRequestError) return new HttpError(502, `Claude rejected the request: ${err.message}`, "ai_bad_request");
  if (err instanceof Anthropic.APIConnectionTimeoutError) return new HttpError(504, "Claude took too long to answer. Try again.", "ai_timeout");
  if (err instanceof Anthropic.APIConnectionError) return new AiUnavailableError("Could not reach the Claude API. Check the server's internet connection.");
  if (err instanceof Anthropic.APIUserAbortError) return new HttpError(499, "Request cancelled.", "cancelled");
  if (err instanceof Anthropic.InternalServerError) return new HttpError(503, "Claude is temporarily unavailable or overloaded. Try again shortly.", "ai_overloaded");
  if (err instanceof Anthropic.APIError) return new HttpError(502, `Claude API error: ${err.message}`, "ai_error");
  if (err instanceof Error && err.name === "AbortError") return new HttpError(499, "Request cancelled.", "cancelled");
  return new HttpError(500, err instanceof Error ? err.message : "Unknown AI error", "ai_error");
}

/** True when a 400 says the replayed thinking history did not match (retry without it). */
export function isThinkingHistoryError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /thinking|signature|prefix/i.test(msg) && /mismatch|invalid|binding|history|modified/i.test(msg);
}

/** True when the model rejects mid-conversation system messages. */
export function isSystemRoleUnsupported(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /role 'system' is not supported|system.*not supported on this model/i.test(msg);
}
