import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import clsx from "clsx";
import { Check, Eye, EyeOff, Keyboard, Loader2, Minus, RotateCcw, Sparkles, X } from "lucide-react";
import { SELF_MARK_LABELS, SELF_MARKS, type SelfMark } from "@shared/constants";
import { api, errorMessage } from "../../lib/api";
import { plural } from "../../lib/format";
import { useAiReady } from "../../lib/queries";
import { LOCAL } from "../../lib/mode";
import type { AttemptDetail } from "../../lib/types";
import { Markdown } from "../../components/Markdown";
import { StoredImage } from "../../components/StoredImage";
import { Button, Checkbox, ErrorNote, Modal, Notice, Spinner, Textarea } from "../../components/ui";
import { Feedback } from "../attempts/Feedback";
import { TranscriptionReview } from "../attempts/TranscriptionReview";
import { BOOKLET_WORDS, capital, sourceOf } from "./kinds";
import { hasPrintedSolution, solutionPictures, workingPictures, workingRegions, type BookletItem, type Paper } from "./pictures";
import type { Latest } from "./status";
import type { Answer, Marking } from "./useMarking";

interface Props {
  q: BookletItem;
  latest: Latest;
  marking: Marking;
  paper: () => Paper;
  /** The typed answer and choices, kept while the panel is closed. */
  answer: Answer;
  onAnswer: (a: Answer) => void;
  onClose: () => void;
}

