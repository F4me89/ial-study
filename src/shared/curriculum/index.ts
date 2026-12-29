import { mathematics } from "./mathematics";
import { furtherMathematics } from "./further-mathematics";
import { history } from "./history";
import { business } from "./business";
import { biology } from "./biology";
import { chemistry } from "./chemistry";
import { physics } from "./physics";
import { englishLiterature } from "./english-literature";
import { french } from "./french";
import { geography } from "./geography";
import { german } from "./german";
import type { SubjectDef, SubjectId, TopicDef, UnitDef } from "./types";

export * from "./types";
export * from "./options";

export const SUBJECTS: SubjectDef[] = [mathematics, furtherMathematics, history, business, biology, chemistry, physics, englishLiterature, german, french, geography];

export const ALL_UNITS: UnitDef[] = SUBJECTS.flatMap((s) => s.units);

export function getSubject(id: string): SubjectDef | undefined {
  return SUBJECTS.find((s) => s.id === id);
}

export function getUnit(id: string): UnitDef | undefined {
  return ALL_UNITS.find((u) => u.id === id);
}

export function isSubjectId(id: string): id is SubjectId {
  return SUBJECTS.some((s) => s.id === id);
}

/** A topic row as stored in the database. Top-level rows have depth 0. */
export interface FlatTopic {
  id: string;
  unitId: string;
  parentId: string | null;
  code: string;
  title: string;
  summary: string | null;
  points: string[];
  formulas: string[];
  themes: string[];
  depth: number;
  sortOrder: number;
  toConfirm: boolean;
  /** Option code ("1C") for topics inside an option. */
  optionCode: string | null;
  kind: "topic" | "subtopic" | "option";
  note: string | null;
}

export const topicId = (unitId: string, code: string) => `${unitId}:${code}`;

function flattenTopicList(
  unit: UnitDef,
  topics: TopicDef[],
  parentId: string | null,
  depth: number,
  optionCode: string | null,
  out: FlatTopic[],
) {
  topics.forEach((t) => {
    const id = topicId(unit.id, t.code);
    out.push({
      id,
      unitId: unit.id,
      parentId,
      code: t.code,
      title: t.title,
      summary: t.summary ?? null,
      points: t.points ?? [],
      formulas: [],
      themes: [],
      depth,
      sortOrder: out.length,
      toConfirm: Boolean(t.toConfirm),
      optionCode,
      kind: "topic",
      note: null,
    });
    t.subtopics.forEach((s) => {
      out.push({
        id: topicId(unit.id, s.code),
        unitId: unit.id,
        parentId: id,
        code: s.code,
        title: s.title,
        summary: null,
        points: s.points,
        formulas: s.formulas ?? [],
        themes: [],
        depth: depth + 1,
        sortOrder: out.length,
        toConfirm: Boolean(s.toConfirm || t.toConfirm),
        optionCode,
        kind: "subtopic",
        note: null,
      });
    });
  });
}

/** Flattens a unit's topics (and options) into database rows with stable IDs. */
export function flattenUnitTopics(unit: UnitDef): FlatTopic[] {
  const out: FlatTopic[] = [];
  // What everyone studies comes first, then the options.
  flattenTopicList(unit, unit.topics, null, 0, null, out);
  if (unit.options?.length) {
    for (const opt of unit.options) {
      const optId = topicId(unit.id, opt.code);
      out.push({
        id: optId,
        unitId: unit.id,
        parentId: null,
        code: opt.code,
        title: opt.title,
        summary: null,
        points: [],
        formulas: [],
        themes: opt.themes ?? [],
        depth: 0,
        sortOrder: out.length,
        toConfirm: false,
        optionCode: opt.code,
        kind: "option",
        note: opt.note ?? null,
      });
      flattenTopicList(unit, opt.topics, optId, 1, opt.code, out);
    }
  }
  return out;
}

/** Throws if unit or topic IDs collide. Run at startup and in tests. */
export function assertCurriculumIntegrity(): void {
  const unitIds = new Set<string>();
  for (const u of ALL_UNITS) {
    if (unitIds.has(u.id)) throw new Error(`Duplicate unit id ${u.id}`);
    unitIds.add(u.id);
    const topicIds = new Set<string>();
    for (const t of flattenUnitTopics(u)) {
      if (topicIds.has(t.id)) throw new Error(`Duplicate topic id ${t.id}`);
      topicIds.add(t.id);
    }
  }
  for (const s of SUBJECTS) {
    const codes = new Set<string>();
    for (const u of s.units) {
      if (u.subjectId !== s.id) throw new Error(`Unit ${u.id} is listed under ${s.id} but declares ${u.subjectId}`);
      if (codes.has(u.shortCode)) throw new Error(`Duplicate short code ${u.shortCode} in ${s.id}`);
      codes.add(u.shortCode);
    }
  }
}
