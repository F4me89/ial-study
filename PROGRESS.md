# Progress

## Cheaper tutor

- **Long chats are shortened.** Every message sends the chat so far, so a long chat costs more with each message. The tutor now writes itself a summary and goes on with that and the last two exchanges. This happens at about 60,000 tokens, or at 20,000 when the last reply is about an hour old or the model has changed. You still see the whole chat. The reply after that takes a few seconds longer.
- **The tutor can have its own model** in Settings, under "Tutor model". Claude Haiku 5.5 is in the list. Reading the chat from the cache costs a tenth of Sonnet's price, and everything else a twentieth.
- Not checked: how well the real tutor remembers a chat after the summary, and how well Haiku explains. The AI was a stand-in in the tests.

## Six more subjects

Built on the branch `add-subjects`. [NOTES.md](NOTES.md) lists what is missing.

### What is there
- Chemistry, Physics, English Literature, German, French and Geography. Each has its units and topics from Pearson's specification, past papers with mark schemes, flashcards, practice, timed papers and progress.
- 418 papers, 5,574 questions, 3,591 flashcards and 532 cheat sheets are new. The app now has 11 subjects.
- **Cheat sheets** cover every specification point of the new subjects.
- **Topical questions in the app.** 557 sets from Physics & Maths Tutor open in the app, with 6,126 Edexcel past paper questions: 211 sets for Biology, 167 for Mathematics, 63 for Further Mathematics, 65 for Physics and 51 for Chemistry. They are at the top of a topic's Questions tab. You write under a question, look at its part of the mark scheme, and mark it yourself or have the AI mark it out of the printed marks. A set downloads the first time you open it. After that it works offline.
- **Links to more topical questions.** All of Chemistry and Physics links to Save My Exams, and so do most of Geography and five English Literature texts. The links for Geography and English Literature lead to UK A level pages and say so.
- **More links for the subjects you had.** Biology links to the page for each topic, Mathematics to the list for each unit, and Business to all four units. Three History options have links.
- **You choose the subjects you see** in Settings, under Subjects. At first you see the five you had. Hiding a subject deletes nothing.
- **You choose your set texts and options** on the Topics page, under "Units and exam dates". Nothing is chosen for you.
- Each subject has one file with its name, colour and marking rules (`src/shared/subjects`) and one with its topics (`src/shared/curriculum`).

### What is not there
- English Language, because you asked for English Literature only.
- Speaking and listening in German and French, and the pre-release material for Geography Unit 4.
- Links to topical questions for German and French, for most English Literature texts and for some Geography topics. I found no page that is surely free and sorts them by topic or text.

### Fix: options in Geography
- The page of a Geography option, and a study session on one, guessed its topics from their codes. So "Human Health and Disease" would have shown the sheets of all four options of Unit 4. Both now use the option's own topics.
- A study session on a History option now lists the option's topics. Before, it said "No topics in scope".

### Fix: the "Check and mark it" button
- **What happened.** Handwriting that you hand in waits to be read. The page took "waiting" for "being read". It hid the button that starts the reading, and nothing ever started it.
- **What changed.** "Check and mark it" now opens the question and starts reading your writing. You check what it read, and then the marking runs. If a reading stopped halfway, you can start it again.

### What I could not check
- The real AI was never used. Reading and marking were tested with a stand-in.
- No teacher has checked the new cheat sheets, flashcards or the topic of each question.
- The Maths Genie link. That site is blocked here. I opened the other 190 addresses on 30 December 2026, and each showed the right page.
- The topics of the questions in the topical sets. A script matched them, I settled doubtful ones by reading them, and no teacher has checked them.
- The topical sets on a real iPad. The site lets an app read its files, also with the header Safari adds, so they need no relay.
- I had no real iPad or Apple Pencil.

## Fix: "Cannot reach the server" while working

