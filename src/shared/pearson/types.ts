// The built-in catalogue of Pearson Edexcel IAL past papers (src/shared/pearson/catalogue.json).
// It links to Pearson's public PDFs and indexes their questions. It holds no Pearson text: the app
// downloads each PDF from Pearson the first time it is opened. Built by scripts/pearson.

export interface CatalogueDoc {
  /** Pearson's file name, for example wma11-01-que-20240516.pdf. */
  file: string;
  /** Address on Pearson's site, after `base`, already URL-encoded. */
  path: string;
  bytes: number;
  pages: number;
  /** SHA-256 of the PDF when the catalogue was built. It is the file's id in the app. */
  sha256: string;
}

export interface CatalogueQuestion {
  /** Question number as printed. */
  n: string;
  marks: number;
  /** Pages of the question paper the question is printed on. */
  ps: number;
  pe: number;
  /** Pages of the separate answer book printed in the same PDF (Decision Mathematics). */
  as?: number;
  ae?: number;
  /** Mark scheme pages for the question. */
  ms?: [number, number];
  /** Examiner report pages that discuss the question. */
  er?: [number, number];
  /** Specification topics, matched automatically. */
  topic?: string;
  extra?: string[];
  /** Topic codes in the first catalogue, main topic first, when they were corrected since. */
  was?: string[];
  /** [label, marks] for each part, when the right-margin marks were read. */
  parts?: [string, number][];
}

export interface CatalogueSitting {
  unit: string;
  /** History option code, for example 1D. */
  option?: string;
  /** Pearson's second version of a paper for another time zone ("A"). */
  variant?: string;
  series: string;
  year: number;
  qp: CatalogueDoc;
  ms?: CatalogueDoc;
  er?: CatalogueDoc;
  questions: CatalogueQuestion[];
}

/** A sitting whose papers Pearson has not released publicly yet. */
export interface LockedSitting {
  unit: string;
  option?: string;
  variant?: string;
  series: string;
  year: number;
}

export interface Catalogue {
  version: string;
  base: string;
  sittings: CatalogueSitting[];
  locked: LockedSitting[];
}
