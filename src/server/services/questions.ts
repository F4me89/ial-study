import { and, asc, desc, eq, gte, inArray, lte, notInArray, or, sql, type SQL } from "drizzle-orm";
import type { Db } from "../db/client";
import { attempts, examinerTips, files, questions, resources, topics, units, workspaceDocuments, type QuestionPart } from "../db/schema";
import { newId, sha256 } from "../lib/ids";
import { badRequest, notFound } from "../lib/http";
import { expandTopicIds } from "./flashcards";
import { optionKeys } from "./topicTree";
import { BOOKLET_SOURCES, type BookletSource, type QuestionSource } from "@shared/constants";
import { getUnit } from "@shared/curriculum";
import { madBookletFromKey, madBookletName } from "@shared/madasmaths";
import { topicalNameFromKey } from "@shared/topical/sets";

export type QuestionRow = typeof questions.$inferSelect;

export const QUESTION_STATUS_FILTERS = ["unattempted", "attempted", "incorrect", "correct"] as const;
export type QuestionStatusFilter = (typeof QUESTION_STATUS_FILTERS)[number];

export interface QuestionFilter {
  subjectId?: string;
  unitId?: string;
  topicId?: string;
  source?: QuestionSource;
  difficultyMin?: number;
  difficultyMax?: number;
  year?: number;
  series?: string;
  paperCode?: string;
  resourceId?: string;
  search?: string;
  status?: QuestionStatusFilter;
  includeArchived?: boolean;
  /** Include questions from options the student has not chosen. */
  allOptions?: boolean;
  /** "year": newest first, then fewest marks. "marks": most marks first. Without it: paper by paper. */
  sort?: "year" | "marks";
  limit?: number;
  offset?: number;
}

/** Booklet questions are answered in their booklet, so they are left out of lists, practice sets and counts. */
export const notInBooklet = notInArray(questions.source, [...BOOKLET_SOURCES]);

const latestScore = sql<number | null>`(select a.score from attempts a where a.question_id = ${questions.id} and a.status = 'marked' order by a.submitted_at desc limit 1)`;
const attemptCount = sql<number>`(select count(*) from attempts a where a.question_id = ${questions.id} and a.status in ('submitted', 'marked'))`;

/**
 * Leaves out questions that belong only to options the student did not choose. A question's options
 * come from its topics (a question can cover two set texts), or from the paper code (WHI01/1D) when
 * it has no topic. A question whose main topic belongs to no option, such as an essay that compares
 * two novels, goes by its other topics. Needs units, topics and resources joined.
 */
function inChosenOption(db: Db): SQL | undefined {
  const hidden = optionKeys(db, "hidden");
  if (!hidden.length) return undefined;
  const list = sql.join(hidden.map((k) => sql`${k}`), sql`, `);
  const ofOption = (not: SQL) => sql`exists (select 1 from json_each(${questions.extraTopicIds}) j join ${topics} x on x.id = j.value where x.option_code is not null ${not})`;
  return sql`((coalesce(${questions.unitId} || '|' || coalesce(${topics.optionCode}, substr(${resources.paperCode}, length(${questions.unitId}) + 2)), '') not in (${list})
      and (${topics.optionCode} is not null or not ${ofOption(sql``)}))
    or ${ofOption(sql`and ${questions.unitId} || '|' || x.option_code not in (${list})`)})`;
}

/** Questions filed under any of these topics, as their main topic or as one of the others they cover. */
const onTopics = (scope: string[]) =>
  or(
    inArray(questions.topicId, scope),
    sql`exists (select 1 from json_each(${questions.extraTopicIds}) j where j.value in (${sql.join(
      scope.map((s) => sql`${s}`),
      sql`, `,
    )}))`,
  );

/** Newest series first within a year. */
export const seriesRank = (col: typeof resources.series) =>
  sql`case ${col} when 'January' then 1 when 'May' then 5 when 'June' then 6 when 'October' then 10 when 'November' then 11 else 0 end`;

