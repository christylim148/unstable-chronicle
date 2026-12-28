// ===== PLAY WITH A FRIEND, 2: one duel, two people =====
// The host's device runs the fight. 60 times a second it says what moves (over the fast line, a lost message does not matter); everything else (health, supplies, blocks, sounds,
// particles) goes over the safe line, and only when it changes. The guest sends its keys and shows what it hears a few hundredths of a second later, smoothly in between.
const VS = { me: null, you: null, ready: [false, false], rules: null, view: 'home', err: '', live: false, pause: null, last: null, cur: null, inTick: false };
const VSM = { netherite: 'Netherite', diamond: 'Diamond', iron: 'Iron' }, VST = { 1: 'Few', 3: 'Normal', 6: 'Many' };
// Ready-made kits; the host can change everything about them in the kit book (g8a9)
const VSKITS = [
  { id: 'web', name: 'Sword and webs', icon: ['i:netherite_sword', 'i:cobweb'], k: { webs: 64, mace: false, wind: false, spear: false, elytra: false } },
  { id: 'spear', name: 'Spear mace', icon: ['i:netherite_spear', 'i:mace'], k: { elytra: false } },
  { id: 'elytra', name: 'Elytra mace', icon: ['i:elytra', 'i:mace'], k: { rockets: 32, spear: false, pearl: false } },
  { id: 'sword', name: 'Sword only', icon: ['i:netherite_sword'], k: { mace: false, spear: false, wind: false, pearl: false, elytra: false } },
  { id: 'axe', name: 'Axe and sword', icon: ['i:netherite_axe', 'i:netherite_sword'], k: { axe: true, mace: false, spear: false, wind: false, elytra: false } },
  { id: 'all', name: 'Everything', icon: ['i:mace', 'b:tnt_side'], k: { rockets: 16, webs: 64, boxes: 2, orbitals: 3 } }];
