// ===== EPISODE 6 MECHANICS (25 May 2024, recorded on a 1.21 snapshot): chunk bans, the arrow tracker, people who talk in signs =====
// A chunk ban is a box so full of data that nobody who loads its chunk can stay on the server. In the episode PrinceZam carries them in shulker boxes and
// Wemmbu shows the chunk borders with F3 + G. Here: throw the box. Whoever is in that chunk when it opens is gone, if he cannot get away:
// people with totems left pearl out of the chunk, people without, or stuck in a cobweb, do not.
const BAN6 = { w: 16, fuse: 84 };
const chunk6 = x => Math.floor(cellC(x) / BAN6.w);
function ep6Clear() { G.bans = []; G.f3g = false; G.wind6 = false; G.bombs6 = []; G.rush6 = 0; }
function specBan(n) { G.f3g = true; return special('b:purple_shulker_box', 'BAN', n == null ? -1 : n, 150, p => throwBan(p)); }
function throwBan(p) { if (G.bans.some(b => !b.done)) return false; const s = facingS(p); G.bans.push({ x: p.x + s * 16, y: p.y + 14, vx: s * 5.4 + p.vx * 0.5, vy: 5.2, t: 0, land: false, f: BAN6.fuse, by: p }); p.swing = 14; SFX.play('pearlthrow', { x: p.x, vol: 0.8, rate: 0.8 }); return true; }
const held6 = q => q.totems <= 0 || q.webT > 0 || q.held6 || (q.shield && q.shield.stun > 220);
function banTick() {
  const h = G.hero;
  for (const b of G.bans) {
    if (b.done) continue; b.t++;
    if (!b.land) {
      b.vy -= 0.34; const nx = b.x + b.vx, ny = b.y + b.vy; if (solidAt(cellC(nx), cellR(b.y))) b.vx = 0; else b.x = nx; if (b.vy < 0 && solidAt(cellC(b.x), cellR(ny - 14))) { b.land = true; b.y = rowY(cellR(ny - 14)) + T32; b.ch = chunk6(b.x); SFX.play('boxopen', { x: b.x, vol: 1 }); shake(3); } else b.y = ny; if (b.t > 240) b.done = true; continue;
    }
    b.f--; if (b.f % 20 === 0) SFX.play('button', { x: b.x, vol: 0.5, rate: 0.8 + (1 - b.f / BAN6.fuse) * 0.8 }); if (h && b.f === 60 && chunk6(h.x) === b.ch && !G.cine) toast('You are in that chunk too. Get out!', 1300);
    if (b.f > 0) continue; b.done = true; SFX.play('beaconoff', { x: b.x, vol: 1 }); G.flash = Math.max(G.flash || 0, 5); let any = 0;
    for (const q of G.players) {
      if (!q.alive || q.gone || q.human || q.team !== 1 || q.npc || q.sprite || chunk6(q.x) !== b.ch) continue;
      if (held6(q) && q.banable !== false) { banHim(q); any++; } else dodge6(q, b.ch);
    }
    if (h && h.alive && chunk6(h.x) === b.ch) { const s = h.x > XC(b.ch * 16 + 7.5) ? 1 : -1; h.health = Math.max(1.5, h.health - 5); h.invuln = 60; h.kvx = s * 16; h.vy = 7; h.grounded = false; fxPearl(h.x, h.y); toast('You nearly banned yourself. Throw it, then leave the chunk', 2600); }
    G.flags.bansThrown = (G.flags.bansThrown || 0) + 1; if (!any && G.flags.bansThrown === 1) toast('He had totems left, so he got away. Pop them all, or web him first', 3600);
  }
  if (G.bans.length > 6) G.bans.shift();
}
function dodge6(q, ch) {
  const h = G.hero, s = h && h.x < q.x ? 1 : -1; let c = null; for (const k of [s, -s]) { const t = k > 0 ? (ch + 1) * 16 + 2 : ch * 16 - 3; if (t > 3 && t < CFG.COLS - 3 && (!W.room6 || (t >= W.room6[0] && t <= W.room6[1]))) { c = t; break; } } if (c == null) return;
  fxPearl(q.x, q.y); placeFighter(q, XC(c), q.floor6 != null ? rowY(q.floor6) + T32 / 2 : groundTop(c)); fxPearl(q.x, q.y); SFX.play('pearlland', { x: q.x, vol: 0.8 }); bubble(q, pick(["That's not going to work on me!", "I don't fall for funny pranks.", 'Not today!', 'Nope. Nope. Nope.']), 130);
}
// what the others see: he freezes, the connection is lost, he is not in the player list any more
function banHim(q) {
  q.banned = true; q.npc = true; q.team = 2; q.key = {}; q.walkTo = null; q.kvx = q.vx = 0; if (q.shield) q.shield.up = false; if (q.bot) q.bot.follow = null; if (G.boss && G.boss.p === q) G.boss = null; if (q.onBan) q.onBan(q);
  G.floats.push({ x: q.x, y: q.y + 62, v: 0, label: 'Connection lost', t: 0, col: '#ff6b6b' }); SFX.play('logoff', { x: q.x, vol: 0.9 }); for (let i = 0; i < 26; i++) addPart({ x: q.x + (rnd() - 0.5) * 30, y: q.y + (rnd() - 0.5) * 66, vx: (rnd() - 0.5) * 1.6, vy: rnd() * 1.6, tex: 'b:' + pick(['purple_shulker_box', 'black_concrete', 'magenta_concrete']), sub: true, size: 5, life: 40, g: -0.02 });
  later(34, () => { q.gone = true; chat(q.name + ' left the game', '#ffe45e'); }); G.flags.banned = (G.flags.banned || 0) + 1;
}
// ---------- the falling TNT of the plane ----------
function bomb6(x, y, o) { G.bombs6.push(Object.assign({ x, y, vx: (rnd() - 0.5) * 1.6, vy: -1, t: 0, power: 2.8, mult: 0.5 }, o || {})); }
function bombTick() {
  for (const b of G.bombs6) { b.t++; b.vy = Math.max(-11, b.vy - 0.22); b.x += b.vx; b.y += b.vy; if (solidAt(cellC(b.x), cellR(b.y - 12)) || b.y < rowY(4)) { b.dead = true; explode(b.x, b.y, { power: b.power, breaks: b.breaks !== false, breakRad: 1.7, mult: b.mult, vol: 0.55, shake: 5 }); } }
  if (G.bombs6.some(b => b.dead)) G.bombs6 = G.bombs6.filter(b => !b.dead);
}
// ---------- signs: the invisible player does not speak ----------
function sign6(p, text) {
  const s = facingS(p), c = clamp(colOf(p) + s * 1.4, 2, 236), words = text.split(' '), L = ['']; for (const w of words) { if ((L[L.length - 1] + ' ' + w).trim().length > 16) L.push(w); else L[L.length - 1] = (L[L.length - 1] + ' ' + w).trim(); }
  if (G.signs.length > 3) G.signs.shift(); G.signs.push({ x: XC(c), y: p.y - CFG.halfH, text: L.slice(0, 4).join('\n'), w: 2.5 }); SFX.play('chop', { x: XC(c), vol: 0.7 }); p.swing = 14;
}
const SG = 'Sign6';
function* signs(S, p, L) { for (const [w, t] of L) { if (w === SG) sign6(p, t); yield S.say([[w, t]]); } G.signs = []; }
// ---------- a chase in the air: he glides along a path of columns and rows, you have to get close to hit him ----------
function fly6(p, path, o) { p.npc = true; p.gone = false; p.glide = true; p.grounded = false; p.f6 = Object.assign({ path: path.map(([c, r]) => [XC(c), rowY(r)]), i: 0, v: 5.2, hits: 0, cd: 0, need: 5 }, o || {}); p.puppet = flyStep; return p; }
function flyStep(p) {
  const f = p.f6, h = G.hero; if (!f) return; p.glide = true; p.grounded = false; p.slowFall = 0; const [tx, ty] = f.path[f.i], dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy) || 1, lead = h ? Math.hypot(h.x - p.x, h.y - p.y) / T32 : 9, v = f.v * (lead > 20 ? 0.5 : lead > 11 ? 0.8 : lead < 4 ? 1.12 : 1);
  if (d < 40) f.i = (f.i + 1) % f.path.length; p.vx = dx / d * v; p.vy = dy / d * v; p.x += p.vx; p.y += p.vy; p.dir = dx > 0 ? 90 : -90; if (G.tick % 26 === 0) { SFX.play('firework', { x: p.x, vol: 0.25 }); for (let i = 0; i < 6; i++) addPart({ x: p.x - p.vx * 3, y: p.y - 6, vx: (rnd() - 0.5) * 2, vy: (rnd() - 0.5) * 2, tex: 'p:spark_' + randInt(0, 7), size: 4, life: 22, fade: true }); }
  if (f.cd > 0) f.cd--; if (h && h.alive && !G.cine && f.cd <= 0 && lead < (f.rad || 3.4) && (h.swing > 0 || h.key.use)) { f.cd = 46; f.hits++; fxHit(p, true); p.hurtT = 0; SFX.play('atk_strong', { x: p.x, vol: 0.8 }); SFX.play('hurt', { x: p.x, vol: 0.7 }); if (f.onHit) f.onHit(f.hits); }
}
// a crossbow for the chase: T shoots a bolt that leads the target a little
function specBow6(t) { return special('i:crossbow_arrow', 'SHOOT', -1, 34, p => { const q = t(); if (!q || q.gone) return false; const d0 = Math.hypot(q.x - p.x, q.y - p.y), n = d0 / 17 * 0.92, dx = q.x + (q.vx || 0) * n - p.x, dy = q.y + (q.vy || 0) * n - p.y, d = Math.hypot(dx, dy) || 1; if (d0 > 30 * T32) { toast('Too far away', 900); return false; } p.dir = dx > 0 ? 90 : -90; SFX.play('xbow', { x: p.x, vol: 0.8 }); G.bolts6 = G.bolts6 || []; G.bolts6.push({ x: p.x, y: p.y + 10, vx: dx / d * 17, vy: dy / d * 17, t: 0, q }); return true; }); }
function boltTick() { if (!G.bolts6 || !G.bolts6.length) return; for (const b of G.bolts6) { b.t++; b.x += b.vx; b.y += b.vy; const q = b.q; if (q && !q.gone && Math.hypot(q.x - b.x, q.y - b.y) < 44) { b.dead = true; SFX.play('arrowhit', { x: b.x, vol: 0.9 }); fxHit(q, false); q.hurtT = 0; if (q.f6) { q.f6.hits++; if (q.f6.onHit) q.f6.onHit(q.f6.hits); } } if (b.t > 60 || solidAt(cellC(b.x), cellR(b.y))) b.dead = true; } G.bolts6 = G.bolts6.filter(b => !b.dead); }
// ---------- trial chamber mobs ----------
function bogged6(c, r, o) {
  const p = mob3('Bogged', c, r, Object.assign({ maxH: 3 }, o || {})); p.sprite = { tex: 'x:bogged', w: 32, h: 64, feet: true }; p.wt = randInt(40, 120);
  p.brain23 = () => { p.key = {}; const h = G.hero; if (!h || !h.alive || G.cine) return; const dx = h.x - p.x, d = Math.hypot(dx, h.y - p.y); p.faceTo = Math.sign(dx) || 1; if (d > 9 * T32 || d < 4 * T32) { const s = d < 4 * T32 ? -Math.sign(dx) : Math.sign(dx); p.key[s > 0 ? 'right' : 'left'] = true; } if (d < 13 * T32 && --p.wt <= 0) { p.wt = 96 + randInt(0, 60); p.swing = 12; const n = Math.max(14, d / 11); G.proj.push({ k: 'arrow', o: p, x: p.x, y: p.y + 12, px: p.x, py: p.y + 12, vx: dx / n, vy: (h.y - p.y) / n + 0.5 * 0.2 * n, g: 0.2, age: 0, poison6: true }); SFX.play('bow', { x: p.x, vol: 0.5 }); } if (G.tick % 300 === p.id % 300) SFX.play('bogged', { x: p.x, vol: 0.4 }); };
  return p;
}
function zomb6(c, r, o) { const p = mob3('Zombie6', c, r, Object.assign({ maxH: 4 }, o || {})); p.sprite = { tex: 'x:zombie', w: 34, h: 66, feet: true }; p.brain23 = () => { p.key = {}; const h = G.hero; if (!h || !h.alive || G.cine) return; const dx = h.x - p.x; p.faceTo = Math.sign(dx) || 1; if (Math.abs(dx) > 30) p.key[dx > 0 ? 'right' : 'left'] = true; if (p.grounded && G.tick % 20 === p.id % 20 && solidAt(cellC(p.x + Math.sign(dx) * 26), footRow(p) + 1)) p.key.jump = true; if (Math.hypot(dx, h.y - p.y) < 42 && --p.bt6 <= 0) { p.bt6 = 60; p.swing = 14; hurt(h, 0.8, p, { dir: Math.sign(dx) || 1, kb: 0.5, sound: 'hit' }); } if (!(p.bt6 >= 0)) p.bt6 = 30; }; return p; }
// a breeze: hops around, and its wind charges throw you about more than they hurt
function breeze6(c, r, o) {
  const p = mob3('Breeze6', c, r, Object.assign({ maxH: 6 }, o || {})); p.sprite = { tex: 'x:breeze', w: 54, h: 72, feet: true }; p.wt = 100; p.jt = 60;
  p.brain23 = () => { p.key = {}; const h = G.hero; if (!h || !h.alive || G.cine) return; const dx = h.x - p.x; p.faceTo = Math.sign(dx) || 1; if (--p.jt <= 0 && p.grounded) { p.jt = 90 + randInt(0, 70); p.vy = 10.5; p.grounded = false; p.kvx = (rnd() < 0.5 ? -1 : 1) * 9; SFX.play('breezejump', { x: p.x, vol: 0.7 }); } if (--p.wt <= 0 && Math.abs(dx) < 14 * T32) { p.wt = 120 + randInt(0, 60); SFX.play('breezeshoot', { x: p.x, vol: 0.8 }); const n = Math.max(16, Math.hypot(dx, h.y - p.y) / 9); G.gusts6 = G.gusts6 || []; G.gusts6.push({ x: p.x, y: p.y + 14, vx: dx / n, vy: (h.y - p.y) / n, t: 0, by: p }); } if (G.tick % 170 === 20) SFX.play('breezeidle', { x: p.x, vol: 0.4 }); };
  return p;
}
function gustTick() { if (!G.gusts6 || !G.gusts6.length) return; const h = G.hero; for (const q of G.gusts6) { q.t++; q.x += q.vx; q.y += q.vy; const near = h && Math.hypot(h.x - q.x, h.y - q.y) < 40; if (near || q.t > 90 || solidAt(cellC(q.x), cellR(q.y))) { q.dead = true; fxWind(q.x, q.y); SFX.play('wind', { x: q.x, vol: 0.7 }); if (h && Math.hypot(h.x - q.x, h.y - q.y) < 86) { const s = Math.sign(h.x - q.x) || 1; h.kvx = s * 8; h.vy = Math.max(h.vy, 9); h.grounded = false; if (near) hurt(h, 0.5, q.by, { pierce: true, sound: 'none' }); } } } G.gusts6 = G.gusts6.filter(q => !q.dead); }
// ---------- per frame, and what is drawn on top ----------
function ep6Tick() { if (!G.ep6) return; if (G.bans.length) banTick(); if (G.bombs6.length) bombTick(); boltTick(); gustTick(); if (G.tick6) G.tick6(); }
function draw6Front() {
  if (!G.ep6) return; const g = R.g, s = R.s;
  if (G.f3g && !G.cine) {                                                     // F3 + G: the chunk borders
    const c0 = Math.floor(cellC(G.cam.x - R.W / 2 / s) / 16), c1 = Math.floor(cellC(G.cam.x + R.W / 2 / s) / 16) + 1;
    for (let k = Math.max(0, c0); k <= c1; k++) { const x = SX(XC(k * 16) - T32 / 2); g.fillStyle = 'rgba(255,214,40,.8)'; g.fillRect(x - s, 0, 2 * s, R.H); for (let j = 4; j < 16; j += 4) { g.fillStyle = 'rgba(70,120,255,.32)'; g.fillRect(SX(XC(k * 16 + j) - T32 / 2) - s / 2, 0, s, R.H); } }
  }
  for (const b of G.bans) {
    if (b.done) { if (b.land && b.keep !== false) { const w = 32 * s; spr('b:purple_shulker_box', SX(b.x) - w / 2, SY(b.y) - w, w, w); } continue; }
    if (b.land) { const x0 = SX(XC(b.ch * 16) - T32 / 2), x1 = SX(XC(b.ch * 16 + 16) - T32 / 2), f = 1 - b.f / BAN6.fuse; g.fillStyle = `rgba(255,40,60,${0.1 + 0.22 * f + 0.06 * Math.sin(b.t / 3)})`; g.fillRect(x0, 0, x1 - x0, R.H); g.fillStyle = 'rgba(255,70,80,.95)'; g.fillRect(x0 - 2 * s, 0, 4 * s, R.H); g.fillRect(x1 - 2 * s, 0, 4 * s, R.H); }
    const w = 30 * s; spr('b:purple_shulker_box', SX(b.x) - w / 2, SY(b.y) - (b.land ? w : w / 2), w, w);
  }
  for (const b of G.bombs6) { const w = 26 * s; spr(b.t % 14 < 7 ? 'b:tnt_side' : 'b:white_concrete', SX(b.x) - w / 2, SY(b.y) - w / 2, w, w); }
  for (const b of G.bolts6 || []) { const w = 20 * s; spr('i:arrow', SX(b.x) - w / 2, SY(b.y) - w / 2, w, w, { rot: -Math.atan2(b.vy, b.vx) + Math.PI / 4 }); }
  for (const q of G.gusts6 || []) { const w = 30 * s; spr('i:wind_charge', SX(q.x) - w / 2, SY(q.y) - w / 2, w, w, { rot: q.t * 0.3 }); }
}
