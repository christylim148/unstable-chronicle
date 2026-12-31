// ===== PLAY WITH A FRIEND, 2: one duel, two people =====
// The host's device runs the fight. 60 times a second it says what moves (over the fast line, a lost message does not matter); everything else (health, supplies, blocks, sounds,
// particles) goes over the safe line, and only when it changes. The guest sends its keys and shows what it hears a few hundredths of a second later, smoothly in between.
const VS = { co: null, mode: 'duel', me: null, you: null, ready: [false, false], rules: null, view: 'home', err: '', live: false, pause: null, last: null, cur: null, inTick: false };
const VSM = { netherite: 'Netherite', diamond: 'Diamond', iron: 'Iron' }, VST = { 1: 'Few', 3: 'Normal', 6: 'Many' };
// Ready-made kits; the host can change everything about them in the kit book (g8a9)
const VSKITS = [
  { id: 'web', name: 'Sword and webs', say: 'Sword, cobwebs, ender pearls', icon: ['i:netherite_sword', 'i:cobweb'], k: { webs: 64, mace: false, wind: false, spear: false, elytra: false } },
  { id: 'spear', name: 'Spear mace', say: 'Mace, spear, wind charges, pearls', icon: ['i:netherite_spear', 'i:mace'], k: { elytra: false } },
  { id: 'elytra', name: 'Elytra mace', say: 'Mace, elytra, rockets, wind charges', icon: ['i:elytra', 'i:mace'], k: { rockets: 32, spear: false, pearl: false } },
  { id: 'sword', name: 'Sword only', say: 'Nothing but the sword', icon: ['i:netherite_sword'], k: { mace: false, spear: false, wind: false, pearl: false, elytra: false } },
  { id: 'axe', name: 'Axe and sword', say: 'Axe, sword, ender pearls', icon: ['i:netherite_axe', 'i:netherite_sword'], k: { axe: true, mace: false, spear: false, wind: false, elytra: false } },
  { id: 'all', name: 'Everything', say: 'All of it, and orbital strikes', icon: ['i:mace', 'b:tnt_side'], k: { rockets: 16, webs: 64, boxes: 2, orbitals: 3 } },
  { id: 'skyfall', name: 'Skyfall', say: 'Speed II, endless restocks and endless orbital strikes', icon: ['i:elytra', 'b:tnt_side'], k: { speed: true, gaps: 64, webs: 64, rockets: 2, boxes: INF, orbitals: INF } }];
