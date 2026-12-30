# Reads question papers that are a list of essays to choose from, with the answer lines printed after
# each section: English Literature. Every total carries its question number there, and a question is
# printed on one page (the unseen poem's own answer lines follow it).
import re
from parse import TOTAL_RE, content_lines, starts_question

ESSAY_UNITS = ("WET",)
LINES_FOLLOW = {("WET03", "1")}


def essay_questions(unit, pages):
    qs = []
    for i, p in enumerate(pages, 1):
        for m in TOTAL_RE.finditer(p):
            if m.group(1) is None or int(m.group(1)) != len(qs) + 1:
                continue
            n = m.group(1)
            first = qs[-1]["end"] if qs else 2
            on = [k for k in range(first, i + 1) if any(starts_question(l, int(n)) for l in content_lines(pages[k - 1]))]
            if not on:
                raise ValueError(f"{unit} question {n}: no start found before page {i}")
            start = on[0] if (unit, n) in LINES_FOLLOW else on[-1]
            qs.append({"n": n, "marks": int(m.group(2)), "start": start, "end": i, "parts": []})
    return qs


COVER = re.compile(r"Paper\s+reference|Source (Booklet|Insert)\s*(\n|$)|Do not return", re.I)


def source_pages(unit, pages, qs):
    """Pages of the source booklet at the back that print the poem of a question: {n: (first, last)}."""
    if not qs or unit not in ("WET03", "WET04"):
        return {}
    last = max(q["end"] for q in qs)
    body = [i for i in range(last + 1, len(pages) + 1) if not re.search(r"DO\s+NOT\s+WRITE\s+IN|Chosen question number|TOTAL FOR PAPER", pages[i - 1], re.I)]
    words = lambda i: len(re.findall(r"[A-Za-z]{2,}", re.sub(r"BLANK PAGE", "", pages[i - 1])))
    body = [i for i in body if words(i) > 25 and not COVER.search(pages[i - 1]) and not re.search(r"Source Information|copyright", "\n".join(pages[i - 1].splitlines()[:25]), re.I)]
    if unit == "WET03":
        # One paper has the booklet in front.
        front = [i for i in range(2, qs[0]["start"]) if re.search(r"Unseen Poetry\s+Question 1", pages[i - 1])]
        body = body or front
        return {"1": (body[0], body[-1])} if body else {}
    out, cur = {}, None
    for i in body:
        if re.search(r"Page\s+number", pages[i - 1]):
            continue
        m = re.search(r"^\s*Question\s+(\d{1,2})\s*$", pages[i - 1], re.M)
        if m:
            cur = m.group(1)
            out[cur] = (i, i)
        elif cur:
            out[cur] = (out[cur][0], i)
    return out


def essay_scheme(pages, numbers):
    """Page of the indicative content for each question. The level grid comes once per section."""
    found = {}
    for i, p in enumerate(pages, 1):
        if not re.search(r"Indicative\s+Content|(candidates|students)\s+may\s+(include|refer)", p, re.I) or re.search(r"^\s*(General|Specific)\s+Marking\s+Guidance", p, re.I | re.M):
            continue
        labels = [m.group(1) for l in p.splitlines() if (m := re.match(r"^\s{0,12}(?:Question\s+|Number\s+)?(\d{1,2})\b(?!\s*[–-]\s*\d)", l, re.I))]
        following = str(len(found) + 1)
        # A scheme can leave the number out. Then the page is about the next question.
        if following in numbers and (following in labels or not labels):
            found[following] = i
            for n in labels:
                if n == str(len(found) + 1) and n in numbers:
                    found[n] = i
    out = {}
    order = list(found)
    for k, n in enumerate(order):
        end = found[order[k + 1]] - 1 if k + 1 < len(order) else found[n]
        out[n] = [found[n], max(found[n], min(end, found[n] + 1))]
    return out


PAIR = re.compile(r"^\s*Questions?\s*0?(\d{1,2})\s*(?:\([^)]*\)\s*)?(?:&|and)\s*(?:Question\s*)?0?(\d{1,2})\b", re.I)
SINGLE = re.compile(r"^\s*Questions?\s*0?(\d{1,2})\s*[.:(]?\s*(?:\d+ responses?\)|Compare .*)?\s*$", re.I)


