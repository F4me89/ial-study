# Cuts the second Biology B sets: whole exam questions, and a mark scheme with a table for each part.
# Reads second.json and writes cutd.pkl.
import json,re,sys,pickle
from cut import Doc
TOT=re.compile(r"Total\s*(?:for)?\s*[Qq]uestion\s*(\d{1,2})\s*=\s*(\d{1,2})\s*marks?",re.I)
class Sheet(Doc):
    def __init__(s,n):
        super().__init__(n,"T");s.words=[p["words"] for p in json.load(open(f"words/{n}.json"))]
    def body(s,p):
        """The top 28 points are trimmed off, and the only footer is the name of the site. Text can be level with it."""
        g=s.pages[p-1];foot=[l[1] for l in g["ls"] if l[1]>800 and "PhysicsAndMathsTutor" in l[4]]
        if not foot: return 28.35,g["h"]
        level=[w[3]+1 for w in s.words[p-1] if w[3]>min(foot)+3 and re.search(r"\w",w[4]) and not re.search(r"PhysicsAndMathsTutor|^com$",w[4])]
        return 28.35,min(g["h"],max(level)) if level else min(foot)-1
def cutD(s):
    d=Sheet(s["q"]);e=Sheet(s["m"]);note=[];qs=[]
    L=[(p+1,*l) for p,g in enumerate(d.pages) for l in g["ls"]]
    ends=[(p,l[1],l[3],int(m[1]),int(m[2])) for p,*l in L if (m:=TOT.search(l[4]))]
    N=[x[3] for x in ends]
    if N!=list(range(N[0],N[0]+len(N))): note.append(f"totals {N}")
    prev=(0,0);starts={}
    for p,y0,y1,n,m in ends:
        c=[(q,l[1],l[0]) for q,*l in L if prev<(q,l[1])<(p,y0) and 40<l[0]<105 and re.match(rf"\*?{n}$",l[5][4]) and not re.search(r"\.{9}",l[4])]
        if not c: note.append(f"no start {n}");prev=(p,y1);continue
        q,y,x=c[0]
        if q>prev[0]+1 or (q==prev[0]+1 and y>170): note.append(f"start {n} at {q},{y:.0f} after {prev[0]}")
        starts[n]=(q,d.top_of(q,y,d.body(q)[0]));prev=(p,y1)
    rows={}
    A=[(p+1,*l) for p,g in enumerate(e.pages) for l in g["ls"]];labs=[]
    for i,(p,*l) in enumerate(A):
        # A star marks a question on written communication: "* 5(a)", "1* (a)" and "*5(a)" are all 5(a) or 1(a).
        l[4]=re.sub(r"^\*\s*(?=\d)|(?<=^\d)\*\s*(?=\()|(?<=^\d\d)\*\s*(?=\()","",l[4]);w=l[4].split()[0] if l[4].split() else ""
        m=re.match(r"\*?(\d{1,2})\s?(?:\(|\*?\(?[a-m]\b|$|\.$)",l[4]) or re.match(r"\*?(\d{1,2})$",w)
        if l[0]<95 and re.match(r"\*?\d{1,2}(\(.*|\.|[a-m]\)?)?$",w) and m and int(m[1]) in N: labs.append((p,l[1],int(m[1]),l[4][:14],i))
    def head(p,y):
        """The top of the table that a label is in: its heading says Question Number."""
        h=[l for l in e.pages[p-1]["ls"] if y-75<l[1]<y and re.match(r"Question",l[4])]
        return e.top_of(p,(h[-1][1] if h else y),e.body(p)[0]),bool(h)
    first={};last=N[0]-1;seq=[]
    for p,y,n,t,i in labs:
        if n==last or n==last+1:
            # A plain digit with no part after it is a numbered point, unless the question has no parts.
            if n==last+1 and not re.match(rf"\*?{n}\s?\.?\s?\(?\s?[a-m]",t) and not head(p,y)[1]: continue
            if n not in first: first[n]=(p,y)
            last=n;seq.append((n,t))
    for n in N:
        if n not in first: note.append(f"no answer {n}")
    at={}
    for n,(p,y) in first.items():
        t,ok=head(p,y);at[n]=(p,t)
        if not ok: note.append(f"no heading {n} p{p} y{y:.0f}")
    for p,y0,y1,n,m in ends:
        if n not in starts or n not in at: continue
        a,ytop=starts[n];parts=[]
        for q in range(a,p+1):
            top,bot=d.body(q)
            if q==a: top=ytop
            nx=starts.get(n+1)
            if q==p and nx and nx[0]==p: bot=nx[1]
            parts.append(dict(page=q,top=top,bottom=bot))
        b,yt=at[n];nx=at.get(n+1) or (len(e.pages),None);ans=[]
        for q in range(b,nx[0]+1):
            top,bot=e.body(q)
            if q==b: top=yt
            if q==nx[0] and nx[1] is not None: bot=nx[1]
            box=e.box(q,top,bot) if bot-top>5 else None
            if box: ans.append(dict(page=q,top=top,bottom=bot,box=box))
        inb=lambda D,ps:" ".join(l[4] for r in ps for l in D.pages[r["page"]-1]["ls"] if r["top"]<=l[1]+1 and l[3]<=r["bottom"]+1)
        t=inb(d,parts);mt=inb(e,ans)
        qm=sum(int(l[4][1:-1]) for r in parts for l in d.pages[r["page"]-1]["ls"] if r["top"]<=l[1]+1 and l[3]<=r["bottom"]+1 and re.fullmatch(r"\(\d{1,2}\)",l[4]) and l[0]>430)
        if qm!=m: note.append(f"{n}: parts {qm} total {m}")
        qs.append(dict(n=n,marks=m,at=parts,answer=ans,text=t,mtext=mt))
    return dict(q=s["q"],m=s["m"],file=s["file"],k="D",split=None,shared=False,questions=qs),note,seq
if __name__=="__main__":
    R=[];c=0
    for s in json.load(open("second.json")):
        r,note,seq=cutD(s);R.append(r);c+=len(r["questions"])
        if note: print(s["q"],s["file"].split("/")[-1][:-7],len(r["questions"]),"; ".join(note))
    pickle.dump(R,open("cutd.pkl","wb"));print(len(R),c)
