"""the wiki's own main picture for every person and place in the books -> /tmp/wikipics + library/dist/w/*.webp"""
import json, re, os, sys, time, urllib.request, urllib.parse
P = json.load(open('/tmp/people/wiki/pages.json')); L = json.load(open('/home/user/unstable/library/web/people.json')); key = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()); IDX = {key(k): k for k in P}; D = '/tmp/wikipics/'; os.makedirs(D, exist_ok=True)
API = 'https://unstable-universe-mc.fandom.com/api.php?'; g = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (compatible; research script)'}), timeout=15).read()
def page(e):
    for s in e.get('sources') or []:
        m = re.search(r'/wiki/([^?#]+)', s)
        if m:
            t = urllib.parse.unquote(m.group(1)).replace('_', ' ').split('/')[0]
            if key(t) in IDX and (key(t) in (key(e['name']), key(e['id'])) or any(key(a) == key(t) for a in e.get('aliases') or [])): return IDX[key(t)]
    for c in [e['name'], e['id'].replace('_', ' ')] + (e.get('aliases') or []):
        if key(c) in IDX: return IDX[key(c)]
def pic(t):
    x = P[t]['text'] if isinstance(P[t], dict) else P[t]; h = x[:3500]; c = re.findall(r'\|\s*(?:image\d*|img|picture)\s*=\s*(.*)', h) ; c = ' '.join(c) + ' ' + h; f = re.findall(r'(?:File:|Image:|\b)?([A-Za-z0-9_][^\[\]|{}<>=\n:/]*?\.(?:png|jpe?g|webp))', c, re.I); return [q.strip() for q in f][:4], re.findall(r'(?:File:|\n)\s*([^\[\]|{}<>=\n:/]*?\.(?:png|jpe?g|webp))', x, re.I)[:12]
W = {}
for kind in ('places', 'people'):
    for e in L[kind]:
        t = page(e); a, b = pic(t) if t else ([], []); W[('place:' if kind == 'places' else 'person:') + e['id']] = dict(page=t, main=a, all=b)
for k, t in (('wemmbu', 'Wemmbu'), ('flamefrags', 'FlameFrags')): a, b = pic(t); W[k] = dict(page=t, main=a, all=b)
for k, v in json.load(open(D + 'items.json')).items(): W['item:' + k] = dict(page=None, main=v, all=v)
json.dump(W, open(D + 'want.json', 'w'), indent=0)
if __name__ == '__main__' and len(sys.argv) < 2:
    for k, v in W.items():
        if k.startswith('place'): print(k, v['page'], v['main'][:3], len(v['all']))
    pe = [v for k, v in W.items() if k.startswith('person')]; print(len(pe), 'with page', sum(1 for v in pe if v['page']), 'with picture', sum(1 for v in pe if v['main'])); print([(k, v['main'][:1]) for k, v in W.items() if k.startswith('person')][:24])
if __name__ == '__main__' and 'get' in sys.argv:
    job = {}
    for k, v in W.items():
        n = []; [n.append(x.replace('_', ' ')) for x in v['main'] if x.replace('_', ' ') not in n and not re.search(r'banner|shield|logo|icon', x, re.I)]; job[k] = n[:2] if k.startswith(('place', 'item')) else n[:1]
    names = sorted({x for n in job.values() for x in n}); U = {}
    for i in range(0, len(names), 40):
        d = json.loads(g(API + urllib.parse.urlencode(dict(action='query', titles='|'.join('File:' + n for n in names[i:i + 40]), prop='imageinfo', iiprop='url|size|user', iiurlwidth=1000, format='json')))); nm = {x['to']: x['from'] for x in d['query'].get('normalized', [])}
        for q in d['query']['pages'].values():
            if q.get('imageinfo'): ii = q['imageinfo'][0]; U[key(q['title'][5:])] = dict(u=ii.get('thumburl') or ii['url'], w=ii['width'], h=ii['height'])
        time.sleep(1)
    print('found', len(U), 'of', len(names), flush=True); out = {}
    for k, n in job.items():
        for x in n:
            u = U.get(key(x))
            if not u: print('no file', k, x, flush=True); continue
            f = D + re.sub(r'[^a-z0-9]', '_', key(x)) + '.img'
            if not os.path.exists(f):
                try: open(f, 'wb').write(g(u['u'])); time.sleep(.25)
                except Exception as e: print('ERR', k, str(e)[:80], flush=True); time.sleep(1); continue
            out.setdefault(k, []).append([x, f, u['w'], u['h']])
    json.dump(out, open(D + 'got.json', 'w')); print('done', len(out), flush=True)
