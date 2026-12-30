// Response types for the API. Row types come from the server schema (type-only imports, so no
// server code reaches the client bundle); dates arrive as ISO strings.
import type * as S from "../../server/db/schema";
import type { getDocumentBundle, listDocuments } from "../../server/services/documents";
import type { sessionActivity } from "../../server/services/sessions";
import type { LearningProfile, Recommendation, RepeatedMistake } from "../../server/services/profile";
import type { UnitProgressSummary, WeakTopic } from "../../server/services/progress";
import type { flashcardStats } from "../../server/services/flashcards";
import type { listQuestions, getQuestion } from "../../server/services/questions";
import type { answerBookletQuestion, BookletDetail as BookletDetailRow, listBooklets } from "../../server/services/booklets";
import type { topicalSetsOn } from "../../server/services/topical";
import type { AiStatus, ModelCheck } from "../../server/ai/service";
import type { AiCosts } from "../../server/services/aiCosts";
import type { MarkingOutput, LessonOutput } from "../../server/ai/prompts/tasks";
import type { SendResult } from "../../server/ai/tutor";
import type { MasteryState, SelfMark } from "@shared/constants";
import type { AssessmentDef, OptionGroupDef } from "@shared/curriculum/types";

export type Jsonify<T> = T extends Date
  ? string
  : T extends (infer U)[]
    ? Jsonify<U>[]
    : T extends object
      ? { [K in keyof T]: Jsonify<T[K]> }
      : T;

export type { AiCosts, AiStatus, ModelCheck, Recommendation, RepeatedMistake, WeakTopic, UnitProgressSummary, SendResult, MasteryState };

export type Subject = Jsonify<typeof S.subjects.$inferSelect>;
export type UnitRow = Jsonify<typeof S.units.$inferSelect>;
export type Topic = Jsonify<typeof S.topics.$inferSelect>;
export type TopicProgress = Jsonify<typeof S.topicProgress.$inferSelect>;
export type Resource = Jsonify<typeof S.resources.$inferSelect>;
export type Question = Jsonify<typeof S.questions.$inferSelect>;
export type LearningSession = Jsonify<typeof S.learningSessions.$inferSelect>;
export type WorkspaceDocument = Jsonify<typeof S.workspaceDocuments.$inferSelect>;
export type WorkspacePage = Jsonify<typeof S.workspacePages.$inferSelect>;
export type Attempt = Jsonify<typeof S.attempts.$inferSelect>;
export type Marking = Jsonify<typeof S.markings.$inferSelect>;
export type Mistake = Jsonify<typeof S.mistakes.$inferSelect>;
export type Flashcard = Jsonify<typeof S.flashcards.$inferSelect>;
export type FlashcardReview = Jsonify<typeof S.flashcardReviews.$inferSelect>;
export type Note = Jsonify<typeof S.notes.$inferSelect>;
export type Transcription = S.Transcription;
export type TranscriptionLine = S.TranscriptionLine;
export type QuestionPart = S.QuestionPart;
export type MarkingFeedback = MarkingOutput & { clamped?: boolean };
export type Lesson = LessonOutput;

export type DocumentBundle = Jsonify<ReturnType<typeof getDocumentBundle>>;
export type DocumentListItem = Jsonify<ReturnType<typeof listDocuments>[number]>;
export type SessionActivity = Jsonify<ReturnType<typeof sessionActivity>>;
export type Profile = Jsonify<LearningProfile>;
export type FlashcardStats = Jsonify<ReturnType<typeof flashcardStats>>;
export type QuestionList = Jsonify<ReturnType<typeof listQuestions>>;
export type QuestionListItem = QuestionList["questions"][number];
export type QuestionDetail = Jsonify<ReturnType<typeof getQuestion>>;

export type BookletDetail = Jsonify<BookletDetailRow>;
export type BookletQuestionState = BookletDetail["questions"][number];
export type BookletListItem = Jsonify<ReturnType<typeof listBooklets>[number]>;
export type TopicalSetItem = Jsonify<Awaited<ReturnType<typeof topicalSetsOn>>[number]>;
export type BookletAttempt = Jsonify<ReturnType<typeof answerBookletQuestion>>;