export function listQuestions(db: Db, f: QuestionFilter) {
  const conds: (SQL | undefined)[] = [];
  if (!f.includeArchived) conds.push(eq(questions.archived, false));
  if (f.unitId) conds.push(eq(questions.unitId, f.unitId));
  if (f.subjectId) conds.push(eq(units.subjectId, f.subjectId));
  if (f.topicId) {
    conds.push(onTopics(expandTopicIds(db, [f.topicId])));
  }
  conds.push(f.source ? eq(questions.source, f.source) : notInBooklet);
  if (f.difficultyMin) conds.push(gte(questions.difficulty, f.difficultyMin));
  if (f.difficultyMax) conds.push(lte(questions.difficulty, f.difficultyMax));
  if (f.year) conds.push(eq(resources.year, f.year));
  if (f.series) conds.push(eq(resources.series, f.series));
  if (f.paperCode) conds.push(eq(resources.paperCode, f.paperCode));
  if (f.resourceId) conds.push(eq(questions.resourceId, f.resourceId));
  if (f.search) {
    const like = `%${f.search.replace(/[%_]/g, "")}%`;
    conds.push(or(sql`${questions.title} like ${like}`, sql`${questions.contentMd} like ${like}`, sql`${questions.questionNumber} = ${f.search}`));
  }
  if (!f.allOptions) conds.push(inChosenOption(db));
  if (f.status === "unattempted") conds.push(sql`${attemptCount} = 0`);
  if (f.status === "attempted") conds.push(sql`${attemptCount} > 0`);
  if (f.status === "incorrect") conds.push(sql`${latestScore} < 0.999`);
  if (f.status === "correct") conds.push(sql`${latestScore} >= 0.999`);
  const where = and(...conds);

  const rows = db
    .select({
      q: questions,
      unitShortCode: units.shortCode,
      subjectId: units.subjectId,
      resourceTitle: resources.title,
      year: resources.year,
      series: resources.series,
      paperCode: resources.paperCode,
      latestScore,
      attemptCount,
      topicCode: topics.code,
      topicTitle: topics.title,
    })
    .from(questions)
    .innerJoin(units, eq(units.id, questions.unitId))
    .leftJoin(resources, eq(resources.id, questions.resourceId))
    .leftJoin(topics, eq(topics.id, questions.topicId))
    .where(where)
    // Within a unit, the student's own and AI-generated questions come first, then papers newest first.
    .orderBy(...(f.sort === "year" ? [desc(resources.year), asc(questions.marks)] : f.sort === "marks" ? [desc(questions.marks), desc(resources.year)] : []), asc(units.sortOrder), asc(sql`${questions.resourceId} is not null`), desc(resources.year), desc(seriesRank(resources.series)), asc(resources.paperCode), asc(sql`instr(${resources.title}, '(regional)') > 0`), asc(questions.resourceId), asc(sql`cast(${questions.questionNumber} as integer)`), desc(questions.createdAt))
    .limit(Math.min(f.limit ?? 50, 500))
    .offset(f.offset ?? 0)
    .all();
  const total = db
    .select({ n: sql<number>`count(*)` })
    .from(questions)
    .innerJoin(units, eq(units.id, questions.unitId))
    .leftJoin(resources, eq(resources.id, questions.resourceId))
    .leftJoin(topics, eq(topics.id, questions.topicId))
    .where(where)
    .get()!.n;
  return {
    total,
    questions: rows.map((r) => ({
      ...r.q,
      unitShortCode: r.unitShortCode,
      subjectId: r.subjectId,
      resource: r.q.resourceId ? { title: r.resourceTitle, year: r.year, series: r.series, paperCode: r.paperCode } : null,
      latestScore: r.latestScore,
      attemptCount: r.attemptCount,
      topicCode: r.topicCode,
      topicTitle: r.topicTitle,
    })),
  };
}

