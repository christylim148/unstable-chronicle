import json,re,glob
T={};n=0;R=[]
for f in glob.glob('/tmp/t/sh[1-9].txt'):
    for l in open(f):
        m=re.search(r'(\{.*\})',l)
        if m and not l.startswith('errs'):
            q=json.loads(m.group(1)); n+=1; w=l.split()[2]; R.append(w)
            if w in('OK',) or q['t']<9000:
                for k,v in q.items():
                    if isinstance(v,(int,float)): T[k]=T.get(k,0)+v
                T['n']=T.get('n',0)+1
from collections import Counter
print(n,Counter(R)); t=T['t']; print({k:round(v/t*100,1) for k,v in T.items() if k in('talk','cine','fight','walk','stand')},'len s',t/T['n']/60,'lines/part',T['lines']/T['n'],'sec to first control',T['first']/T['n']/60)
