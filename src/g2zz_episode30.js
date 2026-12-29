// ===== EPISODE 30 MECHANICS: bottles of enchanting, armor that wears out, pirate shields, loot, Withers, fire, lava and water =====
// ---------- armor durability and XP bottles ----------
// "In player versus player combat, bottles of enchanting are an essential item. Typically the loser is decided by whose armor breaks first."
// Every hit wears all four pieces down. A piece at zero is gone. With Mending, thrown XP bottles repair the most damaged piece:
// a full set takes a little over a stack, as in the episode.
const MATS = {
  netherite: { pts: [3, 8, 6, 3], k: 1, wear: 1, name: 'netherite' },
  diamond: { pts: [3, 8, 6, 3], k: 0.93, wear: 1.2, name: 'diamond' },
  iron: { pts: [2, 6, 5, 2], k: 0.8, wear: 1.9, name: 'iron' },
};
const PIECE = ['helmet', 'chestplate', 'leggings', 'boots'], STACK = 64;
const PIECE_WEAR = [1.28, 0.84, 0.94, 1.08];                               // as in Minecraft: the helmet has the least durability, the chestplate the most
const XP = { burst: 8, per: 0.057, cd: 20 };                                  // 8 bottles a throw; 70 bottles = a full set
function setGear(p, mat, d) { p.gear = { mat, d: d ? d.slice() : [1, 1, 1, 1], low: false }; p.wearsDown = true; gearStats(p); }
// a restock from an op loot box: everything back to full, broken pieces included (Episode 12 has no boxes, there it takes XP)
function repairAll(p) { if (p.gear) { p.gear.d = [1, 1, 1, 1]; p.gear.low = false; gearStats(p); } else { p.armor = 1; p.armorDur = 1; } }
function gearStats(p) {
  const g = p.gear, M = MATS[g.mat]; let pts = 0; g.d.forEach((v, i) => { if (v > 0) pts += M.pts[i]; });
  g.pts = pts; p.armor = Math.max(0.001, pts / 20 * M.k);
  if (p.dressKey) p.skin = dress(p.dressKey, g.mat, g.d.reduce((m, v, i) => m | (v > 0 && !(i === 0 && p.noHelm) ? 1 << i : 0), 0));
}
const stacks = n => { const s = Math.floor(n / STACK), r = n % STACK; return s ? s + (r ? ' stacks + ' + r : s === 1 ? ' stack' : ' stacks') : r + ' bottles'; };
function wearGear(v, n) {
  const g = v.gear, M = MATS[g.mat], w = 0.033 * n * M.wear * (v.wearRate || 1);
  g.d.forEach((d, i) => {
    if (d <= 0) return; const x = Math.max(v.gearFloor || -1, d - w * PIECE_WEAR[i] * (0.75 + rnd() * 0.5)); g.d[i] = Math.max(0, x);
    if (x > 0) return;
    gearStats(v); SFX.play('armorbreak', { x: v.x, vol: 1 });
    if (v.human) toastFor(v, 'Your ' + M.name + ' ' + PIECE[i] + ' broke!');
    for (let k = 0; k < 12; k++) addPart({ x: v.x + (rnd() - 0.5) * 20, y: v.y + 26 - i * 16, vx: (rnd() - 0.5) * 3, vy: 1 + rnd() * 3, tex: g.mat === 'diamond' ? 'b:diamond_block' : g.mat === 'iron' ? 'b:iron_block' : 'b:netherite_block', sub: true, size: 3, life: 24, g: 0.25 });
    if (v.onBreak) v.onBreak(i, v);
  });
  const lo = Math.min(...g.d.filter(d => d > 0), 9);
  if (v.human && (v.xp > 0 || v.boxes > 0) && !g.low && lo < 0.3) { g.low = true; toastFor(v, 'Your armor is about to break! ' + (v.xp > 0 ? 'Mend it: ' + K('xp') : 'Restock to repair it: ' + K(G.touch || G.orbitalOn ? 'box' : 'orbital')), 2600); } else if (lo > 0.6) g.low = false;
}
// durability back into the pieces, most damaged first; returns what was used
function repair(p, amount) {
  const g = p.gear; let left = amount;
  for (let k = 0; k < 40 && left > 0.001; k++) {
    let b = -1; g.d.forEach((v, i) => { if (v > 0 && v < 0.999 && (b < 0 || v < g.d[b])) b = i; });
    if (b < 0) break; const q = Math.min(left, 0.06, 1 - g.d[b]); g.d[b] += q; left -= q;
  }
  return amount - left;
}
function fxOrbs(p, n) { for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, r = 26 + rnd() * 22; addPart({ x: p.x + Math.cos(a) * r, y: p.y - 20 + Math.sin(a) * r * 0.6, vx: -Math.cos(a) * r / 18, vy: -Math.sin(a) * r * 0.6 / 18 + 1.2, tex: 'x:orb', size: 5, life: 18 + randInt(0, 6) }); } }
function mend(p) {
  if (!p.gear || p.mendCd > 0) return;
  if (!(p.xp > 0)) { p.mendCd = 40; toast('No bottles of enchanting left', 1300); return; }
  if (!p.gear.d.some(v => v > 0 && v < 0.995)) { p.mendCd = 40; toast('Your armor is at full durability', 1300); return; }
  p.mendCd = XP.cd; const n = Math.min(XP.burst, p.xp), used = repair(p, n * XP.per), b = Math.max(1, Math.min(n, Math.ceil(used / XP.per - 0.01)));
  if (p.xp < INF) p.xp -= b; p.xpUsed = (p.xpUsed || 0) + b; p.stats.mends = (p.stats.mends || 0) + 1;
  SFX.play('splash', { x: p.x, vol: 0.45, rate: 1.2 }); setTimeout23(5, () => SFX.play('orb', { x: p.x, vol: 0.55 })); fxOrbs(p, 9); fxSparkle(p.x, p.y - 26, [160, 220, 255], 7);
}
// orbs from a kill (or a mob): they mend you too
function gainXP(p, amt) { if (!p || !p.gear) return; fxOrbs(p, 7); SFX.play('orb', { x: p.x, vol: 0.7 }); repair(p, amt); }
// armored versions of a skin, built the first time they are needed. mask: which pieces are on (1 helmet, 2 chestplate, 4 leggings, 8 boots)
function dress(key, mat, mask) {
  if (mask == null) mask = 15; const id = key + '|' + mat + '|' + mask; if (R.skins[id]) return id;
  const raw = R.raw && R.raw[key], E = R.equip; if (!raw || !mask) return key;
  R.skins[id] = buildSprite(raw, window.__A.skins[key].slim, { tex: E[mat], legs: E[mat + '_legs'], helmet: !!(mask & 1), chest: !!(mask & 2), legsOn: !!(mask & 4), boots: !!(mask & 8) });
  R.skins[id].face = (R.skins[key] || R.skins[id]).face; return id;
}
function drawGear(p, x, y, h) {
  const g = R.g, G_ = p.gear, w = Math.round(12 * h), T = { netherite: 'netherite', diamond: 'diamond', iron: 'iron' }[G_.mat], tr = trimOf(p); let cx = x;
  for (let i = 0; i < 4; i++) {
    const d = G_.d[i]; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(cx, y, w, w + 3 * h); g.fillStyle = 'rgba(150,150,158,.62)'; g.fillRect(cx + h * 0.6, y + h * 0.6, w - 1.2 * h, w - 1.2 * h);
    g.globalAlpha = d > 0 ? 1 : 0.18; if (d > 0 && d < 0.3 && (G.tick >> 3) % 2) g.globalAlpha = 0.55; spr('i:' + T + '_' + PIECE[i], cx + h, y + h, w - 2 * h, w - 2 * h); drawTrimItem(g, i, tr, G_.mat, cx + h, y + h, w - 2 * h); g.globalAlpha = 1;
    if (d > 0) { g.fillStyle = '#000'; g.fillRect(cx + h, y + w, w - 2 * h, 1.6 * h); g.fillStyle = `hsl(${Math.round(120 * d)},100%,45%)`; g.fillRect(cx + h, y + w, (w - 2 * h) * d, 1.6 * h); }
    else { g.strokeStyle = '#ff5a5a'; g.lineWidth = 1.2 * h; g.beginPath(); g.moveTo(cx + 3 * h, y + 3 * h); g.lineTo(cx + w - 3 * h, y + w - 3 * h); g.stroke(); }
    cx += w + h;
  }
  if (p.xp != null) { g.font = hudFont(7.5 * h); g.textAlign = 'left'; spr('i:experience_bottle', cx + 3 * h, y + h, w - h, w - h); hudText('x' + cnt(p.xp), cx + w + 4 * h, y + w * 0.78, p.xp ? '#b9ff7a' : '#ff8080'); }
  return y + w + 5 * h;
}

