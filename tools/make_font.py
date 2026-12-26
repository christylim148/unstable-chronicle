# Builds assets/ui/pixel.woff2 from the vanilla bitmap font (textures/font/ascii.png). One font pixel = 1/8 em, so sizes that are multiples of 8 are crisp.
# Usage: python3 tools/make_font.py <textures_dir>
import sys, os
from PIL import Image
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
T = sys.argv[1]; OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'assets', 'ui', 'pixel.woff2')
im = Image.open(os.path.join(T, 'font/ascii.png')).convert('RGBA'); U = 128
ROWS = {2: " !\"#$%&'()*+,-./", 3: "0123456789:;<=>?", 4: "@ABCDEFGHIJKLMNO", 5: "PQRSTUVWXYZ[\\]^_", 6: "`abcdefghijklmno", 7: "pqrstuvwxyz{|}~\0"}
G = {}
for r, s in ROWS.items():
    for c, ch in enumerate(s):
        if ch in '\0 ': continue
        G[ch] = [[im.getpixel((c * 8 + x, r * 8 + y))[3] > 0 for x in range(8)] for y in range(8)]
def art(s): L = s.split('|'); return [[(x < len(L[y]) and L[y][x] == '#') if y < len(L) else False for x in range(8)] for y in range(8)]
G['\u2192'] = art('...#|....#|######|....#|...#'.replace('|', '|', 1)); G['\u2190'] = art('..#|.#|######|.#|..#'); G['\u2191'] = art('..#|.###|#.#.#|..#|..#|..#|..#'); G['\u2193'] = art('..#|..#|..#|..#|#.#.#|.###|..#')
for k in ('\u2192', '\u2190'): G[k] = [[False] * 8] + G[k][:7]
G['\u00d7'] = art('|#...#|.#.#|..#|.#.#|#...#'); G['\u221e'] = art('||.##.##|#..#..#|#..#..#|.##.##'); G['\u25b6'] = art('#|##|###|####|###|##|#'); G['\u25a0'] = art('||####|####|####|####'); G['\u2713'] = art('|.....#|....#|#..#|.##|..#'); G['\u2026'] = art('||||||#.#.#'); G['\u00b7'] = art('|||#')
G['\u2019'] = G["'"]; G['\u2018'] = G["'"]; G['\u201c'] = G['"']; G['\u201d'] = G['"']; G['\u2013'] = G['-']; G['\u2014'] = art('|||######'); G['\u2212'] = G['-']; G['\u00a9'] = art('.####|#....#|#.##.#|#.#..#|#.##.#|#....#|.####')
def loops(b):
    # boundary edges, filled on the left-hand side, chained into closed outlines
    E = {}
    f = lambda x, y: 0 <= x < 8 and 0 <= y < 8 and b[y][x]
    for y in range(8):
        for x in range(8):
            if not f(x, y): continue
            if not f(x, y - 1): E.setdefault((x, y), []).append((x + 1, y))
            if not f(x + 1, y): E.setdefault((x + 1, y), []).append((x + 1, y + 1))
            if not f(x, y + 1): E.setdefault((x + 1, y + 1), []).append((x, y + 1))
            if not f(x - 1, y): E.setdefault((x, y + 1), []).append((x, y))
    out = []
    while E:
        s = next(iter(E)); p = s; path = []; d = None
        while True:
            opts = E[p]; q = opts[0]
            if len(opts) > 1 and d: q = max(opts, key=lambda o: d[0] * (o[1] - p[1]) - d[1] * (o[0] - p[0]))   # corners that touch: turn right, keep shapes apart
            opts.remove(q);  nd = (q[0] - p[0], q[1] - p[1])
            if not opts: del E[p]
            if nd != d: path.append(p)
            d = nd; p = q
            if p == s: break
        out.append(path)
    return out
names, glyphs, metrics, cmap = ['.notdef', 'space'], {}, {}, {32: 'space', 0xA0: 'space'}
pen = TTGlyphPen(None); glyphs['.notdef'] = pen.glyph(); metrics['.notdef'] = (6 * U, 0); glyphs['space'] = TTGlyphPen(None).glyph(); metrics['space'] = (4 * U, 0)
for ch, b in G.items():
    n = 'u%04X' % ord(ch); pen = TTGlyphPen(None)
    for path in loops(b):
        pts = [(x * U, (7 - y) * U) for x, y in path]; pen.moveTo(pts[0]); [pen.lineTo(p) for p in pts[1:]]; pen.closePath()
    w = max((x for row in b for x, v in enumerate(row) if v), default=2) + 2
    names.append(n); glyphs[n] = pen.glyph(); metrics[n] = (w * U, min((x for row in b for x, v in enumerate(row) if v), default=0) * U); cmap[ord(ch)] = n
fb = FontBuilder(8 * U, isTTF=True); fb.setupGlyphOrder(names); fb.setupCharacterMap(cmap); fb.setupGlyf(glyphs); fb.setupHorizontalMetrics(metrics); fb.setupHorizontalHeader(ascent=8 * U, descent=-2 * U)
fb.setupNameTable({'familyName': 'UPix', 'styleName': 'Regular'}); fb.setupOS2(sTypoAscender=8 * U, sTypoDescender=-2 * U, usWinAscent=8 * U, usWinDescent=2 * U); fb.setupPost(); fb.font.flavor = 'woff2'; fb.save(OUT); print(len(names), 'glyphs', os.path.getsize(OUT), 'bytes')
