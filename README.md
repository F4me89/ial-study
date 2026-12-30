# IAL Study

A personal learning platform for Pearson Edexcel International Advanced Levels in 11 subjects, built for an iPad with Apple Pencil.

It comes in two versions from the same code:

- **iPad-only version.** Runs entirely in Safari on the iPad, published free on GitHub Pages. No computer or server. Your work is stored on the iPad and you save backup files to Files. See [docs/ipad-only.md](docs/ipad-only.md).
- **Server version.** Runs on a computer that stays on. You open it from the iPad or any browser. The rest of this README describes it.

This is a personal project. Pearson did not make it and does not endorse it.

## What it covers

| Subject | Qualification | Units in the app |
|---|---|---|
| Mathematics | YMA01 | P1 (WMA11), P2 (WMA12), P3 (WMA13), P4 (WMA14), S1 (WST01), M1 (WME01) |
| Further Mathematics | YFM01 | FP1 (WFM01), FP2 (WFM02), FP3 (WFM03), S2 (WST02), M2 (WME02), D1 (WDM11) |
| History | YHI01 | WHI01 to WHI04, each with options 1A to 1D |
| Business | YBS11 | WBS11 to WBS14 |
| Biology | YBI11 | WBI11 to WBI16, including the practical skills Units 3 and 6 and all 18 core practicals |
| Chemistry | YCH11 | WCH11 to WCH16, including the practical skills Units 3 and 6 and all 16 core practicals |
| Physics | YPH11 | WPH11 to WPH16, including the practical skills Units 3 and 6 and all 16 core practicals |
| English Literature | YET01 | WET01 to WET04, with the set texts you choose |
| German | YGN01 | WGN02 and WGN04, without speaking and listening |
| French | YFR01 | WFR02 and WFR04, without speaking and listening |
| Geography | YGE01 | WGE01 to WGE04, with the options you choose in Units 3 and 4 |

The app starts with the first five. Turn the others on, or hide any you don't take, in Settings under Subjects. Hiding a subject deletes nothing. [NOTES.md](NOTES.md) lists what is missing in the added subjects.

Every topic list was checked line by line against Pearson's current specifications, listed under [Sources](#sources). Specification points are paraphrased, not copied. S1, M1, S2, M2 and D1 are separate units, each with its own topics, questions, papers, flashcards and progress. AS and A2 units are labelled.

Choose your units on the Topics page, with the "Units and exam dates" button. Each unit is Taking, Maybe or Not taking, and some units need a choice: the History option your school teaches, your set texts in English Literature, your topic, text or film in German and French, and your options in Geography. The page warns when a choice breaks the qualification rules:

- Further Mathematics is FP1, then FP2 or FP3, then four more units, six in all. With S2, M2 and D1, the sixth unit is the other Further Pure unit, M3 or S3. M3 and S3 are not in the app. FP2 and FP3 start as Maybe until you confirm them.
- Pearson does not allow three History option pairs: Unit 1 1B with Unit 2 1C, Unit 1 1C with Unit 3 1C, and Unit 3 1B with Unit 4 1A.

The curriculum lives in `src/shared/curriculum/`, and each subject's name, colour and marking rules in `src/shared/subjects/`. If Pearson changes a specification, edit those files and restart. Your unit choices, options and exam dates are kept.

## What you can do

You work in one subject at a time. The button at the top of the screen changes it, and every screen then shows only that subject. The menu has five items: Home, Topics, Papers, Flashcards and Progress. Settings is the gear at the top.

