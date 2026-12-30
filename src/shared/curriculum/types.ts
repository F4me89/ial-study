// Curriculum data model shared by server (seeding, prompts) and client (navigation).
// Content is written from the Pearson Edexcel IAL specifications. Wording of spec points is
// paraphrased, not copied, and every unit records how far it has been verified.

import type { SubjectConfig, SubjectId } from "../subjects/types";

export type { SubjectId };

export type Level = "AS" | "A2";

export type UnitKind = "pure" | "statistics" | "mechanics" | "decision" | "history" | "business" | "biology" | "chemistry" | "physics" | "practical" | "literature" | "language" | "geography";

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
  /** Learning objectives of a topic without subtopics. */
  points?: string[];
  subtopics: SubtopicDef[];
  toConfirm?: boolean;
}

export interface AssessmentDef {
  paperCode: string;
  durationMinutes: number;
  marks: number;
  /** Students answer only some of the questions, so the questions add up to more than the paper's marks. */
  choice?: boolean;
  /** Extra pages of a question are something to read, and this is its name. Without it they are an answer book to write in. */
  sources?: string;
  /** The first part of the paper that this app leaves out. The time and marks above are without it. */
  leftOut?: string;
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

/** One choice the student makes in a unit, for example the prose text or the period to study. */
export interface OptionGroupDef {
  code: string;
  /** What is chosen: "Prose text", "Option". */
  label: string;
  /** How many of the group's options the student studies. */
  pick: number;
}

/** An option (for example WHI01 option 1C, or a set text). Options hold their own key topics. */
export interface OptionDef {
  /** Pearson option code inside the unit, e.g. "1C". Set texts have codes made by this app. */
  code: string;
  title: string;
  /** Code of its group, when the unit has option groups. */
  group?: string;
  /** Heading it is listed under when choosing, for example a theme of set texts. */
  heading?: string;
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
  /** Left out when the student chooses one of all the options. */
  optionGroups?: OptionGroupDef[];
  /** Units whose content is assumed knowledge. */
  assumes?: string[];
  verification: Verification;
  verificationNote?: string;
  /** How the tutor and marker should approach this unit. */
  teachingNotes: string[];
}

export interface SubjectDef extends SubjectConfig {
  units: UnitDef[];
}
