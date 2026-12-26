// ===== CART PVP: crossbow and instacarts. A kit for NPCs only (kit: 'cart'); the player has no key for it =====
// Rail, TNT minecart, fire in front of it, bolt: the cart goes off at once. The wiki: power 4, plus up to one and a half times the bolt's speed.
// Point blank through full Protection IV netherite that is about seven hearts, as much as a mace after a long fall, but on the ground and again and again.
// What helps, as in the videos: step off the red ring, a shield towards it, Blast Protection, water ("he can't cart in the water"), hitting the cart before the bolt,
// hitting the carter while he builds, and standing where his friends stand: the blast asks nobody for their team.
const CART = {
  R: 3.1,                     // blocks: the ring
  power: 4, bolt: 0.5,       // blast power, and how much the bolt may add (the real game: up to 4.7, which kills outright)
  cap: 0.9,                   // never more than this part of a full bar in one blast, before difficulty and the fighter's own strength
  self: 0.3, mates: 0.45,     // his own Blast Protection leggings; friends in the ring
  load: [100, 90],            // ticks to load the crossbow: lowest tier, highest tier
  rail: [18, 9], light: [21, 13],   // ticks from rail to cart, from cart to bolt
  slow: 0.66,                 // walking speed while the crossbow is being loaded, as with every item in use: that is the moment to rush him
  reach: 5.4, n: 14 };
