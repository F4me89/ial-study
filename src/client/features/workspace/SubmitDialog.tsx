import { useMemo, useState } from "react";
import { Link } from "react-router";
import { CheckCircle2, ClipboardCheck, Send } from "lucide-react";
import { api, errorMessage, uploadFile } from "../../lib/api";
import type { PDFDocumentProxy } from "../../lib/pdf";
import { waitForSync } from "../../lib/sync";
import { marks, plural, relative } from "../../lib/format";
import { Button, ErrorNote, Field, LinkButton, Modal, Notice, Select, Spinner, Textarea } from "../../components/ui";
import type { LocalPage } from "../../lib/db";
import { planAnswers, questionLabel, readyToSubmit, suggestedQuestion, type AnswerPlan, type DocAttempt, type DocQuestion } from "./answers";
import { canvasToJpeg, drawPage, IMAGE_WIDTH_PX } from "./rasterise";
import type { useInkDocument } from "./useInkDocument";

interface Common {
  documentId: string;
  /** What the finish button is called: "Finish paper" or "Finish". */
  finishLabel: string;
  questions: DocQuestion[];
  pages: LocalPage[];
  paperFileId: string | null;
  attempts: DocAttempt[];
  strokes: ReturnType<typeof useInkDocument>["strokes"];
  getStrokes: ReturnType<typeof useInkDocument>["getStrokes"];
  pdfFor: (page: LocalPage) => Promise<PDFDocumentProxy | null>;
  elapsed: () => number;
  onClose: () => void;
  /** Answers were handed in. The document is still open. */
  onSubmitted: (attempts: DocAttempt[]) => void;
}

const MAX_IMAGES_PER_ANSWER = 20;
const NO_STROKES: never[] = [];

interface Chosen {
  q: DocQuestion;
  /** Pages of the question, and the ones whose picture is sent. */
  pages: LocalPage[];
  images: LocalPage[];
  typed: string;
}

interface SubmitResult {
  attempts: DocAttempt[];
  examConditionsKept: boolean;
}

/**
 * Hands in answers: waits until every stroke is on the server, draws each page that has writing
 * into an image, uploads the images and creates one attempt per question. The images are the
 * answer as handed in, so writing more afterwards does not change it.
 */
async function submitAnswers(p: Common, chosen: Chosen[], step: (text: string) => void): Promise<SubmitResult> {
  step("Saving your writing");
  if (!(await waitForSync(p.documentId, 30000))) {
    throw new Error(
      navigator.onLine
        ? "Some of your writing has not reached the server yet. It is safe on this device. Try again in a moment."
        : "You are offline. Your writing is safe on this device; connect to the internet to submit.",
    );
  }
  const imageIds = new Map<string, string>();
  const toDraw = [...new Map(chosen.flatMap((x) => x.images.slice(0, MAX_IMAGES_PER_ANSWER)).map((page) => [page.id, page])).values()];
  let n = 0;
  for (const page of toDraw) {
    n++;
    step(`Preparing page images (${n} of ${toDraw.length})`);
    const canvas = await drawPage(page, p.getStrokes(page.id), IMAGE_WIDTH_PX, await p.pdfFor(page));
    const f = await uploadFile(await canvasToJpeg(canvas), `${page.label ?? "page"}.jpg`);
    imageIds.set(page.id, f.id);
  }
  step("Submitting");
  const res = await api.post<{ attemptIds: string[]; attempts: DocAttempt[]; examConditionsKept: boolean }>(`/api/documents/${p.documentId}/submit`, {
    answers: chosen.map((x) => ({
      questionId: x.q.id,
      pageIds: x.pages.map((page) => page.id),
      imageFileIds: x.images
        .slice(0, MAX_IMAGES_PER_ANSWER)
        .map((page) => imageIds.get(page.id))
        .filter((id): id is string => Boolean(id)),
      typedAnswer: x.typed.trim() || null,
    })),
    timeSpentSec: p.elapsed(),
  });
  return { attempts: res.attempts, examConditionsKept: res.examConditionsKept };
}