// ---------- pirate shields ----------
// Held up, a shield stops every hit from the front. A mace smash stuns it for five seconds; you can also get behind it.
// Everybody carries the shield with their own banner. A plain one, or somebody else's, stays when the story says so (OWN_NOT)
const OWN_SHIELD = { FlameFrags: 'ff', Wemmbu: 'wem', ManePear: 'man', Mapicc: 'map', MinuteTech: 'min', ClownPierce: 'cl', TheG0DofWar: 'god', arachn1d_: 'arr' }, OWN_FOR = { FlameFrags: ['x:shield49'], Wemmbu: ['x:shield70', 'x:shieldpur'], ManePear: ['x:shield'], Mapicc: ['x:shield'], MinuteTech: ['x:shield', 'x:shield49'], ClownPierce: ['x:shield'], TheG0DofWar: ['x:shield', 'x:shieldwar'], arachn1d_: ['x:shieldara', 'x:shield134'] };
const PIRATE_EPS = ['ep30', 'ep33', 'ep65'];
function shieldTex(p, tex) {
  const own = OWN_SHIELD[p.name]; if (own && (!tex || OWN_FOR[p.name].includes(tex)) && !p.ghost) return 'x:shield' + own;
  return tex || (p.name === 'Jaden_MAN' || PIRATE_EPS.includes(G.save.ep) ? 'x:pirate_shield' : 'x:shield');
}
function giveShield(p, tex) { p.shield = { tex: shieldTex(p, tex), up: false, stun: 0, t: randInt(20, 90), shake: 0 }; }
function shieldBlocks(v, a, o) {
  const s = v.shield; if (!s || !s.up || !a || o.pierce && !o.crit) return false;
  if (((o.from != null ? o.from : a.x) - v.x) * facingS(v) < -8) return false;                            // from behind
  if (o.stun) {
    s.up = false; s.stun = 300; s.t = 0; SFX.play('shieldbreak', { x: v.x, vol: 1 });
    G.floats.push({ x: v.x, y: v.y + 58, v: 0, label: 'shield down', t: 0, col: '#8fd0ff', icon: s.tex });
    for (let i = 0; i < 10; i++) addPart({ x: v.x + facingS(v) * 12, y: v.y + (rnd() - 0.5) * 30, vx: facingS(v) * (1 + rnd() * 3), vy: 1 + rnd() * 3, tex: s.tex === 'x:shield' ? 'b:oak_planks' : 'b:blue_wool', sub: true, size: 4, life: 26, g: 0.25 });
    return false;
  }
  s.shake = 8; SFX.play('shieldblock', { x: v.x, vol: 0.9 }); a.kvx -= Math.sign(v.x - a.x) * 2.5;
  addPart({ x: v.x + facingS(v) * 16, y: v.y + 6, vx: facingS(v) * 2, vy: 1.5, tex: 'p:critical_hit', size: 5, life: 14 });
  if (a.human) { G.flags.blocked = (G.flags.blocked || 0) + 1; if (G.flags.blocked === 3) toast(a.axe ? 'Shields stop your sword. Hit them with the axe (' + K('s1') + ') to disable the shield.' : 'Shields stop your sword. Smash them with the mace (or hit from behind) to stun the shield.', 4200); }
  return true;
}
function shieldThink(b) {
  const s = b.shield, e = b.bot.pick, K_ = b.key, sk = b.bot.D.skill; if (s.shake > 0) s.shake--;
  if (s.stun > 0) { s.stun--; s.up = false; return; }
  if (!e || b.eat >= 0 || b.webT > 0 || !b.grounded) { s.up = false; return; }
  s.t--; const d = Math.abs(e.x - b.x) / T32;
  if (s.up) { K_.use = false; if (G.tick % 2) K_.left = K_.right = false; if (s.t <= 0 || d > 6) { s.up = false; s.t = 45 + randInt(0, 60) + Math.round((1 - Math.min(1, sk)) * 70); } }
  else if (s.t <= 0 && d < 4.5 && (e.swing > 9 || chance(0.02 + 0.05 * sk))) { s.up = true; s.t = 28 + randInt(0, 30); }
}
function drawShield(p, x, y, u, fs) {
  const s = p.shield, g = R.g, up = s.up, w = (up ? 11 : 8) * u, h = w * 22 / 12, j = s.shake > 0 ? (s.shake % 2 ? 1.5 : -1.5) * u : 0;
  g.save(); g.translate(SX(x) + (up ? fs * 7 * u : -fs * 7 * u) + j, SY(y) + (up ? -1 : 2) * u); if (fs < 0) g.scale(-1, 1); if (!up) g.rotate(0.12); if (s.stun > 0) g.globalAlpha = 0.45;
  g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 2 * u; const m = R.map[s.tex]; if (m) g.drawImage(R.atlas, m[0], m[1], m[2], m[3], -w / 2, -h / 2, w, h); g.restore(); g.globalAlpha = 1;
}

