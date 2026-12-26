import json,sys,urllib.request,urllib.parse,os,re
B='https://unstable-universe.fandom.com/api.php?'
UA={'User-Agent':'Mozilla/5.0 (compatible; research script)'}
C='/tmp/ff16/wiki'; os.makedirs(C,exist_ok=True)
def api(**q):
    q['format']='json'
    return json.load(urllib.request.urlopen(urllib.request.Request(B+urllib.parse.urlencode(q),headers=UA),timeout=25))
def page(t):
    p=C+'/'+re.sub(r'[^A-Za-z0-9]+','_',t)+'.txt'
    if os.path.exists(p): return open(p).read()
    d=api(action='query',prop='revisions|images',imlimit='200',rvprop='content',rvslots='main',titles=t,redirects=1)
    for k,v in d['query']['pages'].items():
        if 'revisions' not in v: return 'MISSING '+t
        s='== PAGE '+v['title']+' ==\n'+v['revisions'][0]['slots']['main']['*']+'\n== IMAGES ==\n'+' | '.join(i['title'] for i in v.get('images',[]))
        open(p,'w').write(s); return s
if sys.argv[1]=='s':
    d=api(action='query',list='search',srsearch=sys.argv[2],srlimit=20)
    for i in d['query']['search']: print(i['title'],'|',re.sub('<[^>]+>','',i['snippet'])[:200])
else:
    n=int(sys.argv[2]) if len(sys.argv)>2 and sys.argv[2].isdigit() else 60000
    for t in sys.argv[1].split('|'): print(page(t)[:n]); print('\n#########\n')
