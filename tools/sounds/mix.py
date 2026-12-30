# The sounds of ranked games, put together from real recordings (all CC0 1.0). Nothing is synthesized: every note is one of the recorded notes, at most two semitones away from how it was played.
#   VSCO 2 Community Edition, Versilian Studios: trumpet, horn, trombone, tuba, timpani, drums, cymbals, gong, glockenspiel, bell tree
#   BigSoundBank, Joseph Sardin: crowd, applause, cork, firecracker, whoosh, ice, paper      Kenney, Casino Audio: cards
# python mix.py OUT   (VSCO = folder of the orchestra, CC0 = folder with bsb/ and k/)
import sys, glob, warnings, subprocess, os; warnings.filterwarnings('ignore'); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from samples import *
from functools import lru_cache
from concurrent.futures import ProcessPoolExecutor
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/user/unstable/assets/snd_ranked'
SEMI = {n: i for i, n in enumerate(NN)}; SEMI.update({'Db': 1, 'Eb': 3, 'Gb': 6, 'Ab': 8, 'Bb': 10})
def M(s): i = 2 if s[1] in '#b' else 1; return SEMI[s[:i]] + 12 * (int(s[i:]) + 1)
# instrument: files (in this library the numbers of the octaves are one lower than usual), where it sits, loudness
INS = {'tp': ('Brass/Trumpet/susvib/Sum_SHTrumpet_susvib_{}_v2_rr1.wav', .22, 0), 'tps': ('Brass/Trumpet/stac/Sum_SHTrumpet_stac_{}_v3_rr1.wav', .22, 0), 'hn': ('Brass/F Horn/sus/MOHorn_sus_{}_v3_1.wav', -.38, 0), 'hns': ('Brass/F Horn/stac/MOHorn_stac_{}_v3_rr1.wav', -.38, 0),
       'hnp': ('Brass/F Horn/sus/MOHorn_sus_{}_v2_1.wav', -.3, 0), 'tb': ('Brass/Tenor Trombone/sus/tenortbn_sus_{}_v3_1.wav', .36, 0), 'tbp': ('Brass/Tenor Trombone/sus/tenortbn_sus_{}_v2_1.wav', .3, 0), 'tbs': ('Brass/Tenor Trombone/stac/tenortbn_stac_{}_v3_rr1.wav', .36, 0), 'tu': ('Brass/Tuba/sus/Tuba3_sus_{}_v3_rr1_Mid.wav', .1, 0), 'tup': ('Brass/Tuba/sus/Tuba3_sus_{}_v1_rr1_Mid.wav', .1, 0)}
@lru_cache(None)
def files(ins):
    a, b = INS[ins][0].split('{}'); r = []
    for p in glob.glob(glob.escape(V + a) + '*' + glob.escape(b)): n = p[len(V + a):len(p) - len(b)]; r.append((M(n) + 12, p))
    return sorted(r)
@lru_cache(None)
def wav(p): return load(p)
def rms(d, o): x = d[o:o + int(.35 * SR)]; return np.sqrt((x ** 2).mean()) + 1e-9
@lru_cache(None)
def tone(ins, m):
    s, p = min(files(ins), key=lambda q: (abs(q[0] - m), q[0])); d = wav(p); f = midi(f0(d, .12, .3)); real = f if abs(f - s) < .5 else s; r = 2 ** ((m - real) / 12)   # a few cents of the player are taken out as well
    if abs(m - s) > 2: print('  far away:', ins, m, s)
    n = int(len(d) / r); x = np.arange(n) * r; d = np.stack([np.interp(x, np.arange(len(d)), d[:, c]) for c in (0, 1)], 1); o = onset(d); return d / rms(d, o) * .1, o
