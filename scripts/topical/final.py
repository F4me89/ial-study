# The settled index: marks, parts and answers for every question.
import os,sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
S=sys.argv[1]; sys.argv=["x",S]
from index import *
import pickle
# (question paper, question): marks printed beside the parts and the mark scheme agree, the printed total does not
MARKS={(17,16):3,(19,12):3,(19,25):4,(205,90):5}
# the mark scheme numbers three answers differently from the paper
SWAP={149:{1:3,3:2}}
# the answer printed under this number belongs to another question
NOANSWER={(237,19)}
out=[]; log=[]
for tag in ("AN1","BD"):
    for (q,m),a,b in pickle.load(open(f"{S}/split{tag}.pkl","rb")):
        B={z["n"]:z for z in b}; qs=[]
        for z in a:
            k=SWAP.get(q,{}).get(z["n"],z["n"]); w=None if (q,z["n"]) in NOANSWER else B.get(k)
            marks=MARKS.get((q,z["n"]),z["marks"]) or (w and w["marks"])
            if not marks: log.append(("no marks",q,z["n"]))
            if not w: log.append(("no answer",q,z["n"]))
            elif w["marks"] and w["marks"]!=marks and setof(K[q]) in "BD1": log.append(("differs",q,z["n"],marks,w["marks"]))
            qs.append(dict(n=z["n"],marks=marks,parts=z["parts"],answer=w["parts"] if w else [],text=z["text"],mtext=w["text"] if w else ""))
        out.append(dict(q=q,m=m,questions=qs))
for l in log: print(l)
json.dump(out,open(S+"/final.json","w")); print(len(out),"sets",sum(len(s["questions"]) for s in out),"questions",sum(z["marks"] or 0 for s in out for z in s["questions"]),"marks")
