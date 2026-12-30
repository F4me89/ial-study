# Reads what is special about the Geography papers: the resource booklet at the back of the question
# paper, the marks of each part, and Unit 4, where a paper is one page with four essays to choose from.
import re
from parse import TOTAL_RE

GEOGRAPHY_UNITS = ("WGE",)
# A paper that is pictures only. Its four essays stand on page 2, as in every other Unit 4 paper.
SCANS = {"WGE04_01_que_20190626.pdf": [{"n": str(n), "marks": 60, "start": 2, "end": 2, "parts": []} for n in range(1, 5)]}
# Mark schemes without question numbers in the usual place, read by hand.
SCHEMES = {"WGE03_01_msc_20210304.pdf": {"1": [5, 6], "2": [6, 9], "3": [10, 11], "4": [12, 14], "5": [14, 16], "6": [16, 19], "7": [19, 21]}}
FIRST_FIGURE = {"WGE01": "123456", "WGE02": "1245"}


def booklet_pages(unit, pages, qs):
    """Pages of the resource booklet with the figures of a question: {n: [first, last]}."""
    last = max(q["end"] for q in qs)
    cover = next((i for i in range(last + 1, len(pages) + 1) if re.search(r"Resource Booklet", pages[i - 1]) and re.search(r"WGE0\d/01", pages[i - 1])), None)
    out, cur = {}, []
    for i in range(cover + 1, len(pages) + 1) if cover else ():
        page = pages[i - 1]
        if re.search(r"BLANK PAGE", page) or not page.strip():
            continue
        # From 2022 a line says which question a figure is for. Before that the number of the figure does.
        on = re.findall(r"relates? to Question (\d)", page)
        if not on and unit in FIRST_FIGURE:
            figures = [int(n) for n in re.findall(r"^\s*(?:[A-Z]\s+)?Figure (\d)[a-c]?\b(?! ?[:–-]|.{0,20}(?:©|[Ss]ource|adapted))", page, re.M)]
            on = [FIRST_FIGURE[unit][n - 1] for n in figures if n <= len(FIRST_FIGURE[unit])]
        if not on and re.search(r"[Aa]cknowledge|copyright|©", page):
            continue
        cur = on or cur
        for n in cur:
            out[n] = [out[n][0] if n in out else i, i]
    return out


LABEL = re.compile(r"^\s*(?:\d\s+)?(?:\(([a-e])\)\s*)?(?:\((i{1,3}|iv|v)\)(?=\s|$))?")
MARK = re.compile(r"\((\d{1,2})\)\s*$")


def part_marks(pages, q):
    """[label, marks] of each part, or [] when they do not add up."""
    letter, roman, parts = None, None, []
    for i in range(q["start"], q["end"] + 1):
        for line in pages[i - 1].splitlines():
            m = LABEL.match(line)
            if m and (m.group(1) or m.group(2)):
                if m.group(1):
                    letter, roman = m.group(1), None
                roman = m.group(2) or roman
            m = MARK.search(line)
            if m and letter:
                parts.append([f"{letter}({roman})" if roman else letter, int(m.group(1))])
    names = [p[0] for p in parts]
    letters = sorted({n[0] for n in names})
    whole = letters == [chr(97 + i) for i in range(len(letters))] and len(set(names)) == len(names)
    return parts if whole and sum(p[1] for p in parts) == q["marks"] else []


def report_essays(file, pages):
    """The four essays of a Unit 4 paper."""
    if file in SCANS:
        return SCANS[file]
    return [{"n": m.group(1), "marks": int(m.group(2)), "start": i, "end": i, "parts": []} for i, p in enumerate(pages, 1) for m in TOTAL_RE.finditer(p) if m.group(1)]


