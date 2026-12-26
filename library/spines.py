"""72 book spines: cloth, leather, paper; titles, bands, gilding, wear. Writes the atlas (colour; roughness, gilt, height) and spines.json"""
import numpy as np, json, glob, math, random, os
from PIL import Image, ImageDraw, ImageFont, ImageFilter
R = random.Random(21); RN = np.random.default_rng(21); A = '/tmp/lib/a/t/'; O = '/tmp/lib/out/'; CW, AH, PH = 112, 896, 112; W, H = 4096, 2048; N = 72
F = sorted(glob.glob('/tmp/lib/fonts/*.ttf')); SER = [f for f in F if not any(k in f for k in ('Jost', 'Josefin', 'Alegreya'))]; SAN = [f for f in F if any(k in f for k in ('Jost', 'Josefin', 'Alegreya'))]
T = [('Field Notes on Rain', 'M. Aldous'), ('The Long Gallery', 'E. Varley'), ('A History of Quiet Rooms', 'Tobias Lund'), ('Lanterns', 'Ines Carrow'), ('On Falling Slowly', 'J. P. Hollis'), ('The Great Sea', 'Vol. II'), ('Maps of the Interior', 'H. Osei'), ('Weather Diaries', '1911 to 1926'), ('Of Walls and Gardens', 'A. Brandt'), ('The Far Shore', 'Linnea Voss'),
 ('Letters from the North', 'O. Halloran'), ('An Atlas of Paths', 'R. Senn'), ('Cloud Studies', 'Mira Tan'), ('The Beekeeper\u2019s Year', 'P. Dunmore'), ('Small Kingdoms', 'C. Weir'), ('Tide Tables', 'Third edition'), ('Night Trains', 'Yusuf Aras'), ('The Joiner\u2019s Handbook', 'W. Pell'), ('Winter Light', 'S. Okafor'), ('Songs without Words', 'Clara Finch'),
 ('Rivers', 'and where they go'), ('The Patient Hour', 'D. Merrow'), ('Glass', 'A material history'), ('Birds of the Lower Valley', 'G. Thorne'), ('What the Trees Said', 'Noor Hadley'), ('A Theory of Afternoons', 'L. Quill'), ('Harbour Lights', 'Ed. Moreau'), ('The Cartographer', 'Ana Lisle'), ('Bread and Salt', 'F. Marchetti'), ('Forty Winters', 'K. Lindqvist'),
 ('The House at Low Water', 'B. Ashdown'), ('Paper', 'and the people who made it'), ('Slow Architecture', 'T. Ishii'), ('Essays, Collected', 'M. Aldous'), ('The Orchard Wall', 'R. Penhale'), ('Notes on Kindness', 'I. Falk'), ('Stone Circles', 'N. Tregarth'), ('The Clockmaker\u2019s Daughter', 'V. Amsel'), ('Journeys on Foot', 'H. Osei'), ('Dusk', 'Poems'),
 ('Moss', 'J. Lindgren'), ('Principles of Timber', 'W. Pell'), ('The Island Papers', 'Linnea Voss'), ('A Year of Letters', 'C. Weir'), ('Chronicles', 'I'), ('Chronicles', 'II'), ('Unfinished Bridges', 'A. Doyle'), ('The Quiet Engine', 'S. Bauer'), ('Meadow', 'Ines Carrow'), ('Foundations', 'E. Varley'),
 ('The Last Ferry', 'D. Merrow'), ('Seven Doors', 'Y. Aras'), ('A Guide to Fog', 'P. Dunmore'), ('Common Birdsong', 'G. Thorne'), ('Still Life', 'M. Tan'), ('The Salt Road', 'O. Halloran'), ('Ink', 'R. Senn'), ('On Repair', 'T. Lund'), ('North by Lamplight', 'K. Lindqvist'), ('The Weaver\u2019s Hall', 'B. Ashdown'),
 ('Almanac', '1954'), ('Almanac', '1955'), ('Low Hills', 'N. Tregarth'), ('Ferns', 'A field guide'), ('Conversations', 'L. Quill'), ('A Room of Windows', 'V. Amsel'), ('The Open Boat', 'Ed. Moreau'), ('Silence', 'I. Falk'), ('Household Tales', 'F. Marchetti'), ('Distances', 'J. P. Hollis'), ('The Green Ledger', 'S. Okafor'), ('Homecoming', 'N. Hadley')]
