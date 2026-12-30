# Reads German and French papers. Only the units with a written paper are here (Units 2 and 4). Each
# paper starts with a listening section, questions 1 to 4, which the app leaves out. Section B is
# questions 5 to 8. Section C is one writing task in Unit 2, and in Unit 4 questions 9 to 20, one per
# topic, text or film, each with a choice of (a) or (b).
import re
from parse import content_lines, starts_question

LANGUAGE_UNITS = ("WGN", "WFR")
MARKS = {"5": 5, "6": 5, "7": 10, "8": 10, "9": 40}
CHOICES = [f"{n}({x})" for n in range(9, 21) for x in "ab"]

# These papers are scans without text. Pages read by eye: the start of questions 5 to 9 and the last
# page of question 9, or the start of questions 5 to 8, the last page of question 8 and the pages of
# questions 9 to 20.
_FOUR = {**{n: 17 for n in range(9, 13)}, **{n: 18 for n in range(13, 17)}, **{n: 19 for n in range(17, 21)}}
SCANS = {
    "WGN02_01_que_20190130.pdf": ([8, 10, 12, 15, 16], 20),
    "WGN02_01_que_20190626.pdf": ([8, 10, 12, 15, 16], 20),
    "WFR02_01_que_20190130.pdf": ([8, 10, 12, 14, 15], 19),
    "WGN04_01_que_20190130.pdf": ([8, 10, 12, 15], 16, _FOUR),
    "WGN04_01_que_20190626.pdf": ([8, 10, 12, 15], 16, _FOUR),
    "WFR04_01_que_20190130.pdf": ([8, 10, 12, 15], 16, _FOUR),
    "WFR04_01_que_20190626.pdf": ([8, 10, 12, 15], 16, _FOUR),
}

SECTION = r"^\s*SECTION\s+{}\b"
HEADING = re.compile(r"^\s*(9|1\d|20)\s*[.:]?\s+(?:Geogr|Géogr|Geschicht|Histoire|Literatur|Littérature|Film)", re.I)
# The first word of a task. The text of a task can also have "(a)" in it.
TASK = re.compile(r"^\s*(?:\d{1,2}\s*)?\(?([ab])\)\s+\S", re.I)


def section_page(pages, letter, after=1):
    return next((i for i in range(after, len(pages) + 1) if re.search(SECTION.format(letter), pages[i - 1], re.M | re.I) and not re.search(r"SECTION\s+A\b", pages[i - 1])), None)


def question(n, start, end):
    return {"n": n, "marks": MARKS.get(n, 40), "start": start, "end": end, "parts": []}


def tasks(pages, first):
    """Every (a) and (b) of questions 9 to 20: {"9(a)": (page, text)}."""
    out, n, key = {}, None, None
    for i in range(first, len(pages) + 1):
        for l in content_lines(pages[i - 1]):
            if re.search(r"Question\s+9\s*\(a\)|Schreiben Sie zwischen|Écrivez entre", l):
                return out
            if m := HEADING.match(l):
                n, key = m.group(1), None
            elif re.match(r"^\s*(EITHER|OR|SECTION C|Writing)\s*$", l):
                key = None
            elif n and TASK.match(l) and f"{n}(b)" not in out:
                # The second task of a question is (b). One paper prints (a) twice.
                key = f"{n}(b)" if f"{n}(a)" in out else f"{n}(a)"
                out[key] = [i, re.sub(TASK, lambda x: x.group(0)[-1], l).strip()]
            elif key:
                out[key][1] += " " + l.strip()
    return out


def language_questions(unit, file, pages):
    two = unit.endswith("02")
    if file in SCANS:
        starts, last, *four = SCANS[file]
        ends = [s - 1 for s in starts[1:]] + [last]
        qs = [question(str(5 + k), s, e) for k, (s, e) in enumerate(zip(starts, ends))]
        if four:
            qs += [question(n, p, p) for n in CHOICES for p in [four[0][int(re.match(r"\d+", n).group(0))]]]
    else:
        b = section_page(pages, "B")
        c = section_page(pages, "C", b)
        starts = []
        for n in range(5, 9):
            first = starts[-1] if starts else b
            at = next((i for i in range(first, c) if any(starts_question(l, n) and len(l.split()) > 2 for l in content_lines(pages[i - 1]))), None)
            if at is None:
                raise ValueError(f"{unit} {file}: no start of question {n}")
            starts.append(at)
        ends = [max(s, e - 1) for s, e in zip(starts, starts[1:] + [c])]
        for k, e in enumerate(ends):
            while e > starts[k] and not content_lines(pages[e - 1]):
                e -= 1
            ends[k] = e
        qs = [question(str(5 + k), s, e) for k, (s, e) in enumerate(zip(starts, ends))]
        if two:
            total = [i for i in range(c, len(pages) + 1) if re.search(r"TOTAL\s+FOR\s+(SECTION\s+C|PAPER)", pages[i - 1])]
            qs.append(question("9", c, total[0] if total else len(pages)))
        else:
            found = tasks(pages, c)
            if list(found) != CHOICES:
                raise ValueError(f"{unit} {file}: section C has {sorted(set(CHOICES) - set(found))} missing")
            qs += [question(n, found[n][0], found[n][0]) for n in CHOICES]
    if not two:
        # Question 8 rewrites phrases from the texts of questions 5 to 7.
        qs[3]["as"], qs[3]["ae"] = qs[0]["start"], qs[2]["end"]
    return qs


