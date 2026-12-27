"""Photo of a real build -> layout of Minecraft blocks.
python3 -I tools/facade.py look|make <refs dir> <specs.json> <out dir> [names...]
look: groups the colours of the build in the photo and prints them. make: writes the layout, with a block for every group.
spec: img, box [x0,y0,x1,y1] (0..1), cols, skyp [[x,y],..] points of the sky in the box, tol, cut / keep polygons (0..1 in the box), mirror: axis, from_right, k: groups,
      map [[r,g,b,"block"],..], tall: stretch
      or pal ["block",..] instead of map: every cell gets the block of this list whose texture is nearest in colour (MCTEX = folder of the block textures);
      gain [a, b]: light of the photo * a + b first (night pictures), sat: colour * sat, drop: colours [[r,g,b,tol],..] that are not part of the build"""
import sys, json, os
import numpy as np
from PIL import Image, ImageDraw
from collections import deque
G_ = (.57, .74, .35); TINT = {'grass_block_top': G_, 'oak_leaves': (.47, .67, .18), 'dark_oak_leaves': (.47, .67, .18), 'jungle_leaves': (.47, .67, .18), 'spruce_leaves': (.38, .6, .38), 'birch_leaves': (.5, .65, .33), 'water_still': (.25, .46, .9)}
def lab(a):
    a = np.asarray(a, float) / 255; a = np.where(a > 0.04045, ((a + 0.055) / 1.055) ** 2.4, a / 12.92)
    m = np.array([[.4124, .3576, .1805], [.2126, .7152, .0722], [.0193, .1192, .9505]]); x = a @ m.T / np.array([.9505, 1, 1.089]); f = np.where(x > .008856, np.cbrt(np.maximum(x, 1e-9)), 7.787 * x + 16 / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], -1)
def grid(s, refs):
    im = Image.open(os.path.join(refs, s['img'])).convert('RGB'); x0, y0, x1, y1 = s.get('box', [0, 0, 1, 1]); im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height)))
    C = s['cols']; R = round(C * im.height / im.width * s.get('tall', 1)); q = 4; a = np.asarray(im.resize((C * q, R * q), Image.BOX), float).reshape(R, q, C, q, 3).transpose(0, 2, 1, 3, 4).reshape(R, C, q * q, 3); A = np.median(a, 2); M = np.ones((R, C), bool); K = lab(A)
    if s.get('skyp'):
        P = [(min(R - 1, int(v * R)), min(C - 1, int(u * C))) for u, v in s['skyp']]; ref = [K[p] for p in P]; t = s.get('tol', 13); ok = np.min([np.linalg.norm((K - z) * [.8, 1, 1], axis=-1) for z in ref], 0) < t; seen = np.zeros((R, C), bool); dq = deque(P + [(0, c) for c in range(C) if ok[0, c]])
        for p in dq: seen[p] = True
        while dq:
            r, c = dq.popleft()
            for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                y, x = r + dr, c + dc
                if 0 <= y < R and 0 <= x < C and not seen[y, x] and ok[y, x]: seen[y, x] = True; dq.append((y, x))
        M &= ~seen
        if s.get('holes'): M &= ~(np.min([np.linalg.norm((K - z) * [.8, 1, 1], axis=-1) for z in ref], 0) < s['holes'])
    def poly(p): m = Image.new('L', (C, R), 0); ImageDraw.Draw(m).polygon([(u * C, v * R) for u, v in p], fill=1); return np.asarray(m, bool)
    for p in s.get('cut', []): M &= ~poly(p)
    if s.get('keep'): M &= np.any([poly(p) for p in s['keep']], 0)
    if s.get('mirror') is not None:
        ax = s['mirror'] * C; A2 = A.copy(); M2 = M.copy()
        for c in range(C):
            k = int(round(2 * ax - 1 - c))
            if 0 <= k < C and (c < ax) != bool(s.get('from_right')): A2[:, k] = A[:, c]; M2[:, k] = M[:, c]
        A, M = A2, M2
    for _ in range(2):
        n = sum(np.roll(M, d, ax).astype(int) for d, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1))); M &= n >= s.get('dust', 1)
    return A, M
def main():
    mode, refs, spec, out = sys.argv[1:5]; S = json.load(open(spec)); only = sys.argv[5:]
    for name, s in S.items():
        if only and name not in only: continue
        A, M = grid(s, refs); K = lab(A); X = K[M]; R, C = M.shape
        if mode == 'look':
            rng = np.random.default_rng(3); k = s.get('k', 12); c = X[rng.choice(len(X), k, False)]
            for _ in range(25): d = ((X[:, None] - c[None]) ** 2).sum(-1).argmin(1); c = np.stack([X[d == i].mean(0) if (d == i).any() else c[i] for i in range(k)])
            rgb = A[M]; L = sorted([(int((d == i).sum()), [int(v) for v in rgb[d == i].mean(0)]) for i in range(k) if (d == i).any()], reverse=True); print(f'{name} {C}x{R} {len(X)}:', ' '.join(f"{round(100 * n / len(X))}%({v[0]},{v[1]},{v[2]})" for n, v in L)); continue
        if 'pal' in s:
            a, b = s.get('gain', [1, 0]); K = K.copy(); K[..., 0] = np.clip(K[..., 0] * a + b, 0, 100); K[..., 1:] *= s.get('sat', 1); s['map'] = []
            for x in s.get('drop', []): M &= np.linalg.norm(lab(A) - lab(np.array(x[:3], float)), axis=-1) > x[3]
            for n in s['pal']: t = np.asarray(Image.open(os.path.join(os.environ['MCTEX'], n + '.png')).convert('RGBA').crop((0, 0, 16, 16)), float).reshape(-1, 4); t = t[t[:, 3] > 99] if (t[:, 3] > 99).any() else t; v = t[:, :3].mean(0) * TINT.get(n, (1, 1, 1)); s['map'].append([*v, n])
        P = list(dict.fromkeys(m[3] for m in s['map'])); Z = lab(np.array([m[:3] for m in s['map']], float)); I = np.array([P.index(m[3]) for m in s['map']]); D = np.linalg.norm((K[:, :, None] - Z[None, None]) * [s.get('dark', 1), 1.1, 1.1], axis=-1); G = I[D.argmin(-1)]
        if 'X' in P: M &= G != P.index('X')
        for _ in range(2): n = sum(np.roll(M, d, ax).astype(int) for d, ax in ((1, 0), (-1, 0), (1, 1), (-1, 1))); M &= n >= s.get('dust', 1)
        for _ in range(s.get('clean', 1)):
            J = G.copy()
            for r in range(R):
                for c in range(C):
                    if not M[r, c]: continue
                    N = [G[y, x] for y, x in ((r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)) if 0 <= y < R and 0 <= x < C and M[y, x]]
                    if N and G[r, c] not in N:
                        k = max(set(N), key=N.count)
                        if N.count(k) >= 3: J[r, c] = k
            G = J
        ab = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'; rows = [''.join(ab[G[r, c]] if M[r, c] else '.' for c in range(C)) for r in range(R)]
        while rows and not rows[0].strip('.'): rows.pop(0)
        while rows and not rows[-1].strip('.'): rows.pop()
        json.dump({'w': C, 'h': len(rows), 'pal': P, 'rows': rows}, open(f'{out}/{name}.json', 'w')); print(name, C, len(rows), int(M.sum()))
main()
