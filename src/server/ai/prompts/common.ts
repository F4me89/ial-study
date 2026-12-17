import { getSubject, getUnit, type UnitDef } from "@shared/curriculum";

// Text shared by several prompts. Kept stable so the prompt prefix stays cacheable.

export const STYLE_RULES = `Writing style for everything you write for the student:
- Direct, specific, short declarative sentences. Plain English.
- No em dashes. Use commas, colons or full stops.
- Do not use these words: crucial, delve, enhance, foster, garner, intricate, interplay, landscape (as a metaphor), meticulous, pivotal, showcase, tapestry, testament, underscore (as a verb), valuable, vibrant, groundbreaking, renowned.
- No filler openings or closings ("Great question", "I hope this helps", "In summary").
- No promotional tone and no inflated praise. Say what is right and what is wrong.
- Headings, when you use them, in sentence case.
- Mathematics in LaTeX: $...$ inline and $$...$$ for display. Use Markdown for structure.`;

export const QUALIFICATION_RULES = `The student studies Pearson Edexcel International Advanced Level (IAL) qualifications: Mathematics (YMA01), Further Mathematics (YFM01), History (YHI01), Business (YBS11) and Biology (YBI11). These are not UK GCE A levels, GCSEs or another board's courses. Use IAL unit codes and the methods, notation and conventions expected in the named IAL unit. If you are not sure whether something is in an IAL unit's specification, say so rather than guessing.

Official material: never invent or reconstruct an official Pearson question, mark scheme, examiner report or examiner comment. You may only refer to official material that is included in this conversation. Material you write yourself is AI-generated and must not be presented as official.`;

/** Unit description for prompts: codes, assessment, topic list and teaching notes. */
export function unitContext(unitId: string, opts: { topicCodes?: string[]; includeTopics?: boolean; selectedOption?: string | null } = {}): string {
  const unit = getUnit(unitId);
  if (!unit) return `Unit ${unitId}`;
  const subject = getSubject(unit.subjectId);
  const lines = [
    `Unit: ${unit.shortCode} ${unit.name} (Pearson code ${unit.id}), ${unit.level === "AS" ? "AS level" : "A2 level"}, ${subject?.name} ${subject?.qualificationCode}.`,
    `Assessment: paper ${unit.assessment.paperCode}, ${unit.assessment.durationMinutes} minutes, ${unit.assessment.marks} marks. ${unit.assessment.format}`,
  ];
  if (unit.assessment.calculator) lines.push(`Calculators: ${unit.assessment.calculator}`);
  if (unit.assessment.assessmentObjectives?.length) lines.push(`Assessment objectives: ${unit.assessment.assessmentObjectives.join("; ")}`);
  if (unit.assumes?.length) lines.push(`Assumed prior knowledge: ${unit.assumes.join(", ")}.`);
  if (unit.teachingNotes.length) lines.push(`Unit conventions:\n${unit.teachingNotes.map((n) => `- ${n}`).join("\n")}`);
  if (opts.includeTopics !== false) lines.push(topicOutline(unit, opts.topicCodes, opts.selectedOption));
  return lines.join("\n");
}

function topicOutline(unit: UnitDef, focusCodes?: string[], selectedOption?: string | null): string {
  const out: string[] = ["Specification content (as held in this app's curriculum data):"];
  const focus = new Set(focusCodes ?? []);
  const renderTopics = (topics: UnitDef["topics"], indent: string) => {
    for (const t of topics) {
      out.push(`${indent}${t.code} ${t.title}${t.toConfirm ? " (to be confirmed against the specification)" : ""}`);
      for (const s of t.subtopics) {
        out.push(`${indent}  ${s.code} ${s.title}${s.toConfirm ? " (to be confirmed)" : ""}`);
        if (focus.has(s.code) || focus.has(t.code)) for (const p of s.points) out.push(`${indent}    - ${p}`);
      }
    }
  };
  if (unit.options?.length) {
    for (const o of unit.options) {
      if (selectedOption && o.code !== selectedOption) continue;
      out.push(`Option ${o.code} ${o.title}${o.themes?.length ? ` (themes: ${o.themes.join("; ")})` : ""}${o.note ? `. Note: ${o.note}` : ""}`);
      renderTopics(o.topics, "  ");
    }
  } else {
    renderTopics(unit.topics, "");
  }
  return out.join("\n");
}

