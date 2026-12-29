# Finds the pages of each examiner report that discuss each question.
import json, re, sys, os, collections
sys.path.insert(0, os.path.dirname(__file__))
from essays import ESSAY_UNITS, essay_report
from geography import GEOGRAPHY_UNITS, essay_report as report_essays, paper_report
from languages import LANGUAGE_UNITS, language_report

HEAD = re.compile(r"^\s{0,10}(?:Question|Qu\.?|Q)\s*\.?\s*(\d{1,2})(?:\s*\(?[a-z]{1,4}\)?)?(?:\s*\(?[ivx]{1,4}\)?)?\s*[.:)]?(?:\s|$)", re.I)
BARE = re.compile(r"^\s{0,6}(\d{1,2})\s*\(?[a-h]\)\s*(?:\(?[ivx]{1,4}\)?)?\s*$")
TAIL = re.compile(r"Grade boundaries|Registered company number|Paper Summary|^\s*Summary\s*$", re.I | re.M)
PLACEHOLDER = re.compile(r"insufficient entries", re.I)


def er_pages(pages):
    events = []
    for i, p in enumerate(pages, 1):
        lines = [l for l in p.splitlines() if l.strip()]
        for j, l in enumerate(lines):
            m = HEAD.match(l) or BARE.match(l)
            if m:
                events.append((i, int(m.group(1)), j))
    # First appearance of each question, keeping the order increasing.
    firsts, last_n = [], 0
    for page, n, j in events:
        if n > last_n:
            firsts.append((page, n, j))
            last_n = n
    out = {}
    for k, (page, n, j) in enumerate(firsts):
        if k + 1 < len(firsts):
            npage, _, nj = firsts[k + 1]
            end = npage - 1 if nj <= 2 else npage
        else:
            end = page
            for i in range(page, len(pages) + 1):
                m = TAIL.search(pages[i - 1])
                if m and i > page:
                    before = pages[i - 1][: m.start()].strip()
                    end = i if len(before) > 200 else i - 1
                    break
                if m and i == page:
                    break
                end = i
        out[n] = (page, max(page, end))
    return out


def main():
    tagged = json.load(open(sys.argv[1])); textdir = sys.argv[2]
    stats = collections.Counter()
    for rec in tagged:
        er = rec["key"]["docs"].get("examiner_report")
        if not er or er.get("locked"):
            continue
        path = os.path.join(textdir, er["file"] + ".txt")
        if not os.path.exists(path):
            stats["missing text"] += 1
            continue
        text = open(path, encoding="utf-8", errors="replace").read()
        pages = text.split("\f")
        if pages and not pages[-1].strip():
            pages = pages[:-1]
        if PLACEHOLDER.search(text) and len(pages) <= 3:
            er["placeholder"] = True
            stats["placeholder"] += 1
            continue
        found = er_pages(pages)
        if rec["key"]["unit"].startswith(ESSAY_UNITS):
            pairs = essay_report(pages, [q["n"] for q in rec["qp"]])
            found = {**{int(n): p for n, p in pairs.items()}, **({} if pairs else found)}
        if rec["key"]["unit"] == "WGE04":
            body = report_essays(pages)
            found = {int(q["n"]): body for q in rec["qp"]} if body else {}
        elif rec["key"]["unit"].startswith(GEOGRAPHY_UNITS):
            found = paper_report(rec["key"]["unit"], pages, [int(q["n"]) for q in rec["qp"]])
        if rec["key"]["unit"].startswith(LANGUAGE_UNITS):
            pairs = language_report(rec["key"]["unit"], pages, [q["n"] for q in rec["qp"]])
            for q in rec["qp"]:
                if q["n"] in pairs:
                    q["er"] = pairs[q["n"]]
            stats["reports"] += 1
            stats["questions with pages"] += len(pairs)
            stats["questions"] += len(rec["qp"])
            continue
        hit = 0
        for q in rec["qp"]:
            n = int(re.match(r"\d+", q["n"]).group(0))
            if n in found:
                q["er"] = list(found[n]); hit += 1
        stats["reports"] += 1
        stats["questions with pages"] += hit
        stats["questions"] += len(rec["qp"])
        if hit == 0:
            stats["reports without headings"] += 1
    json.dump(tagged, open(sys.argv[3], "w"))
    print(dict(stats))


if __name__ == "__main__":
    main()
