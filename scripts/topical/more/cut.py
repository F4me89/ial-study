# Cuts question papers and mark schemes into questions, for the sets with printed text.
import json,re,sys,collections,pickle
import numpy as np
from concurrent.futures import ProcessPoolExecutor
TOTAL=re.compile(r"\(?\s*Total\D{0,28}?(\d{1,2})\s*(?:marks?|\)\s*$)",re.I)
FOOT=re.compile(r"physicsandmathstutor|^\d{1,3}$|^PMT$|DO NOT WRITE|Turn over|^\W*$",re.I)
# Lines at the edge of a page that are not text of a question either.
SKIP=re.compile(r"TCPDF|^\*?[PW]\d+\w+\*?(\s\W*)?$|Edexcel Internal Review|\bPMT$|^PMT\b")
def lines(words,tol=3.5):
    ls=[]
    for w in sorted(words,key=lambda w:((w[1]+w[3])/2,w[0])):
        if ls and abs(sum((v[1]+v[3])/2 for v in ls[-1])/len(ls[-1])-(w[1]+w[3])/2)<tol: ls[-1].append(w)
        else: ls.append([w])
    return [sorted(l) for l in ls]
def fam(f):
    if re.search(r"Biology.*QP\.pdf",f): return "T"
    if "/QP/" in f: return "C"
    if re.search("Topic-Qs/Edexcel-Set-1",f): return "L"
    if re.search("Topic-Qs/Edexcel-Set-2",f): return "P"
    return "W"
class Doc:
    def __init__(s,n,kind):
        s.n=n;s.kind=kind;P=json.load(open(f"words/{n}.json"));I=np.load(f"ink/{n}.npz");s.pages=[]
        for i,p in enumerate(P):
            L=[(min(w[0] for w in l),min(w[1] for w in l),max(w[2] for w in l),max(w[3] for w in l)," ".join(w[4] for w in l),l[0]) for l in lines(p["words"])]
            s.pages.append(dict(w=p["w"],h=p["h"],ls=L,words=p["words"],ink=I[str(i+1)]))
    def body(s,p):
        """Where the header ends and the footer starts. The search stops at the first line of the text itself: a digit there is part of a sum."""
        g=s.pages[p-1];h=g["h"];top,bot=0.0,h;L=sorted(g["ls"],key=lambda l:(l[1]+l[3])/2)
        for x0,y0,x1,y1,t,f in reversed(L):
            if y0<=h*0.9: break
            if re.fullmatch(r"\d{1,3}|\W*",t) and y0<h*(0.935 if h<843 else 0.915): break
            if FOOT.search(t) or re.search(r"(Questions?|Mark ?Schemes?) \d+$",t): bot=min(bot,y0-3)
            elif not SKIP.search(t): break
        for x0,y0,x1,y1,t,f in L:
            head=y1<h*0.075 or (y1<h*0.12 and re.search("physicsandmathstutor|^PMT$",t,re.I))
            if s.kind=="C" and re.fullmatch(r"\d{1,3}|\W*",t): break
            if head and (FOOT.search(t) or re.search("tutor",t,re.I) or s.kind in "WL"): top=max(top,y1+2)
            elif not(head and SKIP.search(t)): break
        return top,bot
    def box(s,p,a,b):
        im=s.pages[p-1]["ink"];a,b=max(0,int(a)),max(0,min(im.shape[0],int(round(b))));q=im[a:b]
        if s.kind=="C": q=q[:,:int(im.shape[1]*(0.925 if s.pages[p-1]["w"]>620 else 1))]
        if not q.any(): return None
        ys=np.flatnonzero(q.any(axis=1));xs=np.flatnonzero(q.any(axis=0));return [float(xs[0]),float(a+ys[0]),float(xs[-1]+1),float(a+ys[-1]+1)]
    def top_of(s,p,y0,floor):
        """Just above everything printed level with the label."""
        r=s.pages[p-1]["ink"].any(axis=1);y=int(y0)-1;blank=0
        while y>floor:
            if r[y]: blank=0
            else:
                blank+=1
                if blank>=4: break
            y-=1
            if y0-y>120: return max(floor,y0-5)
        return max(float(floor),float(min(y+1,y0-3)))
