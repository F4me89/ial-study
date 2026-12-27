import { ExternalLink } from "lucide-react";
import { Link } from "react-router";
import { MAD_PAPERS, madBooklets, madBookletUrl, madPageUrl, type MadBooklet } from "@shared/madasmaths";
import { Card } from "../../components/ui";

// Links to MadAsMaths. The booklets open on that site; the app keeps no copies of them.

const linkClass = "flex items-start gap-3 rounded-lg px-2 py-2 hover:bg-slate-50 dark:hover:bg-slate-800";

function HowTo() {
  return (
    <p className="mt-3 text-xs text-slate-500">
      Free resources by Dr Trifon Madas, not made by Pearson, and often harder than the exam. They open on madasmaths.com and need internet. To write on one here, save it to Files, then upload it under{" "}
      <Link to="/papers" className="underline">
        Past papers
      </Link>
      .
    </p>
  );
}

/** Booklets that practise one topic. Shows nothing for topics without any. */
export function MadBooklets({ unitId, topicCode }: { unitId: string; topicCode: string }) {
  const list: MadBooklet[] = madBooklets(unitId, topicCode);
  if (!list.length) return null;
  return (
    <Card title="MadAsMaths booklets">
      <ul className="space-y-1">
        {list.map((b) => (
          <li key={b.file}>
            <a href={madBookletUrl(b)} target="_blank" rel="noreferrer" className={linkClass}>
              <ExternalLink className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
              <span className="flex-1 text-sm">{b.title}</span>
              <span className="text-xs text-slate-500 tabular-nums">{b.mb} MB</span>
            </a>
          </li>
        ))}
      </ul>
      <HowTo />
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
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Each set has 26 papers, A to Z, with full solutions. Booklets for single topics are on each topic's Practice tab.</p>
      <HowTo />
    </Card>
  );
}
