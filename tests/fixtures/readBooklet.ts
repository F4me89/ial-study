import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
import { readPage, type PageLayout } from "@shared/booklet";

/** Reads a PDF the way the app does (src/client/lib/booklet.ts), but in Node. */
export async function layoutOf(bytes: Uint8Array): Promise<PageLayout[]> {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), maxImageSize: 1, verbosity: 0 }).promise;
  const pages: PageLayout[] = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const page = await doc.getPage(n);
    const view = page.getViewport({ scale: 1 });
    pages.push(readPage({ page: n, width: view.width, height: view.height, transform: view.transform, operators: await page.getOperatorList(), ops: pdfjs.OPS, text: (await page.getTextContent()).items }));
  }
  return pages;
}
