// ===== DUEL WITH A FRIEND, part 2: how it stays quick and fair on a slow line =====
// 60 ticks a second on both sides; the host says what is so 60 times a second.
//  - prediction: the guest's own fighter moves at once, with the game's own rules; every answer of the host is taken as the truth
//    and the keys he has not seen yet are played again on top of it
//  - interpolation: the other fighter is drawn a little in the past (vsShow in g8c), so he moves smoothly
//  - lag compensation: for a hit the other one stands where the attacker saw him, on both sides
//  - flights (pearls, wind charges) are worked out on both screens from the throw
//  - effects are not sent: the host says "a hit", "a totem", "nine sparks here", and each game makes its own particles, shaking and sound
//  - nobody is trusted blindly: the host only takes keys and checks them, the guest checks what the host says (with slack, and never after one oddity)
Object.assign(VS, { sim: 0, by: 0, deep: 0, raw: [], credit: {}, seq: 0, past: [], gh: null, auth: null, authT: 0, ex: 0, ey: 0, odd: [], shownT: 0, foe: { invuln: 0, invHit: false, sw: null }, mine: [], pj: new Map(), fg: null, gs: [], gx: null });
const VSOWN = new Set(['slot', 'prevSlot', 'glide', 'grounded', 'webT', 'slowFall', 'speedT', 'spd', 'invuln', 'hitFlash', 'swingSmash', 'swingSweep']);   // the guest's own fighter has these from the prediction
const VSQ = ['lvx', 'fallH', 'swAir', 'swapT', 'swapResetT', 'bufUse', 'landGrace', 'tapT', 'prevAir', 'wallT', 'slowFall', 'speedT', 'spd', 'webT', 'invuln', 'grounded', 'glide', 'slot', 'prevSlot', 'lungeHit', 'spdMul', 'slipT', 'pinT', 'swingSmash', 'swingSweep', 'padN'];
const VSQB = new Set(['prevAir', 'grounded', 'glide', 'lungeHit', 'swingSmash']), VSSW = ['atkT', 'slowT', 'cdT', 'lock', 'client', 'was', 'sprint', 'lastHurt'];
const VSMIR = ['x', 'y', 'vx', 'vy', 'dir', 'swing', 'eat', 'hurtT', 'spearLunge', 'spearAnim', 'kvx', 'lungeFx', 'swapGlow', 'bowDraw', 'rocketT', 'aim', 'aimV', 'restock', 'sw', 'fluid', 'wallT'].concat(VSQ);
// chance that both sides roll alike: from the number of the key message
const vsDie = p => { if (!VS.live || !p.human || !(p.remote || VS.sim)) return rnd(); let h = Math.imul((VS.sim ? VS.seq : VS.inSeq) ^ 0x5bd1e995, 0x27d4eb2d); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); return ((h ^ h >>> 13) >>> 0) / 4294967296; };