/** Which shared pages the student left out of an answer, as "question:page". */
type LeftOut = Set<string>;
const leftOutKey = (q: string, page: string) => `${q}:${page}`;

function chosenPages(x: AnswerPlan, leftOut: LeftOut) {
  const out = (id: string) => leftOut.has(leftOutKey(x.q.id, id));
  return { pages: x.pages.filter((p) => !out(p.id)), images: x.inked.map((i) => i.page).filter((p) => !out(p.id)) };
}

function lastAnswer(a: DocAttempt) {
  return a.status === "marked" ? `Submitted ${relative(a.createdAt)}, ${marks(a.marksAwarded, a.marksAvailable)}` : `Submitted ${relative(a.createdAt)}, not marked yet`;
}

/** Ticks for the pages an answer shares with another question. */
function SharedPages({ x, leftOut, onChange, disabled }: { x: AnswerPlan; leftOut: LeftOut; onChange: (pageId: string, include: boolean) => void; disabled: boolean }) {
  const shared = x.inked.filter((i) => i.sharedWith.length > 0);
  if (!shared.length) return null;
  return (
    <div className="basis-full rounded-xl bg-amber-50 p-2 text-xs text-amber-900 dark:bg-amber-950 dark:text-amber-200">
      {shared.map(({ page, sharedWith }) => (
        <label key={page.id} className="flex min-h-9 items-center gap-2">
          <input type="checkbox" className="size-5 accent-indigo-600" disabled={disabled} checked={!leftOut.has(leftOutKey(x.q.id, page.id))} onChange={(e) => onChange(page.id, e.target.checked)} />
          <span>
            {page.label ?? "This page"} also has {sharedWith.map((q) => questionLabel(q).toLowerCase()).join(" and ")}. It holds writing for {questionLabel(x.q).toLowerCase()}.
          </span>
        </label>
      ))}
    </div>
  );
}

function Working({ step }: { step: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800" role="status">
      <Spinner />
      {step}
    </div>
  );
}

function usePlan({ questions, pages, paperFileId, attempts, strokes }: Common) {
  return useMemo(() => planAnswers(questions, pages, paperFileId, attempts, (id) => strokes[id] ?? NO_STROKES), [questions, pages, paperFileId, attempts, strokes]);
}

function useSharedPages() {
  const [leftOut, setLeftOut] = useState<LeftOut>(() => new Set());
  const include = (q: string, page: string, on: boolean) =>
    setLeftOut((s) => {
      const next = new Set(s);
      if (on) next.delete(leftOutKey(q, page));
      else next.add(leftOutKey(q, page));
      return next;
    });
  return { leftOut, include };
}

