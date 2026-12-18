# Development plan

Personal learning platform for Pearson Edexcel International Advanced Level (IAL) History, Business, Mathematics and Further Mathematics.

This file records the architecture, the phases, the decisions taken and the current status of each phase. It is updated as work progresses.

## 1. Starting point

The working directory was empty. There was no existing code, so the project is built from scratch.

Constraints found while inspecting the environment:

- Node.js 22, PostgreSQL 16 (stopped) and Chromium with Playwright 1.63 are installed. Docker is not available.
- No Anthropic API key is configured in the build environment. AI features are built against the official SDK and tested with a mocked client. Live calls need a key in `.env`.
- The build environment's network blocked `qualifications.pearson.com` at first. Unit structures were checked through search results that quote Pearson's own documents. The host was allowed later, and phase 13 checked every topic list against the specification PDFs.

## 2. Qualification structure (verified)

Sources: Pearson qualification information manuals for International Advanced Level (2023/24, 2024/25), the IAL Mathematics, Further Mathematics and Pure Mathematics specification (Issue 3, April 2019), the IAL History specification (Issue 6, July 2021) the IAL Business specification (Issue 1, September 2017) and the IAL Biology specification (Issue 2, February 2021).

### Mathematics (YMA01)

Six units: P1, P2, P3, P4 and two applied units. Permitted applied pairs are M1+S1, M1+D1, M1+M2, S1+D1 and S1+S2. The configured pair is **S1 and M1**.

| Unit | Code | Level |
|---|---|---|
| Pure Mathematics 1 | WMA11 | AS |
| Pure Mathematics 2 | WMA12 | AS |
| Pure Mathematics 3 | WMA13 | A2 |
| Pure Mathematics 4 | WMA14 | A2 |
| Statistics 1 | WST01 | AS |
| Mechanics 1 | WME01 | AS |

### Further Mathematics (YFM01)

Six units. FP1 is compulsory, plus FP2 or FP3, plus four more from FP2, FP3, M1–M3, S1–S3 and D1. Units used for Mathematics cannot count again.

The configured applied units are **S2, M2 and D1**. With FP1 and one of FP2 or FP3 that makes five units, so a sixth unit is needed. The specification allows that sixth unit to be the other Further Pure unit, M3 or S3. M3 and S3 are not in the app. FP1 is set to Taking. FP2 and FP3 start as Maybe, and the Subjects page asks the student to confirm them. If only five units are chosen, the warning says the sixth may be M3 or S3.

| Unit | Code | Level |
|---|---|---|
| Further Pure Mathematics 1 | WFM01 | AS |
| Further Pure Mathematics 2 | WFM02 | A2 |
| Further Pure Mathematics 3 | WFM03 | A2 |
| Statistics 2 | WST02 | A2 |
| Mechanics 2 | WME02 | A2 |
| Decision Mathematics 1 | WDM11 | AS |

### History (YHI01)

Four units, each with four options coded 1A to 1D within the unit (for example WHI02 option 1A). One option is studied per unit. The options are chosen by the student's centre, so the platform asks which option applies for each unit and stores the choice in Settings.

- Unit 1 (WHI01), depth study with interpretations: 1A France in revolution 1774–99, 1B Russia in revolution 1881–1917, 1C Germany 1918–45, 1D Britain 1964–90.
- Unit 2 (WHI02), breadth study with source evaluation: 1A India 1857–1948 (the Raj to Partition), 1B China 1900–76, 1C Russia 1917–91 (from Lenin to Yeltsin), 1D South Africa 1948–2014.
- Unit 3 (WHI03), thematic study with source evaluation: 1A the USA: independence to Civil War 1763–1865, 1B the British experience of warfare 1803–1945, 1C Germany: united, divided and reunited 1870–1990, 1D civil rights and race relations in the USA 1865–2009.
- Unit 4 (WHI04), international study with historical interpretations: 1A the making of modern Europe 1805–71, 1B the world in crisis 1879–1945, 1C the world divided: superpower relations 1943–90, 1D the Cold War and hot war in Asia 1945–90.

Every option now carries the specification's key topics: four per option in Units 1, 2 and 4, five in Unit 3, plus the five themes for each Unit 3 option. Each content bullet is a subtopic. The data is generated from the specification text into `src/shared/curriculum/history-options.ts`.

The specification forbids three option pairs: Unit 1 1B with Unit 2 1C, Unit 1 1C with Unit 3 1C, and Unit 3 1B with Unit 4 1A. The Subjects page warns if one is chosen. All four History units are sat in January and June.

### Business (YBS11)

Four units: WBS11 Marketing and people, WBS12 Managing business activities, WBS13 Business decisions and strategy, WBS14 Global business. Units 1 and 2 are AS, Units 3 and 4 are A2.

