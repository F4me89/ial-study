import sys,json,re,collections; S=sys.argv[1]
F=json.load(open(S+"/final.json")); K={x["n"]:x for x in json.load(open(S+"/pmtkeep.json"))}
def words(t):
    t=re.sub(r"[.…_]{3,}"," ",t.lower()); t=re.sub(r"\(total.*?\)","",t)
    return re.findall(r"[a-z]{3,}",t)
Q=[]
for s in F:
    for z in s["questions"]:
        w=words(z["text"]); Q.append((s["q"],z["n"],w,set(zip(w,w[1:],w[2:])),K[s["q"]]["subject"],z["marks"]))
idx=collections.defaultdict(list)
for i,q in enumerate(Q):
    for g in q[3]: idx[(q[4],g)].append(i)
same=collections.defaultdict(list)
for i,q in enumerate(Q):
    c=collections.Counter(j for g in q[3] for j in idx[(q[4],g)] if j!=i)
    for j,n in c.most_common(6):
        r=n/max(1,min(len(q[3]),len(Q[j][3])))
        if r>=0.6 and len(q[3])>=5 and min(len(q[3]),len(Q[j][3]))/max(len(q[3]),len(Q[j][3]))>0.5: same[i].append((j,round(r,2)))
name=lambda n: re.search(r"/(Set-\w+)/(.*?)( QP.*)?\.pdf",K[n]["file"]).group(1)[4:]+" "+re.search(r"/Set-\w+/(.*?)( QP.*)?\.pdf",K[n]["file"]).group(1)[:34]
tot=0
for s in F:
    ids=[i for i,q in enumerate(Q) if q[0]==s["q"]]; d=[i for i in ids if any(Q[j][0]!=s["q"] for j,_ in same[i])]; inside=[i for i in ids if any(Q[j][0]==s["q"] for j,_ in same[i])]
    w=collections.Counter(Q[j][0] for i in d for j in {j for j,_ in same[i]} if Q[j][0]!=s["q"])
    if d or inside: print(s["q"],name(s["q"]),len(ids),"questions,",len(d),"also in",[(k,name(k)[:22],v) for k,v in w.most_common(4)],("twice inside: "+str([Q[i][1] for i in inside])) if inside else "")
# how many different questions
seen=set(); uniq=0
for i in range(len(Q)):
    if i in seen: continue
    uniq+=1; st=[i]
    while st:
        x=st.pop()
        if x in seen: continue
        seen.add(x); st+=[j for j,_ in same[x]]
print("different questions",uniq,"of",len(Q)); json.dump({str(i):[[Q[j][0],Q[j][1],r] for j,r in v] for i,v in same.items()},open(S+"/same.json","w"))
