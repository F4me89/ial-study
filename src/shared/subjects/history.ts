import type { SubjectConfig } from "./types";

/** Option pairs the specification does not allow together. */
const FORBIDDEN_COMBINATIONS = [
  [{ unitId: "WHI01", option: "1B" }, { unitId: "WHI02", option: "1C" }],
  [{ unitId: "WHI01", option: "1C" }, { unitId: "WHI03", option: "1C" }],
  [{ unitId: "WHI03", option: "1B" }, { unitId: "WHI04", option: "1A" }],
] as const;

export const history: SubjectConfig = {
  id: "history",
  name: "History",
  qualification: "Pearson Edexcel International Advanced Level in History",
  qualificationCode: "YHI01",
  asCode: "XHI01",
  specification: "International Advanced Level History (first teaching September 2015)",
  specificationUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/history-2015.html",
  structure: [
    "Four externally assessed units. International AS (XHI01): Units 1 and 2. International A Level (YHI01): Units 1 to 4.",
    "Each unit offers four options (1A to 1D). One option is studied per unit; choose yours on the Subjects page.",
    "Forbidden combinations: Unit 1 option 1B with Unit 2 option 1C; Unit 1 option 1C with Unit 3 option 1C; Unit 3 option 1B with Unit 4 option 1A.",
    "All four units are sat in January and June.",
    "Assessment objectives: AO1 knowledge, analysis and judgement; AO2 analysis and evaluation of source material; AO3 analysis and evaluation of historical interpretations.",
  ],
  colour: { dot: "bg-amber-600", text: "text-amber-700 dark:text-amber-300", soft: "bg-amber-50 dark:bg-amber-950/40" },
  shown: true,
  marking: {
    style: "levels",
    guidance: `History marking: use levels-based marking. Decide the level from the quality of the whole answer against the level descriptors for the relevant assessment objectives (AO1 analysis and explanation leading to a substantiated judgement; AO2 analysis and evaluation of source material in its historical context; AO3 analysis and evaluation of historians' interpretations, where the question asks for it). Then place the mark within the level. Reward accurate, relevant knowledge used to support argument, not narrative. If no official mark scheme is provided, say that you used general levels-based criteria, and give the level and mark with lower confidence.`,
  },
  questionStyle: "Use the command words, source or extract formats and mark tariffs of the unit. Write a mark scheme with indicative content and levels.",
  lessonStyle: "Cover the main developments, causes and consequences, debates, and the concepts the unit assesses (for example change and continuity, significance, source evaluation or interpretations). Use accurate dates, names and figures; if you are unsure of a detail, leave it out.",
  essayMarks: 20,
  checkUnits(taken) {
    const chosen = new Map(taken.map((u) => [u.id, u]));
    return FORBIDDEN_COMBINATIONS.flatMap(([a, b]) => {
      const ua = chosen.get(a.unitId);
      const ub = chosen.get(b.unitId);
      if (ua?.selectedOption !== a.option || ub?.selectedOption !== b.option) return [];
      return [`${ua.shortCode} option ${a.option} and ${ub.shortCode} option ${b.option} cannot be taken together. The specification forbids this combination.`];
    });
  },
};
