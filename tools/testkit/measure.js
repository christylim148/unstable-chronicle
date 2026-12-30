// many fights, results appended to a file. node measure.js FILE SECONDS KITS [WINDOW] [STYLES|-] [SMIN,SMAX] [LIMITS json] [TWX json]
const fs = require('fs'), { open } = require('./twlibfight'); (async () => {
  const [file, secs, kits, win, sty, rng, lims, tx] = process.argv.slice(2), W = +win || 2.5, KS = kits.split(','), [lo, hi] = (rng || '0,11').split(',').map(Number), LIM = Object.assign({ web: 150, sword: 150, axe: 150, spear: 120, elytra: 120, all: 120, skyfall: 120 }, lims && lims !== '-' ? JSON.parse(lims) : {});
  const { b, L, errs } = await open(+process.env.PAGES || 2); const ST = await L[0].evaluate(() => Object.fromEntries(Object.entries(__T.TWINSTYLES).map(([k, a]) => [k, a.map(q => q.id)]))); if (tx) for (const p of L) await p.evaluate(x => Object.assign(__T.TWX, x), JSON.parse(tx));
  const t0 = Date.now(), end = t0 + secs * 1000, only = sty && sty !== '-' ? sty.split(',') : null; let n = 0, ki = 0;
  await Promise.all(L.map(async p => { while (Date.now() < end && !(process.env.N && ki >= Math.ceil(process.env.N / 12) * KS.length)) { const kit = KS[ki++ % KS.length], S = only || ST[kit], J = [];
    for (let i = 0; i < 12; i++) { let a, c; do { a = lo + Math.random() * (hi - lo); c = a + (Math.random() * 2 - 1) * W; } while (c < lo || c > hi); const r = v => Math.round(v * 100) / 100, pk = () => S[Math.floor(Math.random() * S.length)]; J.push([r(a), pk(), r(c), pk(), 1 + Math.floor(Math.random() * 1e9), i % 2]); }
    const R = await p.evaluate(([kit, J, lim]) => J.map(q => { const r = twFight(kit, [q[0], q[1]], [q[2], q[3]], { seed: q[4], swap: q[5], limit: lim }), lost = p => p.st.pops + 1 - p.h / 10, A = lost(r.p[0]), B = lost(r.p[1]); return [kit, ...q, r.w == null ? (Math.abs(A - B) < .02 ? .5 : A < B ? 1 : 0) : r.w, +(r.n / 60).toFixed(1), r.w == null ? 1 : 0, +A.toFixed(2), +B.toFixed(2)]; }), [kit, J, LIM[kit]]);
    fs.appendFileSync(file, R.map(r => JSON.stringify(r)).join('\n') + '\n'); n += R.length; } }));
  console.log(n, 'fights in', Math.round((Date.now() - t0) / 1000), 's', errs.length ? 'ERRORS ' + errs.length : ''); await b.close();
})().catch(e => { console.log(e.stack.slice(0, 1500)); process.exit(1); });
