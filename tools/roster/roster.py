import json,re,glob,os
from collections import defaultdict,Counter
r=json.load(open('/tmp/t/cast.json')); CAST={c['k']:c for c in r['cast']}
src={f:open(f,encoding='utf-8').read() for f in sorted(glob.glob('/home/user/unstable/src/g7*.js'))}
allt='\n'.join(src.values())
# chapters: id -> (episode, index, title, parts)
CH=[]; 
ep_of={}
for i,(e,cs) in enumerate(r['eps']):
    for j,c in enumerate(cs): ep_of[c]=(i,e,j)
parts={}
for m in re.finditer(r"\{ id: '(\w+)', title: '((?:[^'\\]|\\.)*)', desc: '((?:[^'\\]|\\.)*)', parts: \[([^\]]*)\]",allt):
    for p in m.group(4).split(','): parts[p.strip()]=(m.group(1),m.group(2))
# constants -> cast keys, per file (constants repeat between files), falling back to the whole source
def consts(s):
    d={}
    for m in re.finditer(r"\b([A-Z_][A-Za-z0-9_]*) = '([^'\n]+)'",s):
        if m.group(2) in CAST: d.setdefault(m.group(1),m.group(2))
    return d
G=consts(allt)
fn={}
for f,s in src.items():
    for m in re.finditer(r"^function\* (\w+)\(S\) \{\n?(.*?)(?=^\}|\Z)",s,re.M|re.S): fn[m.group(1)]=(f,m.group(2))
use=defaultdict(list)
for name,(f,body) in fn.items():
    if name not in parts or parts[name][0] not in ep_of: continue
    loc=consts(src[f]); ch=parts[name][0]
    ids=set(re.findall(r"\b[A-Z_][A-Za-z0-9_]*\b",body)); 
    keys=Counter()
    for i in ids:
        k=loc.get(i) or G.get(i)
        if k: keys[k]+=len(re.findall(r'\b'+i+r'\b',body))
    for m in re.finditer(r"'([^'\n]{2,24})'",body):
        if m.group(1) in CAST: keys[m.group(1)]+=1
    for k,n in keys.items():
        als=[a for a in ids if (loc.get(a) or G.get(a))==k]+["'%s'"%k]
        calls=[]
        for a in als:
            for m in re.finditer(r"\b(\w+(?:\.\w+)?)\((?:S, |h, |hero, )?"+re.escape(a)+r", ?([^\n]{0,150})",body): 
                if m.group(1) not in ('say','bubble','chatter'): calls.append(m.group(1)+'('+m.group(2)[:110])
        use[k].append((ep_of[ch][0],ep_of[ch][1],ep_of[ch][2],ch,n,calls[:3]))
out={}
for k,c in CAST.items():
    U=sorted(use.get(k,[])); out[k]={**c,'use':U}
json.dump(out,open('/tmp/t/roster.json','w'))
N=defaultdict(list)
for k,c in out.items(): N[c.get('name') or '?'].append(c)
print('names',len(N),'with use',sum(1 for n in N if any(c['use'] for c in N[n])))