class Mix:
    def __init__(s, sec): s.a = np.zeros((int(sec * SR), 2))
    def put(s, d, t, g=0, pan=0, o=0):
        d = d[max(0, o - 60):] * 10 ** (g / 20); d = d * np.array([min(1, 1 - pan), min(1, 1 + pan)]); i = int(t * SR); n = min(len(d), len(s.a) - i)
        if n > 0: s.a[i:i + n] += d[:n]
    def note(s, ins, names, t, dur, g=0, rel=.16):
        for k, nm in enumerate(names.split()):
            d, o = tone(ins, M(nm)); d = d[max(0, o - 60):]; n = min(len(d), int((dur + rel) * SR)); d = d[:n].copy(); r = min(n, int(rel * SR)); d[n - r:] *= np.cos(np.linspace(0, np.pi / 2, r))[:, None] ** 2; s.put(d, t + .004 * k, g + INS[ins][2], INS[ins][1] + .05 * k)
    def hit(s, p, t, g=0, pan=0, at=None, cut=None, fade=.3, rate=1, frm=0):
        d = wav(p if p[0] == '/' else V + 'Percussion/' + p) ; d = d[int(frm * SR):]
        if rate != 1: x = np.arange(int(len(d) / rate)) * rate; d = np.stack([np.interp(x, np.arange(len(d)), d[:, c]) for c in (0, 1)], 1)
        o = onset(d) if at is None else 0
        if at is not None: t -= at / rate          # `at`: where in the recording the moment is that has to fall on t
        if t < 0: d = d[int(-t * SR):]; t = 0
        d = d / np.abs(d).max(); d = d[max(0, o - 60):]
        if cut: n = min(len(d), int(cut * SR)); d = d[:n].copy(); r = min(n, int(fade * SR)); d[n - r:] *= np.cos(np.linspace(0, np.pi / 2, r))[:, None] ** 2
        s.put(d, t, g, pan)
    def save(s, name, peak=-1.2, fade=.4, rate='112k'):
        a = s.a; r = int(fade * SR); a[-r:] *= np.cos(np.linspace(0, np.pi / 2, r))[:, None] ** 2; a = a - a.mean(0); p = np.abs(a).max(); k = 10 ** (peak / 20) / np.percentile(np.abs(a).max(1), 99.93)   # only the very tips of the drum hits are rounded off
        a = np.tanh(a * k / 1.02) * 1.02 if p * k > 1 else a * k; a = np.clip(a, -.985, .985); os.makedirs(OUT, exist_ok=True); f = f'{OUT}/{name}.mp3'
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', rate, '-map_metadata', '-1', f], input=a.astype(np.float32).tobytes(), check=True); return name, len(a) / SR, os.path.getsize(f) // 1024
BD, CR, CS = 'BDrumNewhit_v7_rr1_Sum.wav', 'cymbal-crash1_ff_rr2.wav', 'cymbal-crashshort_v1.wav'; TB, TF = 'Timpani/Timpani2_Hit_v4_rr1_Sum.wav', 'Timpani/Timpani4_Hit_v4_rr1_Sum.wav'; BS = B + 'bsb/%s.ogg'
CARD = sorted(glob.glob(B + 'k/casino-audio/**/card-slide-*.ogg', recursive=True))
def rkwin():   # victory: three calls of the trumpets, then the whole brass in B flat, a short step up, and the long last chord. The two big moments are at .45 and 1.35 s
    m = Mix(4.4)
    for i, t in enumerate((0, .15, .30)): m.note('tps', 'F4 Bb4', t, .1, -5 + 1.5 * i, .1); m.note('hns', 'D4', t, .1, -8 + 1.5 * i, .1)
    m.note('tp', 'D5 Bb4 F4', .45, .5, -2); m.note('hn', 'F3 Bb3', .45, .5, -4); m.note('tb', 'Bb2 F3', .45, .5, -3); m.note('tu', 'Bb1', .45, .5, -3); m.hit(TB, .45, -5, -.1, cut=1.2); m.hit(BD, .45, -5, 0, cut=1.2); m.hit(CR, .45, -13, .15, cut=1.3, fade=.9)
    for t, a, g in ((1.05, 'C5 A4 F4', -4), (1.20, 'Eb5 C5 A4', -3)): m.note('tps', a, t, .1, g, .1); m.note('tbs', 'F3 C3', t, .1, g - 2, .1)
    m.hit(TF, 1.05, -10, -.1, cut=.5); m.hit(TF, 1.2, -8, -.1, cut=.5); m.hit('susCymb1-cresc-Short_v1.wav', 1.35, -13, -.2, at=1.45, cut=1.45, fade=.08)
    m.note('tp', 'F5 D5 Bb4', 1.35, 1.9, -1, .7); m.note('hn', 'D4 Bb3 F3', 1.35, 1.9, -3.5, .7); m.note('tb', 'F3 D3 Bb2', 1.35, 1.9, -3, .7); m.note('tu', 'Bb1 Bb2', 1.35, 1.9, -3, .7)
    m.hit(TB, 1.35, -2, -.1, cut=3); m.hit(BD, 1.35, -2, 0, cut=2.6); m.hit(CR, 1.35, -7.5, .15, cut=3, fade=2.2); m.hit('BellTree_Stroke3_v1_Sum.wav', 1.42, -17, .3, cut=2.8, fade=1.5); return m.save('rkwin', fade=.8)