END = re.compile(r"Pearson Education Limited\.\s+Registered|\(M1\)\s*Passage\s+1|^\s*Transcripts?\b|Hörtext\s+1|^\s*(M1|M2|F1|F2)\s*:", re.M)


TABLE_HEAD = re.compile(r"^\s*(Question|Number|numbers?|Mark|Indicative content|EITHER.*|OR|\d{1,2}|Content and communication.*|(Question )?(Indicative|Content).*)\s*$", re.I)


def spans(starts, last, lines):
    """[first page, last page] for each start (page, line). Two questions share a page when there is text above the second."""
    out = []
    for k, (page, line) in enumerate(starts):
        if k + 1 < len(starts):
            np, nl = starts[k + 1]
            above = [l for l in lines[np - 1][:nl] if not TABLE_HEAD.match(l)]
            out.append([page, max(page, np if len(above) > 1 else np - 1)])
        else:
            out.append([page, max(page, last)])
    return out


def filled(pages):
    return [[l for l in p.splitlines() if l.strip()] for p in pages]


CHOICE = re.compile(r"^\s*(?:\d{1,2}\s+)?(?:(EITHER|OR)\b|(Either|Or)\s*(?:\(([ab])\))?\s*$)")
LABEL = re.compile(r"^\s*(9|1\d|20)\s*\(?([ab])\)?(?:\s+[A-ZÀ-Ý]|\s*$)")


def essay_pages(lines, first, last):
    """Mark scheme pages of questions 9(a) to 20(b), up to the page of the level grid."""
    at = [(i, j, l) for i in range(first[0], min(last, len(lines)) + 1) for j, l in enumerate(lines[i - 1]) if (i, j) > first]
    # The two tasks stand after "EITHER" and "OR",
    marks = []
    for i, j, l in at:
        word = CHOICE.match(l)
        # One scheme prints "Either (b)".
        second = word and ((word.group(1) or word.group(2)).upper() == "OR" or word.group(3) == "b")
        if word and second == (len(marks) % 2 == 1):
            marks.append((i, j))
    # or carry their number: "9a"
    labels = {}
    for i, j, l in at:
        if m := LABEL.match(l):
            labels.setdefault(f"{m.group(1)}({m.group(2)})", (i, j))
    if len(marks) != len(CHOICES) and list(labels) == CHOICES:
        marks = list(labels.values())
    if len(marks) == len(CHOICES):
        return dict(zip(CHOICES, spans(marks, max(marks[-1][0], last - 1), lines)))
    # or run together in one table per question.
    tables = [(i, j) for i, j, l in at if re.match(r"^\s*Question\s+Content and communication", l) and i < last]
    if len(tables) == 12:
        return {f"{9 + k}({x})": s for k, s in enumerate(spans(tables, last - 1, lines)) for x in "ab"}
    return {}


def language_scheme(unit, pages, numbers):
    lines = filled(pages)
    starts, prev = {}, (4, 0)
    for n in range(5, 9):
        # "5(a)", or a table headed "Question 8" with bare letters.
        for page in range(prev[0], len(pages) + 1):
            at = next((j for j, l in enumerate(lines[page - 1]) if (page, j) >= prev and re.match(rf"^\s{{0,14}}(?:Question\s+)?{n}\s*(?:\(\s*a|a\)|$)", l) and not (re.match(rf"^\s*{n}\s*$", l) and page == 4)), None)
            if at is not None:
                starts[n] = prev = (page, at)
                break
    # The text of some files ends with an empty page.
    last = max(i for i, l in enumerate(lines, 1) if l)
    end = next((i - 1 for i in range(prev[0] + 1, last + 1) if END.search(pages[i - 1])), last)
    section_c = next(((i, j) for i in range(prev[0], end + 1) for j, l in enumerate(lines[i - 1]) if (i, j) > prev and re.search(r"Section\s+C|Question\s+9\b|Indicative content|Content and communication|^\s*9\s", l, re.I)), (end, 0))
    # Question 8 ends with its part (j).
    parts = [(i, j) for i in range(prev[0], section_c[0] + 1) for j, l in enumerate(lines[i - 1]) if prev <= (i, j) < section_c and re.match(r"^\s*(?:8\s*)?\(?[c-j]\)(\s|$)", l)]
    last8 = max([prev] + parts)
    out = {str(n): s for n, s in zip(starts, spans(list(starts.values()), last8[0], lines))}
    if unit.endswith("02"):
        out["9"] = [section_c[0], end]
    else:
        grids = [i for i in range(last8[0] + 1, end + 1) if re.search(r"No rewardable", pages[i - 1])]
        # Most schemes print the level grids after the essays, two print them in front.
        after = essay_pages(lines, last8, grids[0]) if grids else {}
        out.update(after or essay_pages(lines, last8, end + 1))
    return {n: r for n, r in out.items() if n in numbers}


