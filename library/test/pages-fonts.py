# Makes library/web/fonts.js: five static cuts of Literata (OFL), subset to Latin, old-style figures as the default figures.
# Source: github.com/google/fonts/tree/main/ofl/literata (version 3.103). python3 pages-fonts.py <folder with L.ttf and LI.ttf>
import base64, io, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.subset import Subsetter, Options
SRC = sys.argv[1]
UNI = list(range(0x20, 0x7f)) + list(range(0xa0, 0x100)) + [0x131, 0x141, 0x142, 0x152, 0x153, 0x15a, 0x15b, 0x160, 0x161, 0x17d, 0x17e, 0x2009, 0x200a, 0x2013, 0x2014, 0x2018, 0x2019, 0x201a, 0x201c, 0x201d, 0x201e, 0x2020, 0x2022, 0x2026, 0x2032, 0x2033, 0x2039, 0x203a, 0x2044, 0x2116, 0x2122, 0x2190, 0x2191, 0x2192, 0x2193, 0x2212, 0x221e, 0x2248, 0x2264, 0x2265]
FACES = [('Library Text', 'L', 12, 400, 'normal'), ('Library Text', 'LI', 12, 400, 'italic'), ('Library Text', 'L', 12, 620, 'normal'), ('Library Display', 'L', 60, 380, 'normal'), ('Library Display', 'LI', 60, 380, 'italic')]
out, tot = [], 0
for fam, src, opsz, wght, style in FACES:
    f = TTFont(f'{SRC}/{src}.ttf'); f = instantiateVariableFont(f, {'opsz': opsz, 'wght': wght}, inplace=False)
    order = set(f.getGlyphOrder()); D = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']
    for t in f['cmap'].tables:
        for i, d in enumerate(D):
            if 0x30 + i in t.cmap and d + '.osf' in order: t.cmap[0x30 + i] = d + '.osf'
    o = Options(); o.layout_features = ['kern', 'liga', 'ccmp', 'mark', 'locl']; o.flavor = 'woff2'; o.hinting = False; o.name_IDs = [0, 1, 2, 5, 13, 14]; o.notdef_outline = True; o.desubroutinize = True
    s = Subsetter(o); s.populate(unicodes=UNI); s.subset(f); f.flavor = 'woff2'; b = io.BytesIO(); f.save(b); b = b.getvalue(); tot += len(b)
    w = 600 if wght > 500 else 400; out.append((fam, w, style, base64.b64encode(b).decode())); print(fam, w, style, len(b))
js = '''// Literata, (c) 2017 The Literata Project Authors (https://github.com/googlefonts/literata), SIL Open Font License 1.1.
// Five static cuts, subset to Latin, with old-style figures as default. Made by library/test/pages-fonts.py.
export const FONTS = [
''' + ''.join("  { family: '%s', weight: '%d', style: '%s', data: '%s' },\n" % x for x in out) + '''];
let ready = null;
// Adds the faces to the document and waits until all of them can be used on a canvas. Safe to call more than once.
export function loadLibraryFonts(doc) {
  doc = doc || document;
  return ready || (ready = Promise.all(FONTS.map(f => {
    const bin = atob(f.data), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    const face = new FontFace(f.family, u.buffer, { weight: f.weight, style: f.style }); doc.fonts.add(face); return face.load();
  })).then(() => true, () => false));
}
'''
open('/home/user/unstable/library/web/fonts.js', 'w').write(js); print('total', tot, 'js', len(js))
