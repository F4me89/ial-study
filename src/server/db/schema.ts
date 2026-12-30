import { sql } from "drizzle-orm";
import { foreignKey, index, integer, real, sqliteTable, text, uniqueIndex, type AnySQLiteColumn } from "drizzle-orm/sqlite-core";
import type { BookletLayout } from "@shared/booklet";

// Single-user application: content tables are not scoped by user. The users table holds the
// login account. Times are stored as Unix milliseconds.

const now = sql`(cast(unixepoch('subsecond') * 1000 as integer))`;
const ts = (name: string) => integer(name, { mode: "timestamp_ms" });
const bool = (name: string) => integer(name, { mode: "boolean" });
const json = <T>(name: string) => text(name, { mode: "json" }).$type<T>();

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: ts("created_at").notNull().default(now),
});

export const authSessions = sqliteTable(
  "auth_sessions",
  {
    /** SHA-256 of the session token; the token itself is only in the cookie. */
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: ts("created_at").notNull().default(now),
    expiresAt: ts("expires_at").notNull(),
    lastSeenAt: ts("last_seen_at").notNull().default(now),
  },
  (t) => [index("auth_sessions_user").on(t.userId)],
);

export const subjects = sqliteTable("subjects", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  qualification: text("qualification").notNull(),
  qualificationCode: text("qualification_code").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const units = sqliteTable(
  "units",
  {
    /** Pearson unit code (for example WST01). Unique across all subjects. */
    id: text("id").primaryKey(),
    subjectId: text("subject_id")
      .notNull()
      .references(() => subjects.id),
    shortCode: text("short_code").notNull(),
    name: text("name").notNull(),
    level: text("level", { enum: ["AS", "A2"] }).notNull(),
    kind: text("kind").notNull(),
    status: text("status", { enum: ["included", "optional", "excluded"] }).notNull(),
    /** History: chosen option code (1A to 1D). */
    selectedOption: text("selected_option"),
    verification: text("verification").notNull(),
    examDate: text("exam_date"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [uniqueIndex("units_subject_short_code").on(t.subjectId, t.shortCode)],
);

export const topics = sqliteTable(
  "topics",
  {
    id: text("id").primaryKey(),
    unitId: text("unit_id")
      .notNull()
      .references(() => units.id),
    parentId: text("parent_id").references((): AnySQLiteColumn => topics.id, { onDelete: "cascade" }),
    code: text("code").notNull(),
    title: text("title").notNull(),
    summary: text("summary"),
    points: json<string[]>("points").notNull().default([]),
    formulas: json<string[]>("formulas").notNull().default([]),
    themes: json<string[]>("themes").notNull().default([]),
    depth: integer("depth").notNull().default(0),
    sortOrder: integer("sort_order").notNull().default(0),
    toConfirm: bool("to_confirm").notNull().default(false),
    optionCode: text("option_code"),
    kind: text("kind", { enum: ["topic", "subtopic", "option"] }).notNull(),
    note: text("note"),
    /** 'spec' rows come from the curriculum data; 'user' rows were added in the app. */
    source: text("source", { enum: ["spec", "user"] }).notNull().default("spec"),
    createdAt: ts("created_at").notNull().default(now),
  },
  (t) => [
    // Target of the composite foreign keys that keep questions and cards inside their unit.
    uniqueIndex("topics_id_unit").on(t.id, t.unitId),
    index("topics_unit").on(t.unitId),
  ],
);

export const files = sqliteTable("files", {
  /** SHA-256 of the file content. */
  id: text("id").primaryKey(),
  mime: text("mime").notNull(),
  size: integer("size").notNull(),
  originalName: text("original_name").notNull(),
  /** Empty until the bytes are stored. Files with a sourceUrl are fetched from there on first read. */
  storagePath: text("storage_path").notNull(),
  pageCount: integer("page_count"),
  /** Public address of a Pearson document or a booklet. The bytes are downloaded to this device when first opened. */
  sourceUrl: text("source_url"),
  createdAt: ts("created_at").notNull().default(now),
});

export const resources = sqliteTable(
  "resources",
  {
    id: text("id").primaryKey(),
    kind: text("kind").notNull(),
    unitId: text("unit_id").references(() => units.id),
    title: text("title").notNull(),
    series: text("series"),
    year: integer("year"),
    paperCode: text("paper_code"),
    /** The student confirmed this is an official Pearson document. */
    isOfficial: bool("is_official").notNull().default(false),
    fileId: text("file_id")
      .notNull()
      .references(() => files.id),
    markSchemeId: text("mark_scheme_id").references((): AnySQLiteColumn => resources.id, { onDelete: "set null" }),
    examinerReportId: text("examiner_report_id").references((): AnySQLiteColumn => resources.id, { onDelete: "set null" }),
    indexingStatus: text("indexing_status", { enum: ["none", "pending", "done", "failed"] }).notNull().default("none"),
    indexingError: text("indexing_error"),
    indexingModel: text("indexing_model"),
    notes: text("notes"),
    /** Set for documents from the built-in Pearson catalogue (for example pearson:wbi11-01-que-20240507.pdf) and for booklets (madasmaths:<file> or topical:<name>). */
    catalogueKey: text("catalogue_key"),
    createdAt: ts("created_at").notNull().default(now),
    updatedAt: ts("updated_at").notNull().default(now),
  },
  (t) => [index("resources_unit").on(t.unitId), uniqueIndex("resources_catalogue_key").on(t.catalogueKey)],
);

export interface QuestionPart {
  label: string;
  marks: number;
}

export const questions = sqliteTable(
  "questions",
  {
    id: text("id").primaryKey(),
    unitId: text("unit_id")
      .notNull()
      .references(() => units.id),
    topicId: text("topic_id"),
    extraTopicIds: json<string[]>("extra_topic_ids").notNull().default([]),
    source: text("source", { enum: ["official", "ai_generated", "user", "madasmaths", "topical"] }).notNull(),
    resourceId: text("resource_id").references(() => resources.id, { onDelete: "cascade" }),
    questionNumber: text("question_number"),
    pageStart: integer("page_start"),
    pageEnd: integer("page_end"),
    markSchemeResourceId: text("mark_scheme_resource_id").references(() => resources.id, { onDelete: "set null" }),
    msPageStart: integer("ms_page_start"),
    msPageEnd: integer("ms_page_end"),
    /** Pages of a separate answer book printed in the same PDF (Decision Mathematics). */
    answerPageStart: integer("answer_page_start"),
    answerPageEnd: integer("answer_page_end"),
    /** Pages of the examiner report that discuss this question. */
    erPageStart: integer("er_page_start"),
    erPageEnd: integer("er_page_end"),
    /** 0 when the source prints no marks (MadAsMaths booklets, until the AI has estimated them). */
    marks: integer("marks").notNull(),
    difficulty: integer("difficulty").notNull().default(3),
    title: text("title").notNull(),
    contentMd: text("content_md"),
    /** Edexcel-style scheme. For AI questions this is AI-written and labelled as such. */
    markSchemeMd: text("mark_scheme_md"),
    solutionMd: text("solution_md"),
    parts: json<QuestionPart[]>("parts").notNull().default([]),
    /** Where a booklet question, its answers and its solution are printed. */
    layout: json<BookletLayout>("layout"),
    commandWord: text("command_word"),
    generationModel: text("generation_model"),
    contentHash: text("content_hash"),
    archived: bool("archived").notNull().default(false),
    createdAt: ts("created_at").notNull().default(now),
  },
  (t) => [
    foreignKey({ columns: [t.topicId, t.unitId], foreignColumns: [topics.id, topics.unitId], name: "questions_topic_in_unit" }),
    index("questions_unit_topic").on(t.unitId, t.topicId),
    index("questions_resource").on(t.resourceId),
  ],
);

export const learningSessions = sqliteTable(
  "learning_sessions",
  {
    id: text("id").primaryKey(),
    mode: text("mode").notNull(),
    title: text("title").notNull(),
    subjectId: text("subject_id").references(() => subjects.id),
    unitIds: json<string[]>("unit_ids").notNull().default([]),
    topicIds: json<string[]>("topic_ids").notNull().default([]),
    status: text("status", { enum: ["active", "completed"] }).notNull().default("active"),
    state: json<Record<string, unknown>>("state").notNull().default({}),
    summary: json<Record<string, unknown>>("summary"),
    startedAt: ts("started_at").notNull().default(now),
    endedAt: ts("ended_at"),
    lastActivityAt: ts("last_activity_at").notNull().default(now),
  },
  (t) => [index("learning_sessions_activity").on(t.lastActivityAt)],
);

export const workspaceDocuments = sqliteTable(
  "workspace_documents",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    kind: text("kind", { enum: ["paper", "questions", "notebook", "booklet"] }).notNull(),
    mode: text("mode").notNull().default("practice"),
    resourceId: text("resource_id").references(() => resources.id, { onDelete: "set null" }),
    unitId: text("unit_id").references(() => units.id),
    sessionId: text("session_id").references(() => learningSessions.id, { onDelete: "set null" }),
    questionIds: json<string[]>("question_ids").notNull().default([]),
    timeLimitSec: integer("time_limit_sec"),
    timerElapsedSec: integer("timer_elapsed_sec").notNull().default(0),
    status: text("status", { enum: ["in_progress", "submitted", "marked"] }).notNull().default("in_progress"),
    startedAt: ts("started_at").notNull().default(now),
    submittedAt: ts("submitted_at"),
    lastOpenedAt: ts("last_opened_at").notNull().default(now),
    createdAt: ts("created_at").notNull().default(now),
    updatedAt: ts("updated_at").notNull().default(now),
  },
  (t) => [index("workspace_documents_session").on(t.sessionId)],
);

export const workspacePages = sqliteTable(
  "workspace_pages",
  {
    /** Client-generated UUID, so answer pages added offline keep their identity. */
    id: text("id").primaryKey(),
    documentId: text("document_id")
      .notNull()
      .references(() => workspaceDocuments.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(),
    /** For kind "pdf": the PDF file the page comes from and its 1-based page number. */
    fileId: text("file_id").references(() => files.id),
    pdfPage: integer("pdf_page"),
    questionId: text("question_id").references(() => questions.id, { onDelete: "set null" }),
    label: text("label"),
    width: real("width").notNull(),
    height: real("height").notNull(),
    /** Fractional ordering key so pages can be inserted without renumbering. */
    sortKey: real("sort_key").notNull(),
    createdAt: ts("created_at").notNull().default(now),
    deletedAt: ts("deleted_at"),
  },
  (t) => [index("workspace_pages_document").on(t.documentId)],
);

export const inkStrokes = sqliteTable(
  "ink_strokes",
  {
    /** Client-generated UUID. Re-sending the same stroke is a no-op. */
    id: text("id").primaryKey(),
    pageId: text("page_id")
      .notNull()
      .references(() => workspacePages.id, { onDelete: "cascade" }),
    documentId: text("document_id")
      .notNull()
      .references(() => workspaceDocuments.id, { onDelete: "cascade" }),
    tool: text("tool", { enum: ["pen", "highlighter"] }).notNull(),
    color: text("color").notNull(),
    width: real("width").notNull(),
    /** Encoded points in page units: "x,y,p;x,y,p;..." */
    points: text("points").notNull(),
    minX: real("min_x").notNull(),
    minY: real("min_y").notNull(),
    maxX: real("max_x").notNull(),
    maxY: real("max_y").notNull(),
    createdAt: ts("created_at").notNull(),
    deletedAt: ts("deleted_at"),
    /** Client timestamp of the latest state change; later changes win. */
    stateTs: integer("state_ts").notNull(),
  },
  (t) => [index("ink_strokes_page").on(t.pageId), index("ink_strokes_document").on(t.documentId)],
);

export const syncOps = sqliteTable("sync_ops", {
  opId: text("op_id").primaryKey(),
  appliedAt: ts("applied_at").notNull().default(now),
});

export interface ExaminerTips {
  /** False when the pages say nothing about this question. */
  found: boolean;
  /** What good answers did. */
  didWell: string[];
  /** Where candidates lost marks. */
  lostMarks: string[];
  /** What to do in the exam, taken from the two lists above. */
  advice: string[];
}

export interface TranscriptionLine {
  part: string;
  text: string;
  confidence: "high" | "medium" | "low";
  note?: string;
}

export interface Transcription {
  lines: TranscriptionLine[];
  diagrams: string[];
  unclear: { location: string; reading: string; question: string }[];
  overallConfidence: "high" | "medium" | "low";
  model: string;
  createdAt: string;
}

export const attempts = sqliteTable(
  "attempts",
  {
    id: text("id").primaryKey(),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    documentId: text("document_id").references(() => workspaceDocuments.id, { onDelete: "set null" }),
    sessionId: text("session_id").references(() => learningSessions.id, { onDelete: "set null" }),
    mode: text("mode").notNull().default("practice"),
    status: text("status", { enum: ["in_progress", "submitted", "marked", "failed"] }).notNull().default("in_progress"),
    typedAnswer: text("typed_answer"),
    transcription: json<Transcription>("transcription"),
    transcriptionStatus: text("transcription_status", { enum: ["none", "pending", "needs_review", "confirmed"] }).notNull().default("none"),
    /** File ids of the page renderings sent for recognition and marking. */
    imageFileIds: json<string[]>("image_file_ids").notNull().default([]),
    /** Workspace pages that hold the handwritten answer (strokes stay there unchanged). */
    pageIds: json<string[]>("page_ids").notNull().default([]),
    hintsUsed: integer("hints_used").notNull().default(0),
    tutorAssisted: bool("tutor_assisted").notNull().default(false),
    startedAt: ts("started_at").notNull().default(now),
    submittedAt: ts("submitted_at"),
    timeSpentSec: integer("time_spent_sec"),
    marksAwarded: real("marks_awarded"),
    marksAvailable: integer("marks_available"),
    score: real("score"),
    /** The student's own verdict: right, partly or wrong. */
    selfMark: text("self_mark", { enum: ["right", "partly", "wrong"] }),
    /** Whose mark the score comes from: the latest one given. */
    markedBy: text("marked_by", { enum: ["ai", "student"] }),
    error: text("error"),
    createdAt: ts("created_at").notNull().default(now),
  },
  (t) => [index("attempts_question").on(t.questionId), index("attempts_submitted").on(t.submittedAt)],
);

export const markings = sqliteTable(
  "markings",
  {
    id: text("id").primaryKey(),
    attemptId: text("attempt_id")
      .notNull()
      .references(() => attempts.id, { onDelete: "cascade" }),
    model: text("model").notNull(),
    marksAvailable: real("marks_available").notNull(),
    marksAwarded: real("marks_awarded").notNull(),
    resultLabel: text("result_label").notNull(),
    feedback: json<Record<string, unknown>>("feedback").notNull(),
    markSchemeBasis: text("mark_scheme_basis", { enum: ["official", "ai_generated", "general_criteria", "user", "worked_solution", "printed_scheme"] }).notNull(),
    confidence: text("confidence", { enum: ["high", "medium", "low"] }).notNull(),
    createdAt: ts("created_at").notNull().default(now),
  },
  (t) => [index("markings_attempt").on(t.attemptId)],
);

export const mistakes = sqliteTable(
  "mistakes",
  {
    id: text("id").primaryKey(),
    attemptId: text("attempt_id")
      .notNull()
      .references(() => attempts.id, { onDelete: "cascade" }),
    questionId: text("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    unitId: text("unit_id")
      .notNull()
      .references(() => units.id),
    topicId: text("topic_id"),
    category: text("category").notNull(),
    description: text("description").notNull(),
    marksLost: real("marks_lost").notNull().default(0),
    resolved: bool("resolved").notNull().default(false),
    createdAt: ts("created_at").notNull().default(now),
  },
  (t) => [
    foreignKey({ columns: [t.topicId, t.unitId], foreignColumns: [topics.id, topics.unitId], name: "mistakes_topic_in_unit" }),
    index("mistakes_unit").on(t.unitId),
  ],
);

export const flashcards = sqliteTable(
  "flashcards",
  {
    id: text("id").primaryKey(),
    unitId: text("unit_id")
      .notNull()
      .references(() => units.id),
    topicId: text("topic_id"),
    front: text("front").notNull(),
    back: text("back").notNull(),
    explanation: text("explanation"),
    source: text("source").notNull(),
    sourceRef: text("source_ref"),
    /** Normalised front text, used to reject duplicates within a unit. */
    dedupKey: text("dedup_key").notNull(),
    due: ts("due").notNull(),
    stability: real("stability").notNull().default(0),
    difficulty: real("difficulty").notNull().default(0),
    elapsedDays: integer("elapsed_days").notNull().default(0),
    scheduledDays: integer("scheduled_days").notNull().default(0),
    learningSteps: integer("learning_steps").notNull().default(0),
    reps: integer("reps").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
    state: integer("state").notNull().default(0),
    lastReview: ts("last_review"),
    suspended: bool("suspended").notNull().default(false),
    createdAt: ts("created_at").notNull().default(now),
    updatedAt: ts("updated_at").notNull().default(now),
  },
  (t) => [
    foreignKey({ columns: [t.topicId, t.unitId], foreignColumns: [topics.id, topics.unitId], name: "flashcards_topic_in_unit" }),
    uniqueIndex("flashcards_unit_dedup").on(t.unitId, t.dedupKey),
    index("flashcards_due").on(t.due),
  ],
);

export const flashcardReviews = sqliteTable(
  "flashcard_reviews",
  {
    id: text("id").primaryKey(),
    cardId: text("card_id")
      .notNull()
      .references(() => flashcards.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    stateBefore: integer("state_before").notNull(),
    stateAfter: integer("state_after").notNull(),
    stabilityAfter: real("stability_after").notNull(),
    difficultyAfter: real("difficulty_after").notNull(),
    scheduledDays: integer("scheduled_days").notNull(),
    elapsedDays: integer("elapsed_days").notNull(),
    durationMs: integer("duration_ms"),
    reviewedAt: ts("reviewed_at").notNull(),
  },
  (t) => [index("flashcard_reviews_card").on(t.cardId), index("flashcard_reviews_time").on(t.reviewedAt)],
);

export const topicProgress = sqliteTable("topic_progress", {
  topicId: text("topic_id")
    .primaryKey()
    .references(() => topics.id, { onDelete: "cascade" }),
  unitId: text("unit_id")
    .notNull()
    .references(() => units.id),
  state: text("state").notNull().default("not_started"),
  recentAccuracy: real("recent_accuracy"),
  attemptsCount: integer("attempts_count").notNull().default(0),
  distinctQuestions: integer("distinct_questions").notNull().default(0),
  distinctDays: integer("distinct_days").notNull().default(0),
  bestExamScore: real("best_exam_score"),
  reasons: json<string[]>("reasons").notNull().default([]),
  lessonOpenedAt: ts("lesson_opened_at"),
  lessonCompletedAt: ts("lesson_completed_at"),
  lastActivityAt: ts("last_activity_at"),
  updatedAt: ts("updated_at").notNull().default(now),
});

export const learningEvents = sqliteTable(
  "learning_events",
  {
    id: text("id").primaryKey(),
    type: text("type").notNull(),
    sessionId: text("session_id").references(() => learningSessions.id, { onDelete: "set null" }),
    subjectId: text("subject_id"),
    unitId: text("unit_id"),
    topicId: text("topic_id"),
    refId: text("ref_id"),
    payload: json<Record<string, unknown>>("payload").notNull().default({}),
    createdAt: ts("created_at").notNull().default(now),
  },
  (t) => [index("learning_events_time").on(t.createdAt), index("learning_events_unit").on(t.unitId)],
);

export const tutorConversations = sqliteTable(
  "tutor_conversations",
  {
    id: text("id").primaryKey(),
    sessionId: text("session_id").references(() => learningSessions.id, { onDelete: "set null" }),
    subjectId: text("subject_id"),
    unitId: text("unit_id"),
    topicId: text("topic_id"),
    questionId: text("question_id"),
    attemptId: text("attempt_id"),
    title: text("title").notNull(),
    model: text("model").notNull(),
    /** Snapshot of the system prompt; kept unchanged so the history stays append-only. */
    systemPrompt: text("system_prompt").notNull(),
    summary: text("summary"),
    createdAt: ts("created_at").notNull().default(now),
    updatedAt: ts("updated_at").notNull().default(now),
  },
  (t) => [index("tutor_conversations_topic").on(t.topicId), index("tutor_conversations_updated").on(t.updatedAt)],
);

export const tutorMessages = sqliteTable(
  "tutor_messages",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => tutorConversations.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["user", "assistant", "context"] }).notNull(),
    text: text("text").notNull(),
    /** Full API content blocks for assistant turns (thinking blocks included, replayed unchanged). */
    content: json<unknown[]>("content"),
    model: text("model"),
    stopReason: text("stop_reason"),
    usage: json<Record<string, unknown>>("usage"),
    clientId: text("client_id").unique(),
    error: text("error"),
    createdAt: ts("created_at").notNull().default(now),
  },
  (t) => [index("tutor_messages_conversation").on(t.conversationId, t.createdAt)],
);

export const topicContent = sqliteTable(
  "topic_content",
  {
    id: text("id").primaryKey(),
    topicId: text("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ["lesson"] }).notNull(),
    content: json<Record<string, unknown>>("content").notNull(),
    model: text("model").notNull(),
    createdAt: ts("created_at").notNull().default(now),
  },
  (t) => [index("topic_content_topic").on(t.topicId)],
);

export const notes = sqliteTable("notes", {
  id: text("id").primaryKey(),
  unitId: text("unit_id").references(() => units.id),
  topicId: text("topic_id").references(() => topics.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  bodyMd: text("body_md").notNull().default(""),
  createdAt: ts("created_at").notNull().default(now),
  updatedAt: ts("updated_at").notNull().default(now),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: json<unknown>("value").notNull(),
  updatedAt: ts("updated_at").notNull().default(now),
});

export const aiUsage = sqliteTable(
  "ai_usage",
  {
    id: text("id").primaryKey(),
    feature: text("feature").notNull(),
    model: text("model").notNull(),
    inputTokens: integer("input_tokens").notNull().default(0),
    outputTokens: integer("output_tokens").notNull().default(0),
    cacheReadTokens: integer("cache_read_tokens").notNull().default(0),
    /** All tokens written to the cache, including those in the one-hour cache, which costs more. */
    cacheWriteTokens: integer("cache_write_tokens").notNull().default(0),
    cacheWrite1hTokens: integer("cache_write_1h_tokens").notNull().default(0),
    /** Dollars, at the price on the day. null: from before costs were kept, or the price is not known. */
    costUsd: real("cost_usd"),
    /** What the request was about. Plain IDs, so the cost stays when an answer is deleted. */
    questionId: text("question_id"),
    attemptId: text("attempt_id"),
    stopReason: text("stop_reason"),
    createdAt: ts("created_at").notNull().default(now),
  },
  (t) => [index("ai_usage_time").on(t.createdAt)],
);

/** What Pearson's examiners wrote about a question, in short. Written once by the AI when asked for, then kept. */
export const examinerTips = sqliteTable("examiner_tips", {
  questionId: text("question_id")
    .primaryKey()
    .references(() => questions.id, { onDelete: "cascade" }),
  tips: text("tips", { mode: "json" }).$type<ExaminerTips>().notNull(),
  model: text("model").notNull(),
  createdAt: ts("created_at").notNull().default(now),
});