// ---------- effects: said once, made by each game itself ----------
const VSFX = {}, vsArg = a => a && typeof a === 'object' && a.stats && a.cd ? { $: a.vs } : typeof a === 'number' ? rd(a) : a;
const vsOwed = k => { const L = VS.credit[k], n = performance.now(); while (L && L.length && n - L[0] > 1500) L.shift(); if (L && L.length) { L.shift(); return true; } return false; };   // the guest has shown it already
const vsOwe = k => { (VS.credit[k] || (VS.credit[k] = [])).push(performance.now()); };
const vsFx = (k, f) => { VSFX[k] = f; return function (...a) {
  if (VS.sim === 2) return; if (VS.sim) { vsOwe('e' + k); return f(...a); }
  if (!VS.inTick) return f(...a); if (!VS.deep) VS.out.push(['e', k, a.map(vsArg), VS.by]); VS.deep++; try { return f(...a); } finally { VS.deep--; }
}; };
fxSparkle = vsFx('sparkle', fxSparkle); fxTotem = vsFx('totem', fxTotem); fxHit = vsFx('hit', fxHit); fxSmash = vsFx('smash', fxSmash); fxWind = vsFx('wind', fxWind); fxPearl = vsFx('pearl', fxPearl); fxDeath = vsFx('death', fxDeath);
fxExplosion = vsFx('bang', fxExplosion); fxLightning = vsFx('bolt', fxLightning); fxMagic = vsFx('magic', fxMagic); fxOrbs = vsFx('orbs', fxOrbs);
const VSSHAKE = { hit: a => a[1] ? 2.4 : 2, smash: a => Math.min(12, 3 + a[1]), bang: a => Math.min(14, a[2] * 2.5) };
// loose particles (splinters, sparks of a rocket, smoke): only what they are, how many and where
{ const f = addPart; addPart = o => { if (VS.sim === 2) return; if (VS.inTick && !VS.deep) VS.raw.push(o); f(o); }; }
function vsRawOut() {
  const G9 = {}; for (const o of VS.raw) { const k = String(o.tex || o.anim).replace(/_?\d+$/, '') + (o.sub ? '/' : ''); (G9[k] || (G9[k] = [])).push(o); } VS.raw.length = 0;
  const L = []; for (const k in G9) { const A = G9[k], n = A.length, m = f => A.reduce((s, o) => s + (o[f] || 0), 0) / n, d = (f, c) => n < 2 ? 0 : Math.max(...A.map(o => Math.abs((o[f] || 0) - c))), S = ['x', 'y', 'vx', 'vy'].flatMap(f => { const c = m(f); return [rd(c), rd(d(f, c))]; }), o = A[0], q = {}; for (const f of ['anim', 'frames', 'tint', 'sub', 'size', 'life', 'g', 'drag', 'fade']) if (o[f] != null) q[f] = typeof o[f] === 'number' ? rd(o[f]) : o[f]; L.push([[...new Set(A.map(z => z.tex))].slice(0, 4), Math.min(n, 60), S, q]); }
  return L;
}
function vsRawIn(L) { for (const [T, n, S, q] of L) for (let i = 0; i < n; i++) { const v = j => S[j] + (rnd() * 2 - 1) * S[j + 1]; addPart(Object.assign({}, q, { tex: T[(rnd() * T.length) | 0] || undefined, x: v(0), y: v(2), vx: v(4), vy: v(6), size: (q.size || 4) * (0.8 + rnd() * 0.4), life: Math.round((q.life || 30) * (0.8 + rnd() * 0.4)) })); } }
// what the host says has happened; mine: the guest has seen and heard it already, the moment he pressed the key
function vsEvents(L) {
  for (const [k, a, b, by] of L) {
    if (k === 'e' && b.some(q => q && typeof q === 'object' && '$' in q && !VS.P[q.$])) continue;
    if (k === 'e') { if (by && vsOwed('e' + a)) continue; const f = VSFX[a]; if (!f) continue; const A = b.map(q => q && typeof q === 'object' && '$' in q ? VS.P[q.$] : q); f(...A); if (VSSHAKE[a]) shake(VSSHAKE[a](A)); }
    else if (k === 's') { if (!(by && vsOwed('s' + a))) SFX.play(a, b || undefined); } else if (k === 'x') SFX.cut(a, b); else if (k === 'f') { if (!(by && vsOwed('f'))) G.floats.push(vsUnpack(a)); } else if (k === 'c') chat(a, b); else if (k === 't') toast(a, b);
  }
}

