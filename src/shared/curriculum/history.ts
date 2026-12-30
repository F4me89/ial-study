import { history as config } from "../subjects/history";
import type { SubjectDef, UnitDef } from "./types";
import { HISTORY_OPTIONS } from "./history-options";

// Pearson Edexcel International Advanced Level in History (YHI01), specification first taught
// September 2015, Issue 6 (July 2021). Four units, each with four options (1A to 1D); one option
// is studied per unit. Option key topics are generated from the specification in history-options.ts.

const SPEC_NOTE = "Checked against the Pearson Edexcel IAL History specification, Issue 6 (July 2021).";

// The specification says all four units are sat in January and June (October series ended in 2020).
const HISTORY_SERIES = ["January", "June"];

const historyTeaching = [
  "Answer the question set: build an argument that reaches a clear, supported judgement.",
  "Use precise, well-selected evidence (names, dates, figures) to support each point.",
  "Analyse causes, consequences, change and continuity; weigh factors against each other rather than listing them.",
  "Write in paragraphs that each make one analytical point linked back to the question.",
];

const AO1 = "AO1 Knowledge and understanding used to analyse, evaluate and reach substantiated judgements";
const AO2 = "AO2 Analysis and evaluation of source material from the period, in its historical context";
const AO3 = "AO3 Analysis and evaluation of different interpretations of the past";

export const HistoryUnit1: UnitDef = {
  id: "WHI01",
  shortCode: "Unit 1",
  name: "Depth Study with Interpretations",
  subjectId: "history",
  level: "AS",
  kind: "history",
  defaultStatus: "included",
  assessment: {
    paperCode: "WHI01/01",
    durationMinutes: 120,
    marks: 50,
    choice: true,
    format:
      "Two 25-mark essays from a choice of four. The essays test understanding of the period in depth (AO1) and the evaluation of historical interpretations (AO3).",
    series: HISTORY_SERIES,
    weighting: "50% of IAS, 25% of IAL",
    assessmentObjectives: [`${AO1} (10% of IAL)`, `${AO3} (15% of IAL)`],
  },
  verification: "spec-verified",
  verificationNote: `${SPEC_NOTE} Each option has four key topics.`,
  teachingNotes: [
    ...historyTeaching,
    "For interpretations questions, explain the different views historians hold, test each against your own knowledge and reach a judgement on how far you agree.",
  ],
  topics: [],
  options: HISTORY_OPTIONS.WHI01,
};

export const HistoryUnit2: UnitDef = {
  id: "WHI02",
  shortCode: "Unit 2",
  name: "Breadth Study with Source Evaluation",
  subjectId: "history",
  level: "AS",
  kind: "history",
  defaultStatus: "included",
  assessment: {
    paperCode: "WHI02/01",
    durationMinutes: 120,
    marks: 50,
    choice: true,
    format:
      "Section A: one compulsory two-part question (10 and 15 marks) on two sources in a source booklet (AO2). Section B: one 25-mark essay from a choice of three (AO1).",
    series: HISTORY_SERIES,
    weighting: "50% of IAS, 25% of IAL",
    assessmentObjectives: [`${AO1} (12.5% of IAL)`, `${AO2} (12.5% of IAL)`],
  },
  verification: "spec-verified",
  verificationNote: `${SPEC_NOTE} Each option has four key topics, each spanning the whole period.`,
  teachingNotes: [
    ...historyTeaching,
    "For source questions, evaluate provenance (who, when, why, audience), content and historical context, and decide what weight the source can bear for the specific enquiry.",
  ],
  topics: [],
  options: HISTORY_OPTIONS.WHI02,
};

export const HistoryUnit3: UnitDef = {
  id: "WHI03",
  shortCode: "Unit 3",
  name: "Thematic Study with Source Evaluation",
  subjectId: "history",
  level: "A2",
  kind: "history",
  defaultStatus: "included",
  assessment: {
    paperCode: "WHI03/01",
    durationMinutes: 120,
    marks: 50,
    choice: true,
    format:
      "Section A: one compulsory 25-mark essay analysing and evaluating two sources from a source booklet (AO2). Section B: one 25-mark essay from a choice of two, on the significance of historical explanations across the period (AO1).",
    series: HISTORY_SERIES,
    weighting: "25% of IAL",
    assessmentObjectives: [`${AO1} (12.5% of IAL)`, `${AO2} (12.5% of IAL)`],
  },
  verification: "spec-verified",
  verificationNote: `${SPEC_NOTE} Each option has five key topics and five themes that run across them.`,
  teachingNotes: [
    ...historyTeaching,
    "Thematic essays reward comparison across the whole period: compare developments at different points in time instead of describing each key topic separately.",
  ],
  topics: [],
  options: HISTORY_OPTIONS.WHI03,
};

export const HistoryUnit4: UnitDef = {
  id: "WHI04",
  shortCode: "Unit 4",
  name: "International Study with Historical Interpretations",
  subjectId: "history",
  level: "A2",
  kind: "history",
  defaultStatus: "included",
  assessment: {
    paperCode: "WHI04/01",
    durationMinutes: 120,
    marks: 50,
    choice: true,
    format:
      "Section A: one compulsory 25-mark question evaluating two contrasting extracts from a source booklet (AO1 and AO3). Section B: one 25-mark essay from a choice of two (AO1).",
    series: HISTORY_SERIES,
    weighting: "25% of IAL",
    assessmentObjectives: [`${AO1} (15% of IAL)`, `${AO3} (10% of IAL)`],
  },
  verification: "spec-verified",
  verificationNote: `${SPEC_NOTE} Each option has four key topics; the first is the historical interpretations topic.`,
  teachingNotes: [
    ...historyTeaching,
    "International studies need the perspectives of several states; avoid a single-country narrative.",
    "For interpretations, explain why historians disagree and judge which view is better supported.",
  ],
  topics: [],
  options: HISTORY_OPTIONS.WHI04,
};

export const history: SubjectDef = { ...config, units: [HistoryUnit1, HistoryUnit2, HistoryUnit3, HistoryUnit4] };
