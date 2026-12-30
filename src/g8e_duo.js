// ===== THE TOWER FOR TWO =====
// Two people climb together. The host's device runs the floor (enemies, hits, rewards), the other one plays its own climber at once and shows the rest a little later,
// exactly as in a duel with a friend (g8c, g8d). What is different here:
//  - both are on the same side, and there are many enemies. They get a number when they come in (VS.P: 0 the host, 1 the guest, from 2 on everybody else)
//  - for a hit of the guest every enemy stands where the guest saw him: the guest says which moment he was looking at, the host remembers a third of a second
//  - the short protection after a hit counts for each of the two on its own, so nobody's hit is swallowed by the other one's
//  - everybody has a pack of his own: supplies, gear, restocks and the three things to choose from
//  - whoever falls stays down until the friend helps him up or the floor is cleared. Only when both are down the climb is over
// VS.co: the climb { ep: number of this floor start, f, seed, diff, kills, t, names, runs: [host, guest], done: [taken?], got: [what], phase }
Object.assign(VS, { yw: 'Wemmbu', born: [], from: '', goOn: true, tw: null, seen: new Map(), fi: new Map(), fgs: new Map(), inT: 0 });
const coWho = () => VS.wh || (TWR().who === 'You' ? 'Wemmbu' : TWR().who);   // the climber for this evening: whoever joins gets the other one, unless he chooses
const coMe = () => vsHost() ? 0 : 1, coMate = () => VS.co && VS.live ? VS.P[1 - coMe()] : null, coName = () => VS.you ? VS.you.name : VS.co ? VS.co.names[1 - coMe()] : 'Your friend', coCopy = o => JSON.parse(JSON.stringify(o));
const COSS = ['health', 'abs', 'alive', 'gone', 'totems', 'gaps', 'boxes', 'slot', 'glide', 'grounded', 'skin', 'webT', 'burnT', 'slowFall', 'swingSmash', 'swingSweep', 'hitFlash', 'revealT', 'maxH'];   // what the guest hears about an enemy
const COBACK = 22;   // so many ticks back an enemy can be hit
function coOpen9() { const t = TWR(); return t.tops > 0 || t.best >= TOPF; }   // the top was reached on this device
// a climb from the save or from the other side: only what this version knows
function coClean(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.runs) || d.runs.length !== 2) return null; const n = num9, diff = DIFF9[d.diff] ? d.diff : 'normal', f = n(d.f, 0, 999, 0), done = [0, 1].map(i => !!(d.done && d.done[i])), runs = d.runs.map((q, i) => normRun9(Object.assign({}, q, { f, diff }), { who: 'Wemmbu', diff }, true)); if (!runs[0] || !runs[1]) return null;
  if (d.phase !== 'floor' && d.phase !== 'over' && runs.some((r, i) => !done[i] && !r.offer)) return null;
  return { ep: n(d.ep, 0, 1e9, 0), f, seed: runs[0].seed, diff, kills: n(d.kills, 0, 1e6, 0), t: n(d.t, 0, 1e9, 0), names: [0, 1].map(i => vsClean({ name: d.names && d.names[i] }).name), runs, done, got: [0, 1].map(i => d.got && CARDS9[d.got[i]] ? d.got[i] : ''), phase: ['pick', 'floor', 'over'].includes(d.phase) ? d.phase : 'pick', by: d.by ? vsClean({ name: d.by }).name : '' };
}
function coKeep() { TWR().duo = coCopy(VS.co); persist(); }
function coScore(f) { const t = TWR(); t.duoBest = Math.max(t.duoBest, f); if (f === TOPF) t.tops++; persist(); }

