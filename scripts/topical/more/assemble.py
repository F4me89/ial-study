import pickle,json,re,sys
from scope import SCOPE
MARKS={"539:18":8,"701:12":15,"705:27":15}
def merged():
    out=[]
    for f in ("cut.pkl","cutc.pkl"):
        for s,r in pickle.load(open(f,"rb")):
            if not isinstance(r,dict) or s["q"] not in SCOPE: continue
            B={z["n"]:z for z in r["a"]};qs=[]
            for z in r["q"]:
                w=B.get(z["n"]);t=[x[0] for x in z["totals"]];mt=[x[0] for x in w["totals"]] if w else [];bs=sum(z["beside"])
                if r["k"]=="C": m=mt[0] if mt else bs
                else: m=t[0] if t else bs
                m=MARKS.get(f"{s['q']}:{z['n']}",m)
                qs.append(dict(n=z["n"],marks=m,at=z["parts"],answer=w["parts"] if w else [],text=z["text"],mtext=w["text"] if w else ""))
            out.append(dict(q=s["q"],m=s["m"],file=s["file"],k=r["k"],split=r["split"],shared=r["shared"],questions=qs))
    return sorted(out,key=lambda s:s["q"])
if __name__=="__main__":
    M=merged();print(len(M),sum(len(s["questions"]) for s in M));bad=[(s["q"],z["n"],z["marks"],len(z["answer"])) for s in M for z in s["questions"] if not z["answer"] or not 1<=z["marks"]<=30 or not z["at"]]
    print(bad)
