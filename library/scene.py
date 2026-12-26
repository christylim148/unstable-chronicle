"""Builds the library room. Run with the venv that has bpy: /tmp/lib/bl/bin/python library/scene.py <what> ...   (build | render | bake | export)"""
import sys, os, math, json; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from geo import *
A = '/tmp/lib/a'; OUT = '/tmp/lib/out'; os.makedirs(OUT, exist_ok=True)
W, D, H = 8.6, 7.0, 3.9
VS = 1 / 1.35         # veneer texture: one repeat is 1.35 m
oakL = (1.0, .97, .93); oakD = (.78, .70, .62); oakM = (.92, .87, .80)
floor = Mesh('floor', 'floor', 0, 1.35); wall = Mesh('plaster', 'plaster', 0, .7); frame = Mesh('frame', 'oak', 0, 1.15); wood = Mesh('shelves', 'oak', 1); table = Mesh('table', 'oak', 1, 2.2)
brass = Mesh('brass', 'brass', 2, .5); linen = Mesh('linen', 'linen', 2, .55); rug = Mesh('rug', 'rug', 0, .9); knit = Mesh('throw', 'knit', 2, .6); curt = Mesh('curtain', 'curtain', 2, .35); dark = Mesh('niche', 'walnut', 1, 1.3); leather = Mesh('leather', 'leather', 2, .8); ceram = Mesh('ceramic', 'ceramic', 2, .5); opalA = Mesh('opalA', 'opalA', 2, .3); opalB = Mesh('opalB', 'opalB', 2, .3); opalC = Mesh('opalC', 'opalC', 2, .3); black = Mesh('dark metal', 'blackmetal', 2, .4); soil = Mesh('soil', 'soil', 2, .4); picture = Mesh('stacks', 'books', 2, .5)
ladder = Mesh('ladder', 'oak', 2, .8); ladderM = Mesh('ladder brass', 'brass', 2, .4)

# ---------- floor: long boards, each with its own piece of veneer ----------
def boards():
    y0, y1 = -2.7, D; w = .172; x = 0.0; k = 0
    while x < W - .01:
        x1 = min(W, x + w); y = y0 - R.random() * 1.6
        while y < y1:
            l = 1.15 + R.random() * 1.25; a, b = max(y0, y), min(y1, y + l); y += l
            if b - a < .02 or (b <= -.0 and (x1 < 1.5 or x > 6.7)): continue
            v = .80 + R.random() * .30; hue = (R.random() - .5) * .07
            box(floor, (x + .0006, a + .0008, -.02), (x1 - .0006, b - .0008, 0), 'y', .0016, (v * (1 + hue) * .95, v * .845, v * (1 - hue) * .72), VS, faces='Z', var=.0, key='in' if a > -.3 else 'out')
        x = x1; k += 1
boards()
sub = Mesh('subfloor', 'soil', None); sub.add([[-.3, -3, -.012], [W + .3, -3, -.012], [W + .3, D + .3, -.012], [-.3, D + .3, -.012]], [[0, 0, 1]] * 4, [[0, 0], [1, 0], [1, 1], [0, 1]], [[0, 1, 2], [0, 2, 3]])
# ---------- walls and ceiling ----------
def quad(m, p, u, v, n, uv=(1, 1), tint=(1, 1, 1), div=1):
    p, u, v, n = map(lambda a: np.array(a, float), (p, u, v, n)); lu, lv = np.linalg.norm(u), np.linalg.norm(v); nu, nv = max(1, int(lu / div)), max(1, int(lv / div)); P = []; C = []
    for i in range(nu + 1):
        for j in range(nv + 1): P.append(p + u * i / nu + v * j / nv); C.append([lu * i / nu, lv * j / nv])
    F = []; w = nv + 1; fl = np.dot(np.cross(u, v), n) > 0
    for i in range(nu):
        for j in range(nv): a, b, c, d = i * w + j, (i + 1) * w + j, (i + 1) * w + j + 1, i * w + j + 1; F += [[a, b, c], [a, c, d]] if fl else [[a, c, b], [a, d, c]]
    m.add(P, np.broadcast_to(n, (len(P), 3)), np.array(C) * uv, F, tint, C)
