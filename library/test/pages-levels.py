# levels.json: difficulty, play time and kit of every episode, computed from what pages-probe.js counted in the game (normal difficulty).
#
# Per part (what you repeat when you are banned):
#   fight = sum over the enemies, the 12 strongest at most, of  skill x damage x lives      skill: the bot tier's own number (LT5 0.12 ... HT1 1.5, capped by the game at 1);
#                                                                                           damage: how hard it hits (1 = full); lives: 1 + its totems, at most 4
#           divided by the player's own kit  (3 + totems + golden apples / 4)
#   tasks = 0.03 for every goal, 0.15 more for a goal with guards, a flight or a clock
#   part  = 3 x fight + tasks
# Episode = the average of the harder half of its parts. Five words: Gentle < 0.39 <= Steady < 0.475 <= Demanding < 0.75 <= Hard < 1.0 <= Relentless (chosen so that all five are used).
#
# Play time in minutes: reading the dialogue (18 characters a second, 0.6 s a line) + the pauses and title cards as they are in the script + per part 8 s + per goal 13 s + per enemy life 6 s.
# The 13 s per goal and 6 s per enemy life are two to three times what the test bot needed in 138 measured parts (5 s per goal), because people look around, miss and try again. First time through, without long detours.
import json, statistics as st
D = '/tmp/pagesdata/'; J = lambda f: json.load(open(f)); G = J(D + 'game.json')
WORDS = ['Gentle', 'Steady', 'Demanding', 'Hard', 'Relentless']; CUT = [0.39, 0.475, 0.75, 1.0]
def part(r):
    goals = [g for g in r['goals'] if g['o'] and g.get('rep', 1) <= 2]; F = list(r['foes'].values()); h = r['hero'] or {}
    life = lambda f: min(2, max(0.3, f['hp'] / 10)) * (1 + min(3, f['tot']))
    thr = sorted((min(1, f.get('s') or 0.2) * f['dd'] * life(f) for f in F), reverse=True)[:12]
    fight = sum(thr) / (3 + min(9, h.get('tot') or 0) + min(48, h.get('gaps') or 0) / 4)
    spec = sum(1 for g in goals if g['guards'] or g['timer'] or g['fly'] > 60 and not g['foes'])
    sec = r['chars'] / 18 + 0.6 * r['lines'] + r['wait'] / 60 + r['cards'] * 3.3 + 8 + 13 * len(goals) + sum(g['timer'] for g in goals) / 60 + 6 * min(40, sum(life(f) for f in F))
    return dict(score=3 * fight + 0.03 * len(goals) + 0.15 * spec, fight=fight, goals=len(goals), foes=len(F), spec=spec, sec=sec, mace=bool(h.get('mace')), hero=bool(h), talk=sum(1 for g in goals if g['o'].endswith('say?')), ok=r['end'] == 'ok')
out = {'about': 'Made by library/test/pages-levels.py, which also documents the formulas. Difficulty 1 to 5 (words), score = the number behind it, minutes = estimated first play time on normal difficulty, parts / goals / enemies = counted in the game, mace = share of the parts in which the player carries one.', 'words': WORDS, 'cuts': CUT, 'episodes': {}}
rows = []
for n, e in enumerate(G['eps'], 1):
    p = J(D + 'probe/' + e['id'] + '.json'); R = [part(r) for r in p.values()]; good = [r for r in R if r['ok']]
    s = sorted((r['score'] for r in R), reverse=True); half = s[:max(1, (len(s) + 1) // 2)]; score = st.mean(half)
    lost = len(R) - len(good); mins = (sum(r['sec'] for r in good) + lost * st.median([r['sec'] for r in good])) / 60
    lvl = 1 + sum(score >= c for c in CUT); H = [r for r in R if r['hero']]
    out['episodes'][e['id']] = {'level': n, 'difficulty': lvl, 'word': WORDS[lvl - 1], 'score': round(score, 2), 'minutes': round(mins), 'chapters': len(e['list']), 'parts': len(R), 'goals': sum(r['goals'] for r in R), 'enemies': sum(r['foes'] for r in R), 'mace': round(sum(r['mace'] for r in H) / max(1, len(H)), 2)}
    rows.append((score, e['id'], e['title'], out['episodes'][e['id']], [round(r['score'], 2) for r in R]))
json.dump(out, open('/home/user/unstable/library/web/levels.json', 'w'), ensure_ascii=False, separators=(',', ':'), indent=0)
for s, i, t, o, q in sorted(rows, reverse=True, key=lambda r: r[0]): print('%.2f %-6s %-11s %3d min  mace %.1f  foes %3d  %s' % (s, i, o['word'], o['minutes'], o['mace'], o['enemies'], t[:44]), q[:14])
print({w: sum(o['word'] == w for o in out['episodes'].values()) for w in WORDS}, sum(o['minutes'] for o in out['episodes'].values()) / 60)
