import { languageLessons, languageMarking, languageQuestions, languageStructure } from "./language-marking";
import type { SubjectConfig } from "./types";

export const french: SubjectConfig = {
  id: "french",
  name: "French",
  qualification: "Pearson Edexcel International Advanced Level in French",
  qualificationCode: "YFR01",
  asCode: "XFR01",
  specification: "International Advanced Level French, Issue 2",
  specificationUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/french-2016.html",
  structure: languageStructure("French"),
  colour: { dot: "bg-yellow-500", text: "text-yellow-700 dark:text-yellow-300", soft: "bg-yellow-50 dark:bg-yellow-950/40" },
  shown: false,
  marking: languageMarking("French"),
  questionStyle: languageQuestions("French"),
  lessonStyle: languageLessons("French"),
  essayMarks: 40,
  optionsPhrase: "your topic, text or film",
};
