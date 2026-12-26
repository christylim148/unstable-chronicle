"""seamless leaf pattern (alpha) for the moving shadows, and the soft branch outside the window"""
import numpy as np, math, random
from PIL import Image, ImageDraw, ImageFilter
D = '/tmp/lib/dev/a/'; S = 1024; random.seed(5); im = Image.new('L', (S * 2, S * 2), 0); d = ImageDraw.Draw(im); W = S * 2
def poly(p, f):
    for ox in (-W, 0, W):
        for oy in (-W, 0, W):
            q = [(x + ox, y + oy) for x, y in p]
            if max(x for x, _ in q) < 0 or min(x for x, _ in q) > W or max(y for _, y in q) < 0 or min(y for _, y in q) > W: continue
            d.polygon(q, fill=f)
def leaf(x, y, a, l):
    w = l * random.uniform(.30, .44); P = []
    for i in range(13): t = i / 12; P.append((t, w * math.sin(math.pi * t ** .8)))
    pts = P + [(t, -s) for t, s in P[::-1]]; c, s = math.cos(a), math.sin(a); poly([(x + (t * l) * c - q * s, y + (t * l) * s + q * c) for t, q in pts], 255)
def twig(x, y, a, n, st, w):
    for i in range(n):
        nx, ny = x + math.cos(a) * st, y + math.sin(a) * st; k = w * (1 - i / n) + 1.2; px, py = -math.sin(a) * k, math.cos(a) * k; poly([(x + px, y + py), (nx + px, ny + py), (nx - px, ny - py), (x - px, y - py)], 255); x, y = nx, ny; a += random.uniform(-.22, .22)
        if i > 1:
            for s in (-1, 1):
                if random.random() < .8: leaf(x, y, a + s * random.uniform(.5, 1.1), random.uniform(48, 84))
            if random.random() < .16 and n > 6: twig(x, y, a + random.choice((-1, 1)) * random.uniform(.5, .9), n // 2, st * .9, w * .6)
    leaf(x, y, a, 70)
cl = [(random.random() * W, random.random() * W) for _ in range(9)]
for cx, cy in cl:
    for _ in range(8): twig(cx + random.gauss(0, 170), cy + random.gauss(0, 170), random.uniform(0, 6.28), random.randint(7, 13), 40, 5)
im = im.resize((S, S), Image.LANCZOS); a = np.asarray(im, float) / 255; print('coverage', a.mean()); Image.merge('RGBA', [im.point(lambda v: 0)] * 3 + [im]).save(D + 'leaf.webp', quality=70, method=6); im.resize((512, 512)).save('/tmp/lib/out/leaf_v.png')
b = Image.open('/tmp/lib/out/branch.png').resize((768, 768), Image.LANCZOS); x = np.asarray(b, float) / 255; al = x[..., 3:]; pm = x[..., :3] * al; g = lambda c, r: np.asarray(Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)), float) / 255
yy, xx = np.mgrid[0:768, 0:768] / 767; edge = np.clip((1 - np.maximum(np.abs(xx - .45) * 1.05 - .33, 0) * 6), 0, 1); m = al[..., 0]; r = 2.2; A = g(m, r); C = np.stack([g(pm[..., i], r) for i in range(3)], -1) / np.maximum(A[..., None], .02); o = np.dstack([np.clip(C, 0, 1), A]); Image.fromarray((o * 255).astype(np.uint8), 'RGBA').save(D + 'branch.webp', quality=80, method=6)
