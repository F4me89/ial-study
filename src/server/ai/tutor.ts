import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { attempts, markings, questions, resources, topics, tutorConversations, tutorMessages, units } from "../db/schema";
import { newId, sha256 } from "../lib/ids";
import { badRequest, notFound } from "../lib/http";
import { EXAM_CONDITION_MODES, type WorkspaceMode } from "@shared/constants";
import { buildTutorSystemPrompt, renderTurnContext } from "./prompts/tutor";
import { isSystemRoleUnsupported, isThinkingHistoryError, type AiService, type ApiMessage, type ApiResponse, type ContentBlock } from "./service";
import { focusDigest, profileDigest } from "../services/profile";
import { getSetting } from "../services/settings";
import { conversationInSubject, requireSubject } from "../services/subjectScope";
import { extractPdfPages, type FileStorage } from "../services/storage";
import { logEvent } from "../services/events";
import { recomputeUnit } from "../services/progress";

// The tutor conversation. History is append-only: the system prompt is stored with the
// conversation, assistant turns are replayed exactly as returned (thinking blocks included),
// and per-turn context goes in a mid-conversation system message after the student's message.

export interface ScreenContext {
  screen: string;
  subjectId?: string | null;
  unitId?: string | null;
  topicId?: string | null;
  questionId?: string | null;
  attemptId?: string | null;
  documentId?: string | null;
  mode?: string | null;
  note?: string | null;
  /** Page renderings of the student's current working, uploaded through /api/files. */
  imageFileIds?: string[] | null;
}

type MessageRow = typeof tutorMessages.$inferSelect;

/** Models found not to accept role "system" messages in this process. */
const noSystemRole = new Set<string>();

export function createConversation(
  db: Db,
  input: { sessionId?: string | null; subjectId?: string | null; unitId?: string | null; topicId?: string | null; questionId?: string | null; attemptId?: string | null; title?: string | null },
  model: string,
) {
  let unitId = input.unitId ?? null;
  if (input.topicId) {
    const t = db.select().from(topics).where(eq(topics.id, input.topicId)).get();
    if (!t) throw notFound("Topic");
    unitId = unitId ?? t.unitId;
    if (t.unitId !== unitId) throw badRequest("The topic is not part of the selected unit.");
  }
  const subjectId = requireSubject(db, { subjectId: input.subjectId, unitId: unitId ?? questionUnit(db, input), topicId: input.topicId });
  const unit = unitId ? db.select().from(units).where(eq(units.id, unitId)).get() : null;
  const id = newId();
  db.insert(tutorConversations)
    .values({
      id,
      sessionId: input.sessionId ?? null,
      subjectId,
      unitId,
      topicId: input.topicId ?? null,
      questionId: input.questionId ?? null,
      attemptId: input.attemptId ?? null,
      title: input.title?.trim() || "New conversation",
      model,
      systemPrompt: buildTutorSystemPrompt({ subjectId, unitId, selectedOption: unit?.selectedOption }),
    })
    .run();
  return db.select().from(tutorConversations).where(eq(tutorConversations.id, id)).get()!;
}

/** The unit of the question or answer on screen. */
function questionUnit(db: Db, ctx: { questionId?: string | null; attemptId?: string | null }): string | null {
  if (ctx.questionId) return db.select({ u: questions.unitId }).from(questions).where(eq(questions.id, ctx.questionId)).get()?.u ?? null;
  if (ctx.attemptId) return db.select({ u: questions.unitId }).from(attempts).innerJoin(questions, eq(questions.id, attempts.questionId)).where(eq(attempts.id, ctx.attemptId)).get()?.u ?? null;
  return null;
}

export function listConversations(db: Db, opts: { subjectId?: string | null; unitId?: string; topicId?: string; questionId?: string; sessionId?: string; limit?: number } = {}) {
  return db
    .select({
      id: tutorConversations.id,
      title: tutorConversations.title,
      unitId: tutorConversations.unitId,
      topicId: tutorConversations.topicId,
      questionId: tutorConversations.questionId,
      sessionId: tutorConversations.sessionId,
      updatedAt: tutorConversations.updatedAt,
      model: tutorConversations.model,
      messageCount: sql<number>`(select count(*) from tutor_messages m where m.conversation_id = ${tutorConversations.id} and m.role != 'context')`,
    })
    .from(tutorConversations)
    .where(
      and(
        opts.subjectId ? conversationInSubject(opts.subjectId) : undefined,
        opts.unitId ? eq(tutorConversations.unitId, opts.unitId) : undefined,
        opts.topicId ? eq(tutorConversations.topicId, opts.topicId) : undefined,
        opts.questionId ? eq(tutorConversations.questionId, opts.questionId) : undefined,
        opts.sessionId ? eq(tutorConversations.sessionId, opts.sessionId) : undefined,
      ),
    )
    .orderBy(desc(tutorConversations.updatedAt))
    .limit(Math.min(opts.limit ?? 30, 100))
    .all();
}

