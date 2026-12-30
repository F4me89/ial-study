import type { SubjectConfig } from "./types";

const PRACTICAL =
  "Practical skills paper: reward named apparatus and correct measuring techniques, controlled variables, realistic safety points, tables and graphs with units and sensible scales, gradients from large triangles, uncertainties worked out from half the resolution or half the range, and conclusions that use the data. The scheme states the significant figures it needs.";

export const physics: SubjectConfig = {
  id: "physics",
  name: "Physics",
  qualification: "Pearson Edexcel International Advanced Level in Physics",
  qualificationCode: "YPH11",
  asCode: "XPH11",
  specification: "International Advanced Level Physics, Issue 3, first teaching September 2018, with the prefixes addendum (October 2025)",
  specificationUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/physics-2018.html",
  structure: [
    "Six externally examined units. International AS: Units 1, 2 and 3. International A Level: Units 1 to 6.",
    "Units 1 and 2: 1 hour 30 minutes, 80 marks. Units 4 and 5: 1 hour 45 minutes, 90 marks. Units 3 and 6 are practical skills papers: 1 hour 20 minutes, 50 marks.",
    "All units are available in January, June and October. Calculators are allowed, and the formulae are supplied in each paper.",
    "16 core practicals are the minimum practical work. At least 40% of the marks are for mathematics at Level 2 or above.",
  ],
  colour: { dot: "bg-orange-600", text: "text-orange-700 dark:text-orange-300", soft: "bg-orange-50 dark:bg-orange-950/40" },
  shown: false,
  marking: {
    style: "points",
    guidance: `Physics marking: Pearson IAL Physics mark schemes are points-based. Award one mark for each separate marking point, and accept equivalent wording unless the scheme underlines a word. "Use of" an equation earns its mark when physically correct values are substituted, even with a power-of-ten error. A missing or wrong unit normally loses the final calculation mark, except in "show that" questions. In "show that" questions the answer needs one more significant figure than the value given. Too many significant figures lose nothing in the theory papers. Using g = 10 loses one mark, once; 9.8 and 9.81 are both accepted. Credit errors carried forward where the scheme does. Questions marked with an asterisk (*) are worth 6 marks: up to 4 for indicative points and up to 2 for linked, logical reasoning. If no official mark scheme is provided, say that you built marking points from the specification, and give the mark with lower confidence.`,
    units: { "Unit 3": PRACTICAL, "Unit 6": PRACTICAL },
  },
  questionStyle:
    "Show marks per part and use IAL command words. Mix short-answer, calculation, 'show that', graph and extended questions, use realistic data and contexts, and write a mark scheme of separate, numbered marking points with a worked example for calculations.",
  lessonStyle: "Name the principle before the equation, define every symbol with its unit, and show one full worked calculation with units at each step.",
};