const vsKit = id => VSKITS.find(k => k.id === id) || VSKITS[0];
// rules from the other side or from an older version of the game: only what this one knows
const vsRules = r => { r = r && typeof r === 'object' ? r : {}; const old = r.a ? null : Object.assign({}, vsKit(r.kit).k, r.mat ? { mat: r.mat } : 0, r.totems ? { totems: +r.totems, gaps: +r.totems * 4 } : 0); return { a: normKit(r.a || old), b: r.b ? normKit(r.b) : null, rounds: [1, 2, 3, 5].includes(r.rounds) ? r.rounds : 2, wear: r.wear !== false, dmg: DUEL_SEG.dmg.some(q => q[0] === r.dmg) ? r.dmg : 1, field: fieldClean(r.field), land: landClean(r.land) }; };
const vsClean = c => { c = c || {}; const D = DUELS.find(d => d.key === c.who); return Object.assign({ name: String(c.name || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').trim().slice(0, 16) || 'Player', who: D ? D.key : '@Wemmbu' }, c.t ? { t: trimClean(c.t) } : 0); };
const VSFREE = ['@Wemmbu', 'FlameFrags'];   // these two are always open
VS.me = vsClean(netSaved.me); VS.rules = vsRules(netSaved.rules);
const vsHost = () => NET.role === 'host', vsMine = p => p === G.hero;
// ---------- the field ----------
function vsPlayer(c, i, r) {
  const D = DUELS.find(d => d.key === c.who), K = i && r.b || r.a, base = D.key === 'Bandit' ? BANDIT_SKINS[0] : D.key === 'Pirate' ? CREW[0][1] : CAST[D.key] && CAST[D.key].skin, fix = D.skin && !D.mat;
  const p = spawn('Wemmbu', i ? 127 : 112, { hero: true, team: i, elytra: !!K.elytra, noMace: !K.mace, webs: K.webs || 0, boxes: K.boxes || 0, rockets: K.rockets || 0, dir: i ? -1 : 1, name: c.name, color: i ? '#ff9d8a' : '#9fd0ff', skin: fix ? D.skin : base, role: 'hero' });
  p.totems = K.totems; p.gaps = K.gaps; p.orbitals = K.orbitals; p.canWeb = p.webs > 0; p.axe = K.axe; p.no = kitNo(K); p.slot = K.mace || K.axe ? 0 : 1; p.kitMax = { totems: p.totems, gaps: p.gaps, webs: p.webs, rockets: p.rockets }; p.noHelm = !D.k; p.dmgDealt = r.dmg; if (K.speed) { p.spd = 1.18; p.speedT = 1e6; } if (!fix) p.dressKey = base; setGear(p, K.mat); if (r.wear) p.wearRate = DUEL_WEAR; else p.wearsDown = false; p.vs = i; return p;
}
function vsField() {
  duelGround({ field: VS.cfg.r.field, land: VS.cfg.r.land, seed: VS.cfg.s, round: G.match.round }); G.players = []; G.proj = []; G.items = []; G.strikes = []; G.bubbles = []; G.webs = []; G.icarts = []; G.parts = []; G.floats = []; G.totemPop = null; const C = VS.cfg, me0 = vsHost() ? 0 : 1, KK = [C.r.a, C.r.b || C.r.a], some = q => vsHost() ? KK.some(k => k[q] > 0) : KK[me0][q] > 0; G.restockOn = some('boxes'); G.orbitalOn = some('orbitals'); G.orbitalCd = 300; G.orbitalMsg = '';
  const P = C.p.map((c, i) => vsPlayer(c, i, C.r)), me = vsHost() ? 0 : 1; P[1 - me].remote = true; P[1 - me].trim9 = VS.you && VS.you.t || ''; G.hero = P[me]; if (me) { P[0].team = 1; P[1].team = 0; } VS.P = P; if (VS.mode === 'ranked' && RK.opp) for (const q of P) q.label = q.name + '  ' + (q === G.hero ? rkOf().r : RK.opp.r); G.cam.init = false; paintTouchIcons();
}
function vsStart(cfg) {
  VS.cfg = cfg; VS.live = true; VS.pause = null; VS.ready = [false, false]; if (LIB.on) libHide(); closeAllOverlays(); dlgClose(); document.getElementById('toast').style.display = 'none'; resetScene(); G.script = null; G.dir = null; G.mode = 'duel'; G.lastKind = 'duel'; G.paused = false; tapped.clear(); down.clear();
  G.match = { net: true, cfg: { turns: 0 }, list: [], round: 1, score: [0, 0], phase: 'count', t: 0, need: cfg.r.rounds, total: 1, mir: !vsHost() }; mirSet(); vsWire(); vsField(); MUSIC.play('boss'); setTouch(G.touch); paintTouchIcons();
}
function vsWire() { coWire(); Object.assign(VS, { tk: 0, inQ: [], inSeq: -1, inKeep: 0, inAim: null, inMask: 0, sent: [{}, {}], grid: null, out: [], snaps: [], off: null, jit: 0, my: 0, hist: [], evt: 0, m: '', past: [], pid: 0, sn: 0, bank: 12, idle: 0, inView: 0, raw: [], credit: {}, odd: [], T: 0 }); vsGhostReset(); }
function vsGhostReset() { VS.gh = VS.auth = null; VS.authT = 0; VS.ex = VS.ey = 0; VS.foe = { invuln: 0, invHit: false, sw: null }; VS.mine = []; VS.pj = new Map(); VS.fg = null; VS.shownN = 0; VS.gs = []; VS.gc = { off: null, jit: 4, D: 30 }; VS.sc = { off: null, jit: 4, D: 34 }; VS.gx = null; vsCheckReset(); }
// ---------- keys of the guest ----------
const VSB = Object.fromEntries(ACTIONS.map((a, i) => [a, 1 << i]));
const vsNo = (p, k) => { if (p.no) for (const a of p.no) if (k[a]) k[a] = false; };
function vsTakeKeys(L) { L = vsCleanKeys(L); const top = VS.inQ.length ? VS.inQ[VS.inQ.length - 1][0] : VS.inSeq; for (const q of L) if (q[0] > top) VS.inQ.push(q); if (VS.inQ.length > 60) VS.inQ.splice(0, VS.inQ.length - 60); }
// ---------- what the host says ----------
const rd = v => Math.round(v * 100) / 100;
const VSF = ['x', 'y', 'vx', 'vy', 'dir', 'swing', 'eat', 'hurtT', 'spearLunge', 'spearAnim', 'kvx', 'lungeFx', 'swapGlow', 'bowDraw', 'rocketT'], VSC = ['mace', 'lunge', 'wind', 'pearl', 'web', 'box', 'orbital'];   // fast ones
const VSS = ['health', 'abs', 'alive', 'kit', 'gone', 'totems', 'gaps', 'boxes', 'webs', 'rockets', 'orbitals', 'slot', 'prevSlot', 'glide', 'grounded', 'skin', 'invis', 'ghost', 'webT', 'burnT', 'witherT', 'slowFall', 'speedT', 'spd', 'swingSmash', 'swingSweep', 'armor', 'regenN', 'hitFlash', 'invuln', 'revealT', 'maxH'];
const VSCOARSE = { webT: 1, burnT: 1, witherT: 1, slowFall: 1, speedT: 1, invuln: 1, regenN: 1, revealT: 1, hitFlash: 1 };   // clocks: on or off is enough, and now and then the number
const vsPack = o => { const r = {}; for (const k in o) { const v = o[k]; if (typeof v === 'function' || v === undefined) continue; if (v && typeof v === 'object') { if (v.stats && v.cd) r[k] = { $: v.vs }; else if (Array.isArray(v) ? v.length < 40 && v.every(x => typeof x !== 'object') : false) r[k] = v; } else r[k] = typeof v === 'number' ? rd(v) : v; } return r; };
const vsUnpack = o => { for (const k in o) if (o[k] && typeof o[k] === 'object' && '$' in o[k]) o[k] = VS.P[o[k].$]; return o; };
function vsSpeak() {
  const A = VS.P, P = A.slice(0, 2), m = G.match, co = VS.co; VS.tk++; if (co) coPast(); else vsPastOut(); for (const q of G.proj) if (!q.id) q.id = ++VS.pid;
  if (!co || VS.tk % 2 === 0) { const f = { k: 's', t: VS.tk, g: G.tick, p: P.map(p => VSF.map(a => rd(p[a] || 0)).concat(VSC.map(c => Math.round(p.cd[c] || 0)))) };
  P.forEach((p, i) => { if (p.aim) (f.a || (f.a = {}))[i] = [rd(p.aim.a), p.aim.d]; if (p.aimV) (f.v || (f.v = {}))[i] = p.aimV.map(rd); if (p.restock) (f.r || (f.r = {}))[i] = [p.restock.t, p.restock.need, rd(p.restock.x), rd(p.restock.y), p.restock.tex || 0]; });
  for (const k of ['proj', 'items', 'strikes']) if (G[k].length) f[k] = G[k].map(vsPack); if (VS.tk % 6 === 0 || G.webs.length !== VS.webN) { VS.webN = G.webs.length; f.webs = G.webs.map(vsPack); } vsOwnOut(f); if (co) coFrame(f); netFast(f); }
  // the slow things, when they change
  const o = {}; let any = false; if (co && VS.born.length) { o.n = VS.born; VS.born = []; any = true; } A.forEach((p, i) => { const S = VS.sent[i] || (VS.sent[i] = {}), d = {}; let n = co ? coNews(p, i, S, d) : 0; for (const a of i > 1 ? COSS : VSS) { let v = p[a]; if (VSCOARSE[a]) { v = v || 0; const w = S[a] || 0; if (!!v === !!w && Math.abs(v - w) < 90 && !(v > w)) continue; } if (typeof v === 'number') v = rd(v); if (v === undefined) v = null; if (S[a] !== v) { S[a] = v; d[a] = v; n++; } } const g = i < 2 && p.gear && p.gear.d.map(x => Math.round(x * 20) / 20).join(); if (g && S.gd !== g) { S.gd = g; d.gd = g; n++; } if (n) { o[i] = d; any = true; } });
  const mm = [m.phase, m.round, m.score.join(), m.need, m.wave, m.down, m.total].join('|'); if (mm !== VS.m) { VS.m = mm; o.m = { phase: m.phase, round: m.round, score: m.score, need: m.need, t: m.t }; if (co) o.m.w = [m.wave, m.down, m.total, m.won ? 1 : 0]; any = true; }
  // what happened, and the numbers and lines, each once
  const E = VS.out; if (VS.raw.length) o.r = vsRawOut(), any = true; for (const q of G.floats) if (!q.n9) { q.n9 = 1; E.push(['f', vsPack(q), null, q.by]); } for (const q of G.chat) if (!q.n9) { q.n9 = 1; E.push(['c', q.text, q.color]); }
  if (E.length) { o.e = E; VS.out = []; any = true; }
  // blocks
  const L = [W.grid, W.bg, W.deco]; if (!VS.grid) { VS.grid = L.map(a => a.slice()); o.w = L.map(a => { const r = []; for (let i = 0; i < a.length;) { let j = i; while (j < a.length && a[j] === a[i]) j++; r.push(a[i], j - i); i = j; } return r; }); any = true; } else { const c = []; for (let q = 0; q < 3; q++) { const a = L[q], b = VS.grid[q]; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { b[i] = a[i]; c.push(q, i, a[i]); } } if (c.length) { o.b = c; any = true; } }
  if (any) { o.k = 'd'; if (co) o.fl = co.ep; netSend(o); }
}
// ---------- what the guest hears ----------
function vsHear(m) {
  if (VS.co && m.fl !== VS.co.ep) return;   // a straggler from the floor before
  if (m.k === 's') { const now = performance.now(), S = VS.snaps; if (S.length && m.t <= S[0].t) return; if (!VS.auth || m.t > VS.auth.t) { vsCheckFrame(m); if (!VS.live) return; VS.auth = m; vsPathsIn(m); if (m.webs) G.webs = m.webs.map(o => vsUnpack(Object.assign({}, o))); } vsClock(VS.sc, m.t, now); let i = S.length; while (i && S[i - 1].t > m.t) i--; S.splice(i, 0, m); if (S.length > 40) S.shift(); return; }
  if (m.n) coBirths(m.n); vsCheckNews(m); if (!VS.live) return; if (m.w) m.w.forEach((r, q) => { const a = [W.grid, W.bg, W.deco][q]; let i = 0; for (let j = 0; j < r.length; j += 2) { a.fill(r[j], i, i + r[j + 1]); i += r[j + 1]; } }); if (m.b) for (let i = 0; i < m.b.length; i += 3) [W.grid, W.bg, W.deco][m.b[i]][m.b[i + 1]] = m.b[i + 2];
  for (let i = 0; i < VS.P.length; i++) { const d = m[i], p = VS.P[i]; if (!d) continue; if (VS.co) coNewsIn(p, d); const sl = p.slot; for (const a in d) { if (a === 'gd') { p.gear.d = d.gd.split(',').map(Number); gearStats(p); } else if (a === 'skin') { const [k, mat, mask] = String(d.skin).split('|'); p.skin = mat ? dress(k, mat, +mask) : R.skins[k] ? k : p.skin; } else if (VS.gh && vsMine(p) && VSOWN.has(a)) continue; else if (VSS.includes(a)) { if (a === 'alive' && !d.alive) p.deadT = 0; p[a] = d[a]; } } if (vsMine(p) && p.slot !== sl) paintTouchIcons(); }
  if (m.m && VS.co) coMatchIn(m.m); else if (m.m) { const M = G.match; M.phase = m.m.phase; M.round = m.m.round; M.score = [m.m.score[1], m.m.score[0]]; M.need = m.m.need; M.t = m.m.t; if (M.phase === 'over') vsOver(); }
  if (m.e) vsEvents(m.e); if (m.r) vsRawIn(m.r);
}
function vsGuestTick() {
  G.tick++; const h = G.hero, m = G.match; if (!h || !m) return; m.t++; h.prev = h.key; readInput(h); G.clickUse = false; tapped.clear(); let b = 0; for (const a in h.key) b |= VSB[a] || 0; const v = h.glide ? flyAim(h) : null; const foe = VS.P[0]; if (VS.co) coKeys(b, v); else { VS.hist.push([++VS.my, b, v ? v.map(rd) : 0, rd(foe.x), rd(foe.y)]); if (VS.hist.length > 90) VS.hist.shift(); netFast({ k: 'i', q: VS.hist.slice(-8) }); } vsPredict();
  if (h.glide) { const s = Math.hypot(h.vx, h.vy); SFX.hold('fly', 'elytra', 0.06 + 0.34 * clamp((s - 3) / 11, 0, 1), 0.85 + s * 0.02); } for (const p of VS.P) { for (const k in VSCOARSE) if (p[k] > 1) p[k]--; if (p.hitFlash === 1) p.hitFlash = 0; if (!p.alive) p.deadT++; } if (G.tick % 2 === 0) updateParts(); for (const c of G.chat) c.t++;
}
// where everybody is at this very moment: between the two newest messages that fit
function vsShow(now) {
  const S = VS.snaps; if (!S.length || VS.sc.off == null) return; const T = VS.T = Math.min(vsTime(VS.sc, now), S[S.length - 1].t + 4);
  while (S.length > 2 && S[1].t <= T) S.shift(); const a = S[0], b = S[1] || a, n = b.t - a.t, k = n > 0 ? clamp((T - a.t) / n, 0, 1) : 0, on = n > 0 ? 0 : clamp(T - a.t, 0, 4);   // nothing newer: go on for a moment
  const N = VSF.length; VS.P.slice(0, 2).forEach((p, i) => { if (VS.gh && vsMine(p)) return; const A = a.p[i], B = b.p[i], far = Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) > 150; VSF.forEach((f, j) => { p[f] = f === 'x' || f === 'y' ? far ? (k < 0.5 ? A[j] : B[j]) : A[j] + (B[j] - A[j]) * k : k < 0.5 ? A[j] : B[j]; }); if (on) { p.x += (p.vx + p.kvx) * on; if (!p.grounded) p.y += p.vy * on; } p.px = p.x; p.py = p.y; VSC.forEach((c, j) => { p.cd[c] = A[N + j]; }); const Z = k < 0.5 ? a : b; p.aim = Z.a && Z.a[i] ? { a: Z.a[i][0], d: Z.a[i][1] } : null; if (!vsMine(p)) p.aimV = Z.v && Z.v[i] || null; const r = Z.r && Z.r[i]; p.restock = r ? { t: r[0], need: r[1], x: r[2], y: r[3], tex: r[4] || null } : null; }); if (VS.co) coShow(a, b, k, on);
  const Z = k < 0.5 ? a : b; VS.shownN = Z.n; vsKnocked(); G.proj = VS.mine.concat(vsPaths(T));
  if (VS.zt !== Z.t) { VS.zt = Z.t; for (const q of ['items', 'strikes']) G[q] = (Z[q] || []).map(o => vsUnpack(Object.assign({}, o))); }
}
// a hint for one of the two: shown to the one it is meant for
function toastFor(p, t, ms) { if (p && (p.pilot || p.twin)) return; if (p && p.lp && lpOn()) lpToast(p, t, ms); else if (VS.live && p && p.remote) { if (vsHost()) VS.out.push(['t', t, ms]); } else toast(t, ms); }
// ---------- rounds ----------
function vsTick() { const m = G.match; if (VS.mode === 'ranked' && m.phase === 'fight' && m.t >= RKROUND * 60) { const [a, b] = VS.P, d = rkLost(a) - rkLost(b); if (Math.abs(d) > .02) vsDeath(d > 0 ? a : b); } if (m.phase === 'end' && m.t >= 130) { if (m.score[0] >= m.need || m.score[1] >= m.need) { m.phase = 'over'; vsSpeak(); vsOver(); } else { m.round++; vsField(); VS.sent = [{}, {}]; VS.grid = null; m.phase = 'count'; m.t = 0; netSend({ k: 'round', n: m.round }); } } }
function vsDeath(p) { const m = G.match; if (m.phase !== 'fight') return; m.phase = 'end'; m.t = 0; m.score[p.vs ? 0 : 1]++; if (VS.mode !== 'ranked') SFX.play(vsMine(p) ? 'lose' : 'win', { vol: 0.6 }); }
function vsOver() { const m = G.match, won = m.score[0] > m.score[1]; if (VS.mode === 'ranked') { rkOver(won, ''); return; } VS.live = false; VS.last = { won, score: m.score.slice() }; const r = netSaved.rec || (netSaved.rec = { w: 0, l: 0 }); if (won) r.w++; else r.l++; coins(won ? 20 : 8); netStore(); G.mode = 'result'; SFX.hush(0.3); updateTouchVis(); vsView('lobby'); }
function vsPause(on, who) { if (!VS.live) return; if (on) { VS.pause = who; G.paused = true; SFX.hush(0.15); down.clear(); G.mouseHeld = false; for (const k in touchKeys) touchKeys[k] = false; if (G.joy) G.joy.on = false; updateTouchVis(); vsView('pause'); } else { VS.pause = null; VS.snaps = []; vsGhostReset(); closeAllOverlays(); G.paused = false; updateTouchVis(); } }
function vsAskPause() { if (!VS.live || VS.pause) return; if (VS.mode === 'ranked') { rkAsk(); return; } netSend({ k: 'pause' }); vsPause(true, 'me'); }
function vsLeave() { if (VS.mode === 'ranked') { rkQuit(); return; } if (VS.mode === 'tower') { coLeave(); return; } const play = VS.live || G.mode === 'result' && G.match && G.match.net; netEnd(); VS.live = false; VS.pause = null; VS.you = null; VS.ready = [false, false]; if (play) { G.paused = false; toMenu(); } else vsView('home'); }
// ---------- messages about the match ----------
const vsHello = () => netSend({ k: 'me', c: Object.assign({}, VS.me, { t: myTrim() }), r: VS.ready[0], w: coWho() });
function vsMsg(m) {
  if (m.k === 's' || m.k === 'd') { if (VS.live && !vsHost()) vsHear(m); return; } if (m.k === 'i') { if (VS.live && vsHost() && !(VS.co && m.e !== VS.co.ep)) vsTakeKeys(m.q || []); return; }
  if (rkMsg(m)) return; if (coMsg(m)) return;
  if (m.k === 'me') { VS.you = vsClean(m.c); VS.yw = WHO9[m.w] && m.w !== 'You' ? m.w : 'Wemmbu'; VS.ready[1] = !!m.r; vsMaybe(); vsDraw(); } else if (m.k === 'rules' && !vsHost()) { VS.mode = 'duel'; VS.rules = vsRules(m.r); VS.ready = [false, VS.ready[1]]; vsHello(); vsDraw(); }
  else if (m.k === 'go' && !vsHost()) vsStart({ p: m.c.p.map(vsClean), r: vsRules(m.c.r), s: (+m.c.s || 1) >>> 0 }); else if (m.k === 'round' && !vsHost() && VS.live) { G.match.round = clamp(Math.floor(+m.n) || 1, 1, 99); vsField(); VS.snaps = []; VS.zt = 0; vsGhostReset(); }
  else if (m.k === 'void') vsVoid(m.w);
  else if (m.k === 'pause') vsPause(true, 'you'); else if (m.k === 'resume') vsPause(false); else if (m.k === 'bye') { const n = VS.you ? VS.you.name : 'Your friend'; if (vsHost() && NET.pub) { vsFree(n); return; } netEnd(true); vsGone(n + ' has left.'); }
}
function vsMaybe() { if (VS.mode === 'tower') { coMaybe(); return; } if (vsHost() && !VS.live && VS.ready[0] && VS.ready[1] && VS.you && NET.open) { const c = { p: [VS.me, VS.you], r: VS.rules, s: 1 + Math.random() * 4e9 >>> 0 }; netSend({ k: 'go', c }); vsStart(c); } }
// a public game goes on waiting when the other one leaves
function vsFree(n) { if (VS.mode === 'ranked') { rkSave().open ? rkNone('The connection broke.') : rkAgain(); return; } netReopen(); VS.live = false; VS.co = null; VS.pause = VS.you = VS.last = null; VS.ready = [false, false]; VS.err = VS.errK = ''; VS.tryN = 1; VS.note = (n || 'The other player') + ' has left. Your game is on the list again.'; G.paused = true; SFX.hush(0.2); updateTouchVis(); vsView('wait'); }
function vsGone(t) { if (VS.mode === 'ranked') { rkSave().open ? rkNone(t) : rkAgain(); return; } VS.live = false; VS.pause = null; VS.you = null; VS.ready = [false, false]; VS.err = t; VS.errK = ''; VS.errAt = 'home'; VS.again = null; G.paused = true; SFX.hush(0.2); updateTouchVis(); vsView('err'); }
NET.on_ = {
  msg: vsMsg, link(on = true, again) { if (VS.mode === 'ranked') { RK.st = on ? 'join' : 'look'; vsDraw(); return; } VS.note = on ? 'Found each other. Connecting\u2026' : ''; if (on && vsHost()) VS.tryN = again ? 2 : 1; vsDraw(); }, trouble(e) { if (VS.mode === 'ranked') { if (e.k === 'nolist') rkFail(e); return; } VS.err = e.message; VS.errK = e.k; VS.note = ''; vsDraw(); }, again(n) { if (VS.mode === 'ranked') return; VS.tryN = n; VS.note = 'No line yet. Trying once more, ' + n + ' of ' + NETT.length + '\u2026'; vsDraw(); }, over(e) { vsGone(e.message); }, free() { vsFree(VS.you && VS.you.name); },
  open() { VS.err = VS.note = VS.errK = ''; if (VS.mode === 'ranked') { rkOpened(); return; } if (!vsHost() && !VS.live && !VS.co) VS.mode = ''; if (VS.mode === 'tower') { coOpened(); return; } if (vsHost()) netSend({ k: 'rules', r: VS.rules }); vsHello(); if (VS.live) { VS.sent = [{}, {}]; VS.grid = null; VS.m = ''; VS.snaps = []; vsGhostReset(); vsPause(true, 'back'); } else vsView('lobby'); },
  lost() { VS.ready = [false, false]; if (VS.live) vsPause(true, 'lost'); else if (VS.mode === 'ranked') { if (RK.on) rkAgain(); } else if (VS.co) { VS.note = 'The connection broke. Trying again\u2026'; if (overlayOpen('tower')) towerDraw(); } else { VS.note = 'The connection broke. Trying again\u2026'; vsView('lobby'); } } };
// the line under the book: leave, ready
function vsFoot() {
  const f = VS.bar, y = VS.you; if (!f) return; const key = [VS.ready.join(), !!VS.last, NET.open, y && y.name].join('|'); if (f.dataset.k === key) return; f.dataset.k = key; const had = f.contains(document.activeElement) && document.activeElement.id, B = (x, fn, c) => { const b = document.createElement('button'); b.className = 'btn ' + (c || ''); b.type = 'button'; b.textContent = x; b.onclick = () => { SFX.play('click', { vol: 0.5 }); fn(); }; return b; };
  const s = document.createElement('p'), go = B(VS.ready[0] ? 'Not yet' : VS.last ? 'Rematch' : 'Ready', () => { VS.ready[0] = !VS.ready[0]; vsHello(); vsDraw(); vsMaybe(); }, VS.ready[0] ? '' : 'primary'); s.textContent = y ? VS.ready[0] && !VS.ready[1] ? 'Waiting for ' + y.name : VS.ready[1] && !VS.ready[0] ? y.name + ' is ready' : '' : ''; go.id = 'mpReady'; go.disabled = !NET.open || !y; f.replaceChildren(s, B('Leave', vsLeave), go); if (had === 'mpReady') go.focus({ preventScroll: true });
}
const vsJoin = code => { VS.co = null; VS.wh = ''; VS.whSet = false; VS.code = netClean(code); return vsBusy('Looking for the game\u2026', () => { if (!netSaved.chose) VS.me = vsClean(Object.assign({}, VS.me, { who: 'FlameFrags' })); return netJoin(code); }, 'join'); };
// what stands on the list about a game of one's own
const vsInfo = () => { if (VS.mode === 'tower') return coInfo(); const r = VS.rules, k = VSKITS.find(q => kitSame(r.a, normKit(q.k))); return { name: VS.me.name, mode: 'duel', detail: (r.b ? 'A kit for each' : k ? k.name : 'Own kit') + ', first to ' + r.rounds + ', ' + (r.field === 'mix' ? 'a new place every round' : fieldName(r.field)) }; };
const vsText = (s, n) => String(s || '').replace(/[^\p{L}\p{N} _.,\-]/gu, '').trim().slice(0, n);