- **Home.** What to continue, how many cards are due and one suggested topic. "Plan a study session" opens the session planner.
- **Topics.** Units, topics and specification points. Each topic has three tabs: Cheat sheet, Questions and Flashcards.
- **Cheat sheets.** 944 one-page sheets cover every specification point of all 11 subjects. They are files in the app (`src/shared/sheets/`), so opening one costs nothing and works offline. Each one names its sources at the bottom. Claude wrote them from Pearson's specifications, mark schemes and examiner reports. Pearson did not check them.
- **Questions on a topic.** Topical sets come first where there are any. Then come the official Pearson questions with the mark scheme for each, sorted by newest year or most marks. AI questions sit below in their own section. "Save topic for offline" keeps the papers and mark schemes on the device.
- **Lessons.** Full lessons and worked examples written by Claude and labelled as AI-generated.
- **Question bank.** About 9,400 official questions from Pearson's past papers, each filed under a specification topic and linked to its mark scheme pages, plus questions written by Claude and your own. Filter by subject, unit, topic, source, your results, difficulty, year, exam series and paper code.
- **Past papers.** Pearson's past papers, mark schemes and examiner reports for every unit are built in: 1,113 papers from 2016 to 2025. Each PDF downloads from Pearson the first time you open it and then stays on the device. "Save for offline" downloads a unit's papers in one go. You can also upload your own documents, find the questions in them with Claude, or add questions by hand. Sit a paper as untimed practice, practice with the tutor, a timed examination or an independent examination. You can submit one question at a time while the paper stays open. "Finish paper" locks it, and "Reopen" unlocks it.
- **MadAsMaths booklets.** Maths and further maths topics have practice booklets by Dr Trifon Madas from madasmaths.com. A booklet downloads the first time you open it. Write under each question with the printed answers covered, then mark it yourself against the booklet's solution, or have Claude mark it. The booklets print no marks, so Claude decides the total and says so.
- **Topical question sets.** Biology, Mathematics, Further Mathematics, Physics and Chemistry have 557 sets of Edexcel past paper questions by topic, from physicsandmathstutor.com. A set downloads the first time you open it, both the questions and the mark scheme. Write under each question, then mark it yourself against its part of the mark scheme, or have Claude mark it out of the printed marks. [NOTES.md](NOTES.md) says what the sets cover.
- **Writing workspace.** Write on the paper's own pages with pen and highlighter, or type an answer when you submit. There is an eraser, an area clear, undo and redo, zoom, and extra lined, squared or blank answer pages. Every stroke is saved as you write. Download the result as a PDF, or submit answers for marking.
- **Marking.** Claude first reads your handwriting. The app always shows you what it read, next to your writing, and marks only what you confirm. "Re-mark" asks a stronger model to mark the answer again and keeps the first result. Your original handwriting is never changed. Marking follows the subject's rules: M, A and B marks with follow-through in Mathematics, levels and assessment objectives in History and English Literature, the four assessment objectives in Business, one mark per point in the sciences, marks per point with levels for long answers in Geography, and Pearson's grids for content and language in German and French. Feedback has ten parts and states how confident the marking is.
- **Tutor.** Open it from any page. It sees what you are working on, your latest attempt and marking, recent mistakes on the topic, a learning profile built from your records, and summaries of earlier conversations on the same topic. In timed and independent examinations it gives no hints unless you ask for one.
- **Flashcards.** 6,417 cards come with the app, for every topic of all 50 units. Spaced repetition (FSRS) decides when you see each one again, with up to 20 new cards a day in each subject. Where a unit has options or set texts, you see the cards for those you chose. You can also create, edit, suspend and delete cards, or have Claude write them from a topic. Near-duplicate cards are refused.
- **Progress.** Each topic is Not started, Studying, Studied, Understood, Applied, Mastered or Needs revision. The state comes from marked attempts and flashcard reviews, never from reading alone, and the evidence is shown. Mastered needs, among other things, a score of 75% or more under exam conditions.
- **Learning history.** Every session, attempt, marking and tutor conversation. It is a tab inside Progress.

### Labels

Every question, lesson, mark scheme and piece of feedback shows where it came from:

- **Official.** From a Pearson paper, with its paper code, series and year: one of the built-in papers, or a document you uploaded and marked as official.
- **AI-generated.** Written by Claude. The label names the model.
- **Your own.** Written by you.

Marking is always labelled "AI-generated feedback, not official examiner marking". For official questions, Claude marks against the pages of Pearson's mark scheme for that question. "Examiner tips" is a separate button: the AI sums up what the examiner report says about the question, once, and the app keeps it. The question page shows the official mark scheme and examiner report on their own, separate from the AI's feedback.

### Official papers and copyright

