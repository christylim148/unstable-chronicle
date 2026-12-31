# how much does one fight say, with a finer or coarser "how clearly"? points give or take per fight, for every kit
import json,glob,numpy as np
D={}
for f in sorted(glob.glob('g?.jsonl')):
    for l in open(f): q=json.loads(l); D.setdefault(q[0],[]).append(q)
raw=json.load(open('raw.json'))
for k,L in D.items():
    e=np.array(raw[k]['e'],float); st=raw[k]['style']; th=lambda s,y: np.interp(s,np.arange(-5,12),e)+st[y]
    d=np.array([th(q[1],q[2])-th(q[3],q[4]) for q in L]); w=np.array([q[7] for q in L],float); lost=np.array([[q[10],q[11]] for q in L]); near=np.abs(d)<400; out=[]
    for den in (4,3,2,1.5,1,.6):
        for mix in (.5,.3):
            x=np.clip((lost[:,1]-lost[:,0])/np.maximum(den,lost.sum(1)/2),-1,1); g=mix*np.sign(w-.5)+(1-mix)*x; best=None
            for b in range(80,900,20):
                t=np.tanh(d/b); a=min(1,(t*g).sum()/(t*t).sum()); r=((g-a*t)**2)[near].mean()
                if best is None or r<best[0]: best=(r,a,b)
            r,a,b=best; sl=np.polyfit(d[near],g[near],1)[0]; out.append(f"{den}/{mix}: {np.sqrt(r)/sl:.0f}")
    print(k.ljust(8),'  '.join(out), '  lives lost', np.round(lost.mean(),1))