// ---------- the guest's own fighter ----------
function vsStep(g, e, first) {
  if (VS.co) { coStep(g, e, first); return; }
  const S0 = VS.sim, P0 = G.players, J0 = G.proj, H0 = G.strikes, f = VS.P[0], k = {}; VS.sim = first ? 1 : 2; VS.seq = e[0]; const F = VS.foe;
  if (fightOn()) { for (const a of ACTIONS) if (e[1] & VSB[a]) k[a] = true; vsNo(g, k); } g.key = k; g.netAim = e[2] || null;
  if (!F.sw) F.sw = SwordAddon.init({}); if (F.sw.cdT > 0) F.sw.cdT--; if (F.invuln > 0) F.invuln--;
  const foe = Object.assign({}, f, { x: e[3], y: e[4], cd: Object.assign({}, f.cd), stats: Object.assign({}, f.stats), key: {}, sw: F.sw, invuln: F.invuln, invHit: F.invHit, struck: false });
  G.players = [foe, g]; G.proj = VS.mine; for (const q of G.proj) q.o = g; G.strikes = [];
  try { physics(g); softPush(g, foe); actions(g); updateProj(true); timers(g); g.prev = g.key; } finally { VS.mine = G.proj; G.players = P0; G.proj = J0; G.strikes = H0; VS.sim = S0; }
  F.invuln = foe.invuln; F.invHit = foe.invHit; if (first && foe.struck) { foe.t = 0; foe.seq = e[0]; foe.fade = 0; foe.key = {}; foe.px = foe.x; foe.py = foe.y; VS.fg = foe; }
}
// the host's word about the guest: everything the movement needs, and which key message he had seen by then
function vsOwnOut(f) { const p = VS.P[1], s = p.sw || SwordAddon.init(p), c = v => typeof v === 'boolean' ? +v : Math.round((v || 0) * 1000) / 1000; f.n = VS.inSeq; f.q = VSQ.map(a => c(p[a])); f.w = VSSW.map(a => c(s[a])); if (VS.co) { f.iv = coImmOut(); return; } const h = VS.P[0], z = h.sw || SwordAddon.init(h); f.iv = [h.invuln, h.invHit ? 1 : 0, z.cdT, c(z.lastHurt)]; }
function vsOwnIn(m) {
  const h = G.hero, r = m.p[1], N = VSF.length, g = Object.assign({}, h, { remote: true, cd: {}, stats: Object.assign({}, h.stats), sw: {} }); VSF.forEach((a, j) => { g[a] = r[j]; }); VSC.forEach((c, j) => { g.cd[c] = r[N + j]; });
  VSQ.forEach((a, j) => { g[a] = VSQB.has(a) ? !!m.q[j] : m.q[j]; }); VSSW.forEach((a, j) => { g.sw[a] = j > 3 && j < 7 ? !!m.w[j] : m.w[j]; }); g.aim = m.a && m.a[1] ? { a: m.a[1][0], d: m.a[1][1] } : null; const s = m.r && m.r[1]; g.restock = s ? { t: s[0], need: s[1], x: s[2], y: s[3], tex: s[4] || null } : null;
  const k = {}, e = VS.hist.find(q => q[0] === m.n); if (e) { for (const a of ACTIONS) if (e[1] & VSB[a]) k[a] = true; vsNo(g, k); } g.prev = g.key = k; return g;
}
function vsPredict() {
  const h = G.hero; if (!h.alive || !VS.P[0]) { VS.gh = null; return; } let g = VS.gh; const L = VS.hist, now = L[L.length - 1], m = VS.auth;
  if (m && m.t > VS.authT) {
    VS.authT = m.t; const ox = g ? g.x + VS.ex : h.x, oy = g ? g.y + VS.ey : h.y; g = vsOwnIn(m); const I = m.iv || [0, 0, 0, 0]; if (VS.co) coImmIn(I); else VS.foe = { invuln: I[0], invHit: !!I[1], sw: Object.assign(SwordAddon.init({}), { cdT: I[2], lastHurt: I[3] }) }; VS.mine = (m.proj || []).filter(q => q.o && q.o.$ === 1).map(q => Object.assign({}, q, { o: g })); for (const e of L) if (e[0] > m.n && e !== now) vsStep(g, e, false);
    // a small difference melts away over a few pictures, a big one (a pearl, a new round) is a jump
    VS.ex = ox - g.x; VS.ey = oy - g.y; VS.gap = Math.hypot(VS.ex, VS.ey); if (VS.gap > 110) { VS.ex = VS.ey = 0; h.x = g.x; h.y = g.y; }
  }
  if (!g) return; VS.gh = g; vsKnockTick(); vsStep(g, now, true); VS.ex *= 0.82; VS.ey *= 0.82; if (Math.abs(VS.ex) < 0.05) VS.ex = 0; if (Math.abs(VS.ey) < 0.05) VS.ey = 0;
  const sl = h.slot, px = h.x, py = h.y; for (const a of VSMIR) h[a] = g[a]; for (const c in g.cd) h.cd[c] = g.cd[c]; h.x = g.x + VS.ex; h.y = g.y + VS.ey; h.px = Math.abs(px - h.x) > 90 ? h.x : px; h.py = Math.abs(py - h.y) > 90 ? h.y : py; if (h.slot !== sl) paintTouchIcons();
}

