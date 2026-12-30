import { biology } from "./biology";
import { business } from "./business";
import { chemistry } from "./chemistry";
import { englishLiterature } from "./english-literature";
import { french } from "./french";
import { geography } from "./geography";
import { german } from "./german";
import { physics } from "./physics";
import { furtherMathematics } from "./further-mathematics";
import { history } from "./history";
import { mathematics } from "./mathematics";
import type { SubjectConfig } from "./types";

export type { SubjectConfig, SubjectId, UnitChoice } from "./types";

/** In the order the app lists them. */
export const SUBJECT_CONFIGS: SubjectConfig[] = [mathematics, furtherMathematics, history, business, biology, chemistry, physics, englishLiterature, german, french, geography];

export const subjectConfig = (id: string | null | undefined) => SUBJECT_CONFIGS.find((s) => s.id === id);

/** The subjects on show until the student changes them in Settings. */
export const DEFAULT_SUBJECTS: string[] = SUBJECT_CONFIGS.filter((s) => s.shown).map((s) => s.id);
