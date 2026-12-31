# ratings of the twins from fights between them: twfit.py FILE... . Every fight: [kit, sA, styleA, sB, styleB, seed, swap, result, seconds, time was up, lives lost A, lives lost B]
# rating = curve(s) (straight lines between s = 0..11) + offset(style). Then: what does the result of a fight say about the distance? score g = half for who won, half for how clearly
import sys, json, numpy as np
from scipy.optimize import minimize
R = {}; OUT = {}; RAW = {}
for f in sys.argv[1:]:
    for l in open(f):
        try: q = json.loads(l)
        except Exception: continue
        R.setdefault(q[0], []).append(q)
Q = np.log(10) / 400
for kit, L in R.items():
    st = sorted({q[2] for q in L} | {q[4] for q in L}); N = 17; n = len(L)
    def row(s, y):
        s = s + 5; v = np.zeros(N + len(st)); i = min(N - 2, int(s)); v[i] = 1 - (s - i); v[i + 1] = s - i; v[N + st.index(y)] = 1; return v
    X = np.array([row(q[1], q[2]) - row(q[3], q[4]) for q in L]); w = np.array([q[7] for q in L], float)
    rng = np.random.default_rng(1); hold = rng.random(n) < .2
    def fit(m):
        def f(p):
            d = X[m] @ p * 100; e = 1 / (1 + np.exp(-Q * d)); c = np.diff(p[:N]); cc = np.diff(c)
            g = X[m].T @ (e - w[m]) * Q * 100
            loss = -(w[m] * np.log(e + 1e-9) + (1 - w[m]) * np.log(1 - e + 1e-9)).sum() + 1.2 * (cc ** 2).sum() + .25 * (p[N:] ** 2).sum() + 1e-4 * (p ** 2).sum()
            gp = np.zeros_like(p); D2 = np.diff(np.eye(N), n=2, axis=0); gp[:N] += 2.4 * D2.T @ cc; gp += 2e-4 * p; gp[N:] += .5 * p[N:]
            return loss, g + gp
        return minimize(f, np.zeros(X.shape[1]), jac=True, method='L-BFGS-B').x
    p = fit(~hold); e = 1 / (1 + np.exp(-Q * (X[hold] @ p * 100))); acc = -(w[hold] * np.log(e + 1e-9) + (1 - w[hold]) * np.log(1 - e + 1e-9)).mean(); p = fit(np.ones(n, bool)); d = X @ p * 100; C = p[:N] * 100; C -= C[5]
    lost = np.array([[q[10], q[11]] for q in L], float); dif = np.clip((lost[:, 1] - lost[:, 0]) / np.maximum(1.7, lost.sum(1) / 2), -1, 1); g = .3 * np.sign(w - .5) + .7 * dif
    dd = np.concatenate([d, -d]); gg = np.concatenate([g, -g]); best = None
    for b in range(80, 900, 20):
        t = np.tanh(dd / b); a = min(1, (t * gg).sum() / (t * t).sum()); r = ((gg - a * t) ** 2).mean()
        if best is None or r < best[0]: best = (r, a, b)
    r, a, b = best; res = gg - a * np.tanh(dd / b); sd0 = np.sqrt((res[np.abs(dd) < 120] ** 2).mean()); far = np.sqrt((res[np.abs(dd) > 350] ** 2).mean()) if (np.abs(dd) > 350).sum() > 50 else sd0 * .7
    k = 740 / C[14]; T = [q[8] for q in L]
    OUT[kit] = dict(c=[int(round(760 + k * v)) for v in np.maximum.accumulate(C + (np.arange(N) - 5) * .5)], style={y: int(round(k * v * 100)) for y, v in zip(st, p[N:])}, scale=round(k, 3), wide=int(round(b * k)), amp=round(float(a), 2), sd=round(float(sd0), 2), far=round(float(far), 2), med=int(np.median(T)), p90=int(np.percentile(T, 90)))
    M = C.copy()
    for i in range(1, N): M[i] = max(M[i], M[i - 1] + 40)   # every level is worth something, even where the fights hardly tell them apart
    M -= M[5]; RAW[kit] = dict(e=[int(round(v)) for v in M], style={y: int(round(v * 100)) for y, v in zip(st, p[N:])}, wide=int(round(b)), amp=round(float(a), 2), sd=round(float(sd0), 2), far=round(float(far), 2), med=int(np.median([q[8] for q in L])))
    print(kit, 'fights', n, 'held-out loss %.3f' % acc, 'curve', [int(v) for v in C], 'styles', {k: int(v * 100) for k, v in zip(st, p[N:])}, '| score = %.2f*tanh(d/%d) sd %.2f near, %.2f far' % (a, b, sd0, far), '| one fight: +-%d (only won/lost: +-%d)' % (sd0 / (a / b), 1 / (Q * .5)), '| seconds', int(np.median([q[8] for q in L])), int(np.percentile([q[8] for q in L], 90)), 'time up %d%%' % (100 * np.mean([q[9] for q in L])), 'worst step %d' % int(np.diff(C).min()))

json.dump(RAW, open('/tmp/m/raw.json', 'w'))
if OUT: json.dump(OUT, open('/tmp/q/twinelo.json', 'w')); print('\n'.join(k + ' ' + json.dumps(v) for k, v in OUT.items()))