// ---------- the way of a climb. The host decides, the guest is told the whole state each time ----------
const coTell = () => netSend({ k: 'co', s: VS.co });
function coBegin() {
  const t = TWR(), old = VS.goOn && t.duo, names = [VS.me.name, VS.you.name]; let S = old ? coClean(coCopy(t.duo)) : null;
  if (!S) { const seed = Math.random() * 1e9 | 0, run = (who, sd) => { const r = newRun9({ who, diff: t.diff }); r.f = 0; r.seed = sd; r.offer = offer9(r); return r; }; S = { f: 0, seed, diff: t.diff, kills: 0, t: 0, runs: [run(coWho(), seed), run(VS.yw, mix32(seed, 77) >>> 0)], done: [false, false], got: ['', ''], phase: 'pick', by: '' }; }
  VS.mineCo = true; S.names = names; S.ep = 1 + (Math.random() * 9e8 | 0); VS.co = S; VS.ready = [false, false]; VS.last = null; if (S.done[0] && S.done[1]) coNext(); else { S.phase = 'pick'; coTell(); coPick(); }
}
// choosing: a floor is behind them (or none yet)
function coPick() { VS.live = false; VS.pause = null; VS.note = ''; G.paused = true; if (G.match) G.match.phase = 'over'; boxStrip(); updateTouchVis(); if (overlayOpen('mp')) closeAllOverlays(); towerView(VS.co.f === TOPF && !VS.co.done[coMe()] ? 'top' : 'pick'); }
function coTake(id) {
  const S = VS.co, me = coMe(); if (!S || S.phase !== 'pick' || S.done[me]) return; const r = S.runs[me]; if (!r.offer || !r.offer.includes(id)) return;
  if (vsHost()) { coGive(0, id); netSend({ k: 'tkd', f: S.f, i: 0, id }); coKeep(); coBoth(); } else { S.done[1] = true; S.got[1] = id; netSend({ k: 'tk', f: S.f, id }); } towerDraw();
}
function coGive(i, id) { const S = VS.co, r = S.runs[i]; CARDS9[id].take(r); r.got.push(id); r.offer = null; S.done[i] = true; S.got[i] = id; }
function coBoth() { const S = VS.co; if (!S.done[0] || !S.done[1]) return; const ep = S.ep; setTimeout(() => { if (VS.co === S && S.ep === ep && NET.open && vsHost() && S.phase === 'pick') coNext(); }, 650); }
function coNext() { const S = VS.co; S.f++; for (const r of S.runs) { r.f = S.f; r.offer = null; } S.done = [true, true]; S.got = ['', '']; S.phase = 'floor'; S.ep++; const K = coCopy(S); K.f--; for (const r of K.runs) r.f--; TWR().duo = K; persist(); coTell(); coFloor(); }
function coFloor() {
  const S = VS.co, me = coMe(); VS.pause = null; floor9(S.runs[0], S); const m = G.match; m.tower = S.runs[me]; vsWire(); VS.live = true;
  const P = S.runs.map((r, i) => { const p = climber9(r, T9.a + (i ? 5 : 8), S.names[i]); p.vs = i; p.role = 'hero'; p.dropApples = false; p.nameColor = '#9fd0ff'; p.up9 = 0; p.falls = 0; return p; }); VS.P = P; P[1 - me].remote = true; P[1 - me].trim9 = VS.you && VS.you.t || ''; G.hero = P[me]; G.orbitalOn = !!G.hero.orb9;
  if (vsHost()) towerWave(true); m.phase = 'count'; m.t = 0; if (G.fade < 1) G.fade = 1; floorOn9();
}
function coCleared() {
  const S = VS.co; if (!S) return; S.runs.forEach((r, i) => { const h = VS.P[i]; for (const k in SUP9) r[k] = h[k]; r.box = h.tbox.slice(); r.t = S.t; r.offer = offer9(r); }); S.done = [false, false]; S.got = ['', '']; S.phase = 'pick'; S.ep++; coKeep(); coScore(S.f); coTell(); coPick();
}
function coOver() { const S = VS.co; if (!S) return; S.phase = 'over'; S.by = VS.P[0].lastHitBy && VS.P[0].lastHitBy.name || VS.P[1].lastHitBy && VS.P[1].lastHitBy.name || ''; S.ep++; TWR().duo = null; persist(); coTell(); coFallen(); }
function coFallen() { VS.live = false; VS.pause = null; VS.ready = [false, false]; if (G.match) G.match.phase = 'over'; G.mode = 'result'; G.paused = true; boxStrip(); updateTouchVis(); if (overlayOpen('mp')) closeAllOverlays(); towerView('over'); }
// both back in the lobby, the next climb begins at the bottom
function coLobbyAgain() { VS.co = null; VS.last = null; closeAllOverlays(); vsView('lobby'); }
function coLeave() { netEnd(); coHome(); }
function coHome() { const play = G.mode !== 'menu'; VS.live = false; VS.co = VS.pause = VS.you = null; VS.ready = [false, false]; VS.err = VS.note = VS.errK = ''; VS.mode = 'duel'; G.paused = false; const tw = VS.from === 'tower'; if (play) { if (LIB.ok) LIB.back = 'tower'; toMenu(); } else if (LIB.on) closeAllOverlays(); else openOverlay('title', true); if (tw) towerView('duo'); else if (!play) vsView('home'); }