/** Marking one booklet question: the student's working beside the booklet's solution or mark scheme. */
export function MarkPanel({ q, latest, marking, paper, answer, onAnswer, onClose }: Props) {
  const ai = useAiReady();
  const words = BOOKLET_WORDS[sourceOf(q)];
  const job = marking.jobs[q.id];
  const [again, setAgain] = useState(false);
  const attemptId = job ? job.attemptId : again ? null : (latest?.id ?? null);
  const detail = useQuery({ queryKey: ["attempt", attemptId], queryFn: () => api.get<AttemptDetail>(`/api/attempts/${attemptId}`), enabled: attemptId !== null });
  const [showSolution, setShowSolution] = useState(false);
  const [typing, setTyping] = useState(answer.typed.trim().length > 0);
  const self = useMutation({
    mutationFn: (mark: SelfMark) => marking.markMyself(q, mark, attemptId ? { attemptId } : answer),
    onSuccess: () => setAgain(false),
  });

  const busy = job && (job.step === "saving" || job.step === "reading" || job.step === "marking");
  const a = attemptId ? detail.data?.attempt : undefined;
  const isNew = attemptId === null && !busy;
  const written = isNew ? workingRegions(paper(), q).length > 0 : false;
  const canAskAi = ai.ready && (isNew ? written || answer.typed.trim().length > 0 : Boolean(a && (a.imageFileIds.length || a.typedAnswer)));
  const marked = a?.status === "marked";
  const reviewing = job?.step === "review" && a?.transcription != null;
  const feedback = useRef<HTMLElement>(null);
  const solution = hasPrintedSolution(q);
  const solutionOpen = solution && (showSolution || Boolean(marked));

  const askAi = () => {
    setAgain(false);
    if (isNew) marking.markWithAi(q, answer);
    else if (attemptId) marking.continueWithAi(q, attemptId);
  };

  return (
    <Modal open onClose={onClose} title={`Question ${q.questionNumber}${weightOf(q)}`} wide="extra">
      <div className="space-y-5">
        {marked && a && (
          <Result attempt={a} estimated={q.source === "madasmaths"}>
            {detail.data?.marking && (
              <Button size="sm" onClick={() => feedback.current?.scrollIntoView({ behavior: "smooth" })}>
                Read the feedback
              </Button>
            )}
          </Result>
        )}

        {reviewing && <Notice tone="warning">Check what the AI read. It marks only what you confirm.</Notice>}
        {busy && (
          <div className="flex items-start gap-3 rounded-xl bg-violet-50 p-4 text-sm text-violet-950 dark:bg-violet-950/40 dark:text-violet-100" role="status">
            <Loader2 className="mt-0.5 size-4 shrink-0 animate-spin" aria-hidden />
            <div>
              <p className="font-medium">{job.step === "saving" ? "Saving your answer." : job.step === "reading" ? "Reading your handwriting." : `Marking against ${words.solution}.`}</p>
              <p>This can take a minute or two. You can close this and carry on with the next question. The mark appears beside question {q.questionNumber}.</p>
            </div>
          </div>
        )}
        {job?.step === "failed" && (
          <div className="space-y-2">
            <ErrorNote error={job.error} />
            <div className="flex flex-wrap gap-2">
              {job.attemptId && (
                <Button size="sm" variant="primary" onClick={askAi}>
                  Try the AI again
                </Button>
              )}
              <Button size="sm" onClick={() => marking.dismiss(q.id)}>
                {job.attemptId ? "Mark it another way" : "Back to my answer"}
              </Button>
            </div>
          </div>
        )}

        <div className="grid gap-5 lg:grid-cols-2">
          <Column title={isNew ? "Your working" : "Your working, as handed in"}>
            {isNew ? (
              <>
                {written ? (
                  <Pictures key={`${q.id}${answer.whole}`} label="Your working" load={() => workingPictures(paper(), q, answer.whole)} />
                ) : (
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Nothing is written here yet. Write in the space under the question, type your answer below, or work on paper and mark it yourself.
                  </p>
                )}
                {written && <Checkbox label="Show the whole page (if your writing ran into another question)" checked={answer.whole} onChange={(whole) => onAnswer({ ...answer, whole })} />}
                {typing ? (
                  <Textarea rows={4} aria-label="Typed answer" placeholder="Type your answer. LaTeX maths such as $x^2$ is fine." value={answer.typed} onChange={(e) => onAnswer({ ...answer, typed: e.target.value })} />
                ) : (
                  <Button size="sm" variant="ghost" icon={<Keyboard className="size-4" />} onClick={() => setTyping(true)}>
                    Type an answer
                  </Button>
                )}
              </>
            ) : a ? (
              <HandedIn attempt={a} />
            ) : (
              <Spinner label={busy ? "Saving" : "Loading"} />
            )}
          </Column>

          <Column
            title={reviewing ? "What the AI read" : capital(words.solution)}
            action={
              solution &&
              !marked &&
              !reviewing && (
                <Button size="sm" icon={showSolution ? <EyeOff className="size-4" /> : <Eye className="size-4" />} onClick={() => setShowSolution((v) => !v)}>
                  {showSolution ? "Hide" : words.showSolution}
                </Button>
              )
            }
          >
            {reviewing ? (
              <TranscriptionReview attemptId={a.id} transcription={a.transcription!} confirmed={false} confirmLabel="This is what I wrote. Mark it" onConfirmed={() => marking.continueWithAi(q, a.id)} />
            ) : !solution ? (
              <p className="text-sm text-slate-600 dark:text-slate-400">{words.noSolution} If you ask the AI, it works the question out itself before marking.</p>
            ) : solutionOpen ? (
              <Pictures key={q.id} label={capital(words.solution)} load={() => solutionPictures(paper(), q)} />
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-400">Finish your answer first, then compare it with {words.solution}.</p>
            )}
          </Column>
        </div>

        {!busy && job?.step !== "review" && (
          <section className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div>
              <h3 className="mb-2 text-sm font-semibold">{marked && a?.selfMark ? "Change your mark" : "Mark it yourself"}</h3>
              <SelfMarkButtons value={a?.selfMark ?? null} disabled={self.isPending || (attemptId !== null && !a)} onPick={(m) => self.mutate(m)} />
              <ErrorNote error={self.error} className="mt-2" />
            </div>
            {!detail.data?.marking && (
              <div>
                <Button variant="primary" icon={<Sparkles className="size-4" />} disabled={!canAskAi} onClick={askAi}>
                  {marked ? "Ask the AI too" : "AI marks it"}
                </Button>
                <p className="mt-1 text-xs text-slate-500">
                  {!ai.ready
                    ? `AI marking needs an Anthropic API key${LOCAL ? ", which you add in Settings" : " on the server"}.`
                    : canAskAi
                      ? `It reads your handwriting, you check what it read, then it marks it against ${words.solution}. This uses a few cents of your API credit.`
                      : isNew
                        ? "Write or type an answer first."
                        : "There was no writing or typed answer with this mark, so there is nothing for the AI to read."}
                </p>
              </div>
            )}
            {a && (
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  icon={<RotateCcw className="size-4" />}
                  onClick={() => {
                    setAgain(true);
                    setShowSolution(false);
                    onAnswer({ typed: "", whole: false });
                    setTyping(false);
                  }}
                >
                  {marked ? "I tried it again" : "Use what I have written since instead"}
                </Button>
                <Link to={`/questions/${q.id}`} className="text-sm underline">
                  All my tries
                </Link>
              </div>
            )}
          </section>
        )}

        {detail.data?.marking && (
          <section ref={feedback} className="border-t border-slate-100 pt-4 dark:border-slate-800">
            <Feedback marking={detail.data.marking} questionId={q.id} />
          </section>
        )}
      </div>
    </Modal>
  );
}

