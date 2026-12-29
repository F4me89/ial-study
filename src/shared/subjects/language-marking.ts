import type { SubjectConfig } from "./types";

// German and French papers have the same questions and the same marking grids.

export function languageMarking(name: string): SubjectConfig["marking"] {
  return {
    style: "points",
    // Section C, the writing task, has 40 marks.
    levelsFrom: 40,
    guidance: `${name} marking: reading questions are points-based. Give the marks of the scheme for correct information in ${name}, and do not take marks off for language errors that leave the meaning clear. A word or phrase copied from the text counts only when it answers the question exactly. Grammar questions (question 8) need the correct form with correct spelling, including accents and capital letters. Writing tasks (40 marks) are levels-based: find the band that fits the whole text best in each grid, then place the mark inside it, and add the marks of the grids. Explain corrections in English and show the corrected ${name}. If no official mark scheme is provided, say that you used the general grids, and give the mark with lower confidence.`,
    units: {
      "Unit 2":
        "Question 9 (240 to 280 words) has two grids of 20 marks, each with bands 1-4, 5-8, 9-12, 13-16 and 17-20. Content and communication: how well relevant ideas on the task are expressed in a logical order, and how coherent the piece is. Quality of language: range, accuracy and fitting use of vocabulary and grammar.",
      "Unit 4":
        "The essay (300 to 400 words) has three grids. Content and communication, 15 marks in bands of 3: factual knowledge of the topic, text or film, relevant evidence and depth. Quality of language, 5 marks: range of vocabulary and structures, and how fluent the communication is. Critical analysis, organisation and development, 20 marks in bands of 4: from a superficial description, through a partial and a full explanation and a critical analysis, to a full evaluation, with justified links between ideas and conclusions that follow from the essay.",
    },
  };
}

export const languageStructure = (name: string): string[] => [
  "Four externally examined units. International AS: Units 1 and 2. International A Level: Units 1 to 4.",
  `This app covers the written papers, Units 2 and 4. Units 1 and 3 are speaking exams. They are left out, and so is the listening section of Units 2 and 4.`,
  "Each written paper is 2 hours 30 minutes with 90 marks. Without listening it is 1 hour 45 minutes with 70 marks, which is how this app times it.",
  "In Unit 4 the essay is on one topic, text or film. Pick yours on the Topics page under Units and exam dates.",
  "All units are available in January and June.",
];

export const languageQuestions = (name: string): string =>
  `Write reading texts, questions and tasks in ${name}. Follow the form of the paper: a text with multiple-choice questions, a text with short-answer questions, a gap fill with words in brackets (Unit 2) or phrases to rewrite with a given word (Unit 4), or a writing task (Unit 2: a short text with four bullet points, 240 to 280 words; Unit 4: describe and then analyse, 300 to 400 words). Never write a listening or speaking task. Give a points-based mark scheme for reading and grammar and the marking grids for writing.`;

export const languageLessons = (name: string): string =>
  `Explain in English and give the examples in ${name} with an English translation. Teach the vocabulary and the structures a student needs to read and write about the topic. For set texts and films, use only details you are sure of. Never set listening or speaking practice.`;
