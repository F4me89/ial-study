import type { SubjectConfig } from "./types";

const PRACTICAL =
  "Practical skills paper: reward named variables, realistic methods of control and measurement, correct units and significant figures, accurate graph work, and evaluation tied to the data (uncertainty, anomalies, specific improvements).";

export const biology: SubjectConfig = {
  id: "biology",
  name: "Biology",
  qualification: "Pearson Edexcel International Advanced Level in Biology",
  qualificationCode: "YBI11",
  asCode: "XBI11",
  specification: "International Advanced Level Biology, Issue 2 (February 2021), first teaching September 2018",
  specificationUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/biology-2018.html",
  structure: [
    "Six externally examined units. International AS: Units 1, 2 and 3. International A Level: Units 1 to 6.",
    "Units 1 and 2: 1 hour 30 minutes, 80 marks. Units 4 and 5: 1 hour 45 minutes, 90 marks. Units 3 and 6 are practical skills papers: 1 hour 20 minutes, 50 marks.",
    "All units are available in January, June and October. Calculators are allowed.",
    "18 core practicals are the minimum practical work; Units 3 and 6 assess them.",
  ],
  colour: { dot: "bg-rose-600", text: "text-rose-700 dark:text-rose-300", soft: "bg-rose-50 dark:bg-rose-950/40" },
  shown: true,
  marking: {
    style: "points",
    guidance: `Biology marking: Pearson IAL Biology mark schemes are point-based. Award one mark for each distinct, correct marking point up to the question's total, and accept equivalent wording that shows the same understanding. Do not award a mark for a vague point when the mark scheme needs the precise term (for example "water potential", "complementary", "active site"). Ignore correct material that does not answer the question, but a contradiction cancels the mark it contradicts. Calculations: credit correct working, and check units and significant figures. For extended-writing questions, mark the biology and the logical sequence of the explanation. If no official mark scheme is provided, say that you built marking points from the specification, and give the mark with lower confidence.`,
    units: { "Unit 3": PRACTICAL, "Unit 6": PRACTICAL },
  },
  questionStyle: "Show marks per part, use IAL command words, often set the biology in an unfamiliar context or give data to interpret, and write a mark scheme of separate, numbered marking points.",
};
