# The newest maths sets: one question to a page, and a mark scheme in tables.
import sys;from cut import *
def cutC(s):
    d=Doc(s["q"],"C");e=Doc(s["m"],"C");note=[]
    st=[]
    for i,g in enumerate(d.pages):
        off=0 if g["w"]>620 else -28
        cont=any("continued" in l[4] for l in g["ls"] if l[1]<110)
        reg=g["ink"][78:112,64+off:88+off];reg=reg[g["ink"][78:112,64+off:500].mean(1)<0.6]
        if cont: reg=reg[:0]
        t=[w for w in g["words"] if re.fullmatch(r"\d{1,2}\.",w[4]) and w[0]<92 and w[1]<120 and not cont]
        if reg.any() or t:
            n=len(st)+1
            if t and int(t[0][4][:-1])!=n: note.append(f"page {i+1} says {t[0][4]} want {n}")
            st.append((n,i+1,0.0))
        elif not st: st.append((1,i+1,0.0));note.append("p1 no label")
        else: note.append(f"page {i+1} continues")
    q=[]
    for k,(n,p,_) in enumerate(st):
        last=st[k+1][1]-1 if k+1<len(st) else len(d.pages);parts=[];text=[];beside=[]
        for pg in range(p,last+1):
            g=d.pages[pg-1];top=60.0 if g["w"]>620 else 45.0;bot=g["h"]*0.915
            parts.append(dict(page=pg,top=top,bottom=bot,box=d.box(pg,top,bot)))
            for x0,y0,x1,y1,t,f in g["ls"]:
                if top<=y0<bot:
                    ws=[w for w in g["words"] if w[0]<g["w"]*0.9 and abs((w[1]+w[3])/2-(y0+y1)/2)<5]
                    t=" ".join(w[4] for w in sorted(ws));text.append(t);m=re.search(r"\((\d{1,2})\)\s*$",t)
                    if m and ws and max(w[2] for w in ws)>g["w"]*0.75: beside.append((round(y0)+1000*pg,int(m.group(1))))
        kept=[]
        for y,b in beside:
            if not any(abs(y-c)<9 and b==e for c,e in kept[-12:]): kept.append((y,b))
        beside=[b for _,b in kept]
        q.append(dict(n=n,parts=parts,totals=[],beside=beside,text="\n".join(dict.fromkeys(text))))
    starts=[];cur=0
    want={z["n"]:sum(z["beside"]) for z in q};tots=[[int(m.group(1)) for l in g["ls"] for m in [re.search(r"\(\s*(\d{1,2})\s*marks?\s*\)",l[4])] if m] for g in e.pages]
    def seen(i,g):
        """(number, top) of every question that starts on a page of the mark scheme"""
        out=[]
        for h in [l for l in g["ls"] if re.search(r"^\W*(Qu|Que)",l[4]) and re.search(r"Scheme|Answer|Mark",l[4])]:
            m=re.match(r"\W*Qu\w*\.?\s*(\d{1,2})\b",h[4])
            if m: out.append((int(m.group(1)),h[1]-4));continue
            low=sorted([w for w in g["words"] if h[1]+4<w[1]<h[1]+130 and h[0]-40<w[0]<h[0]+62],key=lambda w:w[1])
            num=next((int(m.group(1)) for w in low for m in [re.match(r"(\d{1,2})\.?(\(|$|[a-z]\b|\.)",w[4])] if m),None)
            if num: out.append((num,h[1]-4))
        for w in g["words"]:
            m=re.match(r"(\d{1,2})\.?\(?[ai]?\)?",w[4])
            if w[1]<82 and 35<w[0]<115 and w[1]>38 and re.match(r"\d{1,2}\.?\([ai]",w[4]) and not any(o[0]==int(m.group(1)) for o in out): out.append((int(m.group(1)),e.body(i+1)[0]))
        return sorted(out,key=lambda o:o[1])
    S=[(n,i+1,y) for i,g in enumerate(e.pages) for n,y in seen(i,g)]
    for n in range(1,len(q)+1):
        c=[x for x in S if x[0]==n and (not starts or (x[1],x[2])>(starts[-1][1],starts[-1][2]))]
        if c: starts.append(c[0]);continue
        # The number is a picture: the page where the right total is printed, before the next question starts.
        nxt=min([x[1] for x in S if x[0]==n+1]+[len(e.pages)+1]);lo=starts[-1][1] if starts else 0
        p=[i for i in range(lo+1,nxt) if want.get(n) in tots[i-1]]
        if p: starts.append((n,p[0],e.body(p[0])[0]));note.append(f"answer {n} placed by its total")
    a=[]
    for k,(n,p,y) in enumerate(starts):
        np_,ny=starts[k+1][1:] if k+1<len(starts) else (len(e.pages)+1,0);parts=[];tot=[];text=[]
        for pg in range(p,min(np_,len(e.pages))+1):
            bt,bb=e.body(pg);lo=y if pg==p else bt;hi=ny if pg==np_ else bb
            if hi-lo<8: continue
            b=e.box(pg,lo,hi)
            if not b or b[3]-b[1]<8: continue
            parts.append(dict(page=pg,top=lo,bottom=hi,box=b))
            for x0,y0,x1,y1,t,f in e.pages[pg-1]["ls"]:
                if lo-2<=y0<hi-2:
                    text.append(t);m=re.search(r"\(\s*(\d{1,2})\s*marks?\s*\)|Total (\d{1,2})$",t)
                    if m: tot.append((int(m.group(1) or m.group(2)),pg,y1))
        a.append(dict(n=n,parts=parts,totals=tot,beside=[],text="\n".join(text)))
    return s,dict(k="C",q=q,a=a,split=None,shared=False,sizes=sorted({(p["w"],p["h"]) for p in d.pages}),pages=len(d.pages),lost=note)
if __name__=="__main__":
    W=[s for s in json.load(open("sets.json")) if fam(s["file"])=="C"]
    with ProcessPoolExecutor(4) as ex: R=list(ex.map(cutC,W,chunksize=3))
    pickle.dump(R,open("cutc.pkl","wb"));n=0
    for s,r in R:
        A={z["n"]:z for z in r["q"]};B={z["n"]:z for z in r["a"]};n+=len(A);bad=[]
        if set(A)^set(B): bad.append(f"Q{sorted(set(A)-set(B))} M{sorted(set(B)-set(A))}")
        dif=[(k,A[k]["beside"],[t[0] for t in B[k]["totals"]]) for k in A if k in B and sum(A[k]["beside"]) not in [t[0] for t in B[k]["totals"]]]
        if dif: bad.append(f"marks {dif}")
        if r["lost"]: bad.append(str(r["lost"]))
        if len(r["sizes"])>1: bad.append(str(r["sizes"]))
        if bad: print(s["q"],s["file"][-44:-7],len(A),"; ".join(bad))
    print(len(R),"sets",n,"questions")
