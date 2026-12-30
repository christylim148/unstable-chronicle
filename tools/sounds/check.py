# is what comes out what was written? chords, beats, loudness. python check.py FOLDER OTHER_FOLDER
import sys, glob, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from samples import *
D = sys.argv[1]
def chroma(d, a, b):
    x = d[int(a * SR):int(b * SR)].mean(1); X = np.abs(np.fft.rfft(x * np.hanning(len(x)), 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1 / SR); c = {}
    pk = [i for i in range(300, len(X) - 1) if X[i] > X[i - 1] and X[i] >= X[i + 1] and 45 < f[i] < 1100]; pk.sort(key=lambda i: -X[i]); r = []
    for i in pk[:14]:
        m = midi(f[i]); r.append((name(m), round(float(X[i] / X[pk[0]]), 2)))
    return r
for n, w in (('rkwin', ((.55, .95), (1.7, 2.8))), ('rklose', ((.15, .55), (.75, 1.15), (1.6, 2.6))), ('rkup', ((1.8, 3),)), ('rkfound', ((.8, 1.1),)), ('rkround1', ((.3, .55),))):
    d = load(f'{D}/{n}.mp3')
    for a, b in w: print(n, f'{a}-{b}:', ' '.join(f'{x}({y})' for x, y in chroma(d, a, b)))
for n in ('rkwin', 'rkup', 'rkfound', 'rkcheer', 'rkpop'):
    d = np.abs(load(f'{D}/{n}.mp3')).max(1); w = SR // 200; e = np.array([d[i:i + w].max() for i in range(0, len(d) - w, w)]); r = [i * .005 for i in range(3, len(e)) if e[i] > .25 and e[i] > 1.8 * e[max(0, i - 4):i - 1].max() + .02]; o = [t for k, t in enumerate(r) if k == 0 or t - r[k - 1] > .03]; print(n, 'hits at', [round(t, 2) for t in o][:12])
def lufs(p): s = subprocess.run(['ffmpeg', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr; import re; I = re.findall(r'M:\s*(-?[\d.]+)', s); P = re.findall(r'Peak:\s*(-?[\d.]+)', s); return max(map(float, I)) if I else None, P[-1] if P else None
for p in sorted(glob.glob(D + '/*.mp3')) + [f'{sys.argv[2]}/{x}.mp3' for x in ('levelup', 'win', 'lose', 'raidhorn', 'click', 'orb', 'totem') if os.path.exists(f'{sys.argv[2]}/{x}.mp3')]: print(os.path.basename(p)[:-4], 'loudest moment %s LUFS, peak %s dB' % lufs(p), end=' | ')
print()
