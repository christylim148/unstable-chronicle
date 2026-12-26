// Counts what every part of every episode really asks of the player. It runs the built game (a temporary copy, nothing is changed) and walks through each part:
// spoken lines, pauses, goals, the enemies that are on the field while the player is in control, guards, flights, the player's kit.
// A simple bot moves towards the goal; a goal it cannot do in 20 game seconds is marked "forced" and skipped.
// node pages-probe.js ep3,ep6 [secondsLimit]   -> /tmp/pagesdata/probe/<ep>.json
const { chromium } = require('playwright'); const fs = require('fs');
const SRC = '/home/user/unstable/Unstable-Chronicle.html', TMP = '/tmp/pagesdata/probe.html', DIR = '/tmp/pagesdata/probe';
fs.mkdirSync(DIR, { recursive: true });
if (!fs.existsSync(TMP)) { const s = fs.readFileSync(SRC, 'utf8'), i = s.lastIndexOf('\nboot();'); fs.writeFileSync(TMP, s.slice(0, i) + '\nwindow.__P = { CAST, foes, OPS, DLG, dlgClose, TIERS };' + s.slice(i)); }
const EPS = process.argv[2].split(','), LIM = +(process.argv[3] || 48) * 1000, T0 = Date.now();
(async () => {
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 640, height: 360 } }); let errs = [];
  pg.on('pageerror', e => errs.push(String(e).slice(0, 160))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
  await pg.goto('file://' + TMP); await pg.waitForFunction(() => window.__G && window.__G.mode === 'menu', null, { timeout: 40000 });
  await pg.evaluate(() => { window.requestAnimationFrame = () => 0; __G.settings.volume = 0; });
  for (const ep of EPS) {
    const file = DIR + '/' + ep + '.json', out = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {};
    const list = await pg.evaluate(e => { __T.selectEpisode(e); return __T.CHAPTERS.map(c => c.parts.length); }, ep);
    for (let c = 0; c < list.length; c++) for (let p = 0; p < list[c]; p++) {
      const k = c + '.' + p; if (out[k]) continue; if (Date.now() - T0 > LIM) { fs.writeFileSync(file, JSON.stringify(out)); console.log('time', ep, k); await b.close(); return; }
      errs = [];
      await pg.evaluate(([c, p]) => { __T.startPart(c, p); __G.paused = true; window.Rr = { lines: 0, chars: 0, who: {}, wait: 0, cards: 0, goals: [], foes: {}, hero: null, t: 0, op: null, g: null, forced: {}, seen: {}, rep: {}, end: '' }; }, [c, p]);
      let r = null, n = 0;
      while (!r) { r = await pg.evaluate(key => {
        const G = __G, T = __T, P = __P, R = window.Rr, t0 = performance.now();
        const strip = o => (o || '').replace(/\([^)]*\)|\d+%?/g, '').trim();
        while (performance.now() - t0 < 700) {
          if (T.PROGRESS.ch + '.' + T.PROGRESS.part !== key || G.mode === 'ending') return R.end = 'ok', R;
          if (G.mode === 'dead') return R.end = 'dead', R;
          if (++R.t > 60 * 60 * 9) return R.end = 'long', R;
          const sc = G.script; if (!sc) return R.end = 'none', R;
          if (sc.done) return R.end = 'error', R;
          const op = sc.op, h = G.hero, neu = op !== R.op; R.op = op;
          if (op && neu && op.kind === 'say') for (const l of op.lines) { if (R.seen[l[1]]) continue; R.seen[l[1]] = 1; R.lines++; R.chars += (l[1] || '').length; R.who[l[0]] = (R.who[l[0]] || 0) + 1; }
          if (op && neu && op.kind === 'wait') { R.wait += op.n; op.skip = true; }
          if (op && neu && op.kind === 'card') { R.cards++; op.skip = true; G.card = null; }
          if (P.DLG.lines && !P.DLG.done) P.dlgClose();
          if (h) h.dmgTaken = 0;
          const act = op && op.kind === 'until' && !G.cine && G.objective;
          if (op && op.kind === 'until') {
            const o = act ? strip(G.objective) : ''; const g = R.g;
            if (act && (!g || g.o !== o || neu)) { if (!g || g.o !== o || g.op !== op) { R.g = { o, op, t: 0, full: G.objective, f: 0, foes: 0, guards: 0, spec: G.special ? G.special.lab : '', fly: 0, timer: 0 }; R.rep[o] = (R.rep[o] || 0) + 1; R.g.rep = R.rep[o]; R.goals.push(R.g); if (R.goals.length > 140 || R.rep[o] > 60) return R.end = 'loop', R; } }
            if (act) { const q = R.g; q.t++; if (G.objTimer) q.timer = Math.max(q.timer, G.objTimer); if (G.special) q.spec = G.special.lab; if (G.flyKeys || (h && h.glide)) q.fly++;
              const F = P.foes(); q.foes = Math.max(q.foes, F.length); q.guards = Math.max(q.guards, G.players.filter(x => x.pt && !x.gone && x.pt.see > 1).length);
              for (const f of F) if (!R.foes[f.id]) { const d = f.bot && f.bot.D || {}; R.foes[f.id] = { n: f.name, k: f.castKey, s: d.skill, tier: d.name, boss: G.boss && G.boss.p === f ? 1 : 0, ka: f.kit, tot: f.totems, gap: f.gaps, dd: f.dmgDealt == null ? 1 : f.dmgDealt, hp: f.maxH, box: f.boxes || 0, g: R.goals.length - 1, z: f.dmgTaken == null ? 1 : f.dmgTaken }; }
              if (h && !R.hero) R.hero = { mace: !h.noMace, tot: h.totems, gaps: h.gaps, box: h.boxes || 0, armor: h.armorMat, wings: !!h.elytra, webs: h.webs, axe: !!h.axe };
              // the bot
              const LT = G.loot.filter(x => !x.open && !x.off && !x.gone); if (h && LT.length && (/say\?$/.test(q.o) || q.rep > 2) && q.t % 30 === 3) { const it = LT[(q.rep + (q.t / 30 | 0)) % LT.length]; h.x = it.x; }
              if (h && h.walkTo == null) { const goal = typeof G.goalC === 'number' ? T.XC(G.goalC) : F.length ? F.reduce((a, f) => Math.abs(f.x - h.x) < Math.abs(a - h.x) ? f.x : a, 1e9) : null, alt = q.rep > 2 && q.t < 48, d = alt ? [60, -60, 0][q.rep % 3] : goal == null ? 0 : goal - h.x;
                const set = (a, on) => (on ? T.keyDown : T.keyUp)(G.keys[a]); set('right', d > 22); set('left', d < -22); if (q.t % 40 === 1 && Math.abs(d) > 22) set('jump', true); else if (q.t % 40 === 14) set('jump', false); set('use', q.t % 24 < 4 && !alt); if (q.t % 50 === 2) set('orbital', true); if (q.t % 50 === 6) set('orbital', false);
                if (q.t > 240 && q.t % 15 === 0) for (const f of F) if (Math.random() < 0.35) T.hurt(f, 99, h, { pierce: true }); }
              if (q.t > 1200 && !/say\?$/.test(q.o)) { q.f = 1; const c2 = R.forced[q.o] = (R.forced[q.o] || 0) + 1; if (c2 > 3) return R.end = 'loop', R; op.done = () => true; }
            } else { R.idle = (R.idle || 0) + 1; if (!R.iop || R.iop !== op) { R.iop = op; R.it = 0; } if (++R.it > 900) op.done = () => true; }
          }
          G.paused = false; try { T.tick(); } catch (e) { R.jsErr = String(e).slice(0, 90); } G.paused = true;
        }
        return null; }, k); if (++n > 24) r = await pg.evaluate(() => (Rr.end = 'slow', Rr)); }
      delete r.seen; delete r.op; delete r.iop; delete r.g; for (const g of r.goals) delete g.op; r.err = [...new Set(errs)].slice(0, 2); out[k] = r;
      await pg.evaluate(() => { for (const a in __G.keys) __T.keyUp(__G.keys[a]); });
      console.log(ep, k, r.end, 'lines', r.lines, 'goals', r.goals.length, 'forced', r.goals.filter(g => g.f).length, 'foes', Object.keys(r.foes).length, 't', (r.t / 60).toFixed(0), r.err.join('|').slice(0, 120));
    }
    fs.writeFileSync(file, JSON.stringify(out));
  }
  await b.close();
})();
