import { and, count, eq, isNull } from "drizzle-orm";
import type { Db } from "../db/client";
import { files, questions, resources, topics, units } from "../db/schema";
import { newId } from "../lib/ids";
import type { Catalogue, CatalogueDoc, CatalogueSitting, LockedSitting } from "@shared/pearson/types";
import { CATALOGUE_VERSION } from "@shared/pearson/version";
import { getSetting, setSetting } from "./settings";

// The built-in Pearson catalogue: official past papers, mark schemes and examiner reports, with
// every question indexed and matched to specification topics. Documents are stored as links:
// FileStorage downloads each PDF from Pearson the first time it is opened.

type DocKind = "question_paper" | "mark_scheme" | "examiner_report";

const KIND_WORDS: Record<DocKind, string> = {
  question_paper: "question paper",
  mark_scheme: "mark scheme",
  examiner_report: "examiner report",
};

export const catalogueKeyOf = (doc: Pick<CatalogueDoc, "file">) => `pearson:${doc.file}`;

/** Pearson's paper code, for example WMA11/01 or WHI01/1D. */
export const paperCodeOf = (s: Pick<CatalogueSitting, "unit" | "option">) => `${s.unit}/${s.option ?? "01"}`;

/** For example "WMA11 June 2024" or "WHI01/1D January 2024 (regional)". */
export function sittingLabel(s: Pick<CatalogueSitting, "unit" | "option" | "variant" | "series" | "year">) {
  return `${s.option ? `${s.unit}/${s.option}` : s.unit} ${s.series} ${s.year}${s.variant ? " (regional)" : ""}`;
}

export function catalogueNeedsSeeding(db: Db) {
  return getSetting<string | null>(db, "catalogue.version", null) !== CATALOGUE_VERSION;
}

export interface SeedResult {
  papers: number;
  documents: number;
  questions: number;
  linked: number;
  /** Questions moved to corrected topics. */
  retagged: number;
}

/**
 * Adds the catalogue's documents and questions to the database, or brings them up to date.
 * Questions are only added to papers that have none, so papers the student indexed themselves are
 * left alone. Topics are corrected only where they are still the ones an earlier catalogue gave. A PDF the student already uploaded is the same
 * file (same SHA-256), so its resource is adopted rather than duplicated.
 */
