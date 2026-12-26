# usage: img.py grep REGEX   |  img.py get NN "Wiki_File.png=newname" ...
import json,sys,re,urllib.request,os
A=json.load(open('/tmp/wk/all.json'))
if sys.argv[1]=='grep':
    r=re.compile(sys.argv[2],re.I)
    for i in A:
        if r.search(i['name']): print(i['name'],f"{i['width']}x{i['height']}",i['timestamp'][:10])
else:
    d=f'/home/user/unstable/flame/ref/{sys.argv[2]}'; os.makedirs(d,exist_ok=True); m={i['name']:i for i in A}
    for a in sys.argv[3:]:
        n,_,t=a.partition('='); i=m.get(n.replace(' ','_'))
        if not i: print('none',n); continue
        u=i['url'].split('/revision')[0]+'/revision/latest'+('/scale-to-width-down/1280' if i['width']>1280 else '')
        b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0 (compatible; research script)'}),timeout=25).read()
        e={b'\x89PNG':'png',b'\xff\xd8\xff':'jpg',b'RIFF':'webp',b'GIF8':'gif'}
        x=next((v for k,v in e.items() if b.startswith(k)),'png')
        p=f'{d}/{t or re.sub(r"[^A-Za-z0-9._-]","",n.rsplit(".",1)[0])}.{x}'; open(p,'wb').write(b); print(p,len(b))