// ---------- fire, lava, water ----------
function fluidAt(x, y) { const c = cellC(x), r = cellR(y); if (!inGrid(c, r)) return 0; const d = W.deco[idx(c, r)]; return d === BID.water ? 1 : d === BID.lava ? 2 : 0; }
function fluidStep(p, k) {                                                   // called from physics, before the move
  const f = fluidAt(p.x, p.y - CFG.halfH * 0.55); p.fluid = f; if (!f || p.glide) return;
  p.vx *= f === 2 ? 0.55 : 0.7; p.vy = Math.max(p.vy, -2.4); if (k.jump) { const s = (k.right ? 1 : 0) - (k.left ? 1 : 0), edge = s && !fluidAt(p.x, p.y + 10) && solidAt(cellC(p.x + s * (CFG.halfW + 6)), cellR(p.y - 20)); p.vy = edge ? 9.4 : Math.min(p.vy + 1.5, fluidAt(p.x, p.y) ? 3.4 : 6.6); } p.fallH = p.y;
}
function envTick(p) {
  if (p.mendCd > 0) p.mendCd--;
  if (p.fluid === 2 && !p.fireRes) { p.burnT = 150; if (G.tick % 24 === 0) { hurt(p, 0.6, null, { sound: 'none', noIframes: true, cause: 'lava' }); SFX.play('fizz', { x: p.x, vol: 0.3 }); } }
  else if (p.fluid === 1) p.burnT = 0;
  if (p.fireRes) p.burnT = 0;
  if (p.burnT > 0 && --p.burnT % 60 === 0 && p.health > 0.6) { p.health = Math.max(0.5, p.health - 0.25); p.hurtT = Math.min(p.hurtT, 4); }
}
function drawBurn(p, x, y) {
  if (!(p.burnT > 0)) return; const s = R.s, w = 30 * s, f = (G.tick >> 2) % 16; R.g.globalAlpha = 0.85;
  spr('b:fire_' + f, SX(x) - w / 2, SY(y - CFG.halfH) - w, w, w); spr('b:fire_' + (f + 7) % 16, SX(x) - w * 0.42, SY(y - CFG.halfH) - w * 1.6, w * 0.84, w * 0.84, { flip: true }); R.g.globalAlpha = 1;
}

