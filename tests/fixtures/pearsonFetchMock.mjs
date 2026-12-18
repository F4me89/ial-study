// Loaded into the end-to-end test server (node --import), so its downloads from Pearson get
// generated stand-ins instead of going to Pearson's website.
import { PEARSON_BASE, standInFor } from "./pearsonStandIns.mjs";

const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  if (!url.startsWith(PEARSON_BASE)) return realFetch(input, init);
  const bytes = await standInFor(url);
  return bytes ? new Response(bytes, { status: 200, headers: { "content-type": "application/pdf" } }) : new Response("Not found", { status: 404 });
};