/** Hands in one question. The paper stays open. */
export function SubmitQuestionDialog(props: Common & { onPage: DocQuestion[] }) {
  const { questions, onPage, onClose, onSubmitted } = props;
  const plan = usePlan(props);
  const [id, setId] = useState(() => suggestedQuestion(plan, onPage));
  const { leftOut, include } = useSharedPages();
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [step, setStep] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ q: DocQuestion; attempt: DocAttempt } | null>(null);
  const busy = step !== null;
  const x = plan.find((p) => p.q.id === id);
  const text = (id && typed[id]) || "";
  const picked = x && chosenPages(x, leftOut);
  const ready = Boolean(picked?.images.length || text.trim());

  const submit = async () => {
    if (!x || !picked) return;
    setError(null);
    try {
      const res = await submitAnswers(props, [{ q: x.q, ...picked, typed: text }], setStep);
      onSubmitted(res.attempts);
      setDone({ q: x.q, attempt: res.attempts[0] });
    } catch (err) {
      setError(errorMessage(err));
    }
    setStep(null);
  };

  if (done) {
    return (
      <Modal
        open
        onClose={onClose}
        title={`${questionLabel(done.q)} submitted`}
        footer={
          <>
            <Button onClick={onClose}>Keep writing</Button>
            <LinkButton variant="primary" icon={<ClipboardCheck className="size-4" />} to={`/attempts/${done.attempt.id}?mark=1`}>
              Check and mark it
            </LinkButton>
          </>
        }
      >
        <p className="flex items-start gap-2 text-sm">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden />
          Your answer is saved as you wrote it. The rest of your work is still open, and you can mark this answer now or later.
        </p>
      </Modal>
    );
  }
  return (
    <Modal
      open
      onClose={() => !busy && onClose()}
      title="Submit one question"
      footer={
        <>
          <Button onClick={onClose} disabled={busy}>
            Keep writing
          </Button>
          <Button variant="primary" icon={<Send className="size-4" />} onClick={() => void submit()} loading={busy} disabled={!ready}>
            Submit {x ? questionLabel(x.q).toLowerCase() : ""}
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <Field label="Question">
          {(fieldId) => (
            <Select id={fieldId} value={id ?? ""} disabled={busy} onChange={(e) => setId(e.target.value)}>
              {questions.map((q) => (
                <option key={q.id} value={q.id}>
                  {questionLabel(q)}
                  {q.questionNumber && q.title ? `: ${q.title}` : ""}
                </option>
              ))}
            </Select>
          )}
        </Field>
        {x && (
          <>
            <p className="text-slate-600 dark:text-slate-400">
              {picked?.images.length ? `Writing on ${plural(picked.images.length, "page")}: ${picked.images.map((p) => p.label ?? "page").join(", ")}.` : "No writing for this question yet."}
              {picked && picked.images.length > MAX_IMAGES_PER_ANSWER ? ` Only the first ${MAX_IMAGES_PER_ANSWER} pages are sent.` : ""}
            </p>
            {x.last && (
              <Notice tone="info">
                {lastAnswer(x.last)}. {x.changed ? "You have written more since." : "Nothing new has been written since."} Submitting again adds a new answer and keeps the old one.
              </Notice>
            )}
            <SharedPages x={x} leftOut={leftOut} disabled={busy} onChange={(page, on) => include(x.q.id, page, on)} />
            {typing ? (
              <Textarea
                rows={4}
                disabled={busy}
                aria-label={`Typed answer for ${questionLabel(x.q)}`}
                placeholder="Type your answer. LaTeX maths such as $x^2$ is fine."
                value={text}
                onChange={(e) => setTyped((t) => ({ ...t, [x.q.id]: e.target.value }))}
              />
            ) : (
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => setTyping(true)}>
                Type an answer
              </Button>
            )}
          </>
        )}
        {step && <Working step={step} />}
        {error && <ErrorNote error={error} />}
      </div>
    </Modal>
  );
}

