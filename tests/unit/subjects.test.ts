import { describe, expect, it } from "vitest";
import { optionChoice, optionGroups, optionProblem, SUBJECTS } from "@shared/curriculum";
import type { UnitDef } from "@shared/curriculum/types";
import { DEFAULT_SUBJECTS, SUBJECT_CONFIGS } from "@shared/subjects";
import { subjectMarkingGuidance } from "../../src/server/ai/prompts/common";

describe("the subject configs", () => {
  it("cover every subject once, each with its own colour, code and marking style", () => {
    expect(SUBJECTS.map((s) => s.id)).toEqual(SUBJECT_CONFIGS.map((s) => s.id));
    for (const field of ["id", "name", "qualificationCode"] as const) expect(new Set(SUBJECT_CONFIGS.map((s) => s[field])).size, field).toBe(SUBJECT_CONFIGS.length);
    expect(new Set(SUBJECT_CONFIGS.map((s) => s.colour.dot)).size).toBe(SUBJECT_CONFIGS.length);
    for (const s of SUBJECTS) {
      for (const u of s.units) expect(subjectMarkingGuidance(s.id, u.shortCode), `${s.id} ${u.shortCode}`).toMatch(new RegExp(`^Marking style: ${s.marking.style}-based\\.`));
      // Extra guidance is found by short code, so a code that no unit has would never be used.
      for (const code of Object.keys(s.marking.units ?? {})) expect(s.units.map((u) => u.shortCode)).toContain(code);
    }
  });

  it("show only the first five subjects until the student changes it", () => {
    expect(DEFAULT_SUBJECTS).toEqual(["mathematics", "further-mathematics", "history", "business", "biology"]);
  });
});

describe("options with groups", () => {
  const option = (code: string, group: string) => ({ code, title: code, group, topics: [], verification: "spec-verified" as const });
  const unit = {
    shortCode: "Unit 1",
    optionGroups: [
      { code: "A", label: "Play", pick: 1 },
      { code: "B", label: "Novel", pick: 2 },
    ],
    options: [option("A1", "A"), option("A2", "A"), option("B1", "B"), option("B2", "B"), option("B3", "B")],
  } satisfies Partial<UnitDef>;

  it("leave out only what was passed over in the same group", () => {
    expect(optionChoice(unit, null)).toMatchObject({ chosen: [], hidden: [], missing: [{ code: "A" }, { code: "B" }] });
    expect(optionChoice(unit, "A2")).toMatchObject({ chosen: ["A2"], hidden: ["A1"], missing: [{ code: "B" }] });
    expect(optionChoice(unit, "A2,B1")).toMatchObject({ hidden: ["A1", "B2", "B3"], missing: [{ code: "B" }] });
    expect(optionChoice(unit, "A2,B1,B3")).toMatchObject({ chosen: ["A2", "B1", "B3"], hidden: ["A1", "B2"], missing: [] });
  });

  it("refuse unknown codes and more than the student studies", () => {
    expect(optionProblem(unit, "A1,B1,B2")).toBeNull();
    expect(optionProblem(unit, "A1,A2")).toMatch(/choose 1 for Play/);
    expect(optionProblem(unit, "B1,B1")).toMatch(/twice/);
    expect(optionProblem(unit, "C1")).toMatch(/no option C1/);
  });

  it("are one choice of all options when a unit has no groups, as in History", () => {
    const whi = SUBJECTS.find((s) => s.id === "history")!.units[0];
    expect(optionGroups(whi)).toEqual([{ code: "", label: "Option", pick: 1 }]);
    expect(optionChoice(whi, "1B").hidden).toEqual(["1A", "1C", "1D"]);
    expect(optionGroups(SUBJECTS[0].units[0])).toEqual([]);
  });
});