/** The question papers and mark schemes that a topic's official questions are printed in. */
export function topicFiles(db: Db, topicId: string) {
  const { questions: list } = listQuestions(db, { topicId, source: "official", limit: 500 });
  const ids = [...new Set(list.flatMap((q) => [q.resourceId, q.markSchemeResourceId]).filter((id): id is string => Boolean(id)))];
  if (!ids.length) return [];
  const rows = db.select({ id: files.id, size: files.size }).from(resources).innerJoin(files, eq(files.id, resources.fileId)).where(inArray(resources.id, ids)).all();
  return [...new Map(rows.map((r) => [r.id, r])).values()];
}

/** The booklet a stored document is: the site it comes from, and its name in the address of its page. */
export function bookletOf(catalogueKey: string | null | undefined): { source: BookletSource; name: string } | null {
  const set = topicalNameFromKey(catalogueKey);
  if (set) return { source: "topical", name: set };
  const b = madBookletFromKey(catalogueKey);
  return b ? { source: "madasmaths", name: madBookletName(b) } : null;
}

/** The examiner tips already written for a question, and whether its report has pages to write them from. */
export function tipsFor(db: Db, q: typeof questions.$inferSelect) {
  const row = db.select().from(examinerTips).where(eq(examinerTips.questionId, q.id)).get();
  const report = q.erPageStart != null && q.resourceId ? db.select({ id: resources.examinerReportId }).from(resources).where(eq(resources.id, q.resourceId)).get()?.id : null;
  return { examinerTips: row ? { ...row.tips, model: row.model } : null, canWriteTips: Boolean(report) };
}

export function getQuestion(db: Db, id: string) {
  const q = db.select().from(questions).where(eq(questions.id, id)).get();
  if (!q) throw notFound("Question");
  const resource = q.resourceId ? db.select().from(resources).where(eq(resources.id, q.resourceId)).get() : null;
  const ms = q.markSchemeResourceId ? db.select().from(resources).where(eq(resources.id, q.markSchemeResourceId)).get() : null;
  const er = resource?.examinerReportId ? db.select().from(resources).where(eq(resources.id, resource.examinerReportId)).get() : null;
  const topic = q.topicId ? db.select().from(topics).where(eq(topics.id, q.topicId)).get() : null;
  const unit = db.select().from(units).where(eq(units.id, q.unitId)).get()!;
  const sources = getUnit(q.unitId)?.assessment.sources;
  const history = db
    .select({ id: attempts.id, status: attempts.status, score: attempts.score, marksAwarded: attempts.marksAwarded, marksAvailable: attempts.marksAvailable, selfMark: attempts.selfMark, markedBy: attempts.markedBy, submittedAt: attempts.submittedAt, mode: attempts.mode })
    .from(attempts)
    .where(eq(attempts.questionId, id))
    .orderBy(desc(attempts.createdAt))
    .limit(20)
    .all();
  return {
    question: q,
    unit: { id: unit.id, shortCode: unit.shortCode, name: unit.name, subjectId: unit.subjectId },
    topic: topic ? { id: topic.id, code: topic.code, title: topic.title } : null,
    resource: resource
      ? { id: resource.id, title: resource.title, fileId: resource.fileId, year: resource.year, series: resource.series, paperCode: resource.paperCode, fromPearson: Boolean(resource.catalogueKey?.startsWith("pearson:")), booklet: bookletOf(resource.catalogueKey)?.name ?? null }
      : null,
    /** Pages to read beside the question, for example the poem it is about. */
    sourcePages: sources && q.answerPageStart != null ? { name: sources, start: q.answerPageStart, end: q.answerPageEnd ?? q.answerPageStart } : null,
    /** Where a booklet question is answered: its booklet's workspace. */
    documentId: q.layout && q.resourceId ? (db.select({ id: workspaceDocuments.id }).from(workspaceDocuments).where(and(eq(workspaceDocuments.resourceId, q.resourceId), eq(workspaceDocuments.kind, "booklet"))).get()?.id ?? null) : null,
    markScheme: ms ? { id: ms.id, title: ms.title, fileId: ms.fileId, pageStart: q.msPageStart, pageEnd: q.msPageEnd } : null,
    /** Pearson's examiner report for the paper, with the pages on this question when they are known. */
    examinerReport: er ? { id: er.id, title: er.title, fileId: er.fileId, pageStart: q.erPageStart, pageEnd: q.erPageEnd } : null,
    ...tipsFor(db, q),
    attempts: history,
  };
}

