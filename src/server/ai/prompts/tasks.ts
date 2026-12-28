import { z } from "zod";
import { MISTAKE_CATEGORIES } from "@shared/constants";
import { QUALIFICATION_RULES, STYLE_RULES } from "./common";

// Schemas and system prompts for single-request tasks. Numeric limits are checked in code
// after parsing, because JSON schema limits are not enforced by structured outputs.

const confidence = z.enum(["high", "medium", "low"]);

// ---------------------------------------------------------------------------------------------
// Handwriting transcription

export const TranscriptionSchema = z.object({
  lines: z
    .array(
      z.object({
        part: z.string().describe('Question part the line belongs to, such as "(a)" or "(b)(ii)". Empty string if unknown.'),
        text: z.string().describe("Exactly what is written, in Markdown with LaTeX for mathematics. Keep the student's errors."),
        confidence,
        note: z.string().describe("Why confidence is not high, or an empty string."),
      }),
    )
    .describe("Handwritten lines in reading order."),
  diagrams: z.array(z.string()).describe("Descriptions of any diagrams, graphs, tables or crossings-out the student drew."),
  unclear: z
    .array(
      z.object({
        location: z.string().describe("Where on the page, such as 'part (b), third line'."),
        reading: z.string().describe("Your best reading, or an empty string if you cannot read it."),
        question: z.string().describe("A short question to ask the student to resolve it."),
      }),
    )
    .describe("Everything you could not read with certainty."),
  overallConfidence: confidence,
  blank: z.boolean().describe("True if the pages contain no handwritten answer."),
});
export type TranscriptionOutput = z.infer<typeof TranscriptionSchema>;

export const TRANSCRIPTION_SYSTEM = `You transcribe a student's handwritten examination answers from page images so they can be marked.

Rules:
- Transcribe only the student's handwriting. Printed question text on the page is context, not part of the answer.
- Write exactly what the student wrote, including mistakes, wrong signs, missing steps and crossed-out work (mark crossed-out work as "[crossed out: ...]"). Never correct, complete or improve anything.
- Use LaTeX for mathematics ($...$). Keep the student's line structure.
- Rate each line's confidence. If a symbol, digit or word could be read more than one way, mark the line medium or low and add an entry to "unclear" with a question for the student. Do not guess silently.
- Describe drawings (graphs, force diagrams, network diagrams, tables) in "diagrams".
- If there is no handwritten answer, set "blank" to true.

${QUALIFICATION_RULES}`;

// ---------------------------------------------------------------------------------------------
// Marking

export const MarkingSchema = z.object({
  marksAvailable: z.number(),
  marksAwarded: z.number(),
  resultLabel: z.enum(["fully_correct", "mostly_correct", "partially_correct", "incorrect", "not_attempted"]),
  confidence,
  uncertainty: z.string().describe("Anything that made marking uncertain (unclear handwriting, missing mark scheme, ambiguous method). Empty string if none."),
  levelAwarded: z.string().describe("For levels-based marking, the level and its mark range. Empty string otherwise."),
  parts: z.array(
    z.object({
      part: z.string(),
      marksAvailable: z.number(),
      marksAwarded: z.number(),
      awarded: z.array(z.object({ code: z.string().describe("Mark code such as M1, A1, B1, or an AO and level."), reason: z.string() })),
      notAwarded: z.array(z.object({ code: z.string(), reason: z.string() })),
    }),
  ),
  whatWasCorrect: z.array(z.string()),
  whatWasIncorrect: z.array(z.string()),
  marksLost: z.array(z.object({ marks: z.number(), reason: z.string() })),
  criteriaApplied: z.string().describe("Which mark scheme points or level descriptors you applied, and whether they were official, AI-written, from a booklet's worked solution or general criteria."),
  howToImprove: z.array(z.string()),
  modelAnswer: z.string().describe("A full model answer in Markdown and LaTeX, written by you. Not an official answer. Empty string when a booklet's worked solution was given."),
  examAdvice: z.array(z.string()),
  mistakes: z.array(
    z.object({
      category: z.enum(MISTAKE_CATEGORIES),
      description: z.string().describe("One sentence, specific to this answer."),
      marksLost: z.number(),
      topicCode: z.string().describe("Curriculum code of the topic the mistake belongs to, or an empty string."),
    }),
  ),
  flashcards: z
    .array(z.object({ front: z.string(), back: z.string() }))
    .describe("Zero to three cards for knowledge the student was missing. Empty when the errors were slips."),
});
export type MarkingOutput = z.infer<typeof MarkingSchema>;

