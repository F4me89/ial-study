# Parses pdftotext -layout output of Pearson IAL question papers and mark schemes.
import re, json

TOTAL_RE = re.compile(r"\(\s*Total\s+(?:for\s+Question\s+(\d{1,2})\s*(?:=|–|is|:)?\s*)?(\d{1,3})\s*marks?\s*\)", re.I)
PAPER_RE = re.compile(r"TOTAL\s+FOR\s+(PAPER|SECTION\s+[A-Z])\s*(?:=|IS|:)?\s*(\d{1,3})\s*MARKS", re.I)
MARK_END_RE = re.compile(r"(?:^|\s{3,})\((\d{1,2})\)\s*$")
FOOTER_RE = re.compile(r"^\s*(\*?P\d{4,6}[A-Z0-9]*\*?\s+Turn over|\*?P\d{4,6}[A-Z]{0,2}\d*\*?|Turn over|\d{1,2}|BLANK PAGE|DO NOT WRITE IN THIS AREA|Question \d+ continued|\(Total for Question.*|TOTAL FOR .*|_+|[.\s]+|©.*Pearson.*|.*Pearson Education Ltd.*)\s*$", re.I)


def pages_of(path):
    return open(path, encoding="utf-8", errors="replace").read().split("\f")


def content_lines(text):
    out = []
    for l in text.splitlines():
        l = re.sub(r"DO\s+NOT\s+WRITE\s+IN\s+THIS\s+AREA", " ", l)
        s = l.strip()
        if not s or FOOTER_RE.match(s) or not re.search(r"[A-Za-z0-9]", s):
            continue
        # Rotated margin text comes out as short fragments of capitals.
        if re.fullmatch(r"[A-Z\s]{1,30}", s) and len(s.replace(" ", "")) < 25:
            continue
        out.append(l)
    return out


def starts_question(line, n):
    # A star marks a question with extra marks for the structure of the answer.
    return re.match(rf"^\s{{0,10}}\*?\s*{n}\s*\.?(\s|$|\()", line) is not None


def add_missing(events):
    """Adds the total of a question that has none of its own: the only question of a section, or one
    whose total is not text in the PDF. The section total gives its marks. An added total carries
    the page the question ends on; its offset is that of the event it stands in front of."""
    out, section = [], []
    last = 0
    for e in events:
        if e[2] == "q":
            section.append(e)
            out.append(e)
            continue
        if e[2] == "section":
            numbers = [q[3] for q in section]
            left = e[4] - sum(q[4] for q in section)
            if None not in numbers and left > 0:
                if not section:
                    out.append((e[0], e[1], "q", last + 1, left, e[1]))
                    section = [out[-1]]
                else:
                    gaps = [n for n in range(last + 1, numbers[-1]) if n not in numbers]
                    if len(gaps) == 1:
                        i = next(i for i, q in enumerate(out) if q[2] == "q" and q[3] > gaps[0])
                        out.insert(i, ("before", 0, "q", gaps[0], left, 0))
            if section and section[-1][3]:
                last = section[-1][3]
            section = []
        elif e[2] == "paper":
            section, last = [], 0
        out.append(e)
    return out


def place_missing(pages, events):
    """Gives a question without a printed total its last page: the one before the next question starts."""
    out = []
    for i, e in enumerate(events):
        if e[0] == "before":
            prev, nxt = events[i - 1], events[i + 1]
            page = next((p for p in range(prev[0] + 1, nxt[0] + 1) if any(starts_question(l, nxt[3]) for l in content_lines(pages[p - 1]))), nxt[0])
            page = max(prev[0], page - 1)
            e = (page, len(pages[page - 1]), *e[2:5], len(pages[page - 1]))
        out.append(e)
    return out


def answer_line_pages(pages, a, b):
    return sum(1 for i in range(a, b + 1) if re.search(r"_{20,}", pages[i - 1]))


