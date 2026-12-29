# Progress: overnight improvements

Branch: `overnight-improvements`. Nothing here is on `main`, so nothing here is on the iPad yet.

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
- None of this was tried with the real AI, because I may not use your key. It was tested with a stand-in.

### Phase 5: topical questions
- The Questions tab of a topic starts with the official Pearson questions on it, with the mark scheme for each. They sort by newest year, or by most marks.
- AI questions sit below, in their own section, labelled as AI.
- "Save topic for offline" keeps the question papers and mark schemes of that topic on the device. Examiner reports are not saved.
- When PDFs can't load because no relay is set up, the screen says so and links to the setup steps.
- Each topic links to free topical questions on other sites. Nothing was copied from them.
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
- Other sites are linked, not copied, because their terms could not be read from here. Business Units 2 to 4 and History have no such link.

## Problems
- `~/.claude/usage.json` does not exist, so usage can't be checked before each phase.
