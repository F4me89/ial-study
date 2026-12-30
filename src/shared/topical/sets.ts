// Questions by topic from past Edexcel papers, in the sets that Physics & Maths Tutor makes. Their
// terms allow a copy on your own device and no copy anywhere else, so topical.json holds addresses,
// checksums, marks, topics and the positions of the questions and answers on the page. It holds no
// text or picture of a question. The PDFs go from that site to the student's device when a set is
// opened. Built by scripts/topical.

export interface TopicalPdf {
  /** Address on the site, after `base`, already URL-encoded. */
  path: string;
  bytes: number;
  pages: number;
  /** Size of every page, in PDF points. */
  width: number;
  height: number;
  /** SHA-256 of the PDF when the index was built. It is the file's id in the app. */
  sha256: string;
}

/** Part of a page: its number, and where the part starts and ends, in points from the top. */
export type Band = [page: number, top: number, bottom: number];

export interface TopicalQuestion {
  /** Number as printed. Unique within a set. */
  n: number;
  marks: number;
  /** Codes in the set's unit, main topic first. A question that belongs to another unit has full ids. */
  topics: string[];
  /** Where it is printed in the question paper. */
  at: Band[];
  /** Where its answer is printed in the mark scheme. Empty when the mark scheme has none. */
  answer: Band[];
  /** The left and right edges of the answer. */
  x?: [number, number];
}

export interface TopicalSet {
  /** Its name in the address of its page, for example physics-1-momentum-set-1. */
  name: string;
  title: string;
  unit: string;
  paper: TopicalPdf;
  scheme: TopicalPdf;
  questions: TopicalQuestion[];
}

export interface TopicalIndex {
  /** Changes with the file, so that sets already opened are brought up to date. */
  version: string;
  base: string;
  sets: TopicalSet[];
}

export const PMT_HOST = "pmt.physicsandmathstutor.com";

const KEY = "topical:";

/** How an opened set is stored among the documents. */
export const topicalKey = (set: Pick<TopicalSet, "name">) => KEY + set.name;

/** The name of the set a stored document is, or null for any other document. */
export const topicalNameFromKey = (key: string | null | undefined): string | null => (key?.startsWith(KEY) ? key.slice(KEY.length) : null);

/** The topics of a question as ids, main topic first. */
export const topicIdsOf = (set: Pick<TopicalSet, "unit">, q: Pick<TopicalQuestion, "topics">): string[] => q.topics.map((t) => (t.includes(":") ? t : `${set.unit}:${t}`));
