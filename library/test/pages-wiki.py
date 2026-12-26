# The fan wiki's episode infoboxes: who appears, which arc and season (one batched request per 40 titles, following redirects).
import json, sys, time, urllib.parse, urllib.request, re
raw = json.load(open('/tmp/pagesdata/raw.json')); L = [(r[3], r[1]) for r in json.load(open('/tmp/lib/wemmbu.json')) + json.load(open('/tmp/lib/flame.json'))]
L += [('s4Qm81fKfyk', "Breaking Into Minecraft's Most Illegal Vault"), ('YPExvQkv_iI', 'I Mastered Minecraft Combat'), ('9-LyPLUoX-o', 'Unstable SMP: The Eggchan Empire'), ('5hG_nAYEC2g', "How I Saved the World's Largest Minecraft Server")]
T = []
for v, t in L:
    for x in (t, raw[v]['oembed'][1]['title']):
        if x not in T: T.append(x)
out = {}
def q(p):
    u = 'https://unstable-universe.fandom.com/api.php?' + urllib.parse.urlencode(dict(p, format='json'))
    return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (compatible; research script)'}), timeout=30).read())
for i in range(0, len(T), 40):
    d = q(dict(action='query', prop='revisions', rvprop='content', rvslots='main', redirects=1, titles='|'.join(T[i:i + 40])))
    for p in d['query']['pages'].values():
        if 'revisions' in p: out[p['title']] = p['revisions'][0]['slots']['main']['*']
    for r in d['query'].get('redirects', []) + d['query'].get('normalized', []): out.setdefault('>' + r['from'], r['to'])
    time.sleep(1.5)
json.dump(out, open('/tmp/pagesdata/wiki.json', 'w')); print(len(T), len(out))