const vsKit = id => VSKITS.find(k => k.id === id) || VSKITS[0];
// rules from the other side or from an older version of the game: only what this one knows
const vsRules = r => { r = r && typeof r === 'object' ? r : {}; const old = r.a ? null : Object.assign({}, vsKit(r.kit).k, r.mat ? { mat: r.mat } : 0, r.totems ? { totems: +r.totems, gaps: +r.totems * 4 } : 0); return { a: normKit(r.a || old), b: r.b ? normKit(r.b) : null, rounds: [1, 2, 3, 5].includes(r.rounds) ? r.rounds : 2, wear: r.wear !== false, dmg: DUEL_SEG.dmg.some(q => q[0] === r.dmg) ? r.dmg : 1, field: fieldClean(r.field), land: landClean(r.land) }; };
const vsClean = c => { c = c || {}; const D = DUELS.find(d => d.key === c.who); return { name: String(c.name || '').replace(/[^\p{L}\p{N} _.\-]/gu, '').trim().slice(0, 16) || 'Player', who: D ? D.key : '@Wemmbu' }; };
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
  const P = C.p.map((c, i) => vsPlayer(c, i, C.r)), me = vsHost() ? 0 : 1; P[1 - me].remote = true; G.hero = P[me]; if (me) { P[0].team = 1; P[1].team = 0; } VS.P = P; G.cam.init = false; paintTouchIcons();
}
function vsStart(cfg) {
  VS.cfg = cfg; VS.live = true; VS.pause = null; VS.ready = [false, false]; if (LIB.on) libHide(); closeAllOverlays(); dlgClose(); document.getElementById('toast').style.display = 'none'; resetScene(); G.script = null; G.dir = null; G.mode = 'duel'; G.lastKind = 'duel'; G.paused = false; tapped.clear(); down.clear();
  G.match = { net: true, cfg: { turns: 0 }, list: [], round: 1, score: [0, 0], phase: 'count', t: 0, need: cfg.r.rounds, total: 1, mir: !vsHost() }; mirSet(); vsWire(); vsField(); MUSIC.play('boss'); setTouch(G.touch); paintTouchIcons();
}
function vsWire() { Object.assign(VS, { tk: 0, inQ: [], inSeq: -1, inKeep: 0, inAim: null, inMask: 0, sent: [{}, {}], grid: null, out: [], snaps: [], off: null, jit: 0, my: 0, hist: [], evt: 0, m: '', past: [], pid: 0, sn: 0, bank: 12, idle: 0, inView: 0, raw: [], credit: {}, odd: [], T: 0 }); vsGhostReset(); }
function vsGhostReset() { VS.gh = VS.auth = null; VS.authT = 0; VS.ex = VS.ey = 0; VS.foe = { invuln: 0, invHit: false, sw: null }; VS.mine = []; VS.pj = new Map(); VS.fg = null; VS.shownN = 0; VS.gs = []; VS.gc = { off: null, jit: 4, D: 30 }; VS.sc = { off: null, jit: 4, D: 34 }; VS.gx = null; vsCheckReset(); }
// ---------- keys of the guest ----------
const VSB = Object.fromEntries(ACTIONS.map((a, i) => [a, 1 << i]));
const vsNo = (p, k) => { if (p.no) for (const a of p.no) if (k[a]) k[a] = false; };
function vsTakeKeys(L) { L = vsCleanKeys(L); const top = VS.inQ.length ? VS.inQ[VS.inQ.length - 1][0] : VS.inSeq; for (const q of L) if (q[0] > top) VS.inQ.push(q); if (VS.inQ.length > 60) VS.inQ.splice(0, VS.inQ.length - 60); }
// ---------- what the host says ----------
const rd = v => Math.round(v * 100) / 100;
const VSF = ['x', 'y', 'vx', 'vy', 'dir', 'swing', 'eat', 'hurtT', 'spearLunge', 'spearAnim', 'kvx', 'lungeFx', 'swapGlow', 'bowDraw', 'rocketT'], VSC = ['mace', 'lunge', 'wind', 'pearl', 'web', 'box', 'orbital'];   // fast ones
const VSS = ['health', 'abs', 'alive', 'gone', 'totems', 'gaps', 'boxes', 'webs', 'rockets', 'orbitals', 'slot', 'prevSlot', 'glide', 'grounded', 'skin', 'invis', 'ghost', 'webT', 'burnT', 'witherT', 'slowFall', 'speedT', 'spd', 'swingSmash', 'swingSweep', 'armor', 'regenN', 'hitFlash', 'invuln', 'revealT', 'maxH'];
const VSCOARSE = { webT: 1, burnT: 1, witherT: 1, slowFall: 1, speedT: 1, invuln: 1, regenN: 1, revealT: 1, hitFlash: 1 };   // clocks: on or off is enough, and now and then the number
const vsPack = o => { const r = {}; for (const k in o) { const v = o[k]; if (typeof v === 'function' || v === undefined) continue; if (v && typeof v === 'object') { if (v.stats && v.cd) r[k] = { $: v.vs }; else if (Array.isArray(v) ? v.length < 40 && v.every(x => typeof x !== 'object') : false) r[k] = v; } else r[k] = typeof v === 'number' ? rd(v) : v; } return r; };
const vsUnpack = o => { for (const k in o) if (o[k] && typeof o[k] === 'object' && '$' in o[k]) o[k] = VS.P[o[k].$]; return o; };
function vsSpeak() {
  const P = VS.P, m = G.match; VS.tk++; vsPastOut(); for (const q of G.proj) if (!q.id) q.id = ++VS.pid; const f = { k: 's', t: VS.tk, g: G.tick, p: P.map(p => VSF.map(a => rd(p[a] || 0)).concat(VSC.map(c => Math.round(p.cd[c] || 0)))) };
  P.forEach((p, i) => { if (p.aim) (f.a || (f.a = {}))[i] = [rd(p.aim.a), p.aim.d]; if (p.aimV) (f.v || (f.v = {}))[i] = p.aimV.map(rd); if (p.restock) (f.r || (f.r = {}))[i] = [p.restock.t, p.restock.need, rd(p.restock.x), rd(p.restock.y)]; });
  for (const k of ['proj', 'items', 'strikes']) if (G[k].length) f[k] = G[k].map(vsPack); if (VS.tk % 6 === 0 || G.webs.length !== VS.webN) { VS.webN = G.webs.length; f.webs = G.webs.map(vsPack); } vsOwnOut(f); netFast(f);
  // the slow things, when they change
  const o = {}; let any = false; P.forEach((p, i) => { const S = VS.sent[i], d = {}; let n = 0; for (const a of VSS) { let v = p[a]; if (VSCOARSE[a]) { v = v || 0; const w = S[a] || 0; if (!!v === !!w && Math.abs(v - w) < 90 && !(v > w)) continue; } if (typeof v === 'number') v = rd(v); if (v === undefined) v = null; if (S[a] !== v) { S[a] = v; d[a] = v; n++; } } const g = p.gear && p.gear.d.map(x => Math.round(x * 20) / 20).join(); if (g && S.gd !== g) { S.gd = g; d.gd = g; n++; } if (n) { o[i] = d; any = true; } });
  const mm = [m.phase, m.round, m.score.join(), m.need].join('|'); if (mm !== VS.m) { VS.m = mm; o.m = { phase: m.phase, round: m.round, score: m.score, need: m.need, t: m.t }; any = true; }
  // what happened, and the numbers and lines, each once
  const E = VS.out; if (VS.raw.length) o.r = vsRawOut(), any = true; for (const q of G.floats) if (!q.n9) { q.n9 = 1; E.push(['f', vsPack(q), null, q.by]); } for (const q of G.chat) if (!q.n9) { q.n9 = 1; E.push(['c', q.text, q.color]); }
  if (E.length) { o.e = E; VS.out = []; any = true; }
  // blocks
  const L = [W.grid, W.bg, W.deco]; if (!VS.grid) { VS.grid = L.map(a => a.slice()); o.w = L.map(a => { const r = []; for (let i = 0; i < a.length;) { let j = i; while (j < a.length && a[j] === a[i]) j++; r.push(a[i], j - i); i = j; } return r; }); any = true; } else { const c = []; for (let q = 0; q < 3; q++) { const a = L[q], b = VS.grid[q]; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { b[i] = a[i]; c.push(q, i, a[i]); } } if (c.length) { o.b = c; any = true; } }
  if (any) { o.k = 'd'; netSend(o); }
}
// ---------- what the guest hears ----------
function vsHear(m) {
  if (m.k === 's') { const now = performance.now(), S = VS.snaps; if (S.length && m.t <= S[0].t) return; if (!VS.auth || m.t > VS.auth.t) { vsCheckFrame(m); if (!VS.live) return; VS.auth = m; vsPathsIn(m); if (m.webs) G.webs = m.webs.map(o => vsUnpack(Object.assign({}, o))); } vsClock(VS.sc, m.t, now); let i = S.length; while (i && S[i - 1].t > m.t) i--; S.splice(i, 0, m); if (S.length > 40) S.shift(); return; }
  vsCheckNews(m); if (!VS.live) return; if (m.w) m.w.forEach((r, q) => { const a = [W.grid, W.bg, W.deco][q]; let i = 0; for (let j = 0; j < r.length; j += 2) { a.fill(r[j], i, i + r[j + 1]); i += r[j + 1]; } }); if (m.b) for (let i = 0; i < m.b.length; i += 3) [W.grid, W.bg, W.deco][m.b[i]][m.b[i + 1]] = m.b[i + 2];
  for (const i of [0, 1]) { const d = m[i], p = VS.P[i]; if (!d) continue; const sl = p.slot; for (const a in d) { if (a === 'gd') { p.gear.d = d.gd.split(',').map(Number); gearStats(p); } else if (a === 'skin') { const [k, mat, mask] = String(d.skin).split('|'); p.skin = mat ? dress(k, mat, +mask) : R.skins[k] ? k : p.skin; } else if (VS.gh && vsMine(p) && VSOWN.has(a)) continue; else if (VSS.includes(a)) { if (a === 'alive' && !d.alive) p.deadT = 0; p[a] = d[a]; } } if (vsMine(p) && p.slot !== sl) paintTouchIcons(); }
  if (m.m) { const M = G.match; M.phase = m.m.phase; M.round = m.m.round; M.score = [m.m.score[1], m.m.score[0]]; M.need = m.m.need; M.t = m.m.t; if (M.phase === 'over') vsOver(); }
  if (m.e) vsEvents(m.e); if (m.r) vsRawIn(m.r);
}
function vsGuestTick() {
  G.tick++; const h = G.hero, m = G.match; if (!h || !m) return; m.t++; h.prev = h.key; readInput(h); G.clickUse = false; tapped.clear(); let b = 0; for (const a in h.key) b |= VSB[a] || 0; const v = h.glide ? flyAim(h) : null; const foe = VS.P[0]; VS.hist.push([++VS.my, b, v ? v.map(rd) : 0, rd(foe.x), rd(foe.y)]); if (VS.hist.length > 90) VS.hist.shift(); netFast({ k: 'i', q: VS.hist.slice(-8) }); vsPredict();
  if (h.glide) { const s = Math.hypot(h.vx, h.vy); SFX.hold('fly', 'elytra', 0.06 + 0.34 * clamp((s - 3) / 11, 0, 1), 0.85 + s * 0.02); } for (const p of VS.P) { for (const k in VSCOARSE) if (p[k] > 1) p[k]--; if (p.hitFlash === 1) p.hitFlash = 0; if (!p.alive) p.deadT++; } if (G.tick % 2 === 0) updateParts(); for (const c of G.chat) c.t++;
}
// where everybody is at this very moment: between the two newest messages that fit
function vsShow(now) {
  const S = VS.snaps; if (!S.length || VS.sc.off == null) return; const T = VS.T = Math.min(vsTime(VS.sc, now), S[S.length - 1].t + 4);
  while (S.length > 2 && S[1].t <= T) S.shift(); const a = S[0], b = S[1] || a, n = b.t - a.t, k = n > 0 ? clamp((T - a.t) / n, 0, 1) : 0, on = n > 0 ? 0 : clamp(T - a.t, 0, 4);   // nothing newer: go on for a moment
  const N = VSF.length; VS.P.forEach((p, i) => { if (VS.gh && vsMine(p)) return; const A = a.p[i], B = b.p[i], far = Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) > 150; VSF.forEach((f, j) => { p[f] = f === 'x' || f === 'y' ? far ? (k < 0.5 ? A[j] : B[j]) : A[j] + (B[j] - A[j]) * k : k < 0.5 ? A[j] : B[j]; }); if (on) { p.x += (p.vx + p.kvx) * on; if (!p.grounded) p.y += p.vy * on; } p.px = p.x; p.py = p.y; VSC.forEach((c, j) => { p.cd[c] = A[N + j]; }); const Z = k < 0.5 ? a : b; p.aim = Z.a && Z.a[i] ? { a: Z.a[i][0], d: Z.a[i][1] } : null; if (!vsMine(p)) p.aimV = Z.v && Z.v[i] || null; const r = Z.r && Z.r[i]; p.restock = r ? { t: r[0], need: r[1], x: r[2], y: r[3] } : null; });
  const Z = k < 0.5 ? a : b; VS.shownN = Z.n; vsKnocked(); G.proj = VS.mine.concat(vsPaths(T));
  if (VS.zt !== Z.t) { VS.zt = Z.t; for (const q of ['items', 'strikes']) G[q] = (Z[q] || []).map(o => vsUnpack(Object.assign({}, o))); }
}
// a hint for one of the two: shown to the one it is meant for
function toastFor(p, t, ms) { if (VS.live && p && p.remote) { if (vsHost()) VS.out.push(['t', t, ms]); } else toast(t, ms); }
// ---------- rounds ----------
function vsTick() { const m = G.match; if (m.phase === 'end' && m.t >= 130) { if (m.score[0] >= m.need || m.score[1] >= m.need) { m.phase = 'over'; vsSpeak(); vsOver(); } else { m.round++; vsField(); VS.sent = [{}, {}]; VS.grid = null; m.phase = 'count'; m.t = 0; netSend({ k: 'round', n: m.round }); } } }
function vsDeath(p) { const m = G.match; if (m.phase !== 'fight') return; m.phase = 'end'; m.t = 0; m.score[p.vs ? 0 : 1]++; SFX.play(vsMine(p) ? 'lose' : 'win', { vol: 0.6 }); }
function vsOver() { const m = G.match, won = m.score[0] > m.score[1]; VS.live = false; VS.last = { won, score: m.score.slice() }; const r = netSaved.rec || (netSaved.rec = { w: 0, l: 0 }); if (won) r.w++; else r.l++; netStore(); G.mode = 'result'; SFX.hush(0.3); updateTouchVis(); vsView('lobby'); }
function vsPause(on, who) { if (!VS.live) return; if (on) { VS.pause = who; G.paused = true; SFX.hush(0.15); down.clear(); G.mouseHeld = false; for (const k in touchKeys) touchKeys[k] = false; if (G.joy) G.joy.on = false; updateTouchVis(); vsView('pause'); } else { VS.pause = null; VS.snaps = []; vsGhostReset(); closeAllOverlays(); G.paused = false; updateTouchVis(); } }
function vsAskPause() { if (!VS.live || VS.pause) return; netSend({ k: 'pause' }); vsPause(true, 'me'); }
function vsLeave() { const play = VS.live || G.mode === 'result' && G.match && G.match.net; netEnd(); VS.live = false; VS.pause = null; VS.you = null; VS.ready = [false, false]; if (play) { G.paused = false; toMenu(); } else vsView('home'); }
// ---------- messages about the match ----------
const vsHello = () => netSend({ k: 'me', c: VS.me, r: VS.ready[0] });
function vsMsg(m) {
  if (m.k === 's' || m.k === 'd') { if (VS.live && !vsHost()) vsHear(m); return; } if (m.k === 'i') { if (VS.live && vsHost()) vsTakeKeys(m.q || []); return; }
  if (m.k === 'me') { VS.you = vsClean(m.c); VS.ready[1] = !!m.r; vsMaybe(); vsDraw(); } else if (m.k === 'rules' && !vsHost()) { VS.rules = vsRules(m.r); VS.ready = [false, VS.ready[1]]; vsHello(); vsDraw(); }
  else if (m.k === 'go' && !vsHost()) vsStart({ p: m.c.p.map(vsClean), r: vsRules(m.c.r), s: (+m.c.s || 1) >>> 0 }); else if (m.k === 'round' && !vsHost() && VS.live) { G.match.round = clamp(Math.floor(+m.n) || 1, 1, 99); vsField(); VS.snaps = []; VS.zt = 0; vsGhostReset(); }
  else if (m.k === 'void') vsVoid(m.w);
  else if (m.k === 'pause') vsPause(true, 'you'); else if (m.k === 'resume') vsPause(false); else if (m.k === 'bye') { const n = VS.you ? VS.you.name : 'Your friend'; if (vsHost() && NET.pub) { vsFree(n); return; } netEnd(true); vsGone(n + ' has left.'); }
}
function vsMaybe() { if (vsHost() && !VS.live && VS.ready[0] && VS.ready[1] && VS.you && NET.open) { const c = { p: [VS.me, VS.you], r: VS.rules, s: 1 + Math.random() * 4e9 >>> 0 }; netSend({ k: 'go', c }); vsStart(c); } }
// a public game goes on waiting when the other one leaves
function vsFree(n) { netReopen(); VS.live = false; VS.pause = VS.you = VS.last = null; VS.ready = [false, false]; VS.err = VS.errK = ''; VS.tryN = 1; VS.note = (n || 'The other player') + ' has left. Your game is on the list again.'; G.paused = true; SFX.hush(0.2); updateTouchVis(); vsView('wait'); }
function vsGone(t) { VS.live = false; VS.pause = null; VS.you = null; VS.ready = [false, false]; VS.err = t; G.paused = true; SFX.hush(0.2); updateTouchVis(); vsView('home'); }
NET.on_ = {
  msg: vsMsg, link(on = true, again) { VS.note = on ? 'Found each other. Connecting\u2026' : ''; if (on && vsHost()) VS.tryN = again ? 2 : 1; vsDraw(); }, trouble(e) { VS.err = e.message; VS.errK = e.k; VS.note = ''; vsDraw(); }, again(n) { VS.tryN = n; VS.note = 'No line yet. Trying once more, ' + n + ' of ' + NETT.length + '\u2026'; vsDraw(); }, over(e) { vsGone(e.message); }, free() { vsFree(VS.you && VS.you.name); },
  open() { VS.err = VS.note = VS.errK = ''; if (vsHost()) netSend({ k: 'rules', r: VS.rules }); vsHello(); if (VS.live) { VS.sent = [{}, {}]; VS.grid = null; VS.m = ''; VS.snaps = []; vsGhostReset(); vsPause(true, 'back'); } else vsView('lobby'); },
  lost() { VS.ready = [false, false]; if (VS.live) vsPause(true, 'lost'); else { VS.note = 'The connection broke. Trying again\u2026'; vsView('lobby'); } } };