def build_run(pages, run, region_start):
    """Start and end pages for each total in a run. region_start: first page the run can use."""
    qs = []
    prev = None
    for (page, n, marks, s, e) in run:
        if prev is None:
            start = None
            for i in range(region_start, page + 1):
                if any(starts_question(l, n) for l in content_lines(pages[i - 1])):
                    start = i
                    break
            if start is None:
                start = region_start
                while start < page and not content_lines(pages[start - 1]):
                    start += 1
        else:
            ppage, pe = prev
            rest = content_lines(pages[ppage - 1][pe:])
            if any(starts_question(l, n) for l in rest):
                start = ppage
            else:
                start = min(ppage + 1, page)
                while start < page and not content_lines(pages[start - 1]):
                    start += 1
        qs.append({"n": str(n), "marks": marks, "start": start, "end": page})
        prev = (page, e)
    return qs


def parse_qp(pages):
    """Returns (questions, info). Each question: n, marks, start, end, parts; answer-book ranges for D1."""
    events = []
    for i, p in enumerate(pages, 1):
        for m in TOTAL_RE.finditer(p):
            events.append((i, m.start(), "q", int(m.group(1)) if m.group(1) else None, int(m.group(2)), m.end()))
        for m in PAPER_RE.finditer(p):
            events.append((i, m.start(), "paper" if m.group(1).upper() == "PAPER" else "section", None, int(m.group(2)), m.end()))
    events.sort()
    papers = [(e[0], e[2], e[4]) for e in events if e[2] != "q"]
    events = place_missing(pages, add_missing(events))
    runs, cur, last_n = [], [], 0
    for (page, off, kind, n, marks, end) in events:
        if kind == "paper":
            if cur:
                runs.append(cur)
            cur, last_n = [], 0
            continue
        if kind != "q":
            continue
        num = n if n is not None else last_n + 1
        if n is not None and n <= last_n and cur:
            if n == last_n and cur[-1][0] == page:
                continue
            runs.append(cur)
            cur = []
        cur.append((page, num, marks, off, end))
        last_n = num
    if cur:
        runs.append(cur)
    if not runs:
        return [], {"error": "no question totals"}
    # With two matching runs (Decision Mathematics), one is the answer book: it has the ruled lines.
    info = {"paperTotals": [(p, k.upper(), m) for (p, k, m) in papers], "runs": len(runs)}
    regions = []
    prev_end = 1
    for r in runs:
        regions.append(prev_end + 1 if prev_end > 1 else 2)
        prev_end = r[-1][0]
    main_i, book_i = 0, None
    if len(runs) > 1 and [t[1] for t in runs[0]] == [t[1] for t in runs[1]]:
        a = answer_line_pages(pages, regions[0], runs[0][-1][0])
        b = answer_line_pages(pages, regions[1], runs[1][-1][0])
        main_i, book_i = (0, 1) if a <= b else (1, 0)
    qs = build_run(pages, runs[main_i], regions[main_i])
    if book_i is not None:
        book = build_run(pages, runs[book_i], regions[book_i])
        for q, b in zip(qs, book):
            q["answerStart"], q["answerEnd"] = b["start"], b["end"]
        info["answerBook"] = True
    for q in qs:
        q["parts"] = parts_for(pages, q)
    return qs, info


def parts_for(pages, q):
    letter = roman = None
    parts = []
    for pg in range(q["start"], q["end"] + 1):
        for line in pages[pg - 1].splitlines():
            m = re.match(r"^\s{0,14}(?:\d{1,2}\s*\.?\s*)?\(([a-h])\)\s*(?:\(([ivx]{1,4})\))?", line)
            if m:
                letter, roman = m.group(1), m.group(2)
            else:
                m2 = re.match(r"^\s{0,20}\(([ivx]{1,4})\)", line)
                if m2 and letter is not None:
                    roman = m2.group(1)
                elif m2 and letter is None:
                    roman = m2.group(1)
            mk = MARK_END_RE.search(line)
            if mk and (letter or roman):
                label = (letter or "") + (f"({roman})" if roman else "")
                if parts and parts[-1][0] == label:
                    parts[-1][1] += int(mk.group(1))
                else:
                    parts.append([label, int(mk.group(1))])
    if len(parts) < 2 or sum(p[1] for p in parts) != q["marks"]:
        return []
    return parts


