# direct quotes. q.py tr ff1 [from-to]  : the transcript as numbered sentences
#                q.py li ff1            : the spoken lines of the game, part by part, with their match (0 to 99)
#                q.py ap ff1 file       : puts sentences in: "12=345" "12=345+346" "12=345/3-9" (words 3 to 9) "12=-" (line goes) "12=~text" (kept as given, for names and sounds)
import json,re,sys,os,subprocess
Q='/tmp/q/'; SRC='/home/user/unstable/src/'
from match import T,ep2tr,E,L as _,prep,best,words,sents
import collections
NAMES=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/names.json'))
def fixn(t):
    for a,b in NAMES: t=re.sub(r'(?i)(?<![\w])'+a+r'(?![\w])',b,t)
    return t
def sentences(k):
    t=re.sub(r'\n+',' ',T[k]['text']); out=[]; tm=''
    for seg in re.split(r'(\[\d+:\d+(?::\d+)?\])',t):
        if re.match(r'\[\d+:\d+',seg): tm=seg[1:-1]; continue
        for s in re.split(r'(?<=[.!?])\s+',seg.strip()):
            s=s.strip()
            if not s: continue
            if out and out[-1][0]!=tm and not re.search(r'[.!?]$',out[-1][1]): out[-1][1]+=' '+s; continue
            if out and out[-1][0]==tm and len(s.split())<3 and len(out[-1][1].split())<12: out[-1][1]+=' '+s
            else: out.append([tm,s])
    # captions without punctuation: cut into pieces of about 14 words
    o2=[]
    for tm,s in out:
        w=s.split()
        if len(w)>45:
            for i in range(0,len(w),15): o2.append([tm,' '.join(w[i:i+15])])
        else: o2.append([tm,s])
    return o2
FL=set('oh my god gosh bro dude man what the no yes yeah ok hey yo wait stop go come on get him it is that right all well uh um huh heat hell heck i you me am are do not really like so just and a to in up lord holy okay wow nice good guys help run let us s there here he this'.split())
def clean(s):
    s=re.sub(r'\[[^\]]*\]',' ',s); s=re.sub(r'(?i)(?:,\s*)?\b(um+|uh+|uhm|erm)\b,?',' ',s); s=re.sub(r'\s+',' ',s).strip(' ,')
    for _ in range(3): s=re.sub(r"(?i)\b([\w']+(?: [\w']+){0,2})[,]? \1\b(?! \1)",r'\1',s)
    s=re.sub(r'\s+([.,!?])',r'\1',s); s=fixn(s); s=s[:1].upper()+s[1:]; s=re.sub(r"\bi\b","I",s); s=re.sub(r"\bi'",r"I'",s)
    s=re.sub(r'([.!?]\s+)([a-z])',lambda m:m.group(1)+m.group(2).upper(),s)
    if s and not re.search(r'[.!?\u2026]$',s): s+='.'
    return s
def game(ep):
    L=json.load(open(Q+'scored.json')); o={nm:(i,j) for e in E if e['id']==ep for i,c in enumerate(e['ch']) for j,(nm,_) in enumerate(c['parts'])}
    M=[dict(l,i=n) for n,l in enumerate(L) if l.get('ep')==ep]; M.sort(key=lambda l:(o.get(l['fn'],(-1,0)),l['f'],l['a'])); return M,o
