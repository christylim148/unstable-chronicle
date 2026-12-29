// ===== CART PVP: instant carts and crossbow carts. A kit for NPCs only (kit: 'cart'); the player has no key for it =====
// After the real technique (Minecraft Wiki "Tutorial:PvP" and "Minecart with TNT", mctrainer.club, and what FlameFrags is taught in his 25th video).
// INSTANT CART: the arrow comes FIRST. A short draw with a Flame bow, a little upwards; while the arrow is in the air the hands put down the rail and the TNT minecart under it.
//   Too slow and the arrow lands on a bare rail. It is woven into sword combos: hit him away, the cart stands where he comes down. Power 4 and little more.
// CROSSBOW CART: the crossbow is loaded beforehand. Rail, cart, a block between himself and the cart, fire on top of the block; the bolt flies through the fire and lights the cart.
//   A fast bolt makes the blast much stronger, so it is kept for whoever cannot get away: eating, in a cobweb, in the knockback, about to land.
// PEARL CART: the pearl flies, the bow is drawn meanwhile, the cart stands as soon as he lands. OVERLOAD: the next cart right after the first.
// What helps, as in the videos: step off the red ring, smash the cart, hit the carter while he builds, Blast Protection, water, something solid in between, a shield towards it.
const CART = {
  R: 3.1,                     // blocks: the ring
  power: { insta: [3.3, 0.6], xbow: [4.4, 0.9] },   // blast power and how much the arrow or bolt may add (the real bolt: up to 4.7, which kills outright)
  cap: { insta: 0.62, xbow: 0.9 },   // never more than this part of a full bar in one blast, before difficulty and the fighter's own strength
  self: 0.3, mates: 0.45,     // his own Blast Protection leggings; friends in the ring
  load: [76, 44],             // ticks to load the crossbow (Quick Charge III): lowest tier, highest tier
  // instant cart, ticks (60 a second): draw, flight of the arrow, rail after the shot, cart after the rail
  draw: [22, 8], fly: [50, 30], rail: [14, 5], cart: [16, 7], late: 0.32,  // late: how often the lowest tier is too slow
  // crossbow cart: cart after the rail, block, fire, shot, each after the one before
  xc: [15, 8], xb: [13, 7], xf: [12, 6], xs: [12, 7],
  rest: [104, 86],            // pause between two carts
  slow: 0.66,                 // walking speed while a bow or crossbow is drawn, as with every item in use: that is the moment to rush him
  reach: 4.7, n: 14 };