export function getConversation(db: Db, id: string) {
  const conv = db.select().from(tutorConversations).where(eq(tutorConversations.id, id)).get();
  if (!conv) throw notFound("Conversation");
  const rows = db.select().from(tutorMessages).where(eq(tutorMessages.conversationId, id)).orderBy(asc(tutorMessages.createdAt)).all();
  return {
    conversation: { ...conv, systemPrompt: undefined },
    messages: rows
      .filter((r) => r.role !== "context")
      .map((r) => ({ id: r.id, role: r.role, text: r.text, model: r.model, stopReason: r.stopReason, error: r.error, clientId: r.clientId, createdAt: r.createdAt })),
  };
}

export function deleteConversation(db: Db, id: string) {
  const r = db.delete(tutorConversations).where(eq(tutorConversations.id, id)).run();
  if (!r.changes) throw notFound("Conversation");
}

/** Text describing what the student is looking at: question, answer, marking. */
async function focusFor(db: Db, storage: FileStorage, ctx: ScreenContext, examConditions: boolean): Promise<{ text: string; documentBlocks: unknown[]; focusKey: string | null }> {
  const parts: string[] = [];
  const blocks: unknown[] = [];
  let focusKey: string | null = null;
  if (ctx.questionId) {
    const q = db.select().from(questions).where(eq(questions.id, ctx.questionId)).get();
    if (q) {
      focusKey = `q:${q.id}`;
      const unit = db.select({ shortCode: units.shortCode }).from(units).where(eq(units.id, q.unitId)).get();
      const source = { official: "official paper uploaded by the student", ai_generated: "AI-generated practice question", user: "written by the student", madasmaths: "a MadAsMaths booklet by Dr Trifon Madas" }[q.source];
      parts.push(`Question on screen: ${unit?.shortCode} ${q.questionNumber ? `question ${q.questionNumber}` : ""} "${q.title}", ${q.marks ? `${q.marks} marks` : "no marks printed"}, source ${source}.`);
      if (q.layout) {
        const asked = q.layout.questionImages ?? [];
        const solved = q.layout.solutionImages ?? [];
        for (const fileId of asked) blocks.push({ type: "image_ref", fileId });
        if (asked.length) blocks.push({ type: "text", text: `[Above: question ${q.questionNumber ?? ""} as printed in the booklet, with its answers covered.]` });
        for (const fileId of solved) blocks.push({ type: "image_ref", fileId });
        if (solved.length)
          blocks.push({
            type: "text",
            text: "[Above: the booklet's printed answers and worked solution, for your reference only. The student cannot see them on the page. Do not reveal them unless the student asks for the solution or has made a real attempt.]",
          });
      }
      if (q.source !== "official" && q.contentMd) parts.push(`Question text:\n${q.contentMd}`);
      if (q.source !== "official" && (q.solutionMd || q.markSchemeMd)) {
        parts.push(
          `For your reference only${examConditions ? " (examination conditions: do not reveal)" : " (do not reveal unless the student asks for the solution or has made a real attempt)"}:\n${q.markSchemeMd ? `Mark scheme (AI-written):\n${q.markSchemeMd}\n` : ""}${q.solutionMd ? `Solution:\n${q.solutionMd}` : ""}`,
        );
      }
      if (q.source === "official" && q.resourceId && q.pageStart != null) {
        const res = db.select().from(resources).where(eq(resources.id, q.resourceId)).get();
        const f = res ? await storage.read(res.fileId) : null;
        if (f) {
          const pages = await extractPdfPages(f.data, q.pageStart, q.pageEnd ?? q.pageStart);
          if (pages) blocks.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: pages.toString("base64") }, title: `Question ${q.questionNumber ?? ""} pages` });
        }
      }
    }
  }
  if (ctx.attemptId) {
    const a = db.select().from(attempts).where(eq(attempts.id, ctx.attemptId)).get();
    if (a) {
      if (a.transcription) parts.push(`Student's answer (${a.transcriptionStatus === "confirmed" ? "transcription confirmed by the student" : "unconfirmed transcription"}):\n${a.transcription.lines.map((l) => `${l.part} ${l.text}`).join("\n")}`);
      if (a.typedAnswer) parts.push(`Student's typed answer:\n${a.typedAnswer}`);
      const m = db.select().from(markings).where(eq(markings.attemptId, a.id)).orderBy(desc(markings.createdAt)).get();
      if (m) {
        const fb = m.feedback as { whatWasIncorrect?: string[]; marksLost?: { marks: number; reason: string }[]; uncertainty?: string };
        parts.push(
          `AI marking of this answer: ${m.marksAwarded}/${m.marksAvailable} (${m.resultLabel}, confidence ${m.confidence}, basis ${m.markSchemeBasis}).` +
            (fb.marksLost?.length ? `\nMarks lost: ${fb.marksLost.map((x) => `${x.marks} for ${x.reason}`).join("; ")}` : "") +
            (fb.whatWasIncorrect?.length ? `\nErrors: ${fb.whatWasIncorrect.join("; ")}` : ""),
        );
      }
    }
  }
  if (ctx.note) parts.push(`Note from the app: ${ctx.note.slice(0, 4000)}`);
  return { text: parts.join("\n\n"), documentBlocks: blocks, focusKey };
}