def ms_label(n):
    return re.compile(rf"^(\s*)(?:Question\s+)?{n}(?!\s+\d{{1,2}}\s*[–-]\s*\d{{1,2}}\b)\s*(?:\.\s*)?(?:\(|$|\s{{2,}}\S|\s+ALT\b|[a-h](?:[ivx]{{1,4}})?\b|(?<=\.)\s?\[|(?<=\.\s)\[)")


def header_col(lines):
    for l in lines:
        m = re.match(r"^(\s*)(?:Question\b|Qu\b\.?|Q\s{2,}Scheme)", l)
        if m:
            return len(m.group(1))
    return None


def has_label(lines, n, col, strict=False):
    limit = 8 if col is None else max(8, col + 8)
    rx = ms_label(n)
    for l in lines:
        m = rx.match(l)
        if m and len(m.group(1)) <= limit:
            # Without a header row, only a label followed by a part or by words counts (not table data).
            if strict and not re.match(rf"^\s*(?:Question\s+)?{n}\s*(?:\.\s*)?(?:\(|[a-h](?:[ivx]{{1,4}})?\b|\s{{2,}}[A-Za-z]{{3,}})", l):
                continue
            return True
    return False


def parse_ms(pages, numbers):
    """Start and end page of the marking for each question number, in order."""
    page_lines = [p.splitlines() for p in pages]
    # Level descriptor pages (History) come before the scheme and reuse question numbers.
    page_lines = [[] if re.search(r"Generic\s+Level\s+Descriptors?", p, re.I) else ls for p, ls in zip(pages, page_lines)]
    cols = [header_col(ls) for ls in page_lines]
    start_page = None
    for i in range(3, len(pages) + 1):
        ls, c = page_lines[i - 1], cols[i - 1]
        if c is not None and has_label(ls, numbers[0], c):
            start_page = i
            break
    if start_page is None:
        for i in range(3, len(pages) + 1):
            if re.search(r"General (Instructions|Marking|Principles)|Abbreviations", pages[i - 1]):
                continue
            if has_label(page_lines[i - 1], numbers[0], None):
                start_page = i
                break
    if start_page is None:
        return {}, {"error": "no scheme start"}
    found = {}
    cur = start_page
    scheme_pages = len(pages) - start_page + 1
    use_headers = sum(1 for c in cols[start_page - 1:] if c is not None) >= 0.3 * scheme_pages
    for n in numbers:
        hit = None
        for i in range(cur, len(pages) + 1):
            # Each question usually opens a new table with a header row; elsewhere numbers are often data.
            if has_label(page_lines[i - 1], n, cols[i - 1], strict=use_headers and cols[i - 1] is None):
                hit = i
                break
        if hit is None:
            continue
        found[n] = hit
        cur = hit
    last_content = len(pages)
    while last_content > 1 and len(content_lines(pages[last_content - 1])) < 3:
        last_content -= 1
    out = {}
    keys = [n for n in numbers if n in found]
    for idx, n in enumerate(keys):
        s = found[n]
        if idx + 1 < len(keys):
            nxt_n = keys[idx + 1]
            nxt = found[nxt_n]
            before = []
            for l in page_lines[nxt - 1]:
                if not l.strip():
                    continue
                m = ms_label(nxt_n).match(l)
                if m:
                    break
                if re.fullmatch(r"\s*(Question|Number|Answer|Scheme|Marks?|Additional\s+guidance|Indicative\s+content|Notes?|\s)*", l, re.I):
                    continue
                before.append(l)
            e = nxt if len([b for b in before if len(b.strip()) > 2]) > 1 else max(s, nxt - 1)
        else:
            e = max(s, last_content)
        out[n] = [s, e]
    # A question whose label was not found shares the pages around it.
    for i, n in enumerate(numbers):
        if n in out:
            continue
        prev = next((out[k] for k in reversed(numbers[:i]) if k in out), None)
        nxt = next((out[k] for k in numbers[i + 1:] if k in out), None)
        if prev and nxt:
            out[n] = [prev[1], nxt[0]]
        elif prev:
            out[n] = [prev[1], max(prev[1], last_content)]
    return {k: out[k] for k in numbers if k in out}, {"start": start_page, "found": len(found), "of": len(numbers), "inferred": [n for n in numbers if n not in found and n in out]}
