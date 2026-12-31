# compares two runs of stbal.js: python3 stcmp.py OLD NEW   (prefixes: files PREFIX0.json, PREFIX1.json, ...)
import json, glob, sys, random
def load(p): return {r['id']: r for f in glob.glob(p + '[0-9].json') for r in json.load(open(f)) if 'near' in r}
A, B = load(sys.argv[1]), load(sys.argv[2]); K = [k for k in A if k in B and max(A[k]['near'], B[k]['near']) > 120]
def agg(R, K):
    n = sum(R[k]['near'] for k in K) / 60; t = {}
    for k in K:
        for q, (a, b) in R[k]['tier'].items(): z = t.setdefault(q, [0, 0]); z[0] += a / 60; z[1] += b
    return dict(sec=n, lost=sum(R[k]['lost'] for k in K) / n, dealt=sum(R[k]['dealt'] for k in K) / n, kills=sum(R[k]['kills'] for k in K) / n * 60, pops=sum(R[k]['pops'] for k in K) / n * 60, dead=sum(R[k]['end'] == 'DEAD' for k in K), done=sum(R[k]['end'] == 'done' for k in K), tier={q: v[1] / v[0] for q, v in sorted(t.items())})
a, b = agg(A, K), agg(B, K); random.seed(3)
def ci(f):
    X = []
    for _ in range(60):
        S = [random.choice(K) for _ in K]; X.append(f(agg(B, S)) / max(1e-9, f(agg(A, S))))
    X.sort(); return X[4], X[-5]
print(len(K), 'parts with fights,', round(a['sec']), 's /', round(b['sec']), 's of fighting')
for k in ('lost', 'dealt', 'kills', 'pops'): lo, hi = ci(lambda r: r[k]); print(f'{k:6} {a[k]:6.2f} -> {b[k]:6.2f}   x{b[k] / a[k]:.2f}  ({lo:.2f} to {hi:.2f})')
print('deaths', a['dead'], '->', b['dead'], '  finished', a['done'], '->', b['done']); print('hearts a second by tier of the enemy: ' + ', '.join(f"{q}: {a['tier'].get(q, 0):.3f} -> {b['tier'].get(q, 0):.3f} x{b['tier'].get(q, 0) / max(1e-9, a['tier'].get(q, 0)):.2f}" for q in sorted(set(a['tier']) | set(b['tier']))))