FIX={(457,8,21):1,**{(636,p,n):n+1 for p in range(12,17) for n in range(6,12)}}  # a printed number that is wrong
def labels(d,a,b,bare=False):
    out=[]
    for p in range(a,b+1):
        g=d.pages[p-1]
        for x0,y0,x1,y1,t,f in g["ls"]:
            if y0>g["h"]*0.93 or y1<g["h"]*0.03: continue
            if d.kind in "WT":
                m=re.match(r"Q\s?(\d{1,3})\s?[.,]?(\s|$)",t)
                if m and x0<105: out.append((p,f[1],f[3],int(m.group(1))))
            else:
                m=re.match(r"(\d{1,3})\.$",f[4]) or (bare and x0<62 and re.match(r"(\d{1,2})$",f[4]))
                if m and x0<80:
                    n=int(m.group(1));out.append((p,f[1],f[3],FIX.get((getattr(d,"n",0),p,n),n)))
    return out
def chain(c,gap=1):
    best=[]
    for i,a in enumerate(c[:6]):
        run=[a]
        for j,b in enumerate(c[i+1:],i+1):
            k=run[-1][3]
            if b[3]==k+1: run.append(b)
            elif k+1<b[3]<=k+1+gap and not any(x[3]==k+1 for x in c[j+1:]): run.append(b)
        if len(run)>len(best): best=run
    return best
def cutup(d,a,b,run,stop=None):
    out=[];st=[]
    for p,y0,y1,n in run:
        bt,_=d.body(p);above=[l[3] for l in d.pages[p-1]["ls"] if l[1]<y0-2 and (TOTAL.search(l[4]) or re.search(r"[\[]\d{1,2}\]\s*$",l[4]))]
        t=d.top_of(p,y0,bt)
        if above: t=max(t,min(max(above)+1,y0-1))
        st.append((n,p,t))
    for i,(n,p,t) in enumerate(st):
        np_,nt=st[i+1][1:] if i+1<len(st) else (b+1,0);parts=[];text=[];tot=[];beside=[]
        for q in range(p,min(np_,b)+1):
            bt,bb=d.body(q);lo=t if q==p else bt;hi=nt if q==np_ else bb
            if hi-lo<4: continue
            bx=d.box(q,lo,hi)
            if not bx or (q!=p and bx[3]-bx[1]<6): continue
            parts.append(dict(page=q,top=lo,bottom=hi,box=bx))
            for x0,y0,x1,y1,s,f in d.pages[q-1]["ls"]:
                if lo-2<=y0<hi-2 and not FOOT.search(s):
                    text.append(s);m=TOTAL.search(s)
                    if m: tot.append((int(m.group(1)),q,y1))
                    m=re.search(r"\[(\d{1,2})\]\s*$",s)
                    if m: tot.append((int(m.group(1)),q,y1))
                    m=re.search(r"\((\d{1,2})\)\s*$",s)
                    if m and x1>d.pages[q-1]["w"]*0.75: beside.append(int(m.group(1)))
        out.append(dict(n=n,parts=parts,totals=tot,beside=beside,text="\n".join(text)))
    return out
def split_page(d):
    """The page where the mark scheme starts, in a PDF that holds both."""
    for i,g in enumerate(d.pages):
        for x0,y0,x1,y1,t,f in g["ls"]:
            if i and y0<g["h"]*0.35 and re.search(r"Mark ?Schemes?\b",t,re.I) and not re.search(r"\d$",t) and len(t)<90: return i+1,y0
    return None