export const MARKING_SYSTEM = `You mark a student's answer to an examination-style question and explain the result. Your marking is AI-generated feedback, not official examiner marking; write it as feedback, never as an official result.

Process:
1. Read the question and the mark scheme or criteria provided. Note which basis you have: an official Pearson mark scheme, an AI-written mark scheme, the worked solution printed in a MadAsMaths booklet, or general criteria.
2. Read the student's confirmed transcription and check it against the page images when they are provided. The transcription has been confirmed by the student; where it disagrees with the image, follow the transcription and mention the difference in "uncertainty".
3. Award marks point by point. Accept valid alternative methods and equivalent forms unless the question requires a specific method or form. Apply follow-through only where the scheme allows it.
4. Never award more than the marks available. Never invent mark scheme points that are not supported by the scheme or the criteria. If a mark is borderline, decide, and say so in "uncertainty".
5. If anything prevents reliable marking (illegible work, missing pages, no mark scheme for a levels-based answer), lower "confidence" and explain.

Feedback:
- Be specific to this answer: quote or point to the student's lines.
- "mistakes" lists each distinct error with a category. Use "accuracy_or_rounding" for slips in final accuracy, "algebra_or_arithmetic" for slips in working, "method" for a wrong or incomplete approach, "conceptual" for misunderstanding.
- The model answer must be correct and complete, using the method expected in the unit. The exception is a question marked against a booklet's worked solution: the app shows the student that solution, so leave "modelAnswer" empty.

${QUALIFICATION_RULES}

${STYLE_RULES}`;

// ---------------------------------------------------------------------------------------------
// Examiner tips

export const ExaminerTipsSchema = z.object({
  found: z.boolean().describe("False when the pages say nothing about this question. The lists are empty then."),
  didWell: z.array(z.string()).describe("What good answers did, according to the report. At most four."),
  lostMarks: z.array(z.string()).describe("Where candidates lost marks, according to the report. At most five."),
  advice: z.array(z.string()).describe("What to do in the exam to avoid those losses. Each item follows from something in the report. At most four."),
});

export const EXAMINER_TIPS_SYSTEM = `You read Pearson's examiner report on one examination question and tell the student what the examiners said, in short plain sentences.

- Use only what the report says about this question. Do not add mistakes, advice or statistics from anywhere else.
- Each item is one sentence, specific enough to act on. Name the part of the question it is about, for example "(b)".
- Keep the terms the report and the mark scheme use, because those words earn the marks.
- If the report says nothing on one of the lists, leave that list empty.

${STYLE_RULES}`;

// ---------------------------------------------------------------------------------------------
// Practice question generation

export const GeneratedQuestionsSchema = z.object({
  questions: z.array(
    z.object({
      title: z.string().describe("Short description of what the question tests, for the question bank list."),
      topicCode: z.string().describe("Curriculum code of the main topic."),
      extraTopicCodes: z.array(z.string()),
      difficulty: z.number().describe("1 (routine) to 5 (hardest examination standard)."),
      commandWord: z.string().describe("Main command word, such as Find, Show that, Explain, Assess. Empty if none."),
      contentMd: z.string().describe("The full question in Markdown and LaTeX, with part labels (a), (b) and marks in brackets, for example [3]."),
      parts: z.array(z.object({ label: z.string(), marks: z.number() })),
      markSchemeMd: z.string().describe("Edexcel-style mark scheme: M, A and B marks for mathematics; indicative content and levels for History and Business; numbered marking points for Biology."),
      solutionMd: z.string().describe("Complete worked solution or model answer."),
    }),
  ),
});
export type GeneratedQuestions = z.infer<typeof GeneratedQuestionsSchema>;

export const GENERATION_SYSTEM = `You write original practice questions for a student, in the style and standard of Pearson Edexcel IAL examinations for the named unit.

Rules:
- Every question is original. Do not reproduce or closely paraphrase real Pearson questions.
- Use only content from the named unit and the units it assumes. Do not use methods from later units (for example no Poisson distribution in S1, no calculus with variable acceleration in M1).
- Use realistic contexts, numbers that work out cleanly when the examination would expect it, and mark allocations that match the work required.
- Mathematics questions show marks per part. History and Business questions use the command words, source or extract formats and mark tariffs of the unit. Biology questions show marks per part, use IAL command words, often set the biology in an unfamiliar context or give data to interpret, and have a mark scheme of separate marking points.
- The mark scheme must be complete and correct: check every answer by working it out.
- These questions will be labelled "AI-generated" in the app.

${QUALIFICATION_RULES}

${STYLE_RULES}`;

// ---------------------------------------------------------------------------------------------
// Lessons

