"""raw bakes -> light maps for the web. usage: lm.py <size> (needs LD_LIBRARY_PATH to libtbb for the denoiser)"""
import numpy as np, sys, os, json
from PIL import Image
import oidn
O = '/tmp/lib/out/'; S = int(sys.argv[1]); OUTS = {'sky': 2048, 'sun': 1024, 'A': 1024, 'B': 1024, 'C': 1024}
dev = oidn.NewDevice(); oidn.CommitDevice(dev)
def denoise(a):
    a = np.ascontiguousarray(a, np.float32); r = np.zeros_like(a); f = oidn.NewFilter(dev, 'RTLightmap'); oidn.SetSharedFilterImage(f, 'color', a, oidn.FORMAT_FLOAT3, a.shape[1], a.shape[0]); oidn.SetSharedFilterImage(f, 'output', r, oidn.FORMAT_FLOAT3, a.shape[1], a.shape[0]); oidn.CommitFilter(f); oidn.ExecuteFilter(f); e = oidn.GetDeviceError(dev); oidn.ReleaseFilter(f)
    if e and e[0]: print(e)
    return r
def dilate(a, m, n):
    a = a.copy(); m = m.copy()
    for _ in range(n):
        s = np.zeros_like(a); c = np.zeros(m.shape, np.float32)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if dx or dy: q = np.roll(m, (dy, dx), (0, 1)); s += np.roll(a, (dy, dx), (0, 1)) * q[..., None]; c += q
        k = (~m) & (c > 0); a[k] = s[k] / c[k][:, None]; m = m | k
    return a
meta = {}
for g in (0, 1, 2):
    lam = []
    for w in ('sky', 'sun', 'A', 'B', 'C'):
        S = 2048 if w == 'sky' and os.path.exists(f'{O}raw_sky_{g}_2048.npy') else int(sys.argv[1]); f = f'{O}raw_{w}_{g}_{S}.npy'
        if not os.path.exists(f): lam.append(None) if w in 'ABC' else None; continue
        a = np.load(f)[::-1]; m = np.asarray(Image.open(f'{O}cov_{g}.png').resize((S, S), Image.BOX)) > 60; a = dilate(a, m, 6); a = denoise(a); a = dilate(np.where(m[..., None], a, 0), m, 6); t = OUTS[w]
        while a.shape[0] > t: a = (a[::2, ::2] + a[1::2, ::2] + a[::2, 1::2] + a[1::2, 1::2]) / 4
        if w in ('sky', 'sun'):
            k = float(np.percentile(a[a.sum(-1) > 1e-5], 99.93)); e = np.sqrt(np.clip(a / k, 0, 1)); rng = np.random.default_rng(1); e = e * 255 + rng.random(e.shape[:2] + (1,)) - .5; Image.fromarray(np.clip(np.round(e), 0, 255).astype(np.uint8)).save(f'{O}lm_{w}_{g}.png'); meta[f'{w}{g}'] = k; print(w, g, 'max', round(k, 3), 'mean', round(float(a[a > 0].mean()), 4))
        else: lam.append(a @ np.array([.3, .5, .2]))
    if any(x is not None for x in lam):
        n = next(x for x in lam if x is not None).shape; L = np.stack([x if x is not None else np.zeros(n) for x in lam], -1); k = np.array([max(1e-6, np.percentile(L[..., i][L[..., i] > 0], 99.9)) if (L[..., i] > 0).any() else 1 for i in range(3)]); e = np.sqrt(np.clip(L / k, 0, 1)) * 255 + np.random.default_rng(2).random(n + (1,)) - .5; Image.fromarray(np.clip(np.round(e), 0, 255).astype(np.uint8)).save(f'{O}lm_lamp_{g}.png'); meta[f'lamp{g}'] = k.tolist(); print('lamps', g, k)
json.dump(meta, open(O + 'lm.json', 'w'))
