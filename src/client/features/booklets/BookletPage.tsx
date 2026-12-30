import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import { ExternalLink, PenLine, Trash2, Upload } from "lucide-react";
import { findQuestions } from "@shared/booklet";
import { api, ApiError, qs } from "../../lib/api";
import { plural } from "../../lib/format";
import { LOCAL } from "../../lib/mode";
import { readLayouts } from "../../lib/pdf";
import { useUnitLookup } from "../../lib/queries";
import { useScreenContext } from "../../lib/store";
import type { BookletDetail, BookletQuestionState } from "../../lib/types";
import { SourceBadge, UnitTag } from "../../components/badges";
import { Button, Card, ConfirmButton, ErrorNote, LinkButton, Notice, PageHeader, PageLoading, ProgressBar, Spinner } from "../../components/ui";
import { BOOKLET_WORDS, bookletFile } from "./kinds";
import { STANDING_CLASS, standing, standingText } from "./status";

export function BookletPage() {
  const { name = "" } = useParams();
  return <Booklet key={name} file={bookletFile(name)} />;
}

/** One booklet: downloads it, finds its questions, and shows how each one stands. */
function Booklet({ file }: { file: string }) {
  const [search] = useSearchParams();
  const topicId = search.get("topic");
  const navigate = useNavigate();
  const qc = useQueryClient();
  const units = useUnitLookup();
  const key = ["booklet", file, topicId];
  const detail = useQuery({ queryKey: key, queryFn: () => api.get<BookletDetail>(`/api/booklet${qs({ file, topicId })}`) });
  const d = detail.data;
  const isSet = d?.source === "topical";
  const words = BOOKLET_WORDS[d?.source ?? "madasmaths"];
  useScreenContext({ screen: d ? `${words.kind}: ${d.title}` : "Booklet", unitId: d?.unitId ?? null, topicId: d?.topicId ?? topicId });

  const show = (next: BookletDetail) => {
    qc.setQueryData(key, next);
    void qc.invalidateQueries({ queryKey: ["booklets"] });
    void qc.invalidateQueries({ queryKey: ["topical"] });
  };
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [removed, setRemoved] = useState(false);
  const leaving = useRef(new AbortController());
  useEffect(() => {
    leaving.current = new AbortController();
    return () => leaving.current.abort();
  }, []);

  const download = useMutation({
    mutationFn: () => api.post<BookletDetail>("/api/booklet/download", { file, topicId }),
    // The message about an earlier upload would hide how this download went.
    onMutate: () => upload.reset(),
    onSuccess: show,
    // One of a set's two PDFs may have arrived.
    onError: () => void detail.refetch(),
  });
  const upload = useMutation({
    mutationFn: async (pdfs: File[]) => {
      let next: BookletDetail | undefined;
      for (const pdf of pdfs) {
        const form = new FormData();
        form.append("file", file);
        if (topicId) form.append("topicId", topicId);
        form.append("pdf", pdf, pdf.name);
        next = await api.upload<BookletDetail>("/api/booklet/upload", form);
        show(next);
      }
      return next;
    },
    onSuccess: (next) => {
      if (next?.stored) download.reset();
    },
  });
  const index = useMutation({
    mutationFn: async (fileId: string) => {
      const layouts = await readLayouts(fileId, (done, total) => setProgress({ done, total }), leaving.current.signal);
      return api.post<BookletDetail>("/api/booklet/index", {
        file,
        fileId,
        pages: layouts.map(({ width, height }) => ({ width, height })),
        questions: findQuestions(layouts),
      });
    },
    onSuccess: show,
    onSettled: () => setProgress(null),
  });
  const remove = useMutation({
    mutationFn: () => api.post<BookletDetail>("/api/booklet/remove", { file, topicId }),
    onSuccess: (next) => {
      setRemoved(true);
      show(next);
    },
  });

  // Opening the page fetches the booklet, then finds its questions. Each runs once; the buttons run them again.
  // The app knows where the questions of a set are, so there the same request does both.
  const stored = d?.stored;
  const ready = d?.ready;
  const fileId = d?.fileId;
  useEffect(() => {
    if (stored === false && !removed && download.isIdle) download.mutate();
    else if (stored && !ready && isSet && download.isIdle) download.mutate();
    else if (stored && !ready && !isSet && fileId && index.isIdle) index.mutate(fileId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stored, ready, fileId, removed]);

  if (detail.isLoading) return <PageLoading />;
  if (!d && detail.error instanceof ApiError && detail.error.status === 404) {
    return (
      <div className="p-6">
        <p className="text-sm">The app does not list a booklet at this address.</p>
        <Link to="/topics" className="mt-3 inline-block text-sm text-indigo-700 underline dark:text-indigo-300">
          Go to Topics
        </Link>
      </div>
    );
  }
  if (!d) return <ErrorNote className="m-6" error={detail.error} retry={() => void detail.refetch()} />;

  const unit = d.unitId ? units.get(d.unitId) : undefined;
  const open = (q?: BookletQuestionState) => navigate(`/workspace/${d.documentId}${qs({ q: q?.id, topic: isSet ? topicId : null })}`);
  const mine = d.questions.filter((q) => q.here);
  const next = [...mine, ...d.questions].find((q) => standing(q.latest) === "todo");
  const count = (s: string) => d.questions.filter((q) => standing(q.latest) === s).length;
  const marked = count("right") + count("partly") + count("wrong");
  const canWrite = d.stored && d.ready && d.documentId;
  const missing = d.pdfs.filter((p) => !p.stored);
  // A set is a question paper and a mark scheme, or one PDF with both.
  const several = d.pdfs.length > 1;
  const pdfWord = several ? "the PDFs" : "the PDF";

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6">
      <PageHeader
        back={d.topicId ? { to: `/topics/${encodeURIComponent(d.topicId)}?tab=questions`, label: "Topic" } : { to: "/topics", label: "Topics" }}
        title={d.title}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            {unit && <UnitTag shortCode={unit.shortCode} subjectId={unit.subjectId} />}
            <SourceBadge source={d.source} />
            <span>{words.by}</span>
          </span>
        }
        actions={
          canWrite ? (
            <Button variant="primary" icon={<PenLine className="size-4" />} onClick={() => open(marked || isSet ? next : undefined)}>
              {marked ? "Continue" : "Start writing"}
            </Button>
          ) : undefined
        }
      />

      <div className="space-y-5">
        {download.isPending && (
          <Card>
            <Spinner label={`Downloading ${d.mb} MB from ${words.site}`} />
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">This happens once. After that the {words.noun} {LOCAL ? "is on your iPad and opens without internet" : "is kept in your app"}.</p>
          </Card>
        )}
        {(download.error || upload.error) && !download.isPending && (
          <Card title={`The ${words.noun} could not be downloaded`}>
            <ErrorNote error={upload.error ?? download.error} />
            {missing.length > 0 && missing.length < d.pdfs.length && <p className="mt-2 text-sm">Still needed: the {missing.map((p) => p.name).join(" and the ")}.</p>}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button variant="primary" onClick={() => download.mutate()}>
                Try again
              </Button>
              {(missing.length ? missing : d.pdfs).map((p) => (
                <a key={p.url} href={p.url} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-medium dark:border-slate-700">
                  <ExternalLink className="size-4" aria-hidden />
                  Open {isSet ? `the ${p.name}` : `on ${words.site}`}
                </a>
              ))}
              <PickPdf several={several} busy={upload.isPending} onPick={(files) => upload.mutate(files)} />
              {LOCAL && !isSet && <LinkButton to="/settings">Set up downloads</LinkButton>}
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
              <PickPdf busy={upload.isPending} onPick={(files) => upload.mutate(files, { onSuccess: () => index.reset() })} />
            </div>
          </Card>
        )}
        {!d.stored && removed && !download.isPending && !download.error && (
          <Notice tone="info">
            {several ? "The PDFs are" : "The PDF is"} off this device. Your writing and marks are kept.{" "}
            <button type="button" className="font-medium underline" onClick={() => download.mutate()}>
              Download it again
            </button>
          </Notice>
        )}

        {d.changed && (
          <Notice tone="warning">
            {several ? "One of these PDFs" : "This PDF"} is not the copy the app knows. The site may have changed it. When you mark a question, check that the right answer is shown.
          </Notice>
        )}

        {d.questions.length > 0 && (
          <Card title={`Questions: ${marked} of ${d.questions.length} marked`}>
            <ProgressBar value={marked / d.questions.length} label="Questions marked" />
            <p className="my-3 text-sm text-slate-600 dark:text-slate-400">
              {words.howTo}
            </p>
            <Questions questions={d.questions} onOpen={open} disabled={!canWrite} />
            {d.skipped.length > 0 && (
              <p className="mt-3 text-xs text-slate-500">
                Also printed in this set, but not marked here: question{d.skipped.length > 1 && "s"} {new Intl.ListFormat("en-GB").format(d.skipped.map(String))}. {d.skipped.length > 1 ? "They are" : "It is"} outside your specification, printed twice, or missing {d.skipped.length > 1 ? "their" : "its"} article or a full mark scheme.
              </p>
            )}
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
              <a href={d.url} target="_blank" rel="noreferrer" className="underline">
                {words.site}
              </a>
              . {isSet ? "Some questions are from older papers and can ask for things your specification no longer has." : "Not made by Pearson, and often harder than the exam."}
            </span>
            <ConfirmButton icon={<Trash2 className="size-4" />} confirmLabel={`Remove ${pdfWord}, keep my work`} loading={remove.isPending} onConfirm={() => remove.mutate()}>
              Remove {pdfWord} from this {LOCAL ? "iPad" : "app"} ({d.size ? Math.max(1, Math.round(d.size / 1e6)) : d.mb} MB)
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
  const mine = questions.filter((q) => q.here);
  if (mine.length > 0 && mine.length < questions.length) {
    // A set opened from a topic: the questions on that topic come first.
    groups.push({ section: "On this topic", items: mine }, { section: "The rest of the set", items: questions.filter((q) => !q.here) });
  } else {
    for (const q of questions) {
      const last = groups.at(-1);
      if (last && last.section === q.section) last.items.push(q);
      else groups.push({ section: q.section, items: [q] });
    }
  }
  return (
    <div className="space-y-4">
      {groups.map((g, i) => (
        <section key={i} aria-label={g.section ?? "Questions"}>
          {g.section && <h3 className="mb-2 text-sm font-medium">{g.section}</h3>}
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(7.5rem,1fr))] gap-2">
            {g.items.map((q) => {
              const s = standing(q.latest);
              const weight = q.stars ?? (q.marks ? plural(q.marks, "mark") : null);
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onOpen(q)}
                    aria-label={`Question ${q.number}${weight ? `, ${q.stars ? "difficulty " : ""}${weight}` : ""}: ${standingText(q.latest)}`}
                    className={clsx("flex min-h-14 w-full flex-col items-start justify-center rounded-xl border px-3 py-1.5 text-left text-sm disabled:opacity-60", STANDING_CLASS[s])}
                  >
                    <span className="flex w-full items-baseline justify-between gap-1">
                      <span className="font-semibold tabular-nums">{q.number}</span>
                      {weight && <span className="text-xs tracking-tight opacity-70">{weight}</span>}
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

function PickPdf({ several = false, busy, onPick }: { several?: boolean; busy: boolean; onPick: (files: File[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <Button icon={<Upload className="size-4" />} loading={busy} onClick={() => input.current?.click()}>
        {several ? "Upload the PDFs" : "Upload the PDF"}
      </Button>
      <input
        ref={input}
        type="file"
        accept="application/pdf"
        multiple={several}
        className="hidden"
        aria-label={several ? "The question paper and the mark scheme" : "The PDF"}
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length) onPick(files);
        }}
      />
    </>
  );
}
