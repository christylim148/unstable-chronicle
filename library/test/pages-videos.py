# Puts videos.json together from what pages-fetch.py, pages-brand.py and pages-wiki.py collected. python3 -I pages-videos.py
import json, re, datetime, statistics, collections
D = '/tmp/pagesdata/'; J = lambda f: json.load(open(f))
raw, brand, wiki, game, cast = J(D + 'raw.json'), J(D + 'brand.json'), J(D + 'wiki.json'), J(D + 'game.json'), J(D + 'cast.json')
WL = {r[1]: r[3] for r in J('/tmp/lib/wemmbu.json')}; FL = J('/tmp/lib/flame.json')
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
M = {m: i + 1 for i, m in enumerate('jan feb mar apr may jun jul aug sep oct nov dec'.split())}
def iso(s):
    m = re.match(r'(\d+) (\w+) (\d{4})', s) or None
    if m: return '%s-%02d-%02d' % (m[3], M[m[2][:3].lower()], int(m[1]))
    m = re.match(r'(\w+) (\d+), (\d{4})', s); return '%s-%02d-%02d' % (m[3], M[m[1][:3].lower()], int(m[2]))
def wpage(*titles):
    for t in titles:
        x = wiki.get(t) or wiki.get(wiki.get('>' + t, '')); 
        if x: return x
def info(t):
    a = re.search(r'\|\s*arcs?\s*=\s*([^\n]*)', t or ''); a = re.findall(r'(?:^|[\[|*]) ?((?:The )?[A-Z]\w+(?: \w+)? Arc)', a[1]) if a else []
    a = [re.sub(r'^The ', '', re.sub(r' \((Wemmbu|FlameFrags)\)', '', x)) for x in a]
    a = {'Kings Arc': 'Kings Arc', 'Fake Identity Arc': 'Fake Identity Arc'}.get(a[-1], a[-1]) if a else None
    m = re.search(r'\|\s*characters\s*=\s*([\s\S]*?)(\n\||\|\s*previous|\}\})', t or ''); P = []
    if m:
        for x in re.split(r'\s*\*', m[1]):
            x = re.sub(r'\[\[(?:[^|\]]*\|)?([^\]]*)\]\]', r'\1', x); x = re.sub(r'[†‪‬‎]|\(as .*?\)', '', x).strip()
            if x and len(x) < 24 and x not in P: P.append(x)
    return a, P
CANON = {}
for c in cast.values(): CANON.setdefault(norm(c['name']), c['name'])
CANON.update({'jadenman': 'Jaden_MAN', 'eggchan': 'eggchan', 'loppezz': 'loppezz', 'kenadian': '_Kenadian_', 'boomie': 'boomie_', 'thecodmaster14': 'The_CodMaster14', 'yungyx': 'yungyx', 'nezoshoki': 'nezoshoki', 'saparata': 'Saparata', 'dione4k': 'Dione4K'})
can = lambda x: CANON.get(norm(x), x)
def seconds(v):
    q = raw[v]['sb']; L = [s['videoDuration'] for s in q[1] if s.get('videoDuration')] if q[0] == 200 else []
    if L: return round(statistics.median(L)), 'SponsorBlock'
    if brand.get(v): return round(brand[v]), 'SponsorBlock'
    return None, None
def marks(i):
    m = re.findall(r'\[(\d+(?::\d\d)+)\]', open('/home/user/unstable/flame/t/%02d.txt' % i).read()); t = 0
    for x in m[-1].split(':'): t = t * 60 + int(x)
    return t
