import clsx from "clsx";
import { Check, CircleAlert, ClipboardCheck, Loader2, X } from "lucide-react";
import { answerMark } from "../../lib/format";
import type { BookletQuestionState } from "../../lib/types";
import type { Job } from "./useMarking";

// How a booklet question stands, shown on the page of the booklet and in the workspace.

export type Latest = BookletQuestionState["latest"];

export type Standing = "todo" | "waiting" | "right" | "partly" | "wrong";

export function standing(latest: Latest): Standing {
  if (!latest) return "todo";
  if (latest.status !== "marked" || latest.score == null) return "waiting";
  return latest.score >= 0.999 ? "right" : latest.score > 0 ? "partly" : "wrong";
}

export const STANDING_CLASS: Record<Standing, string> = {
  todo: "border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
  waiting: "border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-100",
  right: "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100",
  partly: "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100",
  wrong: "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-100",
};

/** The latest mark in a word or two: "Right", or "5/6" from the AI. */
export function standingText(latest: Latest): string {
  if (!latest) return "Not marked";
  if (latest.status !== "marked") return "Handed in";
  return answerMark(latest);
}

const JOB_TEXT: Record<Job["step"], string> = { saving: "Saving", reading: "Reading", review: "Check the reading", marking: "Marking", failed: "Not marked" };

/** The button beside a question's number: marks it, or shows how it stands. */
export function MarkButton({ label, latest, job, onClick }: { label: string; latest: Latest; job: Job | undefined; onClick: () => void }) {
  const state = standing(latest);
  const busy = job && (job.step === "saving" || job.step === "reading" || job.step === "marking");
  const text = job ? JOB_TEXT[job.step] : latest ? standingText(latest) : "Mark";
  const icon = busy ? (
    <Loader2 className="size-4 animate-spin" aria-hidden />
  ) : job ? (
    <CircleAlert className="size-4" aria-hidden />
  ) : state === "right" ? (
    <Check className="size-4" aria-hidden />
  ) : state === "wrong" ? (
    <X className="size-4" aria-hidden />
  ) : (
    <ClipboardCheck className="size-4" aria-hidden />
  );
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label}: ${text}`}
      className={clsx("inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium shadow-sm", job && !busy ? "border-amber-400 bg-amber-100 text-amber-950" : STANDING_CLASS[state])}
    >
      {icon}
      {text}
    </button>
  );
}
