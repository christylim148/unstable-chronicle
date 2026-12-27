// ===== DUEL WITH A FRIEND, part 2: how it stays quick and fair on a slow line =====
// 60 ticks a second on both sides; the host says what is so 30 times a second.
//  - prediction: the guest's own fighter moves at once, with the game's own rules; every answer of the host is taken as the truth
//    and the keys he has not seen yet are played again on top of it
//  - interpolation: the other fighter is drawn a little in the past (vsShow in g8c), so he moves smoothly
//  - lag compensation: the host checks the guest's hits against where the host's fighter stood on the guest's screen
//  - effects are not sent: the host says "a hit", "a totem", "nine sparks here", and each game makes its own particles, shaking and sound
//  - nobody is trusted blindly: the host only takes keys and checks them, the guest checks what the host says (with slack, and never after one oddity)
Object.assign(VS, { sim: 0, by: 0, deep: 0, raw: [], credit: {}, seq: 0, past: [], inView: 0, gh: null, auth: null, authT: 0, ex: 0, ey: 0, odd: [], shownT: 0, fsw: null });
const VSOWN = new Set(['slot', 'prevSlot', 'glide', 'grounded', 'webT', 'slowFall', 'speedT', 'spd', 'invuln', 'hitFlash', 'swingSmash', 'swingSweep']);   // the guest's own fighter has these from the prediction
const VSQ = ['lvx', 'fallH', 'swAir', 'swapT', 'swapResetT', 'bufUse', 'landGrace', 'tapT', 'prevAir', 'wallT', 'slowFall', 'speedT', 'spd', 'webT', 'invuln', 'grounded', 'glide', 'slot', 'prevSlot', 'lungeHit', 'spdMul', 'slipT', 'pinT', 'swingSmash', 'swingSweep'];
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
    if (k === 'e') { if (by && vsOwed('e' + a)) continue; const f = VSFX[a]; if (!f) continue; const A = b.map(q => q && typeof q === 'object' && '$' in q ? VS.P[q.$] : q); f(...A); if (VSSHAKE[a]) shake(VSSHAKE[a](A)); }
    else if (k === 's') { if (!(by && vsOwed('s' + a))) SFX.play(a, b || undefined); } else if (k === 'x') SFX.cut(a, b); else if (k === 'f') G.floats.push(vsUnpack(a)); else if (k === 'c') chat(a, b); else if (k === 't') toast(a, b);
  }
}

// ---------- the guest's own fighter ----------
function vsStep(g, e, first) {
  const S0 = VS.sim, P0 = G.players, J0 = G.proj, H0 = G.strikes, f = VS.P[0], k = {}; VS.sim = first ? 1 : 2; VS.seq = e[0];
  if (fightOn()) { for (const a of ACTIONS) if (e[1] & VSB[a]) k[a] = true; vsNo(g, k); } g.key = k; g.netAim = e[2] || null;
  if (!VS.fsw) VS.fsw = SwordAddon.init({}); const foe = Object.assign({}, f, { cd: Object.assign({}, f.cd), stats: Object.assign({}, f.stats), key: {}, sw: first ? VS.fsw : Object.assign({}, VS.fsw) }); if (first && VS.fsw.cdT > 0) VS.fsw.cdT--;
  G.players = [g, foe]; G.proj = J0.map(q => q.o === G.hero ? Object.assign({}, q, { o: g }) : q); G.strikes = [];
  try { physics(g); separate(); actions(g); timers(g); g.prev = g.key; } finally { G.players = P0; G.proj = J0; G.strikes = H0; VS.sim = S0; }
}
// the host's word about the guest: everything the movement needs, and which key message he had seen by then
function vsOwnOut(f) { const p = VS.P[1], s = p.sw || SwordAddon.init(p), c = v => typeof v === 'boolean' ? +v : Math.round((v || 0) * 1000) / 1000; f.n = VS.inSeq; f.q = VSQ.map(a => c(p[a])); f.w = VSSW.map(a => c(s[a])); }
function vsOwnIn(m) {
  const h = G.hero, r = m.p[1], N = VSF.length, g = Object.assign({}, h, { remote: true, cd: {}, stats: Object.assign({}, h.stats), sw: {} }); VSF.forEach((a, j) => { g[a] = r[j]; }); VSC.forEach((c, j) => { g.cd[c] = r[N + j]; });
  VSQ.forEach((a, j) => { g[a] = VSQB.has(a) ? !!m.q[j] : m.q[j]; }); VSSW.forEach((a, j) => { g.sw[a] = j > 3 && j < 7 ? !!m.w[j] : m.w[j]; }); g.aim = m.a && m.a[1] ? { a: m.a[1][0], d: m.a[1][1] } : null; const s = m.r && m.r[1]; g.restock = s ? { t: s[0], need: s[1], x: s[2], y: s[3] } : null;
  const k = {}, e = VS.hist.find(q => q[0] === m.n); if (e) { for (const a of ACTIONS) if (e[1] & VSB[a]) k[a] = true; vsNo(g, k); } g.prev = g.key = k; return g;
}
function vsPredict() {
  const h = G.hero; if (!h.alive || !VS.P[0]) { VS.gh = null; return; } let g = VS.gh; const L = VS.hist, now = L[L.length - 1], m = VS.auth;
  if (m && m.t > VS.authT) {
    VS.authT = m.t; const ox = g ? g.x + VS.ex : h.x, oy = g ? g.y + VS.ey : h.y; g = vsOwnIn(m); for (const e of L) if (e[0] > m.n && e !== now) vsStep(g, e, false);
    // a small difference melts away over a few pictures, a big one (a pearl, a new round) is a jump
    VS.ex = ox - g.x; VS.ey = oy - g.y; VS.gap = Math.hypot(VS.ex, VS.ey); if (VS.gap > 110) { VS.ex = VS.ey = 0; h.x = g.x; h.y = g.y; }
  }
  if (!g) return; VS.gh = g; vsStep(g, now, true); VS.ex *= 0.82; VS.ey *= 0.82; if (Math.abs(VS.ex) < 0.05) VS.ex = 0; if (Math.abs(VS.ey) < 0.05) VS.ey = 0;
  const sl = h.slot, px = h.x, py = h.y; for (const a of VSMIR) h[a] = g[a]; for (const c in g.cd) h.cd[c] = g.cd[c]; h.x = g.x + VS.ex; h.y = g.y + VS.ey; h.px = Math.abs(px - h.x) > 90 ? h.x : px; h.py = Math.abs(py - h.y) > 90 ? h.y : py; if (h.slot !== sl) paintTouchIcons();
}

