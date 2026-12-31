// ===== EPISODE 23 MECHANICS: cobwebs, op loot boxes, Speed II, the Invisible Mafia =====
// ---------- cobwebs ----------
// Its own key (3): it never changes your slot, it puts a cobweb where the nearest enemy is, or where they are about to be.
// A web works like Minecraft's: whoever is inside (you too) crawls at a quarter speed, falls very slowly and builds up no fall distance.
// A sword cuts it in two hits. Pearls get you out.
const WEB = { cd: 36, life: 60 * 9, range: 9, lead: 10, hp: 2, slow: 0.25, up: 1.1, fall: 0.9 };
const webAt = (c, r) => G.webs.find(w => w.c === c && w.r === r);
function putWeb(c, r, by, life) {
  if (!inGrid(c, r) || solidAt(c, r) || webAt(c, r)) return false;
  G.webs.push({ c, r, by: by || null, t: 0, life: life || WEB.life, hp: WEB.hp });
  SFX.play('webplace', { x: colX(c), vol: 1 });
  if (level('pBreak') !== 'off') for (let i = 0; i < 5; i++) addPart({ x: colX(c) + (rnd() - 0.5) * 26, y: rowY(r) + (rnd() - 0.5) * 26, vx: (rnd() - 0.5) * 1.5, vy: rnd() * 1.2, tex: 'b:cobweb', sub: true, size: 3, life: 18, g: 0.05 });
  return true;
}
function websOn(p, pad) {
  if (!G.webs.length) return [];
  const m = pad || 0, x0 = p.x - CFG.halfW + 3 - m, x1 = p.x + CFG.halfW - 3 + m, y0 = p.y - CFG.halfH + 2, y1 = p.y + CFG.halfH - 2;
  return G.webs.filter(w => { const wx = X0 + w.c * T32, wy = Y0 + w.r * T32; return x1 > wx && x0 < wx + T32 && y1 > wy && y0 < wy + T32; });
}
function hitWeb(w, n) {
  if (w.hitT != null && G.tick - w.hitT < 16) return; w.hitT = G.tick;     // several people swinging at once do not cut it at once
  w.hp -= n || 1; w.shake = 8;
  for (let i = 0; i < 6; i++) addPart({ x: colX(w.c) + (rnd() - 0.5) * 24, y: rowY(w.r) + (rnd() - 0.5) * 24, vx: (rnd() - 0.5) * 3, vy: 1 + rnd() * 2, tex: 'b:cobweb', sub: true, size: 3, life: 20, g: 0.2 });
  if (w.hp <= 0) { w.dead = true; SFX.play('webbreak', { x: colX(w.c), vol: 0.8 }); }
  else SFX.play('webplace', { x: colX(w.c), vol: 0.5, rate: 1.3 });
}
// a sword swing cuts the webs you are stuck in, or the ones right in front of you
// how long a bot is stuck before it starts cutting: better players do it sooner (0.5 to 1.2 s)
const webNeed = p => Math.round(75 - 45 * Math.min(1, p.bot.D.skill));
function cutWebs(p) {
  if (VS.sim) return false;
  if (G.tick - (p.webCutT == null ? -99 : p.webCutT) < (p.human || p.twin ? 20 : 36) && p.webCutT <= G.tick) return false;    // clicking faster does not cut faster (a sword breaks a web in 0.4 s)
  if (!p.human && !p.twin && p.webT < webNeed(p)) return false;                       // stuck first: they fight on for a moment, then cut themselves out
  const on = websOn(p); if (on.length) { p.webCutT = G.tick; on.forEach(w => hitWeb(w)); return true; }
  return false;
}
// where will they be in n ticks? walks the target's own motion forward through the world (same gravity, drag and walls)
function predictPos(e, n) {
  let x = e.x, y = e.y, vy = e.vy, kv = e.kvx, lv = e.lvx, g = e.grounded;
  const walk = e.webT > 0 ? 0 : e.glide ? e.vx : e.vx * 1;
  for (let i = 0; i < n; i++) {
    const nx = x + walk + kv + lv; kv *= CFG.kb.decay; lv *= CFG.lunge.decay;
    const c = cellC(nx + Math.sign(nx - x) * CFG.halfW), r = cellR(y - CFG.halfH + 6);
    if (!(solidAt(c, r) && solidAt(c, r + 1))) x = nx;
    if (e.glide) { y += vy; continue; }
    if (!g) {
      vy = Math.max(-(e.slowFall > 0 ? CFG.slowFall.maxFall : CFG.maxFall), vy - (e.slowFall > 0 ? CFG.slowFall.grav : CFG.gravity));
      const ny = y + vy, fr = cellR(ny - CFG.halfH);
      if (vy < 0 && solidAt(cellC(x), fr)) { y = Y0 + (fr + 1) * T32 + CFG.halfH; g = true; } else y = ny;
    } else if (!solidAt(cellC(x), cellR(y - CFG.halfH - 2))) { g = false; vy = 0; }
  }
  return { x, y };
}
function webTarget(p) {
  let best = null, bs = Infinity;
  for (const e of enemiesOf(p)) {
    if (!e.alive || e.npc) continue;
    const d = Math.hypot(e.x - p.x, e.y - p.y); if (d > WEB.range * T32) continue;
    const sc = d + ((e.x - p.x) * facingS(p) < -T32 ? 2.5 * T32 : 0) + (e.webT > 0 ? 3 * T32 : 0) - (e.restock || e.eat >= 0 ? 2 * T32 : 0);
    if (sc < bs) { bs = sc; best = e; }
  }
  return best;
}
function placeWeb(p) {
  if (VS.sim) return false;                                                                    // the host puts it
  if (p.cd.web > 0) return false;
  if ((p.human || p.twin) && p.webs <= 0) { toastFor(p, 'Out of cobwebs'); return false; }
  const e = webTarget(p);
  let c, r;
  if (e) {
    const q = predictPos(e, e.webT > 0 ? 0 : !e.grounded && e.vy < 0 ? 14 : WEB.lead);
    c = cellC(q.x); r = cellR(q.y - CFG.halfH + 6);
    if (!e.glide) for (let k = 0; k < 4 && !solidAt(c, r - 1) && e.grounded; k++) r--;         // a web sits on the ground in front of a runner
    if (webAt(c, r)) r++;                                                                       // already webbed: put one at their head too
    if (solidAt(c, r) && !solidAt(c, r + 1)) r++;
  } else {
    const s = facingS(p); c = cellC(p.x + s * 2.2 * T32); r = cellR(p.y - CFG.halfH + 6);
    if (solidAt(c, r) && !solidAt(c, r + 1)) r++;
  }
  if (!putWeb(c, r, p)) {                                                                       // that spot is taken: the nearest free one, away from yourself if possible
    const s = facingS(p), hc = cellC(p.x), hr = cellR(p.y - CFG.halfH + 6); let ok = false;
    for (const [x, y] of [[c, r + 1], [c, r + 2], [c + s, r], [c - s, r], [c, r - 1], [hc + s * 2, hr], [hc + s * 2, hr + 1], [hc + s, hr], [hc + s, hr + 1], [hc - s, hr], [hc, hr]]) if (!ok && putWeb(x, y, p)) ok = true;
    if (!ok) return false;
  }
  p.cd.web = WEB.cd; p.swing = Math.max(p.swing, 8); if (p.human || p.twin) p.webs--;
  p.stats.webs = (p.stats.webs || 0) + 1;
  return true;
}
function updateWebs() {
  const L = G.flags && G.flags.later; if (L && L.length) for (const q of L.splice(0)) { if (G.tick >= q.at) q.fn(); else L.push(q); }
  for (const w of G.webs) { w.t++; if (w.shake > 0) w.shake--; if (w.t > w.life && w.life > 0) w.dead = true; if (solidAt(w.c, w.r)) w.dead = true; }
  if (G.webs.some(w => w.dead)) G.webs = G.webs.filter(w => !w.dead);
}
function drawWebs() {
  for (const w of G.webs) {
    const rc = cellRect(w.c, w.r), j = w.shake > 0 ? (w.shake % 2 ? 2 : -2) : 0;
    R.g.globalAlpha = w.life > 0 && w.life - w.t < 60 ? 0.35 + 0.6 * (w.life - w.t) / 60 : 0.95;
    spr('b:cobweb', rc[0] + j, rc[1], rc[2], rc[3]);
  }
  R.g.globalAlpha = 1;
}

