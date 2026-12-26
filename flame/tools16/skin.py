# usage: skin.py hist DATE name...      (records around DATE + mojang now)
#        skin.py dl name hash           (to flame/ref/skins/Name_hash8.png)
#        skin.py sheet out.png files...
import json,subprocess,os,base64,time,sys
from PIL import Image,ImageDraw
UA='Mozilla/5.0 (compatible; research script)'; C='/tmp/ff16/skins.json'; SK='/home/user/unstable/flame/ref/skins'; TM='/tmp/ff16/sk'
os.makedirs(TM,exist_ok=True); os.makedirs(SK,exist_ok=True)
DB=json.load(open(C)) if os.path.exists(C) else {}
for f in ['/tmp/r5/skins.json','/tmp/r30/skins.json','/tmp/r6/skins.json']:
    for k,v in json.load(open(f)).items():
        if k not in DB and v and v.get('skins'): DB[k]={'id':v['id'],'skins':v['skins'],'old':1}
def get(u,o=None): return subprocess.run(['curl','-s','-L','-m','20','-A',UA]+(['-o',o] if o else [])+[u],capture_output=True).stdout
def J(u):
    b=get(u)
    try: return json.loads(b)
    except Exception: print('  not json',u[:60],b[:80]); return None
def rec(n,labby=True):
    r=DB.get(n,{})
    if not r.get('id'):
        m=J('https://api.mojang.com/users/profiles/minecraft/'+n); time.sleep(.3)
        if not m or 'id' not in m: DB[n]={'id':None,'err':(m or {}).get('errorMessage')}; return DB[n]
        r['id']=m['id']; r['name']=m['name']
    if 'now' not in r:
        p=J('https://sessionserver.mojang.com/session/minecraft/profile/'+r['id']); time.sleep(.3)
        try:
            t=json.loads(base64.b64decode(p['properties'][0]['value']))['textures'].get('SKIN'); r['now']=dict(hash=t['url'].rsplit('/',1)[1],slim=t.get('metadata',{}).get('model')=='slim',url=t['url']) if t else None
        except Exception as e: r['now']=None
    if labby and (not r.get('skins') or r.get('old')):
        u=r['id']; d=f"{u[:8]}-{u[8:12]}-{u[12:16]}-{u[16:20]}-{u[20:]}"; t=J(f'https://laby.net/api/v3/user/{d}/textures'); time.sleep(1.2)
        if t and t.get('SKIN'): r['skins']=t['SKIN']; r.pop('old',None)
    DB[n]=r; return r
def front(p,slim):
    im=Image.open(p).convert('RGBA'); 
    if im.size[1]==im.size[0]//2: q=Image.new('RGBA',(im.size[0],im.size[0])); q.paste(im,(0,0)); im=q
    if im.size[0]!=64: im=im.resize((64,64),0)
    a=3 if slim else 4; c=Image.new('RGBA',(16,32))
    old=im.getpixel((36+1,52+1))[3]==0
    def b(x,y,w,h,X,Y,m=False):
        q=im.crop((x,y,x+w,y+h)); 
        if m: q=q.transpose(Image.FLIP_LEFT_RIGHT)
        c.paste(q,(X,Y),q)
    b(8,8,8,8,4,0); b(20,20,8,12,4,8); b(44,20,a,12,4-a,8); b(4,20,4,12,4,20)
    if old: b(44,20,a,12,12,8,True); b(4,20,4,12,8,20,True)
    else: b(36,52,a,12,12,8); b(20,52,4,12,8,20)
    b(40,8,8,8,4,0); b(20,36,8,12,4,8); b(44,36,a,12,4-a,8); b(4,36,4,12,4,20); b(52,52,a,12,12,8); b(4,52,4,12,8,20); return c.resize((112,224),0)
def sheet(o,it):
    W=min(10,max(1,len(it))); S=Image.new('RGB',(W*150,((len(it)+W-1)//W)*262),(70,80,95)); g=ImageDraw.Draw(S)
    for k,(l,sl,f) in enumerate(it):
        x,y=(k%W)*150+6,(k//W)*262+4
        try: q=front(f,sl); S.paste(q,(x,y),q)
        except Exception as e: g.text((x,y+40),'ERR',fill='red')
        g.text((x,y+226),l[:24],fill='white'); g.text((x,y+240),l[24:48],fill='white')
    S.save(o); print(o,S.size)
def fetch(h,p):
    if not os.path.exists(p):
        get(f'https://texture.laby.net/{h}.png',p); time.sleep(.3)
        try: Image.open(p).verify()
        except Exception:
            if len(h)>40: get(f'https://textures.minecraft.net/texture/{h}',p)
    try: Image.open(p).verify(); return True
    except Exception: 
        if os.path.exists(p): os.remove(p)
        return False
if __name__=='__main__':
    m=sys.argv[1]
    if m=='hist':
        D=sys.argv[2]; it=[]
        for n in sys.argv[3:]:
            r=rec(n); json.dump(DB,open(C,'w'))
            if not r.get('id'): print(n,'NO ACCOUNT',r.get('err')); continue
            L=r.get('skins') or []; now=r.get('now') or {}
            H=[t for t in L if t['first_seen_at'][:10]<=D<=t['last_seen_at'][:10]]; tag='ON'
            if not H:
                f=lambda s:int(s[:4])*372+int(s[5:7])*31+int(s[8:10]); H=sorted(L,key=lambda t:min(abs(f(t['first_seen_at'])-f(D)),abs(f(t['last_seen_at'])-f(D))))[:2]; tag='near'
            print(n,r['id'][:8],'records',len(L),'| now',(now.get('hash') or 'default')[:8],'slim' if now.get('slim') else 'wide')
            for t in sorted(H,key=lambda t:t['first_seen_at'],reverse=True)[:5]:
                h=t['image_hash']; print('   ',tag,h[:8],h,t['first_seen_at'][:10],'>',t['last_seen_at'][:10],'slim' if t['slim_skin'] else 'wide','ACTIVE' if t.get('active') else '',t.get('use_count'))
                p=f'{TM}/{n}_{h[:8]}.png'
                if fetch(h,p): it.append((f'{n[:14]} {tag}'.ljust(24)+h[:8]+' '+t['first_seen_at'][2:7]+'>'+t['last_seen_at'][2:7],t['slim_skin'],p))
            if now.get('hash'):
                p=f'{TM}/{n}_now.png'; os.path.exists(p) or get(now['url'].replace('http:','https:'),p); it.append((f'{n[:14]} now'.ljust(24)+now['hash'][:8],now['slim'],p))
        json.dump(DB,open(C,'w')); it and sheet('/tmp/ff16/skins.png',it)
    elif m=='dl':
        n,h=sys.argv[2:4]; r=DB[n]; t=next((t for t in r.get('skins',[]) if t['image_hash'].startswith(h)),None); H=t['image_hash'] if t else r['now']['hash']
        p=f'{SK}/{n}_{h[:8]}.png'
        if os.path.exists(p): print('exists',p)
        elif t: print(fetch(H,p),p,'slim' if t['slim_skin'] else 'wide')
        else: get(r['now']['url'].replace('http:','https:'),p); print(p,'mojang','slim' if r['now']['slim'] else 'wide')
    elif m=='sheet': sheet(sys.argv[2],[(f.rsplit('/',1)[-1],0,f) for f in sys.argv[3:]])