PS = (1 / 3, 1 / 3)
quad(wall, (0, 0, H), (W, 0, 0), (0, D, 0), (0, 0, -1), PS)                                   # ceiling
quad(wall, (0, D, 0), (W, 0, 0), (0, 0, H), (0, -1, 0), PS); quad(wall, (W, 0, 0), (0, D, 0), (0, 0, H), (-1, 0, 0), PS)
quad(wall, (0, 0, 3.46), (0, D, 0), (0, 0, H - 3.46), (1, 0, 0), PS); quad(wall, (0, 0, 0), (0, .27, 0), (0, 0, 3.46), (1, 0, 0), PS); quad(wall, (0, 6.73, 0), (0, .27, 0), (0, 0, 3.46), (1, 0, 0), PS); quad(wall, (0, .27, 0), (0, 6.46, 0), (0, 0, .5), (1, 0, 0), PS)
for a, b in ((0, 2.28), (5.92, W)): quad(wall, (a, 0, 0), (b - a, 0, 0), (0, 0, H), (0, 1, 0), PS); quad(wall, (a, -.12, 0), (b - a, 0, 0), (0, 0, H), (0, -1, 0), PS)
quad(wall, (2.28, 0, 2.62), (3.64, 0, 0), (0, 0, H - 2.62), (0, 1, 0), PS); quad(wall, (2.28, -.12, 2.62), (3.64, 0, 0), (0, 0, .3), (0, -1, 0), PS)
quad(wall, (1.5, -2.7, 0), (0, 2.58, 0), (0, 0, 2.9), (1, 0, 0), PS); quad(wall, (6.7, -2.7, 0), (0, 2.58, 0), (0, 0, 2.9), (-1, 0, 0), PS); quad(wall, (1.5, -2.7, 2.9), (5.2, 0, 0), (0, 2.58, 0), (0, 0, -1), PS); quad(wall, (1.5, -2.7, 0), (5.2, 0, 0), (0, 0, 2.9), (0, 1, 0), PS)
# ---------- ceiling beams, skirting, cornice ----------
for y in (1.02, 2.24, 3.46, 4.68, 5.90): box(frame, (0, y - .055, H - .20), (W, y + .055, H), 'x', .005, oakM, VS, faces='yYz', grid=.8)
box(frame, (0, 0, 3.40), (.05, D, 3.50), 'y', .004, oakM, VS, faces='Xz'); box(frame, (5.92, 0, 0), (W, .016, .09), 'x', .004, oakM, VS, faces='YZ'); box(frame, (0, 0, 0), (2.28, .016, .09), 'x', .004, oakM, VS, faces='YZ'); box(frame, (W - .016, 0, 0), (W, 2.68, .09), 'y', .004, oakM, VS, faces='xZ')
# ---------- the window wall: three bays of glass between slim posts ----------
POST = [.27, 2.42, 4.57, 6.72]; GL = []
for p in POST: box(frame, (-.12, p - .075, 0 if p in (POST[0], POST[-1]) else .44, ), (.075, p + .075, 3.46), 'z', .006, oakL, VS, grid=.7)
box(frame, (-.12, POST[0], .44), (.06, POST[-1], .53), 'y', .005, oakL, VS, grid=.6); box(frame, (-.12, POST[0], 3.36), (.06, POST[-1], 3.46), 'y', .005, oakL, VS, grid=.6)
for i in range(3):
    a, b = POST[i] + .075, POST[i + 1] - .075; mid = (a + b) / 2
    for lo, hi in (((-.075, a, 2.58), (.02, b, 2.63)), ): box(frame, lo, hi, 'y', .004, oakL, VS)
    for (u, v) in ((a, mid - .024), (mid + .024, b)):
        for (s, t) in ((.53, 2.58), (2.63, 3.36)):
            f = .036                                                                              # the sash around every pane
            for lo, hi, g in (((-.055, u, s), (0, u + f, t), 'z'), ((-.055, v - f, s), (0, v, t), 'z'), ((-.055, u + f, s), (0, v - f, s + f), 'y'), ((-.055, u + f, t - f), (0, v - f, t), 'y')): box(frame, lo, hi, g, .003, oakL, VS)
            GL.append([-.03, u + f, s + f, v - f, t - f])
    box(frame, (-.075, mid - .024, .53), (.02, mid + .024, 3.36), 'z', .004, oakL, VS)
