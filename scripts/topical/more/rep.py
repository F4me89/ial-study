# Which questions are the very same one: same marks and almost the same words and numbers.
import re,collections,json,sys
from assemble import merged
from drops import out
def toks(t):
    t=t.lower().replace("−","-").replace("‑","-")
    t=re.sub(r"\(total for question.*?\)|\(?total \d+ marks?\)?|edexcel internal review( \d+)?|answer the questions? with a cross in the box(es)? you think (is|are) correct ?\.|if you change your mind about an answer, put a line through the box and then mark your new answer with a cross ?\.|[.…_]{3,}|\(\d+\)|^\s*q?\d+\s*\."," ",t)
    return re.findall(r"[a-zθπαβλμσ]+|\d+",t)
Q=[]
for s in merged():
    for z in s["questions"]:
        if not out(s["q"],z["n"]): Q.append((s["q"],z["n"],z["marks"],toks(z["text"]),"Biology" in s["file"],s["k"]))
B=[collections.Counter(q[3]) for q in Q]
def tail(w): return collections.Counter(w[-25:])
def sim(a,b):
    n=sum((a&b).values());return n/max(1,max(sum(a.values()),sum(b.values())))
P=list(range(len(Q)))
def f(i):
    while P[i]!=i: P[i]=P[P[i]];i=P[i]
    return i
by=collections.defaultdict(list)
for i,q in enumerate(Q):
    for w in {(w,) for w in q[3] if len(w)>5}|set(zip(q[3],q[3][1:],q[3][2:])): by[w].append(i)
pairs=set()
c=collections.Counter()
for w,l in by.items():
    if len(l)<40:
        for a in range(len(l)):
            for b in range(a+1,len(l)): c[l[a],l[b]]+=1
near=[]
for (i,j),n in c.items():
    if n<3 or Q[i][4]!=Q[j][4]: continue
    s=sim(B[i],B[j]);t=sim(tail(Q[i][3]),tail(Q[j][3]))
    lim=0.93 if Q[i][5]==Q[j][5] else 0.8
    if Q[i][2]==Q[j][2] and s>=lim and t>=(0.9 if lim>.9 else .7): P[f(i)]=f(j)
    elif s>=0.75: near.append((round(s,2),round(t,2),Q[i][:3],Q[j][:3]))
if __name__=="__main__":
    json.dump({f"{q[0]}:{q[1]}":f(i) for i,q in enumerate(Q)},open("same.json","w"))
    print(len(Q),"questions",len({f(i) for i in range(len(Q))}),"different")
    g=collections.defaultdict(list)
    for i,q in enumerate(Q): g[f(i),q[0]].append(q[1])
    print("inside one set:",[(k[1],v) for k,v in g.items() if len(v)>1])
    near.sort(reverse=True);print(len(near));print([x for x in near if x[2][0]==x[3][0]][:60])
