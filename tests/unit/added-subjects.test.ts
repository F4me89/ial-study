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
    for (const s of sittings) for (const q of s.questions) expect(q.topic, `${s.qp.file} Q${q.n}`).toMatch(new RegExp(`^${s.unit}:`));
  });

  it("has questions for most topics that the papers can test", () => {
    const used = new Set(sittings.flatMap((s) => s.questions.flatMap((q) => [q.topic, ...(q.extra ?? [])])));
    const leaves = subject.units.flatMap((u) => flattenUnitTopics(u)).filter((t) => t.kind === "subtopic");
    expect(leaves.filter((t) => used.has(t.id)).length / leaves.length).toBeGreaterThan(0.85);
  });
});

it("Chemistry papers add up to the marks on the front page", () => {
  for (const s of CATALOGUE.sittings.filter((s) => s.unit.startsWith("WCH"))) {
    const marks = getSubject("chemistry")!.units.find((u) => u.id === s.unit)!.assessment.marks;
    expect(s.questions.reduce((a, q) => a + q.marks, 0), s.qp.file).toBe(marks);
  }
});
