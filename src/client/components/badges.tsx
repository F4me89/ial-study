import { clsx } from "clsx";
import { BadgeCheck, BookOpen, Layers, PenLine, Sparkles, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { MASTERY_LABELS, type MasteryState } from "@shared/constants";

export function Badge({ children, className, title }: { children: ReactNode; className?: string; title?: string }) {
  return (
    <span title={title} className={clsx("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap", className)}>
      {children}
    </span>
  );
}

/** Where a question, card or explanation came from. Always visible, so official and AI material are never confused. */
export function SourceBadge({ source, className }: { source: string; className?: string }) {
  switch (source) {
    case "official":
      return (
        <Badge className={clsx("bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200", className)} title="From an official Pearson document">
          <BadgeCheck className="size-3.5" aria-hidden />
          Official Pearson
        </Badge>
      );
    case "ai_generated":
      return (
        <Badge className={clsx("bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200", className)} title="Written by Claude. Not Pearson material.">
          <Sparkles className="size-3.5" aria-hidden />
          AI-generated
        </Badge>
      );
    case "madasmaths":
      return (
        <Badge className={clsx("bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200", className)} title="From a MadAsMaths booklet by Dr Trifon Madas. Not Pearson material.">
          <BookOpen className="size-3.5" aria-hidden />
          MadAsMaths
        </Badge>
      );
    case "user":
    case "manual":
      return (
        <Badge className={clsx("bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300", className)} title="Written or uploaded by you">
          <UserRound className="size-3.5" aria-hidden />
          {source === "manual" ? "Written by you" : "Your material"}
        </Badge>
      );
    case "built_in":
      return (
        <Badge className={clsx("bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-200", className)} title="Comes with the app. Written from the cheat sheets, not Pearson material.">
          <Layers className="size-3.5" aria-hidden />
          Built in
        </Badge>
      );
    case "explanation":
      return (
        <Badge className={clsx("bg-teal-100 text-teal-900 dark:bg-teal-950 dark:text-teal-200", className)} title="Independent explanation written by Claude, not Pearson material">
          <Sparkles className="size-3.5" aria-hidden />
          AI explanation
        </Badge>
      );
    case "mistake":
      return <Badge className={clsx("bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200", className)}>From a mistake</Badge>;
    case "formula":
      return <Badge className={clsx("bg-blue-100 text-blue-900 dark:bg-blue-950 dark:text-blue-200", className)}>Formula</Badge>;
    case "tutor":
      return (
        <Badge className={clsx("bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200", className)}>
          <Sparkles className="size-3.5" aria-hidden />
          From tutor chat
        </Badge>
      );
    default:
      return (
        <Badge className={clsx("bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300", className)}>
          <PenLine className="size-3.5" aria-hidden />
          {source}
        </Badge>
      );
  }
}

const masteryStyles: Record<MasteryState, string> = {
  not_started: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  studying: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200",
  studied: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
  understood: "bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200",
  applied: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  mastered: "bg-emerald-600 text-white",
  needs_revision: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
};

export const MASTERY_BAR_COLORS: Record<MasteryState, string> = {
  not_started: "#e2e8f0",
  studying: "#7dd3fc",
  studied: "#a5b4fc",
  understood: "#5eead4",
  applied: "#34d399",
  mastered: "#059669",
  needs_revision: "#fbbf24",
};

export function MasteryChip({ state, className }: { state: string | null | undefined; className?: string }) {
  const s = (state ?? "not_started") as MasteryState;
  return <Badge className={clsx(masteryStyles[s] ?? masteryStyles.not_started, className)}>{MASTERY_LABELS[s] ?? s}</Badge>;
}

export function LevelBadge({ level }: { level: string }) {
  return <Badge className={level === "A2" ? "bg-slate-800 text-white dark:bg-slate-200 dark:text-slate-900" : "bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100"}>{level}</Badge>;
}

export const SUBJECT_COLORS: Record<string, { dot: string; text: string; soft: string }> = {
  mathematics: { dot: "bg-blue-600", text: "text-blue-700 dark:text-blue-300", soft: "bg-blue-50 dark:bg-blue-950/40" },
  "further-mathematics": { dot: "bg-violet-600", text: "text-violet-700 dark:text-violet-300", soft: "bg-violet-50 dark:bg-violet-950/40" },
  history: { dot: "bg-amber-600", text: "text-amber-700 dark:text-amber-300", soft: "bg-amber-50 dark:bg-amber-950/40" },
  business: { dot: "bg-emerald-600", text: "text-emerald-700 dark:text-emerald-300", soft: "bg-emerald-50 dark:bg-emerald-950/40" },
  biology: { dot: "bg-rose-600", text: "text-rose-700 dark:text-rose-300", soft: "bg-rose-50 dark:bg-rose-950/40" },
};

export function SubjectDot({ subjectId, className }: { subjectId: string | null | undefined; className?: string }) {
  return <span aria-hidden className={clsx("inline-block size-2.5 shrink-0 rounded-full", SUBJECT_COLORS[subjectId ?? ""]?.dot ?? "bg-slate-400", className)} />;
}

/** "S1 · WST01" style unit label with the subject colour. */
export function UnitTag({ shortCode, unitId, subjectId, className }: { shortCode: string; unitId?: string; subjectId?: string | null; className?: string }) {
  return (
    <span className={clsx("inline-flex items-center gap-1.5 text-xs font-semibold", SUBJECT_COLORS[subjectId ?? ""]?.text ?? "text-slate-700", className)}>
      <SubjectDot subjectId={subjectId} className="size-2" />
      {shortCode}
      {unitId && <span className="font-normal text-slate-500 dark:text-slate-400">{unitId}</span>}
    </span>
  );
}

/** Label for anything written by the AI. */
export function AiLabel({ model, what = "AI-generated", className }: { model?: string | null; what?: string; className?: string }) {
  return (
    <Badge className={clsx("bg-violet-100 text-violet-900 dark:bg-violet-950 dark:text-violet-200", className)} title="Written by Claude. Check it against your notes and the official specification.">
      <Sparkles className="size-3.5" aria-hidden />
      {what}
      {model ? ` · ${model}` : ""}
    </Badge>
  );
}

export function VerificationBadge({ verification }: { verification: string }) {
  if (verification === "spec-verified") return <Badge className="bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">Checked against specification</Badge>;
  return (
    <Badge className="bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200" title="Unit structure checked against Pearson documents; topic list not yet compared line by line with the specification.">
      Topic list to confirm
    </Badge>
  );
}

export function ScorePill({ score, className }: { score: number | null | undefined; className?: string }) {
  if (score == null) return <Badge className={clsx("bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300", className)}>Not marked</Badge>;
  const tone = score >= 0.8 ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200" : score >= 0.5 ? "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200" : "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200";
  return <Badge className={clsx(tone, className)}>{Math.round(score * 100)}%</Badge>;
}
