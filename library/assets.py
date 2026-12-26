"""textures for the web: webp, packed normal (r, g) + roughness (b); diffuse alpha = metal for scanned models"""
import numpy as np, json, os, sys
from PIL import Image, ImageFilter
A = '/tmp/lib/a/'; O = '/tmp/lib/out/'; D = '/tmp/lib/dev/a/'; os.makedirs(D, exist_ok=True); only = sys.argv[1:]
def sv(im, n, q): im.save(D + n + '.webp', quality=q, method=6)
def L(f, s, mode='RGB'): return Image.open(f).convert(mode).resize((s, s), Image.LANCZOS)
def nr(nor, rough, s, ch=None):
    n = np.asarray(L(nor, s), float); r = np.asarray(Image.open(rough).convert('RGB').resize((s, s), Image.LANCZOS), float); return Image.fromarray(np.stack([n[..., 0], n[..., 1], r[..., 1 if ch is None else ch]], -1).astype(np.uint8))
def tex():
    T = A + 't/'
    sv(L(T + 'oak_veneer_01/Diffuse.jpg', 2048), 'oak_c', 84); sv(nr(T + 'oak_veneer_01/nor_gl.jpg', T + 'oak_veneer_01/arm.jpg', 1024), 'oak_n', 88); sv(L(T + 'european_walnut_veneer_04/Diffuse.jpg', 1024), 'walnut_c', 80); sv(nr(T + 'beige_wall_001/nor_gl.jpg', T + 'beige_wall_001/arm.jpg', 1024), 'plaster_n', 78)
    for n, k, s in (('hessian_380', 'linen', 768), ('knitted_fleece', 'knit', 768), ('poly_wool_herringbone', 'rug', 768), ('leather_white', 'leather', 1024), ('rough_linen', 'cloth', 1024)): sv(L(T + n + '/Diffuse.jpg', s), k + '_c', 80); sv(nr(T + n + '/nor_gl.jpg', T + n + '/arm.jpg', s), k + '_n', 84)
    sv(Image.open(O + 'spines_c.png').convert('RGB'), 'spines_c', 84); d = Image.open(O + 'spines_d.png').convert('RGB').resize((2048, 1024), Image.LANCZOS); a = np.asarray(d, float); h = np.asarray(d.split()[2].filter(ImageFilter.GaussianBlur(.6)), float) / 255; gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)); gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)); sv(d, 'spines_d', 86)
def models():
    J = json.load(open(O + 'room.json'))['models']
    for k, t in J.items():
        n = k[2:]; big = 'lounge' in n; s = 1024 if big else 512; leaf = any(x in n for x in ('leaves', 'calathea', 'fern', 'glass')); f = lambda x: A + 'm/' + t[x]
        if 'diff' in t:
            im = Image.open(f('diff')); c = im.convert('RGB').resize((s, s), Image.LANCZOS); al = None
            if leaf and 'glass' not in n: src = Image.open(f('alpha')).convert('L') if 'alpha' in t else im.convert('RGBA').split()[3]; al = src.resize((s, s), Image.LANCZOS)
            elif 'arm' in t: al = Image.open(f('arm')).convert('RGB').resize((s, s), Image.LANCZOS).split()[2]; al = None if max(al.getdata()) < 40 else al
            if al is not None: c = c.convert('RGBA'); c.putalpha(al)
            sv(c, 'm_' + n + '_c', 82)
        if 'nor' in t: sv(nr(f('nor'), f('arm'), s) if 'arm' in t else L(f('nor'), s), 'm_' + n + '_n', 86)
def light():
    for g in (0, 1, 2):
        for w, q in (('sky', 90), ('sun', 88), ('lamp', 92)):
            f = f'{O}lm_{w}_{g}.png'
            if os.path.exists(f): sv(Image.open(f), f'lm_{w}_{g}', q)
def outside():
    """the park: the part of the panorama that can be seen through the windows, a little out of focus. value = sqrt(light / 8)"""
    import imageio.v3 as iio
if not only or 'tex' in only: tex()
if not only or 'models' in only: models()
if not only or 'light' in only: light()
print(sum(os.path.getsize(D + f) for f in os.listdir(D)) // 1024, 'KB', sorted(((os.path.getsize(D + f) // 1024, f) for f in os.listdir(D)), reverse=True)[:14])
