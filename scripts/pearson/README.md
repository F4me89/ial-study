# Pearson catalogue builder

These scripts build `src/shared/pearson/catalogue.json`, the list of Pearson Edexcel IAL past papers,
mark schemes and examiner reports that the app links to. The catalogue holds metadata only: file
names, public addresses, sizes, SHA-256 hashes, page counts, the pages each question is printed on,
the mark scheme and examiner report pages for each question, and the specification topics each
question was matched to. It holds no Pearson text. The app downloads each PDF from Pearson the first
time it is opened and keeps it on the device.

Run from a scratch folder (Python 3, `pdftotext` and `pdfinfo` from poppler):

```sh
S=path/to/ial-learning-platform/scripts/pearson
python3 $S/collect.py records.json                    # Pearson's document index (metadata)
python3 $S/sittings.py records.json sittings.json     # one row per sitting: paper, mark scheme, report
python3 $S/fetch_text.py sittings.json text question_paper,mark_scheme,examiner_report
python3 $S/run_parse.py sittings.json text parsed.json
npx tsx --tsconfig path/to/ial-learning-platform/tsconfig.json $S/dump-topics.ts topics.json
python3 $S/tag.py parsed.json topics.json text tagged.json
python3 $S/er.py tagged.json text final.json
python3 $S/build_catalogue.py final.json sittings.json text path/to/ial-learning-platform/src/shared/pearson/catalogue.json
python3 $S/retag.py path/to/ial-learning-platform/src/shared/pearson/catalogue.json topics.json text $S/fixes.json
```

To add one subject and leave the rest of the catalogue as it is, list its units in `units.py`, write
their cues in `cues.py`, and run the steps for that subject only. The last two are replaced by:

```sh
python3 $S/collect.py records.json Chemistry          # the subject's name in Pearson's index
python3 $S/add_subject.py path/to/ial-learning-platform/src/shared/pearson/catalogue.json final.json sittings.json text topics.json $S/fixes.json
```

English Literature has essay questions with no right-margin marks, so `essays.py` reads its papers, mark
schemes and reports, and matches topics by the title of the text or poem. `run_parse.py` and `er.py` call
it. Run it once more on its own, and pass its result to `add_subject.py` as a last argument:

```sh
python3 $S/essays.py parsed.json text essays.json
```

One paper (Unit 4, June 2019) is a scan with no text. Its questions were typed by hand.

German and French papers have the same form, so `languages.py` reads both: the reading, grammar and
writing questions, not the listening section. `run_parse.py` and `er.py` call it. `language-topics.json`
holds the topic of each question, matched by hand. Make the last argument of `add_subject.py` from it:

```sh
python3 $S/languages.py parsed.json $S/language-topics.json essays.json
```

Seven of these papers are scans with no text. Their page numbers are in `languages.py`.

Geography papers have a resource booklet at the back and marks that `parse.py` reads only in part.
`geography.py` finds the booklet page of each question, the marks of each part, the four essays of
Unit 4 and the report pages. `run_parse.py` and `er.py` call it. `geography-topics.json` holds the
topics of each paper, matched by hand: questions separated by spaces, topics by commas.

```sh
python3 $S/geography.py parsed.json $S/geography-topics.json essays.json
```

`fetch_text.py` keeps only the extracted text in the scratch folder, for indexing, and deletes each
PDF after reading it. Do not commit that folder.

What each step does:

- `parse.py` finds each question's pages from the "(Total for Question N = X marks)" lines, the marks
  for each part from the right-margin marks, the separate D1 answer book, and each question's pages
  in the mark scheme from its question-number column.
- `tag.py` matches each question to specification topics: TF-IDF over the topic wording, exam cues
  for the maths units (`keywords.py`), and date ranges for History. The matches are automatic, so the
  app says so and lets the student change them.
- `er.py` finds the examiner report pages that discuss each question. Reports that say Pearson
  published no report (too few candidates) are left out.
- `retag.py` is a second tagging pass over the finished catalogue. It reads the question, its mark
  scheme and what the examiner report says about it, with the cues in `cues.py`. On 116 maths questions
  labelled by hand the main topic was right for 106, against 84 after `tag.py`. Units 3 and 6 of Biology
  and all of History keep their first tags, which checked out as well or better. `fixes.json` holds tags
  corrected by hand. A changed question keeps its old tags as `was`, so the app can correct them on a
  device without touching topics the student changed.
- Papers that Pearson has not released publicly (the newest series) are listed as locked.