// ---------- messages of this mode ----------
const coLobbyOut = () => { const t = TWR(), g = VS.goOn && t.duo; netSend({ k: 'tw', d: g ? t.duo.diff : t.diff, f: g ? t.duo.f : -1, w: g ? t.duo.runs.map(r => r.who) : null, me: coWho() }); };
function coOpened() {
  vsHello(); if (!vsHost()) { if (!VS.live && !VS.co) vsView('lobby'); else if (VS.co && VS.live) { VS.snaps = []; vsGhostReset(); vsPause(true, 'back'); } else if (overlayOpen('tower')) towerDraw(); if (VS.co && VS.co.phase === 'pick' && VS.co.got[1]) netSend({ k: 'tk', f: VS.co.f, id: VS.co.got[1] }); return; }
  if (!VS.co) { coLobbyOut(); vsView('lobby'); return; } if (!VS.live) { coTell(); if (overlayOpen('tower')) towerDraw(); coBoth(); return; }
  // in the middle of a floor: everything once more
  VS.sent = []; VS.grid = null; VS.m = ''; VS.snaps = []; VS.born = VS.P.slice(2).map(p => p.born9); vsGhostReset(); vsPause(true, 'back');
}
function coMsg(m) {
  if (m.k === 'tw') { if (!vsHost()) { VS.mode = 'tower'; VS.tw = { d: DIFF9[m.d] ? m.d : 'normal', f: num9(m.f, -1, 999, -1), w: Array.isArray(m.w) && m.w.every(k => WHO9[k]) ? m.w : null }; VS.ready[0] = false; if (!VS.co) { if (!VS.whSet && WHO9[m.me]) VS.wh = m.me === 'Wemmbu' ? 'FlameFrags' : 'Wemmbu'; vsHello(); vsDraw(); } } return true; }
  if (m.k === 'co') { if (vsHost()) return true; const S = coClean(m.s); if (!S) return true; const was = VS.co; VS.mineCo = false; VS.mode = 'tower'; VS.co = S; VS.ready = [false, false]; if (S.phase === 'floor') coFloor(); else if (S.phase === 'over') coFallen(); else { const cleared = was && was.phase === 'floor'; if (was && was.phase === 'pick' && was.f === S.f && was.got[1] && !S.done[1]) { S.done[1] = true; S.got[1] = was.got[1]; } if (cleared) coScore(S.f); if (was && was.phase === 'pick' && was.f === S.f && overlayOpen('tower')) towerDraw(); else coPick(); } return true; }
  if (m.k === 'tk') { const S = VS.co; if (vsHost() && S && S.phase === 'pick' && !S.done[1] && m.f === S.f && S.runs[1].offer && S.runs[1].offer.includes(m.id)) { coGive(1, m.id); coKeep(); coBoth(); if (overlayOpen('tower')) towerDraw(); } return true; }
  if (m.k === 'tkd') { const S = VS.co; if (!vsHost() && S && m.f === S.f && CARDS9[m.id]) { S.done[0] = true; S.got[0] = m.id; if (overlayOpen('tower')) towerDraw(); } return true; }
  return false;
}
function coMaybe() { if (vsHost() && !VS.live && !VS.co && VS.ready[0] && VS.ready[1] && VS.you && NET.open) coBegin(); }
const coInfo = () => { const t = TWR(), g = VS.goOn && t.duo; return { name: VS.me.name, mode: 'tower', detail: 'The Tower, ' + DIFF9[g ? t.duo.diff : t.diff].name + ', from floor ' + (g ? t.duo.f + 1 : 1) }; };
function coOpenRoom(goOn) { VS.goOn = !!goOn; VS.wh = ''; VS.whSet = false; VS.mode = 'tower'; VS.from = 'tower'; VS.co = null; vsOpen(); }

// ---------- enemies come in ----------
function coWire() { if (!VS.co) return; VS.born = []; VS.seen = new Map(); VS.fi = new Map(); VS.fgs = new Map(); VS.inT = 0; }
function coBorn(p, D, c, k, boss) { if (!vsHost()) return; p.vs = VS.P.length; VS.P.push(p); p.past9 = []; p.im9 = { inv: 0, hit: false, cd: 0, last: 0 }; p.pops9 = 0; p.born9 = [p.vs, D.key, c, k, boss ? 1 : 0, p.name, p.skin]; VS.born.push(p.born9); }
function coBirths(L) {
  const m = G.match; for (const q of L) { if (!Array.isArray(q) || !Number.isInteger(q[0]) || q[0] !== VS.P.length || q[0] > 90) continue; const D = DUELS.find(d => d.key === q[1]); if (!D) continue; m.nth = num9(q[3], 1, 99, 1) - 1; const p = towerFoe(VS.co.runs[0], D, num9(q[2], T9.a, T9.b, T9.b - 8), { boss: !!q[4] }); p.vs = q[0]; VS.P.push(p); p.name = vsText(q[5], 40) || p.name; coSkin(p, q[6]); if (q[4]) boss9(p); }
}
function coSkin(p, s) { const [k, mat, mask] = String(s).split('|'); p.skin = mat ? dress(k, mat, +mask) : R.skins[k] ? k : p.skin; }

// ---------- who goes for whom ----------
// Each of the two has as many at his heels as he would have alone. Whoever has a turn keeps it as long as it makes sense; the others wait at a distance
function coTurns() {
  const m = G.match, C = VS.P.slice(0, 2).filter(p => p.alive), L = foes(); if (!C.length) return; const per = m.plan.boss ? m.called ? Math.max(1, 2 + DIFF9[m.co.diff].more) : 1 : m.plan.t || 2, max = C.length > 1 ? Math.min(per, Math.ceil(L.length / 2)) : per, n = new Map(C.map(c => [c, 0])), Q = [];
  for (const f of L) { if (!f.bot) continue; for (const c of C) Q.push([Math.hypot(f.x - c.x, (f.y - c.y) * .5) - (f.duel === c ? 5 * T32 : 0) - (f.heroToken ? 2 * T32 : 0) - (f.boss ? 900 * T32 : 0), f, c]); }
  const got = new Set(); for (const [, f, c] of Q.sort((a, b) => a[0] - b[0])) if (!got.has(f) && n.get(c) < max) { got.add(f); n.set(c, n.get(c) + 1); f.duel = c; f.heroToken = true; f.bot.gap = null; f.bot.follow = c; }
  for (const f of L) if (!got.has(f) && f.bot) { f.heroToken = false; f.duel = null; f.bot.gap = 8 + (f.id % 5) * 1.5; f.bot.follow = C.reduce((a, c) => Math.abs(c.x - f.x) < Math.abs(a.x - f.x) ? c : a); }
}

