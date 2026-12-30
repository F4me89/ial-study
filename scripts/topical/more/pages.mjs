// Page count, page sizes, page boxes and SHA-256 of each PDF, as pdf.js sees them. node pages.mjs WORK
import fs from "node:fs"; import crypto from "node:crypto"; import { createRequire } from "node:module";
const W = process.argv[2];
const require = createRequire(import.meta.url);
const pdfjs = await import(require.resolve("pdfjs-dist/legacy/build/pdf.mjs"));
const res = {};
for (const n of Object.keys(JSON.parse(fs.readFileSync(new URL("files.json", import.meta.url), "utf8")))) {
  const data = fs.readFileSync(`${W}/pdf/${n}.pdf`);
  const doc = await pdfjs.getDocument({ data: new Uint8Array(data), verbosity: 0, isEvalSupported: false }).promise;
  const sizes = [], views = new Set(); let rot = 0;
  for (let p = 1; p <= doc.numPages; p++) { const pg = await doc.getPage(p); const v = pg.getViewport({ scale: 1 }); sizes.push(`${+v.width.toFixed(3)}x${+v.height.toFixed(3)}`); if (pg.rotate) rot++; views.add(pg.view.join(" ")); }
  res[n] = { pages: doc.numPages, sizes, rot, views: [...views], bytes: data.length, sha256: crypto.createHash("sha256").update(data).digest("hex") };
  await doc.loadingTask.destroy();
}
fs.writeFileSync(`${W}/pages.json`, JSON.stringify(res));