export type UnitAssessment = AssessmentDef;

export interface UnitOption {
  code: string;
  title: string;
  /** The choice it belongs to, "" when the unit has only one. */
  group: string;
  heading: string | null;
  verification: string;
}

export interface CurriculumUnit extends UnitRow {
  statusNote: string | null;
  verificationNote: string | null;
  assessment?: UnitAssessment;
  options: UnitOption[];
  optionGroups: OptionGroupDef[];
  progress: UnitProgressSummary;
}

export interface CurriculumSubject extends Subject {
  specification?: string;
  specificationUrl?: string;
  structure?: string[];
  units: CurriculumUnit[];
}

export interface Curriculum {
  subjects: CurriculumSubject[];
  warnings: string[];
}

export interface UnitTopic extends Topic {
  inScope: boolean;
  hasChildren: boolean;
  progress: TopicProgress | null;
  questionCount: number;
  flashcardCount: number;
  hasLesson: boolean;
}

export interface UnitDetail {
  unit: UnitRow & { statusNote: string | null; verificationNote: string | null; assessment?: UnitAssessment; teachingNotes: string[]; assumes: string[] };
  summary: UnitProgressSummary;
  topics: UnitTopic[];
}

export interface LessonRecord {
  id: string;
  content: Lesson;
  model: string;
  createdAt: string;
}

/** The question papers and mark schemes behind a topic's official questions. */
export interface TopicFiles {
  files: { id: string; size: number; stored: boolean }[];
}

export interface TopicDetail {
  topic: Topic;
  unit: { id: string; shortCode: string; name: string; subjectId: string; selectedOption: string | null };
  parent: Topic | null;
  children: (Topic & { progress: TopicProgress | null })[];
  progress: TopicProgress | null;
  lesson: LessonRecord | null;
  questionCount: number;
  flashcardCount: number;
  mistakes: Mistake[];
  notes: Note[];
  conversations: { id: string; title: string; updatedAt: string }[];
}

export interface DashboardUnit extends UnitProgressSummary {
  subjectId: string;
  shortCode: string;
  name: string;
}

export interface ActivityEvent {
  id: string;
  type: string;
  sessionId: string | null;
  unitId: string | null;
  topicId: string | null;
  refId: string | null;
  payload: Record<string, unknown>;
  createdAt: string;
  unitShortCode: string | null;
  topicCode: string | null;
  topicTitle: string | null;
  label: string;
  count: number;
  oldestAt: string;
}

export interface Dashboard {
  activeSessions: LearningSession[];
  recentSessions: LearningSession[];
  recentResults: {
    attemptId: string;
    questionId: string;
    title: string;
    unitId: string;
    marksAwarded: number | null;
    marksAvailable: number | null;
  selfMark: SelfMark | null;
  markedBy: "ai" | "student" | null;
    score: number | null;
    mode: string;
    submittedAt: string | null;
  }[];
  pendingAttempts: { id: string; title: string; status: string; transcriptionStatus: string; error: string | null }[];
  recentActivity: ActivityEvent[];
  weakTopics: WeakTopic[];
  flashcards: FlashcardStats;
  recommendations: Recommendation[];
  suggestedTopic: { unitId: string; topicId: string; unitShortCode: string; code: string; title: string; reason: string } | null;
  upcomingExams: { unitId: string; shortCode: string; name: string; examDate: string }[];
  units: DashboardUnit[];
  ai: AiStatus;
}

export interface ProgressUnit extends UnitProgressSummary {
  subjectId: string;
  shortCode: string;
  name: string;
  status: string;
  level: string;
}