- **What happened.** iPadOS can cut the app's connection to its own storage while the app stays open. After that every save failed until a restart, and the tutor said "Cannot reach the server".
- **What changed.** The app now opens a new connection and saves again by itself. If the iPad really cannot store something, the message gives the reason, for example that the storage is full.
- **What I could not check.** I cut the connection in a test browser. I cannot make a real iPad do it, so I know the fix works for this cause, not that it was the only cause.

## Built-in flashcards

### What is there
- 2,826 flashcards, for every topic of all 26 units. They cost nothing and work offline.
- They are in the daily review, in each topic's Flashcards tab and in the list on the Flashcards page. They carry the label "Built in".
- Each subject brings in up to 20 new cards a day. Your own cards come first, then topics you have started, then the unit with the nearest exam.
- History shows the cards for the option you chose. Choose it under Topics, "Units and exam dates".

### What happens to your own work
- Your own cards and your review history stay as they are. If you already had a card with the same question, yours stays and the built-in one is left out.
- You can edit, suspend or delete a built-in card. An update never brings a deleted card back and never overwrites one you edited.

### Decisions
- The cards are written from the cheat sheets in this app, which I had checked against the specifications, mark schemes and examiner reports.
- They live in `src/shared/cards`, one text file per unit. After a change, run `npx tsx scripts/cards/build.ts`. A test fails if you forget.
- No database change was needed.
- Reviews of one unit or a whole subject now start with cards that are due. New cards come after them.
- Fixed on the way: the buttons Again, Hard, Good and Easy showed a long timestamp. They now show "1 min" or "7 d".

### What I could not check
- No teacher has checked the cards. If one disagrees with your teacher or textbook, edit or suspend it, and tell me.

## Overnight improvements

All six phases are done and merged into `main`.

## Read this first

### What changed
- **Papers stay open.** You can hand in one question and carry on. Only "Finish paper" locks a paper. "Reopen" unlocks any paper, also the ones the old bug locked.
- **Flashcards are fresh.** Opening a review again always loads the right cards.
- **One subject at a time.** You pick a subject and the whole app shows only that one.
- **Simpler screens.** Five menu items. Home shows what to continue, cards due and one topic to study.
- **Cheaper AI.** Marking uses less effort, chats are cached and old pictures are not sent again. You check what the AI read before it marks. Settings shows the cost in dollars.
- **Real exam questions first.** Each topic starts with the official Pearson questions and their mark schemes. AI questions are in a separate part.
- **Cheat sheets.** 412 sheets cover every specification point of all 26 units. They cost nothing to open and work offline.

### What is not done, and what I could not test
- **The real AI was never used**, because I may not use your key. Marking, the tutor and "Re-mark" were tested with a stand-in. The real cost is not known yet.
- **No real iPad or Apple Pencil.** I tested in a desktop browser at iPad size, with a simulated pen. I did not test in Safari.
- **Real downloads from Pearson through your relay** were not tested. The tests used stand-in PDFs.
- **History options.** I could not see which ones you take, so all four are written.
- **Topic tags are not perfect.** They are right for about 9 of 10 maths questions and 8 of 10 History questions in the samples I read. If one looks wrong, tap "Edit" on the question.
- **Eight core practicals have no question** on their own topic page. I found none in those units' papers.
- **The cheat sheets were not checked by a teacher.** I wrote them from the specification, mark schemes and examiner reports. If a sheet and your teacher disagree, ask, and tell me.
- **Other websites** are linked, not copied. Most History options have no links.

### What to test first
Do these on the iPad after the merge. They take about ten minutes.
1. Open the app and pick a subject. Check that your old papers, notes and cards are there.
2. Open a paper that was locked, tap "Reopen" and write something.
3. Submit one question. Check that you can still write on the next one.
4. Let the AI mark that one answer. Check what it read, confirm it, then look at the cost in Settings.
5. Review a few flashcards, leave, and open the review again.
6. Open a cheat sheet in a topic you know well.
7. Tap "Save topic for offline" on one topic. If it says that no relay is set up, follow the link.

