# the icon of the installed game: the U of the logo, built from real blocks in front of obsidian. python3 -I icon.py TEXTURES OUTDIR
import sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageChops
TEX, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
B = 16 * 6; S = 1024; U = ['##..##'] * 5 + ['######', '.####.']
ROW = ['light_blue_concrete', 'light_blue_concrete', 'blue_concrete', 'purple_concrete', 'purple_concrete', 'magenta_concrete', 'magenta_concrete']
tex = lambda n: Image.open(os.path.join(TEX, 'block', n + '.png')).convert('RGB').crop((0, 0, 16, 16))
up = lambda im, k: im.resize((im.width * k, im.height * k), Image.NEAREST)
def icon(size, scale=1.0):
    im = Image.new('RGB', (S, S), (10, 5, 18)); b = up(tex('obsidian'), 8)                    # the wall: obsidian, here and there a crying one
    for y in range(0, S, 128):
        for x in range(0, S, 128): im.paste(up(tex('crying_obsidian'), 8) if (x // 128 * 5 + y // 128 * 3) % 7 == 1 else b, (x, y))
    im = ImageEnhance.Brightness(im).enhance(.62); glow = Image.new('L', (S, S), 0); ImageDraw.Draw(glow).ellipse((150, 120, S - 150, S - 120), fill=150); glow = glow.filter(ImageFilter.GaussianBlur(150)); im = Image.composite(Image.blend(im, Image.new('RGB', (S, S), (120, 60, 220)), .42), im, glow)
    k = B * scale; b1 = int(round(k)); w, h = 6 * b1, 7 * b1; dep = int(b1 * .42); x0, y0 = (S - w - dep) // 2, (S - h - dep) // 2; cells = [(c, r) for r, row in enumerate(U) for c, q in enumerate(row) if q == '#']; has = set(cells)
    sh = Image.new('L', (S, S), 0); d = ImageDraw.Draw(sh)
    for c, r in cells: d.rectangle((x0 + c * b1 + dep, y0 + r * b1 + dep + 14, x0 + (c + 1) * b1 + dep + 14, y0 + (r + 1) * b1 + dep + 34), fill=190)
    im = Image.composite(Image.new('RGB', (S, S), (4, 1, 8)), im, sh.filter(ImageFilter.GaussianBlur(20)))
    T = {n: tex(n).resize((b1, b1), Image.NEAREST) for n in set(ROW)}
    for z in range(dep, 0, -2):
        for c, r in cells: im.paste(ImageEnhance.Brightness(T[ROW[r]]).enhance(.38), (x0 + c * b1 + z, y0 + r * b1 + z))
    e = max(5, b1 // 14)
    for c, r in cells:
        X, Y = x0 + c * b1, y0 + r * b1; im.paste(ImageEnhance.Brightness(T[ROW[r]]).enhance(1.16), (X, Y)); o = Image.new('RGBA', (b1, b1), (0, 0, 0, 0)); d = ImageDraw.Draw(o)
        if (c, r - 1) not in has: d.rectangle((0, 0, b1, e), fill=(255, 255, 255, 120))
        if (c - 1, r) not in has: d.rectangle((0, 0, e, b1), fill=(255, 255, 255, 90))
        if (c, r + 1) not in has: d.rectangle((0, b1 - e, b1, b1), fill=(0, 0, 0, 90))
        if (c + 1, r) not in has: d.rectangle((b1 - e, 0, b1, b1), fill=(0, 0, 0, 70))
        im.paste(o, (X, Y), o)
    return im.resize((size, size), Image.LANCZOS)
for n, size, sc in [('icon-180', 180, 1), ('icon-192', 192, 1), ('icon-512', 512, 1), ('icon-512-mask', 512, .82), ('icon-32', 32, 1.12)]: icon(size, sc).save(os.path.join(OUT, n + '.png'), optimize=True)
