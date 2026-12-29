import { and, eq, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
import { z } from "zod";
import type { Db } from "../db/client";
import { learningEvents, learningSessions, questions, subjects, topics, tutorConversations, units, workspaceDocuments } from "../db/schema";
import { HttpError, notFound } from "../lib/http";

// The app shows one subject at a time. Lists, queues, practice sets and the tutor all go through
// here, so a request that spans two subjects is refused instead of quietly mixing them.

/** Query string of the pages that cover a whole subject. */
export const subjectQuery = z.object({ subjectId: z.string().optional() });

export interface Scope {
  subjectId?: string | null;
  unitId?: string | null;
  unitIds?: string[] | null;
  topicId?: string | null;
  topicIds?: string[] | null;
}

const mixed = (names: string[]) => new HttpError(400, `This request mixes subjects (${names.join(" and ")}). Choose one subject at a time.`, "mixed_subjects");

const subjectName = (db: Db, id: string) => db.select({ name: subjects.name }).from(subjects).where(eq(subjects.id, id)).get()?.name ?? id;

/** The one subject a request is about, or null when it names no subject, unit or topic. */
export function scopeSubject(db: Db, scope: Scope): string | null {
  const found = new Set<string>();
  if (scope.subjectId) {
    if (!db.select({ id: subjects.id }).from(subjects).where(eq(subjects.id, scope.subjectId)).get()) throw notFound("Subject");
    found.add(scope.subjectId);
  }
  const unitIds = [...new Set([scope.unitId, ...(scope.unitIds ?? [])].filter((x): x is string => Boolean(x)))];
  if (unitIds.length) {
    const rows = db.select({ id: units.id, subjectId: units.subjectId }).from(units).where(inArray(units.id, unitIds)).all();
    if (rows.length !== unitIds.length) throw notFound(unitIds.length > 1 ? "One or more units" : "Unit");
    for (const r of rows) found.add(r.subjectId);
  }
  const topicIds = [...new Set([scope.topicId, ...(scope.topicIds ?? [])].filter((x): x is string => Boolean(x)))];
  if (topicIds.length) {
    const rows = db.select({ id: topics.id, subjectId: units.subjectId }).from(topics).innerJoin(units, eq(units.id, topics.unitId)).where(inArray(topics.id, topicIds)).all();
    if (rows.length !== topicIds.length) throw notFound(topicIds.length > 1 ? "One or more topics" : "Topic");
    for (const r of rows) found.add(r.subjectId);
  }
  if (found.size > 1) throw mixed([...found].map((id) => subjectName(db, id)));
  return found.values().next().value ?? null;
}

/** Same, for requests that must say which subject they are about. */
export function requireSubject(db: Db, scope: Scope): string {
  const id = scopeSubject(db, scope);
  if (!id) throw new HttpError(400, "Choose a subject first.", "subject_required");
  return id;
}

/** Every unit of a subject, including units the student does not take. */
export function subjectUnitIds(db: Db, subjectId: string): string[] {
  return db.select({ id: units.id }).from(units).where(eq(units.subjectId, subjectId)).all().map((u) => u.id);
}

const list = (ids: string[]) => sql.join(ids.map((id) => sql`${id}`), sql`, `);

/**
 * Documents of a subject. A question set across several units has no unit of its own, so its
 * questions decide. Notebooks and papers never filed under a unit show in every subject.
 */
export function documentInSubject(db: Db, subjectId: string): SQL {
  const ids = subjectUnitIds(db, subjectId);
  return or(
    inArray(workspaceDocuments.unitId, ids),
    and(
      isNull(workspaceDocuments.unitId),
      sql`(json_array_length(${workspaceDocuments.questionIds}) = 0 or exists (select 1 from json_each(${workspaceDocuments.questionIds}) j join questions q on q.id = j.value where q.unit_id in (${list(ids)})))`,
    ),
  )!;
}

/** The subject of a document, or null for one never filed under a unit. */
export function documentSubject(db: Db, doc: { unitId: string | null; questionIds: string[] }): string | null {
  if (doc.unitId) return scopeSubject(db, { unitId: doc.unitId });
  if (!doc.questionIds.length) return null;
  return db.select({ s: units.subjectId }).from(questions).innerJoin(units, eq(units.id, questions.unitId)).where(inArray(questions.id, doc.questionIds.slice(0, 60))).get()?.s ?? null;
}

/** Activity in a subject. Older events of a question set across units carry no unit, so its document decides. */
export function eventInSubject(db: Db, subjectId: string): SQL {
  const ids = subjectUnitIds(db, subjectId);
  return or(
    inArray(learningEvents.unitId, ids),
    and(
      isNull(learningEvents.unitId),
      or(
        eq(learningEvents.subjectId, subjectId),
        and(
          isNull(learningEvents.subjectId),
          sql`exists (select 1 from workspace_documents d, json_each(d.question_ids) j join questions q on q.id = j.value where d.id = ${learningEvents.refId} and q.unit_id in (${list(ids)}))`,
        ),
      ),
    ),
  )!;
}

/** Sessions of a subject. `past` also returns old sessions that covered several subjects, so they are not lost. */
export function sessionInSubject(db: Db, subjectId: string, past = false): SQL {
  const own = eq(learningSessions.subjectId, subjectId);
  if (!past) return own;
  return or(own, and(isNull(learningSessions.subjectId), sql`exists (select 1 from json_each(${learningSessions.unitIds}) j where j.value in (${list(subjectUnitIds(db, subjectId))}))`))!;
}

/** Tutor conversations of a subject. Old general conversations have no subject and show in every one. */
export function conversationInSubject(subjectId: string): SQL {
  return or(eq(tutorConversations.subjectId, subjectId), isNull(tutorConversations.subjectId))!;
}
