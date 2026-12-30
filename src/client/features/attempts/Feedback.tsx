import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import clsx from "clsx";
import { Eye, EyeOff } from "lucide-react";
import { api } from "../../lib/api";
import { fmtDateTime } from "../../lib/format";
import type { Marking, MarkingFeedback, QuestionDetail } from "../../lib/types";
import { AiLabel } from "../../components/badges";
import { Markdown } from "../../components/Markdown";
import { PdfView } from "../../components/PdfView";
import { Button, Notice } from "../../components/ui";

const RESULT_LABELS: Record<string, { text: string; className: string }> = {
  fully_correct: { text: "Fully correct", className: "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200" },
  mostly_correct: { text: "Mostly correct", className: "bg-lime-100 text-lime-900 dark:bg-lime-950 dark:text-lime-200" },
  partially_correct: { text: "Partly correct", className: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200" },
  incorrect: { text: "Incorrect", className: "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-200" },
  not_attempted: { text: "Not attempted", className: "bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200" },
};

const BASIS_TEXT: Record<string, string> = {
  official: "Marked against the official Pearson mark scheme.",
  ai_generated: "Marked against the AI-written mark scheme for this AI practice question. That scheme is not official.",
  user: "Marked against the mark scheme you wrote for this question.",
  printed_scheme: "Marked against the mark scheme printed in the set from Physics & Maths Tutor.",
  worked_solution: "Marked against the worked solution in the MadAsMaths booklet. The booklet prints no marks, so the AI chose the total. It is not an official mark scheme.",
  general_criteria: "No mark scheme was available, so this was marked against general criteria for the unit. Treat the marks as a rough guide.",
};

function List({ items, empty }: { items: string[]; empty?: string }) {
  if (!items.length) return <p className="text-sm text-slate-500">{empty ?? "None."}</p>;
  return (
    <ul className="list-disc space-y-1 pl-5 text-sm">
      {items.map((x, i) => (
        <li key={i}>
          <Markdown inline>{x}</Markdown>
        </li>
      ))}
    </ul>
  );
}

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-slate-100 pt-4 dark:border-slate-800">
      <h3 className="mb-2 flex items-baseline gap-2 text-sm font-semibold">
        <span className="text-xs tabular-nums text-slate-400">{n}</span>
        {title}
      </h3>
      {children}
    </section>
  );
}