// ---------- chests, barrels and everything else you can walk up to and use ----------
// {c, tex, w, h, on(q), open, label}: a marker shows while closed; press Attack next to it
function addLoot(c, tex, o) { const q = Object.assign({ c, x: XC(c), y: groundTop(c), tex, w: 1, h: 1, open: false, label: '' }, o || {}); if (o && o.r != null) q.y = rowY(o.r) - T32 / 2; G.loot.push(q); return q; }
const lootNear = h => { let b = null, bd = 1e9; for (const q of G.loot) { if (q.open || q.off) continue; const d = Math.abs(q.x - h.x); if (d < bd && d < useReach(q, h) * T32 && Math.abs(q.y + 24 - h.y) < (q.ry || 2.6) * T32) { bd = d; b = q; } } return b; };
function lootTick() {
  const h = G.hero; if (!G.loot.length || !h || !h.alive) return;
  for (const q of G.loot) q.t = (q.t || 0) + 1;
  G.lootNear = G.cine ? null : lootNear(h); const pr = h.key.use && !h.prev.use; if (!pr || !G.lootNear) return;
  const q = G.lootNear; q.open = true; q.openT = 0; h.swing = 14; h.bufUse = 0;
  SFX.play(q.snd || (q.tex === 'x:ender_chest' ? 'enderchest' : /shulker/.test(q.tex) ? 'boxopen' : 'chest'), { x: q.x, vol: 0.9 }); if (q.on) q.on(q);
}
function drawLoot() {
  const g = R.g, s = R.s;
  for (const q of G.loot) {
    if (q.gone) continue; const w = q.w * T32 * s, h = q.h * T32 * s, x = SX(q.x) - w / 2, y = SY(q.y) - h; if (x > R.W || x + w < 0) continue;
    if (q.tex) { g.globalAlpha = q.open && !q.keep ? 0.5 : 1; spr(q.tex, x, y, w, h); g.globalAlpha = 1; }
  }
}
// the arrows and the prompt, drawn over the characters
function drawLootMarks() {
  const g = R.g, s = R.s; if (G.cine) return;
  // nothing to use in view: an arrow at the edge of the screen, with the distance in blocks
  const L = G.loot.filter(q => !q.gone && !q.open && !q.off), m = 26 * s;
  if (L.length && G.hero && !L.some(q => SX(q.x) > 0 && SX(q.x) < R.W && SY(q.y) > 0 && SY(q.y) < R.H)) {
    const H = G.hero, q = L.reduce((a, b) => Math.hypot(b.x - H.x, b.y - H.y) < Math.hypot(a.x - H.x, a.y - H.y) ? b : a), hx = SX(H.x), hy = SY(H.y), dx = SX(q.x) - hx, dy = SY(q.y) - hy;
    const k = Math.min(dx > 0 ? (R.W - m * 2 - hx) / dx : dx < 0 ? (m * 2 - hx) / dx : 9, dy > 0 ? (R.H * 0.78 - hy) / dy : dy < 0 ? (R.H * 0.38 - hy) / dy : 9, 1), x = hx + dx * k, y = hy + dy * k, a = Math.atan2(dy, dx);
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#ffe27a'; g.strokeStyle = 'rgba(14,9,22,.85)'; g.lineWidth = 2 * s; g.beginPath(); g.moveTo(13 * s, 0); g.lineTo(-3 * s, -8 * s); g.lineTo(-3 * s, 8 * s); g.closePath(); g.stroke(); g.fill(); g.restore();
    g.font = hudFont(10 * s); g.textAlign = 'center'; hudText(Math.round(Math.hypot(q.x - H.x, q.y - H.y) / T32) + ' blocks', x - Math.cos(a) * 26 * s, y - Math.sin(a) * 18 * s + 4 * s, '#ffe27a');
  }
  // the nearest thing shows its prompt some way ahead, a little paler, before you can use it
  let soon = null; if (!G.lootNear && G.hero) { let bd = 7 * T32; for (const q of G.loot) { if (q.gone || q.open || q.off) continue; const d = Math.hypot(q.x - G.hero.x, q.y + 24 - G.hero.y); if (d < bd) { bd = d; soon = q; } } }
  for (const q of G.loot) {
    if (q.gone || q.open || q.off) continue; const h = q.h * T32 * s, y = SY(q.y) - h; if (Math.abs(SX(q.x) - R.W / 2) > R.W * 0.6) continue;
    const near = G.lootNear === q, by = y - (near ? 44 : 8) * s - 2 * s * Math.sin(G.tick / 14 + q.c);
    if (!near) { g.fillStyle = '#ffe27a'; g.beginPath(); g.moveTo(SX(q.x) - 5 * s, by - 6 * s); g.lineTo(SX(q.x) + 5 * s, by - 6 * s); g.lineTo(SX(q.x), by); g.fill(); }
    if (near || q === soon) { const t = useMark() + (q.label ? ' ' + q.label : ''); g.font = hudFont(10 * s); const tw = richWidth(t) + 14 * s, yb = near ? by : by - 14 * s; g.globalAlpha = near ? 1 : 0.62; g.fillStyle = 'rgba(14,9,22,.9)'; g.fillRect(SX(q.x) - tw / 2, yb - 16 * s, tw, 19 * s); g.strokeStyle = near ? '#ffe27a' : '#d9a6ff'; g.lineWidth = Math.max(1, near ? 1.6 * s : s); g.strokeRect(SX(q.x) - tw / 2, yb - 16 * s, tw, 19 * s); richText(t, SX(q.x), yb - 3 * s, '#fff'); g.globalAlpha = 1; }
  }
}