def essay_report(pages, numbers):
    """Pages of an examiner report that discuss a question together with the other one on its text."""
    heads = []
    for i, p in enumerate(pages, 1):
        lines = [l for l in p.splitlines() if l.strip()]
        for j, l in enumerate(lines):
            m = PAIR.match(l)
            # The two questions on a text are next to each other. Some reports misprint the first number.
            if m and int(m.group(2)) - int(m.group(1)) in (1, 2) and len(l.strip()) < 90:
                heads.append((i, j, {str(int(m.group(2)) - 1), m.group(2)}))
            elif m := SINGLE.match(l):
                heads.append((i, j, {m.group(1)}))
    out = {}
    for k, (page, _, ns) in enumerate(heads):
        after = next((h for h in heads[k + 1:] if not h[2] & ns), None)
        end = (after[0] - 1 if after[1] <= 2 else after[0]) if after else page
        for n in ns & set(numbers):
            out.setdefault(n, [page, max(page, end)])
    return out


# Topics. A question on a set text stands under a heading that names the text, and a question on a
# poem names the poem or its poet, so only the topic inside the text needs words to look for.

SOCIAL = r"societ|social|\bclass\b|status|gender|wom[ae]n|\bmen\b|\bmale\b|masculin|femini|\bwi[fv]es?\b|religio|\bsin\b|faith|convention|tradition|\brac(e|ial|is[mt])|prejudice|coloni|slave|politic|\blaw|justice|wealth|money|poverty|marriage|contempora|modern|century|\bcultur|America|empire|\bwar\b|technolog|science|scientif|industr|outsider|honour|reputation|carnival|\bthe time\b"
# In drama this topic also covers how audiences and readers take a play.
RECEPTION = r"audience|reader|critic|\bseen as\b|tragedy|\bcomedy\b|interpret"
LANGUAGE = r"imager|symbol|motif|metaphor|figurative|\blanguage\b|dialogue|\bspeech\b|\bwit\b|\birony\b|ironic|humour|\bmoods?\b|\btone\b|poetic|repetition|recurring|descriptive|communicat|\bverse\b|songs?\b"
FORM = r"\bstructur|narrat|point of view|\bvoice|perspective|\bsettings?\b|locations?\b|\bplaces\b|sense of place|environment|suspense|tension|\bending\b|ends the (?:novel|play)|\bopening\b|resolution|resolved|sub-?plots?|\bplot\b|contrast|stag(e|ing|ecraft)\b|\bprops?\b|\bset and\b|light(ing|er and darker)|soliloqu|chorus|\binduction\b|\bgenre\b|tragic|traged(y|ies)|tragi-?com|\bcomedy\b|\bcomic\b|dramatic (device|function|structure|impact|effect)|\bmusic\b|flashback|(?:use of|uses|presents?|presentation of) time\b|passing of time|physical action|costume|\blight\b|\bscenes?\b|revelations|gothic|minor characters|all-female cast|satir"
GROUPS = r"\b(fe)?male\b|\bm[ae]n\b|wom[ae]n|relationship|\bcharacters\b|characteri[sz]ation|character of|presents? character\b|\bheroe?s?\b|\bheroine|villain|mothers?\b|fathers?\b|parent|daughter|\bsons?\b|brothers|sisters|cousins|\bfamily\b|servants|generation|protagonist|friendship|barmaids|lovers"

