import { asc, eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { topics, units } from "../db/schema";

export type TopicRow = typeof topics.$inferSelect;

/** In-memory view of one unit's topic tree. */
export class TopicTree {
  readonly byId = new Map<string, TopicRow>();
  readonly children = new Map<string, TopicRow[]>();
  readonly roots: TopicRow[] = [];

  constructor(
    readonly unitId: string,
    rows: TopicRow[],
    readonly selectedOption: string | null,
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
    return new TopicTree(unitId, rows, unit?.selectedOption ?? null);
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

  /** History options the student has not chosen are left out of progress figures. */
  inScope(id: string): boolean {
    const row = this.byId.get(id);
    if (!row) return false;
    const optionCode = row.kind === "option" ? row.code : row.optionCode;
    if (!optionCode || !this.selectedOption) return true;
    return optionCode === this.selectedOption;
  }

  /** Rows with no children, within scope. Progress percentages are computed over these. */
  leaves(): TopicRow[] {
    return [...this.byId.values()].filter((r) => !(this.children.get(r.id)?.length) && this.inScope(r.id));
  }
}
