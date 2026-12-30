"""The second Biology B sets: what each covers, which questions are left out, repeats and topics.

  python3 second.py       prints each different question with its topics, to read through"""
import collections, json, pickle, re, sys

from assign import D, assigned, retag
from rep import Q, sim, toks

UNITS = ["WBI11", "WBI12", "WBI14", "WBI15"]


def points(text):
    """"1:1.2-1.4 2:4.3" is WBI11:1.2, WBI11:1.3, WBI11:1.4 and WBI12:4.3."""
    out = []
    for part in text.split():
        unit, _, span = part.partition(":")
        a, _, b = span.partition("-")
        head, first = a.split(".")
        out += [f"WBI1{unit}:{head}.{k}" for k in range(int(first), int(b.split(".")[1] if b else first) + 1)]
    return out


# The points of each topic of the site. The first gives the unit of the set.
SCOPE = {k: points(v) for k, v in {
    "Carbohydrates": "1:1.2-1.4 2:4.3", "DNA & Protein Synthesis": "1:2.9-2.14", "Enzymes": "1:2.7-2.8", "Inorganic Ions": "2:4.8", "Lipids": "1:1.5", "Proteins": "1:2.6", "Water": "1:1.1",
    "Eukaryotic & Prokaryotic Cell Structure & Function": "2:3.1-3.7 2:4.1-4.2", "Eukaryotic Cell Cycle & Division": "2:3.14-3.16", "Sexual Reproduction in Mammals": "2:3.10-3.12", "Sexual Reproduction in Plants": "2:3.13", "Viruses": "4:6.5",
    "Biodiversity": "2:4.15-4.18 2:4.21", "Classification": "2:4.14", "Natural Selection": "2:4.19-4.20 4:5.23-5.24", "Cell Transport Mechanisms": "1:2.2-2.5", "Circulation": "1:1.6-1.12", "Gas Exchange": "1:2.1", "Surface Area to Volume Ratio": "1:2.1",
    "Transport in Plants": "2:4.5-4.6 2:4.8", "Transport of Gases in the Blood": "1:1.9", "Aerobic Respiration": "5:7.1-7.4 5:7.6-7.8", "Anaerobic Respiration": "5:7.5", "Link Reaction and Krebs Cycle": "5:7.3", "Oxidative Phosphorylation": "5:7.4",
    "Photosynthesis & Photosynthetic Pigments": "4:5.1-5.8", "Action of Antibiotics": "4:6.13-6.15", "Bacteria as Pathogens": "4:6.5-6.7", "Microbial Techniques": "4:6.1-6.4", "Response to Infection": "4:6.8-6.12",
    "Factors affecting Gene Expression": "2:3.18-3.20 5:7.22", "Gene Sequencing": "4:6.17-6.19 5:8.21", "Gene Technology": "5:8.17-8.22", "Stem Cells": "2:3.17-3.18", "Gene Pools": "2:4.20", "Transfer of Genetic Variation": "1:2.15-2.18 2:3.9 2:3.21",
    "Chemical Control in Mammals": "5:7.14 5:7.22", "Chemical Control in Plants": "5:8.11", "Control of Heart Rate in Mammals": "5:7.12-7.14", "Detection of Light by Mammals": "5:8.8", "Effects of Drugs on the Nervous System": "5:8.7", "Nervous Transmission": "5:8.1-8.6",
    "Osmoregulation and Temperature Regulation": "5:7.16-7.21", "Structure & Function of the Mammalian Nervous System": "5:8.10 5:8.14-8.15", "Changes in Ecosystems": "4:5.12-5.15", "Energy Transfer through Ecosystems": "4:5.9-5.10", "Human Effects of Ecosystems": "4:5.16-5.20 4:5.25-5.26", "The Nature of Ecosystems": "4:5.11-5.14"}.items()}

# Left out: questions on gene therapy, twin studies and the human genome, which the International A Level does not cover.
OFF = {"322:2", "324:2", "332:2", "342:3"}
# Left out as well: questions on a scientific article that is not in the PDF.
ARTICLE = re.compile(r"The scientific (article|document) you have studied")

# Left out in this set only: its mark scheme has no answer to one or more parts.
NO_ANSWER = {"160:3", "201:5", "203:4"}

