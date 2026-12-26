// ===================================================================================================
// WHAT MAKES A LEVEL WORTH PLAYING, for all episodes at once. Measured before (60 parts): 36 % talk, 22 % walking over empty ground, 22 % fighting, and nothing you did was ever rewarded.
//  - sprint: on open ground, with nobody near, you get up to speed after a moment (it never throws you off a ledge: it looks ahead)
//  - emeralds: trails along the way to the next goal, over jumps; enemies drop them; some chapters hide a chest behind the start
//  - combo: hits without being hit yourself; every fifth one gives half a heart and emeralds
//  - the last blow of a fight is seen in slow motion
//  - three stars for a chapter; a totem more after two deaths in the same part; emeralds buy trails and kill effects (pause menu, Style)
// ===================================================================================================
const FUN = { gems: [], plan: {}, made: 0, got: 0, combo: 0, comboT: 0, comboHit: 0, best: 0, taken: 0, kills: 0, slow: 0, chain: 0, chainT: 0, run: 0, sp: 1, runDir: 0, ban: null, key: '', deaths: 0, tries: 0, chest: null, help: 0, t: 0, pop: 0, lastX: 0 };
const FUN_STYLE = {
  trail: [['none', 'No trail', 0, null], ['emerald', 'Emerald dust', 25, 'i:emerald'], ['note', 'Notes', 40, 'p:note'], ['flame', 'Flames', 60, 'p:flame'], ['soul', 'Soul fire', 90, 'p:soul_fire_flame'], ['heart', 'Hearts', 120, 'p:heart'], ['ender', 'Ender glitter', 160, 'i:ender_pearl'], ['totem', 'Totem confetti', 240, 'i:totem_of_undying']],
  kill: [['none', 'Plain', 0, null], ['spark', 'Fireworks', 50, 'i:firework_rocket'], ['souls', 'Escaping souls', 80, 'p:soul_1'], ['boom', 'Explosion', 120, 'i:tnt'], ['totem', 'Totem burst', 180, 'i:totem_of_undying'], ['bolt', 'Lightning', 260, 'b:lightning_rod']]
};
const funSave = () => { const s = G.save.fun = G.save.fun || {}; s.gems = s.gems || 0; s.stars = s.stars || {}; s.own = s.own || {}; s.trail = s.trail || 'none'; s.kill = s.kill || 'none'; return s; };
function funClear() { FUN.gems = []; FUN.plan = {}; FUN.chest = null; FUN.run = 0; FUN.sp = 1; FUN.slow = 0; FUN.cov = new Set(); FUN.sky = 0; }
// a part begins (also after a death)
function funStart(ch, part) {
  const id = CHAPTERS[ch] ? CHAPTERS[ch].id : '?', key = id + '.' + part; funClear(); if (key === FUN.key) { FUN.tries++; } else { FUN.key = key; FUN.tries = 0; } FUN.help = FUN.tries >= 2 ? Math.min(3, FUN.tries - 1) : 0; FUN.combo = FUN.comboT = 0; FUN.t = 0;
  if (part === 0 && FUN.tries === 0 || FUN.ch !== id) { FUN.ch = id; FUN.made = FUN.got = FUN.best = FUN.taken = FUN.kills = FUN.deaths = 0; } if (FUN.tries) { FUN.deaths++; FUN.made = Math.max(0, FUN.made - (FUN.partMade || 0)); FUN.got = Math.max(0, FUN.got - (FUN.partGot || 0)); } FUN.partMade = FUN.partGot = 0;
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
// ---------- emeralds ----------
function funGem(x, y, o) { const q = Object.assign({ x, y, t: randInt(0, 60), v: 1 }, o || {}); FUN.gems.push(q); if (!q.drop) { FUN.made++; FUN.partMade++; } return q; }
function funTrail(h, goal) {
  const c0 = cellC(h.x), s = Math.sign(goal - c0), n = Math.min(Math.abs(goal - c0) - 3, 90); if (n < 6 || FUN.partMade > 80) return; for (let i = 0; i <= n; i++) FUN.cov.add(c0 + s * i); let r = footRow(h), c = c0; if (!solidAt(c, r)) r--; const path = []; for (let i = 1; i <= n; i++) { const q = funFloor(c + s * i, r); if (q == null || W.deco[idx(clamp(c + s * i, 0, 239), clamp(q + 1, 0, 119))] === BID.lava || W.deco[idx(clamp(c + s * i, 0, 239), clamp(q + 1, 0, 119))] === BID.water) break; r = q; path.push([c + s * i, q]); }
  const air = (cc, y) => !solidAt(cc, cellR(y)), used = new Set(FUN.gems.map(g => cellC(g.x))); let i = 4 + randInt(0, 3), k = 0; while (i < path.length - 3 && FUN.gems.length < 46) {
    const arc = k % 2 === 1, m = arc ? 5 : 4, L = path.slice(i, i + m); if (L.length === m && L.every(([cc, q]) => !used.has(cc) && Math.abs(q - L[0][1]) <= 2)) { const base = Math.max(...L.map(l => l[1])); L.forEach(([cc, q], j) => { const y = arc ? funTop(base) + [34, 74, 98, 74, 34][j] : funTop(q) + 26; if (air(cc, y) && air(cc, y + 10)) funGem(XC(cc), y, { tr: FUN.trN || 0 }); }); FUN.trN = (FUN.trN || 0) + 1; }
    i += m + 5 + randInt(0, 5); k++; }
  // now and then: a chest where nobody looks, behind the start
  if (!FUN.chest && !FUN.plan.chest && path.length > 24 && rnd() < 0.4) { FUN.plan.chest = 1; r = footRow(h); if (!solidAt(c0, r)) r--; let e = null; for (let j = 1; j <= 11; j++) { const q = funFloor(c0 - s * j, r); if (q == null || c0 - s * j < 4 || c0 - s * j > 235) break; r = q; if (j >= 6 && !W.deco[idx(c0 - s * j, q + 1)]) e = [c0 - s * j, q]; } if (e && !G.loot.some(l => Math.abs(l.x - XC(e[0])) < 90)) FUN.chest = { x: XC(e[0]), y: funTop(e[1]), open: 0 }; }
}
const funBuzz = n => SFX.play('orb', { vol: 0.42, rate: Math.min(2, 0.9 + n * 0.055) });
function funTake(q, h) {
  const s = funSave(); s.gems += q.v; if (!q.drop) { FUN.got++; FUN.partGot++; } FUN.chain = FUN.chainT > 0 ? FUN.chain + 1 : 1; FUN.chainT = 100; funBuzz(FUN.chain); FUN.pop = 14; fxSparkle(q.x, q.y, [70, 240, 130], 5); q.dead = true;
  if (!q.drop && q.tr != null && !FUN.gems.some(g => !g.dead && g.tr === q.tr)) { FUN.trails = (FUN.trails || 0) + 1; if (FUN.trails % 3 === 0 && h.health < h.maxH) { h.health = Math.min(h.maxH, h.health + 0.5); G.floats.push({ x: h.x, y: h.y + 54, v: 0, label: '+half a heart', t: 0, icon: 'h:full' }); } }
}
function funTick() {
  const h = G.hero; if (G.mode !== 'play' || !h) return; if (FUN.comboT > 0 && --FUN.comboT === 0) FUN.combo = 0; if (FUN.chainT > 0) FUN.chainT--; if (FUN.pop > 0) FUN.pop--; if (G.cine) { FUN.quiet = 30; return; } if (FUN.quiet > 0) { FUN.quiet--; return; } FUN.t++;
  if (!h.alive || h.gone) return;
  if (FUN.help && FUN.t === 20) { h.totems += FUN.help; if (h.gaps != null) h.gaps += 2; toast('A little help: ' + (FUN.help > 1 ? FUN.help + ' totems' : 'one totem') + ' and two golden apples more', 2600); FUN.help = 0; }
  // where to next? lay a trail as soon as there is a way to go
  if (FUN.t % 30 === 10 && !h.glide && !h.puppet && h.grounded && !G.hideHud && G.objective) { let g = G.goalC; if (g == null) { const c = cellC(h.x), L = G.loot.filter(q => !q.open && !q.off).map(q => cellC(q.x)).filter(x => Math.abs(x - c) >= 12); if (L.length) g = L.sort((a, b) => Math.abs(a - c) - Math.abs(b - c))[0]; } const key = g == null ? '' : Math.round(g) + ':' + footRow(h); if (g != null && !FUN.plan[Math.round(g)] && Math.abs(g - cellC(h.x)) >= 9) { FUN.plan[Math.round(g)] = key; funTrail(h, Math.round(g)); } }
  // no goal, but you are on your way somewhere: the trail lies ahead of you, just outside the picture
  if (FUN.t % 20 === 5 && G.objective && !G.hideHud && !h.puppet && FUN.partMade < 80 && !foes().some(f => Math.abs(f.x - h.x) < 11 * T32)) {
    const c = cellC(h.x), s = Math.sign(h.vx); if (h.grounded && !h.glide && FUN.run > 24 && s) { let free = true; for (let i = 6; i <= 26; i++) if (FUN.cov.has(c + s * i)) { free = false; break; } if (free) funTrail(h, clamp(c + s * 34, 3, 236)); }
    else if (h.glide && Math.abs(h.vx) > 3 && G.tick - FUN.sky > 150) { FUN.sky = G.tick; const y0 = h.y + h.vy * 14 + (rnd() - 0.5) * 120, a = rnd() * 6; for (let i = 0; i < 6; i++) { const x = h.x + s * (17 + i * 2.4) * T32, y = y0 + Math.sin(a + i * 0.8) * 46; if (cellC(x) > 2 && cellC(x) < 237 && !solidAt(cellC(x), cellR(y)) && y > Y0 + 60 && y < TOP - 60) funGem(x, y, { tr: 'sky' + G.tick }); } }
  }
  for (const q of FUN.gems) { q.t++; q.age = (q.age || 0) + 1; if (q.drop) { if (!q.rest) { q.vy -= 0.34; q.x += q.vx; q.vx *= 0.97; q.y += q.vy; if (q.vy < 0 && solidAt(cellC(q.x), cellR(q.y - 8))) { q.y = Y0 + (cellR(q.y - 8) + 1) * T32 + 9; q.vy = 0; q.vx *= 0.4; if (q.t > 30) q.rest = 1; } if (q.y < Y0 - 200) q.dead = true; } if (q.t > 26) { const dx = h.x - q.x, dy = h.y - q.y, d = Math.hypot(dx, dy); if (d < 240 || q.t > 90) { q.rest = 1; const v = Math.min(d, 4 + (q.t - 26) * 0.25); q.x += dx / (d || 1) * v; q.y += dy / (d || 1) * v; } } }
    const dx = Math.abs(h.x - q.x), dy = Math.abs(h.y - q.y); if ((q.drop ? q.t > 26 : true) && dx < 24 && dy < 46) funTake(q, h); else if (!q.drop && dx < 46 && dy < 52) { q.x += (h.x - q.x) * 0.16; q.y += (h.y - q.y) * 0.06; } }
  if (FUN.gems.some(q => q.dead)) FUN.gems = FUN.gems.filter(q => !q.dead);
  const C = FUN.chest; if (C && !C.open && Math.abs(h.x - C.x) < 26 && Math.abs(h.y - CFG.halfH - C.y) < 40) { C.open = 1; SFX.play('levelup', { vol: 0.7 }); toast('A hidden chest!', 1600); if (h.gaps != null) h.gaps += 1; for (let i = 0; i < 12; i++) funDrop(C.x, C.y + 26); fxSparkle(C.x, C.y + 26, [255, 220, 90], 22); }
  if (C && C.open && C.open < 90) C.open++;
  // the bought trail: when you are quick, in the air or gliding
  const st = funSave().trail, sp = Math.hypot(h.vx + h.kvx + h.lvx, h.vy); if (st !== 'none' && sp > 5.2 && G.tick % 3 === 0 && !h.invis) funTrailFx(st, h);
}
function funTrailFx(k, h) { const x = h.x - facingS(h) * 8 + (rnd() - 0.5) * 14, y = h.y - 14 + rnd() * 34; if (k === 'emerald') addPart({ x, y, vy: 0.4, tex: 'p:glitter_' + randInt(0, 7), tint: [70, 240, 130], size: 3.6, life: 26, fade: true }); else if (k === 'ender') addPart({ x, y, vy: 0.3, tex: 'p:glitter_' + randInt(0, 7), tint: [190, 90, 255], size: 3.6, life: 28, fade: true }); else if (k === 'totem') addPart({ x, y, vy: 0.8, g: 0.05, tex: 'p:glitter_' + randInt(0, 7), tint: rnd() < 0.5 ? [255, 230, 60] : [110, 230, 70], size: 4, life: 30, fade: true }); else addPart({ x, y, vy: 0.5, tex: k === 'note' ? 'p:note' : k === 'flame' ? 'p:flame' : k === 'soul' ? 'p:soul_fire_flame' : 'p:heart', size: 5, life: 24, fade: true }); }
function funDrop(x, y, v) { FUN.gems.push({ x, y, vx: (rnd() - 0.5) * 7, vy: 4 + rnd() * 4, t: 0, v: v || 1, drop: 1 }); }
function funKillFx(p) {
  const k = funSave().kill, x = p.x, y = p.y; if (k === 'spark') { SFX.play('firework', { x, vol: 0.6 }); const c = [[255, 90, 90], [90, 200, 255], [255, 220, 80], [140, 255, 140]][randInt(0, 3)]; for (let i = 0; i < 44; i++) { const a = rnd() * 6.283, v = 2 + rnd() * 4; addPart({ x, y: y + 16, vx: Math.cos(a) * v, vy: Math.sin(a) * v, tex: 'p:spark_' + randInt(0, 7), tint: c, size: 4, life: 34 + randInt(0, 16), drag: 0.93, g: 0.06, fade: true }); } }
  else if (k === 'souls') for (let i = 0; i < 12; i++) addPart({ x: x + (rnd() - 0.5) * 34, y: y + (rnd() - 0.5) * 50, vy: 1 + rnd() * 1.6, vx: (rnd() - 0.5), tex: 'p:soul_' + randInt(0, 5), size: 8, life: 50, fade: true });
  else if (k === 'boom') { fxExplosion(x, y, 2.4); SFX.play('boom', { x, vol: 0.4 }); } else if (k === 'bolt') fxLightning(x);
  else if (k === 'totem') for (let i = 0; i < 40; i++) { const a = rnd() * 6.283, v = 2 + rnd() * 5; addPart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 2, tex: 'p:glitter_' + randInt(0, 7), tint: rnd() < 0.5 ? [255, 230, 60] : [110, 230, 70], size: 5, life: 36, drag: 0.9, g: 0.12 }); }
}
// ---------- hits: called from hurt() and killPlayer() ----------
function funHurt(v, by, hearts, o) {
  if (G.mode !== 'play' || G.cine) return; if (v.human) { FUN.taken += hearts; if (FUN.combo >= 3) FUN.lost = FUN.combo; FUN.combo = 0; FUN.comboT = 0; return; }
  if (!by || !by.human || v.team !== 1 || G.tick - FUN.comboHit < 5) return; FUN.comboHit = G.tick; FUN.combo++; FUN.comboT = 170; FUN.best = Math.max(FUN.best, FUN.combo);
  if (FUN.combo % 5 === 0) { const n = FUN.combo / 5; SFX.play('levelup', { vol: 0.45, rate: Math.min(1.7, 1 + n * 0.09) }); if (by.health < by.maxH) by.health = Math.min(by.maxH, by.health + 0.5); for (let i = 0; i < Math.min(6, 1 + n); i++) funDrop(v.x, v.y); fxSparkle(by.x, by.y + 10, [255, 210, 90], 16); }
}
function funKill(p, by) {
  if (G.mode !== 'play' || p.team !== 1 || p.human) return; const h = G.hero, mine = by && (by === h || by.team === 0); if (!h || !mine) return; FUN.kills++; const named = p.maxH > 10 || p.boss || p.totems0 > 0; for (let i = 0; i < (named ? 7 : 2 + randInt(0, 1)); i++) funDrop(p.x, p.y); if (by === h) funKillFx(p);
  if (!G.cine && by === h && !foes().some(f => f !== p) && (FUN.kills > 2 || named)) { FUN.slow = 54; shake(5); }
}
// the slow motion after the last blow: two of three steps are left out. Only when nobody is left who could hit you
function funHold() { if (FUN.slow <= 0) return false; FUN.slow--; return FUN.slow % 3 !== 0; }
// ---------- a chapter is done: stars ----------
function funDone(ch) {
  const s = funSave(), id = CHAPTERS[ch].id, g = FUN.made ? FUN.got / FUN.made : 1, st = 1 + (FUN.deaths === 0 && FUN.taken < 14 ? 1 : 0) + (g >= 0.75 ? 1 : 0), gift = st * 5, was = s.stars[id] || 0; if (st > was) { s.stars[id] = st; s.gems += (st - was) * 5; }
  G.funCard = { t: 0, st, title: CHAPTERS[ch].title, L: [FUN.made ? `${FUN.got} of ${FUN.made} emeralds` : null, FUN.best > 2 ? `best combo ${FUN.best}` : null, FUN.deaths ? `${FUN.deaths} ${FUN.deaths > 1 ? 'deaths' : 'death'}` : 'no deaths', st > was ? `+${(st - was) * 5} emeralds` : null].filter(Boolean) };
}
// ---------- drawing ----------
function drawFun() {
  const g = R.g, s = R.s; for (const q of FUN.gems) { const x = SX(q.x), y = SY(q.y + (q.drop ? 0 : Math.sin((G.tick + q.t) / 16) * 3)); if (x < -30 || x > R.W + 30) continue; const w = 20 * s * Math.min(1, (q.age || 0) / 12), k = Math.cos((G.tick + q.t) / 13), a = Math.max(0.16, Math.abs(k)); spr('i:emerald', x - w * a / 2, y - w / 2, w * a, w); }
  const C = FUN.chest; if (C) { const w = T32 * s, x = SX(C.x), y = SY(C.y); if (C.open) g.globalAlpha = clamp(1.4 - C.open / 64, 0, 1); spr('x:chest', x - w / 2, y - w, w, w); g.globalAlpha = 1; if (!C.open && G.tick % 40 === 0) addPart({ x: C.x + (rnd() - 0.5) * 26, y: C.y + 20 + rnd() * 16, vy: 0.5, tex: 'p:glitter_' + randInt(0, 7), tint: [255, 220, 110], size: 3.4, life: 30, fade: true }); }
}
function drawFunHud(h) {
  const g = R.g, K = FUN; if (K.combo >= 3 && !G.cine) { const f = K.comboT / 170, n = K.combo, k = 1 + 0.35 * Math.max(0, 1 - (G.tick - K.comboHit) / 9), col = n >= 20 ? '#ff6bd6' : n >= 15 ? '#ff7a4a' : n >= 10 ? '#ffb02e' : n >= 5 ? '#ffe27a' : '#ffffff', x = R.W * 0.5 + 120 * h, y = R.H * 0.42; g.textAlign = 'center'; g.font = hudFont(17 * h * k); hudText('\u00d7' + n, x, y, col); g.font = hudFont(6.5 * h); hudText('combo', x, y + 9 * h, col); const w = 44 * h; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - w / 2, y + 12 * h, w, 3 * h); g.fillStyle = col; g.fillRect(x - w / 2, y + 12 * h, w * f, 3 * h); }
  const c = G.funCard; if (c) { c.t++; const life = 260, a = clamp(Math.min(c.t / 14, (life - c.t) / 26), 0, 1); if (c.t > life) { G.funCard = null; return; } g.save(); g.globalAlpha = a; const L = c.L.join('   '); g.font = hudFont(6.8 * h); const w = Math.max(g.measureText(L).width, 90 * h) + 22 * h, bh = 37 * h, x = R.W / 2, y = R.H * 0.66 - (1 - a) * 14 * h; hudBox(x - w / 2, y, w, bh); g.textAlign = 'center'; hudText(L, x, y + bh - 6 * h, '#e8f4ff'); const sz = 15 * h; for (let i = 0; i < 3; i++) { const on = i < c.st, t = clamp((c.t - 16 - i * 13) / 9, 0, 1), z = on ? sz * (t < 1 ? 0.4 + t * 0.9 : 1) : sz; g.globalAlpha = a * (on ? t : 1) * (on ? 1 : 0.22); spr('i:nether_star', x + (i - 1) * (sz + 5 * h) - z / 2, y + 12 * h - z / 2, z, z); if (on && c.t === 16 + i * 13 + 4) SFX.play('orb', { vol: 0.5, rate: 0.9 + i * 0.22 }); } g.restore(); }
}
// ---------- hold Enter, Space, the mouse or a finger to run through a conversation ----------
const FF = { on: 0, n: 0 };
window.addEventListener('keydown', e => { if (e.code === 'Enter' || e.code === 'Space') { if (!e.repeat) FF.n = 0; FF.on = 1; } }); window.addEventListener('keyup', e => { if (e.code === 'Enter' || e.code === 'Space') FF.on = 0; });
window.addEventListener('pointerdown', () => { FF.on = 1; FF.n = 0; }, { passive: true, capture: true }); for (const e of ['pointerup', 'pointercancel', 'blur']) window.addEventListener(e, () => { FF.on = 0; }, { passive: true, capture: true });
function funTalk() { if (!FF.on || G.paused || !DLG.lines || DLG.done || !G.cine) { if (!FF.on) FF.n = 0; return; } if (++FF.n > 32 && FF.n % 9 === 0) dlgAdvance(); }
// ---------- the Style page: what emeralds are for ----------
function buildStyle() {
  const s = funSave(), el = document.getElementById('styleBody'); document.getElementById('styleGems').textContent = s.gems + (s.gems === 1 ? ' emerald' : ' emeralds'); el.textContent = '';
  for (const [k, title] of [['trail', 'Trail while you run fast or fly'], ['kill', 'When you defeat somebody']]) { const h3 = document.createElement('h3'); h3.textContent = title; const row = document.createElement('div'); row.className = 'styles'; el.append(h3, row);
    for (const [id, name, cost, tex] of FUN_STYLE[k]) { const own = !cost || s.own[k + ':' + id], on = s[k] === id, b = document.createElement('button'); b.type = 'button'; b.className = 'btn stl' + (on ? ' on' : ''); b.setAttribute('aria-pressed', on); const cv = document.createElement('canvas'); cv.width = cv.height = 32; if (tex) iconTo(cv, tex, 0, 0, 32); const t = document.createElement('span'); t.textContent = name; const p = document.createElement('small'); p.textContent = on ? 'In use' : own ? 'Yours' : cost + ' emeralds'; b.append(cv, t, p); if (!own && s.gems < cost) b.classList.add('poor');
      b.onclick = () => { if (!own) { if (s.gems < cost) { toast('You need ' + (cost - s.gems) + ' more emeralds', 1500); return; } s.gems -= cost; s.own[k + ':' + id] = 1; SFX.play('levelup', { vol: 0.6 }); } s[k] = id; persist(); buildStyle(); }; row.append(b); } }
}