The app's code contains no Pearson papers, mark schemes or examiner reports. It holds a catalogue of their public addresses on Pearson's website, with page numbers, file hashes and the topic each question was matched to (`src/shared/pearson/catalogue.json`). When you open a paper, the app downloads it from Pearson and keeps it in your private data, for you alone. Backups leave Pearson's PDFs out, because they can be downloaded again.

Pearson keeps the newest papers (the 2026 series) and four October 2019 papers behind a login for teachers. The app lists them as locked. If your school gives you a copy, upload it on the Past papers page. You can upload any other document you have too. Tick "This is an official Pearson document" only for genuine Pearson documents.

MadAsMaths booklets work the same way. The code holds their addresses on madasmaths.com and none of their content. The site allows downloads for personal use and no redistribution, so each booklet goes from the site to your device, and backups leave it out.

So do the topical sets from Physics & Maths Tutor. The code holds their addresses, page positions, marks and topic codes (`src/shared/topical/topical.json`) and none of the questions. The site's terms allow downloads to your own device for personal use and forbid passing the files on.

## Requirements

- Node.js 22.5 or later.
- An Anthropic API key for the AI features. Without one, everything else works: units and topics, the question bank, past papers, writing, flashcards and progress. The AI features say plainly that they are switched off.
- For the iPad, HTTPS. See [docs/ipad-setup.md](docs/ipad-setup.md).

## Setup

```sh
npm install
cp .env.example .env
```

Open `.env` and set `ANTHROPIC_API_KEY`. Create a key in the Anthropic Console under API keys. The key stays on the server and is never sent to the browser.

```sh
npm run build
npm start
```

Open http://localhost:3000. The first visit asks you to create the app's only account: a username and a password of at least eight characters.

If `npm install` fails while building `better-sqlite3`, install your system's build tools (on a Mac, run `xcode-select --install`) and try again.

## Configuration

All settings are environment variables in `.env`. Restart the server after changing them.

| Variable | Default | Meaning |
|---|---|---|
| `ANTHROPIC_API_KEY` | empty | Your Anthropic API key. AI features are off without it. |
| `CLAUDE_MODEL` | `claude-sonnet-5-5` | The model used for the AI features. |
| `CLAUDE_MARKING_MODEL` | empty | A different model for marking answers. Empty means marking uses `CLAUDE_MODEL`. |
| `CLAUDE_TUTOR_MODEL` | empty | A different model for the tutor, for example `claude-haiku-5-5`. Empty means the tutor uses `CLAUDE_MODEL`. |
| `CLAUDE_STRONG_MODEL` | `claude-opus-5-6` | The stronger model behind the "Re-mark" button. |
| `AI_REFUSAL_FALLBACK` | `off` | What happens when Claude's safety checks decline a request. See below. |
| `AI_EFFORT_TUTOR` | `medium` | Effort for tutor replies. |
| `AI_EFFORT_MARKING` | `medium` | Effort for marking. |
| `AI_EFFORT_REMARK` | `high` | Effort for "Re-mark". |
| `AI_EFFORT_TRANSCRIPTION` | `medium` | Effort for reading handwriting and finding questions in papers. |
| `AI_EFFORT_GENERATION` | `high` | Effort for writing questions, lessons and worked examples. |
| `AI_EFFORT_LIGHT` | `low` | Effort for small tasks such as flashcards and session summaries. |
| `PORT` | `3000` | Port the server listens on. |
| `HOST` | `0.0.0.0` | Address the server binds to. Use `127.0.0.1` when a proxy on the same computer provides HTTPS. |
| `DATA_DIR` | `./data` | Folder for the database, uploaded files and backups. |
| `SECURE_COOKIES` | `false` | Set to `true` when the app is served over HTTPS. |
| `BACKUP_INTERVAL_HOURS` | `12` | Hours between automatic database backups. `0` turns them off. |
| `BACKUP_KEEP` | `30` | Number of automatic backups to keep. |

Effort levels are `low`, `medium`, `high`, `xhigh` and `max`. Higher effort gives more thorough answers, takes longer and uses more tokens.

### The Claude model

The app uses Claude Sonnet 5.5, model ID `claude-sonnet-5-5`, through Anthropic's official TypeScript SDK. At startup the server asks Anthropic's Models API whether that model is available to your key, and logs the answer. Settings shows the model and has a button to check it again.

