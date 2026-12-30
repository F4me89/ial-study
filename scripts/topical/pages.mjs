// Page count, page sizes and SHA-256 of each PDF, as pdf.js sees them.
// node pages.mjs WORK 0 1 WORK/pages.json, or in parts: node pages.mjs WORK PART OF OUT
import fs from "node:fs"; import crypto from "node:crypto"; import { createRequire } from "node:module";
const [S, part, of, out] = process.argv.slice(2);
const require = createRequire(import.meta.url);
const pdfjs = await import(require.resolve("pdfjs-dist/legacy/build/pdf.mjs"));
const K = JSON.parse(fs.readFileSync(`${S}/pmtkeep.json`, "utf8")).filter((_, i) => i % of == part);
const res = {};
for (const x of K) {
  const f = `${S}/sites/pmtq/${x.n}.pdf`; const data = fs.readFileSync(f);
  const doc = await pdfjs.getDocument({ data: new Uint8Array(data), verbosity: 0, isEvalSupported: false }).promise;
  const sizes = new Map(); let rot = 0;
  for (let p = 1; p <= doc.numPages; p++) { const pg = await doc.getPage(p); const v = pg.getViewport({ scale: 1 }); const k = `${+v.width.toFixed(3)}x${+v.height.toFixed(3)}`; sizes.set(k, (sizes.get(k) ?? 0) + 1); if (pg.rotate) rot++; if (pg.view[0] || pg.view[1]) sizes.set("offset", 1); }
  res[x.n] = { pages: doc.numPages, want: x.pages, sizes: Object.fromEntries(sizes), rot, bytes: data.length, sha256: crypto.createHash("sha256").update(data).digest("hex") };
  await doc.loadingTask.destroy();
}
fs.writeFileSync(out, JSON.stringify(res));
