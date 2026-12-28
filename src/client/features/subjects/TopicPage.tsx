import { useEffect, useRef, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ClipboardList, Layers, MessageSquare, Plus, RefreshCw, Sparkles, Trash2 } from "lucide-react";
import { api } from "../../lib/api";
import { useAiReady, useRefreshStudyData } from "../../lib/queries";
import { useScreenContext, useUi } from "../../lib/store";
import { fmtDate, pct, plural, relative } from "../../lib/format";
import type { LessonRecord, Note, TopicDetail } from "../../lib/types";
import { MISTAKE_LABELS, type MistakeCategory } from "@shared/constants";
import { MasteryChip } from "../../components/badges";
import { Markdown } from "../../components/Markdown";
import { Button, Card, ConfirmButton, Disclosure, EmptyState, ErrorNote, Field, Input, LinkButton, Notice, PageHeader, PageLoading, Spinner, Tabs, Textarea } from "../../components/ui";
import { PracticeDialog } from "../questions/PracticeDialog";
import { GenerateDialog } from "../questions/GenerateDialog";
import { CardEditor } from "../flashcards/CardEditor";
import { LessonView } from "./LessonView";
import { MadBooklets } from "./MadAsMaths";

type Tab = "sheet" | "questions" | "cards";

/** The tab named in the address. Older links used other names. */
function tabFrom(value: string | null): Tab {
  return value === "questions" || value === "practice" ? "questions" : value === "cards" ? "cards" : "sheet";
}

export function TopicPage() {
  const { topicId = "" } = useParams();
  const enc = encodeURIComponent(topicId);
  const q = useQuery({ queryKey: ["topic", topicId], queryFn: () => api.get<TopicDetail>(`/api/topics/${enc}`) });
  const [search, setSearch] = useSearchParams();
  const tab = tabFrom(search.get("tab"));
  const setTab = (t: Tab) => setSearch(t === "sheet" ? {} : { tab: t }, { replace: true });
  const askTutor = useUi((s) => s.askTutor);
  const [why, setWhy] = useState(false);
  useScreenContext({
    screen: q.data ? `Topic page: ${q.data.unit.shortCode} ${q.data.topic.code} ${q.data.topic.title}` : "Topic page",
    unitId: q.data?.unit.id,
    topicId,
  });

  if (q.isLoading) return <PageLoading />;
  if (q.error || !q.data) return <ErrorNote className="m-6" error={q.error} />;
  const d = q.data;
  const t = d.topic;
  const reasons = d.progress && d.progress.state !== "not_started" ? d.progress.reasons : [];

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      <PageHeader
        back={{ to: `/units/${d.unit.id}`, label: `${d.unit.shortCode} topics` }}
        title={
          <span>
            <span className="mr-2 font-mono text-lg text-slate-500">{t.code}</span>
            {t.title}
          </span>
        }
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <MasteryChip state={d.progress?.state} />
            {d.progress?.recentAccuracy != null && <span>{pct(d.progress.recentAccuracy)} recent accuracy</span>}
            {reasons.length > 0 && (
              <button type="button" aria-expanded={why} className="touch-target text-indigo-700 underline dark:text-indigo-300" onClick={() => setWhy((v) => !v)}>
                Why?
              </button>
            )}
            {d.parent && (
              <Link to={`/topics/${encodeURIComponent(d.parent.id)}`} className="hover:underline">
                Part of {d.parent.code} {d.parent.title}
              </Link>
            )}
          </span>
        }
        actions={
          <Button variant="ghost" icon={<Sparkles className="size-4" />} onClick={() => askTutor({ unitId: d.unit.id, topicId: t.id }, { title: `${d.unit.shortCode} ${t.code} ${t.title}` })}>
            Ask the tutor
          </Button>
        }
      />

      {why && reasons.length > 0 && (
        <Notice tone="info" className="mb-4">
          {reasons.join(" ")}
        </Notice>
      )}
      {t.toConfirm && <Notice tone="warning" className="mb-4">This topic has not yet been confirmed against the official specification. Check it in your copy before relying on it.</Notice>}

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "sheet", label: "Cheat sheet" },
          { value: "questions", label: "Questions", count: d.questionCount },
          { value: "cards", label: "Flashcards", count: d.flashcardCount },
        ]}
      />

      {tab === "sheet" && <SheetTab d={d} onPractise={() => setTab("questions")} />}
      {tab === "questions" && <QuestionsTab d={d} />}
      {tab === "cards" && <CardsTab d={d} />}
    </div>
  );
}

