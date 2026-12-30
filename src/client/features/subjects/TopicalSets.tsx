import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BookOpen } from "lucide-react";
import { Link } from "react-router";
import { api, qs } from "../../lib/api";
import { plural } from "../../lib/format";
import type { TopicalSetItem } from "../../lib/types";
import { Button, Card, ErrorNote } from "../../components/ui";

const FIRST = 8;

/** Sets of past paper questions by topic that open in the app. Shows nothing for topics without any. */
export function TopicalSets({ topicId }: { topicId: string }) {
  const [all, setAll] = useState(false);
  const q = useQuery({ queryKey: ["topical", topicId], queryFn: () => api.get<TopicalSetItem[]>(`/api/topical${qs({ topicId })}`) });
  if (q.error) return <ErrorNote error={q.error} />;
  if (!q.data?.length) return null;
  const rows = all ? q.data : q.data.slice(0, FIRST);
  return (
    <Card title="Topical questions">
      <ul className="space-y-1">
        {rows.map((s) => (
          <li key={s.name}>
            <Link to={`/booklets/${s.name}${qs({ topic: topicId })}`} className="flex items-start gap-3 rounded-lg px-2 py-2 hover:bg-slate-50 dark:hover:bg-slate-800">
              <BookOpen className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
              <span className="min-w-0 flex-1 text-sm">{s.title}</span>
              <span className="shrink-0 text-xs text-slate-500 tabular-nums">{s.marked === null ? `${plural(s.here, "question")} · ${s.mb} MB` : `${s.marked} of ${s.here} marked`}</span>
            </Link>
          </li>
        ))}
      </ul>
      {!all && q.data.length > FIRST && (
        <Button variant="ghost" onClick={() => setAll(true)}>
          Show all {q.data.length} sets
        </Button>
      )}
      <p className="mt-3 text-xs text-slate-500">
        Edexcel past paper questions with mark schemes, collected by topic by Physics & Maths Tutor. The number is how many are on this topic. A set opens here in the app: write in it, then mark each question yourself or with AI. It downloads
        from physicsandmathstutor.com the first time.
      </p>
    </Card>
  );
}
