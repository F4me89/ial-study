import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import { ExternalLink, PenLine, Trash2, Upload } from "lucide-react";
import { findQuestions } from "@shared/booklet";
import { madBookletNamed, madBookletUrl, type MadBooklet } from "@shared/madasmaths";
import { api, qs } from "../../lib/api";
import { plural } from "../../lib/format";
import { LOCAL } from "../../lib/mode";
import { readLayouts } from "../../lib/pdf";
import { useUnitLookup } from "../../lib/queries";
import { useScreenContext } from "../../lib/store";
import type { BookletDetail, BookletQuestionState } from "../../lib/types";
import { SourceBadge, UnitTag } from "../../components/badges";
import { Button, Card, ConfirmButton, ErrorNote, LinkButton, Notice, PageHeader, PageLoading, ProgressBar, Spinner } from "../../components/ui";
import { STANDING_CLASS, standing, standingText } from "./status";

export function BookletPage() {
  const { name = "" } = useParams();
  const b = madBookletNamed(name);
  if (!b) {
    return (
      <div className="p-6">
        <p className="text-sm">The app does not list a booklet at this address.</p>
        <Link to="/subjects" className="mt-3 inline-block text-sm text-indigo-700 underline dark:text-indigo-300">
          Go to Subjects
        </Link>
      </div>
    );
  }
  return <Booklet key={b.file} b={b} />;
}

/** One booklet: downloads it, finds its questions, and shows how each one stands. */
function Booklet({ b }: { b: MadBooklet }) {
  const [search] = useSearchParams();
  const topicId = search.get("topic");
  const navigate = useNavigate();
  const qc = useQueryClient();
  const units = useUnitLookup();
  const key = ["booklet", b.file];
  const detail = useQuery({ queryKey: key, queryFn: () => api.get<BookletDetail>(`/api/booklet${qs({ file: b.file })}`) });
  const d = detail.data;
  useScreenContext({ screen: `MadAsMaths booklet: ${b.title}`, unitId: d?.unitId ?? null, topicId: d?.topicId ?? topicId });

  const show = (next: BookletDetail) => {
    qc.setQueryData(key, next);
    void qc.invalidateQueries({ queryKey: ["booklets"] });
  };
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [removed, setRemoved] = useState(false);
  const leaving = useRef(new AbortController());
  useEffect(() => {
    leaving.current = new AbortController();
    return () => leaving.current.abort();
  }, []);

  const download = useMutation({ mutationFn: () => api.post<BookletDetail>("/api/booklet/download", { file: b.file, topicId }), onSuccess: show });
  const upload = useMutation({
    mutationFn: (pdf: File) => {
      const form = new FormData();
      form.append("file", b.file);
      if (topicId) form.append("topicId", topicId);
      form.append("pdf", pdf, pdf.name);
      return api.upload<BookletDetail>("/api/booklet/upload", form);
    },
    onSuccess: (next) => {
      download.reset();
      show(next);
    },
  });
  const index = useMutation({
    mutationFn: async (fileId: string) => {
      const layouts = await readLayouts(fileId, (done, total) => setProgress({ done, total }), leaving.current.signal);
      return api.post<BookletDetail>("/api/booklet/index", {
        file: b.file,
        fileId,
        pages: layouts.map(({ width, height }) => ({ width, height })),
        questions: findQuestions(layouts),
      });
    },
    onSuccess: show,
    onSettled: () => setProgress(null),
  });
  const remove = useMutation({
    mutationFn: () => api.post<BookletDetail>("/api/booklet/remove", { file: b.file }),
    onSuccess: (next) => {
      setRemoved(true);
      show(next);
    },
  });

  // Opening the page fetches the booklet, then finds its questions. Each runs once; the buttons run them again.
  const stored = d?.stored;
  const ready = d?.ready;
  const fileId = d?.fileId;
  useEffect(() => {
    if (stored === false && !removed && download.isIdle) download.mutate();
    else if (stored && !ready && fileId && index.isIdle) index.mutate(fileId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stored, ready, fileId, removed]);

  if (detail.isLoading) return <PageLoading />;
  if (!d) return <ErrorNote className="m-6" error={detail.error} retry={() => void detail.refetch()} />;

  const unit = d.unitId ? units.get(d.unitId) : undefined;
  const open = (q?: BookletQuestionState) => navigate(`/workspace/${d.documentId}${qs({ q: q?.id })}`);
  const next = d.questions.find((q) => standing(q.latest) === "todo");
  const count = (s: string) => d.questions.filter((q) => standing(q.latest) === s).length;
  const marked = count("right") + count("partly") + count("wrong");
  const canWrite = d.stored && d.ready && d.documentId;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <PageHeader
        back={d.topicId ? { to: `/topics/${encodeURIComponent(d.topicId)}?tab=practice`, label: "Topic" } : { to: "/subjects", label: "Subjects" }}
        title={b.title}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            {unit && <UnitTag shortCode={unit.shortCode} subjectId={unit.subjectId} />}
            <SourceBadge source="madasmaths" />
            <span>by Dr Trifon Madas</span>
          </span>
        }
        actions={
          canWrite ? (
            <Button variant="primary" icon={<PenLine className="size-4" />} onClick={() => open(marked ? next : undefined)}>
              {marked ? "Continue" : "Start writing"}
            </Button>
          ) : undefined
        }
      />

      <div className="space-y-5">
        {download.isPending && (
          <Card>
            <Spinner label={`Downloading ${b.mb} MB from madasmaths.com`} />
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">This happens once. After that the booklet {LOCAL ? "is on your iPad and opens without internet" : "is kept in your app"}.</p>
          </Card>
        )}
        {(download.error || upload.error) && !download.isPending && (
          <Card title="The booklet could not be downloaded">
            <ErrorNote error={upload.error ?? download.error} />
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button variant="primary" onClick={() => download.mutate()}>
                Try again
              </Button>
              <a href={madBookletUrl(b)} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-medium dark:border-slate-700">
                <ExternalLink className="size-4" aria-hidden />
                Open on madasmaths.com
              </a>
              <PickPdf busy={upload.isPending} onPick={(f) => upload.mutate(f)} />
              {LOCAL && <LinkButton to="/settings">Set up downloads</LinkButton>}
            </div>
          </Card>
        )}
        {index.isPending && (
          <Card>
            <p className="mb-2 text-sm">Finding the questions, so each can be marked on its own.</p>
            <ProgressBar value={progress ? progress.done / progress.total : 0} label="Pages read" />
            {progress && (
              <p className="mt-1 text-xs text-slate-500 tabular-nums">
                Page {progress.done} of {progress.total}
              </p>
            )}
          </Card>
        )}
        {index.error && !index.isPending && (
          <Card title="The questions could not be found">
            <ErrorNote error={index.error} retry={() => d.fileId && index.mutate(d.fileId)} />
            <div className="mt-3">
              <PickPdf busy={upload.isPending} onPick={(f) => upload.mutate(f, { onSuccess: () => index.reset() })} />
            </div>
          </Card>
        )}
        {!d.stored && removed && !download.isPending && !download.error && (
          <Notice tone="info">
            The PDF is off this device. Your writing and marks are kept.{" "}
            <button type="button" className="font-medium underline" onClick={() => download.mutate()}>
              Download it again
            </button>
          </Notice>
        )}

        {d.questions.length > 0 && (
          <Card title={`Questions: ${marked} of ${d.questions.length} marked`}>
            <ProgressBar value={marked / d.questions.length} label="Questions marked" />
            <p className="my-3 text-sm text-slate-600 dark:text-slate-400">
              Tap a question to write under it. The printed answers are covered. When you finish one, tap Mark beside it: mark it yourself against the booklet's solution, or ask the AI. More stars means harder.
            </p>
            <Questions questions={d.questions} onOpen={open} disabled={!canWrite} />
            {marked > 0 && (
              <p className="mt-3 text-xs text-slate-500">
                {count("right")} right, {count("partly")} partly right, {count("wrong")} wrong.
              </p>
            )}
          </Card>
        )}

        {d.stored && (
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
            <span>
              Free for personal use from{" "}
              <a href={madBookletUrl(b)} target="_blank" rel="noreferrer" className="underline">
                madasmaths.com
              </a>
              . Not made by Pearson, and often harder than the exam.
            </span>
            <ConfirmButton icon={<Trash2 className="size-4" />} confirmLabel="Remove the PDF, keep my work" loading={remove.isPending} onConfirm={() => remove.mutate()}>
              Remove the PDF from this {LOCAL ? "iPad" : "app"} ({d.size ? Math.max(1, Math.round(d.size / 1e6)) : b.mb} MB)
            </ConfirmButton>
          </div>
        )}
        <ErrorNote error={remove.error} />
      </div>
    </div>
  );
}