export interface AttemptListItem {
  id: string;
  questionId: string;
  title: string;
  source: string;
  unitId: string;
  status: string;
  transcriptionStatus: string;
  handwritten: boolean;
  marksAwarded: number | null;
  marksAvailable: number | null;
  selfMark: SelfMark | null;
  markedBy: "ai" | "student" | null;
  score: number | null;
  mode: string;
  submittedAt: string | null;
  createdAt: string;
  documentId: string | null;
  error: string | null;
  markingModel: string | null;
}

export interface AttemptDetail {
  attempt: Attempt;
  /** The AI is reading the handwriting at this moment. */
  reading: boolean;
  question: Question;
  /** For a booklet question: the name of its booklet's page in the app. */
  booklet: string | null;
  /** The paper or question set the answer was written in. */
  document: { id: string; title: string; kind: string; status: string } | null;
  marking: Marking | null;
  /** Markings the newest one replaced, newest first. */
  earlierMarkings: { id: string; model: string; marksAwarded: number; marksAvailable: number; createdAt: string }[];
  /** Dollars the AI has cost for this answer. null when it is not known. */
  costUsd: number | null;
  examinerTips: QuestionDetail["examinerTips"];
  /** Pearson's examiner report has pages on this question. */
  canWriteTips: boolean;
  mistakes: Mistake[];
}

export interface MistakeListItem {
  id: string;
  attemptId: string;
  questionId: string;
  questionTitle: string;
  unitId: string;
  topicId: string | null;
  topicCode: string | null;
  topicTitle: string | null;
  category: string;
  description: string;
  marksLost: number;
  resolved: boolean;
  createdAt: string;
}

export interface ResourceListItem extends Resource {
  unitShortCode: string | null;
  subjectId: string | null;
  pageCount: number | null;
  questionCount: number;
  attemptCount: number;
  /** The PDF is on this device. Pearson catalogue documents download the first time they are opened. */
  stored: boolean;
}

export interface FileInfo {
  id: string;
  mime: string;
  size: number;
  originalName: string;
  pageCount: number | null;
  /** Pearson's public address, for documents from the built-in catalogue. */
  sourceUrl: string | null;
}

/** Sittings whose papers Pearson has not released publicly yet. */
export interface CatalogueInfo {
  version: string | null;
  locked: { unit: string; option?: string; variant?: string; series: string; year: number }[];
}

export interface ResourceDetail {
  resource: Resource;
  file: FileInfo | null;
  questions: Question[];
  markScheme: { id: string; title: string; fileId: string; indexingStatus: string } | null;
  examinerReport: { id: string; title: string; fileId: string; indexingStatus: string } | null;
}

export interface QueueCard extends Flashcard {
  /** Milliseconds until the card comes back, for each answer. */
  intervals: Record<"again" | "hard" | "good" | "easy", number>;
}

export interface ConversationSummary {
  id: string;
  title: string;
  unitId: string | null;
  topicId: string | null;
  questionId: string | null;
  sessionId: string | null;
  updatedAt: string;
  model: string;
  messageCount: number;
}

export interface TutorMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  model: string | null;
  stopReason: string | null;
  error: string | null;
  clientId: string | null;
  createdAt: string;
}

export interface ConversationDetail {
  conversation: Omit<Jsonify<typeof S.tutorConversations.$inferSelect>, "systemPrompt">;
  messages: TutorMessage[];
}

export interface SessionSummary {
  overview?: string;
  learned?: string[];
  mistakes?: string[];
  practiseMore?: string[];
  nextSteps?: string[];
  source?: "ai" | "record";
  model?: string;
  aiError?: string;
  stats?: SessionActivity["stats"];
}

export interface BackupInfo {
  name: string;
  size: number;
  createdAt: string;
}

export type Settings = Partial<{
  "flashcards.retention": number;
  "flashcards.newPerDay": number;
  "tutor.style": "concise" | "detailed";
  "ink.palmRejection": boolean;
  "ink.defaultColor": string;
  "ink.defaultWidth": number;
  "display.theme": "light" | "dark" | "system";
  "study.subject": string;
  "study.visibleSubjects": string[];
}>;
