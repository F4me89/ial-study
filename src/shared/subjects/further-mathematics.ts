import { mathematics } from "./mathematics";
import type { SubjectConfig } from "./types";

export const furtherMathematics: SubjectConfig = {
  id: "further-mathematics",
  name: "Further Mathematics",
  qualification: "Pearson Edexcel International Advanced Level in Further Mathematics",
  qualificationCode: "YFM01",
  asCode: "XFM01",
  specification: "International Advanced Level Mathematics, Further Mathematics and Pure Mathematics (first teaching September 2018)",
  specificationUrl:
    "https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/mathematics-2018.html",
  structure: [
    "Six units. FP1 is compulsory, plus FP2 or FP3, plus four further units from FP2, FP3, M1–M3, S1–S3 and D1.",
    "Units counted for Mathematics (here S1 and M1) cannot be counted again.",
    "Configured applied units: S2, M2 and D1.",
    "The sixth unit is FP2, FP3, M3 or S3. FP2 and FP3 start as Maybe until you confirm them on the Subjects page. M3 and S3 are not in this app.",
  ],
  colour: { dot: "bg-violet-600", text: "text-violet-700 dark:text-violet-300", soft: "bg-violet-50 dark:bg-violet-950/40" },
  shown: true,
  marking: {
    style: mathematics.marking.style,
    guidance: mathematics.marking.guidance,
    units: {
      S2: "S2 specifics: for hypothesis tests expect hypotheses in terms of the population parameter, the test statistic or critical region, comparison with significance level and a conclusion in context that does not claim certainty. Continuity corrections must be shown when approximating.",
      M2: "M2 specifics: variable acceleration needs calculus; energy equations need every term; collisions need momentum conservation and Newton's law of restitution with directions consistent; centres of mass need a clear reference point.",
      D1: "D1 specifics: algorithms must be applied exactly as specified, with the working shown in the form requested (order of selection, working values, tables, passes). A correct final answer without the required working usually earns little. Terminology (for example 'arc', 'vertex', 'critical activity') should be used correctly.",
    },
  },
  questionStyle: mathematics.questionStyle,
  formulaCards: true,
  checkUnits(taken) {
    if (!taken.length) return [];
    const codes = new Set(taken.map((u) => u.shortCode));
    const out: string[] = [];
    if (!codes.has("FP1")) out.push("FP1 is compulsory.");
    if (!codes.has("FP2") && !codes.has("FP3")) out.push("FP2 or FP3 is required.");
    const unsure = taken.filter((u) => u.kind === "pure" && u.status === "optional").map((u) => u.shortCode);
    if (unsure.length) {
      out.push(
        `confirm whether you are taking ${unsure.join(" and ")}. The qualification is FP1, FP2 or FP3, and four more units, six in total. Units used for Mathematics cannot count again. Set each unit to Taking or Not taking.`,
      );
    }
    if (taken.length !== 6) {
      const note = taken.length === 5 ? " If your sixth unit is M3 or S3, which this app does not cover, you can ignore this." : "";
      out.push(`the IAL is six units (${taken.length} selected).${note}`);
    }
    return out;
  },
};
