import type { SubjectConfig } from "./types";

export const mathematics: SubjectConfig = {
  id: "mathematics",
  name: "Mathematics",
  qualification: "Pearson Edexcel International Advanced Level in Mathematics",
  qualificationCode: "YMA01",
  asCode: "XMA01",
  specification: "International Advanced Level Mathematics, Further Mathematics and Pure Mathematics (first teaching September 2018)",
  specificationUrl:
    "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/mathematics-2018.html",
  structure: [
    "Six units: P1, P2, P3, P4 and two applied units.",
    "Permitted applied pairs: M1 and S1, M1 and D1, M1 and M2, S1 and D1, S1 and S2.",
    "Configured applied pair: S1 and M1.",
    "International AS (XMA01): P1, P2 and one applied unit.",
  ],
  colour: { dot: "bg-blue-600", text: "text-blue-700 dark:text-blue-300", soft: "bg-blue-50 dark:bg-blue-950/40" },
  shown: true,
  marking: {
    style: "points",
    guidance: `Mathematics marking (Edexcel conventions): M marks are for a correct method applied to the right values; A marks are for accurate answers and depend on the preceding M mark; B marks are independent of method. Follow-through (ft) marks may be awarded when a later step correctly uses an earlier wrong value, if the mark scheme allows it. Accept any correct alternative method and equivalent forms unless the question demands a specific method or form ("show that", "hence", "use algebra", exact form, a given number of significant figures). Answers without required working can lose all marks where the question says "show your working" or "use algebra".`,
    units: {
      S1: "S1 specifics: credit correct use of statistical notation and tables; for Normal distribution questions expect standardisation shown; interpretation in context earns marks.",
      M1: "M1 specifics: expect force diagrams or clearly resolved equations with a stated direction, correct use of g = 9.8, answers to 2 or 3 significant figures after using g, and vector or direction information where asked.",
    },
  },
  questionStyle: "Show marks per part. Write an Edexcel-style mark scheme with M, A and B marks.",
  formulaCards: true,
  checkUnits(taken) {
    const pure = taken.filter((u) => u.kind === "pure").length;
    const applied = taken.filter((u) => u.kind !== "pure").map((u) => u.shortCode).sort().join("+");
    const out: string[] = [];
    if (taken.length && pure !== 4) out.push(`the IAL needs P1, P2, P3 and P4 (${pure} selected).`);
    if (taken.length && !["M1+S1", "D1+M1", "M1+M2", "D1+S1", "S1+S2"].includes(applied)) out.push(`applied units ${applied || "none"} are not one of the permitted pairs (M1+S1, M1+D1, M1+M2, S1+D1, S1+S2).`);
    return out;
  },
};