function checkTopic(db: Db, unitId: string, topicId: string | null | undefined) {
  if (!topicId) return;
  const t = db.select({ unitId: topics.unitId }).from(topics).where(eq(topics.id, topicId)).get();
  if (!t) throw notFound(`Topic ${topicId}`);
  if (t.unitId !== unitId) throw badRequest(`Topic ${topicId} belongs to ${t.unitId}, not ${unitId}. Questions cannot be filed under another unit's topics.`);
}

export interface NewQuestion {
  unitId: string;
  topicId?: string | null;
  extraTopicIds?: string[];
  source: QuestionSource;
  title: string;
  marks: number;
  difficulty?: number;
  contentMd?: string | null;
  markSchemeMd?: string | null;
  solutionMd?: string | null;
  parts?: QuestionPart[];
  commandWord?: string | null;
  generationModel?: string | null;
  resourceId?: string | null;
  questionNumber?: string | null;
  pageStart?: number | null;
  pageEnd?: number | null;
  markSchemeResourceId?: string | null;
  msPageStart?: number | null;
  msPageEnd?: number | null;
}

export function insertQuestion(db: Db, input: NewQuestion): QuestionRow {
  if (!db.select({ id: units.id }).from(units).where(eq(units.id, input.unitId)).get()) throw notFound("Unit");
  checkTopic(db, input.unitId, input.topicId);
  const extra = (input.extraTopicIds ?? []).filter((t) => t && t !== input.topicId);
  for (const t of extra) checkTopic(db, input.unitId, t);
  if (!(input.marks > 0 && input.marks <= 200)) throw badRequest("Marks must be between 1 and 200.");
  const contentHash = input.contentMd ? sha256(`${input.unitId}\n${input.contentMd.trim()}`) : null;
  if (contentHash) {
    const dup = db.select({ id: questions.id }).from(questions).where(eq(questions.contentHash, contentHash)).get();
    if (dup) return db.select().from(questions).where(eq(questions.id, dup.id)).get()!;
  }
  const row = {
    id: newId(),
    unitId: input.unitId,
    topicId: input.topicId ?? null,
    extraTopicIds: extra,
    source: input.source,
    resourceId: input.resourceId ?? null,
    questionNumber: input.questionNumber ?? null,
    pageStart: input.pageStart ?? null,
    pageEnd: input.pageEnd ?? null,
    markSchemeResourceId: input.markSchemeResourceId ?? null,
    msPageStart: input.msPageStart ?? null,
    msPageEnd: input.msPageEnd ?? null,
    marks: Math.round(input.marks),
    difficulty: Math.min(5, Math.max(1, Math.round(input.difficulty ?? 3))),
    title: input.title.trim().slice(0, 300) || "Untitled question",
    contentMd: input.contentMd ?? null,
    markSchemeMd: input.markSchemeMd ?? null,
    solutionMd: input.solutionMd ?? null,
    parts: input.parts ?? [],
    commandWord: input.commandWord || null,
    generationModel: input.generationModel ?? null,
    contentHash,
  };
  db.insert(questions).values(row).run();
  return db.select().from(questions).where(eq(questions.id, row.id)).get()!;
}

