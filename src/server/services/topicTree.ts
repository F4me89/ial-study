import { asc, eq, isNotNull } from "drizzle-orm";
import type { Db } from "../db/client";
import { topics, units } from "../db/schema";
import { getUnit, optionChoice, type OptionChoice } from "@shared/curriculum";

export type TopicRow = typeof topics.$inferSelect;

/** In-memory view of one unit's topic tree. */
export class TopicTree {
  readonly byId = new Map<string, TopicRow>();
  readonly children = new Map<string, TopicRow[]>();
  readonly roots: TopicRow[] = [];

  constructor(
    readonly unitId: string,
    rows: TopicRow[],
    readonly options: OptionChoice,
  ) {
    for (const r of rows) this.byId.set(r.id, r);
    for (const r of rows) {
      if (r.parentId && this.byId.has(r.parentId)) {
        const list = this.children.get(r.parentId) ?? [];
        list.push(r);
        this.children.set(r.parentId, list);
      } else {
        this.roots.push(r);
      }
    }
  }

  static load(db: Db, unitId: string): TopicTree {
    const unit = db.select({ selectedOption: units.selectedOption }).from(units).where(eq(units.id, unitId)).get();
    const rows = db.select().from(topics).where(eq(topics.unitId, unitId)).orderBy(asc(topics.sortOrder)).all();
    return new TopicTree(unitId, rows, optionChoice(getUnit(unitId), unit?.selectedOption));
  }

  /** The topic and everything below it. */
  descendants(id: string): Set<string> {
    const out = new Set<string>([id]);
    const stack = [id];
    while (stack.length) {
      const cur = stack.pop()!;
      for (const c of this.children.get(cur) ?? []) {
        if (!out.has(c.id)) {
          out.add(c.id);
          stack.push(c.id);
        }
      }
    }
    return out;
  }

  ancestors(id: string): string[] {
    const out: string[] = [];
    let cur = this.byId.get(id);
    while (cur?.parentId && this.byId.has(cur.parentId)) {
      out.push(cur.parentId);
      cur = this.byId.get(cur.parentId);
    }
    return out;
  }

  /** Options the student has not chosen are left out of progress figures. */
  inScope(id: string): boolean {
    const row = this.byId.get(id);
    if (!row) return false;
    const optionCode = row.kind === "option" ? row.code : row.optionCode;
    return !optionCode || !this.options.hidden.includes(optionCode);
  }

  /** Rows with no children, within scope. Progress percentages are computed over these. */
  leaves(): TopicRow[] {
    return [...this.byId.values()].filter((r) => !(this.children.get(r.id)?.length) && this.inScope(r.id));
  }
}

/** Options the student has chosen, or left out, as "unit|option" for comparing in SQL. */
export function optionKeys(db: Db, which: "hidden" | "chosen"): string[] {
  const rows = db.select({ id: units.id, selected: units.selectedOption }).from(units).where(isNotNull(units.selectedOption)).all();
  return rows.flatMap((u) => optionChoice(getUnit(u.id), u.selected)[which].map((code) => `${u.id}|${code}`));
}
