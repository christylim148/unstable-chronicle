// ===== EPISODE 8 MECHANICS (June 2024): villagers, raids, traps for the colony, a Riptide trident =====
function villager8(c, o) {
  o = o || {}; const p = spawn('Villager8', c, { team: 2, npc: true, kit: 'none' }); p.noTag = true; p.sprite = { tex: o.tex || 'x:villager', w: 32, h: 68, feet: true }; p.home8 = [o.a != null ? o.a : c - 3, o.b != null ? o.b : c + 3]; p.wv = randInt(60, 240); p.always8 = o; if (o.y != null) placeFighter(p, XC(c), o.y);
  p.puppet = null; p.life8 = () => { if (p.gone || !p.alive) return; if (--p.wv <= 0 && p.walkTo == null) { p.wv = 120 + randInt(0, 260); p.walkTo = XC(p.home8[0] + rnd() * (p.home8[1] - p.home8[0])); p.walkFast = false; p.spdZ = 0.35; } if (rnd() < 0.0012) SFX.play('villager', { x: p.x, vol: 0.35 }); }; (G.vills8 = G.vills8 || []).push(p); return p;
}
const raider8 = (key, c, o, spr, br) => { const p = mob3(key, c, 0, Object.assign({}, o || {})); placeFighter(p, XC(c), groundTop(clamp(c, 0, 239))); p.sprite = spr; p.wt = randInt(40, 130); p.brain23 = () => { p.key = {}; const h = G.hero; if (!h || !h.alive || G.cine) return; br(p, h); }; return p; };
const jumpUp8 = (p, s) => { const fr = footRow(p), nc = cellC(p.x + s * 26); if (p.grounded && solidAt(nc, fr)) p.key.jump = true; };
function pillager8(c, o) {
  return raider8('Pillager8', c, Object.assign({ maxH: 6 }, o || {}), { tex: 'x:pillager', w: 32, h: 68, feet: true }, (p, h) => {
    const t = target8(p, h), dx = t.x - p.x, d = Math.hypot(dx, t.y - p.y), s = Math.sign(dx) || 1; p.faceTo = s; if (d > 9 * T32) { p.key[s > 0 ? 'right' : 'left'] = true; jumpUp8(p, s); }
    if (d < 12 * T32 && --p.wt <= 0) { p.wt = 120 + randInt(0, 70); p.swing = 12; const n = Math.max(12, d / 13); G.proj.push({ k: 'arrow', o: p, x: p.x, y: p.y + 12, px: p.x, py: p.y + 12, vx: dx / n, vy: (t.y - p.y) / n + 0.5 * 0.16 * n, g: 0.16, age: 0 }); SFX.play('xbow', { x: p.x, vol: 0.5 }); if (t !== h) hurt8(t, 14, s); }
  });
}
function vindicator8(c, o) {
  return raider8('Vindicator8', c, Object.assign({ maxH: 7 }, o || {}), { tex: 'x:vindicator', w: 32, h: 68, feet: true }, (p, h) => {
    const t = target8(p, h), dx = t.x - p.x, s = Math.sign(dx) || 1; p.faceTo = s; if (Math.abs(dx) > 26) { p.key[s > 0 ? 'right' : 'left'] = true; jumpUp8(p, s); } if (!(p.bt8 >= 0)) p.bt8 = 20; if (Math.hypot(dx, t.y - p.y) < 52 && --p.bt8 <= 0) { p.bt8 = 62; p.swing = 14; SFX.play('atk_strong', { x: p.x, vol: 0.6 }); if (t === h) hurt(h, 1.9, p, { dir: s, kb: 0.7, sound: 'hit', stun: true }); else hurt8(t, 30, s); } if (G.tick % 300 === p.id % 300) SFX.play('vindicator', { x: p.x, vol: 0.4 });
  });
}
function ravager8(c, o) {
  return raider8('Ravager8', c, Object.assign({ maxH: 20 }, o || {}), { tex: 'x:ravager', w: 78, h: 110, feet: true }, (p, h) => {
    const dx = h.x - p.x, s = p.dash8 > 0 ? p.ds8 : Math.sign(dx) || 1; p.faceTo = s; if (p.dash8 > 0) { p.dash8--; p.kvx = s * 6.4; if (Math.hypot(dx, h.y - p.y) < 66 && !p.bit8) { p.bit8 = true; hurt(h, 2.4, p, { dir: s, kb: 1.5, sound: 'hit' }); } } else { if (Math.abs(dx) > 5 * T32) { p.key[s > 0 ? 'right' : 'left'] = true; jumpUp8(p, s); } if (--p.wt <= 0 && Math.abs(dx) < 12 * T32) { p.wt = 190; p.bit8 = false; p.ds8 = s; SFX.play('ravagerroar', { x: p.x, vol: 0.9 }); shake(4); later(34, () => { if (p.alive) p.dash8 = 40; }); } }
  });
}
// raiders go for the villagers when they are closer than you
function target8(p, h) { let b = h, bd = Math.abs(h.x - p.x); for (const v of G.vills8 || []) { if (v.gone || !v.alive) continue; const d = Math.abs(v.x - p.x) * 1.5; if (d < bd) { bd = d; b = v; } } return b; }
function hurt8(v, n, s) { v.hp8 = (v.hp8 == null ? 100 : v.hp8) - n; v.hurtT = 0; v.kvx = (s || 1) * 4; SFX.play('villagerhit', { x: v.x, vol: 0.6 }); fxHit(v, false); if (v.hp8 <= 0 && !v.gone) { v.gone = true; SFX.play('villagerdeath', { x: v.x, vol: 0.8 }); for (let i = 0; i < 12; i++) addPart({ x: v.x + (rnd() - 0.5) * 30, y: v.y + (rnd() - 0.5) * 50, vy: 0.6, tex: 'p:generic_' + randInt(0, 7), size: 6, life: 30, fade: true }); G.flags.vdead = (G.flags.vdead || 0) + 1; } }
// iron golems: on your side, unless you have hit a villager. (In the episode they never forgive Wemmbu)
function golem8(c, o) {
  const p = spawn('Golem8', c, { team: 2, npc: true, kit: 'none' }); p.noTag = true; p.sprite = { tex: 'x:golem', w: 62, h: 96, feet: true }; Object.assign(p, o || {}); p.wt = 60; (G.gol8 = G.gol8 || []).push(p);
  p.life8 = () => { const h = G.hero; if (p.gone || G.cine || !h) return; let t = null, bd = 9 * T32; for (const q of G.players) if (q.alive && !q.gone && q.team === 1 && !q.npc) { const d = Math.abs(q.x - p.x); if (d < bd) { bd = d; t = q; } } if (!t && p.angry && h.alive && Math.abs(h.x - p.x) < 7 * T32 && Math.abs(h.y - p.y) < 90) t = h; if (!t) { if (p.walkTo == null && G.tick % 300 === p.id % 300) { p.walkTo = XC(clamp(C(p.x) + randInt(-4, 4), 4, 234)); p.spdZ = 0.3; } return; } const dx = t.x - p.x; if (Math.abs(dx) > 44) { p.walkTo = t.x - Math.sign(dx) * 36; p.spdZ = 0.5; } if (--p.wt <= 0 && Math.hypot(dx, t.y - p.y) < 70) { p.wt = 74; SFX.play('golemthrow', { x: p.x, vol: 0.9 }); p.vy = 0; if (t === h) hurt(h, 1.5, p, { dir: Math.sign(dx) || 1, kb: 0.8, sound: 'hit' }); else hurt(t, 3.4, h, { dir: Math.sign(dx) || 1, kb: 1.1, pierce: true, sound: 'hit' }); t.vy = 11; t.grounded = false; } };
  return p;
}
// ---------- traps: a cart trap under a flower, dripstone in a pit ----------
function cartTrap8(c, o) { const t = Object.assign({ k: 'cart', c, x: XC(c), y: groundTop(c), on: true, t: 0 }, o || {}); (G.traps8 = G.traps8 || []).push(t); return t; }
function trapTick8() {
  for (const t of G.traps8 || []) { if (!t.on) continue; const v = G.players.find(q => q.alive && !q.gone && !q.npc && q.team === 1 && !q.sprite && Math.abs(q.x - t.x) < 40 && Math.abs(q.y - t.y - 36) < 60); if (v || t.fire) { t.on = false; SFX.play('fuse', { x: t.x, vol: 0.9 }); G.floats.push({ x: t.x, y: t.y + 40, v: 0, label: 'click', t: 0, col: '#ff8a5a' }); for (let i = 0; i < 3; i++) later(14 + i * 9, () => explode(t.x + (i - 1) * 34, t.y + 6, { power: 3.4, breaks: false, mult: 1, src: G.hero, spare: q => q.human || q.team !== 1 })); if (t.hit) t.hit(v); } }
}
// ---------- Riptide III: only in water, and it throws you ----------
const specRip8 = () => special('i:trident', 'RIPTIDE', -1, 46, p => { if (!p.fluid) { toast('Riptide only works in water', 1200); return false; } const k = p.key, dx = (k.right ? 1 : 0) - (k.left ? 1 : 0) || (k.jump ? 0 : facingS(p)), up = k.jump ? 1 : 0; p.kvx = dx * (up ? 11 : 17); p.rip8 = up ? 26 : 12; p.riv8 = up ? 12 : 3; p.vy = p.riv8; p.fallH = p.y; SFX.play('riptide', { x: p.x, vol: 0.9 }); for (let i = 0; i < 18; i++) addPart({ x: p.x + (rnd() - 0.5) * 30, y: p.y + (rnd() - 0.5) * 50, vx: -dx * 3 + (rnd() - 0.5) * 2, vy: -1 + rnd() * 2, tex: 'p:bubble', size: 5, life: 26 }); return true; });
function ep8Tick() {
  if (!G.ep8) return; for (const p of G.vills8 || []) if (p.life8) p.life8(); for (const p of G.gol8 || []) if (p.life8) p.life8(); if (G.traps8) trapTick8(); const h = G.hero; if (h && h.rip8 > 0) { h.rip8--; h.vy = Math.max(h.vy, h.riv8); h.fallH = h.y; }
}
function ep8Clear() { G.vills8 = []; G.gol8 = []; G.traps8 = []; }
function draw8Front() { if (!G.ep8) return; const g = R.g, s = R.s; for (const t of G.traps8 || []) if (t.on && !t.hide) { const w = 16 * s; spr('b:red_tulip', SX(t.x) - w, SY(t.y) - w * 2, w * 2, w * 2); } }
