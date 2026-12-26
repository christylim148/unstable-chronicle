import json, os, time, urllib.request
raw = json.load(open('/tmp/pagesdata/raw.json')); P = '/tmp/pagesdata/brand.json'; b = json.load(open(P)) if os.path.exists(P) else {}
need = [v for v, q in raw.items() if v not in b and not (q['sb'][0] == 200 and any(s.get('videoDuration') for s in q['sb'][1]))]
t0 = time.time()
for v in need:
    if time.time() - t0 > 46: break
    try: b[v] = json.loads(urllib.request.urlopen(urllib.request.Request('https://sponsor.ajay.app/api/branding?videoID=' + v, headers={'User-Agent': 'Mozilla/5.0 (compatible; research script)'}), timeout=20).read()).get('videoDuration')
    except urllib.error.HTTPError as e:
        b[v] = json.loads(e.read() or b'{}').get('videoDuration') if e.code == 404 else None
        if e.code in (429, 403): print('refused', e.code); del b[v]; break
    time.sleep(1.1)
json.dump(b, open(P, 'w')); print(len(need), b)