### How to merge
1. **Make a backup first.** In the app on your iPad: Settings, Backups, "Make a backup file", "Save to Files".
2. On github.com, open the repository `ial-study`. Tap "Compare & pull request" next to `overnight-improvements`. If you don't see it: "Pull requests", "New pull request", base `main`, compare `overnight-improvements`.
3. Tap "Create pull request", then "Merge pull request", then "Confirm merge".
4. Open the "Actions" tab and wait for the green tick on "Publish the iPad version". It takes a few minutes.
5. Open the app on the iPad with internet. Close it and open it once more. It then asks which subject you are studying.

**To undo it:** open the merged pull request on GitHub, tap "Revert" and merge the new pull request.

I tried both directions in a test browser. I made a notebook, answers and cards in the version now on `main`, then swapped in the new version, then went back. Nothing was lost. A backup file from the old version also opened in the new one.

### Tests at the end
- Typecheck passed. 247 tests passed for the server version and 243 for the iPad version (4 only apply to the server).
- 60 browser tests passed across both versions. The 4 skipped ones only apply to the other version or to one screen direction.
- The iPad build works, also under the address path your site uses.

## Status

| Phase | State |
|---|---|
| 1. Bugs | done |
| 2. Separate subjects | done |
| 3. Simpler design | done |
| 4. Cheaper AI | done |
| 5. Topical questions | done |
| 6. Cheat sheets | done |

## Done

### Phase 1a: resume papers
- Submitting one question no longer locks the paper. "Submit question" hands in one question. "Finish paper" hands in what is left and locks it.
- Finished papers, including ones locked by the old version, have a "Reopen" button on the paper page, the marking page and in the workspace.
- "Continue" is on the paper page and the dashboard, with how many questions are submitted and the marks so far.
- Submitting a question again adds a new answer. The old one, its pictures and its mark stay as they were. The latest answer counts in the total.
- Pages shared by two questions: the app asks whether the writing on that page belongs to the question, does not submit a question by itself when its only writing is on a shared page, asks which question an extra page is for, and tells the AI which question to read.

### Phase 1b: flashcards
- Reproduced: reopening a review within five minutes showed the old queue, including cards already rated. A test failed on the old build and passes on the new one.
- Fixed by dropping the queue when you leave a review.
- Also added: a "Suspend" button in the review, moving on when a card was deleted elsewhere, and ignoring the second tap of a double tap after rating.

### Phase 2: separate subjects
- The app asks for a subject the first time. After that every screen shows only that subject. The button at the top of the screen changes it. The choice is kept on the device and in the settings.
- "Mixed", "Mixed timed exam", the mixed flashcard queue and every "All subjects" filter are gone. The question bank has a "Timed set" from one subject instead.
- The server refuses a list with no subject, and refuses anything that covers two subjects.
- The tutor only gets the learning profile and pages of the subject the chat is about.

### Phase 3: simpler design
- The menu has five items: Home, Topics, Papers, Flashcards, Progress. Settings is the gear at the top. History is a tab inside Progress.
- Home shows what to continue, how many cards are due and one suggested topic. The suggestion is your weakest topic, or the next one you have not started.
- A topic page has three tabs: Cheat sheet, Questions, Flashcards.
- Topics and Papers show one unit at a time, with buttons to change unit. The app remembers the last one.
- Each screen has one main button. Filters, planners and rare tools are folded away under a line you can tap.
- Checked with screenshots in iPad portrait and landscape.

### Phase 4: cheaper AI
- Marking uses medium effort in both versions.
- The tutor's whole chat is cached for an hour, not only its instructions. A cached part costs a twentieth of the normal price.
- The tutor gets only your newest picture of working and the pages of the question on screen. Older pictures become one line of text. When you send a picture, the tutor starts by writing down what it read, so the chat can go on without it.
- The question, your answer and the marking go to the tutor once, and again only when they change.
- The examiner report no longer goes along with marking. "Examiner tips" is a button on the question and on a marked answer. The AI reads the report once per question and the app keeps the result.
- You always check what the AI read before it marks. For a whole paper, "Read my answers" reads everything, then you check one answer after another while the ones you confirmed are being marked.
- "Re-mark" marks an answer again with Claude Opus 5.6. The first marking is kept and shown under the new one.
- Settings has "What the AI costs": this month's total in dollars, the average cost per marked question, the questions that cost most, and a table by feature. A marked answer also shows its own cost.
- Prices are from Anthropic's pricing page, read on 28 December 2026.
- None of this was tried with the real AI. It was tested with a stand-in.

