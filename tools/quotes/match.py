import json,re,sys,collections
from multiprocessing import Pool
L=json.load(open('/tmp/q/lines.json')); T=json.load(open('/tmp/q/tr.json')); E=json.load(open('/tmp/q/eps.json'))
norm=lambda s: re.sub(r"[^a-z0-9' ]+",' ',s.lower().replace('\u2019',"'").replace('\u2018',"'").replace('\u2026',' ')).split()
key=lambda s: re.sub(r'[^a-z0-9]','',s.lower().replace('\u2019','').replace('&','and'))
bt={key(v['title']):k for k,v in T.items()}; ep2tr={}
alias={'ep10':'w4','ep13':'w5'}
wn=[k for k in T if k[0]=='w']; W=[e for e in E if e['id'].startswith('ep') and e['id'] not in('ep3','ep23','ep30','ep154')]; F=[e for e in E if e['id'].startswith('ff')]
for e,k in zip(W,sorted(wn,key=lambda k:int(k[1:]))): ep2tr[e['id']]=k
for e in F: ep2tr[e['id']]='f'+e['id'][2:]
if __name__=='__main__':
    for e in W: print(e['id'],e['title'][:40],'|',T[ep2tr[e['id']]]['title'][:40]) if '-v' in sys.argv else 0
fn2ep={}; order={}
for e in E:
    n=0
    for c in e['ch']:
        for nm,src in c['parts']: fn2ep[nm]=e['id']; order[nm]=n; n+=1
f2ep=collections.defaultdict(collections.Counter)
for l in L:
    if l['fn'] in fn2ep: f2ep[l['f']][fn2ep[l['fn']]]+=1
NUM={'0':'zero','1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven','8':'eight','9':'nine','10':'ten','11':'eleven','12':'twelve','13':'thirteen','14':'fourteen','15':'fifteen','20':'twenty','30':'thirty','40':'forty','50':'fifty','60':'sixty','70':'seventy','80':'eighty','90':'ninety','100':'hundred','1000':'thousand'}
SYN={'gonna':'going to','wanna':'want to','gotta':'got to','cuz':'because','cause':'because','okay':'ok','alright':'all right','yo':'yo','ima':"i'm going to",'dont':"don't",'cannot':"can't",'kinda':'kind of','lemme':'let me','gimme':'give me','bruh':'bro','til':'until','em':'them',"'em":'them'}
def words(s):
    o=[]
    for w in norm(s):
        w=w.strip("'"); w=NUM.get(w,w); w=SYN.get(w,w)
        for x in w.split():
            for a,b in (("'re",' are'),("'ve",' have'),("'ll",' will'),("n't",' not'),("'m",' am'),("'d",' would'),("'s",' s')): x=x.replace(a,b)
            o+=x.split()
    return o
FILL={'um','uh','like','oh','bro','dude','man','just','so','and','well','yeah','s','ok','the','a'}
def prep(k):
    w=words(re.sub(r'\[[^\]]*\]',' ',T[k]['text'])); idx=collections.defaultdict(list)
    for i,x in enumerate(w): idx[x].append(i)
    return w,idx
def lcs(a,b):
    p=[0]*(len(b)+1)
    for x in a:
        q=[0]
        for j,y in enumerate(b): q.append(p[j]+1 if x==y else max(p[j+1],q[-1]))
        p=q
    return p[-1]
def best(ws,w,idx):
    n=len(ws)
    if not n: return 1,0
    v=collections.Counter(); bk=max(4,n)
    for x in set(ws):
        P=idx.get(x,()); wt=1/(1+len(P)/400)
        for i in P: v[i//bk]+=wt; v[i//bk-1]+=wt
    b=(0,0)
    for c,_ in v.most_common(14):
        a=max(0,c*bk-3); seg=w[a:a+2*bk+int(n*.5)+8]; s=lcs(ws,seg)/n
        if s>b[0]: b=(s,a)
        if s==1: break
    return b
def sents(t): return [s for s in re.split(r'(?<=[.!?\u2026])["\u201d)]?\s+|\s*\.\.\.\s*|\n',t) if re.search(r'[a-z]',s,re.I)]
def job(a):
    k,ls=a; w,idx=prep(k); r=[]
    for i,t in ls:
        S=[]; 
        for s in sents(t): ws=words(s); sc,at=best(ws,w,idx); S.append((s,round(sc,2),at,len(ws)))
        n=sum(x[3] for x in S) or 1; r.append((i,round(sum(x[1]*x[3] for x in S)/n,3),S))
    return r
if __name__=='__main__':
    G=collections.defaultdict(list); none=0
    for i,l in enumerate(L):
        l['ep']=fn2ep.get(l['fn']) or (f2ep[l['f']].most_common(1)[0][0] if f2ep[l['f']] else None); k=ep2tr.get(l['ep'])
        if k: G[k].append((i,l['t']))
        else: none+=1
    with Pool(4) as p: R=[x for r in p.map(job,G.items(),chunksize=1) for x in r]
    for i,sc,S in R: L[i]['sc']=sc; L[i]['S']=S
    json.dump(L,open('/tmp/q/scored.json','w')); print('no transcript',none,'scored',len(R))
    H=collections.Counter(min(10,int(sc*10)) for _,sc,_ in R); print(sorted(H.items()))
    by=collections.defaultdict(list)
    for l in L:
        if 'sc' in l: by[l['ep']].append(l['sc'])
    print(' '.join(f"{e['id']}:{sum(x>=.85 for x in by[e['id']])*100//len(by[e['id']])}%/{len(by[e['id']])}" for e in E if by[e['id']]))
