import { useState } from "react";
import { Link } from "react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardList, Sparkles } from "lucide-react";
import { api, qs } from "../../lib/api";
import { useAiReady } from "../../lib/queries";
import { bytes, plural } from "../../lib/format";
import type { QuestionList, TopicDetail, TopicFiles } from "../../lib/types";
import { AiLabel, ScorePill } from "../../components/badges";
import { Button, Card, Disclosure, ErrorNote, LinkButton, PageLoading, Segmented } from "../../components/ui";
import { PracticeDialog } from "../questions/PracticeDialog";
import { GenerateDialog } from "../questions/GenerateDialog";
import { RelayNotice, SaveOffline } from "../papers/offline";
import { MadBooklets } from "./MadAsMaths";
import { TopicalSets } from "./TopicalSets";
import { MistakesTab } from "./TopicPage";
import { topicalLinks } from "@shared/topicalLinks";

type Sort = "year" | "marks";
const FIRST = 20;

/** Every question on a topic: sets of them from another site, Pearson's own, then the student's, then the ones the AI wrote. */
export function QuestionsTab({ d }: { d: TopicDetail }) {
  const { ready } = useAiReady();
  const [practice, setPractice] = useState(false);
  const [generate, setGenerate] = useState(false);
  const [sort, setSort] = useState<Sort>("year");
  const official = useTopicQuestions(d.topic.id, "official", sort);
  const own = useTopicQuestions(d.topic.id, "user", "year");
  const ai = useTopicQuestions(d.topic.id, "ai_generated", "year");
  const n = official.data?.total ?? 0;
  const any = n + (own.data?.total ?? 0) + (ai.data?.total ?? 0) > 0;

  return (
    <div className="space-y-5">
      <TopicalSets topicId={d.topic.id} />

      <Card
        title="Past paper questions"
        actions={n > 1 ? <Segmented value={sort} onChange={setSort} options={[{ value: "year", label: "Newest" }, { value: "marks", label: "Most marks" }]} /> : undefined}
      >
        {!official.data ? (
          official.error ? <ErrorNote error={official.error} /> : <PageLoading />
        ) : n === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">The app has no Pearson question filed under this topic.</p>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <p className="min-w-0 flex-1 text-sm text-slate-600 dark:text-slate-400">
                {plural(n, "official Pearson question")}
                {d.children.length ? " on this topic and its subtopics" : ""}, with mark schemes.
              </p>
              <Button size="lg" variant="primary" icon={<ClipboardList className="size-4" />} onClick={() => setPractice(true)}>
                Practise this topic
              </Button>
            </div>
            <RelayNotice />
            <Rows key={sort} list={official.data} official />
            <Offline topicId={d.topic.id} />
          </div>
        )}
      </Card>

      <MadBooklets unitId={d.unit.id} topicId={d.topic.id} topicCode={d.topic.code} />
      <OtherSites unitId={d.unit.id} code={d.topic.code} subtopics={d.children.map((c) => c.code)} />

      {Boolean(own.data?.total) && (
        <Card title="Your own questions">
          <Rows list={own.data!} />
        </Card>
      )}

      <Card title="AI-written questions" actions={<AiLabel what="Not from Pearson" />}>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {ai.data?.total ? "The AI wrote these and their mark schemes. Do the past paper questions first." : "None yet. The AI can write extra questions on this topic, with its own mark schemes, when you run out of past paper questions."}
        </p>
        {Boolean(ai.data?.total) && (
          <div className="mt-3">
            <Rows list={ai.data!} />
          </div>
        )}
        <Button className="mt-3" icon={<Sparkles className="size-4" />} disabled={!ready} onClick={() => setGenerate(true)}>
          Make AI questions
        </Button>
      </Card>

      {d.mistakes.length > 0 && (
        <Disclosure title="My mistakes on this topic" count={d.mistakes.length}>
          <MistakesTab d={d} />
        </Disclosure>
      )}
      <div className="flex flex-wrap gap-2">
        {any && (
          <LinkButton variant="ghost" to={`/questions?unitId=${d.unit.id}&topicId=${encodeURIComponent(d.topic.id)}`}>
            Search these questions
          </LinkButton>
        )}
        {n === 0 && any && (
          <Button icon={<ClipboardList className="size-4" />} onClick={() => setPractice(true)}>
            Practise this topic
          </Button>
        )}
      </div>
      <PracticeDialog
        open={practice}
        onClose={() => setPractice(false)}
        // Past paper questions only, when there are any. The other kinds can be ticked under "More options".
        preset={{ unitIds: [d.unit.id], topicIds: [d.topic.id], count: 4, sources: n > 0 ? ["official"] : undefined }}
      />
      <GenerateDialog open={generate} onClose={() => setGenerate(false)} unitId={d.unit.id} topicIds={[d.topic.id]} />
    </div>
  );
}

