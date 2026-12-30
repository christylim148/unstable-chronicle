# reads the recordings and measures them: attack, pitch, loudness
import numpy as np, subprocess, os
from scipy.io import wavfile
from scipy.signal import resample_poly
SR = 48000; V = os.environ.get('VSCO', '/tmp/cc0/vsco') + '/'; B = os.environ.get('CC0', '/tmp/cc0') + '/'
def load(p):
    if p.endswith('.wav'):
        try:
            r, d = wavfile.read(p); f = {'int16': 32768., 'int32': 2147483648., 'uint8': 128.}.get(d.dtype.name, 1.); d = d.astype(np.float64) / f
        except Exception: r, d = None, None
        if d is not None:
            if d.ndim == 1: d = np.stack([d, d], 1)
            return resample_poly(d[:, :2], SR // np.gcd(SR, r), r // np.gcd(SR, r)) if r != SR else d[:, :2]
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def onset(d, k=.12):
    e = np.abs(d).max(1); w = 96; e = np.convolve(e, np.ones(w) / w, 'same'); return int(np.argmax(e > k * e.max()))
def f0(d, a=.15, n=.35, lo=40, hi=1400):
    o = onset(d); x = d[o + int(a * SR):o + int((a + n) * SR)].mean(1)
    if len(x) < 4000: return 0
    x = x - x.mean(); X = np.fft.rfft(x * np.hanning(len(x)), 1 << 17); ac = np.fft.irfft(np.abs(X) ** 2)[:SR // lo]; L = SR // hi; m = ac[L:].max(); i = L
    while i < len(ac) - 1 and not (ac[i] > .86 * m and ac[i] >= ac[i - 1] and ac[i] >= ac[i + 1]): i += 1
    if i >= len(ac) - 1: return 0
    y0, y1, y2 = ac[i - 1:i + 2]; return SR / (i + .5 * (y0 - y2) / (y0 - 2 * y1 + y2))
NN = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def midi(f): return 69 + 12 * np.log2(f / 440) if f > 0 else 0
def name(m): r = int(round(m)); return NN[r % 12] + str(r // 12 - 1) + f'{100 * (m - r):+.0f}'
def db(x): return 20 * np.log10(np.abs(x).max() + 1e-9)