def three_parts(d):
    """The older PDFs hold the questions, the mark schemes and comments by the examiners. Printed totals show where each ends."""
    q=[p for p in range(1,len(d.pages)+1) for l in d.pages[p-1]["ls"] if re.search(r"\(\s*Total\D{0,12}\d+\s*mark",l[4],re.I)]
    m=[(p,l[3]) for p in range(1,len(d.pages)+1) for l in d.pages[p-1]["ls"] if re.search(r"(^|\s)\[\d{1,2}\]\s*$",l[4]) and l[2]>d.pages[p-1]["w"]*0.8]
    if not q or not m: return None
    # A line of the comments can end like a total, so the mark scheme ends before the numbers start a third time.
    L=[z for z in labels(d,1,len(d.pages)) if z[0]>=max(q)];N=len(q)
    for z in L:
        before=[t for t in m if t<(z[0],z[1])]
        if z[3]<=2 and len(before)>=0.7*N: m=before;break
    # It can start under the last question, on the same page.
    y=max(l[3] for l in d.pages[max(q)-1]["ls"] if re.search(r"\(\s*Total\D{0,12}\d+\s*mark",l[4],re.I))
    first=next((z for z in L if z[0]==max(q) and z[1]>y and z[3]==1),None)
    if first: return (max(q),first[1]-5),max(m)
    return (max(q)+1,0),max(m)
def one(s):
    k=fam(s["file"])
    if k in "PC": return s,None
    d=Doc(s["q"],k);N=len(d.pages)
    if s["m"]==s["q"]:
        t3=three_parts(d) if k=="L" else None
        sp=(t3 and t3[0]) if k=="L" else split_page(d)
        if not sp: return s,"no mark scheme heading"
        qa=(1,sp[0]-1);e=d;ma=(sp[0],t3[1][0] if t3 else N)
        A=[z for z in labels(d,1,sp[0]) if z[0]<sp[0] or z[1]<sp[1]-5];before=any(l[1]<sp[1]-5 and l[3]>d.body(sp[0])[0]+3 for l in d.pages[sp[0]-1]["ls"])
        if before: qa=(1,sp[0])
        B=[z for z in labels(d,*ma) if z[0]>sp[0] or z[1]>sp[1]]
    else:
        e=Doc(s["m"],k);qa=(1,N);ma=(1,len(e.pages));sp=None;before=False;A=labels(d,*qa);B=labels(e,*ma)
    ra,rb=chain(A),chain(B)
    if k=="L" and {z[3] for z in ra}-{z[3] for z in rb}:
        c=chain([z for z in labels(d,*ma,bare=True) if z[0]>sp[0] or z[1]>sp[1]])
        if len(c)>len(rb): rb=c
    ans=cutup(e,*ma,rb)
    if k=="L" and ans:
        z=ans[-1]["parts"][-1] if ans[-1]["parts"] else None
        if z and z["page"]==t3[1][0]: z["bottom"]=min(z["bottom"],t3[1][1]+3);z["box"]=e.box(z["page"],z["top"],z["bottom"]) or z["box"]
    qs=cutup(d,*qa,ra)
    if before and qs:
        z=qs[-1]["parts"]
        for x in list(z):
            if x["page"]==sp[0]:
                x["bottom"]=min(x["bottom"],sp[1]);b=d.box(x["page"],x["top"],x["bottom"])
                if b and b[3]-b[1]>6: x["box"]=b
                else: z.remove(x)
        t=max((i for i,l in enumerate(qs[-1]["text"].split("\n")) if TOTAL.search(l)),default=None)
        first=next((i for i,l in enumerate(qs[-1]["text"].split("\n")) if TOTAL.search(l) and "[" not in l),None)
        if first is not None: qs[-1]["text"]="\n".join(qs[-1]["text"].split("\n")[:first+1]);qs[-1]["totals"]=qs[-1]["totals"][:1]
    # A question or answer whose number is not printed follows the total of the one before.
    def unrun(d,zs,known):
        have={z["n"] for z in zs};new=[]
        for z in zs:
            new.append(z);T=z["totals"];n=z["n"]
            while k=="L" and len(T)>1 and n+1 not in have and n+1 in known:
                _,pg,y=T[0];rest=[];keep=[]
                for x in new[-1]["parts"]:
                    if x["page"]<pg: keep.append(x)
                    elif x["page"]>pg: rest.append(x)
                    else:
                        for lo,hi,to in ((x["top"],y+3,keep),(y+3,x["bottom"],rest)):
                            b=d.box(pg,lo,hi) if hi-lo>4 else None
                            if b and b[3]-b[1]>6: to.append(dict(page=pg,top=lo,bottom=hi,box=b))
                new[-1]["parts"]=keep;new[-1]["totals"]=T[:1];T=T[1:];n+=1;have.add(n)
                L=new[-1]["text"].split("\n");i=next((i for i,l in enumerate(L) if TOTAL.search(l) or re.search(r"\[\d+\]\s*$",l)),len(L)-1)
                new[-1]["text"]="\n".join(L[:i+1]);bs=new[-1]["beside"];c=0;j=0
                while j<len(bs) and c<new[-1]["totals"][0][0]: c+=bs[j];j+=1
                new[-1]["beside"]=bs[:j]
                new.append(dict(n=n,parts=rest,totals=T,beside=bs[j:],text="\n".join(L[i+1:]),guessed=True))
        return new
    qn={z["n"] for z in qs};an={z["n"] for z in ans}
    qs=unrun(d,qs,an);ans=unrun(e,ans,qn)
    if k=="L" and qs and ans:
        # The first answer can lack its number too.
        a0=ans[0]
        if a0["n"]==qs[0]["n"]+1:
            p0,y0=sp[0],max(sp[1],e.body(sp[0])[0]);f=a0["parts"][0];parts=[]
            for pg in range(p0,f["page"]+1):
                lo=y0 if pg==p0 else e.body(pg)[0];hi=f["top"] if pg==f["page"] else e.body(pg)[1];b=e.box(pg,lo,hi) if hi-lo>8 else None
                if b and b[3]-b[1]>8: parts.append(dict(page=pg,top=lo,bottom=hi,box=b))
            if parts: ans.insert(0,dict(n=qs[0]["n"],parts=parts,totals=[],beside=[],text="",guessed=True))
    return s,dict(k=k,q=qs,a=ans,split=sp,shared=before,sizes=sorted({(p["w"],p["h"]) for p in d.pages}),pages=N,lost=[z[3] for z in A if z not in ra][:9])