# Topics settled by reading the question.
FIXES = {}
for line in """
97:2=1:1.4 1:1.5; 97:3=1:1.2 1:2.7; 97:4=2:3.5 2:3.3 2:4.3; 99:3=1:1.2; 101:1=2:4.3 2:4.7 2:4.1; 101:2=1:1.4 1:2.15; 101:3=2:4.3 2:4.8; 101:4=2:4.3 2:4.4 2:4.5
103:1=4:5.18 4:5.17 4:5.26; 103:3=1:1.2; 103:4=4:6.16; 107:3=1:2.16; 115:3=1:2.9 1:2.10; 117:1=1:2.6 1:2.13; 117:2=2:3.13; 117:5=1:1.5 1:2.9; 119:4=2:4.9 2:4.7 2:4.5
121:5=2:3.21 2:3.20; 123:4=1:2.8 1:2.7 1:2.6; 123:5=4:6.5 4:6.7; 125:3=1:2.7; 129:3=4:5.26 4:5.17; 129:4=4:5.15 4:5.12; 131:3=1:1.5; 135:1=1:2.6 1:2.15 1:2.14; 137:4=4:6.18 4:6.19
143:2=2:3.13 2:4.8; 152:1=2:4.5 2:4.4; 152:3=2:3.13 2:4.3; 152:4=2:3.3 2:3.5 2:4.1; 152:5=2:3.4 2:3.17 2:3.18; 156:1=2:4.1 2:3.5 2:4.3; 156:2=4:5.14 4:5.12; 156:3=4:5.14 4:5.12; 156:4=2:3.3 2:3.6 2:3.14
158:2=2:4.9 2:3.5 2:4.7; 158:4=4:6.13 4:6.14; 158:5=2:3.3 2:3.5 2:4.1; 160:1=2:3.5 2:3.3; 160:2=2:3.2 2:3.3 2:3.6; 162:1=4:6.8 4:5.2; 164:1=2:4.14 2:3.4 2:3.3; 164:2=2:4.14 2:3.3; 164:3=2:3.10 2:3.9 2:3.11
166:1=2:3.14 2:3.18 2:3.2; 166:2=2:3.15 2:3.14 2:3.10; 168:1=2:3.14 2:3.18; 168:2=2:3.14; 168:3=4:5.8 4:5.12; 172:2=2:4.17 2:4.8 2:3.14; 174:1=2:3.11; 174:2=2:3.11 2:3.12; 176:2=2:3.12 2:3.10 2:3.11; 178:1=2:4.19 2:3.11 2:4.12
184:3=4:6.5 4:6.7; 184:4=4:6.6 4:6.5; 186:1=4:6.5 4:6.13; 186:3=4:6.6; 197:1=2:4.17 2:4.19 2:4.16; 197:2=2:4.17 2:4.21; 197:4=4:5.20 4:5.17; 199:1=2:4.20 2:4.21; 201:2=2:4.14; 209:2=2:4.16 2:4.21 2:4.20
209:4=4:5.13 4:5.12 4:5.14; 213:1=4:5.23 4:5.24; 213:2=4:6.6 4:6.12 4:6.15; 215:1=2:4.20 2:4.14; 215:3=4:6.17 4:5.24 4:6.18; 217:1=1:1.8 1:1.6; 217:2=4:5.15 4:5.24
224:1=1:2.5 1:2.4 1:2.2; 224:2=4:6.5 4:6.13; 224:4=1:2.2 1:2.5 1:2.4; 226:5=1:2.2 1:2.5; 228:2=1:2.5 1:2.4; 230:2=2:3.4 2:3.17; 230:4=1:2.1 1:2.5; 232:1=1:1.11 1:1.10 1:1.12; 232:3=1:1.19 1:1.12; 234:1=5:7.12
236:3=1:1.16 1:1.15 1:1.12; 238:5=1:1.10 1:1.12; 240:1=1:1.12 1:1.18 1:1.17; 240:5=5:7.12; 242:2=1:1.11 1:1.10 1:1.15; 242:3=1:1.20 1:1.16 1:1.12; 242:5=1:1.6 1:1.8 1:1.7; 244:2=1:1.19 1:1.12; 244:4=1:1.12 1:1.10
246:4=5:7.8 5:7.5; 256:1=2:4.4 2:4.3 2:4.1; 256:2=2:4.5 2:3.2 2:3.17; 256:5=2:3.18 2:3.17; 258:4=2:4.7 2:4.13 2:4.5; 269:1=5:7.8 5:7.5 5:7.4; 269:4=5:7.4 5:7.8 5:7.1; 271:1=5:7.8; 271:2=4:5.18 4:5.17
273:2=5:7.3 5:7.5 5:7.2; 275:1=5:7.2 5:7.3 5:7.4; 275:3=5:7.3 5:7.4; 279:3=5:8.11 5:8.8; 279:4=4:5.5 4:5.4 4:5.3; 281:1=4:5.5 4:5.3 4:5.4; 281:3=5:8.11; 281:4=4:5.4 4:5.8; 281:5=5:8.11 5:8.8
283:1=4:5.2 4:5.3; 283:2=4:5.6 4:5.5 4:5.3; 283:3=4:5.4; 283:4=5:8.11; 285:1=4:5.9 4:5.10; 291:3=4:6.13 4:6.15; 293:3=4:6.7 4:6.13; 295:3=4:6.5 4:6.10 4:6.9; 299:1=2:3.17
303:3=4:6.8 4:6.10 4:6.12; 305:1=4:6.8 4:6.10 4:6.12; 307:3=4:6.11 4:6.10; 309:3=2:3.3 2:3.17 2:3.18; 322:4=4:6.19 4:6.18; 324:1=5:8.18 5:8.19 5:8.22; 326:1=2:4.12 2:4.17 2:4.13; 328:1=5:8.18 5:8.14 5:8.17
328:4=1:2.15 1:2.14; 340:2=2:4.17 2:3.9 2:4.19; 346:2=1:2.15 1:2.14 1:2.17; 346:3=2:3.20; 348:1=2:3.20; 348:2=2:3.21 2:3.20; 348:3=1:2.17 1:2.16 1:2.15; 354:1=1:1.4 1:2.15
361:4=5:8.3 5:8.8 5:7.11; 363:1=1:1.6; 365:1=5:8.8; 365:5=5:8.8; 369:2=5:8.7 5:8.9; 375:2=5:8.7 5:8.16; 375:4=5:8.9 5:8.6; 377:1=5:8.14 5:8.6 5:8.1; 377:4=5:8.14 5:8.4 5:8.16; 379:2=4:5.21 4:5.24 4:5.20; 381:1=5:8.15 5:8.14
405:1=4:6.16; 405:4=4:6.16; 413:3=4:5.26 4:5.17 4:5.18; 413:4=4:5.17 4:5.26; 415:1=4:5.16; 415:3=2:4.9 2:4.7; 415:4=4:5.20 4:5.19 4:5.17
""".replace("\n", ";").split(";"):
    if line.strip():
        k, _, v = line.partition("=")
        FIXES[k.strip()] = points(v)


