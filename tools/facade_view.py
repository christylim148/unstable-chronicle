# contact sheet: reference left, block layout right. python3 -I facade_view.py textures refs specs facades out.png names...
import sys, json, os
from PIL import Image, ImageDraw
tex, refs, spec, fd, out = sys.argv[1:6]; S = json.load(open(spec)); N = sys.argv[6:] or list(S); w = 480; h = 300; n = 2
G = (0x91, 0xBD, 0x59); L = (0x77, 0xAB, 0x2F); TI = {'oak_leaves': L, 'jungle_leaves': (0x30, 0xBB, 0x0B), 'spruce_leaves': (0x61, 0x99, 0x61), 'dark_oak_leaves': L, 'mangrove_leaves': (0x92, 0xC6, 0x48), 'grass_block_top': G, 'water': (0x3F, 0x76, 0xE4)}
def tile(n, px):
    if n == 'X': return Image.new('RGBA', (px, px))
    f = {'water': 'water_still', 'lava': 'lava_still'}.get(n, n); im = Image.open(f'{tex}/block/{f}.png').convert('RGBA'); im = im.crop((0, 0, im.width, im.width))
    if n in TI: r, g, b, a = im.split(); t = TI[n]; im = Image.merge('RGBA', [c.point(lambda v, k=k: v * k // 255) for c, k in zip((r, g, b), t)] + [a])
    return im.resize((px, px), Image.NEAREST if px >= 16 else Image.BOX)
sh = Image.new('RGB', (n * 2 * w, ((len(N) + n - 1) // n) * h), (30, 30, 30))
for i, k in enumerate(N):
    X, Y = (i % n) * 2 * w, (i // n) * h; s = S[k]; im = Image.open(os.path.join(refs, s['img'])).convert('RGB'); x0, y0, x1, y1 = s.get('box', [0, 0, 1, 1]); im = im.crop((int(x0 * im.width), int(y0 * im.height), int(x1 * im.width), int(y1 * im.height))); im.thumbnail((w - 4, h - 4)); sh.paste(im, (X, Y))
    F = json.load(open(f'{fd}/{k}.json')); px = 16; T = [tile(p, px) for p in F['pal']]; c = Image.new('RGBA', (F['w'] * px, F['h'] * px), (120, 175, 245, 255)); ab = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
    for r, row in enumerate(F['rows']):
        for x, ch in enumerate(row):
            if ch != '.': t = T[ab.index(ch)]; c.paste(t, (x * px, r * px), t)
    c = c.convert('RGB'); c.thumbnail((w - 4, h - 4), Image.LANCZOS); sh.paste(c, (X + w, Y)); ImageDraw.Draw(sh).text((X + 4, Y + 2), k, fill='yellow')
sh.save(out)