// ---------- the guest's fighter on the host: one key message is one step ----------
// Both games take exactly the same steps with the same keys, so a jump, a pearl or a smash comes out the same on both sides. For the guest's step the host's
// fighter stands where the guest saw him (never further than a step or two from where he really was in the last third of a second), and the other way round.
function vsPastOut() { const f = VS.P[0]; VS.past.push([f.x, f.y]); if (VS.past.length > 22) VS.past.shift(); }
function vsSeenAt(x, y) { const f = VS.P[0]; if (!Number.isFinite(x) || !Number.isFinite(y)) return [f.x, f.y]; let b = [f.x, f.y], d = Math.hypot(x - f.x, y - f.y); for (const q of VS.past) { const e = Math.hypot(x - q[0], y - q[1]); if (e < d) { d = e; b = q; } } return d <= 48 ? [x, y] : [b[0] + (x - b[0]) * 48 / d, b[1] + (y - b[1]) * 48 / d]; }
function vsStand(p, x, y, fn) { const dx = x - p.x, dy = y - p.y, top = p.fallH; p.x += dx; p.y += dy; try { fn(); } finally { p.x -= dx; p.y -= dy; if (p.fallH !== top) p.fallH = p.y; } }
function vsGuestStep(p, m) {
  if (VS.co) { coGuestStep(p, m); return; }
  const f = VS.P[0], k = {}; if (m) { VS.inSeq = m[0]; VS.inMask = m[1]; VS.inAim = m[2] || null; } if (m && fightOn()) { for (const a of ACTIONS) if (VS.inMask & VSB[a]) k[a] = true; vsNo(p, k); } p.key = k; p.netAim = VS.inAim;
  if (f.invuln > 0) f.invuln--; if (f.sw && f.sw.cdT > 0) f.sw.cdT--; const [x, y] = m ? vsSeenAt(m[3], m[4]) : [f.x, f.y];
  VS.by = 1; try { physics(p); vsStand(f, x, y, () => { softPush(p, f); actions(p); updateProj(true); }); voidCheck(p); timers(p); } finally { VS.by = 0; } p.prev = p.key; if (p.hitFlash > 0) p.hitFlash--;
  VS.sn++; const t = performance.now(); vsClock(VS.gc, VS.sn, t); VS.gs.push([VS.sn, p.x, p.y]); if (VS.gs.length > 40) VS.gs.shift();
}
function vsHostTick() {
  if (VS.co) { coHostTick(); return; }
  const [f, p] = VS.P, Q = VS.inQ; readInput(f); G.clickUse = false; tapped.clear(); if (!fightOn()) f.key = {};
  // no more steps than time has passed (with a little slack): nobody runs faster by sending more
  VS.bank = Math.min(24, VS.bank + 1.03); let n = 0; while (Q.length && VS.bank >= 1 && n < 8) { const m = Q[0], miss = VS.inSeq >= 0 && m[0] > VS.inSeq + 1 && m[0] - VS.inSeq < 40; vsGuestStep(p, miss ? [VS.inSeq + 1, VS.inMask, VS.inAim, m[3], m[4]] : Q.shift()); VS.bank--; n++; }
  if (n) VS.idle = 0; else if (++VS.idle > 18) vsGuestStep(p, null);   // nothing heard for a third of a second: he stands there without keys
  physics(f); const at = VS.gx == null ? [p.x, p.y] : [VS.gx, VS.gy]; vsStand(p, at[0], at[1], () => { softPush(f, p); const c = f.sw && f.sw.cdT; actions(f); if (f.sw && c != null) f.sw.cdT = c; updateProj(false); });
  updateItems(); updateStrikes(); updateWebs(); voidCheck(f); const iv = f.invuln; timers(f); f.invuln = iv; f.prev = f.key; if (f.hitFlash > 0) f.hitFlash--;
}
// Minecraft's collision: nobody is a wall. Two players who stand in each other drift gently apart and can walk through
function softPush(p, q) { if (!p.alive || !q.alive || p.gone || q.gone || p.glide || q.glide) return; const d = p.x - q.x, a = Math.abs(d); if (a < 0.3 || a >= CFG.halfW * 2 || Math.abs(p.y - q.y) >= CFG.halfH * 2) return; moveX(p, Math.sign(d) * 1.15 * Math.sqrt(a / (CFG.halfW * 2))); }