def topic(s):
    """The name of the site's topic, without the number of the paper."""
    return re.sub(r" \d+$", "", s["file"].split("/")[-1][:-7])


def second():
    """The sets that stay, and the topics of each question."""
    sets = pickle.load(open("cutd.pkl", "rb"))
    words = lambda t: toks(re.sub(r"\(total for question \d+ = \d+ marks?\)|physicsandmathstutor\.com|\*", " ", t.lower()))
    all_ = [(f"{s['q']}:{z['n']}", z, collections.Counter(words(z["text"])), s) for s in sets for z in s["questions"] if f"{s['q']}:{z['n']}" not in NO_ANSWER]
    # Copies of one question: the first of them stands for all.
    first = []
    for i, (_, z, b, _) in enumerate(all_):
        first.append(next((first[j] for j in range(i) if all_[j][1]["marks"] == z["marks"] and sim(b, all_[j][2]) >= 0.85), i))
    same = {all_[i][0]: all_[first[i]][0] for i in range(len(all_))}
    # The same question in the other Biology sets.
    _, chosen = assigned()
    others = [(f"{q[0]}:{q[1]}", q[2], collections.Counter(q[3])) for q in Q if q[4]]
    twin = {}
    for k, z, b, _ in all_:
        n, o = max(((sim(b, c), o) for o, m, c in others if m == z["marks"]), default=(0, ""))
        if n >= 0.8:
            twin.setdefault(same[k], o)
    text = {k: z for k, z, _, _ in all_}
    own = collections.defaultdict(set)
    for k, _, _, s in all_:
        own[same[k]] |= set(SCOPE[topic(s)])
    topics = {}
    for k in dict.fromkeys(same.values()):
        if k in OFF or ARTICLE.search(text[k]["text"]):
            continue
        if k in FIXES or chosen.get(twin.get(k)):
            topics[k] = FIXES.get(k) or chosen[twin[k]]
            continue
        s = {}
        for u in UNITS:
            s.update(retag.scores(D, u, {"q": text[k]["text"], "ms": text[k]["mtext"]}))
        r = sorted(((v * (1.5 if t in own[k] else 1), t) for t, v in s.items() if v > 0), reverse=True)
        unit = r[0][1].split(":")[0]
        topics[k] = [r[0][1]] + [t for v, t in r[1:] if v >= 0.45 * r[0][0] and t.startswith(unit + ":")][:2]
    # A set whose questions are all in other sets is left out.
    has = {s["q"]: {same.get(f"{s['q']}:{z['n']}") for z in s["questions"]} & set(topics) for s in sets}
    count = collections.Counter(x for v in has.values() for x in v)
    gone = set()
    for q, v in sorted(has.items(), key=lambda x: len(x[1])):
        if all(x in twin or count[x] > 1 for x in v):
            gone.add(q)
            count.subtract(v)
    given = {k: topics[f] for k, f in same.items() if f in topics}
    return [s for s in sets if s["q"] not in gone], given, {s["q"]: SCOPE[topic(s)][0].split(":")[0] for s in sets}, same, twin


if __name__ == "__main__":
    sets, topics, unit, same, twin = second()
    held = {f"{s['q']}:{z['n']}" for s in sets for z in s["questions"]}
    print(len(sets), "sets,", sum(k in held for k in topics), "questions,", len({same[k] for k in topics if k in held}), "different,", len({same[k] for k in topics if k in held and same[k] not in twin}), "in no other Biology set")
    unknown = [k for k in FIXES if k not in same or same[k] != k]
    print("Fixes that name no question:", unknown)
    for s in sets:
        for z in s["questions"]:
            k = f"{s['q']}:{z['n']}"
            if same.get(k) == k and k in topics:
                print(k, " ".join(topics[k]), "|", re.sub(r"\s+", " ", z["text"])[:90])
