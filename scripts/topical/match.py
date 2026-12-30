# Matches each question to specification points, inside what its set covers.
import sys,json,re,os,collections,pickle
S=sys.argv[1]; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(HERE,"..","pearson"))
import tag,retag
T=json.load(open(S+"/topics.json")); UN=[u for u in T if u[:3] in("WCH","WPH","WBI")]
D=tag.build_index({u:T[u] for u in UN})
def rng(u,t,a,b): return [f"{u}:{t}.{i}" for i in range(a,b+1)]
def top(u,*ts): return [r["id"] for r in T[u] if r["kind"]=="subtopic" and r["parentId"] in {f"{u}:{t}" for t in ts}]
C1,C2,C4,C5="WCH11","WCH12","WCH14","WCH15"; P1,P2,P4,P5="WPH11","WPH12","WPH14","WPH15"
allof=lambda *us: [r["id"] for u in us for r in T[u] if r["kind"]=="subtopic"]
LATT=rng(C4,12,12,19)
# set: (points its title names, where a question of it may also belong)
SCOPE={
1:(top(C1,4),allof(C1)),3:(top(C1,2),allof(C1)),5:(rng(C1,3,10,15),allof(C1)),7:(top(C1,1),allof(C1)),9:(top(C1,4),allof(C1)),11:(rng(C1,3,1,9),allof(C1)),13:(rng(C1,3,20,22),allof(C1)),15:(rng(C1,3,16,19),allof(C1)),
25:(rng(C2,10,15,20),allof(C2)),27:(top(C2,6),allof(C2)),29:(rng(C2,9,9,11),allof(C2)),31:(rng(C2,10,1,5),allof(C2)),33:(rng(C2,10,6,14),allof(C2)),35:(rng(C2,8,24,28),allof(C2)),37:(top(C2,7),allof(C2)),39:(rng(C2,9,1,8),allof(C2)),41:(rng(C2,10,21,23),allof(C2)),43:(rng(C2,8,1,10),allof(C2)),45:(rng(C2,8,11,23),allof(C2)),
55:(top(C4,14),allof(C4)),57:(rng(C4,15,6,8),allof(C4)),59:(rng(C4,15,13,16),allof(C4)),61:(rng(C4,15,9,12),allof(C4)),63:(top(C4,13),allof(C4)),65:(rng(C4,15,1,5),allof(C4)),67:(rng(C4,12,1,11),allof(C4)),69:(top(C4,11),allof(C4)),71:(rng(C4,12,12,19),allof(C4)),73:(rng(C4,15,17,23),allof(C4)),
83:(top(C5,18),allof(C5)),85:(top(C5,19),allof(C5)),87:(top(C5,20),allof(C5)),89:(top(C5,16),allof(C5)),91:(top(C5,17),allof(C5)),
17:(top(C1,1)+[f"{C2}:8.19",f"{C2}:8.20"],allof(C1,C2)+LATT),19:(top(C2,6),allof(C1,C2)+LATT),21:(top(C1,3,2),allof(C1,C2)+LATT),23:(top(C1,4,5),allof(C1,C2)+LATT),
47:(top(C1,3)+top(C2,7),allof(C1,C2)+LATT),49:(rng(C2,8,11,28),allof(C1,C2)+LATT),51:(top(C2,9),allof(C1,C2)+LATT),53:(top(C2,10),allof(C1,C2)+LATT),
75:(top(C4,11),allof(C4,C5)),77:(top(C4,12),allof(C4,C5)),79:(top(C4,13,14),allof(C4,C5)),81:(top(C4,15),allof(C4,C5)),
93:(top(C5,16,17),allof(C5,C4)),95:(top(C5,16),allof(C5,C4)),97:(top(C5,17),allof(C5,C4)),99:(top(C5,17,16),allof(C5,C4)),101:(top(C5,18,19,20),allof(C5,C4)),
103:(rng(P1,"1.4",23,24),allof(P1)),105:(rng(P1,"1.4",25,26),allof(P1)),107:(rng(P1,"1.3",8,16),allof(P1)),109:(rng(P1,"1.4",27,32),allof(P1)),111:(rng(P1,"1.3",1,7)+[f"{P1}:1.3.11"],allof(P1)),113:(rng(P1,"1.3",12,14),allof(P1)),115:(rng(P1,"1.3",4,7),allof(P1)),117:(rng(P1,"1.3",17,22),allof(P1)),
119:(rng(P1,"1.3",1,7),top(P1,"1.3")),121:(rng(P1,"1.3",8,16),allof(P1)),123:(rng(P1,"1.3",17,22),allof(P1)),125:(allof(P1),allof(P1)),127:(top(P1,"1.3"),allof(P1)),129:(top(P1,"1.4"),allof(P1)),
131:(rng(P2,"2.4",64,69),top(P2,"2.4")),133:(rng(P2,"2.3",50,54),top(P2,"2.3")),135:(rng(P2,"2.3",44,44),top(P2,"2.3")),137:(rng(P2,"2.3",53,63),top(P2,"2.3")),139:(rng(P2,"2.4",75,78),top(P2,"2.4")),141:(rng(P2,"2.3",45,49),top(P2,"2.3")),143:(rng(P2,"2.4",66,74)+rng(P2,"2.4",79,80),top(P2,"2.4")),145:(rng(P2,"2.3",33,40),top(P2,"2.3")),147:(rng(P2,"2.3",41,43),top(P2,"2.3")),
149:(top(P2,"2.3"),top(P2,"2.3")),151:(top(P2,"2.3"),top(P2,"2.3")),153:(top(P2,"2.4"),allof(P2)),155:(rng(P2,"2.4",66,69),top(P2,"2.4")),157:(rng(P2,"2.4",71,74),top(P2,"2.4")),159:(rng(P2,"2.4",77,78),top(P2,"2.4")),161:(rng(P2,"2.3",53,63),top(P2,"2.3")),163:(rng(P2,"2.3",57,62),top(P2,"2.3")),165:(rng(P2,"2.3",58,63),top(P2,"2.3")),167:(allof(P2),allof(P2)),169:(allof(P2),allof(P2,P5)),171:(top(P2,"2.3"),allof(P2)),173:(top(P2,"2.4"),allof(P2)),175:(top(P2,"2.3"),allof(P2)),
177:(rng(P4,"4.4",100,104),top(P4,"4.4")),179:(rng(P4,"4.5",114,116)+rng(P4,"4.4",106,107),allof(P4)),181:(rng(P4,"4.3",87,91),top(P4,"4.3")),183:(rng(P4,"4.4",92,99),top(P4,"4.4")),185:(rng(P4,"4.3",81,86),top(P4,"4.3")),187:(rng(P4,"4.3",81,86),top(P4,"4.3")),189:(rng(P4,"4.4",105,110),allof(P4)),191:(top(P4,"4.5"),allof(P4)),
193:(rng(P4,"4.3",81,86),top(P4,"4.3")),195:(rng(P4,"4.4",92,99),allof(P4)),197:(rng(P4,"4.4",100,104),top(P4,"4.4")),199:(rng(P4,"4.4",105,110),top(P4,"4.4")),201:(top(P4,"4.5"),allof(P4)),203:(top(P4,"4.3"),allof(P4)),205:(top(P4,"4.4"),allof(P4)),207:(top(P4,"4.5"),allof(P4)),
215:(rng(P5,"5.6",161,171),top(P5,"5.6")),217:(rng(P5,"5.5",148,153),top(P5,"5.5")),219:(rng(P5,"5.6",154,160),top(P5,"5.6")),221:(top(P5,"5.4"),allof(P5)),223:(rng(P5,"5.5",143,147),top(P5,"5.5")),225:(top(P5,"5.3"),allof(P5)),
227:(top(P5,"5.3"),allof(P5)),229:(top(P5,"5.4"),allof(P5)),231:(top(P5,"5.5"),allof(P5)),233:(rng(P5,"5.6",154,160),top(P5,"5.6")),235:(rng(P5,"5.6",161,171),allof(P5)),237:(top(P5,"5.3"),allof(P5)),239:(top(P5,"5.4"),allof(P5)),241:(top(P5,"5.5"),allof(P5)),243:(top(P5,"5.6"),allof(P5)),
249:(top("WBI11","2"),allof("WBI11")),251:(top("WBI11","1"),allof("WBI11")),253:(top("WBI12","3"),allof("WBI12")),255:(top("WBI12","4"),allof("WBI12")),257:(top("WBI14","5"),allof("WBI14")),259:(top("WBI14","6"),allof("WBI14")),261:(top("WBI15","8"),allof("WBI15")),263:(top("WBI15","7"),allof("WBI15")),
}
KNOWN={r["id"] for u in T for r in T[u]}
for q,(a,b) in SCOPE.items():
    assert all(x in KNOWN for x in a+b),(q,[x for x in a+b if x not in KNOWN][:3])