// ---------- a steady playback of the other side ----------
// off: the fastest a message has made it; jit: how much later the slow ones come; D: how far in the past we look. D only drifts, so nothing ever speeds up or stutters
function vsClock(c, t, now) { const e = now - t * 1000 / 60; if (c.off == null || Math.abs(e - c.off) > 400) { c.off = e; c.jit = 4; return; } if (e < c.off) c.off = e; else c.off += Math.min(0.08, (e - c.off) * 0.002); const late = e - c.off; c.jit += (late - c.jit) * (late > c.jit ? 0.12 : 0.006); }
function vsTime(c, now) { const dt = c.last ? Math.min(100, now - c.last) : 16; c.last = now; const want = clamp(c.jit * 1.4 + 20, 24, 190); c.D += (want - c.D) * (1 - Math.exp(-dt / (want > c.D ? 350 : 1500))); return (now - c.off - c.D) * 60 / 1000; }
// the host's screen: where to draw the guest. Gives back a function that puts him where he really is
function vsShowGuest(now) {
  const p = VS.P[1], S = VS.gs; if (!S.length || VS.gc.off == null) return null; const T = VS.gT = Math.min(vsTime(VS.gc, now), S[S.length - 1][0]); let i = S.length - 1; while (i > 0 && S[i][0] > T) i--;
  const a = S[i], b = S[i + 1] || a, k = b === a ? 0 : clamp(T - a[0], 0, 1), far = Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 150; VS.gx = far ? (k < 0.5 ? a : b)[1] : a[1] + (b[1] - a[1]) * k; VS.gy = far ? (k < 0.5 ? a : b)[2] : a[2] + (b[2] - a[2]) * k;
  const o = [p.x, p.y, p.px, p.py]; p.x = p.px = VS.gx; p.y = p.py = VS.gy; return () => { [p.x, p.y, p.px, p.py] = o; };
}
// ---------- pearls and wind charges: every screen works out the flight itself, from where it was thrown, how fast, and gravity ----------
const vsFly = (q, n) => [q.x + q.vx * n, q.y + q.vy * n - q.g * n * (n - 1) / 2];
function vsPathsIn(m) { for (const q of m.proj || []) { if (q.o && (q.o.$ === 1 || '$' in q.o && !VS.P[q.o.$])) continue; VS.pj.set(q.id, { q: vsUnpack(Object.assign({}, q)), t: m.t }); } VS.newT = m.t; }
function vsPaths(T) { const L = []; for (const [id, w] of VS.pj) { const n = T - w.t; if (VS.newT > w.t && n > 0.5) { VS.pj.delete(id); continue; } if (w.q.age + n < 0) continue; const [x, y] = vsFly(w.q, Math.min(n, 4)); L.push(Object.assign({}, w.q, { x, y, px: x, py: y })); } return L; }
// the host's screen, for what the guest has thrown: as far along as the guest himself is drawn. null: not thrown yet
function vsPath(q) { if (!vsHost() || !q.o || q.o.vs !== 1 || VS.gT == null) return false; const n = clamp(VS.gT - VS.sn, -12, 0); return q.age + n < 0 ? null : vsFly(q, n); }
// ---------- your hit throws him back at once ----------
// The guest works out the flight of the one he has hit himself. When the host's word about it arrives, the picture glides over to that
function vsKnockTick() { if (VS.co) { coKnockTick(); return; } const g = VS.fg, f = VS.P[0]; if (!g) return; g.t++; if (!f.alive || g.fade >= 16) { VS.fg = null; return; } if (VS.shownN >= g.seq || g.t > 40) g.fade++; const P0 = G.players, S0 = VS.sim; VS.sim = 2; G.players = [g]; g.key = { left: f.vx < -1, right: f.vx > 1 }; g.px = g.x; g.py = g.y; try { physics(g); } finally { G.players = P0; VS.sim = S0; } }
function vsKnocked() { if (VS.co) { coKnocked(); return; } const g = VS.fg, f = VS.P[0]; if (!g) return; if (Math.abs(g.x - f.x) + Math.abs(g.y - f.y) > 420) { VS.fg = null; return; } const z = 1 - g.fade / 16, w = z * z * (3 - 2 * z), a = clamp(acc / STEP, 0, 1); f.x += (g.px + (g.x - g.px) * a - f.x) * w; f.y += (g.py + (g.y - g.py) * a - f.y) * w; f.px = f.x; f.py = f.y; f.hurtT = Math.min(f.hurtT, g.t); }

