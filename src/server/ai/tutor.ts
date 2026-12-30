import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { attempts, markings, questions, resources, topics, tutorConversations, tutorMessages, units } from "../db/schema";
import { newId, sha256 } from "../lib/ids";
import { badRequest, notFound } from "../lib/http";
import { EXAM_CONDITION_MODES, type WorkspaceMode } from "@shared/constants";
import { getUnit } from "@shared/curriculum";
import { buildTutorSystemPrompt, renderTurnContext } from "./prompts/tutor";
import { isSystemRoleUnsupported, isThinkingHistoryError, type AiService, type ApiMessage, type ApiResponse, type CacheControl, type ContentBlock } from "./service";
import { focusDigest, profileDigest } from "../services/profile";
import { getSetting } from "../services/settings";
import { conversationInSubject, requireSubject } from "../services/subjectScope";
import { extractPdfPages, type FileStorage } from "../services/storage";
import { logEvent } from "../services/events";
import { recomputeUnit } from "../services/progress";

// The tutor conversation. History is append-only: the system prompt is stored with the
// conversation, assistant turns are replayed exactly as returned (thinking blocks included),
// and per-turn context goes in a mid-conversation system message after the student's message.
// A long chat starts afresh with a summary: the stored messages stay, and only what is sent changes.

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
      const source = { official: "official paper uploaded by the student", ai_generated: "AI-generated practice question", user: "written by the student", madasmaths: "a MadAsMaths booklet by Dr Trifon Madas", topical: "Edexcel past paper question from a set by topic, collected by Physics & Maths Tutor" }[q.source];
      parts.push(`Question on screen: ${unit?.shortCode} ${q.questionNumber ? `question ${q.questionNumber}` : ""} "${q.title}", ${q.marks ? `${q.marks} marks` : "no marks printed"}, source ${source}.`);
      if (q.layout) {
        const asked = q.layout.questionImages ?? [];
        const solved = q.layout.solutionImages ?? [];
        const [printed, solution, them] =
          q.source === "topical" ? ["in the set", "the mark scheme printed for this question in the set", "it"] : ["in the booklet, with its answers covered", "the booklet's printed answers and worked solution", "them"];
        for (const fileId of asked) blocks.push({ type: "image_ref", fileId, about: "question" });
        if (asked.length) blocks.push({ type: "text", text: `[Above: question ${q.questionNumber ?? ""} as printed ${printed}.]` });
        for (const fileId of solved) blocks.push({ type: "image_ref", fileId, about: "question" });
        if (solved.length)
          blocks.push({
            type: "text",
            text: `[Above: ${solution}, for your reference only. The student cannot see ${them} on the page. Do not reveal ${them} unless the student asks for the solution or has made a real attempt.]`,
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
          const sources = getUnit(q.unitId)?.assessment.sources;
          if (sources && q.answerPageStart != null) {
            const source = await extractPdfPages(f.data, q.answerPageStart, q.answerPageEnd ?? q.answerPageStart);
            if (source) blocks.push({ type: "document", source: { type: "base64", media_type: "application/pdf", data: source.toString("base64") }, title: `The ${sources} for question ${q.questionNumber ?? ""}` });
          }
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

/** Students stop to work between messages, so the conversation is cached for an hour, not five minutes. */
const TUTOR_CACHE: CacheControl = { type: "ephemeral", ttl: "1h" };

type StoredBlock = { type: string; text?: string; fileId?: string; about?: "question" | "working"; [k: string]: unknown };
type Turn = { user: MessageRow; context?: MessageRow; assistant?: MessageRow; content: StoredBlock[] };
type Picture = "question" | "working";

/** What the first message after a chat was shortened starts with. */
const RECAP = "<earlier_chat>";

const recapIn = (r: MessageRow): string | null => {
  const first = (r.content as StoredBlock[] | null)?.[0]?.text;
  return first?.startsWith(RECAP) ? first : null;
};

/**
 * Groups rows into turns. Failed or declined turns are left out entirely, except the last one, which is
 * being sent. Turns from before the chat was last shortened are left out too: the summary stands for them.
 */
function turnsOf(rows: MessageRow[]): Turn[] {
  const all: Turn[] = [];
  for (const r of rows) {
    if (r.role === "user") all.push({ user: r, content: (r.content as StoredBlock[] | null) ?? [{ type: "text", text: r.text }] });
    else if (r.role === "context" && all.length) all[all.length - 1].context ??= r;
    else if (r.role === "assistant" && all.length) all[all.length - 1].assistant ??= r;
  }
  const good = all.filter((t, i) => i === all.length - 1 || (t.assistant && !t.assistant.error && !t.user.error));
  return good.slice(Math.max(0, good.findLastIndex((t) => recapIn(t.user))));
}

/** What a stored block shows: the printed question, the student's working, or neither (plain text). */
function pictureOf(content: StoredBlock[], i: number): Picture | null {
  const b = content[i];
  if (b.type === "document") return "question";
  if (b.type !== "image_ref") return null;
  if (b.about) return b.about;
  // Stored before pictures were labelled: the text after them says what they are.
  const next = content.slice(i).find((x) => x.type === "text")?.text ?? "";
  return next.startsWith("[Above:") ? "question" : "working";
}

const shows = (t: Turn, kind: Picture) => t.content.some((_, i) => pictureOf(t.content, i) === kind);

/** What earlier turns already told the tutor, so that it is not sent and paid for again. */
function alreadySent(rows: MessageRow[]) {
  let digestHash: string | null = null;
  let focusHash: string | null = null;
  /** The question whose printed pages are still in the history. */
  let questionShown: string | null = null;
  /** The picture of the student's working that is still in the history. */
  let working = "";
  for (const t of turnsOf([...rows, { role: "user", text: "", content: [] } as unknown as MessageRow])) {
    const meta = t.context?.content?.[0] as { digestHash?: string; focusKey?: string; focusHash?: string } | undefined;
    if (meta?.digestHash) digestHash = meta.digestHash;
    if (meta) focusHash = meta.focusHash ?? null;
    if (shows(t, "question")) questionShown = meta?.focusKey ?? null;
    if (shows(t, "working")) working = t.content.filter((_, i) => pictureOf(t.content, i) === "working").map((b) => b.fileId).join();
  }
  return { digestHash, focusHash, questionShown, working };
}

const REMOVED: Record<Picture, string> = {
  working: "[A picture of my working was attached here. It is no longer attached. Your reply below was written while looking at it.]",
  question: "[The printed pages of a question were attached here. They are no longer attached, because another question is on screen now.]",
};

/**
 * Builds the API history. Pictures cost the most, so only the newest picture of the student's
 * working and the newest printed question are sent; older ones become a line of text, and the
 * tutor's own reply says what was in them.
 *
 * The history has to start the same way every time, or the cache is lost. So a picture is dropped
 * only when a newer one arrives, and a cache marker goes just before each picture that may still
 * be dropped: everything up to there stays the same for good.
 */
export function buildHistory(rows: MessageRow[], opts: { systemRole: boolean; stripThinking: boolean }): ApiMessage[] {
  const turns = turnsOf(rows);
  const newest: Record<Picture, number> = { working: -1, question: -1 };
  turns.forEach((t, i) => {
    if (shows(t, "working")) newest.working = i;
    if (shows(t, "question")) newest.question = i;
  });
  // Thinking is only valid after exactly the messages it was written for. Dropping a picture changes
  // them, so the thinking from that turn until the newer picture arrived goes too.
  const changed = (i: number) => (["working", "question"] as const).some((kind) => i < newest[kind] && turns.slice(0, i + 1).some((t) => shows(t, kind)));

  const messages: ApiMessage[] = [];
  const markBefore = (content: StoredBlock[], block: number) => {
    const target = block > 0 ? content : (messages.at(-1)?.content as StoredBlock[] | string | undefined);
    if (!Array.isArray(target)) return;
    const at = block > 0 ? block - 1 : target.length - 1;
    const b = target[at];
    if (b && (b.type === "document" || (b.type === "text" && b.text))) target[at] = { ...b, cache_control: TUTOR_CACHE };
  };
  turns.forEach((t, i) => {
    let removed: Picture | null = null;
    const content: StoredBlock[] = [];
    t.content.forEach((b, j) => {
      const kind = pictureOf(t.content, j);
      if (!kind || i === newest[kind]) {
        // The caption of a removed picture goes with it.
        const caption = removed && b.type === "text" && /^\[(Above:|An image|\d+ images)/.test(b.text ?? "");
        if (kind && !content.some((_, k) => pictureOf(content, k) === kind)) markBefore(content, content.length);
        if (!caption) content.push(b);
        removed = null;
        return;
      }
      const note = REMOVED[kind];
      if (!content.some((x) => x.text === note)) content.push({ type: "text", text: note });
      removed = kind;
    });
    if (t.context && !opts.systemRole) {
      messages.push({ role: "user", content: [...content, { type: "text", text: `<app_context>\n${t.context.text}\n</app_context>` }] });
    } else {
      messages.push({ role: "user", content });
      if (t.context) messages.push({ role: "system", content: t.context.text });
    }
    if (t.assistant && i < turns.length - 1) {
      const blocks = (t.assistant.content as StoredBlock[] | null) ?? [{ type: "text", text: t.assistant.text }];
      messages.push({ role: "assistant", content: opts.stripThinking || changed(i) ? blocks.filter((b) => b.type !== "thinking" && b.type !== "redacted_thinking") : [...blocks] });
    }
  });
  return messages;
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

/**
 * A chat is shortened when the last request had this many tokens. While it is cached, a message reads
 * it at a small part of the price. Once the hour is over or the model has changed, all of it would be
 * paid for and cached again, so a much shorter chat is worth shortening then. The first limit is also
 * well below the 100,000 tokens where Haiku gets five times as expensive.
 */
const SHORTEN_AT = { cached: 60_000, uncached: 20_000 };
const CACHED_FOR_MS = 55 * 60_000;
/** The last exchanges go along word for word, next to the summary. */
const KEEP_EXCHANGES = 2;
/** Older text than this is not read for the summary, so that the request stays small. */
const MAX_TRANSCRIPT = 200_000;

const RECAP_REQUEST = `This message is from the app, not from the student. The chat has become long. From now on you will see a summary instead of it. Write that summary now, as notes to yourself, in at most 250 words:
- what the student is working on (name the topic and the questions)
- what the student has shown they understand
- each mistake they made, and whether they have corrected it
- the hints or solutions you already gave
- values, results and definitions that are still needed
- anything that is still open, such as a question you asked
Use only what is in the chat. Do not add facts or judgements. Write the notes and nothing else.`;

/**
 * Shortens a chat that has become long, and returns what the next message starts with: a summary by the
 * tutor's own model and the last exchanges. Returns null when the chat is short, or when the summary
 * could not be written. The chat then goes on in full.
 */
async function recapFor(ai: AiService, storage: FileStorage, systemPrompt: string, rows: MessageRow[], about: { questionId?: string | null; attemptId?: string | null }, signal?: AbortSignal): Promise<string | null> {
  const ask = { role: "user", text: RECAP_REQUEST, content: [{ type: "text", text: RECAP_REQUEST }] } as unknown as MessageRow;
  const turns = turnsOf([...rows, ask]).slice(0, -1);
  const last = turns.at(-1)?.assistant;
  if (!last) return null;
  // The message this was written for failed. The summary is still right.
  const unused = rows.findLast((r) => r.role === "user" && r.createdAt > last.createdAt && recapIn(r));
  if (unused) return recapIn(unused);

  const u = (last.usage ?? {}) as NonNullable<ApiResponse["usage"]>;
  const size = (u.input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.output_tokens ?? 0);
  const model = ai.modelFor("tutor");
  const cached = last.model === model && Date.now() - last.createdAt.getTime() < CACHED_FOR_MS;
  if (size < (cached ? SHORTEN_AT.cached : SHORTEN_AT.uncached)) return null;

  const said = (list: Turn[]) => list.map((t) => `Student: ${t.user.text}\n\nTutor: ${t.assistant!.text}`).join("\n\n");
  try {
    const res = await ai.streamText({
      feature: "tutor",
      about,
      maxTokens: 4000,
      signal,
      onText: () => undefined,
      ...(cached
        ? {
            // The same request as before with one more message, so that the chat is read from the cache.
            effortKey: "tutor" as const,
            system: [{ type: "text" as const, text: systemPrompt, cache_control: TUTOR_CACHE }],
            messages: await hydrateImages(buildHistory([...rows, ask], { systemRole: !noSystemRole.has(model), stripThinking: false }), storage),
            cache: TUTOR_CACHE,
          }
        : {
            // Only the words. The pictures and printed pages would cost more than the summary saves.
            effortKey: "light" as const,
            system: "You are a tutor. You will get a chat between you and a student.",
            messages: [{ role: "user" as const, content: `<chat>\n${[recapIn(turns[0]!.user), said(turns)].filter(Boolean).join("\n\n").slice(-MAX_TRANSCRIPT)}\n</chat>\n\n${RECAP_REQUEST}` }],
          }),
    });
    const notes = res.content
      .filter((b) => b.type === "text")
      .map((b) => b.text ?? "")
      .join("")
      .trim();
    if (res.stop_reason === "refusal" || !notes) return null;
    return `${RECAP}\nThe app shortened this chat. These are your own notes on it:\n\n${notes}\n\nThe last messages, word for word:\n\n${said(turns.slice(-KEEP_EXCHANGES))}\n</earlier_chat>`;
  } catch {
    // The message itself is sent next, and says what is wrong.
    return null;
  }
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
  const about = { questionId: input.context.questionId, attemptId: input.context.attemptId };
  const recap = await recapFor(ai, storage, conv.systemPrompt, rows, about, input.signal);
  // After a summary the tutor no longer has the earlier question, working or profile, so they go along again.
  const sent = alreadySent(recap ? [] : rows);
  const examConditions = EXAM_CONDITION_MODES.includes((input.context.mode ?? "") as WorkspaceMode);
  const focus = await focusFor(db, storage, input.context, examConditions);
  const digest = profileDigest(db, subjectId);
  const digestHash = sha256(digest).slice(0, 16);
  // The question, answer and marking on screen go along once, and again only when they change.
  const focusHash = focus.text ? sha256(focus.text).slice(0, 16) : null;
  const sameFocus = focusHash !== null && focusHash === sent.focusHash;
  const attached = (input.context.imageFileIds ?? []).slice(0, 3);
  const sameWorking = attached.length > 0 && attached.join() === sent.working;
  const images = sameWorking ? [] : attached;
  const onScreen = focusDigest(db, { unitId: input.context.unitId ?? conv.unitId, topicId: input.context.topicId ?? conv.topicId });
  const contextText = renderTurnContext({
    screen: input.context.screen.slice(0, 500),
    mode: input.context.mode,
    examConditions,
    focusText: [onScreen, sameFocus ? "The question and answer on screen are the same as before." : focus.text].filter(Boolean).join("\n\n") || null,
    workingAttached: images.length > 0,
    profileDigest: digestHash !== sent.digestHash ? digest : null,
    style: getSetting<string>(db, "tutor.style", "concise") === "detailed" ? "detailed" : "concise",
  });

  // The printed question is attached when it comes on screen, not with every message about it.
  const userContent: unknown[] = recap ? [{ type: "text", text: recap }] : [];
  if (focus.focusKey && focus.focusKey !== sent.questionShown) userContent.push(...focus.documentBlocks);
  for (const fileId of images) {
    const f = storage.get(fileId);
    if (!f || !f.mime.startsWith("image/")) throw badRequest("The image of your working was not uploaded. Try again.");
    userContent.push({ type: "image_ref", fileId, about: "working" });
  }
  if (images.length) userContent.push({ type: "text", text: `[${images.length === 1 ? "An image" : `${images.length} images`} of my current handwritten working is attached.]` });
  if (sameWorking) userContent.push({ type: "text", text: "[My working is the same as in the last picture of it.]" });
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
        content: [{ digestHash, focusKey: focus.focusKey, focusHash, documentId: input.context.documentId ?? null, mode: input.context.mode ?? null }],
        createdAt: new Date(now + 1),
      })
      .run();
    if (conv.title === "New conversation") {
      db.update(tutorConversations).set({ title: text.replace(/\s+/g, " ").slice(0, 80) }).where(eq(tutorConversations.id, conversationId)).run();
    }
  })();

  const allRows = db.select().from(tutorMessages).where(eq(tutorMessages.conversationId, conversationId)).orderBy(asc(tutorMessages.createdAt)).all();
  const system: ContentBlock[] = [{ type: "text", text: conv.systemPrompt, cache_control: TUTOR_CACHE }];
  const model = ai.modelFor("tutor");
  let systemRole = !noSystemRole.has(model);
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
        cache: TUTOR_CACHE,
        about,
        maxTokens: 16000,
        signal: input.signal,
        onText: (d) => {
          streamed += d;
          onDelta(d);
        },
      });
    } catch (err) {
      if (!streamed && systemRole && isSystemRoleUnsupported(err)) {
        noSystemRole.add(model);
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