def rklose():  # defeat: soft horns and low brass step down to G minor, a quiet gong under the last note
    m = Mix(4.2); m.note('hnp', 'Bb3 G3', 0, .55, -4, .2); m.note('tbp', 'D3', 0, .55, -8, .2); m.note('hnp', 'A3 F#3', .62, .55, -4, .2); m.note('tbp', 'D3', .62, .55, -8, .2)
    m.note('hnp', 'G3 D3', 1.24, 1.7, -2, 1.1); m.note('tbp', 'Bb2 G2', 1.24, 1.7, -7, 1.1); m.note('tup', 'G2', 1.24, 1.7, -5, 1.1); m.hit('BDrumNewhit_v3_rr1_Sum.wav', 0, -15, 0, cut=1.4); m.hit('BDrumNewhit_v3_rr1_Sum.wav', 1.24, -10, 0, cut=2); m.hit('gongHit_mf.wav', 1.24, -15, 0, cut=2.9, fade=2); return m.save('rklose', -3, 1.2)
def rkup():    # a new rank: the cymbal swells, then A flat, B flat and a wide C major with bells. The moment is at 1.30 s
    m = Mix(4.6); m.hit('susCymb1-cresc-Short_v1.wav', 1.3, -7, -.15, at=1.45, cut=1.5, fade=.12); m.note('tps', 'Eb5 C5 Ab4', .74, .16, -5, .1); m.note('tbs', 'Eb3 Ab2', .74, .16, -6, .1); m.hit(TF, .74, -11, 0, cut=.4); m.note('tps', 'F5 D5 Bb4', 1.02, .16, -4, .1); m.note('tbs', 'F3 Bb2', 1.02, .16, -5, .1); m.hit(TB, 1.02, -9, 0, cut=.4)
    m.note('tp', 'G5 E5 C5', 1.3, 2.1, -2, .8); m.note('hn', 'C4 G3', 1.3, 2.1, -4, .8); m.note('tb', 'G3 C3', 1.3, 2.1, -3, .8); m.note('tu', 'C2', 1.3, 2.1, -3, .8); m.hit(BD, 1.3, -2, 0, cut=2.6); m.hit(CR, 1.3, -6, .1, cut=3.2, fade=2.4); m.hit('BellTree_Stroke3_v1_Sum.wav', 1.34, -9, .3, cut=3, fade=1.6)
    for i, s in enumerate((0, 4, 7, 12)): m.hit('Glock/glock_medium_C5.wav', 1.42 + .085 * i, -13, -.3 + .15 * i, rate=2 ** (s / 12), cut=1.8, fade=1.2)
    return m.save('rkup', fade=.8)
def rkdown():  # a rank lost: ice cracks, a low drum
    m = Mix(1.9); m.hit(BS % '2206', 0, -3, -.1, cut=1.3); m.hit(BS % '2205', .08, -7, .2, cut=1.7); m.hit('BDrumNewhit_v7_rr1_Sum.wav', .3, -8, 0, cut=1.5, fade=1); return m.save('rkdown', -2.5, .4)
def rkfound(): # somebody is there: the cymbal swells into the clash of the two cards at .72 s
    m = Mix(2.9); m.hit('susCymb1-cresc-Short_v1.wav', .72, -8, 0, at=1.45, cut=1.47, fade=.05); m.hit(BD, 0, -12, 0, cut=.6); m.hit(BD, .24, -10, 0, cut=.6); m.hit(BD, .48, -7, 0, cut=.5); m.note('tp', 'G4 D4', .72, .42, -2, .5); m.note('hn', 'D4 G3', .72, .42, -3, .5); m.note('tb', 'D3 G2', .72, .42, -1, .5); m.note('tu', 'G2', .72, .42, -2, .5)
    m.hit(BD, .72, -1, 0, cut=2); m.hit(CS, .72, -6, .1, cut=1.8, fade=1); m.hit('Anvil_Hit1_v3_Sum.wav', .72, -15, -.2, cut=1.4, fade=1); return m.save('rkfound', fade=.8)