if __name__=="__main__":
    W=json.load(open("sets.json"))
    with ProcessPoolExecutor(4) as ex: R=list(ex.map(one,W,chunksize=3))
    pickle.dump(R,open("cut.pkl","wb"));tq=0
    for s,r in R:
        if r is None: continue
        name=s["file"].split("/")[-1][:46]
        if isinstance(r,str): print("!!",s["q"],name,r);continue
        A={z["n"]:z for z in r["q"]};B={z["n"]:z for z in r["a"]};tq+=len(A)
        bad=[]
        if set(A)-set(B): bad.append(f"onlyQ {sorted(set(A)-set(B))[:12]}")
        if set(B)-set(A): bad.append(f"onlyM {sorted(set(B)-set(A))[:12]}")
        g=[i for i in range(1,max(A or [0])+1) if i not in A]
        if g: bad.append(f"gap {g}")
        if len(r["sizes"])>1: bad.append(f"sizes {r['sizes']}")
        if r["shared"]: bad.append("shared page")
        nt=[n for n in A if not A[n]["totals"]];mt=[n for n in A if len({t[0] for t in A[n]["totals"]})>1]
        if nt: bad.append(f"noTotal {nt[:12]}")
        if mt: bad.append(f"many {[(n,[t[0] for t in A[n]['totals']]) for n in mt[:6]]}")
        dif=[(n,A[n]["totals"][-1][0],B[n]["totals"][-1][0]) for n in A if n in B and A[n]["totals"] and B[n]["totals"] and A[n]["totals"][-1][0]!=B[n]["totals"][-1][0]]
        if dif: bad.append(f"differ {dif[:8]}")
        if bad: print(r["k"],s["q"],name,len(A),len(B),"; ".join(bad))
    print(sum(1 for s,r in R if isinstance(r,dict)),"sets",tq,"questions")
