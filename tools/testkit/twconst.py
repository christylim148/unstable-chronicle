# the measured numbers into g3c_twins.js: const.py FILE (reads /tmp/m/raw.json from fit.py)
import json,sys
f=sys.argv[1]; s=open(f).read(); D=json.load(open('/tmp/m/raw.json')); i=s.index('// ---------- what they are worth')
LIM=dict.fromkeys(['sword','web','axe','spear','elytra','all','skyfall'],75)
L=['// ---------- what they are worth ----------',
'// Two scales. TWLAB is the rating that people see: the same for every kit, evenly spread over how well somebody plays (s = -5 ... 11). About 780 is where somebody who plays now and then goes even.',
'// TWINELO holds how much that really is in a fight, measured with thousands of fights between twins with the same things (tools/testkit/measure.js, twfit.py), in the usual counting (400 more: ten of eleven won).',
'// e: for s = -5 ... 11. style: how much more or less a way of fighting is worth. wide, amp, sd, far: how clear a fight usually is (plBook in g8n_test.js): somebody who is `wide` better gets a score of .76 of `amp`,',
'// give or take sd between equals and far against somebody much stronger. limit: seconds until the time is up, med: how long a fight usually takes',
'const TWLAB = [300, 400, 500, 595, 690, 780, 880, 980, 1070, 1150, 1225, 1295, 1365, 1435, 1500, 1550, 1590];',
'const TWINELO = {']
for k in ['web','spear','elytra','sword','axe','all','skyfall']:
    q=D[k]; L.append("  %s: { e: %s, style: { %s }, wide: %d, amp: %s, sd: %s, far: %s, limit: %d, med: %d },"%(k,json.dumps(q['e']),', '.join('%s: %d'%z for z in q['style'].items()),q['wide'],q['amp'],q['sd'],q['far'],LIM[k],q['med']))
L[-1]=L[-1][:-1]+' };'
L+=['// straight lines through both, and straight on beyond the ends',
'const twLine = (X, Y, x) => { let i = 1; while (i < X.length - 1 && x > X[i]) i++; return Y[i - 1] + (Y[i] - Y[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1]); };',
'const twReal = (kit, lab) => twLine(TWLAB, TWINELO[kit].e, lab), twShown = (kit, real) => clamp(twLine(TWINELO[kit].e, TWLAB, real), 150, 1700);   // rating -> strength with this kit, and back',
'const twinElo = (kit, s, style) => twShown(kit, twAt(TWINELO[kit].e, s - TWLO) + (TWINELO[kit].style[style] || 0));',
'// the other way round: how good must somebody be to be worth so much?',
'function twinSkill(kit, lab, style) { let a = TWLO, b = TWS; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (twinElo(kit, m, style) < lab) a = m; else b = m; } return (a + b) / 2; }','']
open(f,'w').write(s[:i]+'\n'.join(L)); print('written',len(D))