// ---------- the host looks at the guest's hits with the guest's eyes ----------
const VSBACK = 15;                                                            // a quarter of a second at most
function vsPastOut() { const f = VS.P[0]; VS.past.push([VS.tk, f.x, f.y]); if (VS.past.length > 40) VS.past.shift(); }
function vsAct(p) {
  const f = VS.P[0], H = VS.past; let dx = 0, dy = 0;
  if (VS.inView > 0 && f.alive && H.length > 1) { const T = clamp(VS.inView, VS.tk - VSBACK, VS.tk); let i = H.length - 1; while (i > 0 && H[i][0] > T) i--; const a = H[i], b = H[i + 1] || a, k = b[0] > a[0] ? clamp((T - a[0]) / (b[0] - a[0]), 0, 1) : 0, x = a[1] + (b[1] - a[1]) * k, y = a[2] + (b[2] - a[2]) * k; if (Math.abs(x - f.x) + Math.abs(y - f.y) < 420) { dx = x - f.x; dy = y - f.y; } }
  const top = f.fallH; f.x += dx; f.y += dy; VS.by = 1; try { actions(p); } finally { VS.by = 0; f.x -= dx; f.y -= dy; if (f.fallH !== top) f.fallH = f.y; }
}

// ---------- nobody is trusted blindly ----------
// An oddity counts one; they are forgotten after twenty seconds. Six of them, and the match is called off without a winner.
const VSODD = 6, VSWIN = 20000;
function vsOdd(what, n) { const t = performance.now(); if (!VS.live) return; for (let i = 0; i < (n || 1); i++) VS.odd.push([t, what]); VS.odd = VS.odd.filter(q => t - q[0] < VSWIN); if (VS.odd.length >= VSODD) { const w = {}; for (const q of VS.odd) w[q[1]] = (w[q[1]] || 0) + 1; netSend({ k: 'void', w: Object.keys(w).join(', ') }); vsVoid(Object.keys(w).join(', ')); } }
function vsVoid(why) { if (!VS.live) return; VS.live = false; VS.last = { none: true, why: String(why || '').slice(0, 60), score: G.match.score.slice() }; VS.ready = [false, false]; G.mode = 'result'; G.paused = false; SFX.hush(0.3); updateTouchVis(); vsView('lobby'); }
// the keys of the guest: whole numbers that go up, only keys that exist, a direction no longer than one
let vsKeyN = 0, vsKeyT = 0;
function vsCleanKeys(L) {
  if (!Array.isArray(L)) { vsOdd('keys'); return []; } const all = (1 << ACTIONS.length) - 1, o = [], t = performance.now(), top = VS.inQ.length ? VS.inQ[VS.inQ.length - 1][0] : VS.inSeq;
  for (const q of L.slice(-12)) { if (!Array.isArray(q) || !Number.isInteger(q[0]) || !Number.isInteger(q[1]) || q[1] < 0 || q[1] > all || q[0] > top + 900 && top > 0) { vsOdd('keys'); continue; } let a = q[2]; if (a) { const x = +a[0], y = +a[1], d = Math.hypot(x, y); a = Number.isFinite(d) && d > 0 ? d > 1 ? [x / d, y / d] : [x, y] : null; } if (q[0] > top) vsKeyN++; o.push([q[0], q[1], a || 0, Number.isFinite(q[3]) ? q[3] : 0]); }
  if (t - vsKeyT > 5000) { if (vsKeyT && vsKeyN > 60 * (t - vsKeyT) / 1000 * 1.25 + 40) vsOdd('clock', 2); vsKeyT = t; vsKeyN = 0; } return o;
}
// what the host says: could it be true? 20 % slack on every limit
const VSL = {};
function vsLimits() { const C = CFG, fall = Math.max(C.maxFall, C.mace.bounce, Math.sqrt(2 * C.gravity * C.wind.maxBlocks * T32), C.kb.y * C.kb.burstY); VSL.x = (Math.max(C.glide.max, C.moveSpeed * 1.4 + C.lunge.air + C.kb.x * C.kb.burstX)) * 1.2; VSL.y = Math.max(fall, C.glide.max) * 1.2; VSL.reach = Math.max(C.mace.airRange, C.swap.reach, C.spear.reach, 3 * T32) * 1.2 + C.halfW * 2 + 24; }
const VSC9 = { f: null, tp: -99, t0: 0, w0: 0, hits: [], near: [] };
function vsCheckReset() { Object.assign(VSC9, { f: null, tp: -99, t0: 0, hits: [], near: [] }); }
function vsCheckFrame(m) {
  if (!VSL.x) vsLimits(); const a = VSC9.f, r = m.p && m.p[0]; if (!r || !r.every(Number.isFinite)) { vsOdd('numbers', 2); return; }
  if ((m.proj || []).some(q => /pearl/.test(q.k) && q.o && q.o.$ === 0)) VSC9.tp = m.t;
  if (a && m.t > a.t) { const n = m.t - a.t; if (n < 20 && G.match.phase === 'fight' && m.t - VSC9.tp > 45 && VS.P[0].alive && (Math.abs(r[0] - a.x) > VSL.x * n + 40 || Math.abs(r[1] - a.y) > VSL.y * n + 40)) vsOdd('speed'); }
  VSC9.f = { t: m.t, x: r[0], y: r[1] }; VSC9.near.push(Math.hypot(r[0] - m.p[1][0], r[1] - m.p[1][1])); if (VSC9.near.length > 24) VSC9.near.shift();
  const w = performance.now(); if (!VSC9.t0 || w - VSC9.w0 > 6000) { if (VSC9.t0 && (m.t - VSC9.t0) / ((w - VSC9.w0) / 1000) > 60 * 1.2 + 6) vsOdd('clock', 2); VSC9.t0 = m.t; VSC9.w0 = w; }
}
function vsCheckNews(m) {
  if (!VSL.x) vsLimits(); const d = m[0], p = VS.P[0], M = G.match; if (!p) return;
  if (d && M.phase === 'fight') { const box = d.boxes != null && d.boxes < p.boxes; for (const a of ['totems', 'rockets', 'webs', 'orbitals']) if (d[a] != null && p[a] != null && d[a] > p[a] && !box) vsOdd(a, 2); if (d.health != null && d.health > (d.maxH || p.maxH || 10) + 0.6) vsOdd('health', 2); if (d.alive === true && p.alive === false) vsOdd('alive', 3); }
  const f = VSC9.f, t = performance.now(); if (f) for (const e of m.e || []) if (e[0] === 'e' && (e[1] === 'hit' || e[1] === 'smash') && !e[3] && e[2][0] && e[2][0].$ === 1) {   // the host's fighter has hit you: from where?
    if (Math.min(...VSC9.near) > VSL.reach) vsOdd('reach');   // not once near you in the last three quarters of a second (a pearl may carry him off right after the hit)
    if (e[1] === 'hit') { VSC9.hits.push(t); VSC9.hits = VSC9.hits.filter(q => t - q < 2000); if (VSC9.hits.length > 14) { vsOdd('hits'); VSC9.hits = []; } } }
  if (m.m && Array.isArray(m.m.score)) { const [a, b] = m.m.score, up = a - M.score[1]; if (up > 0 && (up > 1 || VS.P[1].alive && !(m[1] && m[1].alive === false)) || b < M.score[0]) vsOdd('score', VSODD); }   // this comes in order and complete, lag cannot explain it: a round won while you stand
}
