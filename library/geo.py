"""Geometry helpers for the library. Everything is collected in Mesh objects: positions, normals, uv (texture, metres), tint, triangles, and charts for the light map."""
import numpy as np, math, random
R = random.Random(7); RN = np.random.default_rng(7)
class Mesh:
    all = []
    def __init__(s, name, mat, lm, dens=1.0): s.name, s.mat, s.lm, s.dens = name, mat, lm, dens; s.P = []; s.N = []; s.U = []; s.T = []; s.F = []; s.L = []; s.n = 0; s.charts = []; s.X = []; Mesh.all.append(s)
    def add(s, P, N, U, F, tint=(1, 1, 1), chart=None, extra=None, key=None, link=None):
        """chart: (2d coords in metres per vertex) -> one light map chart; extra: 1 float per vertex (book id and so on)"""
        P = np.asarray(P, np.float32); k = len(P); s.P.append(P); s.N.append(np.asarray(N, np.float32)); s.U.append(np.asarray(U, np.float32)); t = np.asarray(tint, np.float32); s.T.append(np.broadcast_to(t, (k, 3)).copy() if t.ndim == 1 else t)
        s.F.append(np.asarray(F, np.int64) + s.n); s.X.append(np.full(k, -1, np.float32) if extra is None else np.broadcast_to(np.asarray(extra, np.float32), (k,)).copy())
        c = np.asarray(chart if chart is not None else U, np.float32); s.charts.append((len(s.P) - 1, c, key, link)); s.n += k; return len(s.charts) - 1
    def arrays(s): return [np.concatenate(x) for x in (s.P, s.N, s.U, s.T, s.F, s.X)]
def rot(ax, a):
    c, s = math.cos(a), math.sin(a); return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax])
def nrm(v): return v / np.maximum(1e-9, np.linalg.norm(v, axis=-1, keepdims=True))
AX = {'x': 0, 'y': 1, 'z': 2}
def box(m, lo, hi, grain='x', bev=0.0025, tint=None, scale=1.0, M=None, o=(0, 0, 0), faces='xXyYzZ', var=0.10, grid=0, wob=0.0, extra=None, key=None):
    """a board with slightly rounded edges. Every board gets its own piece of the veneer. faces: which sides exist"""
    lo, hi = np.array(lo, float), np.array(hi, float); g = AX[grain]; off = np.array([R.random() * 7, R.random() * 7]); flip = R.choice((1, -1)); t = np.array(tint if tint is not None else (1, 1, 1), float) * (1 + (R.random() - .5) * var * 2) * np.array([1 + (R.random() - .5) * .03, 1, 1 + (R.random() - .5) * .04]); b = min(bev, *(0.45 * (hi - lo)))
    for a in range(3):
        for sgn in (0, 1):
            if 'xXyYzZ'[a * 2 + sgn] not in faces: continue
            u, v = [i for i in range(3) if i != a]
            if v != g and u == g: u, v = v, u            # v runs with the grain
            nu, nv = (max(1, int((hi[u] - lo[u]) / grid)) if grid else 1), (max(1, int((hi[v] - lo[v]) / grid)) if grid else 1)
            us = np.concatenate([[lo[u]], np.linspace(lo[u] + b, hi[u] - b, nu + 1), [hi[u]]]); vs = np.concatenate([[lo[v]], np.linspace(lo[v] + b, hi[v] - b, nv + 1), [hi[v]]]); a1 = hi[a] if sgn else lo[a]; d = (1 if sgn else -1)
            P = []; N = []; q = 0.29 * b
            for i, uu in enumerate(us):
                for j, vv in enumerate(vs):
                    eu = -1 if i == 0 else 1 if i == len(us) - 1 else 0; ev = -1 if j == 0 else 1 if j == len(vs) - 1 else 0; p = np.zeros(3); p[u] = uu - eu * q; p[v] = vv - ev * q; p[a] = a1 - d * (q if (eu or ev) else 0)
                    n = np.zeros(3); n[a] = d; n[u] = eu * 1.0; n[v] = ev * 1.0; P.append(p); N.append(n)
            P = np.array(P); N = nrm(np.array(N)); w = len(vs); F = []
            fl = np.linalg.det(np.array([np.eye(3)[u], np.eye(3)[v], np.eye(3)[a] * d])) > 0
            for i in range(len(us) - 1):
                for j in range(len(vs) - 1): p0, p1, p2, p3 = i * w + j, (i + 1) * w + j, (i + 1) * w + j + 1, i * w + j + 1; F += [[p0, p1, p2], [p0, p2, p3]] if fl else [[p0, p2, p1], [p0, p3, p2]]
            C = np.stack([P[:, u] - lo[u], P[:, v] - lo[v]], 1); UV = C * scale * np.array([flip, 1]) + off + (np.array([.37, .21]) * a)
            if wob: P = P + wob * RN.normal(size=P.shape)
            if M is not None: P = P @ M.T; N = N @ M.T
            m.add(P + np.array(o), N, UV, F, t, C if key is None else C + np.array([lo[u], lo[v]]), extra, key=None if key is None else (key, a, sgn, u))