GENERIC = re.compile(r'^(a|an|the|another|some) |^(\?+|_+|Pirate|Bandit|Islander|LAWman|Duck|Danny|Chunk|Gold trim|Iron trim|Diamond trim|Copper trim|Untrimmed player|Invisible player|Theondale guard|Agent 22|The Wraith|The leader)$|\bnumber\b', re.I)
def speakers(ep):
    try: P = J(D + 'probe/' + ep + '.json')
    except Exception: return []
    W = collections.Counter()
    for r in P.values():
        for k, n in r['who'].items(): W[cast.get(k, {'name': k})['name']] += n
    L = [(n, x) for n, x in W.most_common() if n and n != 'Wemmbu' and not GENERIC.search(n)]
    keep = [n for n, x in L if x >= 3] or [n for n, x in L][:3]
    return [can(n) for n in keep[:8]]
OLD = {'ep23': (14399, False), 'ep3': (52 * 60, True), 'ep30': (67 * 60, True)}   # noted in RESEARCH.md
AS = '2026-12-25'; out = {'asOf': AS, 'about': 'Titles: YouTube oEmbed. Views and likes: Return YouTube Dislike API, as answered on the date in asOf (the service refreshes its counts from time to time, so they can be a little older). Length: SponsorBlock, or the last time mark of the transcript (approx). arc, wiki people: Unstable Universe wiki (CC BY-SA). people: who speaks in the game\'s chapters, most lines first.', 'wemmbu': [], 'flamefrags': []}
IDS = {'ep3': 's4Qm81fKfyk', 'ep23': 'YPExvQkv_iI', 'ep30': '9-LyPLUoX-o', 'ep154': '5hG_nAYEC2g'}
W2 = {norm(k): v for k, v in WL.items()}
def rec(i, v, title, date, n, sec, src, approx, arc, ppl):
    o, r = raw[v]['oembed'][1], raw[v]['ryd'][1]; now = o['title'].replace("'", '\u2019')
    e = {'id': i, 'n': n, 'yt': v, 'title': title.replace("'", '\u2019'), 'date': date, 'seconds': sec, 'approx': approx or None, 'views': r.get('viewCount'), 'likes': r.get('likes'), 'asOf': AS, 'arc': arc, 'people': [p for p in ppl if p != ('FlameFrags' if i[:2] == 'ff' else 'Wemmbu')]}
    if norm(now) != norm(title): e['now'] = now
    return {k: x for k, x in e.items() if x is not None or k in ('seconds', 'views', 'likes', 'arc')}
for n, e in enumerate(game['eps'], 1):
    t = e['title']; v = IDS.get(e['id']) or W2.get(norm(t)) or next((x for k, x in W2.items() if k.startswith(norm(t)[:26]) or norm(t) in k), None)
    assert v and raw[v]['oembed'][1]['author_name'] == 'Wemmbu', (e['id'], t, v)
    s, src = seconds(v); ap = False
    if not s and e['id'] in OLD: s, ap = OLD[e['id']]
    a, w = info(wpage(raw[v]['oembed'][1]['title'], t.replace('\u2019', "'"))); sp = speakers(e['id'])
    out['wemmbu'].append(rec(e['id'], v, t, iso(e['date']), n, s, src, ap, a, sp or [can(x) for x in w][:8]))
for r in FL:
    i, t, d, v = int(r[0]), r[1], r[2], r[3]; assert raw[v]['oembed'][1]['author_name'] == 'FlameFrags'
    s, src = seconds(v); ap = False
    if not s: s, ap = marks(i), True
    a, w = info(wpage(raw[v]['oembed'][1]['title'], t)); out['flamefrags'].append(rec('ff%d' % i, v, t, iso(d), i, s, src, ap, a, [can(x) for x in w if norm(x) != 'flamefrags'][:8]))
used = set(x['yt'] for x in out['wemmbu']); assert len(used) == 50
json.dump(out, open('/home/user/unstable/library/web/videos.json', 'w'), ensure_ascii=False, indent=0, separators=(',', ':'))
for x in out['wemmbu'] + out['flamefrags']: print(x['id'], x['yt'], x['date'], x['seconds'], '~' if x.get('approx') else '', x['arc'], '|', x.get('now', ''), '|', ', '.join(x['people']))
