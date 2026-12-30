# Index of the topical question sets

These scripts build `src/shared/topical/topical.json`, the list of the Edexcel question sets by topic on
[Physics & Maths Tutor](https://www.physicsandmathstutor.com/) that open in the app. The index holds addresses,
sizes, SHA-256 hashes, page numbers, positions, marks and specification codes. It holds no text of a question.

The site's terms allow downloads to your own device for personal, non-commercial use. They forbid passing the
files on. Keep the work folder outside the repository and commit only the index.

You need Python 3 with numpy and Pillow, poppler (`pdftotext`, `pdfinfo`, `pdftoppm`) and tesseract.

```sh
W=path/to/work                             # outside the repository
T=scripts/topical
mkdir -p $W/units $W/sites/pmtq $W/bbox $W/ocr $W/ink $W/shots/proof

# Save each unit page as $W/units/<subject>-<unit>.html, for example physics-1.html.
python3 -I $T/list_sets.py $W              # pmtkeep.json: the Edexcel PDFs, numbered
# Save the address "enc" of each PDF as $W/sites/pmtq/<n>.pdf.
python3 -I $T/survey.py $W                 # adds the page count and how much text a PDF has
node $T/pages.mjs $W 0 1 $W/pages.json     # page sizes and hashes, as pdf.js sees them
python3 -I $T/bbox.py $W                   # words with positions, for PDFs with text
python3 -I $T/ocr.py $W 4                  # the same for PDFs that are pictures (slow)
python3 -I $T/ink.py $W 4                  # where a page has print
python3 -I $T/check.py $W AN1              # cuts papers and mark schemes into questions
python3 -I $T/check.py $W BD
python3 -I $T/final.py $W                  # marks and answers
python3 -I $T/dups.py $W                   # questions that are in more than one set
npx tsx scripts/pearson/dump-topics.ts $W/topics.json
python3 -I $T/match.py $W                  # specification points
python3 -I $T/build_index.py $W src/shared/topical/topical.json
```

`python3 -I $T/proof.py $W sheet.png 60 1:3` draws question 3 of PDF 1 next to its answer, cut the way the app
cuts them. The picture goes to `$W/shots/proof/sheet.png`.

## Settled by hand

- `match.py` says which specification points each set covers. `topic-fixes.json` holds the topics that were
  settled by reading the question.
- `final.py` corrects four totals that a paper misprints and three answers with the wrong number. It drops one
  answer that belongs to another question.
- `build_index.py` leaves out three sets that only repeat questions of other sets.

These use the numbers from `list_sets.py`, which follow the order of the unit pages on 30 December 2026. If the
site adds or moves a set, the numbers change. Correct them first.

`tests/unit/topicalSets.test.ts` checks the finished index.