function lastContextMeta(rows: MessageRow[]) {
  let digestHash: string | null = null;
  const focusKeys = new Set<string>();
  for (const r of rows) {
    if (r.role !== "context" || !r.content) continue;
    const meta = r.content[0] as { digestHash?: string; focusKey?: string } | undefined;
    if (meta?.digestHash) digestHash = meta.digestHash;
    if (meta?.focusKey) focusKeys.add(meta.focusKey);
  }
  return { digestHash, focusKeys };
}

/** Builds the API history. Failed or declined turns are left out entirely. */
export function buildHistory(rows: MessageRow[], opts: { systemRole: boolean; stripThinking: boolean }): ApiMessage[] {
  const out: ApiMessage[] = [];
  // Group rows into turns: user, context, assistant.
  const turns: MessageRow[][] = [];
  for (const r of rows) {
    if (r.role === "user") turns.push([r]);
    else if (turns.length) turns[turns.length - 1].push(r);
  }
  turns.forEach((turn, i) => {
    const user = turn[0];
    const context = turn.find((r) => r.role === "context");
    const assistant = turn.find((r) => r.role === "assistant");
    const isLast = i === turns.length - 1;
    if (!isLast && (!assistant || assistant.error || user.error)) return;
    const userContent = (user.content as unknown[] | null) ?? [{ type: "text", text: user.text }];
    if (context && !opts.systemRole) {
      out.push({ role: "user", content: [...userContent, { type: "text", text: `<app_context>\n${context.text}\n</app_context>` }] });
    } else {
      out.push({ role: "user", content: userContent });
      if (context) out.push({ role: "system", content: context.text });
    }
    if (assistant && !isLast) {
      const blocks = (assistant.content as { type: string }[] | null) ?? [{ type: "text", text: assistant.text }];
      out.push({ role: "assistant", content: opts.stripThinking ? blocks.filter((b) => b.type !== "thinking" && b.type !== "redacted_thinking") : blocks });
    }
  });
  return out;
}

/**
 * Replaces stored image references with the image data. The stored history keeps only the
 * file id, so every request rebuilds the same content and the conversation prefix stays stable.
 */
export async function hydrateImages(messages: ApiMessage[], storage: FileStorage): Promise<ApiMessage[]> {
  const reads = new Map<string, Awaited<ReturnType<FileStorage["read"]>>>();
  for (const m of messages) {
    if (!Array.isArray(m.content)) continue;
    for (const b of m.content as { type: string; fileId?: string }[]) if (b.type === "image_ref" && b.fileId && !reads.has(b.fileId)) reads.set(b.fileId, await storage.read(b.fileId));
  }
  return messages.map((m) => {
    if (!Array.isArray(m.content)) return m;
    const content = (m.content as { type: string; fileId?: string }[]).map((b) => {
      if (b.type !== "image_ref" || !b.fileId) return b;
      const f = reads.get(b.fileId);
      if (!f || !f.mime.startsWith("image/")) return { type: "text", text: "[An image of the student's working was attached here but is no longer stored.]" };
      return { type: "image", source: { type: "base64", media_type: f.mime, data: f.data.toString("base64") } };
    });
    return { ...m, content } as ApiMessage;
  });
}

export interface SendResult {
  userMessageId: string;
  assistantMessageId: string;
  text: string;
  model: string;
  stopReason: string | null;
  refused: boolean;
  refusalCategory: string | null;
}