The app never switches to another model by itself. If the model is not available, the AI features show the error. To use a different model, set `CLAUDE_MODEL` and restart. `CLAUDE_TUTOR_MODEL` and `CLAUDE_MARKING_MODEL` set a separate model for the tutor and for marking, and `CLAUDE_STRONG_MODEL` the one "Re-mark" uses. In the iPad version, all four are chosen in Settings. Every stored AI output records the model that wrote it.

When Claude's safety checks decline a request, the default (`AI_REFUSAL_FALLBACK=off`) is to tell you it was declined and stop there. With `AI_REFUSAL_FALLBACK=default`, Anthropic's server-side fallback may answer some declined requests with another model. The app then shows which model answered.

AI use is billed to your Anthropic account. Settings shows this month's total in dollars, the average cost of a marked question, the questions that cost most, and the use by feature and model. The app works this out from [Anthropic's prices](https://platform.claude.com/docs/en/about-claude/pricing), stored in `src/shared/aiPrices.ts` with the date they were checked. The figures are before tax. The bill in the Anthropic Console is the one that counts.

Every tutor message sends the chat so far. The app shortens a long chat so that this stays cheap: the tutor writes itself a short summary and goes on with that and the last two exchanges. This happens at about 60,000 tokens, or at 20,000 when the last reply is about an hour old or the model has changed. You still see the whole chat. The tutor can forget a detail from early on.

## Using it on an iPad

Without a computer, use the iPad-only version: [docs/ipad-only.md](docs/ipad-only.md).

With the server version, run the server on a computer that stays on, and open the app in Safari on the iPad. Offline writing and adding the app to the Home Screen need HTTPS. [docs/ipad-setup.md](docs/ipad-setup.md) explains how to set that up with Tailscale or your own domain, and how the pen, palm rejection and offline saving work.

## Your data

Everything lives in `DATA_DIR`:

- `ial.sqlite`: the database. It is the record of everything you do.
- `uploads/`: the PDFs you uploaded, and Pearson's PDFs once you have opened them.
- `backups/`: automatic database backups.

Handwriting is saved on the device first and then sent to the server. The status in the top bar shows Saved, Saving, Offline, Waiting to synchronise or Failed to save. Each change carries an ID, so a save that is retried is applied once.

### Backups

The server backs up the database every 12 hours and keeps the last 30, by default. In Settings, under Backups and export, you can:

- back up now;
- download a single backup;
- download everything: the database and every file you uploaded, as one archive. Pearson's PDFs are left out, because they download again when opened.

From the command line, `npm run db:backup` makes a backup.

Database backups do not include the uploaded PDFs. Use "Download everything", or copy the whole data folder, to keep those too.

### Restoring a backup

Stop the server first.

```sh
npm run db:restore                                       # lists the backups, newest first
npm run db:restore -- ial-2026-12-17T09-00-00-000Z.sqlite
```

The restore checks the backup's integrity and copies the current database to `ial.sqlite.before-restore`, so you can undo it. Start the server again afterwards.

## Development

```sh
npm run dev          # API on port 3001 and the Vite dev server on port 3000
npm run typecheck
npm test             # unit and API tests, against the server and again against the in-page server; the Claude client is mocked
npm run test:e2e     # builds the app, then runs Playwright in Chromium at iPad sizes
npm run build:ipad   # builds the iPad-only version into dist/ipad (set VITE_BASE for a sub-path)
npm run preview:ipad # serves that build on port 4173
npm run test:e2e:ipad # builds the iPad-only version and runs the end-to-end tests against it
npm run curriculum:check
npm run db:generate  # after changing src/server/db/schema.ts
```

The iPad-only version runs the same server routes inside the page. `src/local/router.ts` answers the page's `/api/` requests in place of Fastify, `src/local/sqlite.ts` runs SQLite through sql.js, and the database and files are kept in IndexedDB. The build flag `VITE_LOCAL=1` switches the client to it. `.github/workflows/ipad-pages.yml` builds it and publishes it on GitHub Pages.

The end-to-end tests start their own server on port 4310 with an empty, temporary database and AI switched off. They write with a simulated pen, through Chromium's pen input, including pressure. Pearson's PDFs are replaced by generated stand-ins with the same page counts (`tests/fixtures/pearsonStandIns.mjs`), so the tests never depend on Pearson's website. The topical sets have stand-ins too (`tests/fixtures/topical.mjs`).

The Pearson catalogue is built by the scripts in `scripts/pearson/`. Its README lists the steps. After rebuilding it, the app updates the papers and questions on its next start, keeps your work, and adds questions only to papers that have none.

The index of the topical sets is built by the scripts in `scripts/topical/` and `scripts/topical/more/`. The README there lists the steps.

```
src/shared     curriculum data, shared types, mastery rules
src/server     Fastify server, database, AI services
src/local      the iPad-only version's server: SQLite in WebAssembly, IndexedDB storage, backup files
src/client     React app
tests          unit, API and end-to-end tests
drizzle        database migrations
```

[DEVELOPMENT_PLAN.md](DEVELOPMENT_PLAN.md) records the architecture, the decisions and the status of each phase.

## Known limitations

- The app was built without an API key, so the output of the real model has not been seen. The AI code is tested against the SDK's types with a mocked client. Check the tutor, marking and handwriting reading once your key is set.
- The pen was tested with Chromium's pen emulation, not a real Apple Pencil. Try it on your iPad before relying on it in an exam.
- Offline use and adding to the Home Screen need HTTPS, or `localhost`.
- M3 and S3 are not in the app. Neither are the speaking and listening parts of German and French.
- The built-in questions were found and filed by a script, not by a person. Topics were matched automatically: if one looks wrong, change it with Edit on the question. A few questions have no examiner report pages or D1 answer book pages linked. Eight older papers have no text layer, so their questions are not indexed: index them with Claude from the paper's page, or add them by hand.
- The questions in MadAsMaths booklets are found by a script when a booklet opens. It was checked against 110 of the 146 linked booklets. A few questions print their answer in a way the app cannot cover, and a few have no printed answer.
- The questions in the topical sets were found and matched to topics by a script, with doubtful ones settled by hand. A teacher has not checked them. The sets overlap, and many questions come from UK A levels or older specifications.
- Pearson, MadAsMaths or Physics & Maths Tutor can move or remove a file. The app then says it could not download it, and you can upload your own copy.
- There is one account. The app is meant for one person on their own server.

## Sources

- [Pearson Edexcel International Advanced Level Mathematics, Further Mathematics and Pure Mathematics specification, Issue 3 (April 2019)](https://qualifications.pearson.com/content/dam/pdf/International%20Advanced%20Level/Mathematics/2018/Specification-and-Sample-Assessment/international-a-level-maths-spec.pdf)
- [Pearson Edexcel International Advanced Level History specification, Issue 6 (July 2021)](https://qualifications.pearson.com/content/dam/pdf/International%20Advanced%20Level/history/2015/specification-and-sample-assessments/IAL-History-Specification.pdf)
- [Pearson Edexcel International Advanced Level Business specification, Issue 1 (September 2017)](https://qualifications.pearson.com/content/dam/pdf/International%20Advanced%20Level/Business/2018/Specification-and-Sample-Assessment/International-A-Level-Business-Spec.pdf)
- [Pearson Edexcel International Advanced Level Biology (specification, papers and mark schemes)](https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/biology-2018.html)
- [Pearson Edexcel International Advanced Level Chemistry (specification, papers and mark schemes)](https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/chemistry-2018.html)
- [Pearson Edexcel International Advanced Level Physics (specification, papers and mark schemes)](https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/physics-2018.html)
- [Pearson Edexcel International Advanced Level English Literature (specification, papers and mark schemes)](https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/english-literature-2015.html)
- [Pearson Edexcel International Advanced Level German (specification, papers and mark schemes)](https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/german-2016.html)
- [Pearson Edexcel International Advanced Level French (specification, papers and mark schemes)](https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/french-2016.html)
- [Pearson Edexcel International Advanced Level Geography (specification, papers and mark schemes)](https://qualifications.pearson.com/en/qualifications/edexcel-international-advanced-levels/geography-2016.html)