/** What follows a question's number: its marks, or a MadAsMaths booklet's stars. */
const weightOf = (q: BookletItem) => (q.source === "topical" ? ` (${plural(q.marks, "mark")})` : q.layout.stars ? ` (${q.layout.stars})` : "");

const SELF_STYLE: Record<SelfMark, { icon: ReactNode; on: string }> = {
  right: { icon: <Check className="size-4" aria-hidden />, on: "border-emerald-500 bg-emerald-100 text-emerald-950 dark:bg-emerald-900 dark:text-emerald-50" },
  partly: { icon: <Minus className="size-4" aria-hidden />, on: "border-amber-500 bg-amber-100 text-amber-950 dark:bg-amber-900 dark:text-amber-50" },
  wrong: { icon: <X className="size-4" aria-hidden />, on: "border-rose-500 bg-rose-100 text-rose-950 dark:bg-rose-900 dark:text-rose-50" },
};

export function SelfMarkButtons({ value, disabled, onPick }: { value: SelfMark | null; disabled?: boolean; onPick: (m: SelfMark) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Your mark">
      {SELF_MARKS.map((m) => (
        <button
          key={m}
          type="button"
          disabled={disabled}
          aria-pressed={value === m}
          onClick={() => onPick(m)}
          className={clsx(
            "inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium disabled:opacity-50",
            value === m ? SELF_STYLE[m].on : "border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800",
          )}
        >
          {SELF_STYLE[m].icon}
          {SELF_MARK_LABELS[m]}
        </button>
      ))}
    </div>
  );
}

/** Both marks when there are two, and which of them counts. `estimated`: the paper prints no total, so the AI chose it. */
export function Result({ attempt: a, estimated, children }: { attempt: AttemptDetail["attempt"]; estimated: boolean; children?: ReactNode }) {
  const both = a.selfMark != null && a.marksAwarded != null;
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
      {a.selfMark && (
        <span>
          You marked it <strong>{SELF_MARK_LABELS[a.selfMark].toLowerCase()}</strong>
        </span>
      )}
      {a.marksAwarded != null && a.marksAvailable != null && (
        <span>
          The AI gave{" "}
          <strong>
            {a.marksAwarded} out of {a.marksAvailable}
          </strong>
          {estimated && <span className="text-slate-500"> (the AI chose the total)</span>}
        </span>
      )}
      {both && <span className="text-slate-500">{a.markedBy === "student" ? "Yours is newer, so it counts" : "The AI's is newer, so it counts"} towards your progress.</span>}
      {children}
    </div>
  );
}

function HandedIn({ attempt: a }: { attempt: AttemptDetail["attempt"] }) {
  if (!a.imageFileIds.length && !a.typedAnswer) return <p className="text-sm text-slate-600 dark:text-slate-400">You marked this without writing in the app.</p>;
  return (
    <>
      {a.imageFileIds.map((id, i) => (
        <StoredImage key={id} fileId={id} alt={`Your working, part ${i + 1}`} className="w-full rounded-lg border border-slate-200 bg-white dark:border-slate-700" />
      ))}
      {a.typedAnswer && (
        <div className="rounded-xl bg-slate-50 p-3 text-sm dark:bg-slate-800/60">
          <Markdown>{a.typedAnswer}</Markdown>
        </div>
      )}
    </>
  );
}

function Column({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="min-w-0 space-y-3" aria-label={title}>
      <div className="flex min-h-9 items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Pictures cut from the booklet's pages, drawn when shown and freed when hidden. */
function Pictures({ label, load }: { label: string; load: () => Promise<HTMLCanvasElement[]> }) {
  const box = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<{ drawing: boolean; error: string | null }>({ drawing: true, error: null });
  useEffect(() => {
    let alive = true;
    let drawn: HTMLCanvasElement[] = [];
    load().then(
      (canvases) => {
        drawn = canvases;
        if (!alive) return free();
        for (const [i, c] of canvases.entries()) {
          c.className = "block max-w-full rounded-lg border border-slate-200 bg-white dark:border-slate-700";
          c.setAttribute("role", "img");
          c.setAttribute("aria-label", canvases.length > 1 ? `${label}, part ${i + 1} of ${canvases.length}` : label);
        }
        box.current?.replaceChildren(...canvases);
        setState({ drawing: false, error: null });
      },
      (err) => alive && setState({ drawing: false, error: errorMessage(err) }),
    );
    const free = () => {
      for (const c of drawn) {
        c.width = 0;
        c.height = 0;
      }
    };
    return () => {
      alive = false;
      free();
    };
    // Drawn once for each question: the parent changes the key when the picture should change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      {state.drawing && <Spinner label="Drawing" />}
      {state.error && <ErrorNote error={state.error} />}
      <div ref={box} className="space-y-3" />
    </>
  );
}