# ---------- the bench under the windows ----------
box(frame, (.0, .36, .405), (.60, 6.50, .44), 'y', .005, oakL, VS, grid=.6); box(frame, (.03, .36, .06), (.565, 6.50, .405), 'y', .003, oakM, VS, faces='YyX')
n = 6; L = (6.50 - .36) / n
for i in range(n): box(frame, (.562, .36 + i * L + .006, .085), (.582, .36 + (i + 1) * L - .006, .395), 'y', .003, oakL, VS, faces='XyYzZ'); y = .36 + (i + .5) * L; tube(brass, [(.582, y - .05, .30), (.602, y - .05, .30), (.606, y - .03, .30), (.606, y + .03, .30), (.602, y + .05, .30), (.582, y + .05, .30)], .0042, 10)
for i in range(3): a, b = .40 + i * 2.045, .40 + (i + 1) * 2.045 - .02; cushion(linen, (.305, (a + b) / 2, .485), (.56, b - a, .105), .16, (.93, .90, .84), res=30, wr=.0035, seed=i, scale=1 / .55, edge=14)
for (y, z, a, tl, c) in ((.62, .70, 12, 0, (.74, .60, .42)), (.98, .67, -8, 0, (.90, .87, .80)), (6.12, .69, 6, 0, (.46, .50, .42)), (4.30, .66, 4, 0, (.88, .84, .76))): M = rot('z', math.radians(a)) @ rot('y', math.radians(72)); cushion(linen, (.17 + .02, y, z + .03), (.46, .46, .17), .42, c, M, 26, .006, int(y * 10), 1 / .5, 5)
# ---------- curtains: linen gathered at the ends of the windows ----------
def curtain(y0, y1, seed, z0=.05, z1=3.42, x=.13):
    n = int((y1 - y0) / .0095); u = np.linspace(0, 1, n); z = np.linspace(0, 1, 26); P = np.zeros((n, len(z), 3)); ph = seed * 1.7
    for j, q in enumerate(z):
        wav = np.sin(u * (y1 - y0) / .066 * 2 * math.pi + ph + .5 * np.sin(q * 2 + u * 9)); amp = .030 + .012 * (1 - q); P[:, j, 0] = x + wav * amp + .010 * np.sin(u * 23 + q * 3 + seed); P[:, j, 1] = y0 + (y1 - y0) * u + .012 * np.sin(u * 37 + q * 2.4) * (1 - q) + np.cos(u * (y1 - y0) / .066 * 2 * math.pi + ph) * .010; P[:, j, 2] = z0 + (z1 - z0) * q
    surface(curt, P[:, ::-1], (1, .975, .93), 1 / .6, True)
curtain(.05, .50, 1, .02); curtain(6.50, 6.62, 2, .02)
tube(brass, [(.13, .02, 3.425), (.13, 6.98, 3.425)], .009, 12)
# ---------- shelves ----------
books = []; props = []
SPT = json.load(open(OUT + '/spines.json')) if os.path.exists(OUT + '/spines.json') else None
spine = Mesh('books', 'books', 2, .62)
def one_book(org, ax_s, ax_d, s, t, h, d, k, rec=.02, lean=0, flat=False, tint=None):
    """org: front lower corner line of the shelf; ax_s along the shelf, ax_d into it; s: position of its left side"""
    ds = SPT['designs'][k] if SPT else dict(r=[0, 0, 1, 1], p=[0, 0, .1, .1], hard=1); u0, v0, u1, v1 = ds['r']; pu0, pv0, pu1, pv1 = ds['p']; g = SPT['pages'] if SPT else [0, 0, .1, .1]; bid = len(books); tt = np.array(tint if tint is not None else (1, 1, 1)) * (.90 + R.random() * .18)
    org, S, I = np.array(org, float), np.array(ax_s, float), np.array(ax_d, float); Z = np.array([0, 0, 1.0]); hard = ds.get('hard', 1); bul = min(.0065, t * .20) if hard else .0008; e = .0028 if hard else .0006
    if flat: S2, Z2 = Z, S; base = org + S * s                       # lying: thickness goes up, height along the shelf
    else:
        c, q = math.cos(lean), math.sin(lean); S2 = S * c - Z * q if lean > 0 else S * c - Z * q; Z2 = Z * c + S * q; base = org + S * (s + (h * 0)) + Z * (max(0, t * q))
    P = []; N = []; U = []; C = []; F = []; ns, nz = (6 if t > .02 else 4), 3
    def pt(a, b, c): return base + S2 * a + I * b + Z2 * c
    out = -I
    for i in range(ns + 1):
        x = i / ns; a = x * t; b = rec - bul * (1 - (2 * x - 1) ** 2); nn = nrm(out + S2 * (2 * x - 1) * (4 * bul / t) * 1.0)
        for j in range(nz + 1): z = j / nz; P.append(pt(a, b, z * h)); N.append(nn); U.append([u0 + (u1 - u0) * x, v0 + (v1 - v0) * z]); C.append([a, z * h])
    w = nz + 1; ch = np.linalg.det(np.array([S2, Z2, out])) > 0
    def tri(a, b, c, d2, L): L += ([[a, b, c], [a, c, d2]] if ch else [[a, c, b], [a, d2, c]])
    for i in range(ns):
        for j in range(nz): tri(i * w + j, (i + 1) * w + j, (i + 1) * w + j + 1, i * w + j + 1, F)
    ci = spine.add(P, N, U, F, tt, C, bid)
    for sg, a in ((-1, 0), (1, t)):                                   # the boards
        P = [pt(a, rec, 0), pt(a, d, 0), pt(a, d, h), pt(a, rec, h)]; U = [[pu0, pv0], [pu1, pv0], [pu1, pv1], [pu0, pv1]]; f = [[0, 1, 2], [0, 2, 3]]; n0 = np.cross(P[1] - P[0], P[3] - P[0]); f = f if n0 @ (S2 * sg) > 0 else [[0, 2, 1], [0, 3, 2]]; spine.add(P, [S2 * sg] * 4, U, f, tt * .92, None, bid, link=(ci, [(sg + 1) / 2] * 4, [0, 0, 1, 1]))
    P = []; U = []; F = []; C = []                                    # seen from above: page block a little lower than the boards
    for (a0, a1, b0, b1, z, uv) in ((e, t - e, rec + .001, d - .003, h - .0035, g), (0, e, rec - bul * .1, d, h, ds['p']), (t - e, t, rec - bul * .1, d, h, ds['p']), (0, t, rec - bul, rec + .0018, h, ds['p'])):
        i = len(P); P += [pt(a0, b0, z), pt(a1, b0, z), pt(a1, b1, z), pt(a0, b1, z)]; U += [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]]; C += [[a0, b0], [a1, b0], [a1, b1], [a0, b1]]; n0 = np.cross(P[i + 1] - P[i], P[i + 3] - P[i]); F += [[i, i + 1, i + 2], [i, i + 2, i + 3]] if n0 @ Z2 > 0 else [[i, i + 2, i + 1], [i, i + 3, i + 2]]
    spine.add(P, [Z2] * len(P), U, F, tt * .95, None, bid, link=(ci, [min(1, max(0, q[0] / t)) for q in C], [.97] * len(C)))
    if flat or lean: P = [pt(0, rec, 0), pt(t, rec, 0), pt(t, d, 0), pt(0, d, 0)]; n0 = np.cross(P[1] - P[0], P[3] - P[0]); spine.add(P, [-Z2] * 4, [[pu0, pv0], [pu1, pv0], [pu1, pv1], [pu0, pv1]], [[0, 1, 2], [0, 2, 3]] if n0 @ Z2 < 0 else [[0, 2, 1], [0, 3, 2]], tt * .8, None, bid, link=(ci, [0, 1, 1, 0], [.03] * 4))
    ce = pt(t / 2, (rec + d) / 2, h / 2); books.append(dict(c=[round(float(x), 4) for x in ce], s=[round(t, 4), round(d - rec, 4), round(h, 4)], S=[round(float(x), 3) for x in S2], I=[round(float(x), 3) for x in I], Z=[round(float(x), 3) for x in Z2], k=k, flat=int(flat), lean=round(lean, 3)))
