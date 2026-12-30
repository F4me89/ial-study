# Compares each question paper with its mark scheme.
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
S=sys.argv[1]; only=sys.argv[2] if len(sys.argv)>2 else None; sys.argv=["x",S]
from index import *
import pickle
from concurrent.futures import ProcessPoolExecutor
def ready(x): return setof(x) in "BD" or (setof(x)=="L") or all(os.path.exists(f"{S}/ocr/{x['n']}-{p}.tsv") for p in range(1,x["pages"]+1))
def pairs():
    out=[]
    for n,x in K.items():
        if is_ms(x) or setof(x)=="L": continue
        ms=next((m for m in K.values() if is_ms(m) and re.sub(r"\s*MS\.pdf$","",m["file"])==re.sub(r"(\s*QP(\s\d)?)?\.pdf$","",x["file"])),None)
        out.append((n,ms["n"] if ms else None))
    return out
def one(p):
    q,m=p
    if not ready(K[q]) or (m and not ready(K[m])): return p,None,None
    qd=Doc(q); md=Doc(m) if m is not None else None
    a,b=settle(qd,split(qd),md,split(md) if md else None)
    return p,a,b
if __name__=="__main__":
    res=[]
    with ProcessPoolExecutor(2) as ex:
        for p,a,b in ex.map(one,[p for p in pairs() if not only or setof(K[p[0]]) in only]):
            q,m=p; x=K[q]; name=x["file"].split("/")[-1][:44]
            if m is None: print("NO MS",q,name); continue
            if a is None: print("waiting",q,name); continue
            A={z["n"]:z for z in a}; B={z["n"]:z for z in b}
            nt=[z["n"] for z in a if not z["totals"]]; mt=[z["n"] for z in a if len(z["totals"])>1]
            dif=[(i,A[i]["marks"],B[i]["marks"]) for i in A if i in B and A[i]["marks"] and B[i]["marks"] and A[i]["marks"]!=B[i]["marks"]]
            print(f"{q:3}/{m:3} {x['subject'][:4]} U{x['unit']} {setof(x)} {name:44} q={len(A):3} ms={len(B):3} onlyQ={sorted(set(A)-set(B))[:8]} onlyM={sorted(set(B)-set(A))[:8]} noTotal={nt[:10]} many={mt[:8]} differ={dif[:8]}",flush=True)
            res.append((p,a,b))
    pickle.dump(res,open(S+"/split"+(only or "")+".pkl","wb"))
    print("sets",len(res),"questions",sum(len(a) for _,a,_ in res))
