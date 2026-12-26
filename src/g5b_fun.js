// ===================================================================================================
// WHAT MAKES A LEVEL WORTH PLAYING, for all episodes at once. Measured before (60 parts): 36 % talk, 22 % walking over empty ground, 22 % fighting, and nothing you did was ever rewarded.
//  - sprint: on open ground, with nobody near, you get up to speed after a moment (it never throws you off a ledge: it looks ahead)
//  - some chapters hide a chest behind the start: a golden apple more
//  - combo: hits without being hit yourself; every fifth one gives half a heart
//  - the last blow of a fight is seen in slow motion
//  - a totem more after two deaths in the same part
// ===================================================================================================
const FUN = { plan: {}, combo: 0, comboT: 0, comboHit: 0, best: 0, taken: 0, kills: 0, slow: 0, run: 0, sp: 1, runDir: 0, ban: null, key: '', deaths: 0, tries: 0, chest: null, help: 0, t: 0, lastX: 0 };
function funClear() { FUN.plan = {}; FUN.chest = null; FUN.run = 0; FUN.sp = 1; FUN.slow = 0; }
// a part begins (also after a death)
function funStart(ch, part) {
  const id = CHAPTERS[ch] ? CHAPTERS[ch].id : '?', key = id + '.' + part; funClear(); if (key === FUN.key) { FUN.tries++; } else { FUN.key = key; FUN.tries = 0; } FUN.help = FUN.tries >= 2 ? Math.min(3, FUN.tries - 1) : 0; FUN.combo = FUN.comboT = 0; FUN.t = 0;
  if (part === 0 && FUN.tries === 0 || FUN.ch !== id) { FUN.ch = id; FUN.best = FUN.taken = FUN.kills = FUN.deaths = 0; } if (FUN.tries) FUN.deaths++;
}
// ---------- the ground a runner would walk on: from the feet outwards, so that it also works in caves and houses ----------
function funFloor(c, r) { for (const d of [0, 1, -1, -2, 2, -3]) { const q = r + d; if (solidAt(c, q) && !solidAt(c, q + 1) && !solidAt(c, q + 2)) return q; } return null; }
const funTop = r => Y0 + (r + 1) * T32;
function funSprint(p, move) {
  const far = !foes().some(f => Math.abs(f.x - p.x) < 9 * T32 && Math.abs(f.y - p.y) < 8 * T32), ok = move && move === FUN.runDir && G.mode === 'play' && !G.cine && far && !p.webT && !p.fluid && p.eat < 0 && p.walkTo == null && !p.glide && !(p.spdZ && p.spdZ < 1) && !p.puppet && !p.disarm17;
  FUN.runDir = move; if (!ok) { FUN.run = 0; FUN.sp += (1 - FUN.sp) * 0.25; return FUN.sp; } FUN.run++; let want = FUN.run > 38 ? 1.5 : 1;
  if (want > 1) { if (p.grounded) { let r = footRow(p); if (!solidAt(cellC(p.x), r)) r--; FUN.safe = true; const c0 = cellC(p.x); for (let i = 1; i <= 5; i++) { const q = funFloor(c0 + move * i, r); if (q == null || Math.abs(q - r) > 1) { FUN.safe = false; break; } r = q; } } if (!FUN.safe) want = 1; }
  FUN.sp += (want - FUN.sp) * (want > FUN.sp ? 0.06 : 0.3); if (FUN.sp > 1.25 && p.grounded && G.tick % 7 === 0 && level('pBreak') !== 'off') addPart({ x: p.x - move * 12, y: p.y - 34, vx: -move * (0.6 + rnd()), vy: 0.6 + rnd() * 0.8, tex: 'p:generic_' + randInt(2, 5), tint: [225, 220, 205], size: 3, life: 16, fade: true, drag: 0.92 }); return FUN.sp;
}
// now and then: a chest where nobody looks, behind the start
function funChest(h, goal) {
  if (FUN.chest || FUN.plan.chest) return; const c0 = cellC(h.x), s = Math.sign(goal - c0); if (Math.abs(goal - c0) < 28 || rnd() >= 0.4) return; FUN.plan.chest = 1; let r = footRow(h), e = null; if (!solidAt(c0, r)) r--; for (let j = 1; j <= 11; j++) { const q = funFloor(c0 - s * j, r); if (q == null || c0 - s * j < 4 || c0 - s * j > 235) break; r = q; if (j >= 6 && !W.deco[idx(c0 - s * j, q + 1)]) e = [c0 - s * j, q]; }
  if (e && !G.loot.some(l => Math.abs(l.x - XC(e[0])) < 90)) FUN.chest = { x: XC(e[0]), y: funTop(e[1]), open: 0 };
}
function funTick() {
  const h = G.hero; if (G.mode !== 'play' || !h) return; if (FUN.comboT > 0 && --FUN.comboT === 0) FUN.combo = 0; if (G.cine) { FUN.quiet = 30; return; } if (FUN.quiet > 0) { FUN.quiet--; return; } FUN.t++;
  if (!h.alive || h.gone) return;
  if (FUN.help && FUN.t === 20) { h.totems += FUN.help; if (h.gaps != null) h.gaps += 2; toast('A little help: ' + (FUN.help > 1 ? FUN.help + ' totems' : 'one totem') + ' and two golden apples more', 2600); FUN.help = 0; }
  if (FUN.t % 30 === 10 && !h.glide && !h.puppet && h.grounded && !G.hideHud && G.objective) { let g = G.goalC; if (g == null) { const c = cellC(h.x), L = G.loot.filter(q => !q.open && !q.off).map(q => cellC(q.x)).filter(x => Math.abs(x - c) >= 12); if (L.length) g = L.sort((a, b) => Math.abs(a - c) - Math.abs(b - c))[0]; } const key = g == null ? '' : Math.round(g) + ':' + footRow(h); if (g != null && !FUN.plan[Math.round(g)] && Math.abs(g - cellC(h.x)) >= 9) { FUN.plan[Math.round(g)] = key; funChest(h, Math.round(g)); } }
  const C = FUN.chest; if (C && !C.open && Math.abs(h.x - C.x) < 26 && Math.abs(h.y - CFG.halfH - C.y) < 40) { C.open = 1; SFX.play('levelup', { vol: 0.7 }); toast('A hidden chest!', 1600); if (h.gaps != null) h.gaps += 1; fxSparkle(C.x, C.y + 26, [255, 220, 90], 22); }
  if (C && C.open && C.open < 90) C.open++;
}
// ---------- hits: called from hurt() and killPlayer() ----------
function funHurt(v, by, hearts, o) {
  if (G.mode !== 'play' || G.cine) return; if (v.human) { FUN.taken += hearts; if (FUN.combo >= 3) FUN.lost = FUN.combo; FUN.combo = 0; FUN.comboT = 0; return; }
  if (!by || !by.human || v.team !== 1 || G.tick - FUN.comboHit < 5) return; FUN.comboHit = G.tick; FUN.combo++; FUN.comboT = 170; FUN.best = Math.max(FUN.best, FUN.combo);
  if (FUN.combo % 5 === 0) { const n = FUN.combo / 5; SFX.play('levelup', { vol: 0.45, rate: Math.min(1.7, 1 + n * 0.09) }); if (by.health < by.maxH) by.health = Math.min(by.maxH, by.health + 0.5); fxSparkle(by.x, by.y + 10, [255, 210, 90], 16); }
}
function funKill(p, by) {
  if (G.mode !== 'play' || p.team !== 1 || p.human) return; const h = G.hero, mine = by && (by === h || by.team === 0); if (!h || !mine) return; FUN.kills++; const named = p.maxH > 10 || p.boss || p.totems0 > 0;
  if (!G.cine && by === h && !foes().some(f => f !== p) && (FUN.kills > 2 || named)) { FUN.slow = 54; shake(5); }
}
// the slow motion after the last blow: two of three steps are left out. Only when nobody is left who could hit you
function funHold() { if (FUN.slow <= 0) return false; FUN.slow--; return FUN.slow % 3 !== 0; }
// ---------- drawing ----------
function drawFun() {
  const g = R.g, s = R.s;
  const C = FUN.chest; if (C) { const w = T32 * s, x = SX(C.x), y = SY(C.y); if (C.open) g.globalAlpha = clamp(1.4 - C.open / 64, 0, 1); spr('x:chest', x - w / 2, y - w, w, w); g.globalAlpha = 1; if (!C.open && G.tick % 40 === 0) addPart({ x: C.x + (rnd() - 0.5) * 26, y: C.y + 20 + rnd() * 16, vy: 0.5, tex: 'p:glitter_' + randInt(0, 7), tint: [255, 220, 110], size: 3.4, life: 30, fade: true }); }
}
function drawFunHud(h) {
  const g = R.g, K = FUN; if (K.combo >= 3 && !G.cine) { const f = K.comboT / 170, n = K.combo, k = 1 + 0.35 * Math.max(0, 1 - (G.tick - K.comboHit) / 9), col = n >= 20 ? '#ff6bd6' : n >= 15 ? '#ff7a4a' : n >= 10 ? '#ffb02e' : n >= 5 ? '#ffe27a' : '#ffffff', x = R.W * 0.5 + 120 * h, y = R.H * 0.42; g.textAlign = 'center'; g.font = hudFont(17 * h * k); hudText('\u00d7' + n, x, y, col); g.font = hudFont(6.5 * h); hudText('combo', x, y + 9 * h, col); const w = 44 * h; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - w / 2, y + 12 * h, w, 3 * h); g.fillStyle = col; g.fillRect(x - w / 2, y + 12 * h, w * f, 3 * h); }
}
// ---------- hold Enter, Space, the mouse or a finger to run through a conversation ----------
const FF = { on: 0, n: 0 };
window.addEventListener('keydown', e => { if (e.code === 'Enter' || e.code === 'Space') { if (!e.repeat) FF.n = 0; FF.on = 1; } }); window.addEventListener('keyup', e => { if (e.code === 'Enter' || e.code === 'Space') FF.on = 0; });
window.addEventListener('pointerdown', () => { FF.on = 1; FF.n = 0; }, { passive: true, capture: true }); for (const e of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(e, () => { FF.on = 0; }, { passive: true, capture: true });
function funTalk() { if (!FF.on || G.paused || !DLG.lines || DLG.done || !G.cine) { if (!FF.on) FF.n = 0; return; } if (++FF.n > 32 && FF.n % 9 === 0) dlgAdvance(); }