ND = len(SPT['designs']) if SPT else 1
HARD = [i for i in range(ND) if not SPT or SPT['designs'][i].get('hard', 1)]; SER = [i for i in range(ND) if SPT and SPT['designs'][i].get('series')]
def fill(org, S, I, L, h, deep, obj=.16, low=False):
    """fills one compartment the way shelves fill up over years"""
    s = .006 + R.random() * .01; last = None; end = L - .008; hm = h - .034
    if R.random() < obj and L > .5 and not low:
        side = R.random() < .5; w = .20 + R.random() * .09; props.append(dict(p=(np.array(org) + np.array(S) * ((end - w / 2) if side else (s + w / 2)) + np.array(I) * (deep * .46)).tolist(), w=w, h=hm, d=deep)); 
        if side: end -= w + .01
        else: s += w + .012
    if R.random() < .30 and end - s > .55:                       # a few lying ones, at the end
        w = .19 + R.random() * .05; z = 0; n = R.randint(2, 4); x = end - w - .004
        for i in range(n):
            t = .018 + R.random() * .022
            if z + t > hm: break
            q = R.random() * .012; one_book(np.array(org) + np.array([0, 0, z]), S, I, x + q, t, w - i * .008 - q, .13 + R.random() * .035, R.choice(HARD), .02 + R.random() * .02, flat=True); z += t + .0006
        end = x - .010
    while s < end - .012:
        m = R.random()
        if m < .20 and SER and end - s > .2:
            k = R.choice(SER); n = R.randint(4, 9); t = .020 + R.random() * .020; hh = min(hm, .20 + R.random() * .08); dd = min(deep - .03, .14 + R.random() * .05); r = .016 + R.random() * .012
            for _ in range(n):
                if s + t > end: break
                one_book(org, S, I, s, t, hh, dd + r, k, r + R.random() * .0025); s += t + .0007
        else:
            for _ in range(R.randint(2, 7)):
                k = R.randrange(ND); hard = not SPT or SPT['designs'][k].get('hard', 1); t = (.016 + abs(R.gauss(0, .013))) if hard else (.012 + R.random() * .014); t = min(t, .058); hh = min(hm, max(.165, R.gauss(.235 if hard else .195, .024))); dd = min(deep - .02, hh * (.62 + R.random() * .12))
                if s + t > end: break
                r = .010 + R.random() * .026; one_book(org, S, I, s, t, hh, min(deep - .004, dd + r), k, r); s += t + .0008; last = (t, hh)
        if R.random() < .10 and end - s > .16:                    # a gap with a leaning book
            t = .02 + R.random() * .015; hh = min(hm * .93, .21 + R.random() * .04); a = math.radians(9 + R.random() * 8); w = hh * math.sin(a)
            if s + w + t + .02 < end: one_book(org, S, I, s + w * 0 + .001, t, hh, .17, R.choice(HARD), .02, lean=-a) if False else one_book(org, S, I, s + w + .004, t, hh, .17, R.choice(HARD), .02, lean=-a); s += w + t / math.cos(a) + .022
        if R.random() < .03: s += .02 + R.random() * .05