retag.WORDS={"q":1.0,"er":0.4,"ms":0.4}
def clean(t): return re.sub(r"\s+"," ",re.sub(r"[.…_]{3,}"," ",t))
def rank(q,z,inside=1.35):
    a,b=SCOPE[q]; units=sorted({x.split(":")[0] for x in b}); s={}
    for u in units: s.update(retag.scores(D,u,{"q":z["text"],"ms":z["mtext"]}))
    own=set(a); wide=set(b)|own
    return sorted(((v*(inside if k in own else 1),k) for k,v in s.items() if k in wide and v>0),reverse=True)
# Points whose cue words also turn up in other questions: they count only when the text also says this.
NEEDS={"WCH11:5.3":r"geometric|cis|trans-|isomer|alkene","WCH12:10.21":r"molecular ion|fragment|ethan|propan|butan|pentan|alcohol|organic","WCH12:8.26":r"halogen|chlorine|bromine|iodine|iodide|halide|bromide","WCH12:8.20":r"titrat|titre|burette","WCH12:8.21":r"titrat|titre|burette","WCH12:8.23":r"titrat|titre|burette|standard solution","WCH12:10.18":r"alcohol|ethanol|propan|butan|aldehyde|ketone","WCH11:3.12":r"graphite|graphene|buckminster","WCH11:4.17":r"alkane|methane|ethane|propane|butane|petrol","WCH11:5.4":r"alkene|ethene|propene|butene"}
# Topics settled by reading the question.
FIXES=json.load(open(os.path.join(HERE,"topic-fixes.json")))
def kindof(q): return next(x for x in json.load(open(S+"/pmtkeep.json")) if x["n"]==q)
KIND={x["n"]:re.search(r"/Set-(\w+)/",x["file"]).group(1) for x in json.load(open(S+"/pmtkeep.json"))}
def choose(q,z):
    r=rank(q,z); low=clean(z["text"]).lower()
    r=[(v,k) for v,k in r if k not in NEEDS or re.search(NEEDS[k],low)]
    key=f"{q}:{z['n']}"
    if key in FIXES: return FIXES[key],r
    if not r: return [],r
    own=set(SCOPE[q][0]); best=r[0][0]; main=r[0][1]
    if KIND[q]!="1":
        mine=next(((v,k) for v,k in r if k in own),None)
        if mine and mine[0]>=0.3*best: main=mine[1]
    u=main.split(":")[0]
    return [main]+[k for v,k in r if k!=main and v>=0.5*best and k.startswith(u+":")][:2],r
if __name__=="__main__":
    F=json.load(open(S+"/final.json")); same=json.load(open(S+"/same.json")); out={}
    keys=[(s["q"],z["n"]) for s in F for z in s["questions"]]; i=-1
    for s in F:
        for z in s["questions"]:
            i+=1; k=f"{s['q']}:{z['n']}"; t,r=choose(s["q"],z)
            if k not in FIXES:
                tw=[f"{a}:{b}" for a,b,_ in same.get(str(i),[])]
                t=next((FIXES[x] for x in tw if x in FIXES),None) or (KIND[s["q"]]=="1" and next((out[x] for x in tw if x in out and KIND[int(x.split(":")[0])]=="1"),None)) or t
            out[k]=t
    json.dump(out,open(S+"/topics-chosen.json","w")); print(len(out),"chosen",sum(not v for v in out.values()),"without")