if __name__=='__main__':
    cmd,ep=sys.argv[1:3]; k=ep2tr[ep]; S=sentences(k)
    if cmd=='tr':
        a,b=(map(int,sys.argv[3].split('-')) if len(sys.argv)>3 else (0,99999)); last=''
        for i,(tm,s) in enumerate(S):
            if a<=i<=b and not all(w in FL for w in words(s)):
                t9=sum(int(x)*60**i for i,x in enumerate(reversed((tm or '0').split(':'))))
                if last=='' or t9-last>=100: print(f'\n[{t9//60}m]',end=' '); last=t9
                print(f'{i}:{clean(s)}',end=' ')
        print(); print(len(S))
    elif cmd=='cp':
        last=''; seen=set(); out=[]
        for tm,s in S:
            w=words(s); rest=[x for x in w if x not in FL]
            if len(w)<4 or len(rest)<(int(sys.argv[3]) if len(sys.argv)>3 else 2): continue
            t9=sum(int(x)*60**i for i,x in enumerate(reversed((tm or '0').split(':'))))
            if last=='' or t9-last>=100: out.append(f'\n[{t9//60}m]'); last=t9
            c=re.sub(r'\s*>>[\s.]*',' / ',clean(s)).strip(); key=' '.join(w)
            if key in seen: continue
            seen.add(key); out.append(c)
        print(' '.join(out))
    elif cmd=='li':
        M,o=game(ep); cur=None
        for n,l in enumerate(M):
            p=o.get(l['fn'],('x',l['fn']))
            if p!=cur: cur=p; print(f'\n#{p[0]}.{p[1]} {l["fn"]}')
            sc=int(l.get('sc',0)*99); t=l['t']; print(f"{n}|{l['who'][:6]}{'~' if l['kind']=='bubble' else ''}|{t if sc<85 else '='+t[:22]}")
    elif cmd=='ap':
        import os; assert os.path.getmtime(Q+"lines.json")>max(os.path.getmtime(SRC+f) for f in {l["f"] for l in game(ep)[0]}), "the source has changed: run node lines.js and match.py first"
        M,o=game(ep); WHO=[]; ed=collections.defaultdict(list); rep=0; dele=0
        for ln in re.split(r'\n+',open(sys.argv[3],encoding='utf-8').read()):
            ln=ln.strip()
            if not ln or ln.startswith('#'): continue
            n,v=ln.split('=',1); l=M[int(n)]; v=v.strip(); wm=re.match(r'([A-Za-z_]\w*):(?=[~\d])',v)
            if wm: v=v[wm.end():]; WHO.append((l['f'],l['a'],wm.group(1)))
            if v=='-': ed[l['f']].append((l['a'],l['b'],None)); dele+=1; continue
            if v.startswith('~'): t=v[1:]
            else:
                P=[]
                for x in v.split('+'):
                    m=re.match(r'(\d+)(?:/(\d+)-(\d+))?$',x.strip()); w=clean(S[int(m.group(1))][1])
                    if m.group(2): ws=w.split(); w=' '.join(ws[int(m.group(2))-1:int(m.group(3))]); w=w[:1].upper()+w[1:]; w=w.rstrip(',;')+('' if re.search(r'[.!?]$',w) else '.')
                    P.append(w)
                t=' '.join(P)
            ed[l['f']].append((l['a'],l['b'],t)); rep+=1
        for f,X in ed.items():
            s=open(SRC+f,encoding='utf-8').read()
            X=[(a,b,t) for (a,b),t in {(a,b):t for a,b,t in X}.items()]   # the same line twice: the last one counts
            for a,b,t in X:   # the places are from the last run of lines.js: a source changed since then must not be touched
                if s[a] not in '\'"`' or s[b-1]!=s[a] or re.search(r'(?<!\\)'+s[a],s[a+1:b-1]): sys.exit(f'{f}: the source has changed, run lines.js and match.py first')
            for a,b,t in sorted(X,key=lambda x:x[:2],reverse=True):
                if t is None:
                    # the whole element [who, 'text'] and one comma
                    i=s.rfind('[',0,a); j=s.index(']',b)+1
                    if not re.match(r"\[\s*[\w$.\[\]]+\s*,\s*$",s[i:a]) or s[b:j].strip()!=']': print('DEL?',f,s[max(0,a-50):b+20]); continue
                    q=re.match(r'\s*,\s*',s[j:]); 
                    if q: s=s[:i]+s[j+q.end():]
                    else:
                        r=re.search(r',\s*$',s[:i]); s=(s[:r.start()] if r else s[:i])+s[j:]
                else:
                    w=[x[2] for x in WHO if x[0]==f and x[1]==a]
                    if w:
                        i=s.rfind('[',0,a); g=re.match(r"\[\s*[\w$.]+\s*,\s*$",s[i:a])
                        if g: s=s[:i+1]+w[0]+', '+s[a:]; b=b-a+i+1+len(w[0])+2; a=i+1+len(w[0])+2
                        else: print('WHO?',f,s[max(0,a-50):a+30]); continue
                    s=s[:a]+"'"+t.replace('\\','').replace("'",'\u2019').replace('"','\u201d')+"'"+s[b:]
            open(SRC+f,'w',encoding='utf-8').write(s)
        print('replaced',rep,'removed',dele)
