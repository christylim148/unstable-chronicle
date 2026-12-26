# FlameFrags: the same formulas as pages-levels.py, for single episodes. After pages-probe.js ff1:  python3 pages-level-ff.py ff1 1
import json, sys, statistics as st, re
WORDS = ['Gentle', 'Steady', 'Demanding', 'Hard', 'Relentless']; CUT = [0.39, 0.475, 0.75, 1.0]
def part(r):
    goals = [g for g in r['goals'] if g['o'] and g.get('rep', 1) <= 2]; F = list(r['foes'].values()); h = r['hero'] or {}
    life = lambda f: min(2, max(0.3, f['hp'] / 10)) * (1 + min(3, f['tot']))
    thr = sorted((min(1, f.get('s') or 0.2) * f['dd'] * life(f) for f in F), reverse=True)[:12]
    fight = sum(thr) / (3 + min(9, h.get('tot') or 0) + min(48, h.get('gaps') or 0) / 4)
    spec = sum(1 for g in goals if g['guards'] or g['timer'] or g['fly'] > 60 and not g['foes'])
    sec = r['chars'] / 18 + 0.6 * r['lines'] + r['wait'] / 60 + r['cards'] * 3.3 + 8 + 13 * len(goals) + sum(g['timer'] for g in goals) / 60 + 6 * min(40, sum(life(f) for f in F))
    return dict(score=3 * fight + 0.03 * len(goals) + 0.15 * spec, fight=fight, goals=len(goals), foes=len(F), spec=spec, sec=sec, mace=bool(h.get('mace')), hero=bool(h), talk=sum(1 for g in goals if g['o'].endswith('say?')), ok=r['end'] == 'ok')

i, n = sys.argv[1], int(sys.argv[2]); p = json.load(open('/tmp/pagesdata/probe/%s.json' % i)); R = [part(r) for r in p.values()]; good = [r for r in R if r['ok']]; s = sorted((r['score'] for r in R), reverse=True); half = s[:max(1, (len(s) + 1) // 2)]; score = st.mean(half)
mins = (sum(r['sec'] for r in good) + (len(R) - len(good)) * st.median([r['sec'] for r in good])) / 60; lvl = 1 + sum(score >= c for c in CUT); H = [r for r in R if r['hero']]
F = '/home/user/unstable/library/web/levels.json'; d = json.load(open(F)); d['episodes'][i] = {'level': n, 'difficulty': lvl, 'word': WORDS[lvl - 1], 'score': round(score, 2), 'minutes': round(mins), 'chapters': len({k.split('.')[0] for k in p}), 'parts': len(R), 'goals': sum(r['goals'] for r in R), 'enemies': sum(r['foes'] for r in R), 'mace': round(sum(r['mace'] for r in H) / max(1, len(H)), 2)}
json.dump(d, open(F, 'w'), ensure_ascii=False, separators=(',', ':'), indent=0); print(d['episodes'][i], 'counted', len(good), 'of', len(R), list(p)[:3])
