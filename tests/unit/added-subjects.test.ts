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
  "english-literature": {
    units: [
      ["WET01", 120, 50],
      ["WET02", 120, 50],
      ["WET03", 120, 50],
      ["WET04", 120, 50],
    ],
    papers: 67,
    locked: 8,
    questions: 921,
  },
  // Without the listening section: 45 of the 150 minutes and 20 of the 90 marks.
  german: {
    units: [
      ["WGN02", 105, 70],
      ["WGN04", 105, 70],
    ],
    papers: 30,
    locked: 4,
    questions: 472,
  },
  french: {
    units: [
      ["WFR02", 105, 70],
      ["WFR04", 105, 70],
    ],
    papers: 30,
    locked: 4,
    questions: 472,
  },
  geography: {
    units: [
      ["WGE01", 105, 90],
      ["WGE02", 90, 60],
      ["WGE03", 120, 90],
      ["WGE04", 90, 60],
    ],
    papers: 62,
    locked: 8,
    questions: 341,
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
    const all = subject.units.flatMap((u) => flattenUnitTopics(u));
    const parents = new Set(all.map((t) => t.parentId));
    // Essay skills belong to every essay, so no question is filed under them.
    const leaves = all.filter((t) => !parents.has(t.id) && !/:S\./.test(t.id));
    expect(leaves.filter((t) => used.has(t.id)).length / leaves.length).toBeGreaterThan(0.85);
  });
});

it.each(["chemistry", "physics"])("%s papers add up to the marks on the front page", (id) => {
  const units = new Map(getSubject(id)!.units.map((u) => [u.id, u.assessment.marks]));
  for (const s of CATALOGUE.sittings.filter((s) => units.has(s.unit))) expect(s.questions.reduce((a, q) => a + q.marks, 0), s.qp.file).toBe(units.get(s.unit));
});

it("has the prescribed texts of English Literature, with the numbers to choose", () => {
  const units = getSubject("english-literature")!.units;
  expect(units.map((u) => u.optionGroups!.map((g) => [g.label, g.pick, u.options!.filter((o) => o.group === g.code).length]))).toEqual([
    [["Prose text", 1, 5]],
    [
      ["Pre-1900 play", 1, 5],
      ["Post-1900 play", 1, 5],
    ],
    [["Prose text", 2, 12]],
    [
      ["Play by Shakespeare", 1, 4],
      ["Poetry movement", 1, 3],
    ],
  ]);
  // A choice is stored in one short field.
  for (const u of units) expect(u.options!.map((o) => o.code).sort((a, b) => b.length - a.length).slice(0, 2).join().length).toBeLessThan(40);
  const themes = [...new Set(units[2].options!.map((o) => o.heading))];
  expect(themes).toEqual(["Growing Up", "Colonisation and After", "Science and Society", "Women and Society"]);
});

it("files each English Literature question under its section, its text or its poem", () => {
  const of = (unit: string) => CATALOGUE.sittings.filter((s) => s.unit === unit).flatMap((s) => s.questions.map((q) => ({ where: `${s.qp.file} Q${q.n}`, n: Number(q.n), topics: [q.topic!, ...(q.extra ?? [])].map((t) => t.split(":")[1]), q })));
  const text = (code: string) => code.split(".")[0];
  for (const x of of("WET01")) expect(x.topics.every((c) => (x.n <= 2 ? c.startsWith("A.") : /^(BR|KR|LP|PH|WT)\./.test(c))) && new Set(x.topics.map(text)).size === 1, x.where).toBe(true);
  for (const x of of("WET02")) expect(x.topics.every((c) => (x.n <= 10 ? /^(DF|OT|RV|SC|TN)\./ : /^(RS|SN|DS|TG|WG)\./).test(c)) && new Set(x.topics.map(text)).size === 1, x.where).toBe(true);
  for (const x of of("WET04")) expect(x.topics.every((c) => (x.n <= 8 ? /^(HA|KL|MM|TS)\./ : /^(MP|RO|VI)\./).test(c)) && new Set(x.topics.map(text)).size === 1, x.where).toBe(true);
  for (const x of of("WET03")) {
    if (x.n === 1) expect(x.topics, x.where).toEqual(["A.1", "A.2", "A.3"]);
    // An essay on two novels of a theme is filed under comparing, and under the three texts of the theme.
    else expect(x.topics.map(text).sort(), x.where).toEqual([["CP", "GE", "MK", "S"], ["HD", "LL", "PI", "S"], ["FR", "HT", "NL", "S"], ["BE", "MD", "S", "WH"]][Math.floor(x.n / 2) - 1]);
  }
  // The poem of each poetry question is in the source booklet, except in the one paper published without it.
  const missing = [...of("WET03").filter((x) => x.n === 1), ...of("WET04").filter((x) => x.n >= 9)].filter((x) => !x.q.as).map((x) => x.where);
  expect(missing).toEqual([9, 10, 11, 12, 13, 14].map((n) => `WET04_01_que_20190626.pdf Q${n}`));
});

