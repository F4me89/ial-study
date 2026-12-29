import { describe, expect, it } from "vitest";
import { SECTIONED, topicalLinks } from "@shared/topicalLinks";
import { flattenUnitTopics, getUnit } from "@shared/curriculum";

describe("links to topical questions on other sites", () => {
  it("covers every Biology, Mathematics and Further Mathematics unit with a web address", () => {
    for (const id of ["WBI11", "WBI12", "WBI13", "WBI14", "WBI15", "WBI16", "WMA11", "WMA12", "WMA13", "WMA14", "WST01", "WST02", "WME01", "WME02", "WDM11", "WFM01", "WFM02", "WFM03"]) {
      const links = topicalLinks(id, "1.1");
      expect(links.length, id).toBeGreaterThan(0);
      for (const l of links) expect(l.url).toMatch(/^https:\/\//);
    }
  });

  it("links Business Unit 1 by section, and nothing where no page is known", () => {
    expect(topicalLinks("WBS11", "1.4.2")[0].url).toContain("1-4-managing-people");
    expect(topicalLinks("WBS11", "1.4")[0].url).toContain("1-4-managing-people");
    expect(topicalLinks("WBS12", "2.1.1")).toEqual([]);
    expect(topicalLinks("WHI01", "1A.1.1")).toEqual([]);
    expect(getUnit("WBS11")).toBeTruthy();
  });
});

describe("links by topic for the added subjects", () => {
  const codes = (unitId: string) => flattenUnitTopics(getUnit(unitId)!).map((t) => t.code);
  /** The links as the topic page asks for them. */
  const linksOf = (unitId: string, code: string) => {
    const all = flattenUnitTopics(getUnit(unitId)!);
    const topic = all.find((t) => t.code === code)!;
    return topicalLinks(unitId, code, all.filter((t) => t.parentId === topic.id).map((t) => t.code));
  };
  const labels = (unitId: string, code: string) => linksOf(unitId, code).map((l) => l.label);

  it("names only topics that are in the curriculum", () => {
    for (const [unitId, unit] of Object.entries(SECTIONED)) {
      const known = codes(unitId);
      expect(unit.sections.flatMap((s) => s.codes).filter((c) => !known.includes(c)), unitId).toEqual([]);
    }
  });

  it("gives every Chemistry and Physics topic a link, each address once", () => {
    for (const unitId of Object.keys(SECTIONED).filter((id) => /^W[CP]H/.test(id))) {
      for (const code of codes(unitId)) {
        const urls = linksOf(unitId, code).map((l) => l.url);
        expect(urls.length, `${unitId} ${code}`).toBeGreaterThan(0);
        expect(new Set(urls).size, `${unitId} ${code}`).toBe(urls.length);
        for (const u of urls) expect(u).toMatch(/^https:\/\/www\.(savemyexams|physicsandmathstutor)\.com\/\S+$/);
      }
    }
  });

  it("keeps the subjects apart", () => {
    for (const unitId of Object.keys(SECTIONED)) {
      const subject = { WCH: "chemistry", WPH: "physics", WGE: "geography" }[unitId.slice(0, 3)]!;
      for (const code of codes(unitId)) for (const l of linksOf(unitId, code)) expect(l.url, `${unitId} ${code}`).toContain(`/${subject}`);
    }
  });

  it("picks the page for the topic", () => {
    expect(labels("WCH14", "14.19")).toEqual(["Chemistry Unit 4", "Acid-base equilibria"]);
    expect(labels("WCH12", "8.7")).toEqual(["Chemistry Unit 2", "All topic questions"]);
    expect(labels("WCH12", "8")).toEqual(["Chemistry Unit 2", "Groups 1 and 2", "Group 7"]);
    expect(labels("WPH11", "1.3")).toEqual(["Physics Unit 1", "Motion", "Forces and momentum", "Work, energy and power"]);
    expect(labels("WGE03", "3.6.2")).toEqual(["UK A level: Water insecurity"]);
  });

  it("shows an option of Geography the pages of its own topics", () => {
    expect(labels("WGE03", "B1")).toEqual(["UK A level: Increasing energy demand"]);
    expect(labels("WGE04", "1")).toHaveLength(3);
    expect(labels("WGE04", "4")).toEqual([]);
  });

  it("shows nothing where no page was found", () => {
    for (const [unitId, code] of [["WGE01", "1.3.4"], ["WGE04", "2"], ["WET01", "KR"], ["WGN02", "3"], ["WFR02", "3"]]) expect(linksOf(unitId, code), `${unitId} ${code}`).toEqual([]);
  });
});
