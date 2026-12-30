# writes the measured numbers (twfit.py -> /tmp/q/twinelo.json) into the file of the twins: twconst.py FILE
import json, re, sys
f = sys.argv[1]; s = open(f).read(); D = json.load(open('/tmp/q/twinelo.json')); i = s.index('// ---------- what they are worth'); LIM = {'sword': 130, 'web': 130, 'axe': 100, 'spear': 90, 'elytra': 90, 'all': 120, 'skyfall': 120}
L = ['// ---------- what they are worth ----------',
 '// Measured: thousands of fights between twins with the same things (tools/testkit/measure.js), then the ratings under which the results are the most likely ones (twfit.py).',
 '// c: the rating for s = 0, 1, ... 11. style: how much more or less a way of fighting is worth. Between 0 and 9 lie 1050 points for every kit, the way from Stone to Unstable; in the usual counting it would be `1 / scale` times as many:',
 '// a long fight with a sword and twelve apples forgives nothing, so there the better one nearly always wins. wide, sd, far: how clear a fight usually is (plBook in g8n_test.js): somebody who is `wide` points better',
 '// gets a score of .76 of `amp`, give or take sd between equals and far against somebody much stronger. limit: seconds until the time is up, med: how long a fight usually takes',
 'const TWINELO = {']
for k in ['web', 'spear', 'elytra', 'sword', 'axe', 'all', 'skyfall']:
    q = D[k]; L.append("  %s: { c: %s, style: { %s }, scale: %s, wide: %d, amp: %s, sd: %s, far: %s, limit: %d, med: %d }," % (k, json.dumps(q['c']), ', '.join('%s: %d' % z for z in q['style'].items()), q['scale'], q['wide'], q['amp'], q['sd'], q['far'], LIM[k], q['med']))
L[-1] = L[-1][:-1] + ' };'
L += ['const twinElo = (kit, s, style) => twAt(TWINELO[kit].c, s) + (TWINELO[kit].style[style] || 0);', '// the other way round: how good must somebody be to be worth so much?', 'function twinSkill(kit, elo, style) { let a = 0, b = TWS; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (twinElo(kit, m, style) < elo) a = m; else b = m; } return (a + b) / 2; }', '']
open(f, 'w').write(s[:i] + '\n'.join(L)); print('constants written for', len(D))