/** The marking result in ten parts, labelled as AI feedback, with the official scheme viewable separately. */
export function Feedback({ marking, questionId }: { marking: Marking; questionId: string }) {
  const f = marking.feedback as unknown as MarkingFeedback;
  const result = RESULT_LABELS[f.resultLabel] ?? { text: f.resultLabel, className: "bg-slate-100" };
  const [showModel, setShowModel] = useState(false);
  const [showScheme, setShowScheme] = useState(false);
  const detail = useQuery({ queryKey: ["question", questionId], queryFn: () => api.get<QuestionDetail>(`/api/questions/${questionId}`), enabled: marking.markSchemeBasis === "official" });
  const ms = detail.data?.markScheme;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <AiLabel model={marking.model} what="AI-generated feedback" />
        <span className="text-xs text-slate-500">{fmtDateTime(marking.createdAt)}</span>
      </div>
      <Notice tone="ai">
        {marking.markSchemeBasis === "worked_solution"
          ? "This is AI-generated feedback, not official examiner marking. The total is the AI's estimate of what an exam would give the question."
          : "This is AI-generated feedback, not official examiner marking. Pearson's examiners may award marks differently."}
      </Notice>

      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
          <div className="text-xs text-slate-500">1 · Marks available</div>
          <div className="text-2xl font-semibold tabular-nums">{marking.marksAvailable}</div>
        </div>
        <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800/60">
          <div className="text-xs text-slate-500">2 · Marks awarded</div>
          <div className="text-2xl font-semibold tabular-nums">{marking.marksAwarded}</div>
        </div>
        <div className={clsx("rounded-2xl p-3", result.className)}>
          <div className="text-xs opacity-80">3 · Result</div>
          <div className="text-lg font-semibold">{result.text}</div>
        </div>
      </div>
      {f.clamped && <p className="text-xs text-slate-500">The AI's total was adjusted to stay within the marks available.</p>}

      <div className={clsx("rounded-xl p-3 text-sm", marking.confidence === "high" ? "bg-slate-50 dark:bg-slate-800/60" : "bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100")}>
        <span className="font-medium">Confidence in this marking: {marking.confidence}.</span> {f.uncertainty || "No particular uncertainty was noted."}
      </div>

      <Section n={4} title="What was correct">
        <List items={f.whatWasCorrect} />
      </Section>
      <Section n={5} title="What was incorrect">
        <List items={f.whatWasIncorrect} />
      </Section>
      <Section n={6} title="Marks lost and why">
        {f.marksLost.length === 0 ? (
          <p className="text-sm text-slate-500">No marks lost.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {f.marksLost.map((m, i) => (
              <li key={i} className="flex gap-3">
                <span className="w-14 shrink-0 font-semibold tabular-nums text-rose-700 dark:text-rose-300">−{m.marks}</span>
                <span className="min-w-0 flex-1">
                  <Markdown inline>{m.reason}</Markdown>
                </span>
              </li>
            ))}
          </ul>
        )}
        {f.parts.length > 0 && (
          <details className="mt-3 rounded-xl border border-slate-200 p-3 text-sm dark:border-slate-700">
            <summary className="cursor-pointer font-medium">Mark by mark</summary>
            <div className="mt-2 space-y-3">
              {f.parts.map((p, i) => (
                <div key={i}>
                  <div className="font-medium">
                    {p.part || "Answer"}: {p.marksAwarded}/{p.marksAvailable}
                  </div>
                  <ul className="mt-1 space-y-0.5">
                    {p.awarded.map((a, j) => (
                      <li key={`a${j}`} className="flex gap-2">
                        <span className="w-16 shrink-0 font-mono text-emerald-700 dark:text-emerald-400">✓ {a.code}</span>
                        <span className="min-w-0 flex-1">
                          <Markdown inline>{a.reason}</Markdown>
                        </span>
                      </li>
                    ))}
                    {p.notAwarded.map((a, j) => (
                      <li key={`n${j}`} className="flex gap-2">
                        <span className="w-16 shrink-0 font-mono text-rose-700 dark:text-rose-400">✗ {a.code}</span>
                        <span className="min-w-0 flex-1">
                          <Markdown inline>{a.reason}</Markdown>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </details>
        )}
      </Section>
      <Section n={7} title="Criteria applied">
        <p className="mb-2 text-sm text-slate-600 dark:text-slate-400">{BASIS_TEXT[marking.markSchemeBasis] ?? marking.markSchemeBasis}</p>
        {f.levelAwarded && <p className="mb-2 text-sm font-medium">Level: {f.levelAwarded}</p>}
        <div className="text-sm">
          <Markdown>{f.criteriaApplied}</Markdown>
        </div>
        {marking.markSchemeBasis === "official" && (
          <div className="mt-3">
            <Button size="sm" icon={showScheme ? <EyeOff className="size-4" /> : <Eye className="size-4" />} onClick={() => setShowScheme((v) => !v)} disabled={!ms}>
              {showScheme ? "Hide the official mark scheme" : "View the official mark scheme"}
            </Button>
            {showScheme && ms && <PdfView className="mt-3" fileId={ms.fileId} pageStart={ms.pageStart} pageEnd={ms.pageEnd} height="60vh" label="Official mark scheme" />}
          </div>
        )}
      </Section>
      <Section n={8} title="How to improve">
        <List items={f.howToImprove} />
      </Section>
      <Section n={9} title="Model answer">
        {f.modelAnswer.trim() ? (
          <>
            <p className="mb-2 text-xs text-slate-500">Written by AI. It is not an official answer.</p>
            <Button size="sm" variant="ghost" icon={showModel ? <EyeOff className="size-4" /> : <Eye className="size-4" />} onClick={() => setShowModel((v) => !v)}>
              {showModel ? "Hide the model answer" : "Show the model answer"}
            </Button>
          </>
        ) : (
          <p className="text-sm text-slate-600 dark:text-slate-400">See the booklet's own worked solution.</p>
        )}
        {showModel && (
          <div className="mt-2 rounded-xl border border-violet-200 bg-violet-50/40 p-4 dark:border-violet-900 dark:bg-violet-950/30">
            <Markdown>{f.modelAnswer}</Markdown>
          </div>
        )}
      </Section>
      <Section n={10} title="Exam advice">
        <List items={f.examAdvice} />
      </Section>
    </div>
  );
}