// ---------- Withers ----------
// they hover, turn on whoever is closest and spit skulls. Nobody kills them here.
function addWither(c, o) { const w = Object.assign({ x: XC(c), y: groundTop(c) + 7 * T32, vx: 0, vy: 0, t: randInt(0, 60), cool: 80 + randInt(0, 60), see: 15, at: 'all', hi: 6.5, face: -1 }, o || {}); G.withers.push(w); return w; }
function witherTick() {
  for (const w of G.withers) {
    w.t++; if (w.rise > 0) { w.rise--; if (w.rise === 0) { SFX.play('witherspawn', { x: w.x, vol: 0.9 }); shake(8); fxExplosion(w.x, w.y, 4); } continue; }
    let e = null, bd = 1e9;
    for (const q of G.players) { if (!q.alive || q.gone || q.npc || (w.at === 'foes' && q.team !== 1) || (w.at === 'hero' && !q.human)) continue; const d = Math.hypot(q.x - w.x, q.y - w.y) / T32, see = q.invis && !q.revealT ? w.seeInv || 4.5 : w.see; if (d < see && d < bd) { bd = d; e = q; } }
    w.tgt = e; const hx = w.home != null ? XC(w.home) + Math.sin(w.t / 90) * 60 : w.x, tx = e ? e.x + Math.sign(w.x - e.x || 1) * 5 * T32 : hx, ty = (e ? Math.max(groundTop(C(w.x)), e.y - CFG.halfH) : groundTop(C(w.x))) + w.hi * T32 + Math.sin(w.t / 26) * 10;
    w.vx += (clamp((tx - w.x) * 0.02, -2.2, 2.2) - w.vx) * 0.05; w.vy += (clamp((ty - w.y) * 0.03, -2.4, 2.4) - w.vy) * 0.06; w.x += w.vx; w.y += w.vy; if (e) w.face = Math.sign(e.x - w.x) || w.face;
    if (w.t % 420 === 60) SFX.play('witheridle', { x: w.x, vol: 0.4 });
    if (e && !G.cine && --w.cool <= 0) { w.cool = (w.rate || 105) + randInt(0, 50); w.fire = 14; fireSkull(e.x + (e.vx + e.kvx) * 14, { sx: w.x + w.face * 20, sy: w.y + 20, ty: e.y - CFG.halfH + 4, speed: 8.5, power: w.power || 1.7, blue: false }); SFX.play('withershoot', { x: w.x, vol: 0.7 }); }
    if (w.fire > 0) w.fire--;
    if (w.t % 5 === 0 && level('pHit') !== 'off') addPart({ x: w.x + (rnd() - 0.5) * 70, y: w.y - 30, vy: 0.4, tex: 'p:big_smoke_' + randInt(0, 5), size: 7, life: 30, fade: true });
  }
}
function drawWithers() {
  const s = R.s; for (const w of G.withers) { const k = w.rise > 0 ? 0.55 + 0.45 * (1 - w.rise / 130) : 1, W_ = 100 * s * k, H = 115 * s * k, inv = w.rise > 0 && (w.rise >> 3) % 2; spr(inv ? 'x:wither_inv' : 'x:wither', SX(w.x) - W_ / 2, SY(w.y) - H / 2, W_, H, { flip: w.face > 0, rot: w.vx * 0.05 }); }
}