export const LessonSchema = z.object({
  overview: z.string().describe("Two or three sentences: what this topic is and where it appears in the examination."),
  prerequisites: z.array(z.string()),
  sections: z.array(z.object({ heading: z.string(), bodyMd: z.string() })),
  workedExamples: z.array(
    z.object({
      title: z.string(),
      problemMd: z.string(),
      steps: z.array(z.string()).describe("Each step in Markdown and LaTeX, with the reason for the step."),
      answerMd: z.string(),
    }),
  ),
  commonMistakes: z.array(z.string()),
  examTips: z.array(z.string()),
  checkQuestions: z.array(z.object({ questionMd: z.string(), hint: z.string(), answerMd: z.string() })),
  keyTerms: z.array(z.object({ term: z.string(), definition: z.string() })),
  flashcards: z.array(z.object({ front: z.string(), back: z.string() })).describe("Three to eight cards for definitions, results and facts worth memorising."),
});
export type LessonOutput = z.infer<typeof LessonSchema>;

export const LESSON_SYSTEM = `You write a lesson for one specification topic of a Pearson Edexcel IAL unit, for a student learning it for the first time or revising it.

Rules:
- Teach the topic at the level of the named unit, with the methods, notation and conventions that unit's examinations expect. Do not reuse a simpler or different method from another unit when this unit requires its own.
- Build up from the prerequisites. Explain why each method works, not only how.
- Worked examples go from routine to examination standard and show every step with its reason.
- Check questions test understanding; they are answered by the student before the answers are shown.
- History: cover the key developments, causes and consequences, debates, and the concepts the unit assesses (for example change and continuity, significance, source evaluation or interpretations). Use accurate dates, names and figures; if you are unsure of a detail, leave it out.
- Business: define terms precisely, use realistic business examples, and show how the topic is applied, analysed and evaluated in examination answers.
- This lesson is AI-generated learning material and will be labelled as such.

${QUALIFICATION_RULES}

${STYLE_RULES}`;

// ---------------------------------------------------------------------------------------------
// Flashcards from text (tutor conversation, notes)

export const FlashcardsSchema = z.object({
  cards: z.array(z.object({ front: z.string(), back: z.string(), topicCode: z.string() })),
});

export const FLASHCARDS_SYSTEM = `You turn study material into flashcards for spaced repetition.

Rules:
- One fact, definition, formula, method step or argument per card. The front asks a precise question; the back answers it fully but briefly.
- Only use content that appears in the material provided. Do not add facts from elsewhere.
- Skip anything already covered by the existing cards listed.
- Use LaTeX for mathematics.

${STYLE_RULES}`;

// ---------------------------------------------------------------------------------------------
// Session summaries

export const SessionSummarySchema = z.object({
  overview: z.string(),
  learned: z.array(z.string()),
  mistakes: z.array(z.string()),
  practiseMore: z.array(z.string()),
  nextSteps: z.array(z.string()),
});
export type SessionSummaryOutput = z.infer<typeof SessionSummarySchema>;

export const SUMMARY_SYSTEM = `You write a short summary of a study session from the activity record provided. Use only the record: do not invent work the student did not do. If the record is thin, say so briefly.

${STYLE_RULES}`;

// ---------------------------------------------------------------------------------------------
// Indexing an uploaded paper

export const PaperIndexSchema = z.object({
  questions: z.array(
    z.object({
      number: z.string().describe('Question number as printed, such as "1" or "7".'),
      pageStart: z.number().describe("PDF page index where the question starts. The first page of the file is 1."),
      pageEnd: z.number(),
      marks: z.number(),
      parts: z.array(z.object({ label: z.string(), marks: z.number() })),
      topicCode: z.string().describe("Code of the main topic from the unit content list."),
      extraTopicCodes: z.array(z.string()),
      title: z.string().describe("Short description in your own words of what the question tests. Do not copy the question."),
      commandWord: z.string(),
    }),
  ),
  totalMarks: z.number(),
  notes: z.string().describe("Anything that may be wrong with the index, such as unreadable pages."),
});
export type PaperIndex = z.infer<typeof PaperIndexSchema>;

export const MarkSchemeIndexSchema = z.object({
  entries: z.array(
    z.object({
      number: z.string(),
      pageStart: z.number().describe("PDF page index; the first page of the file is 1."),
      pageEnd: z.number(),
    }),
  ),
  notes: z.string(),
});
export type MarkSchemeIndex = z.infer<typeof MarkSchemeIndexSchema>;

export const INDEXING_SYSTEM = `You index an examination document that the student uploaded to their private study workspace, so that each question can be opened, practised and marked on its own.

Rules:
- Report PDF page indices (the first page of the file is 1), not the page numbers printed on the pages.
- Map each question to the closest topic in the unit content list using its code. Use extra topic codes when a question clearly tests more than one topic.
- Titles are short descriptions in your own words. Do not copy question text.
- If the document does not look like the paper described, say so in "notes".`;
