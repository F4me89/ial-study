import { languageLessons, languageMarking, languageQuestions, languageStructure } from "./language-marking";
import type { SubjectConfig } from "./types";

export const german: SubjectConfig = {
  id: "german",
  name: "German",
  qualification: "Pearson Edexcel International Advanced Level in German",
  qualificationCode: "YGN01",
  asCode: "XGN01",
  specification: "International Advanced Level German, Issue 2",
  specificationUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/german-2016.html",
  structure: languageStructure("German"),
  colour: { dot: "bg-lime-600", text: "text-lime-700 dark:text-lime-300", soft: "bg-lime-50 dark:bg-lime-950/40" },
  shown: false,
  marking: languageMarking("German"),
  questionStyle: languageQuestions("German"),
  lessonStyle: languageLessons("German"),
  essayMarks: 40,
  optionsPhrase: "your topic, text or film",
};
