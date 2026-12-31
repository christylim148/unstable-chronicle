// harness: twins against twins without pictures. used by the other scripts here
const { chromium } = require('/opt/node22/lib/node_modules/playwright');
async function open(n, file) {
  const b = await chromium.launch(), L = []; const errs = [];
  for (let i = 0; i < n; i++) {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } }); p.on('pageerror', e => { if (errs.length < 6) { errs.push(e.stack.slice(0, 500)); console.log('ERR', e.stack.slice(0, 500)); } });
    if (process.env.DICE) await p.addInitScript(() => { let a = 1; window.__dice = s => { a = s | 0; }; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; });
    await p.goto('file://' + (file || (process.env.F || '/tmp/m/g.html'))); await p.waitForFunction(() => window.__G && __G.mode === 'menu', null, { timeout: 60000 });
    await p.evaluate(() => {
      const G = __G, T = __T; G.noDraw = true; T.SFX.muted = true; G.settings.dmgNumbers = false; G.settings.mute = true; for (const k of ['pTotem', 'pHit', 'pWind', 'pBreak', 'pRain']) G.settings[k] = 'off'; window.requestAnimationFrame = () => 0;
      window.twFight = (kit, A, B, o) => {   // A, B = [s, style]; o: {seed, swap, limit, log}
        o = o || {}; const swap = !!o.swap, K = T.normKit(T.VSKITS.find(k => k.id === kit).k); T.closeOv && T.closeOv(); T.resetScene();
        G.script = null; G.dir = null; G.mode = 'duel'; G.lastKind = 'duel'; G.paused = true; T.duelGround({ field: 'mix', land: 'hills', seed: o.seed || 1, round: 1 + (o.seed || 1) % 5 });
        G.players = []; G.proj = []; G.items = []; G.strikes = []; G.webs = []; G.icarts = []; G.restockOn = K.boxes > 0; G.orbitalOn = K.orbitals > 0; G.orbitalCd = 300; G.orbitalMsg = '';
        const L = swap ? [B, A] : [A, B], P = L.map((q, i) => T.rkTwin(kit, q[0], q[1], i ? 127 : 112, i, (o.seed || 1) * 2 + i)); G.hero = P[0];
        G.match = { cfg: { turns: 0 }, list: [], round: 1, score: [0, 0], need: 9, phase: 'count', t: 130, total: 1 }; const lim = (o.limit || 180) * 60; let n = 0;
        while (G.match.phase !== 'fight' && n++ < 100) T.tick(); n = 0; const log = []; const M = P.map(() => ({ air: 0, fly: 0, web: 0, eat: 0, box: 0, orbs: 0, orbHit: 0, orbSelf: 0 })); let tn = 0, hp = [0, 0], so = new Set();
        while (G.match.phase === 'fight' && n < lim && P[0].alive && P[1].alive) { hp = P.map(p => p.health + p.abs + p.totems * 14); T.tick(); n++; for (const s of G.strikes) if (!so.has(s)) { so.add(s); M[P.indexOf(s.by)].orbs++; } { const c = G.proj.filter(q => q.k === 'tnt').length; if (c < tn) P.forEach((p, i) => { const d = hp[i] - (p.health + p.abs + p.totems * 14), by = P.indexOf([...so].pop().by); if (d > 0) M[by][by === i ? 'orbSelf' : 'orbHit'] += Math.min(d, 14); }); tn = c; } G.parts.length = 0; G.floats.length = 0; G.chat.length = 0; P.forEach((p, i) => { const m = M[i]; if (!p.grounded) m.air++; if (p.glide) m.fly++; if (p.webT > 0) m.web++; if (p.eat >= 0) m.eat++; if (p.restock) m.box++; }); if (o.each) o.each(P, n); if (o.log && n % o.log === 0) log.push(P.map(p => [Math.round(p.x), Math.round(p.y), +p.health.toFixed(1), p.totems, p.gaps, p.slot, p.glide ? 1 : 0, p.webT > 0 ? 1 : 0])); }
        const Q = swap ? [P[1], P[0]] : P, MM = swap ? [M[1], M[0]] : M; const out = Q.map((p, i) => ({ a: p.alive ? 1 : 0, h: +Math.max(0, p.health).toFixed(2), abs: +p.abs.toFixed(1), t: p.totems, g: p.gaps, b: p.boxes, st: Object.assign({}, p.stats, MM[i]), gear: p.gear.d.map(v => +v.toFixed(2)), wb: p.webs, rk: p.rockets, or: p.orbitals }));
        G.match.phase = 'over'; return { n, w: !out[0].a && !out[1].a ? .5 : !out[1].a ? 1 : !out[0].a ? 0 : null, p: out, log };
      };
    });
    L.push(p);
  }
  return { b, L, errs };
}
module.exports = { open };
