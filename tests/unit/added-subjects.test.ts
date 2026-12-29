import { describe, expect, it } from "vitest";
import { flattenUnitTopics, getSubject } from "@shared/curriculum";
import { DEFAULT_SUBJECTS } from "@shared/subjects";
import type { Catalogue } from "../../src/shared/pearson/types";
import catalogueJson from "../../src/shared/pearson/catalogue.json";

// The subjects added after the first five. The numbers are copied from each Pearson specification.

const CATALOGUE = catalogueJson as unknown as Catalogue;

interface Added {
  /** Unit, minutes, marks. */
  units: [string, number, number][];
  /** Papers that can be opened, and how many are listed as not public yet. */
  papers: number;
  locked: number;
  questions: number;
  /** Questions about something that no topic of the specification covers. */
  noTopic?: string[];
}

const ADDED: Record<string, Added> = {
  chemistry: {
    units: [
      ["WCH11", 90, 80],
      ["WCH12", 90, 80],
      ["WCH13", 80, 50],
      ["WCH14", 105, 90],
      ["WCH15", 105, 90],
      ["WCH16", 80, 50],
    ],
    papers: 116,
    locked: 36,
    questions: 1768,
  },
  physics: {
    units: [
      ["WPH11", 90, 80],
      ["WPH12", 90, 80],
      ["WPH13", 80, 50],
      ["WPH14", 105, 90],
      ["WPH15", 105, 90],
      ["WPH16", 80, 50],
    ],
    papers: 113,
    locked: 36,
    questions: 1600,
    // Unit prefixes.
    noTopic: ["ial-wph11-01-oct19.pdf Q1"],
  },
};

describe.each(Object.keys(ADDED))("%s", (id) => {
  const subject = getSubject(id)!;
  const added = ADDED[id];
  const ids = added.units.map(([u]) => u);
  const sittings = CATALOGUE.sittings.filter((s) => ids.includes(s.unit));

  it("has the specification's units, times and marks, and starts hidden", () => {
    expect(subject.units.map((u) => [u.id, u.assessment.durationMinutes, u.assessment.marks])).toEqual(added.units);
    for (const u of subject.units) {
      expect(u.verification, u.id).toBe("spec-verified");
      expect(u.assessment.series!.length, u.id).toBeGreaterThan(1);
    }
    expect(DEFAULT_SUBJECTS).not.toContain(id);
  });

  it("has Pearson's papers, each question under a topic of its own unit", () => {
    expect(sittings.length).toBe(added.papers);
    expect(CATALOGUE.locked.filter((s) => ids.includes(s.unit)).length).toBe(added.locked);
    expect(sittings.reduce((a, s) => a + s.questions.length, 0)).toBe(added.questions);
    const questions = sittings.flatMap((s) => s.questions.map((q) => ({ where: `${s.qp.file} Q${q.n}`, unit: s.unit, topic: q.topic })));
    expect(questions.filter((q) => !q.topic).map((q) => q.where)).toEqual(added.noTopic ?? []);
    for (const q of questions) if (q.topic) expect(q.topic, q.where).toMatch(new RegExp(`^${q.unit}:`));
  });

  it("has questions for most topics that the papers can test", () => {
    const used = new Set(sittings.flatMap((s) => s.questions.flatMap((q) => [q.topic, ...(q.extra ?? [])])));
    const leaves = subject.units.flatMap((u) => flattenUnitTopics(u)).filter((t) => t.kind === "subtopic");
    expect(leaves.filter((t) => used.has(t.id)).length / leaves.length).toBeGreaterThan(0.85);
  });
});

it.each(["chemistry", "physics"])("%s papers add up to the marks on the front page", (id) => {
  const units = new Map(getSubject(id)!.units.map((u) => [u.id, u.assessment.marks]));
  for (const s of CATALOGUE.sittings.filter((s) => units.has(s.unit))) expect(s.questions.reduce((a, q) => a + q.marks, 0), s.qp.file).toBe(units.get(s.unit));
});

it("has every specification point of Physics, 1 to 171, and all 16 core practicals", () => {
  const theory = getSubject("physics")!.units.filter((u) => u.kind === "physics").flatMap((u) => u.topics).flatMap((t) => t.subtopics.map((s) => ({ topic: t.code, ...s })));
  expect(theory.map((s) => s.code.split(".").pop())).toEqual(Array.from({ length: 171 }, (_, i) => String(i + 1)));
  for (const s of theory) expect(s.code.startsWith(`${s.topic}.`), s.code).toBe(true);
  const numbers = (list: { title: string }[]) => list.flatMap((s) => /^Core practical (\d+)/.exec(s.title)?.[1] ?? []).map(Number);
  expect(numbers(theory)).toEqual(Array.from({ length: 16 }, (_, i) => i + 1));
});

it("has every specification point of Chemistry in order, and all 16 core practicals", () => {
  const theory = getSubject("chemistry")!.units.filter((u) => u.kind === "chemistry").flatMap((u) => u.topics);
  expect(theory.map((t) => t.code)).toEqual(Array.from({ length: 20 }, (_, i) => String(i + 1)));
  for (const t of theory) t.subtopics.forEach((s, i) => expect(s.code).toBe(`${t.code}.${i + 1}`));
  const practicals = getSubject("chemistry")!.units.filter((u) => u.kind === "practical").flatMap((u) => u.topics.find((t) => t.code === "CP")!.subtopics);
  expect(new Set(practicals.map((s) => parseInt(s.code.split(".")[1]))).size).toBe(16);
});