### Phase 5: topical questions
- The Questions tab of a topic starts with the official Pearson questions on it, with the mark scheme for each. They sort by newest year, or by most marks.
- AI questions sit below, in their own section, labelled as AI.
- "Save topic for offline" keeps the question papers and mark schemes of that topic on the device. Examiner reports are not saved.
- When PDFs can't load because no relay is set up, the screen says so and links to the setup steps.
- Each topic links to free topical questions on other sites. Nothing was copied from them. The sets that open in the app came later: see "Six more subjects".
- Topic tags were checked and improved. See "Topic tags" under Decisions.

### Phase 6: cheat sheets
- One Markdown file for each unit in `src/shared/sheets/`. They are part of the app, so opening one costs nothing and works offline.
- A sheet covers one topic, or a few small specification points that belong together. Every specification point of a finished unit is on exactly one sheet. A test checks this.
- Each sheet ends with its sources: the specification points, and the mark schemes and examiner reports used. A test checks that every paper and question named there exists.
- Every calculation was worked again by computer.
- Each sheet was opened at iPad portrait size to check that no formula or table is cut off.

| Unit | State |
|---|---|
| Biology 1 (WBI11) | done, 21 sheets |
| P1 (WMA11) | done, 11 sheets |
| P2 (WMA12) | done, 11 sheets |
| Biology 2 (WBI12) | done, 23 sheets |
| Biology 3 (WBI13) | done, 12 sheets |
| Biology 4 (WBI14) | done, 28 sheets |
| Biology 5 (WBI15) | done, 28 sheets |
| Biology 6 (WBI16) | done, 15 sheets |
| P3 (WMA13) | done, 13 sheets |
| P4 (WMA14) | done, 13 sheets |
| S1 (WST01) | done, 11 sheets |
| M1 (WME01) | done, 10 sheets |
| Business Unit 1 (WBS11) | done, 18 sheets |
| Business Unit 2 (WBS12) | done, 20 sheets |
| Business Unit 3 (WBS13) | done, 19 sheets |
| Business Unit 4 (WBS14) | done, 16 sheets |
| Further Maths FP1 (WFM01) | done, 13 sheets |
| Further Maths FP2 (WFM02) | done, 13 sheets |
| Further Maths FP3 (WFM03) | done, 16 sheets |
| Further Maths S2 (WST02) | done, 11 sheets |
| Further Maths M2 (WME02) | done, 10 sheets |
| Further Maths D1 (WDM11) | done, 12 sheets |
| History Unit 1 (WHI01), all four options | done, 16 sheets |
| History Unit 2 (WHI02), all four options | done, 16 sheets |
| History Unit 3 (WHI03), all four options | done, 20 sheets |
| History Unit 4 (WHI04), all four options | done, 16 sheets |

### Extra fixes
- Superscripts and subscripts were drawn at full size everywhere, so x² looked like x2. Two parts of the app used different versions of the maths library. Fixed.
- The save indicator now says "Saving" from the moment the pen lifts. Before, it could show "Saved" for a moment while the stroke was still being stored.
- iPad version: when a save to the device failed (storage full, for example), the app marked it as saved and did not try again. It now tries again.

