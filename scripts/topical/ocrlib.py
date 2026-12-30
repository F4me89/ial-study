import csv,json,re,os
DPI=200
def page_words(S,n,p):
    f=f"{S}/ocr/{n}-{p}.tsv"
    if not os.path.exists(f): return None
    out=[]; W=H=None
    for r in csv.DictReader(open(f,errors="replace"),delimiter="\t",quoting=csv.QUOTE_NONE):
        l,t,w,h=(int(r[c]) for c in ("left","top","width","height"))
        if r["level"]=="1": W,H=w*72/DPI,h*72/DPI
        if r["level"]!="5" or not (r["text"] or "").strip(): continue
        out.append((l*72/DPI,t*72/DPI,(l+w)*72/DPI,(t+h)*72/DPI,r["text"],float(r["conf"]),(int(r["block_num"]),int(r["par_num"]),int(r["line_num"]))))
    return dict(w=W,h=H,words=out)
def ocr_lines(pg):
    d={}
    for w in pg["words"]: d.setdefault(w[6],[]).append(w)
    return sorted((sorted(l) for l in d.values()),key=lambda l:min(w[1] for w in l))