export async function sendTutorMessage(
  db: Db,
  ai: AiService,
  storage: FileStorage,
  conversationId: string,
  input: { text: string; clientId: string; context: ScreenContext; signal?: AbortSignal },
  onDelta: (delta: string) => void,
): Promise<SendResult> {
  const conv = db.select().from(tutorConversations).where(eq(tutorConversations.id, conversationId)).get();
  if (!conv) throw notFound("Conversation");
  const text = input.text.trim();
  if (!text) throw badRequest("Write a message first.");
  if (text.length > 20_000) throw badRequest("The message is too long.");

  // A retried send with the same clientId returns the stored reply instead of asking again.
  const prior = db.select().from(tutorMessages).where(eq(tutorMessages.clientId, input.clientId)).get();
  if (prior) {
    if (prior.conversationId !== conversationId) throw badRequest("Message id already used in another conversation.");
    const reply = db
      .select()
      .from(tutorMessages)
      .where(and(eq(tutorMessages.conversationId, conversationId), eq(tutorMessages.role, "assistant"), sql`${tutorMessages.createdAt} >= ${prior.createdAt.getTime()}`))
      .orderBy(asc(tutorMessages.createdAt))
      .get();
    if (reply && !reply.error) {
      onDelta(reply.text);
      return { userMessageId: prior.id, assistantMessageId: reply.id, text: reply.text, model: reply.model ?? conv.model, stopReason: reply.stopReason, refused: reply.stopReason === "refusal", refusalCategory: null };
    }
    // The earlier attempt failed: mark it so it stays out of the history, then send again.
    db.update(tutorMessages).set({ error: reply?.error ?? "superseded", clientId: null }).where(eq(tutorMessages.id, prior.id)).run();
  }

  // A conversation stays in its subject. One from before subjects were kept apart joins the subject on screen.
  const subjectId = requireSubject(db, { subjectId: conv.subjectId ?? input.context.subjectId, unitId: input.context.unitId ?? questionUnit(db, input.context), topicId: input.context.topicId });
  if (!conv.subjectId) db.update(tutorConversations).set({ subjectId }).where(eq(tutorConversations.id, conversationId)).run();

  const rows = db.select().from(tutorMessages).where(eq(tutorMessages.conversationId, conversationId)).orderBy(asc(tutorMessages.createdAt)).all();
  const meta = lastContextMeta(rows);
  const examConditions = EXAM_CONDITION_MODES.includes((input.context.mode ?? "") as WorkspaceMode);
  const focus = await focusFor(db, storage, input.context, examConditions);
  const digest = profileDigest(db, subjectId);
  const digestHash = sha256(digest).slice(0, 16);
  const onScreen = focusDigest(db, { unitId: input.context.unitId ?? conv.unitId, topicId: input.context.topicId ?? conv.topicId });
  const contextText = renderTurnContext({
    screen: input.context.screen.slice(0, 500),
    mode: input.context.mode,
    examConditions,
    focusText: [onScreen, focus.text].filter(Boolean).join("\n\n") || null,
    profileDigest: digestHash !== meta.digestHash ? digest : null,
    style: getSetting<string>(db, "tutor.style", "concise") === "detailed" ? "detailed" : "concise",
  });

  // Official question pages are attached once per conversation, the first time they are on screen.
  const userContent: unknown[] = [];
  if (focus.focusKey && !meta.focusKeys.has(focus.focusKey)) userContent.push(...focus.documentBlocks);
  const images = (input.context.imageFileIds ?? []).slice(0, 3);
  for (const fileId of images) {
    const f = storage.get(fileId);
    if (!f || !f.mime.startsWith("image/")) throw badRequest("The image of your working was not uploaded. Try again.");
    userContent.push({ type: "image_ref", fileId });
  }
  if (images.length) userContent.push({ type: "text", text: `[${images.length === 1 ? "An image" : `${images.length} images`} of my current handwritten working is attached.]` });
  userContent.push({ type: "text", text });

  const now = Date.now();
  const userId = newId();
  const contextId = newId();
  db.$client.transaction(() => {
    db.insert(tutorMessages).values({ id: userId, conversationId, role: "user", text, content: userContent, clientId: input.clientId, createdAt: new Date(now) }).run();
    db.insert(tutorMessages)
      .values({
        id: contextId,
        conversationId,
        role: "context",
        text: contextText,
        content: [{ digestHash, focusKey: focus.focusKey, documentId: input.context.documentId ?? null, mode: input.context.mode ?? null }],
        createdAt: new Date(now + 1),
      })
      .run();
    if (conv.title === "New conversation") {
      db.update(tutorConversations).set({ title: text.replace(/\s+/g, " ").slice(0, 80) }).where(eq(tutorConversations.id, conversationId)).run();
    }
  })();

  const allRows = db.select().from(tutorMessages).where(eq(tutorMessages.conversationId, conversationId)).orderBy(asc(tutorMessages.createdAt)).all();
  const system: ContentBlock[] = [{ type: "text", text: conv.systemPrompt, cache_control: { type: "ephemeral" } }];
  let systemRole = !noSystemRole.has(ai.model);
  let stripThinking = false;
  let res: ApiResponse | null = null;
  let streamed = "";
  for (let attempt = 0; attempt < 3 && !res; attempt++) {
    try {
      res = await ai.streamText({
        feature: "tutor",
        effortKey: "tutor",
        system,
        messages: await hydrateImages(buildHistory(allRows, { systemRole, stripThinking }), storage),
        maxTokens: 16000,
        signal: input.signal,
        onText: (d) => {
          streamed += d;
          onDelta(d);
        },
      });
    } catch (err) {
      if (!streamed && systemRole && isSystemRoleUnsupported(err)) {
        noSystemRole.add(ai.model);
        systemRole = false;
        continue;
      }
      if (!streamed && !stripThinking && isThinkingHistoryError(err)) {
        stripThinking = true;
        continue;
      }
      const message = err instanceof Error ? err.message : String(err);
      db.update(tutorMessages).set({ error: message }).where(eq(tutorMessages.id, userId)).run();
      db.insert(tutorMessages).values({ id: newId(), conversationId, role: "assistant", text: streamed, error: message, createdAt: new Date() }).run();
      throw err;
    }
  }
  if (!res) throw new Error("No reply from the tutor.");

  const refused = res.stop_reason === "refusal";
  const replyText = res.content
    .filter((b) => b.type === "text")
    .map((b) => b.text ?? "")
    .join("");
  const assistantId = newId();
  db.insert(tutorMessages)
    .values({
      id: assistantId,
      conversationId,
      role: "assistant",
      text: refused ? `${replyText}${replyText ? "\n\n" : ""}_Claude declined to answer this message${res.stop_details?.category ? ` (safety category: ${res.stop_details.category})` : ""}. Nothing was sent to another model. Try rephrasing._` : replyText,
      content: res.content as unknown[],
      model: res.model,
      stopReason: res.stop_reason,
      usage: (res.usage ?? {}) as Record<string, unknown>,
      error: refused ? "refusal" : null,
      createdAt: new Date(),
    })
    .run();
  db.update(tutorConversations).set({ updatedAt: new Date(), model: res.model }).where(eq(tutorConversations.id, conversationId)).run();
  const unitId = input.context.unitId ?? conv.unitId;
  logEvent(db, { type: "tutor.message", sessionId: conv.sessionId, unitId, topicId: input.context.topicId ?? conv.topicId, refId: conversationId, payload: { model: res.model, refused } });
  if (unitId && (input.context.topicId ?? conv.topicId)) recomputeUnit(db, unitId);
  return { userMessageId: userId, assistantMessageId: assistantId, text: replyText, model: res.model, stopReason: res.stop_reason, refused, refusalCategory: res.stop_details?.category ?? null };
}