export function updateQuestion(
  db: Db,
  id: string,
  patch: Partial<Pick<NewQuestion, "topicId" | "extraTopicIds" | "title" | "difficulty" | "marks" | "pageStart" | "pageEnd" | "msPageStart" | "msPageEnd" | "questionNumber" | "markSchemeMd" | "contentMd" | "solutionMd">> & { archived?: boolean },
) {
  const q = db.select().from(questions).where(eq(questions.id, id)).get();
  if (!q) throw notFound("Question");
  if (patch.topicId !== undefined) checkTopic(db, q.unitId, patch.topicId);
  if (patch.extraTopicIds) for (const t of patch.extraTopicIds) checkTopic(db, q.unitId, t);
  if (q.source === "official" && (patch.contentMd !== undefined || patch.markSchemeMd !== undefined)) {
    throw badRequest("Official questions are shown from the uploaded PDF; their text and mark scheme cannot be edited here.");
  }
  const next: Partial<typeof questions.$inferInsert> = {};
  for (const k of ["topicId", "extraTopicIds", "title", "pageStart", "pageEnd", "msPageStart", "msPageEnd", "questionNumber", "markSchemeMd", "contentMd", "solutionMd", "archived"] as const) {
    if (patch[k] !== undefined) (next as Record<string, unknown>)[k] = patch[k];
  }
  if (patch.difficulty !== undefined) next.difficulty = Math.min(5, Math.max(1, Math.round(patch.difficulty)));
  if (patch.marks !== undefined) {
    if (!(patch.marks > 0 && patch.marks <= 200)) throw badRequest("Marks must be between 1 and 200.");
    next.marks = Math.round(patch.marks);
  }
  if (Object.keys(next).length) db.update(questions).set(next).where(eq(questions.id, id)).run();
  return db.select().from(questions).where(eq(questions.id, id)).get()!;
}

/**
 * Chooses questions for a practice set: unattempted first, then ones answered incorrectly,
 * then the rest; official questions before AI-generated ones within each group.
 */
export function pickQuestions(db: Db, opts: { unitIds: string[]; topicIds?: string[]; count: number; sources?: QuestionSource[]; onlyIncorrect?: boolean }) {
  const scope = opts.topicIds?.length ? expandTopicIds(db, opts.topicIds) : null;
  const rows = db
    .select({ id: questions.id, source: questions.source, latestScore, attemptCount, difficulty: questions.difficulty })
    .from(questions)
    .innerJoin(units, eq(units.id, questions.unitId))
    .leftJoin(resources, eq(resources.id, questions.resourceId))
    .leftJoin(topics, eq(topics.id, questions.topicId))
    .where(
      and(
        eq(questions.archived, false),
        inChosenOption(db),
        inArray(questions.unitId, opts.unitIds),
        scope ? onTopics(scope) : undefined,
        notInBooklet,
        opts.sources?.length ? inArray(questions.source, opts.sources) : undefined,
        opts.onlyIncorrect ? sql`${latestScore} < 0.999` : undefined,
      ),
    )
    .all();
  const rank = (r: (typeof rows)[number]) => (r.attemptCount === 0 ? 0 : (r.latestScore ?? 0) < 0.999 ? 1 : 2) * 10 + (r.source === "official" ? 0 : r.source === "user" ? 1 : 2);
  return rows
    .map((r) => ({ r, k: rank(r) + Math.random() }))
    .sort((a, b) => a.k - b.k)
    .slice(0, opts.count)
    .map((x) => x.r.id);
}

/** Resolves topic codes from the AI (such as "3.2") to topic ids within the unit. */
export function topicIdFromCode(db: Db, unitId: string, code: string | null | undefined): string | null {
  if (!code) return null;
  const clean = code.trim().replace(/^topic\s+/i, "");
  const row = db
    .select({ id: topics.id })
    .from(topics)
    .where(and(eq(topics.unitId, unitId), eq(topics.code, clean)))
    .get();
  return row?.id ?? null;
}

