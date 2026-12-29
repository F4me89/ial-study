import type { SubjectConfig } from "./types";

export const business: SubjectConfig = {
  id: "business",
  name: "Business",
  qualification: "Pearson Edexcel International Advanced Level in Business",
  qualificationCode: "YBS11",
  asCode: "XBS11",
  specification: "International Advanced Level Business (first teaching September 2018)",
  specificationUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/business-2018.html",
  structure: [
    "Four externally examined units. International AS: Units 1 and 2. International A Level: Units 1 to 4.",
    "Each unit is a 2-hour, 80-mark paper based on sources, sat in January, June and October.",
    "Assessment objectives: AO1 knowledge, AO2 application, AO3 analysis, AO4 evaluation.",
  ],
  colour: { dot: "bg-emerald-600", text: "text-emerald-700 dark:text-emerald-300", soft: "bg-emerald-50 dark:bg-emerald-950/40" },
  shown: true,
  marking: {
    style: "levels",
    guidance: `Business marking: identify the command word and the skills it targets: knowledge (AO1), application to the business context (AO2), analysis with developed chains of reasoning (AO3) and evaluation with a supported judgement (AO4). Notes from Pearson IAL Business guidance found while building this app (an official mark scheme, when provided, takes priority): a 6-mark "explain" question rewards two distinct, developed reasons; "analyse" questions reward developed reasoning on two factors; an 8-mark "discuss" question does not require a conclusion; higher-tariff "assess" and "evaluate" questions need a judgement supported by the argument. Calculations: award method and accuracy and accept correct working from the student's own earlier figures. Points that are not applied to the business in the question lose application credit.`,
  },
  questionStyle: "Use the command words, source or extract formats and mark tariffs of the unit. Write a mark scheme with indicative content and levels.",
  lessonStyle: "Define terms precisely, use realistic business examples, and show how the topic is applied, analysed and evaluated in examination answers.",
};
