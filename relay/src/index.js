// A small Cloudflare Worker that fetches Pearson's public exam PDFs and MadAsMaths booklets for
// the iPad app.
//
// Pearson's website tells browsers that any site may read these files, but it leaves that
// permission out when a request carries a Priority header, which Safari adds and an app cannot
// remove. MadAsMaths lets anyone download its booklets for personal use, but sends no such
// permission at all, so an app cannot read them. This Worker asks for the same file with plain
// headers and passes it on.
//
// It serves only Pearson's International A Level PDFs and the MadAsMaths booklets, only to the
// app's own address, and it stores nothing. Files behind a login stay unavailable.

const SITES = [
  {
    name: "Pearson",
    base: "https://qualifications.pearson.com",
    path: /^(\/content\/dam\/pdf\/International(?:%20|-)Advanced(?:%20|-)Level\/.+\.pdf)$/i,
  },
  {
    name: "MadAsMaths",
    base: "https://madasmaths.com",
    path: /^\/madasmaths(\/archive\/maths_booklets(?:\/[a-z0-9_-]+)+\.pdf)$/i,
  },
];
const DEFAULT_ORIGIN = "https://f4me89.github.io";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("origin");
    const allowed = String(env?.ALLOWED_ORIGIN || DEFAULT_ORIGIN).split(",").map((s) => s.trim());
    const fromApp = origin !== null && allowed.includes(origin);
    const headers = { vary: "Origin", "cache-control": "no-store", "x-content-type-options": "nosniff" };
    if (fromApp) headers["access-control-allow-origin"] = origin;
    const say = (status, text) => new Response(text, { status, headers: { ...headers, "content-type": "text/plain; charset=utf-8" } });

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...headers, "access-control-allow-methods": "GET" } });
    if (request.method !== "GET") return say(405, "Only GET is supported.");
    if (url.pathname === "/") return say(200, `The IAL Study relay is running. In the app, open Settings, Pearson papers, and paste this address: ${url.origin}`);
    if (!fromApp) return say(403, "This relay only answers the IAL Study app.");
    const site = SITES.find((s) => s.path.test(url.pathname));
    if (!site) return say(404, "This relay only fetches Pearson International A Level PDFs and MadAsMaths booklets.");

    let reply;
    try {
      // Fresh headers: nothing from the iPad's request is passed on.
      reply = await fetch(site.base + site.path.exec(url.pathname)[1], { headers: { accept: "application/pdf", "user-agent": "ial-study-relay" }, redirect: "manual" });
    } catch {
      return say(502, `The ${site.name} website could not be reached.`);
    }
    // Missing and locked files redirect to other pages. Those are not followed.
    if (reply.status >= 300 && reply.status < 400) return say(404, `${site.name} does not offer this file publicly.`);
    if (!reply.ok) return say(reply.status, `${site.name} answered with status ${reply.status}.`);
    return new Response(reply.body, { status: 200, headers: { ...headers, "content-type": reply.headers.get("content-type") ?? "application/octet-stream" } });
  },
};
