import { describe, expect, it } from "vitest";
import { sql, eq } from "drizzle-orm";
import { ALL_UNITS, SUBJECTS, assertCurriculumIntegrity, flattenUnitTopics, getSubject, getUnit } from "@shared/curriculum";
import { openDb } from "../../src/server/db/client";
import { questions, topics, units } from "../../src/server/db/schema";
import { seedCurriculum } from "../../src/server/db/seed";

const MIGRATIONS = new URL("../../drizzle", import.meta.url).pathname;

describe("curriculum data", () => {
  it("passes integrity checks", () => {
    expect(() => assertCurriculumIntegrity()).not.toThrow();
  });

  it("has exactly the configured Mathematics units", () => {
    const maths = getSubject("mathematics")!;
    expect(maths.units.map((u) => u.shortCode)).toEqual(["P1", "P2", "P3", "P4", "S1", "M1"]);
    expect(maths.units.map((u) => u.id)).toEqual(["WMA11", "WMA12", "WMA13", "WMA14", "WST01", "WME01"]);
  });

  it("has exactly the configured Further Mathematics units, including D1", () => {
    const fm = getSubject("further-mathematics")!;
    expect(fm.units.map((u) => u.shortCode)).toEqual(["FP1", "FP2", "FP3", "S2", "M2", "D1"]);
    expect(getUnit("WDM11")?.subjectId).toBe("further-mathematics");
    expect(getUnit("WDM11")?.defaultStatus).toBe("included");
  });

  it("keeps applied units in the right subject", () => {
    expect(getUnit("WST01")?.subjectId).toBe("mathematics");
    expect(getUnit("WME01")?.subjectId).toBe("mathematics");
    expect(getUnit("WST02")?.subjectId).toBe("further-mathematics");
    expect(getUnit("WME02")?.subjectId).toBe("further-mathematics");
  });

  it("gives every maths unit topics with spec points", () => {
    for (const u of ALL_UNITS.filter((u) => u.subjectId === "mathematics" || u.subjectId === "further-mathematics")) {
      const flat = flattenUnitTopics(u);
      const subs = flat.filter((t) => t.kind === "subtopic");
      expect(subs.length, u.id).toBeGreaterThan(0);
      subs.forEach((s) => expect(s.points.length, s.id).toBeGreaterThan(0));
    }
  });

  it("marks every maths unit as checked against the April 2019 specification, with nothing left to confirm", () => {
    for (const u of ALL_UNITS.filter((u) => u.subjectId === "mathematics" || u.subjectId === "further-mathematics")) {
      expect(u.verification, u.id).toBe("spec-verified");
      expect(u.verificationNote, u.id).toMatch(/Issue 3 \(April 2019\)/);
      for (const t of flattenUnitTopics(u)) {
        expect(t.toConfirm, t.id).toBeFalsy();
        // Subtopic codes sit under their topic: 3.2 belongs to topic 3.
        if (t.kind === "subtopic") expect(t.code.split(".")[0], t.id).toBe(t.parentId!.split(":")[1]);
      }
    }
  });

  it("follows the specification's D1 content and leaves out what it excludes", () => {
    const d1 = getUnit("WDM11")!;
    const text = JSON.stringify(d1.topics);
    expect(d1.topics.map((t) => t.title)).toEqual(["Algorithms", "Algorithms on graphs", "Algorithms on graphs II", "Critical path analysis", "Linear programming"]);
    expect(text).toMatch(/Travelling salesman/);
    expect(text).toMatch(/Floyd's algorithm is not required/);
    expect(text).not.toMatch(/simplex/i);
    expect(text).toMatch(/order \(efficiency\) of an algorithm is not required/);
  });

  it("uses the specification's exam series, weightings and Further Pure defaults", () => {
    for (const id of ["WST02", "WME02"]) expect(getUnit(id)!.assessment.series, id).toEqual(["January", "June", "October"]);
    for (const id of ["WFM01", "WFM02", "WFM03", "WDM11"]) expect(getUnit(id)!.assessment.series, id).toEqual(["January", "June"]);
    for (const id of ["WFM02", "WFM03", "WST02", "WME02"]) expect(getUnit(id)!.assessment.weighting, id).toBe("33⅓% of IAS, 16⅔% of IAL");
    for (const id of ["WMA13", "WMA14"]) expect(getUnit(id)!.assessment.weighting, id).toBe("16⅔% of IAL");
    expect(getUnit("WFM01")!.defaultStatus).toBe("included");
    expect(getUnit("WFM02")!.defaultStatus).toBe("optional");
    expect(getUnit("WFM03")!.defaultStatus).toBe("optional");
  });

  it("fills every History option from the specification", () => {
    const expected: Record<string, number> = { WHI01: 4, WHI02: 4, WHI03: 5, WHI04: 4 };
    for (const u of getSubject("history")!.units) {
      expect(u.verification, u.id).toBe("spec-verified");
      expect(u.assessment.series, u.id).toEqual(["January", "June"]);
      for (const o of u.options!) {
        expect(o.verification, `${u.id} ${o.code}`).toBe("spec-verified");
        expect(o.topics.length, `${u.id} ${o.code}`).toBe(expected[u.id]);
        for (const t of o.topics) {
          expect(t.code.startsWith(`${o.code}.`), t.code).toBe(true);
          expect(t.subtopics.length, `${u.id} ${t.code}`).toBeGreaterThanOrEqual(3);
          for (const st of t.subtopics) expect(st.points.length, `${u.id} ${st.code}`).toBeGreaterThan(0);
        }
        // Thematic studies carry five themes that run across the key topics.
        expect(o.themes?.length ?? 0, `${u.id} ${o.code}`).toBe(u.id === "WHI03" ? 5 : 0);
      }
    }
    expect(getUnit("WHI01")!.options!.find((o) => o.code === "1A")!.topics[0].title).toBe("The origins and onset of revolution, 1774–89");
    expect(getUnit("WHI04")!.options!.every((o) => /^Historical interpretations:/.test(o.topics[0].title))).toBe(true);
  });

  it("follows the Business specification's unit content", () => {
    const titles = (id: string) => getUnit(id)!.topics.map((t) => t.title);
    expect(titles("WBS11")).toEqual(["Meeting customer needs", "The market", "Marketing mix and strategy", "Managing people", "Entrepreneurs and leaders"]);
    expect(titles("WBS12")).toEqual(["Planning a business and raising finance", "Financial planning", "Managing finance", "Resource management", "External influences"]);
    expect(titles("WBS13")).toEqual(["Business objectives and strategy", "Business growth", "Decision-making techniques", "Influences on business decisions", "Assessing competitiveness", "Managing change"]);
    expect(titles("WBS14")).toEqual(["Globalisation", "Global markets and business expansion", "Global marketing", "Global industries and companies (multinational corporations)"]);
    for (const u of getSubject("business")!.units) {
      expect(u.verification, u.id).toBe("spec-verified");
      expect(u.assessment.marks, u.id).toBe(80);
      expect(u.assessment.series, u.id).toEqual(["January", "June", "October"]);
      for (const t of flattenUnitTopics(u).filter((x) => x.kind === "subtopic")) expect(t.points.length, t.id).toBeGreaterThan(0);
    }
    const ratios = getUnit("WBS13")!.topics.find((t) => t.code === "3.5")!.subtopics.find((s) => s.code === "3.5.2")!;
    expect(ratios.formulas!.join(" ")).toMatch(/ROCE/);
  });

  it("gives every History unit four options", () => {
    for (const u of getSubject("history")!.units) {
      expect(u.options?.map((o) => o.code)).toEqual(["1A", "1B", "1C", "1D"]);
    }
  });

  it("lists the subjects in order", () => {
    expect(SUBJECTS.map((s) => s.id)).toEqual(["mathematics", "further-mathematics", "history", "business", "biology", "chemistry", "physics", "english-literature", "german", "french", "geography"]);
  });

  it("has every Biology specification point and all 18 core practicals", () => {
    const bio = SUBJECTS.find((s) => s.id === "biology")!;
    expect(bio.units.map((u) => `${u.id} ${u.assessment.durationMinutes} ${u.assessment.marks}`)).toEqual([
      "WBI11 90 80",
      "WBI12 90 80",
      "WBI13 80 50",
      "WBI14 105 90",
      "WBI15 105 90",
      "WBI16 80 50",
    ]);
    // Number of specification points in each topic of Issue 2 (February 2021).
    const expected: Record<string, number> = { "1": 20, "2": 18, "3": 21, "4": 21, "5": 26, "6": 20, "7": 22, "8": 22 };
    const theory = bio.units.filter((u) => u.kind === "biology").flatMap((u) => u.topics);
    expect(Object.fromEntries(theory.map((t) => [t.code, t.subtopics.length]))).toEqual(expected);
    for (const t of theory) t.subtopics.forEach((s, i) => expect(s.code).toBe(`${t.code}.${i + 1}`));
    const practicals = theory.flatMap((t) => t.subtopics).filter((s) => s.title.startsWith("Core practical"));
    expect(practicals.map((s) => Number(/Core practical (\d+)/.exec(s.title)![1]))).toEqual(Array.from({ length: 18 }, (_, i) => i + 1));
    expect(bio.units.find((u) => u.id === "WBI16")!.topics[1].subtopics).toHaveLength(18);
  });
});

describe("database seeding", () => {
  it("seeds units and topics and is idempotent", () => {
    const db = openDb({ dbPath: ":memory:", migrationsDir: MIGRATIONS });
    const countUnits = () => db.select({ n: sql<number>`count(*)` }).from(units).get()!.n;
    const countTopics = () => db.select({ n: sql<number>`count(*)` }).from(topics).get()!.n;
    const u1 = countUnits();
    const t1 = countTopics();
    expect(u1).toBe(ALL_UNITS.length);
    seedCurriculum(db);
    expect(countUnits()).toBe(u1);
    expect(countTopics()).toBe(t1);
  });

  it("keeps user choices when reseeding", () => {
    const db = openDb({ dbPath: ":memory:", migrationsDir: MIGRATIONS });
    db.update(units).set({ status: "excluded", selectedOption: "1C" }).where(eq(units.id, "WFM03")).run();
    seedCurriculum(db);
    const row = db.select().from(units).where(eq(units.id, "WFM03")).get()!;
    expect(row.status).toBe("excluded");
    expect(row.selectedOption).toBe("1C");
  });

  it("rejects a question whose topic belongs to another unit", () => {
    const db = openDb({ dbPath: ":memory:", migrationsDir: MIGRATIONS });
    // S1 topic on an S2 question must fail the composite foreign key.
    expect(() =>
      db.insert(questions).values({ id: "q1", unitId: "WST02", topicId: "WST01:3.2", source: "user", marks: 5, title: "x" }).run(),
    ).toThrow(/FOREIGN KEY/);
    // Same topic on the right unit is accepted.
    expect(() =>
      db.insert(questions).values({ id: "q2", unitId: "WST01", topicId: "WST01:3.2", source: "user", marks: 5, title: "x" }).run(),
    ).not.toThrow();
  });
});
