import { describe, expect, it } from "vitest";
import { topicalLinks } from "@shared/topicalLinks";
import { getUnit } from "@shared/curriculum";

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
