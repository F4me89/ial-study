import { useQuery } from "@tanstack/react-query";
import { parseSheets, sheetsFor, type CheatSheet } from "@shared/sheets/parse";
import { Markdown } from "../../components/Markdown";
import { Card, Disclosure } from "../../components/ui";

// One file per unit, loaded when a topic of that unit is opened. No AI is involved.
const FILES = import.meta.glob<string>("../../../shared/sheets/*.md", { query: "?raw", import: "default" });

export function useSheets(unitId: string, topicCode: string, subtopicCodes: string[]): CheatSheet[] | undefined {
  const q = useQuery({
    queryKey: ["cheat-sheets", unitId],
    queryFn: async () => {
      const load = FILES[`../../../shared/sheets/${unitId}.md`];
      return load ? parseSheets(unitId, await load()) : [];
    },
    staleTime: Infinity,
  });
  return q.error ? [] : q.data && sheetsFor(q.data, topicCode, subtopicCodes);
}

function SheetBody({ sheet }: { sheet: CheatSheet }) {
  return (
    <>
      <Markdown className="cheat-sheet">{sheet.body}</Markdown>
      <footer className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800">
        <p>
          Specification points: {sheet.unitId} {sheet.covers.join(", ")}.
        </p>
        <p>Sources: {sheet.sources}</p>
      </footer>
    </>
  );
}

/** One sheet in full, or a list to open when a topic has several. */
export function CheatSheets({ sheets }: { sheets: CheatSheet[] }) {
  if (sheets.length === 1)
    return (
      <Card title={sheets[0].title}>
        <SheetBody sheet={sheets[0]} />
      </Card>
    );
  return (
    <div className="space-y-2">
      {sheets.map((s) => (
        <Disclosure key={s.title} title={s.title} hint={s.covers.length > 1 ? `${s.covers[0]} to ${s.covers.at(-1)}` : s.covers[0]}>
          <SheetBody sheet={s} />
        </Disclosure>
      ))}
    </div>
  );
}
