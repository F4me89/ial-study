import type { SubjectConfig } from "./types";

const PRACTICAL =
  "Practical skills paper: reward correct apparatus and techniques, observations stated exactly (colour before and after, precipitate, effervescence), correct units and significant figures, accurate graphs, percentage uncertainty calculations, and improvements that fit the experiment.";

export const chemistry: SubjectConfig = {
  id: "chemistry",
  name: "Chemistry",
  qualification: "Pearson Edexcel International Advanced Level in Chemistry",
  qualificationCode: "YCH11",
  asCode: "XCH11",
  specification: "International Advanced Level Chemistry, Issue 1 (September 2017), first teaching September 2018",
  specificationUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/chemistry-2018.html",
  structure: [
    "Six externally examined units. International AS: Units 1, 2 and 3. International A Level: Units 1 to 6.",
    "Units 1 and 2: 1 hour 30 minutes, 80 marks. Units 4 and 5: 1 hour 45 minutes, 90 marks. Units 3 and 6 are practical skills papers: 1 hour 20 minutes, 50 marks.",
    "All units are available in January, June and October. Calculators are allowed.",
    "16 core practicals are the minimum practical work; Units 3 and 6 assess them.",
  ],
  colour: { dot: "bg-cyan-600", text: "text-cyan-700 dark:text-cyan-300", soft: "bg-cyan-50 dark:bg-cyan-950/40" },
  shown: false,
  marking: {
    style: "points",
    guidance: `Chemistry marking: Pearson IAL Chemistry mark schemes are points-based. Award one mark for each separate marking point, and accept equivalent wording. Follow the scheme's "allow", "ignore" and "do not award" notes when it is provided. Calculations: marks are usually for steps, a correct answer with some working scores full marks, and errors carried forward (transferred error, TE) are credited. Check units, sign and significant figures only where the scheme asks for them. Equations must balance; state symbols count only when the question asks for them. In mechanisms, curly arrows must start from a bond or a lone pair and end where the new bond or lone pair forms. Questions marked with an asterisk (*) are worth 6 marks: up to 4 for indicative points and up to 2 for structure and lines of reasoning. If no official mark scheme is provided, say that you built marking points from the specification, and give the mark with lower confidence.`,
    units: { "Unit 3": PRACTICAL, "Unit 6": PRACTICAL },
  },
  questionStyle:
    "Show marks per part and use IAL command words. Mix short-answer, calculation, equation, mechanism and extended questions, use realistic data and contexts, and write a mark scheme of separate, numbered marking points.",
  lessonStyle: "Write balanced equations with state symbols where they matter, state reagents and conditions, and describe mechanisms arrow by arrow.",
};