const cartLerp = (a, q) => Math.round(a[0] + (a[1] - a[0]) * clamp(q, 0, 1));
function cartKit(p, n) { p.kit = 'cart'; p.slot = 1; p.ct = { n: n == null ? CART.n : n, max: n == null ? CART.n : n, load: 0, need: cartLerp(CART.load, p.bot ? p.bot.D.skill : 0.5), own: null, wait: 40, shot: 0, hit: 0, used: 0 }; return p; }
// real damage of a TNT blast, in hearts, through this armour with four Protection IV pieces (as much of them as are left)
function cartHearts(v, k, power) {
  const imp = clamp(k, 0, 1), raw = (imp * imp + imp) / 2 * 14 * power + 1, a = armorPoints(v), t = CFG.armor.tough * Math.min(1, v.armor), f = Math.min(20, Math.max(a / 5, a - raw / (2 + t / 4))), epf = v.armorMat === 'none' ? 0 : Math.min(20, 16 * Math.min(1, v.armor) + (v.blast || 0));
  return raw * (1 - f / 25) * (1 - epf / 25) / 2;
}
// where a rail can lie at this x, close to the height of the target's feet; null: no floor, a wall, or water
function railSpot(x, y) {
  const c = cellC(x); if (c < 1 || c >= CFG.COLS - 1) return null; let r = cellR(y - CFG.halfH + 4); if (solidAt(c, r)) { if (solidAt(c, r + 1)) return null; r++; }
  let n = 0; while (n < 4 && r > 0 && !solidAt(c, r - 1)) { r--; n++; } if (n >= 4 || r <= 0) return null; const top = rowY(r) - T32 / 2; return fluidAt(x, top + 10) ? null : top;
}
function placeRail(b, x, y) {
  const q = b.bot ? b.bot.D.skill : 0.5, T1 = cartLerp(CART.rail, q) + randInt(0, 3), T2 = T1 + cartLerp(CART.light, q) + randInt(0, 4), c = { x, y, by: b, t: 0, T1, T2, T3: 0, off: 0 };
  G.icarts.push(c); b.ct.own = c; b.swing = Math.max(b.swing, 8); SFX.play('stoneplace', { x, vol: 0.6 }); return c;
}
function cartGone(c, why) {
  c.off = 1; if (c.by.ct && c.by.ct.own === c) { c.by.ct.own = null; c.by.ct.wait = 30; }
  if (why === 'broken') { SFX.play('armorbreak', { x: c.x, vol: 0.5 }); for (let i = 0; i < 9; i++) addPart({ x: c.x + (rnd() - 0.5) * 24, y: c.y + 14, vx: (rnd() - 0.5) * 5, vy: 2 + rnd() * 3, tex: rnd() < 0.5 ? 'b:tnt_side' : 'b:iron_block', sub: true, size: 4, life: 28, g: 0.3 }); G.floats.push({ x: c.x, y: c.y + 40, v: 0, label: 'Cart broken', t: -20, col: '#9ff0a8', icon: 'i:tnt_minecart' }); }
}
function cartBoom(c) {
  const b = c.by, x = c.x, y = c.y + 14, P = CART.power + rnd() * CART.bolt; cartGone(c); explode(x, y, { power: 4, breaks: false, mult: 0, vol: 0.95, sound: 'boom' });
  const R0 = CART.R * T32; let own = 0, mates = 0, foes_ = 0;
  for (const v of G.players) {
    if (!v.alive || v.gone || v.npc || v.captured) continue; const dx = v.x - x, dy = Math.max(0, Math.abs(v.y - CFG.halfH + 14 - y) - 10), d = Math.hypot(dx, dy); if (d > R0) continue;
    let h = cartHearts(v, 1 - 0.46 * (d / R0), P); if (shielded(x, y + 6, v.x, v.y)) h *= 0.15; h = Math.min(h, v.maxH * CART.cap); const me = v === b, mate = !me && !hostile(b, v); h *= me ? CART.self : mate ? CART.mates : 1; if (h < 0.2) continue;
    // a stronger hit counts even right after another one; only the moment after a totem is safe
    if (v.invuln > 0 && v.invuln <= CFG.iframes && G.tick - (v.popTk == null ? -999 : v.popTk) > CFG.totem.invuln) v.invuln = 0;
    if (hurt(v, Math.round(h * 10) / 10, b.alive ? b : null, { dir: Math.sign(dx) || 1, kb: 1.35, sound: 'hit', cause: 'explosion', wear: 2.4, from: x, blast: true })) { if (me) own++; else if (mate) mates++; else { foes_++; if (b.ct) { b.ct.hit++; } } }
  }
  if (b.onCart) b.onCart(c, { own, mates, foes: foes_ });
  // other carts in the blast go off too
  for (const o of G.icarts) if (!o.off && o !== c && o.t >= o.T1 && Math.abs(o.x - x) < R0 && Math.abs(o.y - c.y) < R0 && !o.T3) { o.T3 = o.t + 5; }
}
function cartsTick() {
  for (const c of G.icarts) {
    if (c.off) continue; const b = c.by; c.t++; const live = b.alive && !b.gone && !b.npc && fightOn() && !G.cine;
    if (G.cine) { cartGone(c); continue; }
    if (c.T3) { if (c.t >= c.T3) cartBoom(c); continue; }
    // hit him while he builds and he may lose the rhythm; when he is gone nobody shoots any more
    if (!live || (b.hurtT < 2 && c.t > 2 && !c.sure && (c.sure = 1) && rnd() < 0.92 - 0.35 * (b.bot ? b.bot.D.skill : 0.5))) { if (b.ct && b.ct.own === c) { b.ct.own = null; b.ct.wait = 26; } c.idle = (c.idle || 0) + 1; }
    if (c.idle) { if (++c.idle > 110) cartGone(c); }
    if (c.t === c.T1 && !c.idle) { b.swing = Math.max(b.swing, 8); SFX.play('minecart', { x: c.x, vol: 0.8 }); if (b.ct) { b.ct.n--; b.ct.used++; } }
    if (c.t < c.T1) { if (c.idle && c.idle > 30) cartGone(c); continue; }
    if (c.t === c.T1 + 4) SFX.play('crackle', { x: c.x, vol: 0.35 });
    // anybody he fights can knock the cart to pieces before the bolt comes
    if (c.t > c.T1 + 5) for (const e of G.players) if (e.alive && !e.gone && hostile(b, e) && e.key.use && !e.prev.use && e.eat < 0 && Math.abs(e.x - c.x) < 66 && Math.abs(e.y - CFG.halfH - c.y) < 56 && (Math.abs(e.x - c.x) < 22 || Math.sign(c.x - e.x) === facingS(e))) { cartGone(c, 'broken'); break; }
    if (c.off || c.idle) continue;
    if (c.t >= c.T2) {
      // too close himself: he waits a moment for his own feet, then shoots anyway
      if (Math.hypot(b.x - c.x, b.y - CFG.halfH - c.y) < CART.R * T32 * 0.8 && c.t < c.T2 + 14) continue;
      const n = clamp(Math.round(Math.hypot(b.x - c.x, b.y - c.y) / 27), 3, 9); c.T3 = c.t + n; b.ct.load = 0; b.ct.shot = 16; b.faceTo = Math.sign(c.x - b.x) || 1; b.dir = b.faceTo > 0 ? 90 : -90;
      addPart({ x: b.x + b.faceTo * 14, y: b.y + 6, vx: (c.x - b.x - b.faceTo * 14) / n, vy: (c.y + 14 - b.y - 6) / n, g: 0, tex: 'i:arrow', size: 13, life: n }); for (let i = 0; i < 3; i++) addPart({ x: b.x, y: b.y + 6, vx: (c.x - b.x) / n * 0.8, vy: (c.y + 14 - b.y - 6) / n * 0.8, tex: 'p:flame', size: 4, life: n, fade: true }); SFX.play('xbow', { x: b.x, vol: 0.95 });
    }
  }
  G.icarts = G.icarts.filter(c => !c.off);
}
// ---------- what he does with his hands ----------
function cartActions(p) {
  const c = p.ct || cartKit(p).ct; if (c.shot > 0) c.shot--; if (c.wait > 0) c.wait--;
  if (p.eat < 0 && !p.restock && p.webT <= 0 && c.load < c.need && c.shot === 0) { c.load++; if (c.load === c.need) SFX.play('click', { x: p.x, vol: 0.35, rate: 0.7 }); }
  if (p.key.bolt && c.load >= c.need && !c.own) { c.load = 0; c.shot = 16; const s = facingS(p), a = p.bowAim || 0, sp = 21; p.cd.bow = 30; G.proj.push({ k: 'arrow', o: p, x: p.x + s * 14, y: p.y + 10, px: p.x, py: p.y + 10, vx: s * Math.cos(a) * sp, vy: Math.sin(a) * sp, g: CFG.bow.grav, age: 0, slow: !!p.slowArrows }); SFX.play('xbow', { x: p.x, vol: 0.85 }); }
  swordActions(p); if (c.load < c.need && c.shot === 0 && p.eat < 0) p.spdMul = (p.spdMul || 1) * CART.slow;
}
// ---------- and with his head ----------
function boltAngle(p, t) { const dx = Math.abs(t.x + t.vx * 6 - p.x), dy = t.y + t.vy * 4 + 6 - (p.y + 10), v = 21, g = CFG.bow.grav, d = v * v * v * v - g * (g * dx * dx + 2 * dy * v * v); return d < 0 || dx < 1 ? null : Math.atan2(v * v - Math.sqrt(d), g * dx); }
function cartThink(b) {
  const c = b.ct || cartKit(b).ct, br = b.bot, D = br.D, e = br.pick, K = {}, q = clamp(D.skill, 0, 1); if (!e) { followThink(b); return; }
  // out of carts: the rest with the sword
  if (c.n <= 0 && !c.own) { if (!c.said) { c.said = 1; if (G.mode === 'play' && !b.quiet) bubble(b, 'I\u2019m out of carts!', 130); } swordThink(b); return; }
  b.key = K; const dx = e.x - b.x, dist = Math.abs(dx), face = dx >= 0 ? 1 : -1, T = T32; b.faceTo = face; if (br.appleCd > 0) br.appleCd--;
  const own = c.own, loaded = c.load >= c.need, high = e.y - CFG.halfH - surfaceY(e.x, e.y), air = !e.grounded && high > 2 * T, dive = air && e.vy < -3 && dist < 3.2 * T;
  if (b.eat >= 0) { moveDir(-face, K); navigate(b, K); return; }
  if (br.leash) { const [l0, l1] = br.leash; if (b.x < l0) { moveDir(1, K); navigate(b, K); return; } if (b.x > l1) { moveDir(-1, K); navigate(b, K); return; } }
  if (!own && b.gaps > 0 && b.health < b.maxH * D.apple && br.appleCd === 0 && dist > 4 * T) { K.eat = !b.prev.eat; if (K.eat) br.appleCd = Math.round(D.appleCd * 1.6); return; }
  // much higher or lower: up there with a pearl, like the sword fighters
  br.upT = Math.abs(e.y - b.y) > (e.y > b.y ? 6 : 8) * T ? (br.upT || 0) + 1 : 0; if (br.upT > 90 && !b.noPearl && e.grounded && b.cd.pearl === 0 && G.tick - (G.flags.pearlUp || -999) > 60 && pearlBeside(b, e)) return;
  // while his cart stands: get out of the ring
  if (own) { const d = b.x - own.x; if (Math.abs(d) < (CART.R + 0.5) * T) { moveDir(Math.sign(d) || -face, K); if (b.grounded && Math.abs(d) < 1.2 * T && chance(0.2 * q)) K.jump = true; } if (own.t < own.T1 || Math.abs(d) > T) b.faceTo = Math.sign(own.x - b.x) || face; navigate(b, K); return; }
  // rail and cart: under his feet, a little ahead of where he runs, or where he is going to land
  if (loaded && c.wait <= 0 && b.grounded && !(b.webT > 0) && c.n > 0 && !(b.hurtT < 16)) {
    const TT = cartLerp(CART.rail, q) + cartLerp(CART.light, q) + 6; let x = null;
    if (!air) x = e.x + clamp((e.vx + (e.lvx || 0)) * TT * (0.2 + 0.4 * q), -2.2 * T, 2.2 * T) + (rnd() - 0.5) * (1 - q) * 2.4 * T;
    else if (!e.glide && !(e.slowFall > 0)) { const gr = CFG.gravity, tt = (e.vy + Math.sqrt(Math.max(0, e.vy * e.vy + 2 * gr * high))) / gr; if (Math.abs(tt - TT) < 7) x = e.x + clamp(e.vx * tt * 0.7, -4 * T, 4 * T); }
    if (x != null) {
      let ddx = x - b.x; if (Math.abs(ddx) < 1.5 * T) x = b.x + (Math.sign(ddx) || face) * 1.5 * T; const d = Math.abs(x - b.x), y = d <= CART.reach * T ? railSpot(x, e.y) : null;
      if (y != null && Math.abs(y - (b.y - CFG.halfH)) < 3.6 * T && !shielded(b.x, b.y, x, y + 12) && chance(air ? 0.12 + 0.4 * q : e.webT > 0 || e.eat >= 0 || e.restock ? 0.5 : 0.05 + 0.13 * q) && !G.icarts.some(o => o.by !== b && Math.abs(o.x - x) < 2 * T && !hostile(o.by, b))) { placeRail(b, x, y); if (G.mode === 'play' && !b.quiet && chance(0.16)) bubble(b, pick(['Rail. Cart.', 'CART!', 'Hold still.', 'Watch your feet.']), 70); return; }
    }
  }
  // bolts: for whoever is in the air or too far away; with Slow Falling they bring him down to where the carts are
  if (loaded && b.cd.bow === 0 && dist < 15 * T && dist > 2 * T && (air || e.glide ? e.slowFall < 60 : dist > 7.5 * T) && chance((air ? 0.05 : 0.012) + 0.06 * q)) { const a = boltAngle(b, e); if (a != null) { K.bolt = true; b.bowAim = a + (rnd() - 0.5) * 0.09 * (1.25 - q); navigate(b, K); return; } }
  if (dive) { moveDir(e.x > b.x ? -1 : 1, K); navigate(b, K); return; }
  const want = air ? 6 : loaded ? 3.4 : 5.6; if (dist < (want - 0.8) * T) moveDir(-face, K); else if (dist > (want + 0.8) * T) moveDir(face, K); else if (chance(0.03)) br.weave = (br.weave || 1) * -1; if (!K.left && !K.right && !loaded) moveDir(br.weave || 1, K);
  if (swReady(b) && !b.prev.use && SwordAddon.target(b, [e], SW_A) && chance(e.slot === 0 && !e.kit ? 0.12 + 0.2 * q : 0.04 + 0.06 * q)) K.use = true;
  if (!b.noPearl && dist > 13 * T && b.cd.pearl === 0 && chance(0.012)) K.fpearl = true;
  navigate(b, K);
}
// ---------- pictures ----------
function drawICarts() {
  if (!G.icarts.length || G.cine) return; const g = R.g, s = R.s;
  for (const c of G.icarts) {
    const x = SX(c.x), y = SY(c.y); if (x < -200 * s || x > R.W + 200 * s) continue; spr('b:rail', x - 16 * s, y - 5 * s, 32 * s, 6 * s); if (c.idle) { if (c.t >= c.T1) spr('x:tnt_cart', x - 17 * s, y - 35 * s, 34 * s, 34 * s); continue; }
    const f = clamp(c.t / (c.T2 + 5), 0, 1), r = CART.R * T32 * s, hot = c.T3 > 0 || (c.t >= c.T1 && (c.t >> 2) % 2); g.strokeStyle = hot ? '#ffffff' : '#ff5a46'; g.lineWidth = 2.5 * s; g.globalAlpha = c.t < c.T1 ? 0.55 : 0.95; g.beginPath(); g.ellipse(x, y, r, 12 * s, 0, 0, 6.3); g.stroke(); g.fillStyle = `rgba(255,80,50,${0.1 + 0.28 * f})`; g.beginPath(); g.ellipse(x, y, r * f, 12 * f * s, 0, 0, 6.3); g.fill(); g.globalAlpha = 1;
    if (c.t < c.T1) continue; spr('x:tnt_cart', x - 17 * s, y - 35 * s, 34 * s, 34 * s); const d = Math.sign(c.by.x - c.x) || 1; if (c.t > c.T1 + 3) spr('b:fire_0', x + d * 26 * s - 9 * s, y - 19 * s, 18 * s, 19 * s);
  }
}
function drawCrossbow(p, hx, hy, u, fs) {
  const c = p.ct, L = c.load / c.need, t = c.shot > 0 ? 'standby' : L >= 1 ? 'arrow' : L > 0.66 ? 'pulling_2' : L > 0.33 ? 'pulling_1' : 'pulling_0', cart = c.own; let a = L >= 1 || c.shot > 0 ? 0 : -28;
  if (c.shot > 0 && !cart) a = (p.bowAim || 0) / D2R; if (cart && cart.t >= cart.T1) a = clamp(Math.atan2(cart.y + 12 - p.y, Math.abs(cart.x - p.x)) / D2R, -70, 20);
  const m = R.map['i:crossbow_' + t], g = R.g, len = 15 * u; if (!m) return; g.save(); g.translate(hx + fs * 3 * u, SY(p.y) - 1 * u); if (fs < 0) g.scale(-1, 1); g.rotate((135 - a) * D2R); g.drawImage(R.atlas, m[0], m[1], m[2], m[3], -len / 2, -len / 2, len, len); g.restore();   // in the picture it points up and to the left
}
