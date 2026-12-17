import { useMemo, useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { clsx } from "clsx";
import { ChevronDown, ChevronRight } from "lucide-react";
import { api } from "../lib/api";
import type { CurriculumSubject, CurriculumUnit, UnitDetail, UnitTopic } from "../lib/types";
import { LevelBadge, MasteryChip, SubjectDot } from "./badges";
import { Spinner } from "./ui";

/** Units as toggle chips. */
export function UnitChips({ units, selected, onChange, single }: { units: CurriculumUnit[]; selected: string[]; onChange: (ids: string[]) => void; single?: boolean }) {
  return (
    <div className="flex flex-wrap gap-2">
      {units.map((u) => {
        const on = selected.includes(u.id);
        return (
          <button
            key={u.id}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(single ? [u.id] : on ? selected.filter((x) => x !== u.id) : [...selected, u.id])}
            className={clsx(
              "flex h-10 items-center gap-2 rounded-xl border px-3 text-sm font-medium transition-colors touch-target",
              on ? "border-indigo-600 bg-indigo-50 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-100" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
            )}
            title={`${u.id} ${u.name}`}
          >
            <SubjectDot subjectId={u.subjectId} />
            {u.shortCode}
            <span className="hidden text-xs font-normal text-slate-500 sm:inline">{u.name.replace(/^(Pure Mathematics|Further Pure Mathematics|Statistics|Mechanics|Decision Mathematics) /, "")}</span>
            <LevelBadge level={u.level} />
          </button>
        );
      })}
    </div>
  );
}

/** Subject chooser for the session set-up, with a "mixed" choice across subjects. */
export function SubjectChips({ subjects, value, onChange }: { subjects: CurriculumSubject[]; value: string; onChange: (id: string) => void }) {
  const options = [...subjects.map((s) => ({ id: s.id, name: s.name })), { id: "mixed", name: "Mixed" }];
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((s) => (
        <button
          key={s.id}
          type="button"
          aria-pressed={value === s.id}
          onClick={() => onChange(s.id)}
          className={clsx(
            "flex h-10 items-center gap-2 rounded-xl border px-3 text-sm font-medium touch-target",
            value === s.id ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200",
          )}
        >
          {s.id !== "mixed" && <SubjectDot subjectId={s.id} className={value === s.id ? "ring-2 ring-white" : ""} />}
          {s.name}
        </button>
      ))}
    </div>
  );
}

/** Topic tree with checkboxes for one or more units. Ticking a topic includes its subtopics. */
export function TopicPicker({ unitIds, selected, onChange }: { unitIds: string[]; selected: string[]; onChange: (ids: string[]) => void }) {
  const results = useQueries({
    queries: unitIds.map((id) => ({ queryKey: ["unit", id], queryFn: () => api.get<UnitDetail>(`/api/units/${id}`), staleTime: 60_000 })),
  });
  if (!unitIds.length) return <p className="text-sm text-slate-500">Choose a unit first.</p>;
  return (
    <div className="max-h-80 space-y-3 overflow-y-auto rounded-xl border border-slate-200 p-2 dark:border-slate-700">
      {results.map((r, i) =>
        r.isLoading ? (
          <Spinner key={unitIds[i]} />
        ) : r.data ? (
          <div key={unitIds[i]}>
            {unitIds.length > 1 && <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{r.data.unit.shortCode}</div>}
            <TopicTree topics={r.data.topics} selected={selected} onChange={onChange} />
          </div>
        ) : null,
      )}
    </div>
  );
}

function TopicTree({ topics, selected, onChange }: { topics: UnitTopic[]; selected: string[]; onChange: (ids: string[]) => void }) {
  const children = useMemo(() => {
    const m = new Map<string | null, UnitTopic[]>();
    for (const t of topics) {
      const k = t.parentId;
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(t);
    }
    return m;
  }, [topics]);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const render = (parent: string | null, depth: number) =>
    (children.get(parent) ?? [])
      .filter((t) => t.inScope)
      .map((t) => {
        const kids = (children.get(t.id) ?? []).filter((k) => k.inScope);
        const isOpen = open.has(t.id);
        const checked = selected.includes(t.id);
        return (
          <div key={t.id}>
            <div className="flex items-center gap-1 rounded-lg py-0.5 hover:bg-slate-50 dark:hover:bg-slate-800" style={{ paddingLeft: depth * 16 }}>
              {kids.length ? (
                <button type="button" aria-label={isOpen ? "Collapse" : "Expand"} className="flex size-8 items-center justify-center text-slate-500" onClick={() => setOpen((s) => new Set(s.has(t.id) ? [...s].filter((x) => x !== t.id) : [...s, t.id]))}>
                  {isOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
                </button>
              ) : (
                <span className="size-8" />
              )}
              <label className="flex min-h-9 flex-1 cursor-pointer items-center gap-2 text-sm">
                <input type="checkbox" className="size-5 accent-indigo-600" checked={checked} onChange={(e) => onChange(e.target.checked ? [...selected, t.id] : selected.filter((x) => x !== t.id))} />
                <span className="font-mono text-xs text-slate-500">{t.code}</span>
                <span className="flex-1">{t.title}</span>
                {t.progress && t.progress.state !== "not_started" && <MasteryChip state={t.progress.state} />}
              </label>
            </div>
            {isOpen && render(t.id, depth + 1)}
          </div>
        );
      });
  return <div>{render(null, 0)}</div>;
}
