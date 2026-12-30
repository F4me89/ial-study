import { and, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { questions, resources } from "../db/schema";
import { badRequest } from "../lib/http";
import { sha256 } from "../lib/ids";
import { pdfsOf, topicalKey, topicIdsOf, type TopicalIndex, type TopicalSet } from "@shared/topical/sets";
import { expandTopicIds } from "./flashcards";
import { pdfPageCount } from "./storage";

// What the app knows about the sets of questions by topic before one is opened. Opening, writing on
// and marking them works as for every other booklet (booklets.ts).

let loading: Promise<TopicalIndex> | null = null;

/** Where every set and question is. The list is long, so it is loaded when it is first needed. */
export function topicalIndex(): Promise<TopicalIndex> {
  loading ??= import("@shared/topical/topical.json").then(
    (m) => m.default as unknown as TopicalIndex,
    (err) => {
      loading = null;
      throw err;
    },
  );
  return loading;
}

/** The size of the PDFs of a set, in megabytes. */
export const setMegabytes = (set: TopicalSet) => Math.max(0.1, Math.round(pdfsOf(set).reduce((n, p) => n + p.bytes, 0) / 1e5) / 10);

/** The sets with questions on a topic or below it. The set with the most of them comes first. */
export async function topicalSetsOn(db: Db, topicId: string) {
  const { sets } = await topicalIndex();
  const scope = new Set(expandTopicIds(db, [topicId]));
  const found = sets
    .map((set) => ({ set, here: set.questions.filter((q) => topicIdsOf(set, q).some((t) => scope.has(t))) }))
    .filter((x) => x.here.length > 0)
    .sort((a, b) => b.here.length - a.here.length);
  const marked = markedNumbers(
    db,
    found.map((x) => topicalKey(x.set)),
  );
  return found.map(({ set, here }) => {
    const done = marked.get(topicalKey(set));
    return {
      name: set.name,
      title: set.title,
      mb: setMegabytes(set),
      /** Questions of the set on this topic. */
      here: here.length,
      /** How many of those are marked. null until the set has been opened. */
      marked: done ? here.filter((q) => done.has(String(q.n))).length : null,
    };
  });
}

/** The numbers of the marked questions, for each of these sets that has been opened. */
function markedNumbers(db: Db, keys: string[]): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  if (!keys.length) return out;
  const rows = db
    .select({
      key: resources.catalogueKey,
      number: questions.questionNumber,
      marked: sql<number>`exists (select 1 from attempts a where a.question_id = ${questions.id} and a.status = 'marked')`,
    })
    .from(questions)
    .innerJoin(resources, eq(resources.id, questions.resourceId))
    .where(and(inArray(resources.catalogueKey, keys), eq(questions.archived, false)))
    .all();
  for (const r of rows) {
    const done = out.get(r.key!) ?? new Set();
    if (r.marked && r.number) done.add(r.number);
    out.set(r.key!, done);
  }
  return out;
}

/** Which of a set's PDFs the student chose: told by its contents, its length, or its name on the site. */
export async function recognisePdf(set: TopicalSet, data: Buffer, name: string): Promise<string> {
  const { paper, scheme } = set;
  const sha = sha256(data);
  if (pdfsOf(set).some((p) => p.sha256 === sha)) return sha;
  const pages = await pdfPageCount(data);
  const fits = pdfsOf(set).filter((p) => p.pages === pages);
  if (fits.length === 1) return fits[0]!.sha256;
  if (scheme && fits.length === 2) return (/\bMS\b|mark.?scheme/i.test(name) ? scheme : paper).sha256;
  const found = pages === null ? "That file could not be read as a PDF." : `That PDF has ${pages} pages.`;
  throw badRequest(
    scheme
      ? `${found} The question paper of "${set.title}" has ${paper.pages} and its mark scheme has ${scheme.pages}. Check that you chose the PDFs of this set.`
      : `${found} The PDF of "${set.title}" has ${paper.pages}. Check that you chose the PDF of this set.`,
  );
}