def carcass(org, S, I, ups, levels, deep, baseh, based, skip=None, topz=3.60, keep=()):
    """a wall of shelves: closed base, uprights, boards, back panel"""
    org, S, I = np.array(org, float), np.array(S, float), np.array(I, float); g = 'x' if abs(S[0]) > .5 else 'y'
    def bx(s0, s1, d0, d1, z0, z1, gr, t=oakL, m=wood, **k): p = [org + S * a + I * b for a, b in ((s0, d0), (s1, d1))]; lo, hi = np.minimum(*p), np.maximum(*p); box(m, (*lo[:2], z0), (*hi[:2], z1), gr, k.pop('bev', .0022), t, VS, **k)
    L = ups[-1]; f = based - deep; bx(ups[0], L, -f, deep, .06, baseh - .035, g, oakM, faces='xXyY'); bx(ups[0], L, -f + .04, deep, 0, .06, g, oakD, faces='xXyY')
    bx(ups[0] - .004, L + .004, -f - .012, deep, baseh - .035, baseh, g, oakL, bev=.004, grid=.5)
    for a, b in zip(ups[:-1], ups[1:]):
        n = 2 if b - a > .7 else 1; w = (b - a) / n
        if b - a > 1.5: n = 4; w = (b - a) / n
        for i in range(n):
            u, v = a + i * w + .004, a + (i + 1) * w - .004; bx(u, v, -f - .019, -f, .075, baseh - .042, 'z', oakL, bev=.0025)
            kx = v - .045 if i % 2 == 0 else u + .045; p = org + S * kx + I * (-f - .019); lathe(brass, [(0, .021), (.007, .0205), (.0105, .0175), (.0098, .013), (.0052, .009), (.0046, 0)], p + np.array([0, 0, baseh * .74]), 18, M=np.array(rot('x', math.pi / 2) if g == 'x' else rot('y', -math.pi / 2)))
    for u in ups: bx(max(ups[0], u - .014), min(L, u + .014) if u != ups[0] else u + .028, 0, deep, baseh, topz, 'z', oakL, grid=.5)
    bx(ups[0], L, deep - .012, deep, baseh, topz, 'z', oakD, bev=.001, faces='yY' if g == 'x' else 'xX', grid=.35, var=.02)
    bx(ups[0] - .01, L + .01, -.012, deep, topz, topz + .045, g, oakL, bev=.004, grid=.6)
    for i, (a, b) in enumerate(zip(ups[:-1], ups[1:])):
        lv = levels if not (skip and i == skip[0]) else skip[1]
        for z in lv[1:]: bx(a + .014, b - .014, .003, deep - .012, z - .026, z, g, oakL, grid=.35, var=.07)
        for j, z in enumerate(lv):
            top = (lv[j + 1] - .026) if j + 1 < len(lv) else topz
            if (skip and i == skip[0] and j == skip[2]) or (i, j) in keep: continue
            fill(org + S * (a + .014) + np.array([0, 0, z]), S, I, b - a - .028, top - z, deep - .014, .13)