def lathe(m, prof, c, seg=48, tint=(1, 1, 1), scale=1.0, M=None, smooth=True, cap=False, a0=0, a1=2 * math.pi):
    """turns a profile [(r, z)...] around the z axis"""
    pr = np.array(prof, float); d = np.gradient(pr, axis=0); n2 = nrm(np.stack([d[:, 1], -d[:, 0]], 1)); L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pr, axis=0), axis=1))]); th = np.linspace(a0, a1, seg + 1); P = []; N = []; U = []; rm = max(pr[:, 0].max(), 1e-3)
    for i, t in enumerate(th):
        for j in range(len(pr)): P.append([pr[j, 0] * math.cos(t), pr[j, 0] * math.sin(t), pr[j, 1]]); N.append([n2[j, 0] * math.cos(t), n2[j, 0] * math.sin(t), n2[j, 1]]); U.append([t / (2 * math.pi) * 2 * math.pi * rm, L[j]])
    P = np.array(P); N = np.array(N); w = len(pr); F = []
    for i in range(seg):
        for j in range(w - 1): a, b, c2, d2 = i * w + j, (i + 1) * w + j, (i + 1) * w + j + 1, i * w + j + 1; F += [[a, b, c2], [a, c2, d2]]
    if M is not None: P = P @ M.T; N = N @ M.T
    m.add(P + np.array(c, float), N, np.array(U) * scale, F, tint, np.array(U))
def tube(m, pts, r, seg=12, tint=(1, 1, 1), scale=1.0):
    """a round bar along points"""
    p = np.array(pts, float); r = np.broadcast_to(np.asarray(r, float), (len(p),)); T = nrm(np.gradient(p, axis=0)); up = np.array([0, 0, 1.0]) if abs(T[0, 2]) < .9 else np.array([1.0, 0, 0]); P = []; N = []; U = []; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]); a = nrm(np.cross(up, T[0]))
    for i in range(len(p)):
        a = nrm(a - T[i] * (a @ T[i])); b = np.cross(T[i], a)
        for k in range(seg + 1): t = k / seg * 2 * math.pi; n = a * math.cos(t) + b * math.sin(t); P.append(p[i] + n * r[i]); N.append(n); U.append([k / seg * 2 * math.pi * r.max(), L[i]])
    w = seg + 1; F = []
    for i in range(len(p) - 1):
        for k in range(seg): q = i * w + k; F += [[q, q + 1, q + w + 1], [q, q + w + 1, q + w]]
    m.add(P, N, np.array(U) * scale, F, tint, np.array(U))
def grid_normals(P, F):
    N = np.zeros_like(P); a, b, c = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; n = np.cross(b - a, c - a)
    for i in range(3): np.add.at(N, F[:, i], n)
    return nrm(N)
def noise2(x, y, s=0):
    """smooth value noise"""
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = x - xi, y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy)
    h = lambda i, j: (np.sin((i * 127.1 + j * 311.7 + s * 74.7)) * 43758.5453) % 1
    return (h(xi, yi) * (1 - fx) + h(xi + 1, yi) * fx) * (1 - fy) + (h(xi, yi + 1) * (1 - fx) + h(xi + 1, yi + 1) * fx) * fy