// ---------- nobody is trusted blindly ----------
// An oddity counts one; they are forgotten after twenty seconds. Six of them, and the match is called off without a winner.
const VSODD = 6, VSWIN = 20000;
function vsOdd(what, n) { const t = performance.now(); if (!VS.live || VS.co) return; for (let i = 0; i < (n || 1); i++) VS.odd.push([t, what]); VS.odd = VS.odd.filter(q => t - q[0] < VSWIN); if (VS.odd.length >= VSODD) { const w = {}; for (const q of VS.odd) w[q[1]] = (w[q[1]] || 0) + 1; netSend({ k: 'void', w: Object.keys(w).join(', ') }); vsVoid(Object.keys(w).join(', ')); } }
function vsVoid(why) { if (!VS.live) return; if (VS.mode === 'ranked') { rkNone('What arrived did not fit the rules of the game several times. A very bad connection can cause this, too.'); return; } VS.live = false; VS.last = { none: true, why: String(why || '').slice(0, 60), score: G.match.score.slice() }; VS.ready = [false, false]; G.mode = 'result'; G.paused = false; SFX.hush(0.3); updateTouchVis(); vsView('lobby'); }
// the keys of the guest: whole numbers that go up, only keys that exist, a direction no longer than one
let vsKeyN = 0, vsKeyT = 0;
function vsCleanKeys(L) {
  if (!Array.isArray(L)) { vsOdd('keys'); return []; } const all = (1 << ACTIONS.length) - 1, o = [], t = performance.now(), top = VS.inQ.length ? VS.inQ[VS.inQ.length - 1][0] : VS.inSeq;
  for (const q of L.slice(-12)) { if (!Array.isArray(q) || !Number.isInteger(q[0]) || !Number.isInteger(q[1]) || q[1] < 0 || q[1] > all || q[0] > top + 900 && top > 0) { vsOdd('keys'); continue; } let a = q[2]; if (a) { const x = +a[0], y = +a[1], d = Math.hypot(x, y); a = Number.isFinite(d) && d > 0 ? d > 1 ? [x / d, y / d] : [x, y] : null; } if (q[0] > top) vsKeyN++; o.push([q[0], q[1], a || 0, q[3], q[4]]); }
  if (t - vsKeyT > 5000) { if (vsKeyT && vsKeyN > 60 * (t - vsKeyT) / 1000 * 1.25 + 40) vsOdd('clock', 2); vsKeyT = t; vsKeyN = 0; } return o;
}
// what the host says: could it be true? 20 % slack on every limit
const VSL = {};
function vsLimits() { const C = CFG, fall = Math.max(C.maxFall, C.mace.bounce, Math.sqrt(2 * C.gravity * C.wind.maxBlocks * T32), C.kb.y * C.kb.burstY); VSL.x = (Math.max(C.glide.max, C.glide.rocket, C.moveSpeed * 1.4 + C.lunge.air + C.kb.x * C.kb.burstX)) * 1.2; VSL.y = Math.max(fall, C.glide.max) * 1.2; VSL.reach = Math.max(C.mace.airRange + C.fall.maceMax, C.swap.reach, C.spear.reach, 3 * T32) * 1.2 + C.halfW * 2 + 24; }
const VSC9 = { f: null, tp: -99, t0: 0, w0: 0, hits: [], near: [] };
function vsCheckReset() { Object.assign(VSC9, { f: null, tp: -99, t0: 0, hits: [], near: [] }); }
function vsCheckFrame(m) {
  if (!VSL.x) vsLimits(); const a = VSC9.f, r = m.p && m.p[0]; if (!r || !r.every(Number.isFinite)) { vsOdd('numbers', 2); return; } if (VS.co) return;
  if ((m.proj || []).some(q => /pearl/.test(q.k) && q.o && q.o.$ === 0)) VSC9.tp = m.t;
  if (a && m.t > a.t) { const n = m.t - a.t; if (n < 20 && G.match.phase === 'fight' && m.t - VSC9.tp > 45 && VS.P[0].alive && (Math.abs(r[0] - a.x) > VSL.x * n + 40 || Math.abs(r[1] - a.y) > VSL.y * n + 40)) vsOdd('speed'); }
  VSC9.f = { t: m.t, x: r[0], y: r[1] }; VSC9.near.push(Math.hypot(r[0] - m.p[1][0], r[1] - m.p[1][1])); if (VSC9.near.length > 48) VSC9.near.shift();
  const w = performance.now(); if (!VSC9.t0 || w - VSC9.w0 > 6000) { if (VSC9.t0 && (m.t - VSC9.t0) / ((w - VSC9.w0) / 1000) > 60 * 1.2 + 6) vsOdd('clock', 2); VSC9.t0 = m.t; VSC9.w0 = w; }
}
function vsCheckNews(m) {
  if (VS.co) return;   // you play on the same side
  if (!VSL.x) vsLimits(); const d = m[0], p = VS.P[0], M = G.match; if (!p) return;
  if (d && M.phase === 'fight') { const box = d.boxes != null && d.boxes < p.boxes; for (const a of ['totems', 'rockets', 'webs', 'orbitals']) if (d[a] != null && p[a] != null && d[a] > p[a] && !box) vsOdd(a, 2); if (d.health != null && d.health > (d.maxH || p.maxH || 10) + 0.6) vsOdd('health', 2); if (d.alive === true && p.alive === false) vsOdd('alive', 3); }
  const f = VSC9.f, t = performance.now(); if (f) for (const e of m.e || []) if (e[0] === 'e' && (e[1] === 'hit' || e[1] === 'smash') && !e[3] && e[2][0] && e[2][0].$ === 1) {   // the host's fighter has hit you: from where?
    if (Math.min(...VSC9.near) > VSL.reach) vsOdd('reach');   // not once near you in the last three quarters of a second (a pearl may carry him off right after the hit)
    if (e[1] === 'hit') { VSC9.hits.push(t); VSC9.hits = VSC9.hits.filter(q => t - q < 2000); if (VSC9.hits.length > 24) { vsOdd('hits'); VSC9.hits = []; } } }
  if (m.m && Array.isArray(m.m.score)) { const [a, b] = m.m.score, up = a - M.score[1]; if (up > 0 && (up > 1 || VS.P[1].alive && !(m[1] && m[1].alive === false)) || b < M.score[0]) vsOdd('score', VSODD); }   // this comes in order and complete, lag cannot explain it: a round won while you stand
}
