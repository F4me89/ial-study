// Everything the app needs to know about a subject apart from its units and topics (those are in
// src/shared/curriculum). One file per subject in this folder. The page loads these too, so they
// stay small.

export type SubjectId =
  | "mathematics"
  | "further-mathematics"
  | "biology"
  | "chemistry"
  | "physics"
  | "english-literature"
  | "german"
  | "french"
  | "history"
  | "geography"
  | "business";

/** A unit as the student has it set up, for checking the choices against the qualification's rules. */
export interface UnitChoice {
  id: string;
  shortCode: string;
  kind: string;
  status: string;
  selectedOption: string | null;
}

export interface SubjectConfig {
  id: SubjectId;
  name: string;
  qualification: string;
  qualificationCode: string;
  asCode?: string;
  specification: string;
  specificationUrl: string;
  /** How the qualification is built up, shown with the unit settings. */
  structure: string[];
  /** Tailwind classes. Written out in full so the build finds them. */
  colour: { dot: string; text: string; soft: string };
  /** Shown before the student changes which subjects are visible. */
  shown: boolean;
  marking: {
    /** How the official mark schemes work: a mark for each point, or a level for the whole answer. */
    style: "points" | "levels";
    /** With points: longer answers of at least this many marks are marked by level instead. */
    levelsFrom?: number;
    guidance: string;
    /** Extra guidance by unit short code. */
    units?: Record<string, string>;
  };
  /** For questions written by the AI: their form and the form of their mark scheme. */
  questionStyle: string;
  /** For lessons written by the AI. */
  lessonStyle?: string;
  /** Formula flashcards can be made from the topics' formulas. */
  formulaCards?: boolean;
  /** Progress shows a chart of answers worth at least this many marks. */
  essayMarks?: number;
  /** What the student is asked to choose in a unit with options. "the option you study" when left out. */
  optionsPhrase?: string;
  /** Problems with the units and options chosen, in plain sentences. Only units being taken are passed. */
  checkUnits?(taken: UnitChoice[]): string[];
}
