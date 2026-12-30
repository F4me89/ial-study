# Gives each question its specification points.
import sys,os,json,re,collections
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)),"../../pearson"))
import tag,retag
from assemble import merged
from scope import SCOPE
from drops import out,FIXES,GONE
T=json.load(open("topics.json"));UN=[u for u in T if u in {x.split(":")[0] for v in SCOPE.values() for x in v[1]}|{v[0] for v in SCOPE.values()}]
D=tag.build_index({u:T[u] for u in UN})
retag.WORDS={"q":1.0,"er":0.4,"ms":0.4}
def clean(t): return re.sub(r"\s+"," ",re.sub(r"[.…_]{3,}"," ",t))
def rank(q,z,wide):
    u0,own=SCOPE[q];units=sorted({x.split(":")[0] for x in own}|({u0} if wide else set()));s={}
    for u in units: s.update(retag.scores(D,u,{"q":z["text"],"ms":z["mtext"]}))
    return sorted(((v*(1.35 if k in own else 1),k) for k,v in s.items() if v>0 and (wide or k in own)),reverse=True)
def choose(s,z):
    q=s["q"];k=(q,z["n"])
    if k in FIXES: return FIXES[k]
    own=SCOPE[q][1]
    if "Biology" not in s["file"]:
        if len(own)==1: return own[:]
        r=rank(q,z,False);return [r[0][1]] if r else [own[0]]
    r=rank(q,z,True)
    if not r: return [own[0]]
    best,main=r[0]
    mine=next(((v,t) for v,t in r if t in own),None)
    if mine and mine[0]>=0.3*best: main=mine[1]
    u=main.split(":")[0];return [main]+[t for v,t in r if t!=main and v>=0.5*best and t.startswith(u+":")][:2]
def assigned():
    same=json.load(open("same.json"));M=merged();C={};tw=collections.defaultdict(list)
    for s in M:
        for z in s["questions"]:
            if s["q"] in GONE or not out(s["q"],z["n"]) or f"{s['q']}:{z['n']}" in same:
                k=f"{s['q']}:{z['n']}"
                if k in same: C[k]=choose(s,z);tw[same[k]].append(k)
    R={};bio={str(s["q"]) for s in M if "Biology" in s["file"]}
    fixed={k:t for k,t in C.items() if (int(k.split(":")[0]),int(k.split(":")[1])) in FIXES}
    for k,t in C.items():
        t=t[:];tws=[o for o in tw[same[k]] if o!=k]
        # A choice settled by reading also holds for the same question in another Biology set.
        if k.split(":")[0] in bio:
            f=[fixed[o] for o in tws if o in fixed and fixed[o][0].split(":")[0]==SCOPE[int(k.split(":")[0])][0]]
            if k in fixed: tws=[o for o in tws if o in fixed]
            elif f: t=f[0][:];tws=[]
        u=t[0].split(":")[0]
        for o in tws:
            if len(t)<3 and C[o][0] not in t and C[o][0].startswith(u+":"): t.append(C[o][0])
        R[k]=t
    return M,R
if __name__=="__main__":
    M,R=assigned();json.dump(R,open("chosen.json","w"));title={r["id"]:r["title"] for u in T for r in T[u]}
    for s in M:
        if s["q"] in GONE: continue
        if len(sys.argv)>1 and (("Biology" in s["file"])!=(sys.argv[1]=="B")): continue
        multi="Biology" in s["file"] or len(SCOPE[s["q"]][1])>1
        if not multi: continue
        print("##",s["q"],s["file"].split("/")[-1],SCOPE[s["q"]][1][:9])
        for z in s["questions"]:
            if out(s["q"],z["n"]): continue
            t=clean(z["text"]);t=re.sub(r"^\s*Q?\d+\s*\.\s*|Answer the questions? with a cross.*?new answer with a cross \.","",t);n=int(sys.argv[2]) if len(sys.argv)>2 else 110
            print("",z["n"],",".join(x.split(":")[1] if x.startswith(SCOPE[s["q"]][0]) else x for x in R[f"{s['q']}:{z['n']}"]),"|",t if len(t)<=n else t[:n//2]+" … "+t[-n//2:])
