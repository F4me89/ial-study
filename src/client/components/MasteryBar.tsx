import { MASTERY_LABELS, MASTERY_STATES, type MasteryState } from "@shared/constants";
import { MASTERY_BAR_COLORS } from "./badges";

/** Stacked bar of topic states for a unit, with a legend. */
export function MasteryBar({ counts, total, legend = true }: { counts: Record<MasteryState, number>; total: number; legend?: boolean }) {
  const order: MasteryState[] = ["mastered", "applied", "understood", "studied", "studying", "needs_revision", "not_started"];
  return (
    <div>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="img" aria-label={order.map((s) => `${MASTERY_LABELS[s]} ${counts[s] ?? 0}`).join(", ")}>
        {total > 0 &&
          order.map((s) =>
            counts[s] ? <div key={s} style={{ width: `${(counts[s] / total) * 100}%`, background: MASTERY_BAR_COLORS[s] }} title={`${MASTERY_LABELS[s]}: ${counts[s]}`} /> : null,
          )}
      </div>
      {legend && (
        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-400">
          {MASTERY_STATES.map((s) => (
            <span key={s} className="inline-flex items-center gap-1">
              <span className="size-2.5 rounded-sm" style={{ background: MASTERY_BAR_COLORS[s] }} aria-hidden />
              {MASTERY_LABELS[s]} {counts[s] ?? 0}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
