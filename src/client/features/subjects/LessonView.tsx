import { useState } from "react";
import { ChevronRight, Eye, Lightbulb } from "lucide-react";
import type { LessonRecord } from "../../lib/types";
import { fmtDate } from "../../lib/format";
import { AiLabel } from "../../components/badges";
import { Markdown } from "../../components/Markdown";
import { Button, Notice, Textarea } from "../../components/ui";

/** An AI-written lesson: explanation, worked examples revealed step by step, and check questions. */
export function LessonView({ lesson }: { lesson: LessonRecord }) {
  const c = lesson.content;
  return (
    <article className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <AiLabel what="AI-written lesson" model={lesson.model} />
        <span className="text-xs text-slate-500">Written {fmtDate(lesson.createdAt)}. An independent explanation, not Pearson material: check details against your textbook and the specification.</span>
      </div>

      <section>
        <Markdown className="text-base">{c.overview}</Markdown>
        {c.prerequisites.length > 0 && (
          <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
            <span className="font-semibold">You need first: </span>
            {c.prerequisites.join("; ")}
          </div>
        )}
      </section>

      {c.sections.map((s, i) => (
        <section key={i}>
          <h3 className="mb-2 text-lg font-semibold">{s.heading}</h3>
          <Markdown>{s.bodyMd}</Markdown>
        </section>
      ))}

      {c.workedExamples.length > 0 && (
        <section>
          <h3 className="mb-3 text-lg font-semibold">Worked examples</h3>
          <div className="space-y-4">
            {c.workedExamples.map((ex, i) => (
              <WorkedExample key={i} index={i + 1} example={ex} />
            ))}
          </div>
        </section>
      )}

      {c.keyTerms.length > 0 && (
        <section>
          <h3 className="mb-2 text-lg font-semibold">Key terms</h3>
          <dl className="grid gap-2 sm:grid-cols-2">
            {c.keyTerms.map((k) => (
              <div key={k.term} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                <dt className="font-semibold">{k.term}</dt>
                <dd className="text-sm">
                  <Markdown>{k.definition}</Markdown>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {c.commonMistakes.length > 0 && (
        <section>
          <h3 className="mb-2 text-lg font-semibold">Common mistakes</h3>
          <ul className="space-y-1.5">
            {c.commonMistakes.map((m, i) => (
              <li key={i} className="rounded-lg bg-rose-50 px-3 py-2 text-sm dark:bg-rose-950/40">
                <Markdown inline>{m}</Markdown>
              </li>
            ))}
          </ul>
        </section>
      )}

      {c.examTips.length > 0 && (
        <section>
          <h3 className="mb-2 text-lg font-semibold">Exam technique</h3>
          <ul className="space-y-1.5">
            {c.examTips.map((m, i) => (
              <li key={i} className="rounded-lg bg-sky-50 px-3 py-2 text-sm dark:bg-sky-950/40">
                <Markdown inline>{m}</Markdown>
              </li>
            ))}
          </ul>
        </section>
      )}

      {c.checkQuestions.length > 0 && (
        <section>
          <h3 className="mb-1 text-lg font-semibold">Check your understanding</h3>
          <p className="mb-3 text-sm text-slate-600 dark:text-slate-400">Answer each one before you look. Use the hint if you are stuck.</p>
          <div className="space-y-4">
            {c.checkQuestions.map((cq, i) => (
              <CheckQuestion key={i} index={i + 1} q={cq} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

function WorkedExample({ index, example }: { index: number; example: LessonRecord["content"]["workedExamples"][number] }) {
  const [shown, setShown] = useState(0);
  const done = shown >= example.steps.length;
  return (
    <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
      <div className="mb-2 text-sm font-semibold text-slate-500">
        Example {index}: {example.title}
      </div>
      <Markdown>{example.problemMd}</Markdown>
      <ol className="mt-3 space-y-2">
        {example.steps.slice(0, shown).map((s, i) => (
          <li key={i} className="flex gap-3 rounded-lg bg-slate-50 p-2 dark:bg-slate-800/60">
            <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-semibold text-white">{i + 1}</span>
            <Markdown className="min-w-0 flex-1">{s}</Markdown>
          </li>
        ))}
      </ol>
      {done ? (
        <div className="mt-3 rounded-lg border-l-4 border-emerald-500 bg-emerald-50 p-3 dark:bg-emerald-950/40">
          <Markdown>{example.answerMd}</Markdown>
        </div>
      ) : (
        <div className="mt-3 flex gap-2">
          <Button size="sm" icon={<ChevronRight className="size-4" />} onClick={() => setShown((n) => n + 1)}>
            {shown === 0 ? "Show the first step" : "Next step"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setShown(example.steps.length)}>
            Show all
          </Button>
        </div>
      )}
    </div>
  );
}

function CheckQuestion({ index, q }: { index: number; q: LessonRecord["content"]["checkQuestions"][number] }) {
  const [answer, setAnswer] = useState("");
  const [hint, setHint] = useState(false);
  const [reveal, setReveal] = useState(false);
  return (
    <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-700">
      <div className="mb-1 text-sm font-semibold text-slate-500">Question {index}</div>
      <Markdown>{q.questionMd}</Markdown>
      <Textarea className="mt-3" rows={2} placeholder="Your answer (for yourself; not saved)" value={answer} onChange={(e) => setAnswer(e.target.value)} />
      <div className="mt-2 flex flex-wrap gap-2">
        {!hint && q.hint && (
          <Button size="sm" variant="ghost" icon={<Lightbulb className="size-4" />} onClick={() => setHint(true)}>
            Hint
          </Button>
        )}
        {!reveal && (
          <Button size="sm" icon={<Eye className="size-4" />} onClick={() => setReveal(true)}>
            Show answer
          </Button>
        )}
      </div>
      {hint && (
        <Notice tone="info" className="mt-2">
          <Markdown>{q.hint}</Markdown>
        </Notice>
      )}
      {reveal && (
        <div className="mt-2 rounded-lg border-l-4 border-emerald-500 bg-emerald-50 p-3 dark:bg-emerald-950/40">
          <Markdown>{q.answerMd}</Markdown>
        </div>
      )}
    </div>
  );
}