## Decisions
- I could not see which History options you take, so I did History last and wrote sheets for all four options of each unit. Pick your options under Topics, with "Units and exam dates". The other options stay in the list, greyed out and marked "not your option".
- History dates that Pearson's own text does not give were checked with a web search. Those I could not confirm are left out.
- Tutor messages about a question you already handed in no longer count as help on the questions still open.
- A question set (not a paper) leaves the "Continue" list once every question in it is submitted.
- Opening a link or going back to something in another subject switches the app to that subject.
- The daily limit of new flashcards counts for each subject separately.
- Old sessions that mixed subjects show in the history of each subject they covered. They can't be resumed from "Continue".
- Papers, notebooks and chats that were never filed under a unit show in every subject. An old chat with no subject joins the subject you next use it in.
- Old activity lines with no unit, subject or document no longer show in the history. They are still in the database.
- Uploads and new notebooks need a unit now, so they always belong to a subject.
- Changing subject puts away the open tutor chat and study session. Both can be opened again.
- The question bank is reached from Topics, not from the menu.
- The study session planner is folded away on Home, under "Plan a study session".
- The full lesson, notes, tutor chats and past mistakes moved into the three topic tabs.
- Which units you take, History options and exam dates are now in a window under Topics.
- Home never guesses a History option. It suggests a History topic only after you choose your options.
- Old addresses (`/subjects`, `/history`) still work.
- Chat cache: one hour, not five minutes. Writing to it costs more, but you often work for longer than five minutes between messages.
- Your handwriting goes to the marker as the text you confirmed. The pictures go too only when there is a drawing or graph, and always for "Re-mark".
- "Mark again" is now "Re-mark". There is no button to repeat the marking with the same model.
- Costs are worked out by the app and leave out tax. Requests from before this change are included at today's prices.
- On the iPad, "Model for Re-mark" in Settings changes the stronger model.

- Topic questions: newest year first, and inside one year the shortest question first.
- Practice on a topic uses past paper questions only, unless you tick the others.
- A question that tests two topics counts in both.
- Topic tags: 10 questions per unit were checked by reading them. Many tags were wrong, so all 3,788 were worked out again from the text of the papers and mark schemes, and 1,910 changed. In the maths sample the main topic is now right for 106 of 116 questions, up from 84. History is right for about 8 of 10.
- While writing the Biology Unit 6 sheets, all 62 of its questions were read again and 33 tags were fixed. Statistics questions now sit under "Analysis". Animal behaviour questions no longer sit under "Observing animal cells".
- While writing the Business Unit 3 and 4 sheets, every question was read again. Question 1 has four or five parts on different topics but had at most three tags, so 30 questions got new tags. Each part can now be found from its own topic.
- One Business Unit 3 question (June 2021 Q2, Jamie's Italian) is about cash-flow forecasting, which is a Unit 2 topic. It stays under "Quantitative sales forecasting" because Unit 3 has nothing closer.
- 13 FP1 matrix questions got new tags, so "Combined transformations" and "Inverse transformations" now have questions.
- 35 D1 questions got corrected tags. The travelling salesman topic had almost no questions before.
- 74 M2 questions got corrected tags. Many centre of mass and collision questions had a missing or wrong second topic.
- Section headings on the sheets are in capitals. That turned the maths letter a into A, so maths in headings now keeps its own case.
- 80 S2 questions got fuller tags, found by rules on the question and mark scheme text and then checked by reading the doubtful ones. One-tailed and two-tailed tests had no questions before.
- 51 FP3 questions got corrected tags. Transformations, inverse transformations and the transpose had no questions before.
- 43 FP2 questions got corrected tags. The old tags put a fifth-roots question under separable equations, and had almost nothing under substitutions and series solutions.
- 28 more questions got extra tags, so 15 more small specification points now have questions. Eight points still show none. All eight are core practicals in Biology Units 1, 4, 5 and 6 (1.3, 1.14, 5.14, 7.7, 7.8 and CP 3, 5 and 7). A search of the question papers found nothing on them. Some of the same practicals have questions under Unit 3.
- Tables on a cheat sheet with up to three columns fit one column of the page. Wider tables run across the whole sheet.
- Save My Exams is linked, not opened in the app, because its terms forbid downloads and copies. The sets of Physics & Maths Tutor open in the app, because its terms allow downloads to your own device for personal use. The app's code holds none of their questions.

## Problems
- `~/.claude/usage.json` does not exist, so usage could not be checked before each phase.
