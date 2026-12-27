import { describe, expect, it } from "vitest";
import { ALL_UNITS, flattenUnitTopics, getUnit } from "@shared/curriculum";
import { MAD_BOOKLETS, MAD_PAPERS, madBooklets, madBookletUrl } from "@shared/madasmaths";

describe("MadAsMaths links", () => {
  it("point at topics that exist", () => {
    const known = new Set(ALL_UNITS.flatMap((u) => flattenUnitTopics(u).map((t) => `${u.id}:${t.code}`)));
    for (const b of MAD_BOOKLETS) for (const t of b.topics) expect(known.has(t), `${b.title}: ${t}`).toBe(true);
    for (const id of Object.keys(MAD_PAPERS)) expect(getUnit(id), id).toBeTruthy();
    expect(new Set(MAD_BOOKLETS.map((b) => b.file)).size).toBe(MAD_BOOKLETS.length);
    for (const b of MAD_BOOKLETS) expect(madBookletUrl(b)).toMatch(/^https:\/\/madasmaths\.com\/archive\/maths_booklets\/[a-z0-9_/]+\.pdf$/);
  });

  it("show on a subtopic, its parent topic and nowhere else", () => {
    const titles = (u: string, c: string) => madBooklets(u, c).map((b) => b.title);
    expect(titles("WMA11", "1.2")).toEqual(expect.arrayContaining(["Surds: practice", "Surds: exam questions"]));
    expect(titles("WMA11", "1.2")).not.toContain("Indices: practice");
    expect(titles("WMA11", "1")).toEqual(expect.arrayContaining(["Surds: practice", "Indices: practice"]));
    // 1.1 must not pick up 1.10, and a whole-topic booklet shows on each subtopic.
    expect(madBooklets("WMA11", "1.10").some((b) => b.topics.includes("WMA11:1.1"))).toBe(false);
    expect(titles("WMA12", "5.3")).toContain("Logarithms: practice");
    expect(titles("WDM11", "1")).toEqual([]);
    expect(titles("WBI11", "1")).toEqual([]);
  });

  it("cover every pure, mechanics and statistics topic that has questions to practise", () => {
    const without = ALL_UNITS.filter((u) => /^W(MA|FM|ME|ST)/.test(u.id)).flatMap((u) => u.topics.filter((t) => !madBooklets(u.id, t.code).length).map((t) => `${u.id}:${t.code}`));
    expect(without).toEqual(["WST01:1", "WME01:1"]);
  });
});