const CARTX = { Flowtives: 1, Leo01: 1, God25: 1 };       // they fight with the crossbow; the others mix instant carts into the sword fight
const cartLerp = (a, q) => Math.round(a[0] + (a[1] - a[0]) * clamp(q, 0, 1)), cartQ = b => Math.pow(clamp(b.bot ? b.bot.D.skill : 0.5, 0, 1), 0.72);
function cartKit(p, n) { p.kit = 'cart'; p.slot = 1; p.ct = { n: n == null ? CART.n : n, max: n == null ? CART.n : n, load: cartLerp(CART.load, cartQ(p)), need: cartLerp(CART.load, cartQ(p)), own: null, wait: 40, shot: 0, hit: 0, used: 0, draw: 0, chain: 0, pearl: 0, item: '', itemT: 0, x: !!CARTX[p.castKey] }; return p; }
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
const cartItem = (b, k, n) => { if (b.ct) { b.ct.item = k; b.ct.itemT = n || 10; } b.swing = Math.max(b.swing, 6); };
const cartDone = (c, wait) => { const ct = c.by.ct; if (ct && ct.own === c) { ct.own = null; ct.wait = wait == null ? cartLerp(CART.rest, cartQ(c.by)) + randInt(0, 40) : wait; } };
function cartLay(c) { const b = c.by; c.rail = 1; cartItem(b, 'i:rail', 9); SFX.play('stoneplace', { x: c.x, vol: 0.6 }); }
function cartPut(c) { const b = c.by; c.cart = c.t; cartItem(b, 'i:tnt_minecart', 11); SFX.play('minecart', { x: c.x, vol: 0.8 }); if (b.ct) { b.ct.n--; b.ct.used++; } }
// the arrow is already in the air when the rail comes
function instaCart(b, x, y) {
  const q = cartQ(b), F = cartLerp(CART.fly, q) + randInt(0, 4), slip = rnd() < CART.late * Math.pow(1 - q, 1.3) + 0.03, t1 = cartLerp(CART.rail, q) + randInt(0, 3), g = 0.24, x0 = b.x + (Math.sign(x - b.x) || 1) * 14, y0 = b.y + 12;
  const c = { kind: 'insta', x, y, by: b, t: 0, F, T0: t1, T1: slip ? F + 5 : Math.min(F - 6, t1 + cartLerp(CART.cart, q) + randInt(0, 3)), T2: F, off: 0, rail: 0, cart: 0, ax: x0, ay: y0, avx: (x - x0) / F, avy: (y + 10 - y0) / F + g * F / 2, g };
  b.faceTo = Math.sign(x - b.x) || 1; b.dir = b.faceTo > 0 ? 90 : -90; b.swing = 0; if (b.ct) { b.ct.own = c; b.ct.shot = 12; } G.icarts.push(c); SFX.play('bow', { x: b.x, vol: 0.85 }); return c;
}
// the crossbow is loaded: rail, cart, block, fire, bolt
function placeRail(b, x, y) {
  const q = cartQ(b), T1 = cartLerp(CART.xc, q) + randInt(0, 2), Tb = T1 + cartLerp(CART.xb, q) + randInt(0, 2), Tf = Tb + cartLerp(CART.xf, q) + randInt(0, 2), c = { kind: 'xbow', x, y, by: b, t: 0, T0: 0, T1, Tb, Tf, T2: Tf + cartLerp(CART.xs, q) + randInt(0, 3), T3: 0, off: 0, rail: 0, cart: 0 };
  b.faceTo = Math.sign(x - b.x) || 1; if (b.ct) b.ct.own = c; G.icarts.push(c); cartLay(c); return c;
}
// the block between him and the cart: only where nobody stands and where there is ground
function cartBlock(c) {
  const b = c.by, s = Math.sign(b.x - c.x) || 1, r = cellR(c.y + 6), c0 = cellC(c.x), c1 = cellC(b.x); let best = null;
  for (let k = 1; k < 5; k++) { const q = c0 + s * k; if (q === c1 || (c1 - q) * s < 0) break; if (!inGrid(q, r) || q < 1 || q >= CFG.COLS - 1) break; if (solidAt(q, r) || solidAt(q, r + 1) || !solidAt(q, r - 1) || fluidAt(colX(q), rowY(r))) continue; const L = colX(q) - T32 / 2 - 2, R1 = L + T32 + 4; if (G.players.some(p => p.alive && !p.gone && p.x + CFG.halfW > L && p.x - CFG.halfW < R1 && p.y - CFG.halfH < rowY(r) + T32 / 2 + 3 && p.y + CFG.halfH > rowY(r) - T32 / 2)) continue; best = q; if (k >= 2) break; }
  if (best == null) return; setB(best, r, 'cobblestone'); c.blk = { W, c: best, r, id: W.grid[idx(best, r)] }; c.fx = colX(best); c.fy = rowY(r) + T32 / 2; cartItem(b, 'b:cobblestone', 9); SFX.play('stoneplace', { x: c.fx, vol: 0.7, rate: 0.85 });
}
function cartUnblock(c, bang) { const q = c.blk; c.blk = null; if (!q || q.W !== W || W.grid[idx(q.c, q.r)] !== q.id) return; W.grid[idx(q.c, q.r)] = 0; for (let i = 0; i < (bang ? 10 : 5); i++) addPart({ x: colX(q.c) + (rnd() - 0.5) * 22, y: rowY(q.r) + (rnd() - 0.5) * 22, vx: (rnd() - 0.5) * (bang ? 8 : 2), vy: 1 + rnd() * (bang ? 6 : 2), tex: 'b:cobblestone', sub: true, size: 4 + rnd() * 2, life: 30, g: 0.35 }); }
function cartsClear() { for (const c of G.icarts) cartUnblock(c); G.icarts = []; }
function cartGone(c, why) {
  c.off = 1; cartUnblock(c); cartDone(c, why === 'broken' ? 50 : null);
  if (why === 'broken') { SFX.play('armorbreak', { x: c.x, vol: 0.5 }); for (let i = 0; i < 9; i++) addPart({ x: c.x + (rnd() - 0.5) * 24, y: c.y + 14, vx: (rnd() - 0.5) * 5, vy: 2 + rnd() * 3, tex: rnd() < 0.5 ? 'b:tnt_side' : 'b:iron_block', sub: true, size: 4, life: 28, g: 0.3 }); G.floats.push({ x: c.x, y: c.y + 40, v: 0, label: 'Cart broken', t: -20, col: '#9ff0a8', icon: 'i:tnt_minecart' }); }
}
function cartBoom(c) {
  const b = c.by, x = c.x, y = c.y + 14, K = CART.power[c.kind], P = K[0] + rnd() * K[1], R0 = CART.R * T32, hits = [];
  for (const v of G.players) {
    if (!v.alive || v.gone || v.npc || v.captured) continue; const dx = v.x - x, dy = Math.max(0, Math.abs(v.y - CFG.halfH + 14 - y) - 10), d = Math.hypot(dx, dy); if (d > R0) continue;
    let h = cartHearts(v, 1 - 0.46 * (d / R0), P); if (shielded(x, y + 6, v.x, v.y - 8)) h *= 0.15; hits.push([v, dx, h]);
  }
  cartUnblock(c, true); c.off = 1; explode(x, y, { power: c.kind === 'xbow' ? 4.4 : 3.6, breaks: false, mult: 0, vol: c.kind === 'xbow' ? 1 : 0.85, sound: 'boom' }); let own = 0, mates = 0, foes_ = 0;
  for (let [v, dx, h] of hits) {
    if (!v.alive) continue; h = Math.min(h, v.maxH * CART.cap[c.kind]); const me = v === b, mate = !me && !hostile(b, v); h *= me ? CART.self : mate ? CART.mates : 1; if (h < 0.2) continue;
    // a stronger hit counts even right after another one; only the moment after a totem is safe
    if (v.invuln > 0 && v.invuln <= CFG.iframes && G.tick - (v.popTk == null ? -999 : v.popTk) > CFG.totem.invuln) v.invuln = 0;
    if (hurt(v, Math.round(h * 10) / 10, b.alive ? b : null, { dir: Math.sign(dx) || 1, kb: c.kind === 'xbow' ? 1.35 : 1.1, sound: 'hit', cause: 'explosion', wear: c.kind === 'xbow' ? 2.4 : 1.6, from: x, blast: true })) { if (me) own++; else if (mate) mates++; else { foes_++; if (b.ct) b.ct.hit++; } }
  }
  // overload: the next cart at once, while he is still thinking about the first
  const ct = b.ct, q = cartQ(b); cartDone(c); if (ct && foes_ && ct.n > 0 && ct.chain < (q > 0.8 ? 2 : 1) && rnd() < 0.16 + 0.16 * q) { ct.chain++; ct.wait = 0; ct.again = 26; } else if (ct) ct.chain = 0;
  if (b.onCart) b.onCart(c, { own, mates, foes: foes_ });
  // other carts in the blast go off too
  for (const o of G.icarts) if (!o.off && o !== c && o.cart && Math.abs(o.x - x) < R0 && Math.abs(o.y - c.y) < R0 && !o.T3) { o.T3 = o.t + 5; }
}
function cartsTick() {
  for (const c of G.icarts) {
    if (c.off) continue; const b = c.by, ct = b.ct; c.t++; const live = b.alive && !b.gone && !b.npc && fightOn() && !G.cine;
    if (G.cine) { cartGone(c); continue; }
    if (c.T3) { if (c.t >= c.T3) cartBoom(c); continue; }
    // hit him while he builds and he may lose the rhythm; when he is gone nobody builds any more
    if (!c.idle && (!live || (b.hurtT < 2 && c.t > 2 && !c.sure && (c.sure = 1) && rnd() < 0.5 - 0.4 * cartQ(b)))) { cartDone(c, 40); c.idle = 1; }
    if (c.idle && ++c.idle > (c.cart ? 110 : 34) && !(c.kind === 'insta' && c.t < c.F)) { cartGone(c); continue; }
    const near = Math.hypot(b.x - c.x, b.y - CFG.halfH - c.y) < (CART.reach + 0.9) * T32;
    if (!c.idle) {
      if (c.kind === 'insta' && c.t === c.T0) { if (near) cartLay(c); else c.miss = 1; }
      if (c.t === c.T1 && c.rail && c.t < c.T2) { if (near) cartPut(c); else c.miss = 1; }
      if (c.kind === 'xbow' && c.cart) { if (c.t === c.Tb) cartBlock(c); if (c.t === c.Tf) { if (!c.blk) { const s = Math.sign(b.x - c.x) || 1; c.fx = c.x + s * Math.min(30, Math.abs(b.x - c.x) * 0.5); c.fy = c.y; } c.fire = 1; cartItem(b, 'i:flint_and_steel', 9); SFX.play('crackle', { x: c.x, vol: 0.5 }); } }
    }
    // anybody he fights can knock the cart to pieces before it is lit
    if (c.cart && c.t > c.cart + 3) for (const e of G.players) if (e.alive && !e.gone && hostile(b, e) && (!e.bot || c.seen && c.seen.has(e) && c.seen.get(e)[2]) && (e.key.use && !e.prev.use || e.use9 === G.tick) && e.eat < 0 && Math.abs(e.x - c.x) < 66 && Math.abs(e.y - CFG.halfH - c.y) < 56 && (Math.abs(e.x - c.x) < 22 || Math.sign(c.x - e.x) === facingS(e))) { cartGone(c, 'broken'); break; }
    if (c.off) continue;
    if (c.kind === 'insta') {
      if (c.t < c.F) { c.ax += c.avx; c.ay += c.avy; c.avy -= c.g; if (G.tick % 2 === 0) addPart({ x: c.ax, y: c.ay, vx: 0, vy: 0.4, tex: 'p:flame', size: 4.5, life: 14, fade: true }); continue; }
      if (c.t === c.F) { if (c.cart) { cartBoom(c); continue; } SFX.play('arrowhit', { x: c.x, vol: 0.6 }); if (!c.idle) { c.idle = 1; cartDone(c, 60); G.floats.push({ x: c.x, y: c.y + 30, v: 0, label: c.miss ? 'Out of reach' : 'Too slow', t: -20, col: '#cfd6e2', icon: 'i:tnt_minecart' }); } }
      continue;
    }
    if (c.idle) continue;
    if (c.t >= c.T2) {
      // without a block in between he waits a moment for his own feet, then shoots anyway
      if (!c.blk && Math.hypot(b.x - c.x, b.y - CFG.halfH - c.y) < CART.R * T32 * 0.8 && c.t < c.T2 + 14) continue;
      const n = clamp(Math.round(Math.hypot(b.x - c.x, b.y - c.y) / 27), 3, 9), s = Math.sign(c.x - b.x) || 1; c.T3 = c.t + n; if (ct) { ct.load = 0; ct.shot = 16; ct.item = ''; } b.faceTo = s; b.dir = s > 0 ? 90 : -90;
      addPart({ x: b.x + s * 14, y: b.y + 6, vx: (c.x - b.x - s * 14) / n, vy: (c.y + 14 - b.y - 6) / n, g: 0, tex: 'i:arrow', size: 13, life: n }); for (let i = 0; i < 4; i++) addPart({ x: c.fx, y: c.fy + 10, vx: (c.x - c.fx) / n * (0.6 + 0.2 * i), vy: (c.y + 14 - c.fy - 10) / n * 0.8, tex: 'p:flame', size: 5, life: n + 2, fade: true }); SFX.play('xbow', { x: b.x, vol: 0.95 });
    }
  }
  G.icarts = G.icarts.filter(c => !c.off);
}
// ---------- what he does with his hands ----------
function cartActions(p) {
  const c = p.ct || cartKit(p).ct; if (c.shot > 0) c.shot--; if (c.wait > 0) c.wait--; if (c.itemT > 0 && --c.itemT === 0) c.item = ''; if (c.again > 0) c.again--;
  const busy = p.eat >= 0 || p.restock || p.webT > 0; if (c.load < c.need) { if (c.loading && !busy && !c.draw && !c.own && c.shot === 0) { c.load++; if (c.load === c.need) SFX.play('click', { x: p.x, vol: 0.35, rate: 0.7 }); } else if (!c.loading && c.load > 0 && G.tick % 2) c.load--; }
  if (p.key.bolt && c.load >= c.need && !c.own) { c.load = 0; c.shot = 16; const s = facingS(p), a = p.bowAim || 0, sp = 21; p.cd.bow = 30; G.proj.push({ k: 'arrow', o: p, x: p.x + s * 14, y: p.y + 10, px: p.x, py: p.y + 10, vx: s * Math.cos(a) * sp, vy: Math.sin(a) * sp, g: CFG.bow.grav, age: 0, slow: !!p.slowArrows }); SFX.play('xbow', { x: p.x, vol: 0.85 }); }
  if (c.draw || c.own) p.key.use = false; swordActions(p); if ((c.draw || c.loading && c.load < c.need && c.shot === 0) && p.eat < 0) p.spdMul = (p.spdMul || 1) * CART.slow; c.loading = 0;
}
// ---------- and with his head ----------
function boltAngle(p, t) { const dx = Math.abs(t.x + t.vx * 6 - p.x), dy = t.y + t.vy * 4 + 6 - (p.y + 10), v = 21, g = CFG.bow.grav, d = v * v * v * v - g * (g * dx * dx + 2 * dy * v * v); return d < 0 || dx < 1 ? null : Math.atan2(v * v - Math.sqrt(d), g * dx); }
// where he will be in n ticks: his walk (whoever sees through it, aims further ahead), what is left of the knockback, or where he comes down
function cartAim(b, e, n) {
  const q = cartQ(b), T = T32, s = Math.sign(e.x - b.x) || 1; let x = e.x + clamp((e.kvx || 0) * 9, -3 * T, 3 * T), y = e.y; const high = e.y - CFG.halfH - surfaceY(e.x, e.y);
  if (!e.grounded && high > 1.4 * T && !e.glide && !(e.slowFall > 0)) { const gr = CFG.gravity, tt = (e.vy + Math.sqrt(Math.max(0, e.vy * e.vy + 2 * gr * high))) / gr; x += clamp((e.vx || 0) * Math.min(tt, n) * 0.7, -4 * T, 4 * T); y = e.y - high; }
  else x += clamp(((e.vx || 0) + (e.lvx || 0)) * n * (0.15 + 0.35 * q), -2.4 * T, 2.4 * T);
  // the cart belongs close to him and away from oneself; against a shield it belongs behind his back
  x += s * (e.shield && e.shield.up && q > 0.4 ? 1.5 : 0.35) * T + (rnd() - 0.5) * (1 - q) * 2.2 * T; let d = x - b.x; if (d * s < 2.1 * T) x = b.x + s * 2.1 * T; else if (Math.abs(d) > CART.reach * T && Math.abs(d) < (CART.reach + 1.5) * T) x = b.x + s * CART.reach * T; if (Math.abs(x - b.x) > CART.reach * T + 1) return null;
  const Y = railSpot(x, y); if (Y == null || Math.abs(Y - (b.y - CFG.halfH)) > 3.6 * T || shielded(b.x, b.y, x, Y + 12) || G.icarts.some(o => o.by !== b && Math.abs(o.x - x) < 2 * T && !hostile(o.by, b))) return null; return [x, Y];
}
const cartSay = b => { if (G.mode === 'play' && !b.quiet && chance(0.12)) bubble(b, pick(['Rail. Cart.', 'CART!', 'Hold still.', 'Watch your feet.']), 70); };
function cartThink(b) {
  const c = b.ct || cartKit(b).ct, br = b.bot, D = br.D, e = br.pick, K = {}, q = cartQ(b); if (!e) { c.draw = c.pearl = 0; followThink(b); return; }
  // out of carts: the rest with the sword
  if (c.n <= 0 && !c.own) { if (!c.said) { c.said = 1; if (G.mode === 'play' && !b.quiet) bubble(b, 'I\u2019m out of carts!', 130); } c.draw = 0; swordThink(b); if (b.shield) shieldThink(b); return; }
  b.key = K; const dx = e.x - b.x, dist = Math.abs(dx), face = dx >= 0 ? 1 : -1, T = T32; b.faceTo = face; if (b.shield && (c.own || c.draw || c.pearl)) b.shield.up = false;
  const own = c.own, loaded = c.load >= c.need, high = e.y - CFG.halfH - surfaceY(e.x, e.y), air = !e.grounded && high > 2 * T, dive = air && e.vy < -3 && dist < 3.2 * T, ready = c.wait <= 0 && c.n > 0 && b.grounded && !(b.webT > 0) && b.eat < 0 && !b.restock;
  if (b.eat >= 0) { c.draw = c.pearl = 0; if (br.appleCd > 0) br.appleCd--; moveDir(-face, K); navigate(b, K); return; }
  if (br.leash) { const [l0, l1] = br.leash; if (b.x < l0 || b.x > l1) { c.draw = 0; moveDir(b.x < l0 ? 1 : -1, K); navigate(b, K); return; } }
  // the cart is on its way: first stay within arm's reach, then out of the ring. Behind the block he can stand still
  if (own) {
    const d = b.x - own.x, a = Math.abs(d), s = Math.sign(d) || -face; if (own.t < own.T1) { if (a > 4.2 * T) moveDir(-s, K); else if (a < 3 * T) moveDir(s, K); } else if (!own.blk && a < (CART.R + 0.5) * T) { moveDir(s, K); if (b.grounded && a < 1.2 * T && chance(0.2 * q)) K.jump = true; }
    if (own.t < own.T1 + 4 || own.kind === 'xbow' || a > 2 * T) b.faceTo = -s; navigate(b, K); return;
  }
  // the pearl flies: the bow is drawn on the way
  if (c.pearl) { c.pearl++; c.draw = Math.min(c.draw + 1, 40); if (G.proj.some(o => o.k === 'pearl' && o.o === b) && c.pearl < 120) return; c.pearl = 0; const n = cartLerp(CART.fly, q), A = b.grounded || b.y - CFG.halfH - surfaceY(b.x, b.y) < T ? cartAim(b, e, n) : null; c.draw = 0; if (A) { instaCart(b, A[0], A[1]); cartSay(b); return; } }
  // the bow is drawn: a short draw makes a slow arrow, that is the trick
  if (c.draw) {
    if (b.webT > 0 || !b.grounded && b.hurtT < 12 && dist > CART.reach * T) { c.draw = 0; c.wait = 18; } else if (++c.draw > c.dn) { const A = cartAim(b, e, cartLerp(CART.fly, q)); c.draw = 0; if (A) { instaCart(b, A[0], A[1]); cartSay(b); return; } c.wait = 26; }
    else { if (dist > 4.2 * T) moveDir(face, K); else if (dist < 2.6 * T) moveDir(-face, K); navigate(b, K); return; }
  }
  const bowUp = n => { c.draw = 1; c.dn = n; };
  // overload: straight on
  if (c.again > 0 && ready) { if (dist < 6.5 * T) { c.again = 0; bowUp(Math.round(cartLerp(CART.draw, q) * 0.6)); return; } }
  // when is a cart worth it?
  const sw = b.sw, combo = !!sw && sw.sprintHits !== c.hits0, stuck = e.webT > 0 || e.eat >= 0 || !!e.restock, F = cartLerp(CART.fly, q) + cartLerp(CART.draw, q), X = cartLerp(CART.xc, q) + cartLerp(CART.xb, q) + cartLerp(CART.xf, q) + cartLerp(CART.xs, q) + 6; if (sw) c.hits0 = sw.sprintHits;
  let land = null; if (air && !e.glide && !(e.slowFall > 0)) { const gr = CFG.gravity; land = (e.vy + Math.sqrt(Math.max(0, e.vy * e.vy + 2 * gr * high))) / gr; }
  if (ready && dist < 6.2 * T && !dive) {
    if (loaded && dist > 1.4 * T && chance(stuck ? 0.12 + 0.3 * q : land != null ? (Math.abs(land - X) < 7 ? 0.1 + 0.35 * q : 0) : Math.abs(e.kvx || 0) > 3 ? 0.04 + 0.12 * q : c.x ? 0.02 + 0.07 * q : 0.003 + 0.012 * q)) { const A = cartAim(b, e, X * 0.8); if (A) { placeRail(b, A[0], A[1]); cartSay(b); return; } }
    if (chance(combo ? 0.24 + 0.1 * q : land != null ? (Math.abs(land - F) < 6 ? 0.08 + 0.3 * q : 0) : stuck && !loaded ? 0.06 + 0.16 * q : dist > 2.4 * T && dist < 5 * T ? 0.006 + 0.02 * q : 0)) { bowUp(cartLerp(CART.draw, q) + randInt(0, 3)); return; }
  }
  // from far away: a pearl next to him, and the cart with it
  if (ready && !b.noPearl && !(b.noPearls) && b.cd.pearl === 0 && dist > 7.5 * T && dist < 20 * T && e.grounded && q > 0.35 && chance(0.004 + 0.02 * q)) {
    const tx = e.x - face * 3.3 * T, y = surfaceY(tx, e.y + 10), ddx = Math.abs(tx - b.x), ddy = y + 12 - (b.y + 14), v = CFG.pearl.speed, g = CFG.pearl.grav, dd = v * v * v * v - g * (g * ddx * ddx + 2 * ddy * v * v);
    if (dd > 0 && Math.abs(y - (e.y - CFG.halfH)) < 2 * T) { const a = Math.atan2(v * v - Math.sqrt(dd), g * ddx); if (throwPearl(b, face * Math.cos(a) * v, Math.sin(a) * v)) { c.pearl = 1; c.draw = 1; return; } }
  }
  // bolts: for whoever is in the air or too far away; with Slow Falling they bring him down to where the carts are
  if (loaded && b.cd.bow === 0 && dist < 15 * T && dist > 2 * T && (air || e.glide ? e.slowFall < 60 : dist > 8 * T && c.x) && chance((air ? 0.03 : 0.012) + 0.05 * q)) { const a = boltAngle(b, e); if (a != null) { K.bolt = true; b.bowAim = a + (rnd() - 0.5) * 0.09 * (1.25 - q); navigate(b, K); return; } }
  // the crossbow is loaded beforehand: whenever there is room, or while the other one is busy
  if (!loaded && (dist > (c.x ? 4 : 4.6) * T || stuck && dist > 3 * T || air && dist > 3 * T)) c.loading = 1;
  if (!c.x) { if (c.loading && dist < 9 * T && !stuck) { b.key = K; if (dist < 7 * T) moveDir(-face, K); else if (chance(0.03)) br.weave = (br.weave || 1) * -1; if (br.appleCd > 0) br.appleCd--; if (b.gaps > 0 && b.health < b.maxH * D.apple && br.appleCd === 0) { K.eat = !b.prev.eat; if (K.eat) br.appleCd = Math.round(D.appleCd * 1.6); } navigate(b, K); c.back = (c.back || 0) + 1; if (c.back < 150) return; c.loading = 0; } else c.back = Math.max(0, (c.back || 0) - 0.5); const ld = c.loading; swordThink(b); c.loading = ld; if (b.shield) shieldThink(b); return; }
  // the crossbow fighters keep their distance and wait for the moment
  if (br.appleCd > 0) br.appleCd--; if (b.shield) b.shield.up = false;
  if (b.gaps > 0 && b.health < b.maxH * D.apple && br.appleCd === 0 && dist > 4 * T) { K.eat = !b.prev.eat; if (K.eat) br.appleCd = Math.round(D.appleCd * 1.6); return; }
  br.upT = Math.abs(e.y - b.y) > (e.y > b.y ? 6 : 8) * T ? (br.upT || 0) + 1 : 0; if (br.upT > 90 && !b.noPearl && e.grounded && b.cd.pearl === 0 && G.tick - (G.flags.pearlUp || -999) > 60 && pearlBeside(b, e)) return;
  if (dive) { moveDir(e.x > b.x ? -1 : 1, K); navigate(b, K); return; }
  if (dist < 2.9 * T && e.grounded) { swordThink(b); return; }
  const want = air ? 6 : loaded ? 3.7 : 5.6; if (dist < (want - 0.8) * T) moveDir(-face, K); else if (dist > (want + 0.8) * T) moveDir(face, K); else if (chance(0.03)) br.weave = (br.weave || 1) * -1; if (!K.left && !K.right && !loaded) moveDir(br.weave || 1, K);
  if (!b.noPearl && dist > 13 * T && b.cd.pearl === 0 && chance(0.012)) K.fpearl = true;
  navigate(b, K);
}
// everybody else has seen a cart before: off the ring, or smash it. Better fighters see it sooner and more often
function cartDodge(b) {
  if (!b.alive || b.gone || b.actor || b.npc || !b.bot || b.webT > 0 || b.eat >= 0) return; const q = cartQ(b), T = T32;
  for (const c of G.icarts) {
    if (c.off || c.idle || c.by === b || Math.abs(b.x - c.x) > (CART.R + 0.3) * T || Math.abs(b.y - CFG.halfH - c.y) > 2.6 * T) continue; const M = c.seen || (c.seen = new Map()); if (!M.has(b)) M.set(b, [c.t + cartLerp([30, 13], q) + randInt(0, 7), rnd() < 0.15 + 0.5 * q, rnd() < 0.1 + 0.22 * q]); const [t, off, hit] = M.get(b); if (c.t < t) continue;
    const s = Math.sign(b.x - c.x) || 1, K = b.key; if (hit && c.cart && hostile(b, c.by) && Math.abs(b.x - c.x) < 62) { b.faceTo = -s; b.dir = -s > 0 ? 90 : -90; if (!b.prev.use) K.use = true; return; }
    if (off) { moveDir(s, K); K.use = false; navigate(b, K); } return;
  }
}
// ---------- pictures ----------
function drawICarts() {
  if (!G.icarts.length || G.cine) return; const g = R.g, s = R.s;
  for (const c of G.icarts) {
    const x = SX(c.x), y = SY(c.y); if (x < -200 * s || x > R.W + 200 * s) continue; if (c.rail) spr('b:rail', x - 16 * s, y - 5 * s, 32 * s, 6 * s);
    if (!c.idle) { const f = clamp(c.t / (c.T3 || c.T2 + (c.kind === 'xbow' ? 5 : 0)), 0, 1), r = CART.R * T32 * s, hot = c.T3 > 0 || (c.cart && (c.t >> 2) % 2); g.strokeStyle = hot ? '#ffffff' : '#ff5a46'; g.lineWidth = 2.5 * s; g.globalAlpha = c.cart ? 0.95 : c.rail ? 0.7 : 0.5; g.beginPath(); g.ellipse(x, y, r, 12 * s, 0, 0, 6.3); g.stroke(); g.fillStyle = `rgba(255,80,50,${0.1 + 0.28 * f})`; g.beginPath(); g.ellipse(x, y, r * f, 12 * f * s, 0, 0, 6.3); g.fill(); g.globalAlpha = 1; }
    if (c.cart) spr('x:tnt_cart', x - 17 * s, y - 35 * s, 34 * s, 34 * s);
    if (c.fire && !c.T3) spr('b:fire_' + ((G.tick >> 2) % 16), SX(c.fx) - 12 * s, SY(c.fy) - 25 * s, 24 * s, 25 * s);
    if (c.kind === 'insta' && c.t < c.F) { const w = 18 * s; spr('i:arrow', SX(c.ax) - w / 2, SY(c.ay) - w / 2, w, w, { rot: -Math.atan2(c.avy, c.avx) + Math.PI / 4 }); }
  }
}
// what he has in his hand: the bow, rail and cart in quick succession, the loaded crossbow, otherwise the sword
function drawCartHand(p, hx, hy, u, fs) {
  const c = p.ct, own = c.own, L = c.load / c.need, g = R.g;
  if (c.draw || own && own.kind === 'insta' && own.t < 7) { const f = !c.draw || c.draw < 6 ? 0 : c.draw < 14 ? 1 : 2; drawItemAt('i:bow_pulling_' + f, hx, SY(p.y) - 4 * u, 16 * u, 45 + 28, fs); if (c.draw && G.tick % 5 === 0) addPart({ x: p.x + fs * 20, y: p.y + 12, vy: 0.5, tex: 'p:flame', size: 3, life: 12, fade: true }); return; }
  if (c.item) { const m = R.map[c.item], w = (c.item[0] === 'b' ? 8 : 11) * u; if (m) g.drawImage(R.atlas, m[0], m[1], m[2], m[3], hx - w / 2 + fs * 3 * u, hy - w * 0.6, w, w); return; }
  const xb = own && own.kind === 'xbow' || c.shot > 0 && !own && L < 0.2 || c.loading || c.load > 0 && (L >= 1 ? c.x || !(p.swing > 0) && dist0(p) > 3.2 * T32 : p.spdMul < 1); if (!xb || p.swing > 0 && !own) { drawSwordAt(p, hx, hy, u, fs, 15 * u); return; }
  const t = c.shot > 0 ? 'standby' : L >= 1 ? 'arrow' : L > 0.66 ? 'pulling_2' : L > 0.33 ? 'pulling_1' : 'pulling_0'; let a = L >= 1 || c.shot > 0 ? 0 : -28; if (c.shot > 0 && !own) a = (p.bowAim || 0) / D2R; if (own && own.cart) a = clamp(Math.atan2(own.y + 12 - p.y, Math.abs(own.x - p.x)) / D2R, -70, 20);
  const m = R.map['i:crossbow_' + t], len = 15 * u; if (!m) return; g.save(); g.translate(hx + fs * 3 * u, SY(p.y) - 1 * u); if (fs < 0) g.scale(-1, 1); g.rotate((135 - a) * D2R); g.drawImage(R.atlas, m[0], m[1], m[2], m[3], -len / 2, -len / 2, len, len); g.restore();   // in the picture it points up and to the left
}
const dist0 = p => p.bot && p.bot.pick ? Math.abs(p.bot.pick.x - p.x) : 1e9;