def cushion(m, c, size, puff=.35, tint=(1, 1, 1), M=None, res=22, wr=.004, seed=0, scale=1.0, edge=3.2, sag=0.0):
    """a soft pillow or seat pad: top and bottom shells that meet in a seam"""
    sx, sy, sz = size; u = np.linspace(-1, 1, res); X, Y = np.meshgrid(u, u, indexing='ij'); e = (1 - np.abs(X) ** edge) * (1 - np.abs(Y) ** edge); h = np.power(np.clip(e, 0, 1), puff)
    sh = 1 - .045 * (1 - np.abs(np.stack([Y, X])) ** 2); x, y = X * sh[0] * sx / 2, Y * sh[1] * sy / 2; w = (noise2(X * 3.1 + 9, Y * 3.1 + seed, seed) - .5) * 2 + (noise2(X * 7 + 3, Y * 7 + seed, seed + 5) - .5)
    w *= wr * (0.4 + np.maximum(np.abs(X), np.abs(Y)) ** 2); F = []
    for i in range(res - 1):
        for j in range(res - 1): a, b, c2, d = i * res + j, (i + 1) * res + j, (i + 1) * res + j + 1, i * res + j + 1; F += [[a, b, c2], [a, c2, d]]
    F = np.array(F)
    for sgn in (1, -1):
        z = sgn * h * sz / 2 + w * h; z = z - sag * np.exp(-(X ** 2 + Y ** 2) * 2.2) * (sgn > 0); P = np.stack([x, y, z], -1).reshape(-1, 3); f = F if sgn > 0 else F[:, ::-1]; N = grid_normals(P, f); UV = np.stack([x, y], -1).reshape(-1, 2)
        if M is not None: P = P @ M.T; N = N @ M.T
        m.add(P + np.array(c, float), N, UV * scale, f, tint, UV - UV.min(0))
def surface(m, P, tint=(1, 1, 1), scale=1.0, double=False, uv=None):
    """a grid of points (a, b, 3) as cloth"""
    P = np.asarray(P, float); a, b = P.shape[:2]; F = []
    for i in range(a - 1):
        for j in range(b - 1): p, q, r, s = i * b + j, (i + 1) * b + j, (i + 1) * b + j + 1, i * b + j + 1; F += [[p, q, r], [p, r, s]]
    F = np.array(F); Q = P.reshape(-1, 3); du = np.linalg.norm(np.diff(P, axis=0), axis=-1).mean(1); dv = np.linalg.norm(np.diff(P, axis=1), axis=-1).mean(0); U = np.concatenate([[0], np.cumsum(du)]); V = np.concatenate([[0], np.cumsum(dv)]); UV = np.stack(np.meshgrid(U, V, indexing='ij'), -1).reshape(-1, 2)
    N = grid_normals(Q, F); m.add(Q, N, UV * scale, F, tint, UV)
    if double: m.add(Q - N * .002, -N, UV * scale, F[:, ::-1], tint, UV)
