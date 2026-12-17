import { eq, and, notInArray } from "drizzle-orm";
import { SUBJECTS, assertCurriculumIntegrity, flattenUnitTopics } from "@shared/curriculum";
import type { Db } from "./client";
import { subjects, topics, units } from "./schema";

/**
 * Syncs subjects, units and spec topics from the curriculum data. Runs on every start.
 * User choices (unit status, History option, exam dates) and user-added topics are kept.
 */
export function seedCurriculum(db: Db): void {
  assertCurriculumIntegrity();
  db.transaction((tx) => {
    SUBJECTS.forEach((s, si) => {
      tx.insert(subjects)
        .values({ id: s.id, name: s.name, qualification: s.qualification, qualificationCode: s.qualificationCode, sortOrder: si })
        .onConflictDoUpdate({
          target: subjects.id,
          set: { name: s.name, qualification: s.qualification, qualificationCode: s.qualificationCode, sortOrder: si },
        })
        .run();

      s.units.forEach((u, ui) => {
        tx.insert(units)
          .values({
            id: u.id,
            subjectId: s.id,
            shortCode: u.shortCode,
            name: u.name,
            level: u.level,
            kind: u.kind,
            status: u.defaultStatus,
            verification: u.verification,
            sortOrder: ui,
          })
          .onConflictDoUpdate({
            target: units.id,
            // status, selectedOption and examDate are user choices: not overwritten here.
            set: { subjectId: s.id, shortCode: u.shortCode, name: u.name, level: u.level, kind: u.kind, verification: u.verification, sortOrder: ui },
          })
          .run();

        const flat = flattenUnitTopics(u);
        for (const t of flat) {
          tx.insert(topics)
            .values({
              id: t.id,
              unitId: u.id,
              parentId: t.parentId,
              code: t.code,
              title: t.title,
              summary: t.summary,
              points: t.points,
              formulas: t.formulas,
              themes: t.themes,
              depth: t.depth,
              sortOrder: t.sortOrder,
              toConfirm: t.toConfirm,
              optionCode: t.optionCode,
              kind: t.kind,
              note: t.note,
              source: "spec",
            })
            .onConflictDoUpdate({
              target: topics.id,
              set: {
                parentId: t.parentId,
                code: t.code,
                title: t.title,
                summary: t.summary,
                points: t.points,
                formulas: t.formulas,
                themes: t.themes,
                depth: t.depth,
                sortOrder: t.sortOrder,
                toConfirm: t.toConfirm,
                optionCode: t.optionCode,
                kind: t.kind,
                note: t.note,
              },
            })
            .run();
        }

        // Spec topics that left the curriculum data: delete when nothing refers to them,
        // otherwise keep them with a note so linked questions and cards are not lost.
        const keep = flat.map((t) => t.id);
        const stale = tx
          .select({ id: topics.id, depth: topics.depth })
          .from(topics)
          .where(and(eq(topics.unitId, u.id), eq(topics.source, "spec"), keep.length ? notInArray(topics.id, keep) : undefined))
          .all()
          .sort((a, b) => b.depth - a.depth);
        for (const row of stale) {
          try {
            tx.delete(topics).where(eq(topics.id, row.id)).run();
          } catch {
            tx.update(topics).set({ note: "No longer listed in the curriculum data. Kept because questions or cards refer to it." }).where(eq(topics.id, row.id)).run();
          }
        }
      });
    });
  });
}
