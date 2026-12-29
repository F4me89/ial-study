import { getSubject, getUnit, optionChoice, SUBJECTS, type UnitDef } from "@shared/curriculum";

// Text shared by several prompts. Kept stable so the prompt prefix stays cacheable.

export const STYLE_RULES = `Writing style for everything you write for the student:
- Direct, specific, short declarative sentences. Plain English.
- No em dashes. Use commas, colons or full stops.
- Do not use these words: crucial, delve, enhance, foster, garner, intricate, interplay, landscape (as a metaphor), meticulous, pivotal, showcase, tapestry, testament, underscore (as a verb), valuable, vibrant, groundbreaking, renowned.
- No filler openings or closings ("Great question", "I hope this helps", "In summary").
- No promotional tone and no inflated praise. Say what is right and what is wrong.
- Headings, when you use them, in sentence case.
- Mathematics in LaTeX: $...$ inline and $$...$$ for display. Use Markdown for structure.`;

export const QUALIFICATION_RULES = `The student studies Pearson Edexcel International Advanced Level (IAL) qualifications: ${SUBJECTS.map((s) => `${s.name} (${s.qualificationCode})`).join(", ")}. These are not UK GCE A levels, GCSEs or another board's courses. Use IAL unit codes and the methods, notation and conventions expected in the named IAL unit. If you are not sure whether something is in an IAL unit's specification, say so rather than guessing.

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
  const { hidden } = optionChoice(unit, selectedOption);
  for (const o of unit.options ?? []) {
    if (hidden.includes(o.code)) continue;
    out.push(`Option ${o.code} ${o.title}${o.themes?.length ? ` (themes: ${o.themes.join("; ")})` : ""}${o.note ? `. Note: ${o.note}` : ""}`);
    renderTopics(o.topics, "  ");
  }
  renderTopics(unit.topics, "");
  return out.join("\n");
}

export function subjectMarkingGuidance(subjectId: string, unitShortCode: string): string {
  const marking = getSubject(subjectId)?.marking;
  if (!marking) return "";
  const style =
    marking.style === "levels"
      ? "Marking style: levels-based."
      : `Marking style: points-based.${marking.levelsFrom ? ` Questions worth ${marking.levelsFrom} marks or more are levels-based.` : ""}`;
  return [style, marking.guidance, marking.units?.[unitShortCode]].filter(Boolean).join("\n");
}