// ---------- the pirates ----------
// the players who fought for Jaden in the video, with their own skins
const CREW = [
  ['lezy', 'lezy_ep30', 'iron'], ['R4trick', 'R4trick_ep30', 'diamond'], ['Pro4D', 'Pro4D_ep30', 'diamond'], ['Nezoshoki', 'Nezoshoki_ep30', 'diamond'], ['FerreMC', 'FerreMC_ep30', 'diamond'], ['F1nlo', 'F1nlo_ep30', 'iron'],
  ['TheSorta', 'TheSorta_ep30', 'diamond'], ['Hexatope', 'Hexatope_ep30', 'diamond'], ['Mixiku', 'Mixiku_ep30', 'diamond'], ['CoinMonke', 'CoinMonke_ep30', 'iron'],
];
let crewN = 0;
function pirate(c, o) {
  o = o || {}; const m = o.who != null ? CREW.find(q => q[0] === o.who) : CREW[crewN++ % CREW.length], mat = o.mat || m[2];
  const p = spawn('Pirate', c, Object.assign({ name: m[0], skin: dress(m[1], mat), tier: mat === 'iron' ? 'lt4' : 'lt3', armor: mat === 'iron' ? 0.7 : 0.93, gaps: mat === 'iron' ? 1 : 2, dmgDealt: 0.8, noPearl: mat === 'iron' }, o));
  p.noPearl = o.noPearl != null ? o.noPearl : mat === 'iron'; p.mat = mat; giveShield(p); if (o.noShield) p.shield = null; p.xpDrop = 0.35; return p;
}
// a zombie: bare hands, slow, little health. The spawner keeps making them
function zombie(c, o) { const p = spawn('Zombie', c, Object.assign({ tier: 'lt5', maxH: 4, armorMat: 'none', dmgDealt: 0.45, spd: 1, tag: false }, o || {})); p.noItem = true; p.noPearl = true; p.spdZ = 0.55; p.xpDrop = 0.42; p.dropApples = false; return p; }
function ep30Tick() { if (G.loot.length) lootTick(); if (G.withers.length) witherTick(); }
