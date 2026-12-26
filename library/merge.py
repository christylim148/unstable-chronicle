"""checks the research files from the user's agent and merges them into web/people.json. run: merge.py [write]"""
import json, re, sys, os, glob
R = '/tmp/research_in/'; W = '/home/user/unstable/library/web/'; N = json.load(open(R + 'people_new.json'))['people']; L = json.load(open(R + 'places_new.json'))['places']
base = '/home/user/unstable/library/people_base.json'
if not os.path.exists(base): json.dump(json.load(open(W + 'people.json')), open(base, 'w'))
O = json.load(open(base)); V = json.load(open(W + 'videos.json')); EP = {e['id']: e['date'] for k in ('wemmbu', 'flamefrags') for e in V[k]}; WK = json.load(open('/tmp/people/wiki/pages.json')); nrm = lambda s: re.sub(r'[^a-z0-9 ]', '', re.sub(r'\s+', ' ', re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]|'''?", r'\1', s.lower().replace('\u2019', "'")))).strip()
ALL = ' '.join(nrm(v['text'] if isinstance(v, dict) else v) for v in WK.values()); TR = nrm(open(glob.glob('/mnt/user-data/uploads/*WEMMBU-ALL-TRANSCRIPTS.txt')[0]).read() + ' ' + open(glob.glob('/mnt/user-data/uploads/*FLAMEFRAGS-ALL-TRANSCRIPTS.txt')[0]).read())
log = []; ids = {p['id'] for p in N} | {p['id'] for p in O['people']}; pl = {p['id'] for p in L}; stats = dict(badep=0, baddate=0, quotes=0, qok=0, copied=0, badid=0)
def grams(t, n=9): w = nrm(t).split(); return [' '.join(w[i:i + n]) for i in range(len(w) - n + 1)]
def copied(t): g = grams(t); return [x for x in g if x in ALL]
def fixev(p, L_):
    out = []
    for e in L_ or []:
        ep = [x for x in e.get('episodes') or [] if x in EP]
        if len(ep) != len(e.get('episodes') or []): stats['badep'] += 1; log.append((p['id'], 'episode', e.get('episodes')))
        e['episodes'] = ep
        if e.get('date') and not re.fullmatch(r'\d{4}(-\d\d(-\d\d)?)?', e['date']): log.append((p['id'], 'date', e['date'])); e['date'] = None
        if ep and e.get('date') and e['date'] not in [EP[x] for x in ep]: stats['baddate'] += 1; log.append((p['id'], 'date', e['date'], ep, [EP[x] for x in ep])); e['date'] = EP[ep[0]] if len(ep) == 1 else e['date']
        out.append(e)
    return out
for p in N + L:
    txt = [(k, p.get(k)) for k in ('tagline', 'text', 'look') if isinstance(p.get(k), str)] + [('h', e['text']) for e in p.get('history') or []]
    for k, t in txt:
        c = copied(t)
        if c: stats['copied'] += 1; log.append((p['id'], 'copied', k, t[:160], c[0]))
        if re.search(r'real name|lives in|years old|girlfriend|boyfriend|instagram|@\w+|born in', t, re.I): log.append((p['id'], 'PRIVATE?', t[:200]))
    p['history'] = sorted(fixev(p, p.get('history')), key=lambda e: e.get('date') or '9999'); p['gear'] = fixev(p, p.get('gear')); p['episodes'] = [e for e in p.get('episodes') or [] if e in EP]
    if p.get('wealth'): p['wealth']['facts'] = fixev(p, p['wealth'].get('facts'))
    q2 = []
    for q in p.get('quotes') or []:
        stats['quotes'] += 1; t = nrm(q['text'])
        if t and (t in ALL or t in TR): stats['qok'] += 1; q2.append(q)
        else: log.append((p['id'], 'quote not found', q['text'][:140]))
    if 'quotes' in p: p['quotes'] = fixev(p, q2)
    for k in ('allies', 'rivals'):
        for a in p.get(k) or []:
            if a.get('id') in ('wemmbu', 'flamefrags'): a['volume'] = a.pop('id')
            elif a.get('id') and a['id'] not in ids: stats['badid'] += 1; log.append((p['id'], k, 'unknown id', a['id'])); a.pop('id')
SK = [f[:-4] for f in os.listdir('/home/user/unstable/assets/skins')]; key = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()); FS = [f[:-4] for f in os.listdir('/home/user/unstable/flame/ref/skins') if f.endswith('.png')]; have = {}
for p in N:
    names = {key(p['name'])} | {key(a) for a in p.get('aliases') or [] if len(key(a)) > 3}; c = [s for s in SK if key(re.sub(r'_ep\d+$', '', s)) in names]; f = [s for s in FS if key(re.sub(r'(_(ff|ep)?\d+|_\d{4}-\d\d(-\d\d)?|_[0-9a-f]{8})$', '', s)) in names]; have[p['id']] = (c, f)
if __name__ == '__main__':
    print(stats); print('no skin at all', [k for k, (a, b) in have.items() if not a and not b]); print('only flame/ref', [(k, b) for k, (a, b) in have.items() if not a and b]); 
    from collections import Counter; print(Counter(x[1] for x in log)); print('\n'.join(map(str, [x for x in log if x[1] in ('PRIVATE?', 'copied')][:14]))); print('\n'.join(map(str, [x for x in log if x[1] == 'quote not found'][:8]))); print('\n'.join(map(str, [x for x in log if x[1] in ('date', 'episode')][:14])))
    if 'skins' in sys.argv:
        import urllib.request, time, base64
        D = '/home/user/unstable/library/skins_extra/'; os.makedirs(D, exist_ok=True); g = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (compatible; research script)'}), timeout=12).read(); names = {p['id']: p['name'] for p in N}
        for k in [k for k, (a, b) in have.items() if not a and not b]:
            n = names[k].replace(' ', '_')
            if os.path.exists(D + k + '.png') or not re.fullmatch(r'\w{2,16}', n): print(k, 'skip', n); continue
            try:
                u = json.loads(g('https://api.mojang.com/users/profiles/minecraft/' + n)); time.sleep(.5); pr = json.loads(g('https://sessionserver.mojang.com/session/minecraft/profile/' + u['id'])); t = json.loads(base64.b64decode(pr['properties'][0]['value']))['textures'].get('SKIN')
                if not t: print(k, 'default skin'); continue
                open(D + k + '.png', 'wb').write(g(t['url'].replace('http:', 'https:'))); open(D + k + '.json', 'w').write(json.dumps(dict(slim=t.get('metadata', {}).get('model') == 'slim', name=u['name']))); print(k, 'ok')
            except Exception as e: print(k, str(e)[:70])
            time.sleep(.5)
    if 'write' in sys.argv:
        import base64, io
        from PIL import Image
        BUILT = json.load(open('/tmp/lib/askins.json')); X = {}; D = '/home/user/unstable/library/skins_extra/'; AL = dict(mafia='invisible_mafia', zamempire='princezam_empire', nether='nether_kingdom', eggempire='eggchans_civilization', caves='kingdom_of_the_caves', treasurehunters='treasure_hunters', icemountain='ice_mountain_civilization', wemmbu_civilization='wemmbucolony')
        def embed(k, f):
            im = Image.open(f).convert('RGBA'); b = io.BytesIO(); im.save(b, 'PNG', optimize=True); s = im.width // 64; X[k] = ['data:image/png;base64,' + base64.b64encode(b.getvalue()).decode(), im.height == im.width and max(im.getpixel((54 * s, y * s))[3] for y in range(20, 32)) < 20]
        for p in N:
            c, f = have[p['id']]; q = sorted([(EP.get(m.group(1), '') if (m := re.search(r'_(ep\d+)$', s)) else '0', s) for s in c]); b = [x for x in q if x[1] in BUILT] or q
            if b:
                b = b[-4:]; p['skin'] = b[-1][1]; p['skins'] = [dict(file=s, **({'when': d, 'episode': s.split('_')[-1]} if d and d != '0' else {})) for d, s in b]
                for _, s in b:
                    if s not in BUILT: embed(s, f'/home/user/unstable/assets/skins/{s}.png')
            elif os.path.exists(D + p['id'] + '.png'): p['skin'] = 'x_' + p['id']; p['skins'] = [dict(file=p['skin'], when='2026-12-25')]; embed(p['skin'], D + p['id'] + '.png')
            elif f: p['skin'] = 'x_' + p['id']; p['skins'] = [dict(file=p['skin'])]; embed(p['skin'], f'/home/user/unstable/flame/ref/skins/{sorted(f)[-1]}.png')
        P = O['people'] + N; by = {}
        for p in P: by[key(p['name'])] = p['id']
        imp = lambda p: (len(p.get('history') or []) * 2 + len(p.get('episodes') or [])); P = sorted(P, key=lambda p: -imp(p))
        for p in P:
            for k in ('allies', 'rivals'):
                for a in p.get(k) or []:
                    if not a.get('id') and not a.get('volume') and key(a.get('name', '')) in by: a['id'] = by[key(a['name'])]
            for s in p.get('sides') or []: s['faction'] = AL.get(s.get('faction'), s.get('faction'))
        for l in L: l['people'] = [i for i in l.get('people') or [] if i in {p['id'] for p in P}]
        L = sorted(L, key=lambda l: -len(l['history']))
        json.dump(dict(people=P, places=L), open(W + 'people.json', 'w'), ensure_ascii=False, separators=(',', ':')); open(W + 'skins_extra.js', 'w').write('// skins of characters who are only in the books\nexport const XSK = ' + json.dumps(X, separators=(',', ':')) + ';\n')
        print('people', len(P), Counter(p['group'] for p in P), 'places', len(L), 'extra skins', len(X), 'without skin', sum(1 for p in P if not p.get('skin')), 'KB', os.path.getsize(W + 'people.json') // 1024, os.path.getsize(W + 'skins_extra.js') // 1024)