/**
 * Number of tutor turns sent while a workspace document was open, on one of its questions if given.
 * Without a question, talk about a question after its answer was handed in is not counted: it is
 * not help with the answers still being written.
 */
export function tutorTurnsForDocument(db: Db, documentId: string, questionId?: string): number {
  const row = db
    .select({ n: sql<number>`count(*)` })
    .from(tutorMessages)
    .where(
      and(
        eq(tutorMessages.role, "context"),
        sql`json_extract(${tutorMessages.content}, '$[0].documentId') = ${documentId}`,
        questionId
          ? sql`json_extract(${tutorMessages.content}, '$[0].focusKey') = ${`q:${questionId}`}`
          : sql`not exists (select 1 from attempts a where a.document_id = ${documentId} and 'q:' || a.question_id = json_extract(${tutorMessages.content}, '$[0].focusKey') and a.created_at <= ${tutorMessages.createdAt})`,
      ),
    )
    .get();
  return row?.n ?? 0;
}

/** Plain transcript of a conversation, for making flashcards from it. */
export function conversationTranscript(db: Db, id: string): string {
  const rows = db
    .select()
    .from(tutorMessages)
    .where(and(eq(tutorMessages.conversationId, id), isNull(tutorMessages.error)))
    .orderBy(asc(tutorMessages.createdAt))
    .all();
  return rows
    .filter((r) => r.role !== "context")
    .map((r) => `${r.role === "user" ? "Student" : "Tutor"}: ${r.text}`)
    .join("\n\n");
}
