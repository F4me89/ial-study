# Progress: overnight improvements

Branch: `overnight-improvements`. Nothing here is on `main`, so nothing here is on the iPad yet.

## Status

| Phase | State |
|---|---|
| 1. Bugs | in progress |
| 2. Separate subjects | not started |
| 3. Simpler design | not started |
| 4. Cheaper AI | not started |
| 5. Topical questions | not started |
| 6. Cheat sheets | not started |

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

### Extra fixes
- iPad version: when a save to the device failed (storage full, for example), the app marked it as saved and did not try again. It now tries again.

## Decisions
- Tutor messages about a question you already handed in no longer count as help on the questions still open.
- A question set (not a paper) leaves the "Continue" list once every question in it is submitted.

## Problems
- None so far.
