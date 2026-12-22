# Pearson relay

A small Cloudflare Worker that fetches Pearson's public International A Level PDFs for the IAL Study iPad app.

Pearson's website allows any site to read these files (`access-control-allow-origin: *`), but leaves that header out when a request carries a `Priority` header. Safari adds one, so the app cannot read the reply. The relay asks for the same file with plain headers and passes it on.

- It fetches only `/content/dam/pdf/International Advanced Level/` PDFs from `qualifications.pearson.com`.
- It answers only the address in `ALLOWED_ORIGIN` (`wrangler.jsonc`). Change that if you publish your own copy of the app.
- It does not follow Pearson's redirects, so papers behind a login stay locked.
- It stores nothing.

[Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/F4me89/ial-study/tree/main/relay)

Then paste the relay's `workers.dev` address into the app under Settings, Pearson papers.