BZ = .62; LV = [BZ, .985, 1.33, 1.66, 1.99, 2.31, 2.63, 2.94, 3.25]; XU = [0, 1.00, 2.00, 2.98, 5.00, 5.98, 6.98, 7.94]; X0 = .30
LVC = [BZ, 1.02, 1.99, 2.31, 2.63, 2.94, 3.25]
carcass((X0, 6.66, 0), (1, 0, 0), (0, 1, 0), XU, LV, .34, BZ, .46, (3, LVC, 1))
YU = [0, .985, 1.97, 2.955, 3.94]; carcass((W - .34, 2.70, 0), (0, 1, 0), (1, 0, 0), YU, LV, .34, BZ, .42, keep=((1, 2), (1, 3)))
# ---------- the glass case for the volumes: walnut lining, a hidden strip of light, linen at the back ----------
NX0, NX1, NZ0, NZ1 = X0 + 2.98 + .014, X0 + 5.0 - .014, 1.02, 1.964; NY0, NY1 = 6.664, 6.985
wl = (1, 1, 1); box(dark, (NX0, NY0 + .02, NZ0), (NX1, NY1, NZ0 + .006), 'x', .001, wl, VS, faces='Zy', grid=.3); box(dark, (NX0, NY0 + .02, NZ0), (NX0 + .006, NY1, NZ1), 'z', .001, wl, VS, faces='Xy'); box(dark, (NX1 - .006, NY0 + .02, NZ0), (NX1, NY1, NZ1), 'z', .001, wl, VS, faces='xy'); box(dark, (NX0, NY0 + .02, NZ1 - .006), (NX1, NY1, NZ1), 'x', .001, wl, VS, faces='zy')
quad(dark, (NX0, NY1 - .014, NZ0), (NX1 - NX0, 0, 0), (0, 0, NZ1 - NZ0), (0, -1, 0), (VS, VS), (1.0, .98, .95), .3)
box(dark, (NX0, NY0 + .022, NZ1 - .045), (NX1, NY0 + .040, NZ1), 'x', .001, wl, VS)                                            # hides the strip
for z in (NZ0 + .006, NZ1 - .010): box(brass, (NX0, NY0 - .002, z), (NX1, NY0 + .018, z + .004), 'x', .0008)
ROW = [NZ0 + .012, NZ0 + .012 + .312, NZ0 + .012 + .624]                                                                        # three rows for the volumes of the people
for z in ROW[1:]: box(dark, (NX0 + .006, NY0 + .045, z - .016), (NX1 - .006, NY1 - .014, z), 'x', .002, wl, VS, grid=.3)
# ---------- the rolling ladder ----------
tube(brass, [(W - .372, 2.70, 2.905), (W - .372, 6.62, 2.905)], .011, 14)
for y in (2.78, 3.68, 4.66, 5.64, 6.54): tube(brass, [(W - .34, y, 2.905), (W - .372, y, 2.905)], .006, 10)
LY = 5.05; lx0, lx1, lz = W - .92, W - .395, 2.98
for s in (-1, 1):
    y = LY + s * .21; a = np.array([lx0, y, .055]); b = np.array([lx1, y, lz]); d = nrm(b - a); M = rot('y', math.atan2(d[0], d[2])); box(ladder, (-.030, -.0125, 0), (.030, .0125, float(np.linalg.norm(b - a))), 'z', .004, oakL, VS, M=M, o=a, grid=.5); lathe(ladderM, [(0, -.011), (.030, -.011), (.034, -.007), (.034, .007), (.030, .011), (0, .011)], (lx0 + .004, y + s * .022, .036), 24, M=rot('x', math.pi / 2)); tube(ladderM, [(lx1 - .012, y, lz - .10), (lx1 + .015, y, lz - .05), (W - .372, y, 2.925), (W - .355, y, 2.905)], .006, 10)
for i in range(9): f = (i + .9) / 9.6; p = np.array([lx0, 0, .055]) * (1 - f) + np.array([lx1, 0, lz]) * f; box(ladder, (p[0] - .038, LY - .20, p[2] - .011), (p[0] + .030, LY + .20, p[2] + .011), 'y', .004, oakL, VS)
# ---------- the reading table by the window ----------
TX, TY, TZ = 1.43, 3.10, .735
rrect_top(table, (TX, TY, TZ - .018), .84, 1.90, .036, .07, .007, 10, oakL, 'y', VS)
for sx in (-1, 1):
    for sy in (-1, 1): p = np.array([TX + sx * .33, TY + sy * .84]); q = p + np.array([sx * .03, sy * .035]); L = 18; tube(table, [(p[0] * (1 - t) + q[0] * t, p[1] * (1 - t) + q[1] * t, (TZ - .036) * (1 - t)) for t in np.linspace(0, 1, L)], [.029 - .010 * t for t in np.linspace(0, 1, L)], 20, oakM, VS)
