# gap.py ep6 : the lines that are no quotes yet, each run of them under the piece of transcript that belongs there
import json,re,sys,collections
from match import T,E,ep2tr,words,sents
from q import game,fixn
ep=sys.argv[1]; k=ep2tr[ep]; M,o=game(ep); W=int(sys.argv[2]) if len(sys.argv)>2 else 26; TH=int(sys.argv[3]) if len(sys.argv)>3 else 74
raw=re.sub(r'\[[^\]]*\]',' ',T[k]['text']).split(); nm=[]; at=[]
for i,t in enumerate(raw):
    for x in words(t): nm.append(x); at.append(i)
df=collections.Counter(nm); idx=collections.defaultdict(list)
for i,x in enumerate(nm): idx[x].append(i)
N=len(nm)
def txt(a,b): return fixn(re.sub(r'&gt;|>>',' ',' '.join(raw[at[min(N-1,max(0,a))]:at[min(N-1,b)]+1])))
pos=[]
for l in M:
    p=None
    if l.get('sc',0)>=.85 and l.get('S'):
        s=max(l['S'],key=lambda s:s[3]*(s[1]>=.85))
        if s[1]>=.85 and s[3]>=4: p=s[2]
    pos.append(p)
# anchors have to go forward: the longest rising row
A=[(i,p) for i,p in enumerate(pos) if p is not None]; best=[]; 
L=[1]*len(A); P=[-1]*len(A)
for i in range(len(A)):
    for j in range(max(0,i-60),i):
        if A[j][1]<=A[i][1] and L[j]+1>L[i]: L[i]=L[j]+1; P[i]=j
i=max(range(len(A)),key=lambda i:L[i]) if A else -1; keep={}
while i>=0: keep[A[i][0]]=A[i][1]; i=P[i]
ks=sorted(keep); n=0; run=[]
def score(ws,c,w): 
    seg=set(nm[c:c+w]); return sum(1/(1+df[x]**.5) for x in set(ws) if x in seg)
def flush(run):
    if not run: return
    i0,i1=run[0][0],run[-1][0]; a=max([keep[x] for x in ks if x<i0] or [0]); b=min([keep[x] for x in ks if x>i1] or [N])
    a=max(0,a-5); b=min(N,b+25)
    if b-a<=60+W*len(run): print(f'<< {txt(a,b)} >>')
    else:
        S=[]
        for i,l in run:
            ws=words(l['t']); c=max(range(a,max(a+1,b-10),5),key=lambda c:score(ws,c,22)+1e-9*(-abs(c-(a+b)/2))); S.append((max(a,c-6),min(b,c+W)))
        S.sort(); R=[list(S[0])]
        for x,y in S[1:]:
            if x<=R[-1][1]+6: R[-1][1]=max(R[-1][1],y)
            else: R.append([x,y])
        print('<< '+' || '.join(txt(x,y) for x,y in R)+' >>')
    for i,l in run: print(f"{i}|{l['who'][:6]}{'~' if l['kind']=='bubble' else ''}|{l['t']}")
# captions write names and mumbled words wrongly: letters that agree well enough count as a quote
from rapidfuzz import fuzz
FULL=re.sub(r'[^a-z ]','',' '.join(raw).lower()); 
def near(l):
    r=[]
    for s in sents(l['t']):
        a=re.sub(r'[^a-z ]','',s.lower().replace('\u2019',''))
        if len(a)>5: r.append((min(100,fuzz.partial_ratio(a,FULL)*74/(88 if len(a)<=18 else 82 if len(a)<=34 else 75)),len(a)))   # short lines agree with something by chance: stricter
    return sum(x*y for x,y in r)/sum(y for _,y in r) if r else 100
cur=None
for i,l in enumerate(M):
    if l.get('sc',0)<.85 and near(l)<TH: run.append((i,l)); n+=1
    elif pos[i] is not None and i in keep or len(run)>=8: flush(run); run=[]
flush(run); print(n)
