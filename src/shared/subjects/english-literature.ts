import type { SubjectConfig } from "./types";
import { chosenCodes } from "../curriculum/options";
import { proseThemeOf } from "../curriculum/literature-texts";

/** The levels of every marking grid. A level is a fifth of the marks. */
const LEVELS =
  "Levels, each a fifth of the marks: 1 descriptive, little reference to the texts; 2 general understanding, surface readings, general links; 3 clear and relevant, consistent analysis, clear understanding of the writer's craft; 4 discriminating and controlled, embedded examples, analysis of nuance; 5 critical and evaluative, sustained argument, sophisticated understanding.";

const DRAMA = "All essays here have 25 marks for AO1, AO2, AO3 (relevant contextual factors) and AO5 (different interpretations, used to develop the student's own view).";

export const englishLiterature: SubjectConfig = {
  id: "english-literature",
  name: "English Literature",
  qualification: "Pearson Edexcel International Advanced Level in English Literature",
  qualificationCode: "YET01",
  asCode: "XET01",
  specification: "International Advanced Level English Literature, Issue 7, first teaching September 2015",
  specificationUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/english-literature-2015.html",
  structure: [
    "Four externally examined units. International AS: Units 1 and 2. International A Level: Units 1 to 4.",
    "Each unit is a 2-hour open book paper with 50 marks. Bring clean copies of the prescribed texts.",
    "Choose your set texts for each unit on the Topics page under Units and exam dates. The app does not choose any for you.",
    "All units are available in January and June.",
    "Assessment objectives: AO1 informed personal responses, concepts, terminology and accurate writing; AO2 how meanings are shaped; AO3 contexts; AO4 connections between texts; AO5 different interpretations.",
  ],
  colour: { dot: "bg-fuchsia-600", text: "text-fuchsia-700 dark:text-fuchsia-300", soft: "bg-fuchsia-50 dark:bg-fuchsia-950/40" },
  shown: false,
  marking: {
    style: "levels",
    guidance: `English Literature marking: Pearson IAL English Literature mark schemes are levels-based. Find the level that fits the whole answer best, then place the mark inside it by how securely the answer meets every part of the descriptor. ${LEVELS} The indicative content of the scheme gives examples only: credit any valid reading that the text supports. The exam is open book, so expect short, accurate quotations and reward what is done with them. Do not reward retelling the story. If a quotation looks wrong and you cannot check it, say so. If no official mark scheme is provided, say that you used the general levels, and give the level and mark with lower confidence.`,
    units: {
      "Unit 1": "Section A (poetry, 25 marks): AO1, AO2 and AO4. The essay compares the named poem with one other prescribed poem, so an answer on one poem only stays in the lower levels for AO4. Section B (prose, 25 marks): AO1, AO2 and AO3.",
      "Unit 2": DRAMA,
      "Unit 3": "Section A (unseen poem, 20 marks): AO1 and AO2 only. Do not ask for context. Section B (prose, 30 marks): AO1, AO2, AO3 and AO4, in a comparison of two texts of one theme.",
      "Unit 4": `${DRAMA} The poetry essay covers the named poem and one other from the prescribed list.`,
    },
  },
  questionStyle:
    "Follow the form of the unit: a statement about the text and 'In the light of this statement, explore ...' for prose and drama, 'Compare the ways in which ...' for poetry and paired prose, 'Write a commentary on the poem ...' for unseen poems. Add 'In your answer, you must consider relevant contextual factors' where AO3 is assessed. Write a mark scheme with indicative content and five levels.",
  lessonStyle:
    "Teach through the set text: characters, themes, form and structure, language and contexts, with interpretations where AO5 is assessed. Quote briefly and only when you are sure of the words. If you are unsure of a quotation or a detail, describe it instead.",
  essayMarks: 20,
  optionsPhrase: "your set texts",
  checkUnits(taken) {
    const unit = taken.find((u) => u.id === "WET03");
    const themes = new Set(chosenCodes(unit?.selectedOption).map(proseThemeOf));
    return themes.size > 1 ? ["Unit 3: the two prose texts must come from the same theme."] : [];
  },
};
