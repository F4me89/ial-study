// Loaded into the end-to-end test server (node --import), so its downloads from Pearson and
// MadAsMaths get generated stand-ins instead of going to those websites.
import { PEARSON_BASE, standInFor } from "./pearsonStandIns.mjs";
import { MAD_BASE, sampleBooklet } from "./booklet.mjs";

const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!url.startsWith(PEARSON_BASE) && !url.startsWith(MAD_BASE)) return realFetch(input, init);
  const bytes = url.startsWith(MAD_BASE) ? await sampleBooklet({ title: url.split("/").pop() }) : await standInFor(url);
  return bytes ? new Response(bytes, { status: 200, headers: { "content-type": "application/pdf" } }) : new Response("Not found", { status: 404 });
};