// ---------- op loot boxes: place a shulker box, restock from it, pick it back up ----------
const BOX = { t: 66, botT: 84, cd: 150 };
function startRestock(p) {
  if (VS.sim) return;
  if (p.restock || p.boxes <= 0 || p.cd.box > 0 || p.eat >= 0) { if (p.human && p.boxes <= 0) toastFor(p, 'No op loot boxes left'); return; }
  if (!p.grounded) { if (p.human) toastFor(p, 'Land first, then open the box'); return; }
  p.restock = { t: 0, need: p.boxT || (p.human ? BOX.t : BOX.botT), tex: p.tbox && p.tbox.length ? BOX9[p.tbox[p.boxSel]].tex : null, x: p.x + facingS(p) * 26, y: p.y - CFG.halfH };
  p.aim = null; SFX.play('boxopen', { x: p.x, vol: 0.9 });
}
function restockTick(p) {
  const s = p.restock; if (!s) return false; if (VS.sim) return true;
  if (!p.alive || p.hurtT < 2) {
    p.restock = null; p.cd.box = BOX.cd; SFX.play('boxclose', { x: p.x, vol: 0.7 });
    if (p.human && p.alive) toastFor(p, 'Restock interrupted! Get some space first', 1600); return false;
  }
  s.t++;
  if (s.t % 22 === 11) SFX.play('drink', { x: p.x, vol: 0.5 });
  if (s.t < s.need) return true;
  p.restock = null; p.boxes--; p.cd.box = 60;
  SFX.play('boxclose', { x: p.x, vol: 0.9 }); SFX.play('equip1', { x: p.x, vol: 0.7 });
  if (p.tbox) { p.health = Math.min(p.maxH, p.health + 2); p.regenN = 4; p.regenT = 40; p.abs = Math.max(p.abs, 2); fxSparkle(p.x, p.y, [150, 220, 255], 14); towerOpen(p); return false; }   // the tower: what is written on the box, not a refill
  const M = p.kitMax;                                                      // duels: back to what you started the round with
  const worn = p.wearsDown, me = p.human || p.twin; if (worn || me) repairAll(p);              // every piece, the broken ones too
  if (M) { p.totems = Math.max(p.totems, M.totems); p.gaps = Math.max(p.gaps, M.gaps); if (me) { p.webs = Math.max(p.webs, M.webs); p.rockets = Math.max(p.rockets, M.rockets); toastFor(p, worn ? 'Restocked, armor repaired' : 'Restocked', 1300); } if (!p.human) chat(p.name + ' restocked', p.nameColor); }
  else if (p.human) { p.totems = Math.max(p.totems, 3); p.gaps = Math.max(p.gaps, 10); p.webs = 64; p.rockets = Math.max(p.rockets, 4); if (p.spd > 1) p.speedT = 60 * 480; toast('Restocked: totems, apples, cobwebs, armor, Speed II', 1800); }
  else { p.gaps = Math.max(p.gaps, 2); }
  p.health = Math.min(p.maxH, p.health + (me ? 2 : p.maxH * 0.45)); p.regenN = 4; p.regenT = 40; p.abs = Math.max(p.abs, 2);
  fxSparkle(p.x, p.y, [150, 220, 255], 14);
  if (p.ct) { p.ct.n = p.ct.max; p.ct.said = 0; }
  if (p.onRestock) p.onRestock(p);
  return false;
}
function drawRestock(p, x) {
  const g = R.g, s = R.s, q = p.restock, w = 26 * s;
  spr(q.tex || 'i:shulker_box', SX(q.x) - w / 2, SY(q.y) - w, w, w);
  const pr = q.t / q.need, ry = SY(q.y + CFG.spriteH) - 12 * s;
  g.lineWidth = 4 * s; g.strokeStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(SX(x), ry, 8 * s, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#b58cff'; g.beginPath(); g.arc(SX(x), ry, 8 * s, -Math.PI / 2, -Math.PI / 2 + pr * Math.PI * 2); g.stroke();
}

// ---------- bots: getting out of webs, using them, and the golds' restocks ----------
// returns true when it took over this tick
function ep23Bot(b) {
  const br = b.bot, e = br.pick, K = b.key;
  if (b.webT > 0) {
    const need = webNeed(b);
    if (b.webT > need && b.webT % 14 === 0) { b.swing = Math.max(b.swing, 12); cutWebs(b); }
  }
  if (b.restock) {                                  // standing at the box
    b.key = {}; return true;
  }
  if (!e) return false;
  const dist = Math.abs(e.x - b.x);
  const low = b.kitMax ? b.totems <= 1 && b.health < b.maxH * (b.totems ? 0.38 : 0.6) : b.health < b.maxH * 0.38;   // duels: with totems to spare they fight on
  const bare = b.kitMax && b.gear && b.gear.d.filter(v => v > 0.1).length <= 2;   // half the armor gone or about to break: a restock repairs it
  if (b.boxes > 0 && b.team === 1 && (low || bare) && b.cd.box === 0 && b.eat < 0) {
    // gold trims carry restocks: they break away, put down a shulker box and heal. Any hit interrupts it.
    if (dist > 4.2 * T32 && b.grounded) { startRestock(b); b.key = {}; return true; }
    br.fleeT = (br.fleeT || 0) + 1;
    if (b.kitMax && br.fleeT === 12 && !b.noPearl && b.cd.pearl === 0) { const s = -Math.sign(e.x - b.x) || 1; throwPearl(b, s * Math.cos(0.6) * CFG.pearl.speed, Math.sin(0.6) * CFG.pearl.speed); }   // pearl out, then open the box
    if (br.fleeT < 150) { const N = {}; moveDir(-Math.sign(e.x - b.x) || 1, N); b.faceTo = 0; b.key = N; navigate(b, N); return true; }
    if (br.fleeT > 420) br.fleeT = 0;
  }
  if (b.webber && b.cd.web === 0 && dist < 6 * T32 && dist > 1.2 * T32 && !(e.webT > 0) && chance(b.webber)) { placeWeb(b); if (b.web9 != null && --b.web9 <= 0) b.webber = 0; b.cd.web = 200 + randInt(0, 160); }
  return false;
}
// creepers in the ruined prison: walk up, hiss, blow up
function creeperThink(b) {
  const K = {}; b.key = K; b.faceTo = 0;
  const e = G.hero; if (!e || !e.alive) return;
  const dx = e.x - b.x, d = Math.hypot(dx, e.y - b.y);
  if (b.fuse > 0) {
    b.fuse++; b.alpha = b.fuse % 10 < 5 ? 1 : 0.55;
    if (d > 4 * T32) { b.fuse = 0; b.alpha = 1; return; }
    if (b.fuse > 60) { b.fuse = 0; b.gone = true; b.alive = false; explode(b.x, b.y, { power: 2.4, breaks: false, mult: 0.8, sound: 'boom' }); }
    return;
  }
  if (d < 2 * T32) { b.fuse = 1; SFX.play('fuse', { x: b.x, vol: 0.8 }); return; }
  if (d < 9 * T32) { moveDir(Math.sign(dx), K); if (G.tick % 3 === 0) { K.left = K.right = false; } navigate(b, K); }
}