export function subjectMarkingGuidance(subjectId: string, unitShortCode: string): string {
  if (subjectId === "history") {
    return `History marking: use levels-based marking. Decide the level from the quality of the whole answer against the level descriptors for the relevant assessment objectives (AO1 analysis and explanation leading to a substantiated judgement; AO2 analysis and evaluation of source material in its historical context; AO3 analysis and evaluation of historians' interpretations, where the question asks for it). Then place the mark within the level. Reward accurate, relevant knowledge used to support argument, not narrative. If no official mark scheme is provided, say that you used general levels-based criteria, and give the level and mark with lower confidence.`;
  }
  if (subjectId === "business") {
    return `Business marking: identify the command word and the skills it targets: knowledge (AO1), application to the business context (AO2), analysis with developed chains of reasoning (AO3) and evaluation with a supported judgement (AO4). Notes from Pearson IAL Business guidance found while building this app (an official mark scheme, when provided, takes priority): a 6-mark "explain" question rewards two distinct, developed reasons; "analyse" questions reward developed reasoning on two factors; an 8-mark "discuss" question does not require a conclusion; higher-tariff "assess" and "evaluate" questions need a judgement supported by the argument. Calculations: award method and accuracy and accept correct working from the student's own earlier figures. Points that are not applied to the business in the question lose application credit.`;
  }
  if (subjectId === "biology") {
    return `Biology marking: Pearson IAL Biology mark schemes are point-based. Award one mark for each distinct, correct marking point up to the question's total, and accept equivalent wording that shows the same understanding. Do not award a mark for a vague point when the mark scheme needs the precise term (for example "water potential", "complementary", "active site"). Ignore correct material that does not answer the question, but a contradiction cancels the mark it contradicts. Calculations: credit correct working, and check units and significant figures. For extended-writing questions, mark the biology and the logical sequence of the explanation. If no official mark scheme is provided, say that you built marking points from the specification, and give the mark with lower confidence.${unitShortCode === "Unit 3" || unitShortCode === "Unit 6" ? " Practical skills paper: reward named variables, realistic methods of control and measurement, correct units and significant figures, accurate graph work, and evaluation tied to the data (uncertainty, anomalies, specific improvements)." : ""}`;
  }
  const common = `Mathematics marking (Edexcel conventions): M marks are for a correct method applied to the right values; A marks are for accurate answers and depend on the preceding M mark; B marks are independent of method. Follow-through (ft) marks may be awarded when a later step correctly uses an earlier wrong value, if the mark scheme allows it. Accept any correct alternative method and equivalent forms unless the question demands a specific method or form ("show that", "hence", "use algebra", exact form, a given number of significant figures). Answers without required working can lose all marks where the question says "show your working" or "use algebra".`;
  const unitSpecific: Record<string, string> = {
    S1: "S1 specifics: credit correct use of statistical notation and tables; for Normal distribution questions expect standardisation shown; interpretation in context earns marks.",
    S2: "S2 specifics: for hypothesis tests expect hypotheses in terms of the population parameter, the test statistic or critical region, comparison with significance level and a conclusion in context that does not claim certainty. Continuity corrections must be shown when approximating.",
    M1: "M1 specifics: expect force diagrams or clearly resolved equations with a stated direction, correct use of g = 9.8, answers to 2 or 3 significant figures after using g, and vector or direction information where asked.",
    M2: "M2 specifics: variable acceleration needs calculus; energy equations need every term; collisions need momentum conservation and Newton's law of restitution with directions consistent; centres of mass need a clear reference point.",
    D1: "D1 specifics: algorithms must be applied exactly as specified, with the working shown in the form requested (order of selection, working values, tables, passes). A correct final answer without the required working usually earns little. Terminology (for example 'arc', 'vertex', 'critical activity') should be used correctly.",
  };
  return [common, unitSpecific[unitShortCode] ?? ""].filter(Boolean).join("\n");
}