def rrect_top(m, c, sx, sy, th, r=.06, ch=.006, seg=8, tint=(1, 1, 1), grain='x', scale=1.0):
    """a table top with rounded corners and softened edges"""
    cor = []
    for (kx, ky, a) in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(seg + 1): t = math.radians(a + 90 * i / seg); cor.append((kx * (sx / 2 - r) + r * math.cos(t), ky * (sy / 2 - r) + r * math.sin(t), math.cos(t), math.sin(t)))
    cor = np.array(cor); n = len(cor); off = np.array([R.random() * 5, R.random() * 5]); prof = [(-ch, th / 2, .0), (-ch * .3, th / 2 - ch * .3, .7), (0, th / 2 - ch, 1.0), (0, -th / 2 + ch, 1.0), (-ch * .3, -th / 2 + ch * .3, .7), (-ch, -th / 2, .0)]
    g = (lambda x, y: (y, x)) if grain == 'x' else (lambda x, y: (x, y))
    for sgn, k in ((1, 0), (-1, 5)):
        # a fan with inner rings so that the light map and the wear have points to hold on to
        rings = np.linspace(1, 0, 6)[:-1]; P = [[(x + ex * prof[k][0]) * q, (y + ey * prof[k][0]) * q, prof[k][1]] for q in rings for x, y, ex, ey in cor] + [[0, 0, prof[k][1]]]; F = []
        for q in range(len(rings) - 1):
            for i in range(n): a, b = q * n + i, q * n + (i + 1) % n; F += [[a, b, b + n], [a, b + n, a + n]]
        z = len(P) - 1; L = (len(rings) - 1) * n; F += [[L + i, L + (i + 1) % n, z] for i in range(n)]; P = np.array(P); F = np.array(F); F = F if sgn > 0 else F[:, ::-1]; C = P[:, :2] + [sx / 2, sy / 2]
        m.add(P + np.array(c, float), np.broadcast_to([0, 0, sgn], P.shape), np.array([g(*p) for p in C]) * scale + off, F, tint, C)
    P = []; N = []; U = []; per = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(np.vstack([cor[:, :2], cor[:1, :2]]), axis=0), axis=1))]); w = len(prof)
    for i in range(n + 1):
        x, y, ex, ey = cor[i % n]
        for q, (o_, z, k) in enumerate(prof): P.append([x + ex * o_, y + ey * o_, z]); N.append([ex * k, ey * k, (1 - k) * (1 if q < 3 else -1)]); U.append([per[i], z + th / 2])
    F = []
    for i in range(n):
        for q in range(w - 1): a, b = i * w + q, (i + 1) * w + q; F += [[a, a + 1, b + 1], [a, b + 1, b]]
    m.add(np.array(P) + np.array(c, float), nrm(np.array(N)), np.array(U)[:, ::-1] * scale + off, F, tint, np.array(U))
# ---------- light map packing: every chart is a rectangle ----------
def pack(meshes, size, pad=2, mind=2):
    """key: pieces that lie in one plane share a chart. link: (chart index, u 0..1, v 0..1) borrows the light of another chart of the same mesh"""
    groups = {}
    for m in meshes:
        m.LM = [None] * len(m.charts)
        for k, (i, c, key, link) in enumerate(m.charts):
            if link is None: groups.setdefault((id(m), key if key is not None else ('#', k)), []).append((m, k, c))
    items = []
    for g in groups.values(): a = np.min([c.min(0) for _, _, c in g], 0); b = np.max([c.max(0) for _, _, c in g], 0); items.append((g, a, b - a, g[0][0].dens))
    def attempt(d):
        B = []
        for it in items: q = np.maximum(mind, np.ceil(it[2] * d * it[3])).astype(int); r = q[0] > q[1]; w, h = (q[1], q[0]) if r else (q[0], q[1]); B.append((h, w, r, it, q))
        B.sort(key=lambda b: (-b[0], -b[1])); x = y = pad; row = 0; out = []
        for h, w, r, it, q in B:
            if x + w + pad > size: x = pad; y += row + pad * 2; row = 0
            if y + h + pad > size or w + 2 * pad > size: return None
            out.append((it, x, y, w, h, r, q)); x += w + pad * 2; row = max(row, h)
        return out
    lo, hi = .5, 4000.0
    for _ in range(26):
        mid = (lo + hi) / 2
        if attempt(mid): lo = mid
        else: hi = mid
    rect = {}
    for (g, a, s, _), x, y, w, h, r, q in attempt(lo):
        for m, k, c in g:
            t = (c - a) / np.maximum(s, 1e-6) * (q - 1) + .5; t = t[:, ::-1] if r else t; m.LM[k] = (np.stack([x + t[:, 0], y + t[:, 1]], 1)) / size; rect[(id(m), k)] = (x, y, r, q)
    for m in meshes:
        for k, (i, c, key, link) in enumerate(m.charts):
            if link is not None: x, y, r, q = rect[(id(m), link[0])]; t = np.stack([np.asarray(link[1], float) * (q[0] - 1) + .5, np.asarray(link[2], float) * (q[1] - 1) + .5], 1); t = t[:, ::-1] if r else t; m.LM[k] = (np.stack([x + t[:, 0], y + t[:, 1]], 1)) / size
        m.uv1 = np.concatenate(m.LM).astype(np.float32)
    return lo