/** Hands in every answer still waiting, then locks the paper. */
export function FinishDialog(props: Common & { onFinished: (examConditionsKept: boolean) => void }) {
  const { documentId, finishLabel, paperFileId, onClose, onSubmitted, onFinished } = props;
  const plan = usePlan(props);
  const [chosen, setChosen] = useState<Set<string>>(() => new Set(plan.filter(readyToSubmit).map((x) => x.q.id)));
  const { leftOut, include } = useSharedPages();
  // Typed answers, for questions answered on the keyboard (alone or with handwriting).
  const [typed, setTyped] = useState<Record<string, string>>({});
  const [typing, setTyping] = useState<Set<string>>(() => new Set());
  const [step, setStep] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = step !== null;
  const hasTyped = (id: string) => Boolean(typed[id]?.trim());
  const answerable = (x: AnswerPlan) => chosenPages(x, leftOut).images.length > 0 || hasTyped(x.q.id);
  const selected = plan.filter((x) => chosen.has(x.q.id) && answerable(x));
  const left = plan.filter((x) => !x.last && !selected.includes(x));
  const unsure = plan.filter((x) => !x.last && x.onlyShared && !chosen.has(x.q.id));

  const finish = async () => {
    setError(null);
    try {
      let kept = false;
      if (selected.length) {
        const res = await submitAnswers(props, selected.map((x) => ({ q: x.q, ...chosenPages(x, leftOut), typed: typed[x.q.id] ?? "" })), setStep);
        // If locking fails, trying again must not hand these in twice.
        onSubmitted(res.attempts);
        setChosen(new Set());
        kept = res.examConditionsKept;
      }
      setStep("Finishing");
      await waitForSync(documentId, 5000);
      await api.post(`/api/documents/${documentId}/finish`);
      onFinished(kept);
    } catch (err) {
      setError(errorMessage(err));
      setStep(null);
    }
  };

  return (
    <Modal
      open
      onClose={() => !busy && onClose()}
      title={finishLabel}
      wide
      footer={
        <>
          <Button onClick={onClose} disabled={busy}>
            Keep writing
          </Button>
          <Button variant="primary" icon={<Send className="size-4" />} onClick={() => void finish()} loading={busy}>
            {selected.length ? `Submit ${plural(selected.length, "answer")} and finish` : "Finish"}
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-sm">
        <p>
          Finishing submits the answers ticked below and locks your writing. You can reopen it later. Marking is AI-generated feedback, not official examiner marking.
        </p>
        <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-700">
          {plan.map((x) => {
            const { q, inked, last } = x;
            const can = answerable(x);
            return (
              <li key={q.id} className="flex flex-wrap items-center gap-3 px-3 py-2">
                <input
                  type="checkbox"
                  className="size-5 accent-indigo-600"
                  checked={chosen.has(q.id) && can}
                  disabled={busy || !can}
                  onChange={(e) =>
                    setChosen((s) => {
                      const next = new Set(s);
                      if (e.target.checked) next.add(q.id);
                      else next.delete(q.id);
                      return next;
                    })
                  }
                  aria-label={`Submit ${questionLabel(q)}${q.questionNumber && q.title ? `: ${q.title}` : ""}`}
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium">
                    {questionLabel(q)}
                    {q.questionNumber && q.title && <span className="font-normal text-slate-500"> · {q.title}</span>}
                  </div>
                  <div className="text-xs text-slate-500">
                    {q.marks ? `${plural(q.marks, "mark")} · ` : ""}
                    {last ? `${lastAnswer(last)}${x.changed ? ". New writing since" : ""}` : inked.length ? `writing on ${plural(inked.length, "page")}` : hasTyped(q.id) ? "typed answer" : "no writing yet"}
                    {!last && inked.length > 0 && hasTyped(q.id) ? " and a typed answer" : ""}
                    {inked.length > MAX_IMAGES_PER_ANSWER ? `. Only the first ${MAX_IMAGES_PER_ANSWER} pages are sent.` : ""}
                  </div>
                </div>
                {last && (
                  <Link to={`/attempts/${last.id}`} className="text-xs font-medium text-indigo-700 underline dark:text-indigo-300">
                    See it
                  </Link>
                )}
                {!typing.has(q.id) && (
                  <Button size="sm" variant="ghost" disabled={busy} onClick={() => setTyping((s) => new Set(s).add(q.id))}>
                    Type an answer
                  </Button>
                )}
                {typing.has(q.id) && (
                  <Textarea
                    className="basis-full"
                    rows={4}
                    disabled={busy}
                    aria-label={`Typed answer for ${questionLabel(q)}`}
                    placeholder="Type your answer. LaTeX maths such as $x^2$ is fine."
                    value={typed[q.id] ?? ""}
                    onChange={(e) => {
                      const v = e.target.value;
                      setTyped((t) => ({ ...t, [q.id]: v }));
                      if (v.trim()) setChosen((s) => new Set(s).add(q.id));
                    }}
                  />
                )}
                {chosen.has(q.id) && <SharedPages x={x} leftOut={leftOut} disabled={busy} onChange={(page, on) => include(q.id, page, on)} />}
              </li>
            );
          })}
        </ul>
        {paperFileId && unsure.length > 0 && (
          <Notice tone="warning">
            {unsure.map((x) => questionLabel(x.q)).join(", ")}: the only writing is on a page shared with another question. Tick {unsure.length === 1 ? "it" : "them"} if that writing is your answer.
          </Notice>
        )}
        {left.length > 0 && left.length < plan.length && <p className="text-xs text-slate-500">{plural(left.length, "question")} will be left unanswered.</p>}
        {step && <Working step={step} />}
        {error && <ErrorNote error={error} />}
      </div>
    </Modal>
  );
}