/** What to know, with the lesson, notes and old chats folded away underneath. */
function SheetTab({ d, onPractise }: { d: TopicDetail; onPractise: () => void }) {
  return (
    <div className="space-y-4">
      <SpecPoints d={d} />
      <div className="flex justify-end">
        <Button size="lg" variant="primary" icon={<ClipboardList className="size-4" />} onClick={onPractise}>
          Practise questions
        </Button>
      </div>
      {d.topic.kind !== "option" && (
        <Disclosure title="Full lesson" hint={d.lesson ? "Written by Claude" : "Claude can write one"}>
          <Lesson d={d} />
        </Disclosure>
      )}
      <Disclosure title="My notes" count={d.notes.length}>
        <NotesTab d={d} />
      </Disclosure>
      {d.conversations.length > 0 && (
        <Disclosure title="Tutor chats about this topic" count={d.conversations.length}>
          <Conversations d={d} />
        </Disclosure>
      )}
    </div>
  );
}

function Conversations({ d }: { d: TopicDetail }) {
  const { setConversationId, setTutorOpen } = useUi();
  return (
    <ul className="space-y-1">
      {d.conversations.map((c) => (
        <li key={c.id}>
          <button
            type="button"
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
            onClick={() => {
              setConversationId(c.id);
              setTutorOpen(true);
            }}
          >
            <MessageSquare className="size-4 text-slate-400" aria-hidden />
            <span className="flex-1 truncate">{c.title}</span>
            <span className="text-xs text-slate-500">{relative(c.updatedAt)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Lesson({ d }: { d: TopicDetail }) {
  const qc = useQueryClient();
  const refresh = useRefreshStudyData();
  const { ready, status } = useAiReady();
  const sessionId = useUi((s) => s.sessionId);
  const [request, setRequest] = useState("");
  const [showRegen, setShowRegen] = useState(false);
  const enc = encodeURIComponent(d.topic.id);
  const logged = useRef<string | null>(null);

  const generate = useMutation({
    mutationFn: (regenerate: boolean) => api.post<LessonRecord>(`/api/topics/${enc}/lesson`, { regenerate, request: request.trim() || null }),
    onSuccess: () => {
      setShowRegen(false);
      setRequest("");
      void qc.invalidateQueries({ queryKey: ["topic", d.topic.id] });
      void qc.invalidateQueries({ queryKey: ["unit", d.unit.id] });
    },
  });
  const complete = useMutation({
    mutationFn: () => api.post<{ cardsAdded: number }>(`/api/topics/${enc}/lesson-events`, { type: "completed", sessionId }),
    onSuccess: () => refresh(),
  });

  // Opening a lesson is recorded once per visit, so progress can show the topic as being studied.
  useEffect(() => {
    if (!d.lesson || logged.current === d.topic.id) return;
    logged.current = d.topic.id;
    void api.post(`/api/topics/${enc}/lesson-events`, { type: "opened", sessionId }).then(() => {
      void qc.invalidateQueries({ queryKey: ["unit", d.unit.id] });
    });
    if (sessionId) void api.patch(`/api/sessions/${sessionId}/state`, { resumePath: `/topics/${enc}` });
  }, [d.lesson, d.topic.id, d.unit.id, enc, qc, sessionId]);

  if (d.topic.kind === "option") {
    return <p className="text-sm text-slate-600">This is a History option. Open one of its key topics for lessons.</p>;
  }

  if (!d.lesson) {
    return (
      <EmptyState
        title="No lesson for this topic yet"
        action={
          <div className="flex flex-col items-center gap-2">
            <Button icon={<Sparkles className="size-4" />} disabled={!ready} loading={generate.isPending} onClick={() => generate.mutate(false)}>
              Write a lesson with Claude
            </Button>
            {generate.isPending && <span className="text-xs text-slate-500">This takes up to a minute.</span>}
          </div>
        }
      >
        <p>Claude writes an explanation at the level of {d.unit.shortCode}, with worked examples, common mistakes and check questions. It is labelled as AI-written and is not Pearson material.</p>
        {!ready && <p className="mt-2 text-amber-700">{status?.message}</p>}
        <ErrorNote error={generate.error} className="mt-3 text-left" />
      </EmptyState>
    );
  }

  return (
    <div className="space-y-5">
      <LessonView lesson={d.lesson} />
      <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
        <Button icon={<CheckCircle2 className="size-4" />} loading={complete.isPending} onClick={() => complete.mutate()}>
          I have worked through this lesson
        </Button>
        <Button icon={<RefreshCw className="size-4" />} onClick={() => setShowRegen((s) => !s)} disabled={!ready}>
          Rewrite the lesson
        </Button>
        {complete.data && (
          <span className="text-sm text-emerald-700 dark:text-emerald-400">
            Recorded.{complete.data.cardsAdded ? ` ${complete.data.cardsAdded} flashcards added.` : ""} Practise some questions to move the topic beyond "studied".
          </span>
        )}
      </div>
      <ErrorNote error={complete.error} />
      {showRegen && (
        <Card>
          <Field label="What should be different? (optional)" hint="For example: explain with a different example, or go slower on the second method.">
            {(id) => <Textarea id={id} rows={2} value={request} onChange={(e) => setRequest(e.target.value)} />}
          </Field>
          <div className="mt-3 flex gap-2">
            <Button loading={generate.isPending} onClick={() => generate.mutate(true)}>
              Rewrite
            </Button>
            <Button variant="ghost" onClick={() => setShowRegen(false)}>
              Cancel
            </Button>
          </div>
          <ErrorNote error={generate.error} className="mt-2" />
        </Card>
      )}
    </div>
  );
}

function SpecPoints({ d }: { d: TopicDetail }) {
  const t = d.topic;
  return (
    <div className="space-y-4">
      {t.summary && <p className="text-slate-700 dark:text-slate-300">{t.summary}</p>}
      {t.points.length > 0 && (
        <Card title="What you need to know">
          <ul className="list-disc space-y-1.5 pl-5 text-sm">
            {t.points.map((p) => (
              <li key={p}>
                <Markdown inline>{p}</Markdown>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-slate-500">{t.source === "user" ? "Added by you." : "Paraphrased from the Pearson specification. Check the wording in the official document."}</p>
        </Card>
      )}
      {t.formulas.length > 0 && (
        <Card title="Formulas and results">
          <div className="space-y-2">
            {t.formulas.map((f) => (
              <Markdown key={f}>{`$$${f}$$`}</Markdown>
            ))}
          </div>
        </Card>
      )}
      {t.themes.length > 0 && (
        <Card title="Themes">
          <ul className="list-disc pl-5 text-sm">
            {t.themes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </Card>
      )}
      {d.children.length > 0 && (
        <Card title="Subtopics">
          <ul className="space-y-1">
            {d.children.map((c) => (
              <li key={c.id}>
                <Link to={`/topics/${encodeURIComponent(c.id)}`} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800">
                  <span className="w-12 font-mono text-xs text-slate-500">{c.code}</span>
                  <span className="flex-1 text-sm">{c.title}</span>
                  <MasteryChip state={c.progress?.state} />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
      {t.note && <p className="text-xs text-slate-500">{t.note}</p>}
    </div>
  );
}

function QuestionsTab({ d }: { d: TopicDetail }) {
  const [practice, setPractice] = useState(false);
  const [generate, setGenerate] = useState(false);
  const { ready } = useAiReady();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="min-w-0 flex-1 text-sm text-slate-600 dark:text-slate-400">
          {d.questionCount ? `${plural(d.questionCount, "question")} on this topic${d.children.length ? " and its subtopics" : ""}.` : "No questions on this topic yet."}
        </p>
        <Button size="lg" variant="primary" icon={<ClipboardList className="size-4" />} disabled={!d.questionCount} onClick={() => setPractice(true)}>
          Practise this topic
        </Button>
      </div>
      <MadBooklets unitId={d.unit.id} topicId={d.topic.id} topicCode={d.topic.code} />
      {d.mistakes.length > 0 && (
        <Disclosure title="My mistakes on this topic" count={d.mistakes.length}>
          <MistakesTab d={d} />
        </Disclosure>
      )}
      <div className="flex flex-wrap gap-2">
        <LinkButton variant="ghost" to={`/questions?unitId=${d.unit.id}&topicId=${encodeURIComponent(d.topic.id)}`}>
          Search these questions
        </LinkButton>
        <Button variant="ghost" icon={<Sparkles className="size-4" />} disabled={!ready} onClick={() => setGenerate(true)}>
          Make AI questions
        </Button>
      </div>
      <PracticeDialog open={practice} onClose={() => setPractice(false)} preset={{ unitIds: [d.unit.id], topicIds: [d.topic.id], count: 4 }} />
      <GenerateDialog open={generate} onClose={() => setGenerate(false)} unitId={d.unit.id} topicIds={[d.topic.id]} />
    </div>
  );
}

function CardsTab({ d }: { d: TopicDetail }) {
  const qc = useQueryClient();
  const [editor, setEditor] = useState(false);
  const formula = useMutation({
    mutationFn: () => api.post<{ created: number; duplicates: number }>("/api/flashcards/formula", { unitId: d.unit.id, topicIds: [d.topic.id] }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["topic", d.topic.id] }),
  });
  const hasFormulas = d.topic.formulas.length > 0 || d.children.some((c) => c.formulas.length > 0);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="min-w-0 flex-1 text-sm text-slate-600 dark:text-slate-400">
          {plural(d.flashcardCount, "card")} on this topic. More are added when you finish a lesson and when marking finds a gap.
        </p>
        {d.flashcardCount > 0 ? (
          <LinkButton size="lg" variant="primary" to={`/flashcards/review?kind=topic&topicIds=${encodeURIComponent(d.topic.id)}`} icon={<Layers className="size-4" />}>
            Review this topic
          </LinkButton>
        ) : (
          <Button size="lg" variant="primary" icon={<Plus className="size-4" />} onClick={() => setEditor(true)}>
            New card
          </Button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {d.flashcardCount > 0 && (
          <Button icon={<Plus className="size-4" />} onClick={() => setEditor(true)}>
            New card
          </Button>
        )}
        {hasFormulas && (
          <Button loading={formula.isPending} onClick={() => formula.mutate()}>
            Add formula cards
          </Button>
        )}
      </div>
      {formula.data && (
        <Notice tone="success">
          {formula.data.created} formula card{formula.data.created === 1 ? "" : "s"} added{formula.data.duplicates ? `, ${formula.data.duplicates} already existed` : ""}.
        </Notice>
      )}
      <ErrorNote error={formula.error} />
      <CardEditor open={editor} onClose={() => setEditor(false)} unitId={d.unit.id} topicId={d.topic.id} />
    </div>
  );
}

function NotesTab({ d }: { d: TopicDetail }) {
  const qc = useQueryClient();
  const [editing, setEditing] = useState<Note | "new" | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [preview, setPreview] = useState(false);
  useEffect(() => {
    if (editing === "new") {
      setTitle("");
      setBody("");
    } else if (editing) {
      setTitle(editing.title);
      setBody(editing.bodyMd);
    }
    setPreview(false);
  }, [editing]);
  const save = useMutation({
    mutationFn: () => (editing === "new" ? api.post("/api/notes", { title, bodyMd: body, topicId: d.topic.id }) : api.patch(`/api/notes/${(editing as Note).id}`, { title, bodyMd: body })),
    onSuccess: () => {
      setEditing(null);
      void qc.invalidateQueries({ queryKey: ["topic", d.topic.id] });
    },
  });
  const del = useMutation({
    mutationFn: (id: string) => api.del(`/api/notes/${id}`),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["topic", d.topic.id] }),
  });

  if (editing) {
    return (
      <Card>
        <div className="space-y-3">
          <Field label="Title">{(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} />}</Field>
          <div className="flex gap-2">
            <Button size="sm" variant={preview ? "ghost" : "subtle"} onClick={() => setPreview(false)}>
              Write
            </Button>
            <Button size="sm" variant={preview ? "subtle" : "ghost"} onClick={() => setPreview(true)}>
              Preview
            </Button>
          </div>
          {preview ? <Markdown className="min-h-40 rounded-xl border border-slate-200 p-3 dark:border-slate-700">{body || "_Empty_"}</Markdown> : <Textarea rows={12} value={body} onChange={(e) => setBody(e.target.value)} aria-label="Note" placeholder="Markdown, with $...$ for maths" />}
          <div className="flex gap-2">
            <Button loading={save.isPending} disabled={!title.trim()} onClick={() => save.mutate()}>
              Save note
            </Button>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
          </div>
          <ErrorNote error={save.error} />
        </div>
      </Card>
    );
  }
  return (
    <div className="space-y-3">
      <Button icon={<Plus className="size-4" />} onClick={() => setEditing("new")}>
        New note
      </Button>
      {d.notes.length === 0 && <p className="text-sm text-slate-500">No notes for this topic.</p>}
      {d.notes.map((n) => (
        <Card
          key={n.id}
          title={n.title}
          actions={
            <>
              <span className="text-xs text-slate-500">{fmtDate(n.updatedAt)}</span>
              <Button size="sm" variant="ghost" onClick={() => setEditing(n)}>
                Edit
              </Button>
              <ConfirmButton size="sm" variant="ghost" icon={<Trash2 className="size-4" />} onConfirm={() => del.mutate(n.id)} confirmLabel="Delete">
                <span className="sr-only">Delete</span>
              </ConfirmButton>
            </>
          }
        >
          <Markdown>{n.bodyMd}</Markdown>
        </Card>
      ))}
    </div>
  );
}

function MistakesTab({ d }: { d: TopicDetail }) {
  const qc = useQueryClient();
  const toggle = useMutation({
    mutationFn: ({ id, resolved }: { id: string; resolved: boolean }) => api.patch(`/api/mistakes/${id}`, { resolved }),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["topic", d.topic.id] }),
  });
  if (!d.mistakes.length) return <p className="text-sm text-slate-500">No mistakes recorded for this topic. Mistakes come from marked answers.</p>;
  return (
    <ul className="space-y-2">
      {d.mistakes.map((m) => (
        <li key={m.id} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold uppercase tracking-wide text-rose-700 dark:text-rose-300">{MISTAKE_LABELS[m.category as MistakeCategory] ?? m.category}</div>
            <p className="text-sm">{m.description}</p>
            <p className="mt-1 text-xs text-slate-500">
              {m.marksLost ? `${m.marksLost} mark${m.marksLost === 1 ? "" : "s"} lost · ` : ""}
              {fmtDate(m.createdAt)} ·{" "}
              <Link to={`/attempts/${m.attemptId}`} className="underline">
                see the answer
              </Link>
            </p>
          </div>
          <Button size="sm" variant={m.resolved ? "subtle" : "secondary"} loading={toggle.isPending && toggle.variables?.id === m.id} onClick={() => toggle.mutate({ id: m.id, resolved: !m.resolved })}>
            {m.resolved ? "Resolved" : "Mark resolved"}
          </Button>
        </li>
      ))}
      <ErrorNote error={toggle.error} />
      {toggle.isPending && <Spinner />}
    </ul>
  );
}
