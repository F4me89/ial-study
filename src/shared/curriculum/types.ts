// Curriculum data model shared by server (seeding, prompts) and client (navigation).
// Content is written from the Pearson Edexcel IAL specifications. Wording of spec points is
// paraphrased, not copied, and every unit records how far it has been verified.

export type SubjectId = "mathematics" | "further-mathematics" | "history" | "business" | "biology";

export type Level = "AS" | "A2";

export type UnitKind = "pure" | "statistics" | "mechanics" | "decision" | "history" | "business" | "biology" | "practical";

/**
 * structure-verified: unit name, code, level and assessment checked against Pearson documents;
 *   topic list written from the specification but not yet compared line by line.
 * spec-verified: topic list compared line by line with the official specification PDF.
 */
export type Verification = "structure-verified" | "spec-verified";

export type UnitDefaultStatus = "included" | "optional" | "excluded";

export interface SubtopicDef {
  /** Stable code inside the unit, e.g. "3.2". */
  code: string;
  title: string;
  /** Learning objectives, paraphrased from the specification. */
  points: string[];
  /** Formulas or results students should know or be able to use (LaTeX). */
  formulas?: string[];
  /** Set when this subtopic's presence in the specification still needs confirming. */
  toConfirm?: boolean;
}

export interface TopicDef {
  code: string;
  title: string;
  summary?: string;
  subtopics: SubtopicDef[];
  toConfirm?: boolean;
}

export interface AssessmentDef {
  paperCode: string;
  durationMinutes: number;
  marks: number;
  /** Plain description of the paper's sections and question styles. */
  format: string;
  /** Exam series in which the unit is normally sat. */
  series: string[];
  /** Weighting statement, when confirmed. */
  weighting?: string;
  calculator?: "allowed" | "not-allowed";
  /** Assessment objectives assessed in the unit (History and Business). */
  assessmentObjectives?: string[];
}

/** A History option (for example WHI01 option 1C). Options hold their own key topics. */
export interface OptionDef {
  /** Pearson option code inside the unit, e.g. "1C". */
  code: string;
  title: string;
  /** Key topics (empty until verified). */
  topics: TopicDef[];
  /** Themes that run across the key topics (thematic and breadth studies). */
  themes?: string[];
  verification: Verification;
  note?: string;
}

export interface UnitDef {
  /** Pearson unit code, also the primary key: e.g. "WST01". Unique across all subjects. */
  id: string;
  /** Short code used in the interface: "P1", "S1", "D1", "Unit 1". */
  shortCode: string;
  name: string;
  subjectId: SubjectId;
  level: Level;
  kind: UnitKind;
  defaultStatus: UnitDefaultStatus;
  /** Why the unit has its default status (shown in Settings). */
  statusNote?: string;
  assessment: AssessmentDef;
  topics: TopicDef[];
  options?: OptionDef[];
  /** Units whose content is assumed knowledge. */
  assumes?: string[];
  verification: Verification;
  verificationNote?: string;
  /** How the tutor and marker should approach this unit. */
  teachingNotes: string[];
}

export interface SubjectDef {
  id: SubjectId;
  name: string;
  qualification: string;
  qualificationCode: string;
  asCode?: string;
  specification: string;
  specificationUrl: string;
  structure: string[];
  units: UnitDef[];
}
