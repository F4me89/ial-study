import { describe, expect, it } from "vitest";
import { SECTIONED, topicalLinks } from "@shared/topicalLinks";
import { flattenUnitTopics, getUnit } from "@shared/curriculum";

describe("links to topical questions on other sites", () => {
  it("covers every Mathematics and Further Mathematics unit with a web address", () => {
    for (const id of ["WMA11", "WMA12", "WMA13", "WMA14", "WST01", "WST02", "WME01", "WME02", "WDM11", "WFM01", "WFM02", "WFM03"]) {
      const links = topicalLinks(id, "1.1");
      expect(links.length, id).toBeGreaterThan(0);
      for (const l of links) expect(l.url).toMatch(/^https:\/\//);
    }
  });

  it("links every Business topic to its section, and nothing where no page is known", () => {
    expect(topicalLinks("WBS11", "1.4.2")[0].url).toContain("1-4-managing-people");
    expect(topicalLinks("WBS11", "1.4")[0].url).toContain("1-4-managing-people");
    expect(topicalLinks("WBS12", "2.1.1")[0].url).toContain("2-1-raising-finance");
    expect(topicalLinks("WHI01", "1A.1.1")).toEqual([]);
    for (const [i, unitId] of ["WBS11", "WBS12", "WBS13", "WBS14"].entries()) {
      for (const t of flattenUnitTopics(getUnit(unitId)!)) {
        const links = topicalLinks(unitId, t.code);
        expect(links, `${unitId} ${t.code}`).toHaveLength(1);
        expect(links[0].url, `${unitId} ${t.code}`).toContain(`/topic-questions/${i + 1}-`);
        expect(links[0].url, `${unitId} ${t.code}`).toContain(`/${t.code.split(".").slice(0, 2).join("-")}-`);
      }
    }
  });

  it("links each unit of Mathematics to its own list", () => {
    const urls = (id: string) => topicalLinks(id, "1.1").map((l) => l.url).join(" ");
    for (const [id, folder] of Object.entries({ WMA11: "pure-1", WMA12: "pure-2", WMA13: "pure-3", WMA14: "pure-4", WST01: "statistics-1", WST02: "statistics-2", WME01: "mechanics-1", WME02: "mechanics-2", WDM11: "decision-1" })) {
      expect(urls(id), id).toContain(`/${folder}/topic-questions/`);
    }
  });
});

describe("links by topic", () => {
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

  it("gives every Biology, Chemistry and Physics topic a link, each address once", () => {
    for (const unitId of Object.keys(SECTIONED).filter((id) => /^W(BI|CH|PH)/.test(id))) {
      for (const code of codes(unitId)) {
        const urls = linksOf(unitId, code).map((l) => l.url);
        expect(urls.length, `${unitId} ${code}`).toBeGreaterThan(0);
        expect(new Set(urls).size, `${unitId} ${code}`).toBe(urls.length);
        for (const u of urls) expect(u).toMatch(/^https:\/\/www\.(savemyexams|physicsandmathstutor)\.com\/\S+$/);
      }
    }
  });

  it("links to Physics & Maths Tutor only for what the app cannot open itself", () => {
    const pmt = (unitId: string) => topicalLinks(unitId, "1").filter((l) => l.site === "Physics & Maths Tutor").map((l) => l.label);
    for (const id of ["WBI11", "WBI12", "WBI14", "WBI15", "WCH11", "WCH12", "WCH14", "WCH15"]) expect(pmt(id), id).toEqual([]);
    for (const n of [1, 2, 4, 5]) expect(pmt(`WPH1${n}`)).toEqual([`AQA and OCR questions for Unit ${n}`]);
    expect(pmt("WBI13")).toEqual(["Biology Unit 3"]);
    expect(pmt("WBI16")).toEqual(["Biology Unit 6"]);
  });

  it("keeps the subjects apart", () => {
    for (const unitId of Object.keys(SECTIONED)) {
      const subject = { WBI: "biology", WCH: "chemistry", WPH: "physics", WGE: "geography", WHI: "history", WET: "english-literature" }[unitId.slice(0, 3)]!;
      for (const code of codes(unitId)) for (const l of linksOf(unitId, code)) expect(l.url, `${unitId} ${code}`).toContain(`/${subject}`);
    }
  });

  it("picks the page for the topic", () => {
    expect(labels("WCH14", "14.19")).toEqual(["Acid-base equilibria"]);
    expect(labels("WCH12", "8.7")).toEqual(["Redox chemistry and acid-base titrations"]);
    expect(labels("WCH12", "8")).toEqual(["Redox chemistry and acid-base titrations", "Groups 1 and 2", "Group 7"]);
    expect(labels("WCH12", "10.23")).toEqual(["All topic questions"]);
    expect(labels("WPH11", "1.3")).toEqual(["AQA and OCR questions for Unit 1", "Motion", "Forces and momentum", "Moments", "Work, energy and power"]);
    expect(labels("WPH12", "2.4.77")).toEqual(["AQA and OCR questions for Unit 2", "E.m.f. and modelling resistance"]);
    expect(labels("WBI14", "5.9")).toEqual(["Ecosystems"]);
    expect(labels("WGE03", "3.6.2")).toEqual(["UK A level: Water insecurity"]);
  });

  it("gives a set text its own page and no other text's", () => {
    expect(labels("WET04", "HA")).toEqual(["UK A level, OCR: Hamlet"]);
    expect(labels("WET04", "HA.2")).toEqual(["UK A level, OCR: Hamlet"]);
    expect(labels("WET04", "MM")).toEqual([]);
    expect(labels("WET04", "S")).toEqual([]);
  });

  it("shows an option of History the pages of its topics at both levels", () => {
    expect(labels("WHI02", "1C")).toHaveLength(5);
    expect(labels("WHI02", "1C.2.1")).toEqual(["UK A level: Industrial and agricultural change in the USSR"]);
    expect(labels("WHI02", "1B")).toHaveLength(4);
    expect(labels("WHI02", "1B.1.1")).toEqual([]);
    expect(labels("WHI03", "1B")).toHaveLength(3);
    expect(labels("WHI03", "1B.5")).toEqual([]);
    expect(labels("WHI02", "1D")).toEqual([]);
  });

  it("shows an option of Geography the pages of its own topics", () => {
    expect(labels("WGE03", "B1")).toEqual(["UK A level: Increasing energy demand"]);
    expect(labels("WGE04", "1")).toHaveLength(3);
    expect(labels("WGE04", "4")).toEqual(["UK A level: Human development"]);
    expect(labels("WGE04", "4.6.3")).toEqual([]);
  });

  it("shows nothing where no page was found", () => {
    for (const [unitId, code] of [["WGE01", "1.4.4"], ["WGE04", "2"], ["WET01", "KR"], ["WGN02", "3"], ["WFR02", "3"]]) expect(linksOf(unitId, code), `${unitId} ${code}`).toEqual([]);
  });
});
