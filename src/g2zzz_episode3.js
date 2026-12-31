// ===== EPISODE 3 MECHANICS (May 2024, Minecraft 1.20): there is no mace, no spear and no wind charge yet =====
// Wemmbu's hotbar in the episode's screenshots: Nightrider (netherite sword), a netherite axe, bow, golden and enchanted apples, pearls, water, 64 obsidian,
// end crystals, chorus fruit, milk. So here: 1 is the axe (it disables shields), the wind-charge key towers up on obsidian, the spear key blocks a passage off,
// and the orbital key uses whatever the scene is about (fishing rod, chorus fruit, milk, TNT minecart, potion).
MATS.godset = { pts: [3, 8, 6, 3], k: 1.12, wear: 0.5, name: 'glitched' };        // Ctrl, Alt, Delete, Escape: all four Protection enchantments at once
MATS.godmix = { pts: [3, 8, 6, 3], k: 1.05, wear: 0.6, name: 'glitched' };
const AXE = { raw: 9.5, reach: 88 };
function ep3Clear() { W.glow = null; W.front3 = null; W.back3 = null; W.far3 = null; G.lagT = 0; G.wardens = []; G.placed = []; G.flasks = []; G.carts = null; G.crystals = []; G.dragon = null; G.walls = []; G.beams3 = []; G.rain3 = null; ep6Clear(); ep8Clear(); }
function ep3Reset() { ep3Clear(); G.old = false; G.spear = false; G.ep6 = false; G.ep8 = false; G.tick6 = null; G.bolts6 = []; G.gusts6 = []; G.special = null; G.guardFat = false; }
ep3Reset();
const slotTex = (n, p) => n === 'sword' && p && p.hoe ? p.hoe : n === 'mace' && p && p.axe ? 'i:' + (p.tool || 'netherite') + '_axe' : n === 'sword' && p && p.tool ? 'i:' + p.tool + '_sword' : SLOT_TEX[n];
// ---------- the axe ----------
function axeSwing(p) {
  if (p.disarm17) { p.swing = 18; return; }
  if (p.glide) stopGlide(p); const ch = maceCharge(p); if (ch < 0.35) return;
  p.cd.mace = CFG.mace.cd; p.swing = 18; p.swingSmash = false; let any = false;
  for (const t of enemiesOf(p)) {
    const dx = t.x - p.x, dy = t.y - p.y, far = AXE.reach - fmFrom(p, t); if (dx * facingS(p) < -8 || dx * dx + dy * dy > far * far) continue;
    const crit = !p.grounded && p.vy < 0, h = Math.round(armorHearts(AXE.raw * ch * (crit ? 1.35 : 1), t) * 10) / 10;
    if (!hurt(t, h, p, { dir: Math.sign(dx) || facingS(p), crit, wear: 1.4, stun: ch > 0.7, kb: 0.62, sound: 'atk_strong' })) continue;
    any = true; fxHit(t, crit); shake(2.6);
  }
  if (!any) SFX.play('sweep', { x: p.x, vol: 0.3 });
}
// ---------- obsidian: tower up, block off ----------
function placeObs(c, r, by, life) {
  if (!inGrid(c, r) || W.grid[idx(c, r)]) return false; setB(c, r, 'obsidian'); G.placed.push({ c, r, hp: 100, life: life || 60 * 24, by, shake: 0 });
  SFX.play('stoneplace', { x: colX(c), vol: 0.8 }); addPart({ x: colX(c), y: rowY(r), vy: 1, tex: 'b:obsidian', sub: true, size: 4, life: 18, g: 0.2 }); return true;
}
function breakObs(b, quiet) { if (b.gone) return; b.gone = true; if (W.grid[idx(b.c, b.r)] === BID.obsidian) setB(b.c, b.r, 0); if (quiet) return; SFX.play('dig', { x: colX(b.c), vol: 0.9 }); for (let i = 0; i < 7; i++) addPart({ x: colX(b.c) + (rnd() - 0.5) * 28, y: rowY(b.r) + (rnd() - 0.5) * 28, vx: (rnd() - 0.5) * 3, vy: 1 + rnd() * 2.5, tex: 'b:obsidian', sub: true, size: 4, life: 24, g: 0.25 }); }
function towerUp(p) {
  if (p.cd.wind > 0 || !p.grounded || p.tower) return; const c0 = cellC(p.x - CFG.halfW + 1), c1 = cellC(p.x + CFG.halfW - 1), r = footRow(p);
  let n = 0; while (n < 2 && !solidAt(c0, r + 3 + n) && !solidAt(c1, r + 3 + n)) n++;
  if (!n) { if (p.human) toastFor(p, 'No room above you', 900); p.cd.wind = 20; return; }
  if (p.human && p.blocks <= 0) { toast(p.disarm17 != null || p.noPearls ? 'You have no blocks here' : 'Out of obsidian', 1200); p.cd.wind = 20; return; }
  p.tower = { r, n, k: 0, t: 0 }; p.vy = n === 2 ? 9.7 : 7.1; p.grounded = false; p.fallH = p.y; p.cd.wind = 24; p.swAir = 0;
}
function towerTick(p) {
  const w = p.tower; w.t++; const row = w.r + w.k, feet = p.y - CFG.halfH;
  if (w.k < w.n && feet >= rowY(row) + T32 / 2 - 1) { const c = cellC(p.x); if (solidAt(c, row) || placeObs(c, row, p)) { if (p.human) p.blocks--; } w.k++; }
  if ((p.grounded && w.t > 5) || w.t > 50) p.tower = null;
}
// a wall between you and whoever is after you, from the floor to the ceiling (three high in the open)
function blockOff(p) {
  if (p.cd.lunge > 0) return; if (p.human && p.blocks < 2) { toast(p.disarm17 != null || p.noPearls ? 'You have no blocks here' : 'Out of obsidian', 1200); p.cd.lunge = 20; return; }
  let e = null, bd = 16 * T32; for (const q of enemiesOf(p)) { if (!q.alive || q.npc) continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; e = q; } }
  const s = e ? Math.sign(e.x - p.x) || facingS(p) : -facingS(p), c0 = cellC(p.x), r0 = footRow(p);
  for (const d of [1, 2, 3]) {
    const c = c0 + s * d; if (!inGrid(c, r0) || G.players.some(q => q.alive && !q.gone && Math.abs(q.x - colX(c)) < 16 + CFG.halfW && Math.abs(q.y - p.y) < 2.2 * T32)) continue;
    let r = r0; if (solidAt(c, r)) { if (solidAt(c, r + 1)) continue; r++; } while (r > r0 - 3 && !solidAt(c, r - 1)) r--;
    let n = 0; while (n < 6 && !solidAt(c, r + n)) n++; if (!n) continue; if (n > 5) n = 3;
    for (let i = 0; i < n; i++) if (placeObs(c, r + i, p) && p.human) p.blocks = Math.max(0, p.blocks - 1);
    p.cd.lunge = 70; p.swing = 14; if (p.human) G.flags.blockOffs = (G.flags.blockOffs || 0) + 1; return;
  }
  p.cd.lunge = 12;
}
function placedTick() {
  const h = G.hero, pr = h && h.key.use && !h.prev.use;
  for (const b of G.placed) {
    if (b.gone) continue; if (b.shake > 0) b.shake--; if (--b.life <= 0) { breakObs(b); continue; }
    const x = colX(b.c), y = rowY(b.r);
    if (pr && !h.npc && Math.abs(x - h.x) < 1.6 * T32 && Math.abs(y - h.y) < 1.7 * T32 && (x - h.x) * facingS(h) > 0) { b.hp -= h.fatT > 0 ? 9 : 34; b.shake = 6; SFX.play('stoneplace', { x, vol: 0.5, rate: 0.8 }); }
    for (const q of G.players) {                                              // guards mine through: about two seconds a wall, four times that with mining fatigue
      if (q.team !== 1 || !q.alive || q.gone || q.npc || q.puppet || Math.abs(x - q.x) > 1.5 * T32 || Math.abs(y - q.y) > 1.6 * T32) continue;
      if (h && (h.x - q.x) * (x - q.x) < 0) continue; b.hp -= G.guardFat ? 0.22 : 0.85; if (G.tick % 12 === 0) { b.shake = 4; q.swing = 14; if (b.r === footRow(q) + 1) SFX.play('dig', { x, vol: 0.45 }); }
    }
    if (b.hp <= 0) breakObs(b);
  }
  if (G.tick % 60 === 0) G.placed = G.placed.filter(b => !b.gone);
}
// ---------- walls you have to dig through ----------
function digWall(c, r0, r1, tex, o) { for (let r = r0; r <= r1; r++) for (let k = 0; k < ((o && o.w) || 1); k++) setB(c + k, r, tex); const w = Object.assign({ c, r0, r1, w: 1, hp: 100, max: 100, tex, shake: 0, x: XC(c + (((o && o.w) || 1) - 1) / 2), y: rowY(r0) - T32 / 2 }, o || {}); G.walls.push(w); return w; }
function wallTick() {
  const h = G.hero, pr = h && h.key.use && !h.prev.use && !G.cine;
  for (const w of G.walls) {
    if (w.shake > 0) w.shake--; if (w.gone || w.off || !pr) continue; const dx = w.x - h.x;
    if (Math.abs(dx) > (2 + w.w / 2) * T32 || h.y < w.y - T32 || h.y > w.y + (w.r1 - w.r0 + 2) * T32) continue;
    h.dir = dx > 0 ? 90 : -90; const fat = h.fatT > 0; w.hp -= (fat ? 5 : 25) * (w.soft || 1); w.shake = 7; SFX.play('dig', { x: w.x, vol: fat ? 0.4 : 0.8, rate: fat ? 0.7 : 1 });
    for (let i = 0; i < 4; i++) addPart({ x: w.x - Math.sign(dx) * 16, y: w.y + rnd() * (w.r1 - w.r0 + 1) * T32, vx: -Math.sign(dx) * rnd() * 3, vy: 1 + rnd() * 2, tex: 'b:' + w.tex, sub: true, size: 4, life: 22, g: 0.25 });
    if (fat && !G.flags.fatSaid) { G.flags.fatSaid = 1; toast(G.special && /milk/.test(G.special.tex) ? 'Mining fatigue! Drink the milk: ' + KS() : 'Mining fatigue: digging takes five times as long', 4200); }
    if (w.hp <= 0) { w.gone = true; for (let r = w.r0; r <= w.r1; r++) for (let k = 0; k < w.w; k++) { setB(w.c + k, r, 0); for (let i = 0; i < 4; i++) addPart({ x: colX(w.c + k) + (rnd() - 0.5) * 28, y: rowY(r), vx: (rnd() - 0.5) * 4, vy: 1 + rnd() * 3, tex: 'b:' + w.tex, sub: true, size: 4, life: 26, g: 0.25 }); } SFX.play('dig', { x: w.x, vol: 1 }); shake(3); if (w.on) w.on(w); }
  }
}
// ---------- the item of the scene ----------
const KS = () => G.touch ? (G.special ? G.special.lab : 'TNT') : keyMark(keyName(G.keys.orbital));
function special(tex, lab, n, cd, use) { G.special = { tex, lab, n, cd, t: 0, use }; paintTouchIcons(); return G.special; }
function useSpecial(p) { const q = G.special; if (q.t > 0 || G.cine) return; if (q.n === 0) { if (G.tick - (q.at || 0) > 240) toast('Nothing left', 900); return; } if (q.use(p, q) === false) return; q.at = G.tick; q.t = q.cd; if (q.n > 0 && q.n < INF) q.n--; }
// a chorus fruit: somewhere to stand within eight blocks. allow(c, r): where the scene lets it go
function chorus(p, allow) {
  const c0 = C(p.x), r0 = footRow(p), L = []; for (let dc = -8; dc <= 8; dc++) for (let dr = -8; dr <= 8; dr++) { const c = c0 + dc, r = r0 + dr; if (Math.abs(dc) < 3 || !inGrid(c, r) || solidAt(c, r) || solidAt(c, r + 1) || solidAt(c, r + 2) || !solidAt(c, r - 1) || (allow && !allow(c, r))) continue; L.push([c, r]); }
  if (!L.length) return false; const [c, r] = pick(L), sm = (x, y) => { for (let i = 0; i < 14; i++) addPart({ x: x + (rnd() - 0.5) * 30, y: y + (rnd() - 0.5) * 60, vx: (rnd() - 0.5) * 1.5, vy: rnd(), tex: 'p:generic_' + randInt(0, 7), tint: [200, 90, 255], size: 4, life: 26, fade: true }); };
  sm(p.x, p.y); SFX.play('chorus', { x: p.x, vol: 0.9 }); teleport(p, XC(c), rowY(r) - T32 / 2); sm(p.x, p.y); p.invuln = Math.max(p.invuln, 20); return true;
}
const specChorus = (n, allow) => special('i:chorus_fruit', 'CHORUS', n, 50, p => { SFX.play('eat', { x: p.x, vol: 0.6 }); return chorus(p, allow); });
const specMilk = n => special('i:milk_bucket', 'MILK', n, 30, p => { SFX.play('drink', { x: p.x, vol: 0.8 }); p.fatT = p.poisonT = p.slowT = p.darkT = 0; fxSparkle(p.x, p.y, [255, 255, 255], 14); });
const specInvis = n => special('i:invis_potion', 'POTION', n, 60, p => { SFX.play('drink', { x: p.x, vol: 0.8 }); p.invis = true; p.invT = 60 * 90; fxSparkle(p.x, p.y, [160, 160, 190], 18); });
const specGod = n => special('i:god_apple', 'GOD APPLE', n, 60, p => { SFX.play('eat', { x: p.x, vol: 0.8 }); SFX.play('burp', { x: p.x, vol: 0.5 }); p.fireT = 60 * 45; p.abs = Math.max(p.abs, 6); p.regenN = 12; p.regenT = 10; p.health = Math.min(p.maxH, p.health + 4); fxSparkle(p.x, p.y + 10, [255, 120, 230], 24); });
// a TNT minecart: rolls ahead and goes off next to the first enemy
const specCart = n => special('i:tnt_minecart', 'CART', n, 110, p => { G.flasks.push({ k: 'cart', x: p.x + facingS(p) * 20, y: p.y - 10, vx: facingS(p) * 6.5, vy: 3, t: 0, fuse: 70, by: p }); p.swing = 14; SFX.play('minecart', { x: p.x, vol: 0.6 }); });
// ---------- potions in the air, carts, and what they do ----------
const FLASK = { poison: ['i:poison_potion', [135, 163, 99]], slow: ['i:slow_potion', [139, 175, 224]], harm: ['i:harm_potion', [169, 101, 106]] };
function throwFlask(p, kind, tx, ty) { const dx = tx - p.x, t = clamp(Math.abs(dx) / 6, 22, 60); G.flasks.push({ k: kind, x: p.x, y: p.y + 10, vx: dx / t, vy: (ty - p.y) / t + 0.18 * t, t: 0, by: p }); SFX.play('witchthrow', { x: p.x, vol: 0.7 }); }
function flaskTick() {
  const h = G.hero;
  for (const f of G.flasks) {
    f.t++; const cart = f.k === 'cart'; f.vy -= cart ? 0.6 : 0.36; let nx = f.x + f.vx, ny = f.y + f.vy; const hitX = solidAt(cellC(nx), cellR(f.y)), hitY = solidAt(cellC(f.x), cellR(ny - 8));
    if (cart) {
      if (hitX) { nx = f.x; f.vx *= -0.3; } if (hitY) { ny = f.y; f.vy = 0; f.vx *= 0.985; } f.x = nx; f.y = ny; f.fuse--; if (f.fuse === 24) SFX.play('fuse', { x: f.x, vol: 0.7 });
      if (f.fuse > 14 && G.players.some(q => hostile(f.by, q) && q.alive && !q.gone && !q.npc && Math.abs(q.x - f.x) < 40 && Math.abs(q.y - f.y) < 60)) f.fuse = 14;
      if (f.fuse <= 0) { f.dead = true; explode(f.x, f.y + 6, { power: 3.1, breaks: false, src: f.by, mult: 0.8, spare: q => q === f.by && Math.hypot(q.x - f.x, q.y - f.y) > 60 }); }
      continue;
    }
    f.x = nx; f.y = ny; const near = h && h.alive && Math.hypot(h.x - f.x, h.y - f.y) < 26;
    if (hitX || hitY || near || f.t > 200) {
      f.dead = true; SFX.play('glassbreak', { x: f.x, vol: 0.7 }); const col = FLASK[f.k][1]; for (let i = 0; i < 22; i++) { const a = rnd() * 6.3; addPart({ x: f.x + Math.cos(a) * rnd() * 50, y: f.y + Math.sin(a) * rnd() * 30, vx: Math.cos(a) * 1.4, vy: 0.4 + rnd(), tex: 'p:effect_' + randInt(0, 7), tint: col, size: 4, life: 34, fade: true }); }
      if (h && h.alive && !G.cine && Math.hypot(h.x - f.x, h.y - f.y) < 2.4 * T32) { if (f.k === 'poison') h.poisonT = 240; else if (f.k === 'slow') h.slowT = 260; else hurt(h, 1.1, f.by, { pierce: true, sound: 'none' }); }
    }
  }
  G.flasks = G.flasks.filter(f => !f.dead);
}
function heroEffects(p) {
  for (const k of ['fatT', 'fireT', 'poisonT', 'slowT', 'darkT', 'strT']) if (p[k] > 0) p[k]--;
  p.fireRes = p.fireT > 0; if (p.fireRes) p.burnT = 0; if (p.poisonT > 0 && p.poisonT % 40 === 0 && p.health > 1) { p.health -= 0.4; p.hurtT = 0; }
  p.spdZ = p.jam ? 0.16 : p.slowT > 0 ? 0.6 : p.soul ? 0.55 : 1; if (p.invT > 0 && --p.invT === 0) p.invis = false;
}
// ---------- wardens: a charge you can hear, then a sonic boom that ignores armor. Get out of its line ----------
function addWarden(c, o) { const w = Object.assign({ x: XC(c), y: o && o.r != null ? rowY(o.r) - T32 / 2 : groundTop(c), t: randInt(0, 200), cool: 90 + randInt(0, 90), rate: 210, see: 15, power: 1.9, charge: 0, face: -1 }, o || {}); G.wardens.push(w); return w; }
function wardenTick() {
  const h = G.hero;
  for (const w of G.wardens) {
    w.t++; if (w.t % 70 === 0 && h && Math.abs(h.x - w.x) < 16 * T32) SFX.play('heartbeat', { x: w.x, vol: 0.35 }); if (w.t % 520 === 200) SFX.play('wardenidle', { x: w.x, vol: 0.5 });
    if (w.goal != null) { const d = w.goal - w.x; if (Math.abs(d) > 6) { w.x += Math.sign(d) * (w.speed || 1.4); w.face = Math.sign(d); } }
    if (!h || !h.alive || G.cine || w.off) { w.charge = 0; continue; }
    const my = w.y + 62, dx = h.x - w.x, d = Math.hypot(dx, h.y - my), sees = d < w.see * T32 * (h.invis && !h.revealT ? 0.55 : 1) && !shielded(w.x, my, h.x, h.y);
    if (w.charge > 0) {
      w.charge--; w.face = Math.sign(dx) || w.face; if (w.charge > 13) w.aim = { x: h.x, y: h.y };
      if (w.charge === 0) {
        const a = Math.atan2(w.aim.y - my, w.aim.x - w.x), L = Math.max(d + 60, Math.hypot(w.aim.x - w.x, w.aim.y - my) + 4 * T32), ex = w.x + Math.cos(a) * L, ey = my + Math.sin(a) * L; G.beams3.push({ x0: w.x, y0: my, x1: ex, y1: ey, t: 0 }); SFX.play('sonicboom', { x: w.x, vol: 0.95 }); shake(6);
        const t = clamp(((h.x - w.x) * (ex - w.x) + (h.y - my) * (ey - my)) / (L * L), 0, 1), px = w.x + (ex - w.x) * t, py = my + (ey - my) * t;
        if (Math.hypot(px - h.x, (py - h.y) * 0.7) < 25 && !shielded(w.x, my, h.x, h.y)) hurt(h, w.power, null, { pierce: true, dir: Math.sign(dx) || 1, kb: 0.7, sound: 'none', cause: 'warden' });
        w.cool = w.rate + randInt(0, 70);
      }
    } else if (--w.cool <= 0 && sees) { w.charge = 58; w.aim = { x: h.x, y: h.y }; SFX.play('soniccharge', { x: w.x, vol: 0.85 }); }
  }
  for (const b of G.beams3) b.t++; G.beams3 = G.beams3.filter(b => b.t < 22);
}
function drawWardens() {
  const g = R.g, s = R.s;
  for (const w of G.wardens) {
    const W2 = 36 * 1.95 * s, H2 = 49 * 1.95 * s, ch = w.charge > 0 ? 1 - w.charge / 58 : 0, j = ch > 0.3 ? (G.tick % 2 ? 1 : -1) * s * ch * 2 : 0, x = SX(w.x) - W2 / 2 + j, y = SY(w.y) - H2 + Math.sin(w.t / 24) * 1.2 * s;
    spr('x:warden', x, y, W2, H2, { flip: w.face > 0 }); g.globalAlpha = clamp(0.35 + 0.35 * Math.sin(w.t / (ch ? 3 : 16)) + ch, 0, 1); spr('x:warden_glow', x, y, W2, H2, { flip: w.face > 0 }); g.globalAlpha = 1;
    if (w.charge > 0 && w.aim) { const mx = SX(w.x), my = SY(w.y + 62); g.strokeStyle = `rgba(70,240,255,${0.15 + 0.5 * ch})`; g.lineWidth = (1 + ch * 3) * s; g.setLineDash([8 * s, 7 * s]); g.beginPath(); g.moveTo(mx, my); g.lineTo(SX(w.aim.x), SY(w.aim.y)); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(SX(w.aim.x), SY(w.aim.y), (26 - 12 * ch) * s, 0, 6.3); g.stroke(); }
  }
}
function drawBooms() {
  for (const b of G.beams3) { const L = Math.hypot(b.x1 - b.x0, b.y1 - b.y0), n = Math.ceil(L / 34); for (let i = 0; i <= n; i++) { const k = b.t - i * 0.5, f = Math.floor(k); if (f < 0 || f > 15) continue; const t = i / n, w = 46 * R.s; spr('p:sonic_boom_' + f, SX(b.x0 + (b.x1 - b.x0) * t) - w / 2, SY(b.y0 + (b.y1 - b.y0) * t) - w / 2, w, w); } }
}
// ---------- mobs that are not players: vexes, witches, elder guardians ----------
function mob3(key, c, r, o) { const p = spawn(key, c, Object.assign({ tier: 'lt5', kit: 'none', armorMat: 'none', always: true, y: rowY(r) - T32 / 2 }, o || {})); p.noTag = true; p.noPearl = true; p.popFirst = false; p.brain23 = p.brain23 || (() => { p.key = {}; }); return p; }
function vex(x, y, o) {
  const p = mob3('Vex', C(x), Math.max(1, cellR(y)), Object.assign({ maxH: 2.6 }, o || {})); p.x = x; p.y = y; p.px = x; p.py = y; p.ph = rnd() * 6.3; p.ft = randInt(40, 170); p.sprite = { tex: 'x:vex', w: 40, h: 27 }; p.dvx = p.dvy = 0;
  p.puppet = v => {
    const h = G.hero; v.grounded = false; v.kvx = Math.abs(v.kvx) > 0.2 ? v.kvx * 0.85 : 0; if (!h || !h.alive || G.cine) return; v.ft--;
    if (v.ft === 0) { v.dash = 34; const a = Math.atan2(h.y + 6 - v.y, h.x - v.x); v.dvx = Math.cos(a) * 7.6; v.dvy = Math.sin(a) * 7.6; v.sprite.tex = 'x:vex_charge'; SFX.play('vexcharge', { x: v.x, vol: 0.6 }); }
    if (v.dash > 0) { v.dash--; if (Math.hypot(h.x - v.x, h.y - v.y) < 34 && !v.bit) { v.bit = true; if (hurt(h, 0.75, v, { dir: Math.sign(v.dvx) || 1, kb: 0.5, sound: 'hit' })) fxHit(h, false); } if (v.dash === 0) { v.ft = 80 + randInt(0, 110); v.bit = false; v.sprite.tex = 'x:vex'; } }
    else { v.ph += 0.03; const R0 = 90 + 26 * Math.sin(v.ph * 1.7), tx = h.x + Math.cos(v.ph) * R0 * 1.4, ty = h.y + 44 + Math.abs(Math.sin(v.ph)) * R0 * 0.7; v.dvx += (clamp((tx - v.x) * 0.05, -4, 4) - v.dvx) * 0.1; v.dvy += (clamp((ty - v.y) * 0.05, -4, 4) - v.dvy) * 0.1; }
    v.x += v.dvx + v.kvx; v.y += v.dvy; v.dir = h.x > v.x ? 90 : -90; if (G.tick % 90 === v.id % 90) SFX.play('vexidle', { x: v.x, vol: 0.25 });
  };
  return p;
}
function witch(c, r, o) {
  const p = mob3('Witch', c, r, Object.assign({ maxH: 5 }, o || {})); p.sprite = { tex: 'x:witch', w: 32, h: 82, feet: true }; p.wt = randInt(30, 110);
  p.brain23 = () => { p.key = {}; const h = G.hero; if (!h || !h.alive || G.cine) return; p.faceTo = Math.sign(h.x - p.x) || 1; const d = Math.hypot(h.x - p.x, h.y - p.y); if (d < 13 * T32 && --p.wt <= 0) { p.wt = 95 + randInt(0, 60); p.swing = 14; throwFlask(p, pick(['poison', 'slow', 'harm']), h.x + h.vx * 14, h.y); } if (G.tick % 260 === p.id % 260) SFX.play('witchidle', { x: p.x, vol: 0.4 }); };
  return p;
}
// an elder guardian: gives everyone near it mining fatigue, and its beam burns after a second and a half
function elder(c, r, o) {
  const p = mob3('Elder', c, r, Object.assign({ maxH: 9 }, o || {})); p.sprite = { tex: 'x:elder', w: 74, h: 74 }; p.x0 = p.x; p.y0 = p.y + 20; p.beam = 0; p.bt = 120; p.popFirst = false;
  p.puppet = v => { const h = G.hero; v.kvx *= 0.85; v.x = v.x0 + Math.sin(G.tick / 70 + v.id) * 26 + v.kvx; v.y = v.y0 + Math.sin(G.tick / 45 + v.id * 2) * 14; v.grounded = false; if (!h || !h.alive || G.cine) { v.beam = 0; return; } v.dir = h.x > v.x ? 90 : -90;
    const see = Math.hypot(h.x - v.x, h.y - v.y) < 9 * T32 && !shielded(v.x, v.y, h.x, h.y); if (v.beam > 0) { if (!see) { v.beam = 0; v.bt = 70; } else if (++v.beam > 95) { v.beam = 0; v.bt = 150; hurt(h, 1.4, v, { pierce: true, sound: 'hit', cause: 'guardian' }); } } else if (--v.bt <= 0 && see) { v.beam = 1; SFX.play('guardianbeam', { x: v.x, vol: 0.5 }); } };
  return p;
}
function drawMob(p, x, y) {
  const q = p.sprite, s = R.s, g = R.g, w = q.w * s, h = q.h * s, yy = q.feet ? SY(y - CFG.halfH) - h : SY(y) - h / 2 + Math.sin(SM.ft / 9 + p.id) * 2 * s; if (hiGfx()) smBlur(smTrail(p, 7, 13, 3), .55, 3, () => spr(q.tex, SX(x) - w / 2, yy, w, h, { flip: p.dir > 0 }));
  if (p.beam > 0 && G.hero) { const f = p.beam / 95, hx = SX(G.hero.x), hy = SY(G.hero.y), cx = SX(x), cy = yy + h / 2; g.strokeStyle = f > 0.7 ? 'rgba(255,90,200,.9)' : `rgba(${90 + 150 * f},${220 - 90 * f},${200},.75)`; g.lineWidth = (2 + 4 * f) * s; g.beginPath(); g.moveTo(cx, cy); g.lineTo(hx, hy); g.stroke(); }
  spr(q.tex, SX(x) - w / 2, yy, w, h, { flip: p.dir > 0 }); if (p.hurtT < 9) { g.globalAlpha = 0.45; g.globalCompositeOperation = 'lighter'; spr(q.tex, SX(x) - w / 2, yy, w, h, { flip: p.dir > 0 }); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
  if (p.health < p.maxH) { const bw = 26 * s; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(SX(x) - bw / 2, yy - 6 * s, bw, 3 * s); g.fillStyle = '#ff5f5f'; g.fillRect(SX(x) - bw / 2, yy - 6 * s, bw * clamp(p.health / p.maxH, 0, 1), 3 * s); }
}
// ---------- patrols: guards who have not noticed you walk up and down and look where they walk ----------
function patrol(p, a, b, o) { p.npc = true; p.team = 2; p.lookAt = null; p.pt = Object.assign({ a, b, s: rnd() < 0.5 ? 1 : 0, wait: randInt(20, 80), see: 8, al: 0 }, o || {}); return p; }
function patrolOff(p) { p.pt = null; p.walkTo = null; p.spdZ = 1; }
// one tick for all of them; returns whoever has just made you out
function stealthTick() {
  const h = G.hero; let hit = null, top = 0, any = false;
  for (const p of G.players) {
    const q = p.pt; if (!q || !p.alive || p.gone) continue;
    if (!q.still) { if (p.walkTo == null) { if (--q.wait <= 0) { q.s ^= 1; p.walkTo = XC(q.s ? q.b : q.a); p.walkFast = false; p.spdZ = q.slow || 0.42; q.wait = 70 + randInt(0, 80); } } } else if (--q.wait <= 0) { q.wait = 90 + randInt(0, 90); p.dir = -p.dir; }
    const dx = h.x - p.x, d = Math.hypot(dx, h.y - p.y) / T32, see = q.see * (h.invis ? 0.42 : 1), ok = h.alive && !G.cine && d < see && (dx * facingS(p) > 0 || d < (h.invis ? 0.5 : 1.6)) && Math.abs(h.y - p.y) < 3 * T32 && !shielded(p.x, p.y + 16, h.x, h.y);
    q.see1 = see; q.al = clamp(q.al + (ok ? (0.012 + 0.05 * (1 - d / see)) * (h.invis ? 0.55 : 1) : -0.012), 0, 1); if (q.al >= 1) hit = p; top = Math.max(top, q.al); if (d < 24) any = true;
  }
  if (any) watching(top); return hit;
}
function drawPatrols() {
  const g = R.g, s = R.s; if (G.cine) return;
  for (const p of G.players) {
    const q = p.pt; if (!q || !p.alive || p.gone) continue; const f = facingS(p), L = (q.see1 || q.see) * T32, x = SX(p.x), y = SY(p.y + 16), gr = g.createLinearGradient(x, 0, x + f * L * s, 0), c = q.al > 0.05 ? '255,90,70' : '255,226,122';
    gr.addColorStop(0, `rgba(${c},${0.26 + 0.3 * q.al})`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.lineTo(x + f * L * s, y - 46 * s); g.lineTo(x + f * L * s, y + 52 * s); g.closePath(); g.fill();
    if (q.al > 0.04) { const w = 26 * s, yy = SY(p.y + 66); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x - w / 2, yy, w, 5 * s); g.fillStyle = q.al > 0.6 ? '#ff5a46' : '#ffd23f'; g.fillRect(x - w / 2, yy, w * q.al, 5 * s); g.font = hudFont(14 * s); g.textAlign = 'center'; hudText(q.al > 0.6 ? '!' : '?', x, yy - 4 * s, q.al > 0.6 ? '#ff5a46' : '#ffd23f'); }
  }
}
// ---------- the chest minecarts ----------
// a room so full of them that you can only push around: no jumping, eating, placing or digging. Break a few in one spot, quietly
function cartRoom(c0, c1, r0, r1) {
  const L = []; for (let c = c0; c <= c1; c += 0.62) for (let r = r0; r <= r1; r += 0.66) L.push({ x0: XC(0) + c * T32 + (rnd() - 0.5) * 8, y0: rowY(0) + r * T32 + (rnd() - 0.5) * 8, dx: 0, dy: 0, hp: 3, a: (rnd() - 0.5) * 0.3, z: rnd() });
  L.sort((a, b) => a.z - b.z); G.carts = { L, noise: 0, broken: 0, hits: 0 }; return G.carts;
}
function cartTick() {
  const q = G.carts, h = G.hero, pr = h && h.jam && h.key.use && !h.prev.use && !G.cine; q.noise = Math.max(0, q.noise - 0.16); if (!h) return; let best = null, bd = 52;
  for (const c of q.L) {
    if (c.dead) continue; const x = c.x0 + c.dx, y = c.y0 + c.dy, ex = x - h.x, ey = (y - h.y) * 0.8, d = Math.hypot(ex, ey) || 1; if (d < 34) { const k = (34 - d) * 0.28; c.dx += ex / d * k; c.dy += ey / d * k * 0.6; }
    c.dx *= 0.9; c.dy *= 0.9; if (rnd() < 0.004) { c.dx += (rnd() - 0.5) * 10; c.dy += (rnd() - 0.5) * 6; } if (c.sh > 0) c.sh--; if (pr && d < bd) { bd = d; best = c; }
  }
  if (h.jam && (Math.abs(h.vx) > 0.2) && G.tick % 34 === 0) { SFX.play('minecart', { x: h.x, vol: 0.18, rate: 1.2 }); q.noise += 1.2; }
  if (pr) { h.swing = 16; q.hits++; if (best) { best.hp--; best.sh = 8; q.noise += 9; SFX.play('stoneplace', { x: h.x, vol: 0.4, rate: 1.5 }); if (best.hp <= 0) { best.dead = true; q.broken++; q.lastX = best.x0; q.noise += 5; SFX.play('dig', { x: h.x, vol: 0.7 }); for (let i = 0; i < 8; i++) addPart({ x: best.x0, y: best.y0, vx: (rnd() - 0.5) * 4, vy: 1 + rnd() * 2, tex: 'b:oak_planks', sub: true, size: 4, life: 24, g: 0.25 }); } } }
}
function drawCarts(front) { const q = G.carts, s = R.s; for (const c of q.L) { if (c.dead || (c.z > 0.62) !== front) continue; const w = 42 * s, x = SX(c.x0 + c.dx), y = SY(c.y0 + c.dy); if (x < -w || x > R.W + w) continue; spr('x:chest_minecart', x - w / 2, y - w / 2, w, w, { rot: c.a + c.dx * 0.012 + (c.sh > 0 ? (c.sh % 2 ? 0.12 : -0.12) : 0) }); } }
// ---------- end crystals and the dragon ----------
const crystal = (x, y, o) => { const q = Object.assign({ x, y, t: randInt(0, 200) }, o || {}); G.crystals.push(q); return q; };
// the crystal as the game itself turns it: glass, glass and core, each cube tilted by 60 degrees and turning inside the last one
const CRM = (() => { const mul = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; }, ry = a => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, k = Math.SQRT1_2, c = 0.5, s = Math.sin(Math.PI / 3), t = 1 - c, tilt = [t * k * k + c, -s * k, t * k * k, s * k, c, -s * k, t * k * k, s * k, t * k * k + c]; return { mul, ry, tilt }; })();
const CRF = [[[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]]];   // normal, right, up
function crystalAt(x, y, e, a) {   // x, y: centre on the screen; e: edge of the outer cube in pixels; a: angle
  const g = R.g, { mul, ry, tilt } = CRM, m1 = mul(ry(a), tilt), m2 = mul(mul(m1, tilt), ry(a)), m3 = mul(mul(m2, tilt), ry(a)), ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
  const cube = (m, e, key, front, dim) => CRF.forEach((F, i) => { const n = ap(m, F[0]); if ((n[2] > 0) !== front) return; const r = ap(m, F[1]), u = ap(m, F[2]), q = R.map[typeof key === 'string' ? key : key(i)], h = e / 2; g.save(); g.transform(r[0] * e / 16, -r[1] * e / 16, -u[0] * e / 16, u[1] * e / 16, x + (n[0] - r[0] + u[0]) * h, y - (n[1] - r[1] + u[1]) * h); g.drawImage(R.atlas, q[0], q[1], 16, 16, 0, 0, 16, 16); if (dim) { g.fillStyle = `rgba(40,0,50,${(0.42 * (1 - Math.max(0, n[1] * 0.55 + n[2] * 0.6))).toFixed(2)})`; g.fillRect(0, 0, 16, 16); } g.restore(); });
  const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; cube(m1, e, 'x:cr_glass', false); cube(m2, e * 0.875, 'x:cr_glass', false); cube(m3, e * 0.766, i => 'x:cr_core' + i, true, true); cube(m2, e * 0.875, 'x:cr_glass', true); cube(m1, e, 'x:cr_glass', true); g.imageSmoothingEnabled = sm;
}
function crystalBeam(x0, y0, x1, y1, w) { const g = R.g, m = R.map['x:cr_beam'], L = Math.hypot(x1 - x0, y1 - y0); if (!m || L < 2) return; const k = w / 16, len = 64 * k, o = (G.tick * 1.4 * k) % len; g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2); g.beginPath(); g.rect(-w, 0, w * 2, L); g.clip(); { const gr = g.createLinearGradient(-w * 0.7, 0, w * 0.7, 0); gr.addColorStop(0, 'rgba(210,150,255,0)'); gr.addColorStop(0.5, 'rgba(245,225,255,.75)'); gr.addColorStop(1, 'rgba(210,150,255,0)'); g.fillStyle = gr; g.fillRect(-w, 0, w * 2, L); } for (let i = -o; i < L; i += len) { g.globalAlpha = 0.9; g.drawImage(R.atlas, m[0], m[1], 16, 64, -w / 2, i, w, len + 0.5); g.globalAlpha = 0.5; g.drawImage(R.atlas, m[0], m[1], 16, 64, -w * 0.28, i, w * 0.56, len + 0.5); } g.restore(); g.globalAlpha = 1; }
function drawCrystals() {
  const s = R.s; for (const q of G.crystals) {
    const t = G.tick + q.t, k = Math.sin(t * 0.066) / 2 + 0.5, bob = (k * k + k) * 0.2 * T32, x = SX(q.x), e = T32 * 0.98 * s, base = q.base ? 8 : 0, y = SY(q.y + base + 0.80 * T32 + bob); if (x < -e * 3 && !q.to || x > R.W + e * 3 && !q.to) continue;
    if (q.to) { const to = typeof q.to === 'function' ? q.to() : q.to; if (to) crystalBeam(x, y, SX(to.x), SY(to.y), 13 * s); }
    if (q.base) spr('x:cr_base', x - 0.75 * T32 * s, SY(q.y + 0.5 * T32), 1.5 * T32 * s, 0.5 * T32 * s); crystalAt(x, y, e, t * 0.0175);
  }
}
function dragonStart(cx, cy, o) { G.dragon = Object.assign({ cx, cy, rx: 13 * T32, ry: 4 * T32, t: 0, x: cx, y: cy, vx: 1, trail: [], bar: { name: 'Ender Dragon', alive: true, health: 1, maxH: 1, totems: 0 }, hot: 0 }, o || {}); return G.dragon; }
function dragonTick() {
  const d = G.dragon; d.t++; const a = d.t / 95, ox = d.x; let tx = d.cx + Math.cos(a) * d.rx, ty = d.cy + Math.sin(a * 2) * d.ry; const h = G.hero;
  if (d.swoop && h && h.alive && !G.cine) { if (d.t % d.swoop === 0) d.sw = 120; if (d.sw > 0) { d.sw--; const k = Math.sin(Math.PI * (1 - d.sw / 120)); ty += (h.y + 10 - ty) * k; tx += (h.x - tx) * k * 0.5; if (d.hot <= 0 && Math.hypot(h.x - d.x, h.y - d.y) < 60) { d.hot = 90; hurt(h, 1.4, null, { dir: Math.sign(h.x - d.x) || 1, kb: 1.3, sound: 'hit', cause: 'dragon' }); } } } if (d.hot > 0) d.hot--;
  d.x += (tx - d.x) * 0.08; d.y += (ty - d.y) * 0.08; d.vx = d.x - ox; if (Math.abs(d.vx) > 0.3) d.f = Math.sign(d.vx); d.trail.unshift([d.x, d.y]); if (d.trail.length > 70) d.trail.pop();
  if (d.t % 62 === 0) SFX.play('dragonwings', { x: d.x, vol: 0.5 }); if (d.t % 520 === 60) SFX.play('dragongrowl', { x: d.x, vol: 0.55 });
}
function drawDragon() {
  const d = G.dragon; if (!d.trail.length) return; const g = R.g, s = R.s, k = 2.3 * s, f = d.f || 1, at = i => d.trail[Math.min(d.trail.length - 1, i)];
  const seg = (x, y, z) => spr('x:dragon_neck', SX(x) - 5 * k * z, SY(y) - 5 * k * z, 10 * k * z, 10 * k * z);
  for (let i = 11; i >= 0; i--) { const [x, y] = at(14 + i * 4); seg(x - f * (62 + i * 15), y + Math.sin(d.t / 13 + i * 0.7) * 5, 0.95 - i * 0.045); }
  const wing = (dep) => { const fl = Math.sin(d.t / 10); g.save(); g.translate(SX(d.x - f * 6), SY(d.y + 22)); g.scale(-f, 1); g.globalAlpha = dep ? 0.75 : 1; g.transform(1, 0, dep ? 0.35 : -0.12, -fl * 0.95 - (Math.abs(fl) < 0.12 ? 0.12 : 0), 0, 0); const m = R.map['x:dragon_wing'], m2 = R.map['x:dragon_wing2']; g.drawImage(R.atlas, m[0], m[1], m[2], m[3], -10 * k, 0, 56 * k, 50 * k); g.drawImage(R.atlas, m2[0], m2[1], m2[2], m2[3], -4 * k, 46 * k, 50 * k, 34 * k); g.restore(); g.globalAlpha = 1; };
  wing(true); spr('x:dragon_body', SX(d.x) - 32 * k, SY(d.y) - 12 * k, 64 * k, 24 * k, { flip: f > 0 });
  for (let i = 0; i < 5; i++) seg(d.x + f * (74 + i * 17), d.y + 6 + Math.sin(d.t / 13 - i * 0.6) * 4, 1); const hx = d.x + f * 172, hy = d.y + 8 + Math.sin(d.t / 13 - 3) * 4; spr('x:dragon_head', SX(hx) - 16 * k, SY(hy) - 10 * k, 32 * k, 21 * k, { flip: f > 0 }); wing(false);
}
// a bubble column three wide: lifts you and keeps you off the edges
function lift3(h, c, v) { const d = XC(c) - h.x; if (!h.fluid || Math.abs(d) > 2.1 * T32) return false; h.vy = Math.max(h.vy, v || 6); h.x += clamp(d, -2.4, 2.4); h.kvx = 0; if (G.tick % 24 === 0) SFX.play('bubblecol', { x: h.x, vol: 0.35 }); if (G.tick % 3 === 0) addPart({ x: XC(c) + (rnd() - 0.5) * 70, y: h.y - 40 - rnd() * 60, vy: 3 + rnd() * 2, tex: 'p:bubble', size: 4, life: 30 }); return true; }
// ---------- everything per frame ----------
function ep3Tick() {
  // remember the last safe footing; whoever still ends up inside a block is put back there
  { const q = G.hero; if (q && q.alive && !q.gone && !G.cine) { if (q.key.use && !q.prev.use) G.useAt = G.tick; if (touchingSolid(q)) { if ((q.inRock = (q.inRock || 0) + 1) > 24 && q.safeAt) { q.x = q.safeAt[0]; q.y = q.safeAt[1]; q.vy = 0; q.inRock = 0; fxPearl(q.x, q.y); } } else { q.inRock = 0; if (q.grounded && G.tick % 20 === 0) q.safeAt = [q.x, q.y]; } } }
  if (G.lagT > 0) G.lagT--; if (!G.old && !G.wardens.length) return; const h = G.hero; if (G.special && G.special.t > 0) G.special.t--;
  for (const p of G.players) if (p.tower) towerTick(p);
  if (G.placed.length) placedTick(); if (G.walls.length) wallTick(); if (G.flasks.length) flaskTick(); if (G.wardens.length || G.beams3.length) wardenTick(); if (G.carts) cartTick(); if (G.dragon) dragonTick(); if (h && G.old) heroEffects(h);
  if (G.rain3) G.rain3(); ep6Tick(); ep8Tick();
}
let glowCv = null;
function drawGlow() {
  if (!glowCv) glowCv = [[70, 190, 235], [255, 170, 80]].map(c => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${c},.55)`); gr.addColorStop(0.35, `rgba(${c},.2)`); gr.addColorStop(1, `rgba(${c},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return cv; });
  const g = R.g; g.globalCompositeOperation = 'lighter'; for (const [c, r, k, z] of W.glow) { const w = 330 * z * R.s, x = SX(XC(c)), y = SY(rowY(r)); if (x < -w || x > R.W + w || y < -w || y > R.H + w) continue; g.globalAlpha = 0.72 + 0.06 * Math.sin(G.tick / 9 + c); g.drawImage(glowCv[k], x - w / 2, y - w / 2, w, w); } const h = G.hero; if (h && h.alive && !h.gone && W.kind !== 'jbase3') { const w = 250 * R.s; g.globalAlpha = 0.42; g.drawImage(glowCv[0], SX(h.x) - w / 2, SY(h.y) - w / 2, w, w); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function draw3Back() { if (W.back3) W.back3(); if (W.glow) drawGlow(); if (G.dragon) drawDragon(); if (G.crystals.length) drawCrystals(); if (G.wardens.length) drawWardens(); if (G.carts) drawCarts(false); }
function draw3Front() {
  const g = R.g, s = R.s; if (W.front3) W.front3(); draw6Front(); draw8Front(); drawPatrols(); if (G.carts) drawCarts(true); if (G.beams3.length) drawBooms();
  for (const f of G.flasks) { const w = (f.k === 'cart' ? 30 : 18) * s; spr(f.k === 'cart' ? 'i:tnt_minecart' : FLASK[f.k][0], SX(f.x) - w / 2, SY(f.y) - w / 2, w, w, f.k === 'cart' ? null : { rot: f.t * 0.25 }); if (f.k === 'cart' && f.fuse < 24 && f.fuse % 6 < 3) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(SX(f.x) - w / 2, SY(f.y) - w / 2, w, w); } }
  for (const b of G.placed) if (!b.gone && b.hp < 100) { const rc = cellRect(b.c, b.r); g.fillStyle = `rgba(0,0,0,${0.1 + 0.4 * (1 - b.hp / 100)})`; g.fillRect(rc[0], rc[1], rc[2], rc[3]); cracks(rc, 1 - b.hp / 100, b.c * 7 + b.r); }
  if (!G.cine) for (const w of G.walls) {
    if (w.gone || w.off) continue; if (w.hp < w.max) for (let r = w.r0; r <= w.r1; r++) for (let k = 0; k < w.w; k++) cracks(cellRect(w.c + k, r), 1 - w.hp / w.max, w.c * 5 + r);
    const h = G.hero, near = h && Math.abs(w.x - h.x) < (2 + w.w / 2) * T32 && Math.abs(h.y - w.y - T32) < 3 * T32, x = SX(w.x), y = SY(rowY(w.r1) + 26) - 3 * s * Math.sin(G.tick / 14);
    if (near) { const t = useMark() + ' dig'; g.font = hudFont(10 * s); g.textAlign = 'center'; const tw = richWidth(t) + 14 * s; g.fillStyle = 'rgba(14,9,22,.9)'; g.fillRect(x - tw / 2, y - 14 * s, tw, 15 * s); hudText(t, x, y - 3 * s, '#fff'); }
    else if (Math.abs(x - R.W / 2) < R.W * 0.55) { g.fillStyle = '#ffe27a'; g.beginPath(); g.moveTo(x - 5 * s, y - 6 * s); g.lineTo(x + 5 * s, y - 6 * s); g.lineTo(x, y); g.fill(); }
  }
}
function cracks(rc, f, sd) { const g = R.g; g.strokeStyle = 'rgba(0,0,0,.65)'; g.lineWidth = Math.max(1, rc[2] / 16); g.beginPath(); for (let i = 0; i < 1 + f * 7; i++) { const a = (sd * 1.7 + i * 2.4) % 6.3, x = rc[0] + rc[2] / 2, y = rc[1] + rc[3] / 2; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * rc[2] * 0.25, y + Math.sin(a + 0.5) * rc[3] * 0.25); g.lineTo(x + Math.cos(a + 0.3) * rc[2] * 0.46, y + Math.sin(a) * rc[3] * 0.46); } g.stroke(); }
