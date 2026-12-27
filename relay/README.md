# Relay for Pearson papers and MadAsMaths booklets

A small Cloudflare Worker that fetches Pearson's public International A Level PDFs, and the MadAsMaths booklets, for the IAL Study iPad app.

Pearson's website allows any site to read these files (`access-control-allow-origin: *`), but leaves that header out when a request carries a `Priority` header. Safari adds one, so the app cannot read the reply. MadAsMaths lets anyone download its booklets for personal use, but never sends that header. The relay asks for the same file with plain headers and passes it on.

- It fetches only `/content/dam/pdf/International Advanced Level/` PDFs from `qualifications.pearson.com`, and `/archive/maths_booklets/` PDFs from `madasmaths.com` (at `/madasmaths/archive/maths_booklets/` on the relay).
- It answers only the address in `ALLOWED_ORIGIN` (`wrangler.jsonc`). Change that if you publish your own copy of the app.
- It does not follow redirects, so papers behind a login stay locked.
- It stores nothing.

[Deploy to Cloudflare](https://deploy.workers.cloudflare.com/?url=https://github.com/F4me89/ial-study/tree/main/relay)

Then paste the relay's `workers.dev` address into the app under Settings, Pearson papers.

A relay deployed before the booklets were added answers "This relay only fetches Pearson International A Level PDFs". Deploy this folder again to update it. If your Cloudflare project is connected to this repository, it updates by itself.