function useTopicQuestions(topicId: string, source: string, sort: Sort) {
  return useQuery({
    queryKey: ["questions", { topicId, source, sort }],
    queryFn: () => api.get<QuestionList>(`/api/questions${qs({ topicId, source, sort, limit: 200 })}`),
    // Sorting again keeps the list on screen. Another topic starts empty.
    placeholderData: (before, query) => ((query?.queryKey[1] as { topicId?: string } | undefined)?.topicId === topicId ? before : undefined),
  });
}

function Rows({ list, official = false }: { list: QuestionList; official?: boolean }) {
  const [all, setAll] = useState(false);
  const rows = all ? list.questions : list.questions.slice(0, FIRST);
  return (
    <>
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {rows.map((q) => (
          <li key={q.id} className="flex items-center gap-2">
            <Link to={`/questions/${q.id}`} className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-lg py-2 hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{official && q.resource?.year ? `${q.resource.series} ${q.resource.year}, question ${q.questionNumber}` : q.title}</span>
                <span className="block truncate text-xs text-slate-500">
                  {q.topicCode ? `${q.topicCode} ${q.topicTitle}` : ""}
                  {official && q.resource && variantOf(q.resource.paperCode, q.resource.title)}
                </span>
              </span>
              {q.latestScore != null ? <ScorePill score={q.latestScore} /> : q.attemptCount > 0 ? <span className="text-xs text-slate-500">Handed in</span> : null}
              <span className="shrink-0 text-sm tabular-nums">{plural(q.marks, "mark")}</span>
            </Link>
            <Link to={`/questions/${q.id}?scheme=1`} aria-label={`Mark scheme for ${q.title}`} className="shrink-0 rounded-full border border-slate-200 px-3 py-2 text-xs font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
              Mark scheme
            </Link>
          </li>
        ))}
      </ul>
      {!all && list.questions.length > FIRST && (
        <Button variant="ghost" onClick={() => setAll(true)}>
          Show all {list.questions.length}
        </Button>
      )}
      {all && list.total > list.questions.length && <p className="text-xs text-slate-500">These are the first {list.questions.length} of {list.total}. Open a subtopic to see the rest.</p>}
    </>
  );
}

/** Tells apart two papers of one sitting: a regional paper, or an option with its own paper. */
function variantOf(paperCode: string | null, title: string | null): string {
  const option = /\/(\d[A-Z])$/.exec(paperCode ?? "")?.[1];
  return `${option ? ` · Paper ${option}` : ""}${title?.includes("(regional)") ? " · Regional paper" : ""}`;
}

/** Downloads the question papers and mark schemes behind a topic's questions. */
function Offline({ topicId }: { topicId: string }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["topic-files", topicId], queryFn: () => api.get<TopicFiles>(`/api/topics/${encodeURIComponent(topicId)}/files`) });
  if (!q.data?.files.length) return null;
  const missing = q.data.files.filter((f) => !f.stored);
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
      <SaveOffline
        files={q.data.files}
        label="Save topic for offline"
        onDone={() => {
          void qc.invalidateQueries({ queryKey: ["topic-files"] });
          void qc.invalidateQueries({ queryKey: ["resources"] });
        }}
      />
      <span className="text-xs text-slate-500">
        {missing.length ? `The question papers and mark schemes behind these questions: ${plural(missing.length, "PDF")}, about ${bytes(missing.reduce((s, f) => s + f.size, 0))}.` : "The papers and mark schemes of this topic open without a connection."}
      </span>
    </div>
  );
}

/** Topical questions on other free sites that the app cannot open itself. It links to them. */
function OtherSites({ unitId, code, subtopics }: { unitId: string; code: string; subtopics: string[] }) {
  const links = topicalLinks(unitId, code, subtopics);
  if (!links.length) return null;
  return (
    <p className="text-sm text-slate-500">
      On other sites:{" "}
      {links.map((l, i) => (
        <span key={l.url}>
          {i > 0 && ", "}
          <a href={l.url} target="_blank" rel="noreferrer" className="text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-300">
            {l.label} ({l.site})
          </a>
        </span>
      ))}
    </p>
  );
}