// ---------- falling, and helping up ----------
const CO_UP = 170;
function coKill(p) { const S = VS.co, by = p.lastHitBy; S.kills++; if (by && (by.vs === 0 || by.vs === 1)) S.runs[by.vs].kills++; }
// true: the other one still stands, the fight goes on
function coFell(p) {
  const o = VS.P[1 - p.vs]; p.falls++; p.up9 = 0; p.glide = false; p.restock = null; p.vx = p.vy = p.kvx = p.lvx = 0; const g = surfaceY(p.x, p.y + CFG.halfH); if (g > rowY(T9.F - 4)) p.y = Math.min(p.y, g + CFG.halfH + 1); p.px = p.x; p.py = p.y; if (!o.alive) return false;
  toastFor(o, p.name + ' is down. Stand next to them to help them up', 3200); return true;
}
function coRaise() {
  if (G.match.phase !== 'fight') return; for (const p of VS.P.slice(0, 2)) { const o = VS.P[1 - p.vs]; if (p.alive || !o.alive) continue; const need = CO_UP * (1 + .4 * (p.falls - 1)), near = Math.abs(o.x - p.x) < T32 * 1.7 && Math.abs(o.y - p.y) < T32 * 2.2 && !o.glide && o.hurtT > 24;
    p.up9 = near ? p.up9 + 1 / need : Math.max(0, p.up9 - .6 / need); if (near && Math.round(p.up9 * need) % 28 === 1) SFX.play('equip1', { x: p.x, vol: .35, rate: 1 + p.up9 * .5 });
    if (p.up9 >= 1) { p.up9 = 0; p.alive = true; p.gone = false; p.deadT = 0; p.health = Math.min(p.maxH, 5); p.abs = 2; p.invuln = 110; p.invHit = false; p.eat = -1; p.hurtT = 99; p.webT = p.slowFall = p.witherT = 0; p.kvx = p.vy = 0; p.y += 2; p.fallH = p.y; p.lastHitBy = null; SFX.play('levelup', { x: p.x, vol: .8, rate: 1.2 }); fxSparkle(p.x, p.y, [140, 230, 160], 26); chat(o.name + ' helps ' + p.name + ' up', '#9ff0a8'); }
  }
}