function Questions({ questions, onOpen, disabled }: { questions: BookletQuestionState[]; onOpen: (q: BookletQuestionState) => void; disabled: boolean }) {
  const groups: { section: string | null; items: BookletQuestionState[] }[] = [];
  for (const q of questions) {
    const last = groups.at(-1);
    if (last && last.section === q.section) last.items.push(q);
    else groups.push({ section: q.section, items: [q] });
  }
  return (
    <div className="space-y-4">
      {groups.map((g, i) => (
        <section key={i} aria-label={g.section ?? "Questions"}>
          {g.section && <h3 className="mb-2 text-sm font-medium">{g.section}</h3>}
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2">
            {g.items.map((q) => {
              const s = standing(q.latest);
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onOpen(q)}
                    aria-label={`Question ${q.number}${q.stars ? `, difficulty ${q.stars}` : ""}: ${standingText(q.latest)}`}
                    className={clsx("flex min-h-14 w-full flex-col items-start justify-center rounded-xl border px-3 py-1.5 text-left text-sm disabled:opacity-60", STANDING_CLASS[s])}
                  >
                    <span className="flex w-full items-baseline justify-between gap-1">
                      <span className="font-semibold tabular-nums">{q.number}</span>
                      {q.stars && <span className="text-xs tracking-tight opacity-70">{q.stars}</span>}
                    </span>
                    <span className="text-xs">{s === "todo" ? "To do" : standingText(q.latest)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function PickPdf({ busy, onPick }: { busy: boolean; onPick: (f: File) => void }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button icon={<Upload className="size-4" />} loading={busy} onClick={() => input.current?.click()}>
        Upload the PDF
      </Button>
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        className="hidden"
        aria-label="The booklet's PDF"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) onPick(f);
        }}
      />
    </>
  );
}