def tex(n, size=(600, 1400), z=1.0): im = Image.open(A + n + '/Diffuse.jpg').convert('L').resize((int(700 * z), int(700 * z)), Image.LANCZOS); a = np.asarray(im, float); a = np.tile(a, (1 + size[1] // a.shape[0], 1 + size[0] // a.shape[1]))[:size[1], :size[0]]; from_ = np.asarray(Image.fromarray(a.astype(np.uint8)).filter(ImageFilter.GaussianBlur(40)), float); return a / np.maximum(from_, 1)
TX = {'cloth': [tex('rough_linen', z=1.1), tex('book_pattern', z=.9), tex('caban', z=1.0), tex('hessian_380', z=.7)], 'leather': [tex('brown_leather', z=.9), tex('leather_red_03', z=.8), tex('leather_white', z=.9), tex('brown_leather', z=1.2)]}
CLOTH = [(94, 98, 74), (62, 78, 84), (124, 60, 48), (178, 142, 86), (74, 60, 70), (196, 184, 158), (52, 66, 58), (150, 96, 64), (108, 116, 112), (58, 58, 64), (164, 156, 134), (112, 74, 60), (86, 104, 112), (136, 122, 92), (204, 190, 166), (72, 84, 66), (146, 82, 62), (48, 60, 76)]
LEA = [(92, 52, 34), (112, 40, 34), (60, 42, 34), (128, 84, 48), (52, 62, 48), (44, 46, 56), (140, 104, 66), (78, 34, 32), (100, 66, 44), (150, 122, 86)]
PAP = [(226, 218, 200), (206, 196, 174), (188, 104, 74), (98, 122, 126), (222, 206, 170), (118, 130, 104), (214, 176, 118), (66, 78, 92), (232, 226, 214), (170, 82, 66)]
GOLD = (201, 164, 96)
def noise(w, h, s, seed): g = np.random.default_rng(seed).random((max(2, h // s + 2), max(2, w // s + 2))); return np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), float) / 255
def font(f, s): return ImageFont.truetype(f, s)
col = np.zeros((H, W, 3), np.uint8); dat = np.zeros((H, W, 3), np.uint8); D = []
for i in range(N):
    kind = 'leather' if i % 6 == 1 or i % 11 == 4 else 'paper' if i % 4 == 2 else 'cloth'; w, h = CW, AH + PH; ox, oy = (i % 36) * CW, (i // 36) * (H // 2); ti, au = T[i]
    base = np.array(R.choice({'cloth': CLOTH, 'leather': LEA, 'paper': PAP}[kind]), float) * (.94 + R.random() * .12); lum = base.mean()
    if kind == 'paper': t = 1 + (noise(w, h, 3, i) - .5) * .05; hh = np.full((h, w), .5) + (noise(w, h, 3, i) - .5) * .04; rough = np.full((h, w), .55 + R.random() * .15)
    else: q = R.choice(TX[kind]); x0, y0 = R.randrange(0, 480), R.randrange(0, 380); t = q[y0:y0 + h, x0:x0 + w]; hh = .5 + np.clip(t - 1, -.4, .4) * (.9 if kind == 'cloth' else .7); t = 1 + (t - 1) * (1.0 if kind == 'cloth' else 1.2); rough = np.full((h, w), .86 if kind == 'cloth' else .46 + R.random() * .12) - (t - 1) * .25
    img = base[None, None] * t[..., None]; big = noise(w, h, 60, i + 100); img *= (1 + (big[..., None] - .5) * (.10 if kind != 'leather' else .22)); gilt = np.zeros((h, w))
    # sunned back, darker joints
    x = np.linspace(-1, 1, w); img = img * (1 - .16 * np.abs(x) ** 5)[None, :, None] + (255 - img) * (.05 * (1 - x ** 2) * R.random())[None, :, None]
    art = Image.new('L', (w, AH), 0); g = ImageDraw.Draw(art); lay = 'gold' if kind == 'leather' or (R.random() < .5 and lum < 105) else 'ink'; ink = np.array(GOLD if lay == 'gold' else ((238, 230, 212) if lum < 125 else (46, 40, 36)), float); f = R.choice(SER if kind == 'leather' or R.random() < .6 else SAN); f2 = R.choice([f, R.choice(SAN), R.choice(SER)])
    y = 0; bands = []; label = None
    if kind == 'leather':
        n = R.choice((4, 5)); bands = [int(AH * (.10 + .80 * k / n)) for k in range(n + 1)][1:-1] if n == 5 else [int(AH * v) for v in (.17, .36, .62, .82)]
        for b in bands: hh[b - 9:b + 9] += (np.cos(np.linspace(-math.pi, math.pi, 18)) * .5 + .5)[:, None] * .5; img[b - 9:b + 9] *= (1 + .16 * np.sin(np.linspace(math.pi, -math.pi, 18)))[:, None, None] * 1.03
        for b in bands: g.line((4, b - 13, w - 4, b - 13), fill=220, width=2); g.line((4, b + 13, w - 4, b + 13), fill=220, width=2)
        g.line((4, 16, w - 4, 16), fill=230, width=3); g.line((4, 22, w - 4, 22), fill=160, width=1); g.line((4, AH - 18, w - 4, AH - 18), fill=230, width=3)
        ed = [0] + bands + [AH]; k = 1; label = (ed[k] + 17, ed[k + 1] - 17); c = np.array(R.choice([(70, 26, 24), (36, 40, 34), (40, 34, 44), (96, 60, 34)]), float)
        if R.random() < .7: img[label[0]:label[1], 5:-5] = c * t[label[0]:label[1], 5:-5, None]; g.rectangle((7, label[0] + 3, w - 8, label[1] - 3), outline=210, width=1)
        for a, b in zip(ed[2:-1], ed[3:]):                                         # a small ornament between the bands
            m = (a + b) // 2; r = 9 + R.random() * 4
            for q in range(4): an = q * math.pi / 2; g.line((w / 2, m, w / 2 + math.cos(an) * r, m + math.sin(an) * r), fill=190, width=2)
            g.ellipse((w / 2 - 3, m - 3, w / 2 + 3, m + 3), fill=230)
        words = ti.split(); s = 21
        while True:
            L = []; cur = ''
            for wd in words:
                if font(f, s).getlength((cur + ' ' + wd).strip()) > w - 24 and cur: L.append(cur); cur = wd
                else: cur = (cur + ' ' + wd).strip()
            L.append(cur)
            if max(font(f, s).getlength(q) for q in L) <= w - 22 and len(L) * s * 1.18 < label[1] - label[0] - 16 or s < 10: break
            s -= 1
        yy = (label[0] + label[1]) / 2 - len(L) * s * 1.18 / 2 + s * .5
        for q in L: g.text((w / 2, yy), q, font=font(f, s), fill=255, anchor='mm'); yy += s * 1.18
    else:
        v = R.random(); wt = Image.new('L', (AH, w), 0); q = ImageDraw.Draw(wt); s = R.choice((30, 34, 38, 42)); s = s if kind == 'cloth' else s + 4
        while font(f, s).getlength(ti) > AH * (.56 if au else .7): s -= 1
        a0 = AH * (.10 + R.random() * .06); q.text((a0, w / 2 - 1), ti, font=font(f, s), fill=255, anchor='lm'); s2 = max(17, int(s * .60)); q.text((AH * .905, w / 2), au, font=font(f2, s2), fill=225, anchor='rm'); art.paste(wt.rotate(-90, expand=True), (0, 0)); g = ImageDraw.Draw(art); z = R.random()
        if z < .30:
            for b in (.045, .955): g.line((5, AH * b, w - 5, AH * b), fill=235, width=3)
        elif z < .5:
            for b in (.04, .052, .948, .96): g.line((5, AH * b, w - 5, AH * b), fill=235, width=2)
        elif z < .62: g.rectangle((w * .30, AH * .945, w * .70, AH * .945 + w * .4 * .5), outline=235, width=2)
        if kind == 'paper':
            if R.random() < .4: c = np.array(R.choice(PAP), float) * .5 + base * .5; k = int(AH * R.choice((.045, .06, .955))); lo, hi = (0, k) if k < AH / 2 else (k, AH); img[lo:hi] = c * t[lo:hi, :, None]
            for _ in range(R.choice((0, 0, 1, 2))): xx = R.randrange(18, w - 18); al = (.10 + .30 * noise(1, h, 60, i * 9 + _))[:, 0, None]; img[:, xx] = img[:, xx] * (1 - al) + 236 * al; hh[:, xx:xx + 2] -= .10
    M = np.asarray(art, float) / 255; rub = np.clip(.62 + noise(w, AH, 7, i + 500) * .75 - .25 * np.abs(np.linspace(-1, 1, w))[None] ** 3, 0, 1) if kind != 'paper' else 1.0; M = M * rub; m3 = M[..., None]; shade = (1 + (t[:AH] - 1) * .4)[..., None]; img[:AH] = img[:AH] * (1 - m3) + ink * shade * m3
    if lay == 'gold': gilt[:AH] = M; rough[:AH] = rough[:AH] * (1 - M) + .34 * M; hh[:AH] -= .10 * M
    # wear at head and tail and on the joints
    e = np.minimum(np.arange(AH), AH - 1 - np.arange(AH)) / 13.0; wn = noise(w, AH, 2, i + 900) * .55 + noise(w, AH, 11, i + 300) * .45; wr = np.clip((1 - e)[:, None] * .9 + (wn - .62) * 1.1, 0, 1) * (.50 if kind != 'paper' else .30); wr = np.maximum(wr, np.clip((np.abs(x)[None] ** 18) * wn * .55, 0, 1)); wr = np.asarray(Image.fromarray((wr * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)), float) / 255; light = np.minimum(base * 1.0 + 62, 236) if kind != 'leather' else np.array((168, 126, 88.)); img[:AH] = img[:AH] * (1 - wr[..., None]) + light * wr[..., None]; gilt[:AH] *= 1 - wr; rough[:AH] = np.clip(rough[:AH] + wr * .15, 0, 1)
    col[oy:oy + h, ox:ox + w] = np.clip(img, 0, 255); dat[oy:oy + h, ox:ox + w, 0] = np.clip(rough, .2, 1) * 255; dat[oy:oy + h, ox:ox + w, 1] = np.clip(gilt, 0, 1) * 255; dat[oy:oy + h, ox:ox + w, 2] = np.clip(hh, 0, 1) * 255
    uv = lambda a, b, c, d: [round(a / W, 5), round(1 - d / H, 5), round(c / W, 5), round(1 - b / H, 5)]; D.append(dict(r=uv(ox + 1, oy + 1, ox + w - 1, oy + AH - 1), p=uv(ox + 6, oy + AH + 8, ox + w - 6, oy + h - 8), hard=int(kind != 'paper'), series=int(kind == 'leather' or (kind == 'cloth' and i % 3 == 0)), title=ti, by=au, kind=kind))
# the block of pages seen from above
pw = W - 36 * CW; l = RN.random(pw); l = np.convolve(l, [.25, .5, .25], 'same'); pg = np.array((222, 208, 180.))[None, None] * (.80 + .24 * l)[None, :, None] * (1 + (noise(pw, H, 90, 5) - .5) * .16)[..., None]; col[:, 36 * CW:] = np.clip(pg, 0, 255); dat[:, 36 * CW:, 0] = 235; dat[:, 36 * CW:, 2] = (l * 160 + 40).astype(np.uint8)[None]
Image.fromarray(col).save(O + 'spines_c.png'); Image.fromarray(dat).save(O + 'spines_d.png'); json.dump(dict(designs=D, pages=[(36 * CW + 3) / W, .02, 1 - 3 / W, .98]), open(O + 'spines.json', 'w')); Image.fromarray(col[:1010]).resize((2048, 505), Image.LANCZOS).save(O + 'view.png'); Image.fromarray(col[1024:1024 + 1010, 1000:2300]).save(O + 'view2.png'); print(len(D))