### Biology (YBI11)

Six units: WBI11 Molecules, diet, transport and health; WBI12 Cells, development, biodiversity and conservation; WBI13 Practical skills in biology I; WBI14 Energy, environment, microbiology and immunity; WBI15 Respiration, internal environment, coordination and gene technology; WBI16 Practical skills in biology II. Units 1 to 3 are AS, Units 4 to 6 are A2. Every unit is sat in January, June and October. Each numbered specification point (1.1 to 8.22) is a subtopic, and the 18 core practicals keep their numbers. Units 3 and 6 hold the practical skills and the core practicals they assess. Unit 5 includes a question on a pre-released scientific article, which the app does not have: the student can upload it.

Pearson also lists a newer IAL Biology specification for first certification from 2028. The app follows the 2018 specification (Issue 2) that is examined now.

### Verification status

Every unit in the curriculum data carries a `verification` field:

- `structure-verified`: unit name, code and level match Pearson documents. Topic list written from knowledge of the specification, pending a line-by-line check.
- `spec-verified`: topic list checked line by line against the official specification PDF.

The UI shows this status on each unit page. All 26 units are now `spec-verified`. The check also corrected exam series (S2 and M2 are sat in October too; History is January and June only), weightings (FP2, FP3, S2 and M2 can count towards the IAS), D1 content (no order of an algorithm, Floyd's algorithm or simplex; travelling salesman problems added) and several Pure units where content had been placed in the wrong unit.

## 3. Architecture

### Stack

| Concern | Choice | Reason |
|---|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, TanStack Query, Zustand, Tailwind CSS | Mature, fast, good iPad Safari support |
| Backend | Node.js 22, Fastify 5, Zod validation | Single process serves API and built frontend |
| Database | SQLite (better-sqlite3) through Drizzle ORM, WAL mode | Single-user app; ACID; one file to back up; Drizzle allows a later move to PostgreSQL |
| AI | Official `@anthropic-ai/sdk`, model `claude-sonnet-5-5` | Requested model; configurable; verified at startup through the Models API |
| PDF rendering | pdf.js (`pdfjs-dist`) | Standard, renders on canvas, works on iPad Safari |
| Handwriting | Custom Pointer Events engine, `perfect-freehand` stroke outlines | Pressure, coalesced and predicted events, palm rejection |
| Handwriting recognition | Claude vision | Reads handwritten mathematics and essays; returns confidence per segment so unclear parts are queried, not guessed |
| Spaced repetition | FSRS through `ts-fsrs` | Current open standard algorithm |
| Maths rendering | KaTeX | Fast, no server dependency |
| Offline | Service worker (app shell), IndexedDB operation queue | Writing on a paper works without a connection |
| PDF export | `pdf-lib` on the server | Flattens ink onto the original PDF |
| Tests | Vitest (unit and API), Playwright (end to end, pen input through CDP) | |

### Layout

```
src/shared     curriculum data, shared types and schemas, mastery rules
src/server     Fastify app, database, AI services, domain services
src/local      iPad-only version: the same routes served inside the page
src/client     React app
tests          unit, API and end-to-end tests
data           SQLite database, uploaded files, backups (not committed)
```

### Security

- The Anthropic API key lives only in the server environment. The browser never sees it; all AI calls go through the server.
- Single-user login with a scrypt-hashed password and an httpOnly session cookie. First run asks for an account to be created.
- Uploaded files stay in the private data directory and are served only to the logged-in user.
- The iPad-only version is the one exception to the server-side key rule, chosen by the user for use without a computer. The key is typed into Settings, kept in the browser's localStorage on the iPad, sent only to Anthropic, and never written to the database, the code or backup files. There is no sign-in in that version.

### iPad-only version

- Built with `VITE_LOCAL=1`. `src/local/boot.ts` starts before the app renders and intercepts the page's `/api/` requests.
- `src/local/router.ts` gives the existing route modules a Fastify-shaped object, so the same routes and services run in the page.
- `src/local/sqlite.ts` wraps sql.js (SQLite in WebAssembly) with the parts of the better-sqlite3 interface Drizzle uses. The same migrations run.
- The database is saved to IndexedDB after each change (a request that changes data waits for the save), every two seconds, and when the app goes to the background. Uploaded files are stored in IndexedDB.
- Backups are tar files with a manifest, the database and the uploaded files. Restoring checks the file and opens its database before anything is replaced.
- Hosted as static files on GitHub Pages by `.github/workflows/ipad-pages.yml`.

## 4. Data model

Main tables (Drizzle schema in `src/server/db/schema.ts`):

- `users`, `auth_sessions`
- `subjects`, `units`, `topics` (subtopics are topics with a parent). Each unit belongs to exactly one subject. S1 and M1 rows belong to Mathematics; S2, M2 and D1 rows belong to Further Mathematics.
- `questions`: official (from an uploaded paper, referenced by page range), AI-generated (labelled, with an AI-written mark scheme) or user-written. A composite foreign key `(topic_id, unit_id) → topics(id, unit_id)` makes it impossible to tag a question with a topic from another unit.
- `resources` and `files`: uploaded PDFs (question papers, mark schemes, examiner reports, notes), content-addressed by SHA-256.
- `workspace_documents`, `workspace_pages`, `ink_strokes`: handwriting. Strokes are stored in page coordinates (PDF points), so they stay in place at any zoom level.
- `sync_ops`: processed offline operation IDs, so a retried save is applied once.
- `attempts`, `markings`, `mistakes`: answers, AI marking results and categorised mistakes.
- `flashcards`, `flashcard_reviews`: FSRS state and full review history.
- `topic_progress`: evidence-based mastery state per topic, recomputed from attempts, marks and reviews.
- `learning_sessions`, `learning_events`: sessions and the activity log.
- `tutor_conversations`, `tutor_messages`: full tutor history, including the context sent with each message.
- `topic_content`: AI-generated lessons and worked examples (labelled), cached so they stay stable.
- `notes`, `settings`.

## 5. AI design

All calls use the Messages API through the official TypeScript SDK. No agent loop: the server decides what context to fetch, so answers about progress come from stored data, not from the model choosing whether to look.

| Feature | Call | Effort (default, configurable) |
|---|---|---|
| Tutor chat | Streaming, adaptive thinking | medium |
| Lesson and worked examples | Structured output | medium |
| Question generation | Structured output with Edexcel-style mark scheme | high |
| Handwriting transcription | Vision, structured output with confidence per line | medium |
| Marking | Vision plus mark scheme, structured output | high |
| Flashcard generation | Structured output | low |
| Session summary | Structured output | low |
| Past paper indexing | PDF document input, structured output | medium |

Tutor context per message: subject, unit, topic and spec points, the current question and the student's latest attempt and marking, recent mistakes on the topic, a learning-profile digest computed from the database, and summaries of earlier conversations on the same topic. The system prompt is stored with each conversation and kept unchanged, and per-turn context is sent as an appended system message, so the history stays append-only.

Model handling:

- Model ID comes from `CLAUDE_MODEL` (default `claude-sonnet-5-5`). Settings shows it; changing it means editing `.env` and restarting.
- At startup, and from the "Check the model now" button in Settings, the server calls the Models API to confirm the model is available to the key. If it is not, AI features show the error. The server never switches to another model on its own.
- Every stored AI output records the model that produced it.
- Refusals (`stop_reason: "refusal"`) are shown to the student with the category, not hidden.

Handwriting rule: transcription returns a confidence for every line. Anything below "high" is shown next to the original handwriting and must be confirmed or corrected before marking. The original strokes are never modified.

Marking rule: output is labelled "AI marking, not official examiner marking". Where an official mark scheme has been uploaded and linked, its pages are sent with the answer and the feedback says so. Otherwise the AI-written scheme (for AI questions) or general Edexcel criteria are used, and the feedback says that too.

## 6. Official material and copyright

The code redistributes no Pearson papers, mark schemes or examiner reports. It ships a catalogue (`src/shared/pearson/catalogue.json`) of the documents Pearson publishes openly: their public addresses, sizes, SHA-256 hashes and page counts, the pages each question is printed on, the mark scheme and examiner report pages for each question, and the specification topics each question was matched to. It holds no Pearson text. The scripts in `scripts/pearson/` build it from Pearson's document index and the PDFs' text, which is read once and not kept.

On first start the app adds the catalogue's papers and questions to the database: 695 sittings from 2016 to 2025, 3,788 questions, 687 mark schemes and 571 examiner reports. A PDF is downloaded from Pearson by the student's own device the first time it is opened, then kept in their private storage (`files.source_url`, with `storage_path` empty until then). Backups leave these PDFs out. Questions are added only to papers that have none, so a student's own indexing and edits are kept, and a paper the student uploaded earlier is adopted when its hash matches. The newest papers, which Pearson keeps behind a login for teachers, are listed as locked; the student can upload a copy. Every question shows its source: official (with paper code, series and year), AI-generated or user-written.

Marking an official question sends the question's pages and its mark scheme pages, plus up to three examiner report pages on the question as context. The prompt says the report never adds or removes marks.

## 7. Phases

| # | Phase | Status |
|---|---|---|
| 1 | Project setup and architecture | Done |
| 2 | Database and persistence | Done |
| 3 | Subject and unit structure | Done |
| 4 | Specification content mapping | Done, then replaced by the checked lists from phase 13 |
| 5 | AI tutor integration | Built. Tested with a mocked client, because there is no API key here |
| 6 | Learning sessions | Done |
| 7 | Question bank | Done |
| 8 | Past-paper management | Done |
| 9 | PDF examination viewer | Done |
| 10 | Handwriting workspace | Done. Pen input tested through Chromium's pen emulation |
| 11 | Handwriting recognition | Built. Tested with a mocked client |
| 12 | AI marking | Built. Tested with a mocked client |
| 13 | Line-by-line specification verification | Done for all 20 units |
| 14 | Flashcards and spaced repetition | Done |
| 15 | Progress tracking and mastery engine | Done |
| 16 | Interface refinement for iPad | Done in Chromium at iPad sizes. Check on a real iPad |
| 17 | Testing and reliability | Done: 79 unit and API tests pass (7 of them for the iPad-only storage), and the API suite passes again against the in-page server (75 pass, 4 server-only tests skipped). Of 15 end-to-end runs at iPad sizes, 14 pass and 1 is skipped on purpose (the filter test runs in landscape only) |
| 18 | Documentation | Done: `README.md`, `docs/ipad-setup.md` and `docs/ipad-only.md` |
| 19 | iPad-only version (no server) | Built and tested in Chromium: the API suite passes against the in-page server, and 13 end-to-end tests pass against the static build (1 skipped: the offline test that needs a server). Not yet run in Safari on a real iPad |
| 20 | Built-in Pearson papers and topical official questions | Done: catalogue of 695 sittings with question pages, mark scheme and examiner report pages and automatic topics; download on first open; save a unit for offline; typed answers in the workspace. 96 unit and API tests pass on the server and 92 on the in-page server (4 server-only skipped); 16 end-to-end tests pass on the server build and 15 on the iPad build (1 skipped on each by design) |

"Built" means the code is complete and passes its tests, but the output of the real model has not been seen, because the build environment has no API key.

## 8. Mastery rules

A topic's state is computed from evidence, never from reading alone:

- **Not started**: no activity.
- **Studying**: lesson opened or tutor conversation on the topic, no marked attempts.
- **Studied**: lesson completed, no marked attempts yet.
- **Understood**: at least one marked attempt scoring 50% or more.
- **Applied**: at least three marked attempts, recent weighted accuracy 65% or more, across at least two different questions.
- **Mastered**: at least five marked attempts on at least two different days, recent weighted accuracy 80% or more, and at least one attempt under exam conditions (timed or independent, no hints) scoring 75% or more.
- **Needs revision**: previously understood or better, but recent accuracy has fallen below 50%, or no practice for 30 days, or repeated flashcard lapses on the topic.

Every state is shown with the evidence behind it.

## 9. Testing plan

- Unit tests: curriculum integrity (unit separation, codes, topic ownership), mastery engine, FSRS wrapper, flashcard deduplication, stroke encoding, sync idempotency, mark aggregation.
- API tests through Fastify's `inject`, with the Claude client replaced by a mock at the service boundary.
- End-to-end tests in Chromium: account setup, session start and resume, unit selection for every maths unit, workspace pen input (pressure through CDP), eraser, undo and redo, zoom, page navigation, answer pages, reload with strokes in the same positions, offline writing then sync, flashcard review and scheduling.
- Live AI tests run only when `ANTHROPIC_API_KEY` is set.
- The iPad-only version: the API tests run again against the in-page server (`vitest.local.config.ts`), `tests/local` covers the SQLite wrapper, saving, the key and backups, and `playwright.ipad.config.ts` runs the shared end-to-end tests plus `tests/e2e-ipad` (reloads, the key form, backup and restore on a second device, offline use) against the static build.

## 10. Known limitations

- The build environment has no API key, so AI output quality cannot be checked here. The integration is tested against the SDK's types and a mocked client.
- Real Apple Pencil behaviour cannot be tested in this environment. Pen input is tested through Chromium's pen pointer emulation, which exercises the same Pointer Events code path. Check on a real iPad before relying on it in an exam.
- The iPad-only version keeps all work in one browser on one device. Backups are manual. It has not yet run in Safari on a real iPad, where storage limits and the share sheet may behave differently from Chromium.
- Built-in questions were found and filed by a script. Topics were matched by text similarity and exam cues, not by a person, so some will be wrong; the student can change them. 8 papers with no text layer have no indexed questions. Some questions have no examiner report or D1 answer book pages linked.
- Pearson can move or remove files. A failed download says so and offers upload instead. A changed file (different hash) is kept, with a note to check the question pages.
- Service workers need HTTPS. Offline mode works fully when the app is served over HTTPS or on localhost. Over plain HTTP on a local network, unsynced work is still kept in IndexedDB, but the app shell cannot load without a connection.