# Code, words in the heading, and the names of characters a question can be about.
TEXTS = {
    "WET01": [
        ("BR", "Brooklyn", "Eilis Rose Tony Fiorello Jim Farrell Flood Kehoe Lacey Nancy Bartocci Georgina Kelly"),
        ("KR", "Kite Runner", "Amir Hassan Baba Assef Sohrab Soraya Ali Rahim Taheri Farid Sanaubar"),
        ("LP", "Life of Pi", "Pi Parker Kumar Ravi Santosh Gita Okamoto Chiba"),
        ("PH", "Purple Hibiscus", "Kambili Jaja Eugene Ifeoma Papa Amaka Amadi Beatrice Mama Obiora Nnukwu Ade"),
        ("WT", "White Tiger", "Balram Ashok Pinky Stork Vijay Mongoose Kusum Dharam"),
    ],
    "WET02": [
        ("DF", "Doctor Faustus", "Faustus Mephistopheles Mephistophilis Mephastophilis Lucifer Wagner Robin Rafe Helen"),
        ("OT", "Othello", "Othello Iago Desdemona Cassio Emilia Roderigo Bianca Brabantio Lodovico"),
        ("RV", "The Rover", "Willmore Hellena Florinda Belvile Angellica Blunt Pedro Antonio Frederick Moretta Lucetta Valeria"),
        ("SC", "She Stoops", "Kate Hardcastle Marlow Hastings Tony Lumpkin Constance Neville"),
        ("TN", "Twelfth Night", "Viola Olivia Orsino Malvolio Feste Toby Belch Maria Andrew Aguecheek Sebastian Antonio Cesario"),
        ("RS", "Raisin in the Sun", "Walter Ruth Beneatha Mama Lena Asagai George Travis Lindner Murchison Bobo"),
        ("SN", "Streetcar Named Desire", "Blanche Stanley Stella Mitch Eunice Allan"),
        ("DS", "Death of a Salesman", "Willy Loman Biff Linda Happy Charley Bernard Ben Howard"),
        ("TG", "Top Girls", "Marlene Joyce Angie Kit Nijo Griselda Isabella Bird Gret Joan Win Nell"),
        ("WG", "Waiting for Godot", "Vladimir Estragon Pozzo Lucky Godot"),
    ],
    "WET04": [
        ("HA", "Hamlet", "Hamlet Claudius Gertrude Ophelia Polonius Laertes Horatio Fortinbras Ghost Rosencrantz Guildenstern Yorick"),
        ("KL", "King Lear", "Lear Cordelia Goneril Regan Edmund Edgar Gloucester Kent Fool Cornwall Albany Oswald"),
        ("MM", "Measure for Measure", "Isabella Angelo Lucio Claudio Mariana Escalus Pompey Barnardine Vincentio Overdone Juliet"),
        ("TS", "Taming of the Shrew", "Katherina Kate Katharina Katherine Petruchio Petruccio Bianca Baptista Tranio Lucentio Sly Hortensio Gremio Grumio"),
    ],
}
THEMES = {
    "Growing Up": ("GE CP MK", "Great Expectations|Color Purple|Maisie"),
    "Colonisation and After": ("HD LL PI", "Heart of Darkness|Lonely Londoners|Passage to India"),
    "Science and Society": ("FR HT NL", "Frankenstein|Handmaid|Never Let Me Go"),
    "Women and Society": ("BE MD WH", "Beloved|Dalloway|Wuthering"),
}
# In the order of the topics in src/shared/curriculum/english-literature.ts
POEMS = "Eat Me|Chainsaw Versus|Material|History|An Easy Passage|The Deliverer|The Map.Woman|The Lammas Hireling|To My Nine-?\\s?Year-?\\s?Old Self|A Minor Role|The Gun|The Furthest Distances|Giuseppe|Out of the Bag|Effects|Genetics|From the Journal|Look We Have|Please Hold|On Her Blindness|Ode on a Grayson".split("|")
# Some papers name the poem and leave out the poet.
POETS = {
    "MP": ["Donne|Hymn to God the Father", "Herbert", "Carew|To My Mistress Sitting", "Bradstreet|Lovelace", "Marvell", "Vaughan", "Philips"],
    "RO": ["Blake", "Wordsworth", "Byron|A Roving", "Shelley|Stanzas Written in Dejection", "Keats"],
    "VI": ["Tennyson", "Bront|The Autumn day", "Barrett Browning", "Robert Browning", "Rossetti", "Hardy|Look into My Glass"],
}


def task_of(text):
    """What the question asks, without the quotation it starts from and the note on contexts."""
    text = re.split(r"In your answer,? you (?:must|should)", re.sub(r"\s+", " ", text))[0]
    after = re.split(r"In (?:the )?light of (?:this|these|your)[^,]{0,40}?(?:,|(?=\sexplore|\sconsider|\sdiscuss))", text, maxsplit=1)
    if len(after) == 2:
        return after[1], after[0]
    quoted = re.match(r"^\s*\d{0,2}\s*(‘.*?[.?!…]?’)(?=\s+[A-Z])(.*)$", text)
    return (quoted.group(2), quoted.group(1)) if quoted else (text, "")