def rkround1(): # a round for you
    m = Mix(1.25); m.note('tps', 'F4', 0, .09, -5, .08); m.note('tps', 'Bb4', .11, .09, -4, .08); m.note('tp', 'D5 Bb4', .22, .3, -2, .35); m.note('hn', 'F3 Bb3', .22, .3, -4, .35); m.hit(TB, .22, -9, 0, cut=.9); m.hit(CS, .22, -17, .1, cut=.8, fade=.6); return m.save('rkround1', -2, .3)
def rkround0(): # a round for the other one
    m = Mix(1.2); m.note('hnp', 'F3', 0, .16, -4, .1); m.note('hnp', 'D3 Bb2', .2, .4, -3, .45); m.note('tup', 'Bb1', .2, .4, -5, .45); m.hit('BDrumNewhit_v3_rr1_Sum.wav', .2, -9, 0, cut=.9); return m.save('rkround0', -4, .3)
def rkcheer(): # people: a "yeah" and the hands of a small crowd, then a hall of six hundred
    m = Mix(5.4); m.hit(BS % '0236', 0, -3, -.15, cut=3.6, fade=1.8); m.hit(BS % '0237', .1, -6, .25, cut=4.6, fade=2.4); m.hit(BS % '0021', .15, -7, 0, frm=6.6, cut=5.2, fade=3); return m.save('rkcheer', -2.5, 1.2, '96k')
def rkpop():   # a confetti cannon: a champagne cork, a cracker, and the paper that rains down
    m = Mix(1.5); m.hit(BS % '0648', 0, -2, 0); m.hit(BS % '1998', .004, -6, .1); m.hit(BS % '0785', .06, -19, 0, frm=13.2, cut=1.3, fade=.9); return m.save('rkpop', -1.5, .4)
def rkpop2(): m = Mix(1.2); m.hit(BS % '0211', 0, -2, 0, cut=.5, fade=.3); m.hit(BS % '2000', .004, -6, -.1); m.hit(BS % '0785', .05, -19, 0, frm=18, cut=1.1, fade=.8); return m.save('rkpop2', -1.5, .4)
def one(name, src, sec, g=0, rate=1, peak=-3, br='64k'):
    m = Mix(sec); m.hit(src, 0, g, 0, rate=rate, cut=sec, fade=sec * .5); return m.save(name, peak, min(.15, sec / 3), br)
def rkhit(): m = Mix(1.1); m.hit(BD, 0, 0, 0, cut=1.1, fade=.7); m.hit(BS % '1121', 0, -40, 0); return m.save('rkhit', -2, .4, '80k')
def rktick(): return one('rktick', 'Glock/glock_medium_C5.wav', .9)
def rkslide1(): return one('rkslide1', CARD[1], .42)
def rkslide2(): return one('rkslide2', CARD[2], .42)
def rkslide3(): return one('rkslide3', CARD[3], .4)
def rkwhoosh1(): return one('rkwhoosh1', BS % '1801', .55, peak=-4)
def rkwhoosh2(): return one('rkwhoosh2', BS % '1799', .4, peak=-4)
def rkbells(): m = Mix(2.4); m.hit('BellTree_Stroke3_v1_Sum.wav', 0, 0, 0, cut=2.4, fade=1.4); return m.save('rkbells', -4, .5, '80k')
ALL = ['rkwin', 'rklose', 'rkup', 'rkdown', 'rkfound', 'rkround1', 'rkround0', 'rkcheer', 'rkpop', 'rkpop2', 'rkhit', 'rktick', 'rkslide1', 'rkslide2', 'rkslide3', 'rkwhoosh1', 'rkwhoosh2', 'rkbells']
def run(n): return globals()[n]()
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex:
        T = 0
        for n, s, k in ex.map(run, ALL): T += k; print(f'{n:10} {s:.2f} s {k} KB')
        print('together', T, 'KB')