export function seedPearsonCatalogue(db: Db, cat: Catalogue): SeedResult {
  const result: SeedResult = { papers: 0, documents: 0, questions: 0, linked: 0, retagged: 0 };
  const unitIds = new Set(db.select({ id: units.id }).from(units).all().map((u) => u.id));
  const topicIds = new Set(db.select({ id: topics.id }).from(topics).all().map((t) => t.id));

  const upsertDoc = (s: CatalogueSitting, kind: DocKind, doc: CatalogueDoc, indexed: boolean): string => {
    const sourceUrl = cat.base + doc.path;
    db.insert(files)
      .values({ id: doc.sha256, mime: "application/pdf", size: doc.bytes, originalName: doc.file, storagePath: "", pageCount: doc.pages, sourceUrl })
      .onConflictDoNothing()
      .run();
    db.update(files).set({ sourceUrl }).where(and(eq(files.id, doc.sha256), isNull(files.sourceUrl))).run();
    const key = catalogueKeyOf(doc);
    const meta = {
      kind,
      unitId: s.unit,
      title: `${sittingLabel(s)} ${KIND_WORDS[kind]}`,
      series: s.series,
      year: s.year,
      paperCode: paperCodeOf(s),
      isOfficial: true,
      fileId: doc.sha256,
    };
    const existing = db.select({ id: resources.id }).from(resources).where(eq(resources.catalogueKey, key)).get();
    if (existing) {
      db.update(resources).set(meta).where(eq(resources.id, existing.id)).run();
      return existing.id;
    }
    result.documents++;
    const own = db
      .select({ id: resources.id, indexingStatus: resources.indexingStatus })
      .from(resources)
      .where(and(eq(resources.fileId, doc.sha256), isNull(resources.catalogueKey)))
      .get();
    if (own) {
      // The student uploaded this exact PDF before: it becomes the catalogue's copy.
      db.update(resources).set({ ...meta, catalogueKey: key, updatedAt: new Date() }).where(eq(resources.id, own.id)).run();
      return own.id;
    }
    const id = newId();
    db.insert(resources)
      .values({ id, ...meta, catalogueKey: key, indexingStatus: indexed ? "done" : "none" })
      .run();
    return id;
  };

  db.$client.transaction(() => {
    for (const s of cat.sittings) {
      if (!unitIds.has(s.unit)) continue;
      const msId = s.ms ? upsertDoc(s, "mark_scheme", s.ms, s.questions.some((q) => q.ms)) : null;
      const erId = s.er ? upsertDoc(s, "examiner_report", s.er, false) : null;
      const qpId = upsertDoc(s, "question_paper", s.qp, s.questions.length > 0);
      result.papers++;
      const qp = db.select({ markSchemeId: resources.markSchemeId, examinerReportId: resources.examinerReportId }).from(resources).where(eq(resources.id, qpId)).get()!;
      db.update(resources)
        .set({ markSchemeId: qp.markSchemeId ?? msId, examinerReportId: qp.examinerReportId ?? erId })
        .where(eq(resources.id, qpId))
        .run();

      const have = db.select({ n: count() }).from(questions).where(eq(questions.resourceId, qpId)).get()!.n;
      if (have === 0) {
        for (const q of s.questions) {
          const topicId = q.topic && topicIds.has(q.topic) ? q.topic : null;
          db.insert(questions)
            .values({
              id: newId(),
              unitId: s.unit,
              topicId,
              extraTopicIds: (q.extra ?? []).filter((t) => topicIds.has(t) && t !== topicId),
              source: "official",
              resourceId: qpId,
              questionNumber: q.n,
              pageStart: q.ps,
              pageEnd: q.pe,
              markSchemeResourceId: msId && q.ms ? msId : null,
              msPageStart: msId && q.ms ? q.ms[0] : null,
              msPageEnd: msId && q.ms ? q.ms[1] : null,
              answerPageStart: q.as ?? null,
              answerPageEnd: q.ae ?? null,
              erPageStart: erId && q.er ? q.er[0] : null,
              erPageEnd: erId && q.er ? q.er[1] : null,
              marks: q.marks,
              title: `${sittingLabel(s)} Q${q.n}`,
              parts: (q.parts ?? []).map(([label, marks]) => ({ label, marks })),
            })
            .run();
          result.questions++;
        }
      } else {
        // The paper's questions exist already (an earlier catalogue, or the student's own index).
        // Fill in page links that are still missing, and correct topics that are still the ones an
        // earlier catalogue gave. Topics the student changed stay as they are.
        for (const q of s.questions) {
          const row = db
            .select()
            .from(questions)
            .where(and(eq(questions.resourceId, qpId), eq(questions.questionNumber, q.n), eq(questions.source, "official")))
            .get();
          if (!row) continue;
          const patch: Partial<typeof questions.$inferInsert> = {};
          if (row.markSchemeResourceId == null && msId && q.ms) Object.assign(patch, { markSchemeResourceId: msId, msPageStart: q.ms[0], msPageEnd: q.ms[1] });
          if (row.erPageStart == null && erId && q.er) Object.assign(patch, { erPageStart: q.er[0], erPageEnd: q.er[1] });
          if (row.answerPageStart == null && q.as) Object.assign(patch, { answerPageStart: q.as, answerPageEnd: q.ae ?? q.as });
          if (Object.keys(patch).length) result.linked++;
          const filed = [row.topicId, ...row.extraTopicIds].filter(Boolean).join(" ");
          if (q.was && q.topic && topicIds.has(q.topic) && filed === q.was.map((c) => `${s.unit}:${c}`).join(" ")) {
            Object.assign(patch, { topicId: q.topic, extraTopicIds: (q.extra ?? []).filter((t) => topicIds.has(t)) });
            result.retagged++;
          }
          if (Object.keys(patch).length) db.update(questions).set(patch).where(eq(questions.id, row.id)).run();
        }
      }
    }
    setSetting(db, "catalogue.locked", cat.locked);
    setSetting(db, "catalogue.version", cat.version);
  })();
  return result;
}

export interface CatalogueInfo {
  version: string | null;
  /** Sittings Pearson has not released publicly, newest first. */
  locked: LockedSitting[];
}

export function catalogueInfo(db: Db): CatalogueInfo {
  const order: Record<string, number> = { January: 1, June: 6, October: 10, November: 11 };
  const locked = [...getSetting<LockedSitting[]>(db, "catalogue.locked", [])].sort(
    (a, b) => b.year - a.year || (order[b.series] ?? 0) - (order[a.series] ?? 0) || a.unit.localeCompare(b.unit),
  );
  return { version: getSetting<string | null>(db, "catalogue.version", null), locked };
}