def text_topics(code, title, names, text, play=False):
    task, claim = task_of(text)
    # "power in Othello" is about power, "Othello in the play" about Othello.
    task = re.sub(rf"\b(?:in|of|to) (?:[A-Z][\w’]+’s?’? )?(?:the play |the novel )?(?:A |The )?{title}\b", " ", task)
    hit = lambda pattern, s=task: re.search(pattern, s, re.I) is not None
    named = re.search(rf"\b(?:{'|'.join(names.split())})\b", task) is not None
    language, form, groups = hit(LANGUAGE), hit(FORM), hit(GROUPS)
    if title == "Life of Pi" and hit("animals?"):
        groups = True
    order = []
    if named and not (language or form):
        order.append("1")
    if language:
        order.append("4")
    if form:
        order.append("3")
    if (groups or named) and "1" not in order:
        order.append("1")
    if not order or (groups and not named and not (language or form)):
        order.append("2")
    contexts = f"{SOCIAL}|{RECEPTION}" if play else SOCIAL
    if hit(contexts) or hit(contexts, claim):
        order.append("5")
    return [f"{code}.{x}" for x in order]


def essay_topics(unit, n, heading, text):
    flat = re.sub(r"\s+", " ", text)
    if unit == "WET03":
        if n == "1":
            return ["A.1", "A.2", "A.3"]
        for codes, titles in THEMES.values():
            if re.search(titles, heading):
                first = text_topics("X", "-", "-", flat)[0].split(".")[1]
                return ["S"] + [f"{c}.{first}" for c in codes.split()]
        return None
    if unit == "WET01" and int(n) <= 2:
        named = [i + 1 for i, p in enumerate(POEMS) if re.search(rf"\b{p}\b", flat)]
        return [f"A.{i}" for i in named[:1]] + ["A.22"]
    if unit == "WET04" and int(n) >= 9:
        # Questions 9 and 10 are on the Metaphysical Poets, 11 and 12 on the Romantics, 13 and 14 on the Victorians.
        m = list(POETS)[(int(n) - 9) // 2]
        for i, p in enumerate(POETS[m]):
            if re.search(p, flat.split("Explore")[0]):
                shared = re.search(rf"{LANGUAGE}|{FORM}|\bform\b|\brhythm|techniques", flat.split("Explore")[-1], re.I)
                return [f"{m}.{i + 2}"] + ([f"{m}.1"] if shared else [])
        # Poems that are no longer on the list, by Coleridge (January 2021) and Emily Brontë (June 2018, June 2019, January 2022).
        return ["RO.1"] if re.search("Coleridge|Bront", flat) else None
    for code, title, names in TEXTS[unit]:
        if title in heading:
            return text_topics(code, title, names, flat, unit != "WET01")
    return None


def split_at(page, n):
    """The lines of a page before and from the start of a question."""
    lines = [l.strip() for l in content_lines(page)]
    at = next((i for i, l in enumerate(lines) if starts_question(l, int(n))), 0)
    return lines[:at], lines[at:]


def main():
    """essays.py parsed.json textdir out.json: topics for the questions of every essay paper"""
    import json, os, sys
    from parse import pages_of
    from tag import question_text
    parsed, textdir, out = json.load(open(sys.argv[1])), sys.argv[2], {}
    for p in parsed:
        k, doc = p["key"], p["key"]["docs"].get("question_paper")
        if not doc or not p.get("qp") or not k["unit"].startswith(ESSAY_UNITS):
            continue
        pages = pages_of(os.path.join(textdir, doc["file"] + ".txt"))
        for q in p["qp"]:
            text = question_text(pages, {**q, "start": q["start"] if (k["unit"], q["n"]) in LINES_FOLLOW else q["end"]})
            above, _ = split_at(pages[q["end"] - 1], q["n"])
            # The heading is the last line above that names a text by itself.
            titles = [t for _, t, _ in TEXTS.get(k["unit"], [])] or [t for _, t in THEMES.values()]
            named = [l for l in above if len(l) < 90 and re.search("|".join(titles), l) and not re.search(r"explore|consider|statement|’\s*$", l)]
            topics = essay_topics(k["unit"], q["n"], named[-1] if named else "", text)
            if topics:
                out[f"{doc['file']}#{q['n']}"] = topics
            else:
                print("no topic:", k["unit"], k["series"], k["year"], q["n"], above[-2:], text[:120].replace("\n", " "))
    json.dump(out, open(sys.argv[3], "w"), indent=0)
    print(len(out), "questions with topics")


if __name__ == "__main__":
    main()
