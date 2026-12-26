# Collects public video facts for videos.json. One request per second and host, results kept in /tmp/pagesdata/raw.json.
import json, os, sys, time, urllib.request, urllib.error
from concurrent.futures import ThreadPoolExecutor
UA = {'User-Agent': 'Mozilla/5.0 (compatible; research script)'}
RAW = '/tmp/pagesdata/raw.json'
raw = json.load(open(RAW)) if os.path.exists(RAW) else {}
def get(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=20) as r: return [r.status, json.loads(r.read())]
    except urllib.error.HTTPError as e: return [e.code, None]
    except Exception as e: return [0, str(e)[:80]]
W = json.load(open('/tmp/lib/wemmbu.json')); F = json.load(open('/tmp/lib/flame.json'))
ids = ['s4Qm81fKfyk', 'YPExvQkv_iI', '9-LyPLUoX-o', '5hG_nAYEC2g'] + [w[3] for w in W] + [f[3] for f in F]
t0 = time.time()
for v in ids:
    q = raw.setdefault(v, {})
    todo = [k for k in ('oembed', 'ryd', 'sb') if k not in q or q[k][0] == 0]
    if not todo: continue
    if time.time() - t0 > 48: break
    U = {'oembed': 'https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=' + v, 'ryd': 'https://returnyoutubedislikeapi.com/votes?videoId=' + v, 'sb': 'https://sponsor.ajay.app/api/skipSegments?videoID=' + v + '&categories=["sponsor","selfpromo","interaction","intro","outro","preview","music_offtopic","filler","poi_highlight"]&actionTypes=["skip","mute","poi","full"]'}
    t = time.time()
    with ThreadPoolExecutor(3) as ex:
        for k, r in zip(todo, ex.map(lambda k: get(U[k].replace('[', '%5B').replace(']', '%5D').replace('"', '%22')), todo)): q[k] = r
    if any(q[k][0] in (429, 403) for k in todo): print('refused', v, {k: q[k][0] for k in todo}); break
    time.sleep(max(0, 1.1 - (time.time() - t)))
json.dump(raw, open(RAW, 'w'))
print(len(ids), 'videos;', sum(all(k in raw.get(v, {}) for k in ('oembed', 'ryd', 'sb')) for v in ids), 'done;', 'codes', {k: sorted({str(raw[v][k][0]) for v in raw if k in raw[v]}) for k in ('oembed', 'ryd', 'sb')})