// ---------- the page ----------
function vsView(v) { if (playing() && !VS.live) pauseGame(); const top = VS.view !== v || !overlayOpen('mp'); VS.view = v; if (v !== 'find') netUnwatch(); vsDraw(); if (!overlayOpen('mp')) openOverlay('mp', VS.live || G.mode === 'result'); if (top) document.querySelector('#mp .panel').scrollTop = 0; }   // a new page starts at its top: that is where the reason stands
function vsDraw() {
  const box = document.getElementById('mpBox'); if (!box) return; const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, B = (x, fn, c) => { const b = E('button', 'btn ' + (c || ''), x); b.type = 'button'; b.onclick = () => { SFX.play('click', { vol: 0.5 }); fn(); }; return b; }, row = (...L) => { const r = E('div', 'row'); r.append(...L); return r; }; const act = document.activeElement && document.activeElement.id; const lob = VS.view === 'lobby'; box.closest('.panel').classList.toggle('kbwin', lob); if (lob && VS.book && VS.bookFor === NET.gen && VS.book.el.parentNode === box) { vsFoot(); VS.book.paint(); return; } box.replaceChildren(); const add = (...L) => box.append(...L), err = () => { const p = E('p', 'mperr', VS.err || ''); p.setAttribute('role', 'alert'); if (VS.err) add(p); if (VS.err && VS.errK === 'blocked' && navigator.mediaDevices) vsExactAsk(); },
    // the router does not pass the names on: one of the two may show the exact address instead
    vsExactAsk = () => { if (NET.exact) { note('The exact address is on. If it still does not work, this Wi-Fi keeps devices apart: use another one, or a phone\u2019s hotspot.'); return; } const w = E('div', 'mpexact'), host = VS.view === 'wait'; w.append(E('p', '', 'Still on the same Wi-Fi? One of you can try with the exact address. The browser will ask for the microphone. The game does not listen and lets go of it at once: browsers only tell a page the address when it has this permission.'), B('Try with the exact address', async () => { try { netLetGo(await netExact()); NET.exact = true; VS.err = VS.errK = ''; if (host) { VS.note = 'Ready. Your friend\u2019s next try uses it. If they have stopped trying, they join again with the same code.'; vsDraw(); } else if (VS.code) vsJoin(VS.code); else vsDraw(); } catch (e) { VS.err = e.message; VS.errK = e.k; vsDraw(); } })); add(w); }, note = t => add(E('p', 'sub', t));
  const seg = (label, opts, cur, fn, off) => { const r = E('div', 'dr'), s = E('div', 'seg'); r.append(E('div', 'lb', label), s); for (const [v, t] of opts) { const b = E('button', cur === v ? 'on' : '', t); b.type = 'button'; b.disabled = !!off; b.setAttribute('aria-pressed', cur === v); b.onclick = () => { SFX.play('click', { vol: 0.5 }); fn(v); }; s.append(b); } return r; };
  if (VS.view === 'home') {
    err(); const field = (id, label, o) => { const w = E('label', 'mpf', label), n = E('input', 'mpin'); n.id = id; Object.assign(n, o); w.append(n); return [w, n]; };
    const [nw, n] = field('mpName', 'Your name', { maxLength: 16, value: VS.me.name === 'Player' ? '' : VS.me.name }); n.oninput = () => { VS.me = vsClean(Object.assign({}, VS.me, { name: n.value })); netSaved.me = VS.me; netStore(); }; add(nw);
    const [cw, c] = field('mpCode', 'Code from your friend', { maxLength: 9, autocapitalize: 'characters', autocomplete: 'off', spellcheck: false }); c.classList.add('code'); if (VS.code && VS.errK) c.value = VS.code; const join = () => vsJoin(c.value); c.onkeydown = e => { if (e.key === 'Enter') join(); };
    const two = E('div', 'mptwo'), L = E('div'), Q = E('div'); const pub = !!netSaved.pub, vis = seg('Who can join', [[false, 'Private'], [true, 'Public']], pub, v => { netSaved.pub = v; netStore(); vsDraw(); }); vis.id = 'mpVis'; L.append(E('h3', '', 'Create a game'), vis, E('p', 'sub', pub ? 'Everybody can find it in the list, with your name on it. You get a code for friends too.' : 'Only who has your code can join. It is on no list.'), B('Open a room', () => vsBusy('Opening a room\u2026', async () => { if (await netHost(pub ? vsInfo() : null)) { VS.note = ''; vsView('wait'); } }), 'primary')); const jr = row(c, B('Join', join)); cw.append(jr); Q.append(E('h3', '', 'Find games'), E('p', 'sub', 'See who is waiting for an opponent right now. No code needed.'), Object.assign(B('Find games', vsFind), { id: 'mpFind' }), E('h3', 'mpnext', 'Join with a code'), cw); two.append(L, Q); add(two);
    if (netSaved.rec) note('Against friends: ' + netSaved.rec.w + ' won, ' + netSaved.rec.l + ' lost'); const f = E('div', 'mpfoot'); f.append(E('p', 'sub', 'The two devices connect directly, so each can see the other\u2019s internet address.'), B('Back', () => { VS.err = ''; if (G.mode === 'duel' || G.mode === 'result') { G.paused = false; toMenu(); } else backOverlay(); })); add(f);
  } else if (VS.view === 'find') { vsList(add, E, B, err);
  } else if (VS.view === 'busy') { add(E('p', 'mpbig', VS.note || '')); err(); if (VS.tryN > 1 && !NET.exact && navigator.mediaDevices) vsExactAsk(); add(row(B('Cancel', vsLeave))); }
  else if (VS.view === 'wait') { if (NET.pub) add(E('p', 'mpbig mplive', 'Your game is on the list')); note(NET.pub ? 'Somebody can join at any moment. A friend can also use this code:' : 'Tell your friend this code:'); const k = E('p', 'mpcode', NET.code ? NET.code.slice(0, 3) + ' ' + NET.code.slice(3) : ''); k.setAttribute('aria-label', 'Room code ' + (NET.code || '').split('').join(' ')); add(k); note(VS.note || (NET.pub ? 'Keep this page open.' : '') || 'On the other device: Play with a friend, then type the code. Keep this page open.'); err(); if (VS.tryN > 1 && !NET.exact && !VS.errK && navigator.mediaDevices) vsExactAsk(); const cp = B('Copy the code', () => { try { navigator.clipboard.writeText(NET.code); cp.textContent = 'Copied'; } catch (e) { /* not allowed */ } }); add(row(cp, B('Close the room', vsLeave))); }
  else if (VS.view === 'lobby') {
    // the lobby is the kit book: it stays where it is and only repaints, so a stroke is never cut off
    const y = VS.you; if (!VS.book || VS.bookFor !== NET.gen) { VS.bookFor = NET.gen; VS.book = friendBook({
      rules() { VS.rules = vsRules(VS.rules); netSaved.rules = VS.rules; netStore(); VS.ready = [false, false]; netSend({ k: 'rules', r: VS.rules }); vsHello(); vsFoot(); },
      who(D) { VS.me = vsClean(Object.assign({}, VS.me, { who: D.key })); netSaved.me = VS.me; netSaved.chose = 1; netStore(); VS.ready[0] = false; vsHello(); vsFoot(); },
      state: () => ({ big: VS.last ? VS.last.none ? 'This match does not count' : (VS.last.won ? 'You won ' : 'You lost ') + VS.last.score.join(' : ') : '', sub: VS.last && VS.last.none ? 'What arrived did not fit the rules of the game several times, so nobody wins. A very bad connection can cause this too.' : !NET.open ? VS.note || '' : vsHost() ? VS.last ? '' : 'You pack the kit. Your friend sees every change' : VS.you ? VS.you.name + ' packs the kit' : '', err: VS.err || '' }) }); VS.bar = E('div', 'kbfoot'); } add(VS.book.el, VS.bar); vsFoot(); VS.book.paint();
  } else if (VS.view === 'pause') { const w = VS.pause, n = VS.you ? VS.you.name : 'Your friend'; add(E('p', 'mpbig', w === 'lost' ? 'The connection broke' : w === 'back' ? 'Connected again' : w === 'me' ? 'Paused' : n + ' has paused')); note(w === 'lost' ? 'Trying to reach ' + n + ' again. This can take up to a minute.' : w === 'you' ? 'You can both go on from here.' : 'The fight stands still for both of you.'); const r = E('div', 'row'); if (w !== 'lost') r.append(B('Go on', () => { netSend({ k: 'resume' }); vsPause(false); }, 'primary')); r.append(B(G.settings.mute ? 'Sound: off' : 'Sound: on', () => { soundOn(!!G.settings.mute); vsDraw(); }), B('Leave the duel', vsLeave)); add(r); }
  if (act) { const e = document.getElementById(act); if (e) e.focus(); }
}
// the line under the book: leave, ready
function vsFoot() {
  const f = VS.bar, y = VS.you; if (!f) return; const key = [VS.ready.join(), !!VS.last, NET.open, y && y.name].join('|'); if (f.dataset.k === key) return; f.dataset.k = key; const had = f.contains(document.activeElement) && document.activeElement.id, B = (x, fn, c) => { const b = document.createElement('button'); b.className = 'btn ' + (c || ''); b.type = 'button'; b.textContent = x; b.onclick = () => { SFX.play('click', { vol: 0.5 }); fn(); }; return b; };
  const s = document.createElement('p'), go = B(VS.ready[0] ? 'Not yet' : VS.last ? 'Rematch' : 'Ready', () => { VS.ready[0] = !VS.ready[0]; vsHello(); vsDraw(); vsMaybe(); }, VS.ready[0] ? '' : 'primary'); s.textContent = y ? VS.ready[0] && !VS.ready[1] ? 'Waiting for ' + y.name : VS.ready[1] && !VS.ready[0] ? y.name + ' is ready' : '' : ''; go.id = 'mpReady'; go.disabled = !NET.open || !y; f.replaceChildren(s, B('Leave', vsLeave), go); if (had === 'mpReady') go.focus({ preventScroll: true });
}
const vsJoin = code => { VS.code = netClean(code); return vsBusy('Looking for the room\u2026', () => { if (!netSaved.chose) VS.me = vsClean(Object.assign({}, VS.me, { who: 'FlameFrags' })); return netJoin(code); }); };
// what stands on the list about a game of one's own
const vsInfo = () => { const r = VS.rules, k = VSKITS.find(q => kitSame(r.a, normKit(q.k))); return { name: VS.me.name, mode: 'duel', detail: (r.b ? 'A kit for each' : k ? k.name : 'Own kit') + ', first to ' + r.rounds + ', ' + (r.field === 'mix' ? 'a new place every round' : fieldName(r.field)) }; };
const vsText = (s, n) => String(s || '').replace(/[^\p{L}\p{N} _.,\-]/gu, '').trim().slice(0, n);
function vsFind() { VS.err = VS.errK = ''; VS.listKey = ''; netWatch(() => { if (VS.view === 'find' && overlayOpen('mp')) vsRows(); else netUnwatch(); }); vsView('find'); }
const vsTake = id => vsBusy('Joining\u2026', () => { if (!netSaved.chose) VS.me = vsClean(Object.assign({}, VS.me, { who: 'FlameFrags' })); VS.code = ''; return netTake(id); }, vsFind);
// the list itself. It is only painted again when something in it has changed, so a finger never meets a button that has just moved away
function vsList(add, E, B, err) {
  const h = E('div', 'mpgh'), b = E('div', 'mpgames'); b.id = 'mpGames'; b.setAttribute('aria-live', 'polite'); h.append(E('h3', '', 'Games waiting for a player'), Object.assign(B('Refresh', () => { if (NETL.state === 'err') NETL.state = 'load'; netFetch(); vsRows(); }), { id: 'mpRefresh' })); err(); add(h, b); const f = E('div', 'mpfoot'); f.append(E('p', 'sub', 'When you join, the two devices connect directly, so each can see the other\u2019s internet address.'), B('Back', () => { VS.err = ''; vsView('home'); })); add(f); VS.listKey = ''; vsRows();
}
function vsRows() {
  const b = document.getElementById('mpGames'); if (!b) return; const L = netGames(), key = NETL.state + '|' + (NETL.err ? NETL.err.k : '') + L.map(q => [q.r.$id, q.r.seat, q.gone ? 1 : 0, q.r.hostName, q.r.detail].join()).join('|'); if (VS.listKey === key) return; VS.listKey = key; const E = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, had = document.activeElement && b.contains(document.activeElement) && document.activeElement.dataset.id, out = [];
  if (NETL.state === 'load') { const p = E('div', 'mpload'); p.append(E('i'), E('i'), E('i')); out.push(p, E('p', 'sub', 'Looking for games\u2026')); }
  else if (NETL.state === 'err') { const p = E('p', 'mperr', NETL.err ? NETL.err.message : NETMSG.nodir), r = E('button', 'btn', 'Try again'); p.setAttribute('role', 'alert'); r.type = 'button'; r.onclick = () => { NETL.state = 'load'; vsRows(); netFetch(); }; out.push(p, r); }
  else if (!L.length) { const r = E('button', 'btn primary', 'Create a public game'); r.type = 'button'; r.onclick = () => { netSaved.pub = true; netStore(); SFX.play('click', { vol: 0.5 }); vsView('home'); }; out.push(E('p', 'mpbig', 'Nobody is waiting right now'), E('p', 'sub', 'New games appear here by themselves. Or open one, and others will find you.'), r); }
  else for (const q of L) { const r = q.r, c = E('div', 'mpgame' + (q.gone ? ' gone' : '')), t = E('div'), n = vsClean({ name: r.hostName }).name, j = E('button', 'btn primary', q.gone ? 'Taken' : 'Join'); t.append(E('b', '', n), E('span', '', (r.gameMode === 'duel' ? 'Duel' : vsText(r.gameMode, 20)) + ': ' + vsText(r.detail, 70)), E('span', 'mpseats', q.gone ? 'Not open any more' : (r.playerCount | 0) + ' of ' + (r.maxPlayers | 0) + ' players')); j.type = 'button'; j.disabled = !!q.gone; j.dataset.id = r.$id; j.setAttribute('aria-label', 'Join ' + n); j.onclick = () => { SFX.play('click', { vol: 0.5 }); vsTake(r.$id); }; c.append(t, j); out.push(c); }
  b.replaceChildren(...out); if (had) { const e = [...b.querySelectorAll('button')].find(x => x.dataset.id === had); if (e) e.focus(); }
}
async function vsBusy(t, fn, back) { const my = VS.busyN = (VS.busyN || 0) + 1; VS.err = VS.errK = ''; VS.note = t; VS.last = null; VS.tryN = 1; vsView('busy'); try { await fn(); } catch (e) { if (VS.view === 'busy' && VS.busyN === my) { VS.err = e instanceof NetError ? e.message : NETMSG.server; const m = VS.err = VS.err, k = VS.errK = e.k || ''; netEnd(true); if (back) { back(); VS.err = m; VS.errK = k; vsDraw(); } else vsView('home'); } } }