for sx in (-1, 1): box(table, (TX + sx * .33 - .011, TY - .83, TZ - .11), (TX + sx * .33 + .011, TY + .83, TZ - .036), 'y', .003, oakM, VS)
for sy in (-1, 1): box(table, (TX - .33, TY + sy * .84 - .011, TZ - .11), (TX + .33, TY + sy * .84 + .011, TZ - .036), 'x', .003, oakM, VS)
# a round stool with a linen pad
sx_, sy_ = TX + .80, TY - .30; lathe(table, [(0, .432), (.165, .432), (.178, .438), (.180, .448), (.176, .458), (0, .458)], (sx_, sy_, 0), 40, oakM, VS)
for i in range(3): a = i * 2.094 + .5; tube(table, [(sx_ + math.cos(a) * r, sy_ + math.sin(a) * r, z) for r, z in ((.12, .435), (.155, .22), (.185, 0))], [.017, .015, .012], 16, oakM, VS)
lathe(linen, [(0, .497), (.10, .496), (.150, .488), (.170, .474), (.166, .460), (0, .458)][::-1], (sx_, sy_, 0), 40, (.86, .82, .74), 1 / .5)
# ---------- the lecterns: one for every main character ----------
CX = X0 + 3.99; TILT = math.radians(25); LEC = [(CX - 1.06, 4.10, math.radians(-13)), (CX + 1.06, 4.10, math.radians(13))]; LECT = []
def lectern(x, y, a):
    Z = rot('z', a); o = np.array([x, y, 0.]); T = Z @ rot('x', TILT); top = np.array([0, 0, 1.075]); w = lambda p: Z @ np.array(p, float) + o; t = lambda p: T @ np.array(p, float) + Z @ top + o
    box(table, (-.23, -.17, 0), (.23, .19, .032), 'x', .006, oakM, VS, M=Z, o=o)                                             # foot
    for sx in (-1, 1): box(table, (sx * .058 - .021, -.055, .032), (sx * .058 + .021, .075, 1.06), 'z', .005, oakL, VS, M=Z, o=o, grid=.4)   # two uprights with a gap of light between them
    for z in (.30, .72): box(brass, (-.040, .004, z), (.040, .016, z + .012), 'x', .001, M=Z, o=o)
    box(table, (-.10, -.075, 1.035), (.10, .10, 1.062), 'x', .004, oakM, VS, M=T @ np.eye(3), o=Z @ np.array([0, 0, .022]) + o - T @ np.array([0, 0, 1.048]) + Z @ np.array([0, 0, 1.048]))
    box(table, (-.315, -.225, -.012), (.315, .225, .012), 'x', .005, oakL, VS, M=T, o=Z @ top + o, grid=.15); box(table, (-.315, -.236, -.012), (.315, -.222, .034), 'x', .004, oakM, VS, M=T, o=Z @ top + o)
    pts = [t((0, .222, -.004)), t((0, .236, .02)), t((0, .240, .10)), t((0, .234, .17)), t((0, .205, .212)), t((0, .165, .222))]; q = []                       # a thin brass arm with a slim light
    for i in range(len(pts) - 1): q += [pts[i] * (1 - k) + pts[i + 1] * k for k in np.linspace(0, 1, 6)[:-1]]
    q.append(pts[-1]); q = np.array(q)
    for _ in range(3): q[1:-1] = (q[:-2] + q[1:-1] * 2 + q[2:]) / 4
    tube(brass, q, .0048, 12); c = t((0, .165, .222)); ax = T @ np.array([1., 0, 0]); tube(brass, [c - ax * .150, c - ax * .149, c + ax * .149, c + ax * .150], [.002, .0115, .0115, .002], 18); dn = T @ np.array([0, -.25, -1.]); dn /= np.linalg.norm(dn); tube(opalA, [c - ax * .138 + dn * .0065, c - ax * .137 + dn * .0065, c + ax * .137 + dn * .0065, c + ax * .138 + dn * .0065], [.002, .0085, .0085, .002], 14)
    LECT.append(dict(p=[float(v) for v in t((0, -.01, .012))], a=float(a), tilt=float(TILT), lamp=[float(v) for v in c + dn * .02]))
for l in LEC: lectern(*l)
# ---------- lamps ----------
def lampTable(x, y, z):
    lathe(brass, [(0, .000), (.078, .000), (.082, .003), (.082, .012), (.076, .017), (.030, .021), (.014, .030), (.0095, .055), (.0085, .15), (.0085, .335), (.0135, .345), (.0135, .356), (0, .356)], (x, y, z), 48)
    pr = [(.012, .352)] + [(.012 + (.148 - .012) * math.sin(t), .352 - .0 - .004 + .102 * (1 - math.cos(t)) * 0 + 0) for t in ()]; th = np.linspace(0, math.pi / 2, 16); dome = [(.150 * math.cos(t), .262 + .128 * math.sin(t)) for t in th]; lathe(opalC, dome, (x, y, z), 56); lathe(opalC, [(r * .965, q - .004) for r, q in dome][::-1], (x, y, z), 56); lathe(brass, [(.004, .390), (.011, .390), (.012, .395), (.008, .403), (0, .406)], (x, y, z), 24)
LA = (TX - .22, TY + .66, TZ); lampTable(*LA)
LB = [(CX - .50, 3.98, 2.36), (CX + .04, 3.80, 2.60), (CX + .52, 4.02, 2.22)]
for x, y, z in LB:
    th = np.linspace(-math.pi / 2, math.pi / 2, 26); lathe(opalB, [(.088 * math.cos(t), .088 * math.sin(t)) for t in th], (x, y, z), 44); lathe(brass, [(.0, .118), (.012, .118), (.016, .112), (.033, .098), (.036, .084), (.034, .080)][::-1], (x, y, z), 32); tube(black, [(x, y, z + .115), (x, y, H)], .0028, 8); lathe(brass, [(.0, 0), (.045, 0), (.048, -.004), (.048, -.018), (.0, -.020)][::-1], (x, y, H), 32)