def language_report(unit, pages, numbers):
    """Pages of an examiner report. Reports that take a section as a whole give its pages to each question."""
    # "Question" and "Section" lose letters in some reports: "Ques on 5", "Sec on B".
    lines = filled(pages)
    flat = [(i, j, re.sub(r"\s+", " ", l.strip())) for i, p in enumerate(lines, 1) for j, l in enumerate(p)]
    head = lambda letter: [(i, j) for i, j, l in flat if re.match(rf"^S ?ec.{{0,4}}on {letter}\b", l) and not re.search(r"\(\d+ marks", l)]
    # A table of grades can repeat the section names at the end, a list of the sections stands in front.
    c = next((x for x in head("C") if x[0] > 3), None)
    b = next((x for x in reversed(head("B")) if c is None or x < c), None)
    numbered, low = {}, b or (3, 0)
    for n in range(5, 10):
        hit = next(((i, j) for i, j, l in flat if (i, j) > low and re.match(rf"^Q(?:ues.{{0,4}}on)?s? ?\.? ?{n}\b(?!, ?\d)(?! and )", l) and len(l) < 110), None)
        if hit and (n == 9 or c is None or hit < c):
            numbered[n] = low = hit
    section_c = c or numbered.get(9)
    if not section_c:
        return {}
    stop = next((i for i, j, l in flat if i > section_c[0] and re.match(r"^(General summary|Grade [Bb]oundaries|Pearson Education Limited|Registered company)", l) and j <= 3), None)
    stop = stop - 1 if stop else next((i for i, j, l in flat if i > section_c[0] and re.match(r"^(General summary|Grade [Bb]oundaries|Pearson Education Limited)", l)), len(pages))
    points = [(numbered[n], n) for n in range(5, 9) if n in numbered]
    out = {str(n): r for (_, n), r in zip(points, spans([p for p, _ in points] + [section_c], stop, lines))}
    if b:
        # A question without a heading is somewhere between its neighbours.
        for n in range(5, 9):
            if n not in numbered:
                before = max([p for p, k in points if k < n], default=b)
                after = min([p for p, k in points if k > n], default=section_c)
                out[str(n)] = spans([before, after], stop, lines)[0]
    for n in numbers:
        if int(re.match(r"\d+", n).group(0)) >= 9:
            out[n] = [section_c[0], max(section_c[0], stop)]
    return {n: r for n, r in out.items() if n in numbers}


# Topics, matched by hand from reading every text and task (language-topics.json): one entry for each of
# questions 5, 6, 7 and 9 of Unit 2, or for questions 5, 6 and 7 of Unit 4 and then "(a)/(b)" for each of
# questions 9 to 20, with the subtopic inside the topic, text or film. The last entry lists the grammar
# topics that question 8 tests.
OPTIONS = {
    "WGN": "GE HI AU BD ZK FB SO BE BA FA AL FE".split(),
    "WFR": "GE HI BG AL EV KK CR IN ML JJ JM LL".split(),
}
GRAMMAR = {"02": "G.10", "04": "G.8"}
WRITING = "W"


def language_topics(unit, labels):
    subject, half = unit[:3], unit[3:]
    split = lambda s: s.split(",")
    out = {"5": split(labels[0]), "6": split(labels[1]), "7": split(labels[2])}
    out["8"] = [GRAMMAR[half]] + [f"G.{x}" for x in split(labels[4])]
    if half == "02":
        # The text of question 8 is on the topic of question 7.
        out["8"].append(out["7"][0])
        out["9"] = split(labels[3]) + [WRITING]
        return out
    pairs = labels[3].split()
    if len(pairs) != 12:
        raise ValueError(f"{unit}: {len(pairs)} pairs of essays")
    for n, code, pair in zip(range(9, 21), OPTIONS[subject], pairs):
        for x, subs in zip("ab", pair.split("/")):
            out[f"{n}({x})"] = [f"{code}.{s}" for s in split(subs)] + [WRITING]
    return out


def main():
    """languages.py parsed.json language-topics.json out.json"""
    import json, sys
    parsed, labels, out = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), {}
    for p in parsed:
        k = p["key"]
        if not k["unit"].startswith(LANGUAGE_UNITS):
            continue
        topics = language_topics(k["unit"], labels[f"{k['unit']} {k['series']} {k['year']}"])
        for q in p["qp"]:
            out[f"{k['docs']['question_paper']['file']}#{q['n']}"] = topics[q["n"]]
    json.dump(out, open(sys.argv[3], "w"), indent=0)
    print(len(out), "questions with topics")


if __name__ == "__main__":
    main()