describe.each([
  ["german", "WGN"],
  ["french", "WFR"],
])("%s", (id, codes) => {
  const [reading, research] = getSubject(id)!.units;
  const papers = (unit: string) => CATALOGUE.sittings.filter((s) => s.unit === unit);

  it("leaves out speaking and listening", () => {
    expect([reading.id, research.id]).toEqual([`${codes}02`, `${codes}04`]);
    for (const u of [reading, research]) expect(u.assessment.leftOut).toBe("Section A (Listening)");
    // Questions 1 to 4 are the listening section.
    for (const s of [...papers(reading.id), ...papers(research.id)]) expect(Math.min(...s.questions.map((q) => parseInt(q.n))), s.qp.file).toBe(5);
  });

  it("has the questions and marks of every paper", () => {
    for (const s of papers(reading.id)) expect(s.questions.map((q) => [q.n, q.marks]), s.qp.file).toEqual([["5", 5], ["6", 5], ["7", 10], ["8", 10], ["9", 40]]);
    const essays = Array.from({ length: 12 }, (_, i) => [`${i + 9}(a)`, `${i + 9}(b)`]).flat();
    for (const s of papers(research.id)) expect(s.questions.map((q) => [q.n, q.marks]), s.qp.file).toEqual([["5", 5], ["6", 5], ["7", 10], ["8", 10], ...essays.map((n) => [n, 40])]);
  });

  it("files each essay under its topic, text or film, and shows the reading texts for question 8", () => {
    const order = research.options!.map((o) => o.code);
    expect(order).toHaveLength(12);
    expect(research.optionGroups).toEqual([{ code: "choice", label: "Topic, text or film", pick: 1 }]);
    for (const s of papers(research.id)) {
      const pages = (from: string, to: string) => [s.questions.find((q) => q.n === from)!.ps, s.questions.find((q) => q.n === to)!.pe];
      for (const q of s.questions) {
        const where = `${s.qp.file} Q${q.n}`;
        const codesOf = [q.topic!, ...(q.extra ?? [])].map((t) => t.split(":")[1]);
        const essay = parseInt(q.n) >= 9;
        const own = codesOf.filter((c) => c !== "W").map((c) => c.split(".")[0]);
        if (essay) expect(new Set(own), where).toEqual(new Set([order[parseInt(q.n) - 9]]));
        else expect(codesOf[0], where).toMatch(q.n === "8" ? /^G\.8$/ : /^[1-7]\./);
        expect([q.as, q.ae], where).toEqual(q.n === "8" ? pages("5", "7") : [undefined, undefined]);
      }
    }
  });
});

