import { useQuery } from "@tanstack/react-query";
import { BookOpen, ExternalLink } from "lucide-react";
import { Link } from "react-router";
import { MAD_PAPERS, madBookletName, madBooklets, madPageUrl } from "@shared/madasmaths";
import { api, qs } from "../../lib/api";
import type { BookletListItem } from "../../lib/types";
import { Card } from "../../components/ui";

// MadAsMaths booklets open inside the app, downloaded from that site to the student's own device
// the first time. The practice papers are links to the site.

const linkClass = "flex items-start gap-3 rounded-lg px-2 py-2 hover:bg-slate-50 dark:hover:bg-slate-800";

const Source = () => <>Free resources by Dr Trifon Madas, not made by Pearson, and often harder than the exam.</>;

/** Booklets that practise one topic. Shows nothing for topics without any. */
export function MadBooklets({ unitId, topicId, topicCode }: { unitId: string; topicId: string; topicCode: string }) {
  const list = madBooklets(unitId, topicCode);
  const opened = useQuery({ queryKey: ["booklets"], queryFn: () => api.get<BookletListItem[]>("/api/booklets"), enabled: list.length > 0 });
  if (!list.length) return null;
  const known = new Map(opened.data?.map((b) => [b.file, b]));
  return (
    <Card title="MadAsMaths booklets">
      <ul className="space-y-1">
        {list.map((b) => {
          const mine = known.get(b.file);
          return (
            <li key={b.file}>
              <Link to={`/booklets/${madBookletName(b)}${qs({ topic: topicId })}`} className={linkClass}>
                <BookOpen className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
                <span className="flex-1 text-sm">{b.title}</span>
                <span className="text-xs text-slate-500 tabular-nums">{mine?.questions ? `${mine.marked} of ${mine.questions} marked` : `${b.mb} MB`}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-slate-500">
        <Source /> A booklet opens here in the app: write in it, then mark each question yourself or with AI. It downloads from madasmaths.com the first time.
      </p>
    </Card>
  );
}

/** The closest practice papers for a unit. Shows nothing for units without any. */
export function MadPapers({ unitId }: { unitId: string }) {
  const sets = MAD_PAPERS[unitId];
  if (!sets) return null;
  return (
    <Card title="MadAsMaths practice papers" className="mt-5">
      <ul className="space-y-1">
        {sets.map((s) => (
          <li key={s.page}>
            <a href={madPageUrl(s.page)} target="_blank" rel="noreferrer" className={linkClass}>
              <ExternalLink className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
              <span className="flex-1 text-sm">
                <span className="font-medium">{s.name}</span>
                <span className="block text-slate-600 dark:text-slate-400">{s.note}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Each set has 26 papers, A to Z, with full solutions. Booklets for single topics are on each topic's Practice tab, and open in the app.</p>
      <p className="mt-3 text-xs text-slate-500">
        <Source /> The papers open on madasmaths.com and need internet. To write on one here, save it to Files, then upload it under{" "}
        <Link to="/papers" className="underline">
          Past papers
        </Link>
        .
      </p>
    </Card>
  );
}
