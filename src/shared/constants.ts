// Enumerations shared by server and client.

export const LEARNING_MODES = [
  "learn",
  "practice",
  "past_paper",
  "revise",
  "review_mistakes",
  "timed_exam",
  "weak_topics",
] as const;
export type LearningMode = (typeof LEARNING_MODES)[number];

export const LEARNING_MODE_LABELS: Record<LearningMode, string> = {
  learn: "Learn new content",
  practice: "Practise questions",
  past_paper: "Complete a past paper",
  revise: "Revise learned material",
  review_mistakes: "Review mistakes",
  timed_exam: "Timed examination",
  weak_topics: "Work on weak topics",
};

export const MASTERY_STATES = [
  "not_started",
  "studying",
  "studied",
  "understood",
  "applied",
  "mastered",
  "needs_revision",
] as const;
export type MasteryState = (typeof MASTERY_STATES)[number];

export const MASTERY_LABELS: Record<MasteryState, string> = {
  not_started: "Not started",
  studying: "Studying",
  studied: "Studied",
  understood: "Understood",
  applied: "Applied",
  mastered: "Mastered",
  needs_revision: "Needs revision",
};

export const QUESTION_SOURCES = ["official", "ai_generated", "user", "madasmaths", "topical"] as const;
export type QuestionSource = (typeof QUESTION_SOURCES)[number];

/** Sources whose questions are printed in a booklet from another site. They are answered and marked in that booklet, one at a time. */
export const BOOKLET_SOURCES = ["madasmaths", "topical"] as const;
export type BookletSource = (typeof BOOKLET_SOURCES)[number];
export const isBookletSource = (source: QuestionSource): source is BookletSource => (BOOKLET_SOURCES as readonly QuestionSource[]).includes(source);

export const QUESTION_SOURCE_LABELS: Record<QuestionSource, string> = {
  official: "Official Pearson",
  ai_generated: "AI-generated",
  user: "Written by you",
  madasmaths: "MadAsMaths",
  topical: "Physics & Maths Tutor",
};

/** How a student marks their own answer, and the share of the marks each one stands for. */
export const SELF_MARKS = ["right", "partly", "wrong"] as const;
export type SelfMark = (typeof SELF_MARKS)[number];

export const SELF_MARK_LABELS: Record<SelfMark, string> = {
  right: "Right",
  partly: "Partly right",
  wrong: "Wrong",
};

export const SELF_MARK_SCORES: Record<SelfMark, number> = { right: 1, partly: 0.5, wrong: 0 };

export const RESOURCE_KINDS = ["question_paper", "mark_scheme", "examiner_report", "specification", "notes", "other"] as const;
export type ResourceKind = (typeof RESOURCE_KINDS)[number];

export const RESOURCE_KIND_LABELS: Record<ResourceKind, string> = {
  question_paper: "Question paper",
  mark_scheme: "Mark scheme",
  examiner_report: "Examiner report",
  specification: "Specification",
  notes: "Notes",
  other: "Other",
};

export const PAGE_KINDS = ["pdf", "question", "blank", "lined", "grid"] as const;
export type PageKind = (typeof PAGE_KINDS)[number];

export const WORKSPACE_MODES = ["practice", "tutor_assisted", "timed", "independent"] as const;
export type WorkspaceMode = (typeof WORKSPACE_MODES)[number];

export const WORKSPACE_MODE_LABELS: Record<WorkspaceMode, string> = {
  practice: "Untimed practice",
  tutor_assisted: "Practice with tutor",
  timed: "Timed examination",
  independent: "Independent examination",
};

/** Modes in which the tutor holds back hints unless explicitly asked. */
export const EXAM_CONDITION_MODES: WorkspaceMode[] = ["timed", "independent"];

export const SERIES = ["January", "June", "October", "November", "Specimen"] as const;

export const FLASHCARD_SOURCES = ["built_in", "manual", "ai_generated", "mistake", "formula", "tutor"] as const;
export type FlashcardSource = (typeof FLASHCARD_SOURCES)[number];

export const MISTAKE_CATEGORIES = [
  "misread_question",
  "conceptual",
  "method",
  "algebra_or_arithmetic",
  "notation",
  "accuracy_or_rounding",
  "incomplete_working",
  "units_or_context",
  "interpretation",
  "knowledge_gap",
  "application",
  "analysis",
  "evaluation",
  "structure",
  "source_evaluation",
  "timing",
  "other",
] as const;
export type MistakeCategory = (typeof MISTAKE_CATEGORIES)[number];

export const MISTAKE_LABELS: Record<MistakeCategory, string> = {
  misread_question: "Misread the question",
  conceptual: "Conceptual misunderstanding",
  method: "Wrong or incomplete method",
  algebra_or_arithmetic: "Algebra or arithmetic slip",
  notation: "Notation",
  accuracy_or_rounding: "Accuracy or rounding",
  incomplete_working: "Working not shown",
  units_or_context: "Units or context missing",
  interpretation: "Interpretation of result",
  knowledge_gap: "Missing knowledge",
  application: "Not applied to the context",
  analysis: "Underdeveloped analysis",
  evaluation: "Weak evaluation or judgement",
  structure: "Answer structure",
  source_evaluation: "Source evaluation",
  timing: "Timing",
  other: "Other",
};

/** The model "Re-mark" uses unless another is chosen. */
export const DEFAULT_STRONG_MODEL = "claude-opus-5-6";

export const EFFORT_LEVELS = ["low", "medium", "high", "xhigh", "max"] as const;
export type EffortLevel = (typeof EFFORT_LEVELS)[number];
