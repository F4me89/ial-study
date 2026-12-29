import type { SubjectConfig } from "./types";

export const geography: SubjectConfig = {
  id: "geography",
  name: "Geography",
  qualification: "Pearson Edexcel International Advanced Level in Geography",
  qualificationCode: "YGE01",
  asCode: "XGE01",
  specification: "International Advanced Level Geography, Issue 3, first teaching September 2016",
  specificationUrl: "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/geography-2016.html",
  structure: [
    "Four externally examined units. International AS: Units 1 and 2. International A Level: Units 1 to 4.",
    "Unit 1 is 1 hour 45 minutes with 90 marks, Unit 2 is 1 hour 30 minutes with 60, Unit 3 is 2 hours with 90 and Unit 4 is 1 hour 30 minutes with 60.",
    "In Unit 3 you study Energy or Water, and Superpowers or the Development Gap. In Unit 4 you study one of four options. Pick yours on the Topics page under Units and exam dates.",
    "Unit 2 asks about your own fieldwork and research on coasts or on urban areas. It takes at least two days of fieldwork.",
    "All units are available in January and June.",
    "Assessment objectives: AO1 knowledge and understanding of places, environments, concepts, processes, interactions and change; AO2 applying it to interpret, analyse and evaluate; AO3 quantitative, qualitative, research and fieldwork skills.",
  ],
  colour: { dot: "bg-teal-500", text: "text-teal-700 dark:text-teal-300", soft: "bg-teal-50 dark:bg-teal-950/40" },
  shown: false,
  marking: {
    style: "points",
    levelsFrom: 6,
    guidance: `Geography marking: Pearson IAL Geography mark schemes give a mark per point to questions of 1 to 5 marks and use levels for answers of 6 marks and more. In an "explain" question of 2 to 5 marks, the first mark is for a reason and the next for developing it, so two short reasons do not replace one developed reason unless two are asked for. "Describe" and "compare" questions on a figure need evidence from it. For levels: 6 marks have three levels of 2 marks on AO1 (accuracy, range and detail of the ideas); 8, 10 and 12 marks have three levels; 15 and 20 marks have four. Find the level that fits the whole answer best, then place the mark inside it. In the long answers most marks are for AO2: logical links between ideas, an interpretation supported by evidence, and, for "assess", "evaluate" and "to what extent", an argument that weighs both sides and reaches a supported conclusion. An answer with knowledge but no application stays at a few marks. The indicative content gives examples only: credit other relevant points and places. If a figure or fact cannot be checked, say so.`,
    units: {
      "Unit 2":
        "Question 3 is about the student's own fieldwork. Credit real details of their investigation: its title, sites, methods and results. An answer that could fit any investigation stays in the lower levels. In calculations, credit the working that is asked for.",
      "Unit 3": "Question 3 is synoptic: it needs links between Unit 1 and topics A1 and A2 of Unit 3. In 15- and 20-mark answers expect named places and a conclusion.",
      "Unit 4":
        "One report of 60 marks on Pearson's generic mark scheme for this unit, marked by section. Introduction, 5: takes the title apart, gives a clear focus and framework, defines all terms. Research, 15 (levels 1-5, 6-10, 11-15): range of relevant case studies by scale and location, concepts or models that support the focus, accurate and current evidence. Analysis, 20 (levels of 5): research applied to the question set, argument and counter-argument, different values and perspectives with evidence. Conclusion and evaluation, 15 (levels of 5): a conclusion that refers to the title and uses the case studies, with a judgement that recognises the complexity of the question. Quality of written communication, methodology and sourcing, 5: report subsections, accurate spelling and geographical vocabulary, a reason for the choice of evidence, references to sources. Give a mark for each section and add them up.",
    },
  },
  questionStyle:
    "Follow the form of the unit: short questions on a figure, then 'Explain' for 4 and 6 marks in Unit 1; 'Examine', 'Assess' or 'Evaluate' in 8-mark questions of Unit 2; 'Assess' for 15 and 'To what extent' for 15 or 20 marks in Unit 3; a statement to discuss or evaluate for the 60-mark report of Unit 4. Describe any figure in words or as a table. Write point marks up to 5 marks and levels from 6 marks.",
  lessonStyle:
    "Explain the process or idea first, then show it in a named place with a few exact facts. Say how it links to other topics. Name places the specification suggests where it gives them. If you are unsure of a figure or date, leave it out.",
  essayMarks: 15,
  optionsPhrase: "your options",
};
