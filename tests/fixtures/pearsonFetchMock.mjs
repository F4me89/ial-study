// Loaded into the end-to-end test server (node --import), so its downloads from Pearson, MadAsMaths
// and Physics & Maths Tutor get generated stand-ins instead of going to those websites.
import { PEARSON_BASE, standInFor } from "./pearsonStandIns.mjs";
import { MAD_BASE, sampleBooklet } from "./booklet.mjs";
import { TOPICAL_BASE, topicalStandIn } from "./topical.mjs";

const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (![PEARSON_BASE, MAD_BASE, TOPICAL_BASE].some((base) => url.startsWith(base))) return realFetch(input, init);
  const bytes = url.startsWith(MAD_BASE) ? await sampleBooklet({ title: url.split("/").pop() }) : await (url.startsWith(TOPICAL_BASE) ? topicalStandIn(url) : standInFor(url));
  return bytes ? new Response(bytes, { status: 200, headers: { "content-type": "application/pdf" } }) : new Response("Not found", { status: 404 });
};