def essay_scheme(pages, numbers):
    """Pages of a Unit 4 mark scheme: every essay starts on a new page with its question."""
    starts = {}
    for i, p in enumerate(pages, 1):
        m = re.search(r"^\s*Q?\s*Question (\d)\s*[-–‘'“]", p, re.M)
        if m and m.group(1) not in starts:
            starts[m.group(1)] = i
    # The address of Pearson ends the scheme, on a page of its own or under the last lines.
    last = max(i for i, p in enumerate(pages, 1) if len(p.split("Pearson Education Limited. Registered")[0].split()) > 5)
    order = sorted(starts.items(), key=lambda x: x[1])
    ends = [b[1] - 1 for b in order[1:]] + [last]
    return {n: [a, z] for (n, a), z in zip(order, ends) if n in numbers}


def essay_report(pages):
    """Unit 4 reports go through the parts of the mark scheme for all four essays together."""
    body = [i for i, p in enumerate(pages, 1) if i > 2 and len(p.split()) > 40 and not re.search(r"BTEC qualifications are awarded|Grade [Bb]oundaries", p)]
    return [body[0], body[-1]] if body else None


NAMED = re.compile(r"^\s{0,12}(?:Questions?|Q)\s*\.?\s*(\d)(?!\d)(.{0,24})", re.I)
BARE = re.compile(r"^\s{0,12}(\d)\s*\(?[a-d]\)?\s*\(?[ivx]{0,3}\)?(?=\s|$)(.{0,24})")
REPORT_TAIL = re.compile(r"^\s*(?:Paper )?Summary\b|Grade [Bb]oundaries|Registered company|Based on (?:their|the) performance|BTEC qualifications", re.M)


def paper_report(unit, pages, numbers):
    """Pages of a report on Units 1 to 3 for each question. Two options are often discussed under one heading."""
    events = []
    for i, p in enumerate(pages, 1):
        for j, l in enumerate(l for l in p.splitlines() if l.strip()):
            m = NAMED.match(l) or BARE.match(l)
            if m:
                also = re.findall(r"(?:and|or|/|,|&)\s*(?:Q|Question )?\s*(\d)(?=[\s(]*[a-dA-D]|\s*$)", m.group(2))
                events.append((i, j, {int(n) for n in [m.group(1), *also]}))
    last = next((i for i in range(len(pages), 0, -1) if len(REPORT_TAIL.split(pages[i - 1])[0].split()) > 40), len(pages))
    out, at = {}, 0
    for n in numbers:
        at = next((k for k in range(at, len(events)) if n in events[k][2]), None)
        if at is None:
            break
        after = next(((i, j) for i, j, on in events[at + 1 :] if n not in on and min(on) > n), None)
        end = last if after is None else after[0] - 1 if after[1] <= 1 else after[0]
        out[n] = [events[at][0], max(events[at][0], end)]
    # The two fieldwork questions of Unit 2 ask the same about different places. Short reports take them as one.
    if unit == "WGE02" and len(pages) < 15 and 4 in out:
        both = [out[n] for n in (4, 5) if n in out]
        out[4] = out[5] = [both[0][0], max(z for _, z in both)]
    return out


def topics(parsed, labels):
    """{file#n: topics} from the labels: one line per paper, questions separated by spaces, topics by commas."""
    out = {}
    for p in parsed:
        k = p["key"]
        if not k["unit"].startswith(GEOGRAPHY_UNITS):
            continue
        line = labels[f"{k['unit']} {k['series']} {k['year']}"].split()
        if len(line) != len(p["qp"]):
            raise ValueError(f"{k['unit']} {k['series']} {k['year']}: {len(line)} labels for {len(p['qp'])} questions")
        for q, codes in zip(p["qp"], line):
            out[f"{k['docs']['question_paper']['file']}#{q['n']}"] = codes.split(",")
    return out


def main():
    """geography.py parsed.json geography-topics.json out.json"""
    import json, sys
    out = topics(json.load(open(sys.argv[1])), json.load(open(sys.argv[2])))
    json.dump(out, open(sys.argv[3], "w"), indent=0)
    print(len(out), "questions with topics")


if __name__ == "__main__":
    main()