LC = (8.12, 2.26, 0); x, y, _ = LC
lathe(brass, [(0, 0), (.135, 0), (.140, .004), (.138, .016), (.040, .024), (.012, .032), (.0105, .05), (.0105, 1.30), (0, 1.30)], (x, y, 0), 48)
for a, b in (((.185, 1.235), (.150, 1.515)), ((.148, 1.515), (.183, 1.235))): lathe(opalC, [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for t in np.linspace(0, 1, 9)], (x, y, 0), 56, scale=1 / .5)
for i in range(3): a = i * 2.094; tube(brass, [(x, y, 1.30), (x + math.cos(a) * .162, y + math.sin(a) * .162, 1.42)], .0022, 6)
# ---------- rug ----------
rx, ry = 3.60, 2.15; rrect_top(rug, (CX, 3.72, .007), rx, ry, .014, .02, .005, 4, (.86, .84, .80), 'y', 1 / .42); rrect_top(rug, (CX, 3.72, .0145), rx - .26, ry - .26, .002, .01, .001, 2, (.62, .56, .50), 'y', 1 / .42); rrect_top(rug, (CX, 3.72, .0158), rx - .30, ry - .30, .002, .01, .001, 2, (1, 1, 1), 'y', 1 / .42)
lathe(knit, [(0, .372), (.10, .371), (.20, .358), (.262, .322), (.285, .24), (.285, .13), (.262, .05), (.20, .012), (0, .006)][::-1], (6.25, 2.05, 0), 56, (.92, .86, .76), 1 / .42)
# ---------- pots ----------
def pot(x, y, r, h, tint, z=0): lathe(ceram, [(0, .0), (r * .70, 0), (r * .74, .006), (r * .92, h * .45), (r, h * .86), (r * 1.02, h * .97), (r * 1.0, h), (r * .95, h), (r * .92, h * .95), (r * .90, h * .84)], (x, y, z), 56, tint); lathe(soil, [(0, h * .87), (r * .5, h * .875), (r * .91, h * .85)][::-1], (x, y, z), 32)
POT = [(1.12, 5.86, .20, .36, (.90, .86, .79)), (6.62, .62, .155, .27, (.62, .50, .40))]
for p in POT: pot(*p)
# ---------- things on the reading table and on the bench ----------
def lie(x, y, z, a, t, h, d, k, tint=None): one = np.array([math.cos(a), math.sin(a), 0]); one_book((x, y, z), one, np.array([-math.sin(a), math.cos(a), 0]), 0, t, h, d, k, 0, flat=True, tint=tint)
if SPT:
    z = TZ
    for i, (t, h, d, a) in enumerate(((.034, .27, .19, .06), (.026, .25, .175, -.05), (.021, .215, .15, .13))): lie(TX - .02 + i * .010, TY - .62 + i * .012, z, a + 1.45, t, h, d, HARD[(i * 7 + 3) % len(HARD)]); z += t + .0005
    z = .54
    for i, (t, h, d, a) in enumerate(((.030, .25, .18, 1.62), (.022, .22, .16, 1.50))): lie(.46, 5.30 + i * .02, z, a, t, h, d, HARD[(i * 11 + 5) % len(HARD)]); z += t + .0005
# a wool throw over the bench
def throw():
    a, b = 60, 50; P = np.zeros((a, b, 3)); u = np.linspace(0, 1, a); v = np.linspace(0, 1, b)
    for i, p in enumerate(u):
        s = p * 1.02
        for j, q in enumerate(v):
            y = 3.06 + (q - .5) * .74 + .02 * math.sin(p * 5 + q * 3); f = .010 * math.sin(q * 26 + 1.3 * math.sin(p * 4)) + .006 * math.sin(q * 47 + p * 3); x0, z0 = .10, .552
            if s < .52: x, z = x0 + s, z0 + .006 + abs(f) * .8
            elif s < .60: t = (s - .52) / .08; x, z = x0 + .52 + .035 * math.sin(t * math.pi / 2), z0 + .004 - .035 * (1 - math.cos(t * math.pi / 2)) + abs(f) * .8 * (1 - t)
            else: x, z = x0 + .56 + .012 + f * 1.6 * min(1, (s - .6) / .12) + .012 * (s - .6), z0 - .035 - (s - .60)
            P[i, j] = (x, y + (.03 * (s - .6) * (q - .5) * -2 if s > .6 else 0), z)
    surface(knit, P[:, ::-1], (.80, .72, .60), 1 / .42, True)
throw()
if __name__ == '__main__': print({m.name: (m.n, sum(len(f) for f in m.F)) for m in Mesh.all}); print('books', len(books), 'props', len(props), 'panes', len(GL))
