import { describe, expect, it } from "vitest";
import { flattenUnitTopics, getUnit } from "@shared/curriculum";
import { withSubtopics } from "@shared/topicScope";

const scope = (unitId: string, code: string) => [...withSubtopics(flattenUnitTopics(getUnit(unitId)!), [`${unitId}:${code}`])].map((id) => id.split(":")[1]).sort();

describe("the topics a study session covers", () => {
  it("takes an option of Geography with its own topics only", () => {
    expect(scope("WGE03", "B1")).toEqual(["3.5.1", "3.5.2", "3.5.3", "B1"]);
    expect(scope("WGE04", "4")).toEqual(["4", "4.6.1", "4.6.2", "4.6.3"]);
  });

  it("goes down every level", () => {
    const option = getUnit("WHI01")!.options![0];
    const all = scope("WHI01", option.code);
    for (const t of option.topics) {
      expect(all).toContain(t.code);
      for (const s of t.subtopics) expect(all).toContain(s.code);
    }
    expect(all).toHaveLength(1 + option.topics.reduce((n, t) => n + 1 + t.subtopics.length, 0));
  });

  it("takes a topic without subtopics alone, and nothing when nothing is chosen", () => {
    expect(scope("WCH11", "1.1")).toEqual(["1.1"]);
    expect(withSubtopics([{ id: "a", parentId: null }], []).size).toBe(0);
  });
});