// ---------- the host's step ----------
function coPast() { for (let i = 2; i < VS.P.length; i++) { const p = VS.P[i]; if (!p.alive || p.gone) continue; p.past9.push([VS.tk, p.x, p.y]); if (p.past9.length > COBACK + 2) p.past9.shift(); } }
function coPastAt(p, T) { const L = p.past9; if (!L.length || !(T < L[L.length - 1][0])) return null; let i = L.length - 1; while (i > 0 && L[i][0] > T) i--; const a = L[i], b = L[i + 1] || a, k = b === a ? 0 : clamp((T - a[0]) / (b[0] - a[0]), 0, 1), far = Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 150; return far ? [b[1], b[2]] : [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
// every enemy where the guest saw him, and with the protection that counts for the guest
function coAsSeen(E, T, fn) {
  const L = []; for (const e of E) { const I = e.im9; if (e.pops9 !== e.stats.pops) { e.pops9 = e.stats.pops; I.inv = Math.max(I.inv, e.invuln); I.hit = false; } if (I.inv > 0) I.inv--; if (I.cd > 0) I.cd--; const q = coPastAt(e, T), dx = q ? q[0] - e.x : 0, dy = q ? q[1] - e.y : 0, s = e.sw || SwordAddon.init(e); L.push([e, dx, dy, e.fallH, e.invuln, e.invHit, s.cdT, s.lastHurt]); e.x += dx; e.y += dy; e.invuln = I.inv; e.invHit = I.hit; s.cdT = I.cd; s.lastHurt = I.last; }
  try { fn(); } finally { for (const [e, dx, dy, top, inv, hit, cd, last] of L) { const I = e.im9, s = e.sw; e.x -= dx; e.y -= dy; if (e.fallH !== top) e.fallH = e.y; I.inv = e.invuln; I.hit = e.invHit; I.cd = s.cdT; I.last = s.lastHurt; e.invuln = inv; e.invHit = hit; s.cdT = cd; s.lastHurt = last; if (e.pops9 !== e.stats.pops) { e.pops9 = e.stats.pops; e.invuln = Math.max(inv, I.inv); e.invHit = false; } } }
}
function coGuestStep(p, m) {
  let k = {}; if (m && m.bot) k = m.bot; else { if (m) { VS.inSeq = m[0]; VS.inMask = m[1]; VS.inAim = m[2] || null; if (Number.isFinite(m[3])) VS.inT = clamp(m[3], VS.tk - COBACK, VS.tk); if (Number.isInteger(m[4]) && p.tbox && m[4] >= 0 && m[4] < p.tbox.length && !p.restock) p.boxSel = m[4]; } if (m && fightOn()) for (const a of ACTIONS) if (VS.inMask & VSB[a]) k[a] = true; }
  vsNo(p, k); p.key = k; p.netAim = VS.inAim; if (k.use && !p.prev.use) p.use9 = G.tick; const E = foes().filter(e => e.im9);
  VS.by = 1; try { wall9(p); physics(p); coAsSeen(E, m && !m.bot ? VS.inT : VS.tk, () => { for (const e of E) softPush(p, e); actions(p); updateProj(true); }); voidCheck(p); timers(p); } finally { VS.by = 0; } p.prev = p.key; if (p.hitFlash > 0) p.hitFlash--;
  VS.sn++; const t = performance.now(); vsClock(VS.gc, VS.sn, t); VS.gs.push([VS.sn, p.x, p.y]); if (VS.gs.length > 40) VS.gs.shift();
}
function coHostTick() {
  const [f, p] = VS.P, Q = VS.inQ, B = VS.P.slice(2).filter(b => !b.gone); if (window.__AUTO && f.bot) botTick(f); else readInput(f); G.clickUse = false; tapped.clear(); if (!fightOn()) f.key = {}; if (!f.alive) f.key = {};
  if (window.__AUTO && p.bot) { botTick(p); coGuestStep(p, { bot: fightOn() ? p.key : {} }); }
  else { VS.bank = Math.min(24, VS.bank + 1.03); let n = 0; while (Q.length && VS.bank >= 1 && n < 8) { const m = Q[0], miss = VS.inSeq >= 0 && m[0] > VS.inSeq + 1 && m[0] - VS.inSeq < 40; vsGuestStep(p, miss ? [VS.inSeq + 1, VS.inMask, VS.inAim, m[3], m[4]] : Q.shift()); VS.bank--; n++; } if (n) VS.idle = 0; else if (++VS.idle > 18) vsGuestStep(p, null); }
  for (const b of B) { botTick(b); if (G.icarts.length) cartDodge(b); if (!fightOn()) b.key = {}; }
  physics(f); for (const b of B) physics(b); separate(B); for (const b of B) { if (!b.alive) continue; softPush(f, b); softPush(b, f); softPush(b, p); }
  actions(f); for (const b of B) actions(b); updateProj(false); if (G.icarts.length) cartsTick(); updateItems(); updateStrikes(); updateWebs();
  for (const q of [f, ...B]) { voidCheck(q); timers(q); q.prev = q.key; if (q.hitFlash > 0) q.hitFlash--; }
}

// ---------- what the host says ----------
// an enemy in one line: place and speed first, then what is mostly zero (left out at the end)
const r1 = v => Math.round(v * 10) / 10, COF = ['swing', 'eat', 'spearLunge', 'spearAnim', 'lungeFx', 'swapGlow', 'bowDraw', 'kvx'], COCT = ['kind', 'x', 'y', 't', 'F', 'T2', 'T3', 'rail', 'cart', 'fire', 'fx', 'fy', 'ax', 'ay', 'avx', 'avy', 'idle'];
function coFrame(f) {
  f.fl = VS.co.ep; f.e = []; for (let i = 2; i < VS.P.length; i++) { const p = VS.P[i]; if (p.gone || !p.alive && p.deadT > 20) continue; const a = [i, r1(p.x), r1(p.y), r1(p.vx), r1(p.vy), p.dir > 0 ? 1 : 0, p.hurtT < 40 ? 40 - p.hurtT : 0, ...COF.map(k => { const v = p[k] || 0; return k === 'eat' ? v + 1 : r1(v); })]; while (a.length > 5 && !a[a.length - 1]) a.pop(); f.e.push(a); if (p.restock) (f.er || (f.er = {}))[i] = [p.restock.t, p.restock.need, r1(p.restock.x), r1(p.restock.y)]; if (p.ct) (f.eh || (f.eh = {}))[i] = [p.ct.load, p.ct.draw || 0, p.ct.item || 0, p.ct.shot || 0]; }
  if (G.icarts.length) f.ic = G.icarts.map(c => COCT.map(k => typeof c[k] === 'number' ? r1(c[k]) : c[k] || 0)); const d = VS.P.slice(0, 2).map(p => Math.round(p.up9 * 100)); if (d[0] || d[1]) f.up = d;
}
// the rarer things: only when they have changed
function coNews(p, i, S, d) {
  let n = 0; const put = (k, v) => { if (S[k] !== v) { S[k] = v; d[k] = v; n++; } }; if (i > 1) { put('su', p.shield && p.shield.up ? 1 : 0); return n; } put('tb', p.tbox.join()); put('ob', p.orb9 ? 1 : 0); put('dd', rd(p.dmgDealt)); return n;
}
function coNewsIn(p, d) {
  if ('su' in d && p.shield) p.shield.up = !!d.su; if ('dd' in d) p.dmgDealt = +d.dd || 1; if ('tb' in d) { p.tbox = String(d.tb).split(',').filter(k => BOX9[k]); p.boxSel = clamp(p.boxSel | 0, 0, Math.max(0, p.tbox.length - 1)); if (vsMine(p)) boxStrip(); }
  if ('ob' in d) { p.orb9 = !!d.ob; if (vsMine(p) && G.orbitalOn !== p.orb9) { G.orbitalOn = p.orb9; paintTouchIcons(); } } if ('alive' in d && d.alive && !p.alive) { p.deadT = 0; p.up9 = 0; }
}
function coMatchIn(q) { const M = G.match, was = M.phase; M.phase = q.phase; M.t = q.t; if (q.w) { M.wave = num9(q.w[0], 0, 99, 0); M.down = num9(q.w[1], 0, 99, 0); M.total = num9(q.w[2], 0, 99, 1); M.won = !!q.w[3]; } if (was === 'count' && M.phase === 'fight') VS.seen.clear(); }
const coImmOut = () => { const L = []; for (let i = 2; i < VS.P.length; i++) { const p = VS.P[i], I = p.im9; if (!p.alive || p.gone) continue; const inv = p.pops9 !== p.stats.pops ? Math.max(I.inv, p.invuln) : I.inv; if (inv > 0 || I.cd > 0) L.push([i, inv, I.hit ? 1 : 0, I.cd, rd(I.last)]); } return L; };
function coImmIn(L) { VS.fi.clear(); if (Array.isArray(L)) for (const q of L) VS.fi.set(q[0], { inv: q[1], hit: !!q[2], cd: q[3], last: q[4] }); }

// ---------- the guest ----------
// each message of his keys: number, keys, direction of flight, the moment he sees, the restock he has chosen
function coKeys(b, v) {
  const h = G.hero, at = []; for (let i = 2; i < VS.P.length; i++) { const p = VS.P[i]; if (p.alive && !p.gone && p.ix != null) at.push([i, p.ix, p.iy]); } VS.hist.push([++VS.my, b, v ? v.map(rd) : 0, rd(VS.T || 0), h.boxSel | 0]); VS.seen.set(VS.my, at); if (VS.hist.length > 90) VS.seen.delete(VS.hist.shift()[0]);
  netFast({ k: 'i', q: VS.hist.slice(-8), e: VS.co.ep }); coKnockSafe(); G.players = VS.P.filter(p => p.vs < 2 || !p.gone && (p.alive || p.deadT < 90)); boxStrip();
}
function coKnockSafe() { for (const [i] of VS.fgs) if (!VS.P[i] || !VS.P[i].alive || VS.P[i].gone) VS.fgs.delete(i); }
function coStep(g, e, first) {
  const S0 = VS.sim, P0 = G.players, J0 = G.proj, H0 = G.strikes, k = {}, L = []; VS.sim = first ? 1 : 2; VS.seq = e[0]; if (fightOn()) { for (const a of ACTIONS) if (e[1] & VSB[a]) k[a] = true; vsNo(g, k); } g.key = k; g.netAim = e[2] || null;
  for (const [i, x, y] of VS.seen.get(e[0]) || []) { const q = VS.P[i]; if (!q || !q.alive || q.gone) continue; let I = VS.fi.get(i); if (!I) VS.fi.set(i, I = { inv: 0, hit: false, cd: 0, last: 0 }); if (I.inv > 0) I.inv--; if (I.cd > 0) I.cd--; const o = Object.create(q); o.x = x; o.y = y; o.invuln = I.inv; o.invHit = I.hit; o.struck = false; SwordAddon.init(o); o.sw.cdT = I.cd; o.sw.lastHurt = I.last; o.i9 = i; o.I9 = I; L.push(o); }
  G.players = [g, ...L]; G.proj = VS.mine; for (const q of G.proj) q.o = g; G.strikes = [];
  try { wall9(g); physics(g); for (const o of L) softPush(g, o); actions(g); updateProj(true); timers(g); g.prev = g.key; } finally { VS.mine = G.proj; G.players = P0; G.proj = J0; G.strikes = H0; VS.sim = S0; }
  for (const o of L) { const I = o.I9; I.inv = o.invuln; I.hit = o.invHit; I.cd = o.sw.cdT; I.last = o.sw.lastHurt; if (first && o.struck) { const z = Object.create(VS.P[o.i9]); Object.assign(z, { x: o.x, y: o.y, px: o.x, py: o.y, vx: o.vx, vy: o.vy, kvx: o.kvx, lvx: 0, grounded: false, fallH: o.y, glide: false, webT: 0, faceTo: 0, walkTo: null, restock: null, key: {}, t: 0, seq: e[0], fade: 0 }); VS.fgs.set(o.i9, z); } }
}
// everybody who is not one of the two, between the two newest messages
function coShow(a, b, k, on) {
  const idx = s => s.m9 || (s.m9 = new Map((s.e || []).map(q => [q[0], q]))), A = idx(a), B = idx(b), Z = k < .5 ? a : b;
  for (let i = 2; i < VS.P.length; i++) {
    const p = VS.P[i]; let q = A.get(i), w = B.get(i); if (!q && !w) continue; q = q || w; w = w || q; const far = Math.abs(q[1] - w[1]) + Math.abs(q[2] - w[2]) > 150, K = far ? k < .5 ? 0 : 1 : k, z = k < .5 ? q : w; p.x = q[1] + (w[1] - q[1]) * K; p.y = q[2] + (w[2] - q[2]) * K; p.vx = z[3] || 0; p.vy = z[4] || 0; p.dir = z[5] ? 90 : -90; p.hurtT = z[6] ? 40 - z[6] : 99; COF.forEach((f, j) => { const v = z[7 + j] || 0; p[f] = f === 'eat' ? v - 1 : v; });
    if (on) { p.x += (p.vx + p.kvx) * on; if (!p.grounded) p.y += p.vy * on; } p.ix = p.x; p.iy = p.y; p.px = p.x; p.py = p.y; const r = Z.er && Z.er[i]; p.restock = r ? { t: r[0], need: r[1], x: r[2], y: r[3] } : null; const h = Z.eh && Z.eh[i]; if (h && p.ct) { p.ct.load = h[0]; p.ct.draw = h[1]; p.ct.item = h[2] || ''; p.ct.shot = h[3]; }
  }
  const me = coMe(); VS.P.slice(0, 2).forEach((p, i) => { p.up9 = Z.up ? Z.up[i] / 100 : 0; }); if (VS.zi !== Z.t) { VS.zi = Z.t; G.icarts = (Z.ic || []).map(c => { const o = {}; COCT.forEach((f, j) => { o[f] = c[j]; }); return o; }); } if (VS.P[me].alive === false) VS.gh = null;
}
function coKnockTick() { for (const [i, g] of VS.fgs) { const f = VS.P[i]; g.t++; if (!f.alive || g.fade >= 16) { VS.fgs.delete(i); continue; } if (VS.shownN >= g.seq || g.t > 40) g.fade++; const P0 = G.players, S0 = VS.sim; VS.sim = 2; G.players = [g]; g.key = { left: f.vx < -1, right: f.vx > 1 }; g.px = g.x; g.py = g.y; try { physics(g); } finally { G.players = P0; VS.sim = S0; } } }
function coKnocked() { for (const [i, g] of VS.fgs) { const f = VS.P[i]; if (Math.abs(g.x - f.x) + Math.abs(g.y - f.y) > 420) { VS.fgs.delete(i); continue; } const z = 1 - g.fade / 16, w = z * z * (3 - 2 * z), a = clamp(acc / STEP, 0, 1); f.x += (g.px + (g.x - g.px) * a - f.x) * w; f.y += (g.py + (g.y - g.py) * a - f.y) * w; f.px = f.x; f.py = f.y; f.hurtT = Math.min(f.hurtT, g.t); } }

// ---------- the picture ----------
// the camera: your own climber, or your friend as long as you are down
function coEyes() { const h = G.hero, o = h && !h.alive && VS.co && VS.live ? coMate() : null; return o && o.alive ? o : h; }
function coFace(p, x, y, z) { const sk = R.skins[p.dressKey] || R.skins[p.skin]; if (sk) { const Q = sk.img, s = Q.width / 16; R.g.drawImage(Q, 4 * s, 0, 8 * s, 8 * s, x, y, z, z); } }
function coHud(h, x, y) {
  const g = R.g, o = coMate(), me = G.hero, m = G.match; if (!o) return; const w = 62 * h, z = 13 * h, f = clamp(o.health / o.maxH, 0, 1); y += 4 * h;
  if (!(G.touch && me.tbox && me.tbox.length)) coBadge(h, x, y, w, z, o, f); else coBadge(h, x + 74 * h, y - 15 * h, w, z, o, f);
  // on the ground: who is down, and how far the help has come
  for (const p of [me, o]) if (!p.alive && m.phase === 'fight') {
    const X = SX(p.x), Y = SY(p.y - CFG.halfH), s = R.s, r = 15 * s, b = Math.sin(G.tick / 14) * 2 * s; g.fillStyle = 'rgba(10,8,14,.72)'; g.beginPath(); g.arc(X, Y - 34 * s + b, r, 0, 6.3); g.fill(); coFace(p, X - 8 * s, Y - 42 * s + b, 16 * s); g.lineWidth = 3.2 * s; g.strokeStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.arc(X, Y - 34 * s + b, r, 0, 6.3); g.stroke(); if (p.up9 > 0) { g.strokeStyle = '#8dffa6'; g.beginPath(); g.arc(X, Y - 34 * s + b, r, -Math.PI / 2, -Math.PI / 2 + p.up9 * Math.PI * 2); g.stroke(); }
    g.strokeStyle = p.up9 > 0 ? 'rgba(141,255,166,.8)' : 'rgba(255,255,255,.4)'; g.lineWidth = 2 * s; g.beginPath(); g.ellipse(X, Y, T32 * 1.7 * s, 7 * s, 0, 0, 6.3); g.stroke();
  }
  // out of sight: his face at the edge of the picture
  const X = SX(o.x), Y = clamp(SY(o.y), 60 * h, R.H - 90 * h), E = 13 * h; if (X < -8 || X > R.W + 8) { const left = X < 0, ex = left ? E + 5 * h : R.W - E - 5 * h; g.fillStyle = 'rgba(10,8,14,.7)'; g.beginPath(); g.arc(ex, Y, E, 0, 6.3); g.fill(); g.strokeStyle = o.alive ? '#9fd0ff' : '#ff7a7a'; g.lineWidth = 1.6 * h; g.stroke(); coFace(o, ex - 7 * h, Y - 7 * h, 14 * h); g.fillStyle = g.strokeStyle; g.beginPath(); const t = left ? -1 : 1; g.moveTo(ex + t * (E + 5 * h), Y); g.lineTo(ex + t * (E + .5 * h), Y - 4 * h); g.lineTo(ex + t * (E + .5 * h), Y + 4 * h); g.fill(); }
  if (!me.alive && o.alive && m.phase === 'fight') { g.textAlign = 'center'; g.font = hudFont(15 * h); hudText('You are down', R.W / 2, R.H * .3, '#ff9a8c'); g.font = hudFont(8 * h); hudText(me.up9 > 0 ? o.name + ' is helping you up' : o.name + ' can help you up', R.W / 2, R.H * .3 + 12 * h, '#fff'); }
}
function coBadge(h, x, y, w, z, o, f) {
  const g = R.g; g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x - 2 * h, y - 2 * h, w + z + 7 * h, z + 4 * h); g.globalAlpha = o.alive ? 1 : .45; coFace(o, x, y, z); g.globalAlpha = 1; const bx = x + z + 3 * h; g.textAlign = 'left'; g.font = hudFont(6 * h); let n = o.name; while (n.length > 3 && g.measureText(n).width > w - 24 * h) n = n.slice(0, -1); hudText(n, bx, y + 5.6 * h, o.alive ? '#9fd0ff' : '#ff8a7c');
  if (!o.alive) { g.font = hudFont(5.6 * h); hudText('is down', bx, y + 12.4 * h, '#ff8a7c'); return; } g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(bx, y + 8.6 * h, w, 3.6 * h); g.fillStyle = f > .35 ? '#5aa9ff' : '#ff7a6a'; g.fillRect(bx, y + 8.6 * h, w * f, 3.6 * h); if (o.abs > 0) { g.fillStyle = '#ffd75e'; g.fillRect(bx, y + 7.6 * h, w * Math.min(1, o.abs / CFG.totem.abs), 1.2 * h); }
  let ix = bx + w; g.font = hudFont(5.6 * h); for (const [t, v] of [['i:golden_apple', o.gaps], ['i:totem_of_undying', o.totems]]) { const l = String(v), q = g.measureText(l).width; g.globalAlpha = v ? 1 : .4; hudText(l, ix - q, y + 5.8 * h, '#ddd'); ix -= q + 6.6 * h; spr(t, ix, y, 6 * h, 6 * h); ix -= 2 * h; g.globalAlpha = 1; }
}

// ---------- the lobby ----------
function coLobby(add, say, end, title) {
  if (VS.mode !== 'tower') { title('Connected'); add(mcDots()); end(mcBtn('Leave', vsLeave)); return; } const t = TWR(), host = vsHost(), save = host ? t.duo : null, g = host ? VS.goOn && save : VS.tw && VS.tw.f >= 0, d = host ? g ? save.diff : t.diff : VS.tw ? VS.tw.d : 'normal', f = host ? g ? save.f : 0 : g ? VS.tw.f : 0, y = VS.you, W2 = g ? host ? save.runs.map(r => r.who) : VS.tw.w : null, who = i => W2 ? W2[i ? 1 - coMe() : coMe()] : i ? VS.yw : coWho();
  title('The Tower for two'); const two = kbE('div', 'twtwo'); [0, 1].forEach(i => { const c = kbE('div', 'twman' + (VS.ready[i] ? ' on' : '')), k = kbE('canvas'); k.width = k.height = 8; const x = k.getContext('2d'), sk = R.skins[CAST[who(i)].skin]; x.imageSmoothingEnabled = false; if (sk && (i === 0 || y)) { const Q = sk.img, s = Q.width / 16; x.drawImage(Q, 4 * s, 0, 8 * s, 8 * s, 0, 0, 8, 8); } const w = kbE('div', 'mctx'); w.append(kbE('b', '', i ? y ? y.name : '\u2026' : VS.me.name + ' (you)'), kbE('span', '', VS.ready[i] ? 'Ready' : who(i))); c.append(k, w); two.append(c); }); add(two);
  if (host) { const sent = () => { VS.ready = [false, false]; coLobbyOut(); vsHello(); vsDraw(); }; if (save) add(mcCycle('Climb', [[true, 'go on, floor ' + (save.f + 1)], [false, 'from floor 1']], () => VS.goOn, x => { VS.goOn = x; }, { id: 'coGo', then: sent })); const D = mcCycle('Difficulty', Object.keys(DIFF9).map(k => [k, DIFF9[k].name]), () => d, x => { t.diff = x; persist(); }, { id: 'coDiff', then: sent }); D.disabled = !!g; add(D); }
  if (!g) add(mcCycle('Your climber', Object.keys(WHO9).filter(k => k !== 'You').map(k => [k, WHO9[k]]), coWho, x => { VS.wh = x; VS.whSet = true; }, { id: 'coWho', then: () => { VS.ready[0] = false; vsHello(); vsDraw(); } }));
  say(DIFF9[d].say, 'mid'); if (!host) say((y ? y.name : 'The host') + ' has chosen ' + DIFF9[d].name + (g ? ', and you go on from floor ' + (f + 1) : ''), 'mid'); if (VS.note) say(VS.note, 'mid'); say('Twice the enemies. Each of you has your own pack and your own three things to choose from. If one of you falls, the other can help them up.', 'low');
  const b = mcBtn(VS.ready[0] ? 'Not yet' : 'Ready', () => { VS.ready[0] = !VS.ready[0]; vsHello(); vsDraw(); vsMaybe(); }, { id: 'mpReady', cls: VS.ready[0] ? '' : 'primary', dis: !NET.open || !y }); end(mcBtn('Leave', vsLeave), b);
}