describe("geography", () => {
  const units = getSubject("geography")!.units;
  const questions = (unit: string) => CATALOGUE.sittings.filter((s) => s.unit === unit).flatMap((s) => s.questions.map((q) => ({ where: `${s.qp.file} Q${q.n}`, sitting: s, codes: [q.topic!, ...(q.extra ?? [])].map((t) => t.split(":")[1]), q })));

  it("lets you pick a topic for each half of Unit 3 and one option of Unit 4", () => {
    expect(units.map((u) => (u.optionGroups ?? []).map((g) => [g.label, g.pick, u.options!.filter((o) => o.group === g.code).map((o) => o.title)]))).toEqual([
      [],
      [],
      [
        ["Section B topic", 1, ["Energy Security", "Water Conflicts"]],
        ["Section C topic", 1, ["Superpower Geographies", "Bridging the Development Gap"]],
      ],
      [["Option", 1, ["Tectonic Activity and Hazards", "Feeding the World's People", "Cultural Diversity: People and Landscapes", "Human Health and Disease"]]],
    ]);
  });

  it("lists the topics everyone studies before the options", () => {
    expect(flattenUnitTopics(units[2]).filter((t) => !t.parentId).map((t) => t.code)).toEqual(["3.3", "3.4", "B1", "B2", "C1", "C2"]);
  });

  it("has the questions and marks of every paper", () => {
    const marks = { WGE01: [15, 15, 15, 15, 30, 30], WGE02: [12, 12, 24, 12, 12], WGE03: [], WGE04: [60, 60, 60, 60] };
    for (const [unit, expected] of Object.entries(marks)) {
      for (const s of CATALOGUE.sittings.filter((s) => s.unit === unit)) {
        // In Unit 3 the marks move between questions 1 and 2 from paper to paper.
        if (unit === "WGE03") expect([s.questions.slice(0, 3).reduce((a, q) => a + q.marks, 0), ...s.questions.slice(3).map((q) => q.marks)], s.qp.file).toEqual([50, 20, 20, 20, 20]);
        else expect(s.questions.map((q) => q.marks), s.qp.file).toEqual(expected);
        for (const q of s.questions) if (q.parts?.length) expect(q.parts.reduce((a, [, m]) => a + m, 0), `${s.qp.file} Q${q.n}`).toBe(q.marks);
      }
    }
  });

  it("files each question under the topic or option its number stands for", () => {
    const own: Record<string, RegExp[]> = {
      WGE01: [/^1\.3\./, /^1\.3\./, /^1\.4\./, /^1\.4\./, /^1\.3\./, /^1\.4\./],
      WGE02: [/^2\.3\./, /^2\.4\./, /^FW\./, /^(FW|2\.3)\./, /^(FW|2\.4)\./],
      WGE03: [/^3\.3\./, /^3\.4\./, /^3\.[34]\./, /^3\.5\./, /^3\.6\./, /^3\.7\./, /^3\.8\./],
      WGE04: [/^4\.3\./, /^4\.4\./, /^4\.5\./, /^4\.6\./],
    };
    for (const [unit, patterns] of Object.entries(own)) for (const x of questions(unit)) expect(x.codes.every((c) => patterns[Number(x.q.n) - 1].test(c)), `${x.where} ${x.codes}`).toBe(true);
    // The unseen fieldwork questions of Unit 2 start with a fieldwork topic and also belong to coasts or cities.
    for (const x of questions("WGE02").filter((x) => Number(x.q.n) >= 4)) expect([x.codes[0].slice(0, 2), x.codes.some((c) => c.startsWith("2."))], x.where).toEqual(["FW", true]);
  });

  it("shows the page of the resource booklet with each question that has a figure there", () => {
    for (const unit of ["WGE01", "WGE02", "WGE03", "WGE04"]) {
      for (const s of CATALOGUE.sittings.filter((s) => s.unit === unit)) {
        const last = Math.max(...s.questions.map((q) => q.pe));
        const withFigure = s.questions.filter((q) => q.as).map((q) => q.n).join("");
        for (const q of s.questions) if (q.as) expect(q.as > last && q.ae! >= q.as && q.ae! <= q.as + 2, `${s.qp.file} Q${q.n}`).toBe(true);
        const expected = { WGE01: /^123456$/, WGE02: /^12(45)?$/, WGE03: /^12(45|67)$/, WGE04: /^$/ }[unit]!;
        expect(withFigure, s.qp.file).toMatch(expected);
      }
    }
  });

  it("has mark scheme pages for every question, and report pages where Pearson published a report", () => {
    for (const x of ["WGE01", "WGE02", "WGE03", "WGE04"].flatMap(questions)) {
      expect(x.q.ms![1] >= x.q.ms![0], x.where).toBe(true);
      expect(Boolean(x.q.er), x.where).toBe(Boolean(x.sitting.er));
    }
    expect(CATALOGUE.sittings.filter((s) => s.unit.startsWith("WGE") && !s.er).map((s) => `${s.unit} ${s.series} ${s.year}`).sort()).toEqual(["WGE01", "WGE02", "WGE03", "WGE04"].map((u) => `${u} June 2021`));
  });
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
