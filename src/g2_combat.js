// ===== DAMAGE / HEALTH =====
// Minecraft's armor formula (armor points + toughness), then Protection's reduction. Each fighter has its own armor
// (Wemmbu's can break in chapter 1). Result in hearts.
function armorPoints(v) { return v.armorMat === 'none' ? 0 : CFG.armor.points * v.armor; }
function armorHearts(raw, v) {
  const a = v ? armorPoints(v) : CFG.armor.points, t = v && v.armor < 0.999 ? CFG.armor.tough * v.armor : CFG.armor.tough;
  const f = Math.min(20, Math.max(a / 5, a - raw / (2 + t / 4)));
  const epf = v && v.armorMat === 'none' ? 0 : CFG.armor.epf * (v ? v.armor : 1);
  return raw * (1 - f / 25) * (1 - Math.min(20, epf) / 25) / 2;
}
// how long a hit protects from the next one: a third of a second, so three hits a second, everywhere
const DUELIV = 20, hitIv = () => ST9.iv || DUELIV;
SwordAddon.immuneTicks = () => ST9.iv ? 0 : DUELIV;
// The story had two hits a second and strong spears. So that it stays as hard as it was, blows count for less there (measured over all episodes, by tier: stbal.js): what enemies do to you, by how good they are, and what you do to them.
const ST9 = { iv: 0, old: 0, foe: [.9, .9, .9, .85, .9], you: .97 };
const st9 = (v, a) => { if (G.mode !== 'play' || !a || a === v) return 1; if (a.human) return ST9.you; return a.team === 1 && a.bot && a.bot.D ? ST9.foe[Math.min(4, Math.floor((a.bot.D.skill || 0) * 5))] : 1; };
function hurt(v, hearts, attacker, o) {
  o = o || {};
  if (!v.alive || v.gone || v.npc || v.captured || hearts <= 0) return false;
  const over = v.invuln > 0 && v.invHit && o.smash && G.mode === 'duel';   // a smash goes through the short protection a smaller hit has left behind (never through a totem's)
  if (VS.sim) {   // the guest foresees his own hit: what it looks and feels like, and that it throws the other one back
    if (!attacker || v.invuln > 0 && !o.pierce && !over) return false; if (v.shield && v.shield.up && !o.stun && !(o.pierce && !o.crit) && (attacker.x - v.x) * facingS(v) >= -8) return false; if (o.sound !== 'none') SFX.play(o.sound || 'hit', { x: v.x, vol: 0.8 }); SFX.play('hurt', { x: v.x, vol: 0.5 }); if (G.settings.dmgNumbers) addFloat(v.x, v.y + 44, Math.round(hearts * attacker.dmgDealt * 10) / 10, o.crit);
    if (!o.noIframes) { v.invuln = hitIv(); v.invHit = true; } v.struck = true; if (o.dir) { v.kvx = o.dir * CFG.kb.x * (o.burst ? CFG.kb.burstX : 1) * (o.kb || 1); v.vy = CFG.kb.y * (o.burst ? CFG.kb.burstY : 1) * (o.kb || 1); v.grounded = false; fmHit(v); } return true;
  }
  if (v.invuln > 0 && !o.pierce && !over) return false;
  if (v.shield && shieldBlocks(v, attacker, o)) return false;
  if (G.mode !== 'play' && G.mode !== 'duel') return false;
  hearts *= v.dmgTaken * (attacker ? attacker.dmgDealt * (o.smash && attacker.smashMul || 1) : 1) * (o.smash ? 1 : st9(v, attacker));
  if (v.human && G.mode === 'play') hearts *= DIFF[G.settings.diff].taken;
  hearts = Math.round(hearts * 10) / 10;
  if (v.human && G.mode === 'play' && G.dir) { if (attacker && attacker.team === 1) hearts = Math.round(hearts * G.dir.mult * 10) / 10; G.dir.I += hearts; }
  const soak = Math.min(v.abs, hearts);
  v.abs -= soak; v.health -= hearts - soak;
  if (!o.noIframes) { v.invuln = hitIv(); v.invHit = true; }
  v.hurtT = 0; v.natT = 0;
  if (attacker) { attacker.stats.dealt += hearts; v.lastHitBy = attacker; } if (G.match && G.match.pr) prHurt(v, attacker, hearts, o); if (G.match && G.match.tower) hit9(v, attacker, hearts, o); funHurt(v, attacker, hearts, o);
  if (v.invis) v.revealT = 30;
  if (o.dir) {
    v.kvx = o.dir * CFG.kb.x * (o.burst ? CFG.kb.burstX : 1) * (o.kb || 1) * (v.kbMul || 1) * edgeKb(v, o.dir);
    v.vy = CFG.kb.y * (o.burst ? CFG.kb.burstY : 1) * (o.kb || 1); v.grounded = false;
    if (v.glide) stopGlide(v);
    if (v.human) v.hitFlash = 12;
    fmHit(v);
  }
  if (v.wearsDown) wearArmor(v, o.wear || 1);
  if (o.sound !== 'none') SFX.play(o.sound || 'hit', { x: v.x, vol: 0.8 }); SFX.play('hurt', { x: v.x, vol: 0.5 });
  if (G.settings.dmgNumbers) addFloat(v.x, v.y + 44, hearts, o.crit);
  if (v.health <= 0.001) {
    if (v.floorHP > 0 && !(v.popFirst && v.totems > 0)) { v.health = v.floorHP; v.abs = 0; if (v.onFloor) v.onFloor(v); }   // plot armour: story characters are not banned by stray hits
    else if (v.totems > 0) popTotem(v);
    else killPlayer(v, attacker, o.cause);
  } else if (v.floorHP > 0 && v.health <= v.floorHP && v.onFloor && !(v.popFirst && v.totems > 0)) v.onFloor(v);
  return true;
}
// armour durability: every hit wears it down, pieces break one by one (boots, helmet, leggings, chestplate)
const PIECES = [['boots', 3], ['helmet', 3], ['leggings', 6], ['chestplate', 8]];
function wearArmor(v, n) {
  if (v.gear) { wearGear(v, n); return; }
  if (v.armorMat === 'none' || v.armor <= 0) return;
  v.armorDur = (v.armorDur == null ? 1 : v.armorDur) - 0.045 * n * (v.wearRate || 1);
  // durability left decides how many pieces are still on
  const lost = v.armorDur <= 0.08 ? 4 : v.armorDur <= 0.3 ? 3 : v.armorDur <= 0.55 ? 2 : v.armorDur <= 0.78 ? 1 : 0;
  let pts = 20; for (let i = 0; i < lost; i++) pts -= PIECES[i][1];
  const before = v.armor; v.armor = pts / 20;
  if (v.armor < before - 0.001) {
    SFX.play('armorbreak', { x: v.x, vol: 1 });
    if (v.human) toastFor(v, 'Your ' + PIECES[lost - 1][0] + ' broke!');
    for (let i = 0; i < 12; i++) addPart({ x: v.x + (rnd() - 0.5) * 20, y: v.y + (rnd() - 0.5) * 40, vx: (rnd() - 0.5) * 3, vy: 1 + rnd() * 3, tex: 'b:netherite_block', sub: true, size: 3, life: 24, g: 0.25 });
  }
}
function regear(v) {
  v.armor = 1; v.armorDur = 1; SFX.play('equip1', { x: v.x, vol: 1 });
  fxSparkle(v.x, v.y, [200, 160, 255], 18);
}
function popTotem(p) {
  p.popTk = G.tick; p.totems--; p.health = CFG.totem.health; p.abs = CFG.totem.abs; p.invuln = CFG.totem.invuln; p.invHit = false;
  p.regenN = CFG.apple.regenPulses; p.regenT = CFG.apple.regenEvery; p.eat = -1; p.stats.pops++;
  if (p.invis) { p.invis = false; }   // a popped totem breaks invisibility
  SFX.play('totem', { x: p.x, vol: 1 }); fxTotem(p);
  if (p.human && G.dir) { G.dir.I += 8; G.dir.calm = 300; }
  if (!p.human && G.settings.dmgNumbers) G.floats.push({ x: p.x, y: p.y + 66, v: 0, label: p.totems > 0 ? 'Totem popped!  ' + p.totems + ' left' : 'Last totem popped!', t: -40, col: '#ffe27a', icon: 'i:totem_of_undying', big: 1 });
  if (p.onPop) p.onPop(p);
}
let lastWitherSnd = 0;
function killPlayer(p, by, cause) {
  p.health = 0; p.abs = 0; p.alive = false; p.eat = -1; p.aim = null; p.glide = false; p.deadT = 0;
  fxDeath(p); SFX.play('hurt', { x: p.x, vol: 1 });
  // on the Unstable SMP every ban is marked by the sound of a wither
  if (G.tick - lastWitherSnd > 25 || p.human || p.role === 'ally' || p.boss) { SFX.play('witherdeath', { x: p.x, vol: p.human || p.role === 'ally' ? 0.9 : 0.28 }); lastWitherSnd = G.tick; }
  if (by && by !== p) by.stats.kills++; funKill(p, by); coinKill(p, by);
  if (p.xpDrop && by && by.human) gainXP(by, p.xpDrop);
  if (p.gaps > 0 && p.dropApples !== false) { G.items.push({ x: p.x, y: p.y, px: p.x, py: p.y, vx: (rnd() - 0.5) * 3, vy: 5, count: Math.min(p.gaps, 2), age: 0 }); p.gaps = 0; }
  if (p.dropTotem && rnd() < p.dropTotem && p.team === 1) G.items.push({ x: p.x, y: p.y, px: p.x, py: p.y, vx: (rnd() - 0.5) * 3, vy: 6, count: 1, kind: 'totem', age: 0 });
  if (false) G.items.push({ x: p.x, y: p.y, px: p.x, py: p.y, vx: (rnd() - 0.5) * 3, vy: 5, count: 1, kind: 'food', age: 0 });
  if (G.mode === 'duel') duelDeath(p);
  else if (p.human) heroDied(p, by, cause);
}
// ---------- dropped items: golden apples and food ----------
const DROP = { life: 60 * 25, pickup: 28, grav: 0.4 };
function updateItems() {
  for (const it of G.items) {
    it.age++; it.px = it.x; it.py = it.y;
    it.vy = Math.max(-12, it.vy - DROP.grav); it.x += it.vx; it.vx *= 0.95;
    const ny = it.y + it.vy;
    if (it.vy < 0 && solidAt(cellC(it.x), cellR(ny - 6))) { it.y = Y0 + (cellR(ny - 6) + 1) * T32 + 6; it.vy = 0; it.vx *= 0.5; } else it.y = ny;
    if (it.y < Y0 - 300) it.dead = true;
    if (it.age > 20) for (const q of G.players) {
      if (!q.alive || q.gone || q.npc || (q.team !== 0 && G.mode !== 'duel') || Math.abs(q.x - it.x) > DROP.pickup || Math.abs(q.y - it.y) > CFG.halfH + 10) continue;
      if (it.kind === 'totem') { if (!q.human) continue; q.totems++; SFX.play('equip', { x: it.x, vol: 0.7 }); if (G.settings.dmgNumbers) G.floats.push({ x: it.x, y: it.y + 20, v: 0, label: '+totem', t: 0, icon: 'i:totem_of_undying' }); }
      else if (it.kind === 'food') { if (!q.human) continue; q.food = Math.min(20, q.food + 6); SFX.play('burp', { x: it.x, vol: 0.6 }); if (G.settings.dmgNumbers) G.floats.push({ x: it.x, y: it.y + 20, v: 0, label: '+food', t: 0, icon: 'i:bread' }); }
      else { q.gaps += it.count; SFX.play('click', { x: it.x, vol: 0.7 }); if (G.settings.dmgNumbers) G.floats.push({ x: it.x, y: it.y + 20, v: 0, label: '+' + it.count, t: 0 }); }
      fxSparkle(it.x, it.y, [255, 215, 90], 10); it.dead = true;
      break;
    }
    if (it.age > DROP.life) it.dead = true;
  }
  G.items = G.items.filter(it => !it.dead);
}
function timers(p) {
  for (const k in p.cd) if (p.cd[k] > 0) p.cd[k]--;
  if (p.invuln > 0) p.invuln--;
  p.hurtT++;
  if (p.swapT > 0) p.swapT--; if (p.swapResetT > 0) p.swapResetT--;
  if (p.tapT > 0) p.tapT--; if (p.bufUse > 0) p.bufUse--;
  if (p.landGrace > 0) p.landGrace--;
  if (p.swing > 0) p.swing--; if (p.swingSweep > 0) p.swingSweep--; if (p.spearAnim > 0) p.spearAnim--; if (p.lungeFx > 0) p.lungeFx--; if (p.swapGlow > 0) p.swapGlow--;
  if (p.revealT > 0) p.revealT--;
  if (p.slowFall > 0) p.slowFall--;
  if (p.speedT > 0) p.speedT--;
  envTick(p);
  if (p.ghost && p.alive && G.tick % 5 === (p.id % 5) && level('pHit') !== 'off') addPart({ x: p.x + (rnd() - 0.5) * 30, y: p.y + (rnd() - 0.5) * 60, vy: 0.5, tex: 'p:effect_' + randInt(0, 7), tint: [246, 246, 246], size: 3.4, life: 28, fade: true });
  if (!p.alive) { p.deadT++; return; }
  // wither effect from the blue skulls: half a heart every 40 ticks, cannot kill below half a heart
  if (p.witherT > 0) { p.witherT--; if (++p.witherTick >= 40) { p.witherTick = 0; if (p.health > 1) { p.health -= 0.5; p.hurtT = 0; SFX.play('hurt', { x: p.x, vol: 0.4 }); } } }
  // hunger (only the hero tracks food): regenerate only while food is high, starve when it is empty
  if (false) {
    if (p.food <= 0) {
      if (++p.starveT >= CFG.food.starveEvery) { p.starveT = 0; if (p.health > 1) { p.health -= 0.5; p.hurtT = 0; SFX.play('hurt', { x: p.x, vol: 0.5 }); } }
    } else p.starveT = 0;
  }
  const canRegen = true;
  if (canRegen && p.health < p.maxH && p.hurtT > CFG.natRegen.delay && p.witherT <= 0) {
    if (++p.natT >= CFG.natRegen.every) { p.natT = 0; p.health = Math.min(p.maxH, p.health + CFG.natRegen.amt); if (p.human && G.mode === 'play') p.food = Math.max(0, p.food - 0.3); }
  } else p.natT = 0;
  if (p.regenN > 0 && --p.regenT <= 0) { p.health = Math.min(p.maxH, p.health + CFG.apple.regenAmt); p.regenN--; p.regenT = CFG.apple.regenEvery; }
  if (p.invis && G.tick % 7 === (p.id % 7) && level('pHit') !== 'off') addPart({ x: p.x + (rnd() - 0.5) * 24, y: p.y + (rnd() - 0.5) * 50, vy: 0.6, tex: 'p:effect_' + randInt(0, 7), tint: [127, 131, 146], size: 3.2, life: 26, fade: true });
}

// ===== ITEMS & ACTIONS =====
const maceCharge = p => 1 - p.cd.mace / CFG.mace.cd;
function selectSlot(p, i) {
  if (p.slot === i || p.eat >= 0) return;
  p.prevSlot = p.slot; p.slot = i; p.swapT = CFG.swap.grace;
  if (i === 0 && p.swapResetT === 0 && p.cd.mace > 0) { p.cd.mace = 0; p.swapResetT = CFG.swap.resetCd; }
  if (p.human && !VS.sim) paintTouchIcons();
}
function actions(p) {
  const k = p.key, pk = p.prev, ed = a => k[a] && !pk[a];
  if (!p.alive || p.gone || !fightOn() || p.npc || p.captured) { p.aim = null; return; }
  if (p.kit === 'archer') { archerActions(p); return; }
  if (p.kit === 'cart' && p.bot) { cartActions(p); return; }
  if (p.kit === 'sword') { swordActions(p); return; }
  if (p.jam) { if (p.human && (ed('eat') || ed('wind') || ed('lunge') || ed('jump') || ed('vpearl') || ed('fpearl'))) toast('You are packed in. You can only push and hit the chests', 1600); return; }
  if (p.human) { if (p.eatOn && p.eat < 0) SFX.cut('eat', 0.08); p.eatOn = p.eat >= 0; }
  if (p.noMace && !p.axe && p.slot === 0) p.slot = 1;                                  // no mace: always the sword
  for (let i = 0; i < SLOTS.length; i++) if (ed('s' + (i + 1))) { if (i === 0 && p.noMace && !p.axe) { if (p.human) toastFor(p, 'You have no mace right now', 1200); } else selectSlot(p, i); }
  if (ed('web') && webOk(p)) placeWeb(p);
  if (k.xp && p.gear && p.human && p.xp != null) mend(p);
  if (p.restock) { if (restockTick(p)) return; }
  { const mv = (k.right ? 1 : 0) - (k.left ? 1 : 0), m = SwordAddon.tick(p, mv, p.eat < 0 && !p.glide, facingS(p)); p.spdMul = SLOTS[p.slot] === 'sword' ? m : 1; }
  // elytra: jump in mid-air opens or closes the wings. Eating goes on in flight: steer, open the wings, use a rocket
  if (p.elytra && ed('jump') && !p.grounded && p.prevAir) { if (p.glide) stopGlide(p); else startGlide(p); }
  p.prevAir = !p.grounded;
  if (ed('rocket')) useRocket(p);
  if (p.eat >= 0) {
    if (++p.eat >= CFG.apple.eat) finishApple(p);
    return;
  }
  if ((p.human || p.twin) && G.restockOn && (ed('box') || (ed('orbital') && !orbOn(p)))) { startRestock(p); if (p.restock) return; }
  else if ((p.human || p.twin) && ed('orbital')) callOrbital(p);
  if (ed('eat')) { startApple(p); if (p.eat >= 0) return; }
  if (ed('wind')) { if (p.glide) stopGlide(p); windJump(p); }
  if (ed('lunge')) lunge(p);
  if (ed('vpearl')) vertPearlKey(p);
  if (ed('fpearl')) autoPearl(p, 0);
  if (k.apearl) {
    if (!p.aim && !pk.apearl && p.cd.pearl === 0) p.aim = { a: 0, d: 1 };
    else if (p.aim) { p.aim.a += p.aim.d * CFG.pearl.aimSpeed; if (p.aim.a >= Math.PI) { p.aim.a = Math.PI; p.aim.d = -1; } if (p.aim.a <= 0) { p.aim.a = 0; p.aim.d = 1; } }
  } else if (p.aim) { const a = p.aim.a; p.aim = null; throwPearl(p, facingS(p) * Math.cos(a) * CFG.pearl.speed, Math.sin(a) * CFG.pearl.speed); }
  const it = SLOTS[p.slot];
  if (it === 'mace' && p.axe) { if (ed('use')) axeSwing(p); }
  else if (it === 'mace') {
    if (ed('use')) { p.bufUse = p.grounded ? 10 : 60; if (p.glide) stopGlide(p); }
    if (p.bufUse > 0 && maceCharge(p) >= CFG.mace.minCharge) {
      const tgt = other(p);
      const wait = !p.grounded && p.bufUse > 1 && !(tgt && maceReach(p, tgt, p.prevSlot === 1 && p.swapT > 0));
      if (!wait) { swingMace(p); p.bufUse = 0; }
    }
  } else if (it === 'sword') {
    if (ed('use')) { if (p.glide) stopGlide(p); swordAttack(p); }
  }
  if (p.spearLunge > 0) { p.spearLunge--; if (!p.lungeHit) spearLungeHit(p); }
}
function startApple(p) {
  if (p.gaps <= 0 || p.eat >= 0) return;
  if (p.health >= p.maxH && p.abs >= CFG.apple.abs) return;
  p.eat = 0; p.aim = null; SFX.play('eat', { x: p.x, vol: 0.7 });
}
function finishApple(p) {
  p.eat = -1; p.gaps--; p.stats.gaps++;
  p.health = Math.min(p.maxH, p.health + CFG.apple.instant);
  p.regenN = CFG.apple.regenPulses; p.regenT = CFG.apple.regenEvery; p.abs = p.foodTex ? p.abs : Math.max(p.abs, CFG.apple.abs);
  p.food = Math.min(20, p.food + CFG.apple.food);
  fxSparkle(p.x, p.y + 10, [255, 215, 90], 10);
  if (p.human) SFX.play('burp', { x: p.x, vol: 0.5 });
}
// ---------- mace ----------
function smashBonus(b) { return b <= 3 ? 4 * b : b <= 8 ? 12 + 2 * (b - 3) : 22 + (b - 8); }
function fallBlocks(p) { return Math.max(0, (p.fallH - p.y) / T32); }
function maceDamage(p, charge, v) {
  let fb = fallBlocks(p), air = !p.grounded && p.vy < 0;
  if (!air && p.landGrace > 0) { fb = p.landFall; air = true; }
  const smash = air && fb > (p.minFall || CFG.mace.minFall) && p.slowFall <= 0;
  const raw = (CFG.mace.raw + (smash ? smashBonus(fb) : 0)) * charge;
  return { hearts: Math.round(armorHearts(raw, v) * 10) / 10, smash, fb, raw };
}
// falling momentum (CFG.fall). In the story only the one you steer has it: the enemies there were made for the fight without it
const fmHas = p => G.mode !== 'play' || p.human, fmFast = p => p.grounded || p.glide || !fmHas(p) ? 0 : Math.max(0, -p.vy - CFG.fall.from);
const fmMace = p => Math.min(CFG.fall.maceMax, fmFast(p) * CFG.fall.mace), fmSword = p => Math.min(CFG.fall.swordMax, fmFast(p) * CFG.fall.sword);
const fmFrom = (a, t) => t.y > a.y + 40 ? fmSword(t) : 0;   // so much less does a reach at him, who comes down on him
function fmHit(p) { if (!fmHas(p)) p.fallH = p.y; }         // hit in the air: the height for the smash stays, as in Minecraft
function maceReach(a, v, borrow) {
  if (!v || !v.alive || v.gone) return false;
  const air = !a.grounded || a.landGrace > 0, r = Math.max(borrow ? CFG.swap.reach : 0, air ? CFG.mace.airRange + (a.y > v.y ? fmMace(a) : 0) : CFG.mace.range);
  const dx = v.x - a.x, dy = v.y - a.y;
  if (!air && (facingS(a) > 0 ? dx < -8 : dx > 8)) return false;
  return dx * dx + dy * dy <= r * r;
}
function swingMace(p) {
  cutWebs(p);
  const charge = maceCharge(p);
  const borrow = p.prevSlot === 1 && p.swapT > 0;
  p.cd.mace = CFG.mace.cd; p.swing = 18;
  const md0 = maceDamage(p, charge, null);
  p.swingSmash = md0.smash;
  if (borrow) p.swapT = 0;
  const burst = md0.smash && (G.mode === 'duel' || charge >= CFG.mace.burstCharge);   // duels: every smash that lands launches you, as in Minecraft
  const big = md0.fb >= 5;
  let any = false;
  if (!md0.smash) SFX.play('sweep', { x: p.x, vol: 0.35 });
  for (const t of enemiesOf(p)) {
    if (!maceReach(p, t, borrow)) continue;
    const md = maceDamage(p, charge, t);
    const dir = Math.sign(t.x - p.x) || facingS(p);
    if (!hurt(t, md.hearts, p, { dir, burst, smash: md.smash, crit: md.smash, wear: md.smash ? 2 : 1, stun: md.smash, sound: md.smash ? (big ? 'smashheavy' : t.grounded ? 'smash' : 'smashair') : 'hit' })) continue;
    any = true; p.stats.maceHits++; if (p.fireAspect && !t.fireRes) t.burnT = 200;
    if (md.smash) { p.stats.smashes++; p.lastFb = md.fb; p.stats.best = Math.max(p.stats.best, md.hearts); fxSmash(t, md.fb); shake(Math.min(12, 3 + md.fb)); }
    else { fxHit(t, false); shake(2); }
  }
  if (!any) return;
  if (borrow) { fxSparkle(p.x, p.y, [255, 215, 60], 10); p.swapGlow = 22; }
  if (burst) { p.vy = p.bounce || CFG.mace.bounce; p.fallH = p.y; p.grounded = false; fxWind(p.x, p.y - CFG.halfH); SFX.play('wind', { x: p.x, vol: 0.6 }); }
}
// ---------- spear ----------
function speedOf(p) { return Math.hypot(p.vx + p.kvx + p.lvx, p.vy); }
function relSpeed(p, e) { return Math.hypot((p.vx + p.kvx + p.lvx) - (e.vx + e.kvx + e.lvx), p.vy - e.vy); }
const spearSpeed = (p, tgt) => { const t = tgt || other(p); return t && t !== p ? relSpeed(p, t) : speedOf(p); };
function spearHearts(p, tgt) { const s = spearSpeed(p, tgt); if (!ST9.old) return Math.max(.2, Math.round(Math.min(CFG.spear.duelMax, s * CFG.spear.duel) * 10) / 10); return Math.max(1, Math.round(Math.min(CFG.spear.maxHP, s * CFG.spear.mult))) / 2; }
function spearReach(a, v) {
  if (!v || !v.alive || v.gone) return false;
  const dx = v.x - a.x, dy = v.y - a.y;
  if (facingS(a) > 0 ? dx < -8 : dx > 8) return false;
  return dx * dx + dy * dy <= CFG.spear.reach * CFG.spear.reach;
}
function spearLungeHit(p) {
  let e = null;
  for (const t of enemiesOf(p)) if (spearReach(p, t) && (!e || Math.abs(t.x - p.x) < Math.abs(e.x - p.x))) e = t;
  if (!e) return;
  const h = spearHearts(p, e), fast = spearSpeed(p, e) >= CFG.spear.fast; p.lungeFast = fast;
  p.lungeHit = true;
  if (!hurt(e, h, p, { dir: Math.sign(e.x - p.x) || facingS(p), crit: fast, sound: 'spearhit' })) return;
  p.spearAnim = 16; p.stats.jabs++;
  fxHit(e, fast); shake(fast ? 3 : 1.5);
}
function lunge(p) {
  if (G.old && !G.spear) { blockOff(p); return; }                                      // nor spears
  if (p.cd.lunge > 0) return;
  if (p.glide) stopGlide(p);
  p.cd.lunge = CFG.lunge.cd;
  const air = !p.grounded;
  p.lvx = facingS(p) * (air ? CFG.lunge.air : CFG.lunge.ground); p.kvx = 0;
  if (air) p.vy *= 0.5;
  p.lungeFx = 20; p.stats.lunges++;
  if (p.human && G.mode === 'play') p.food = Math.max(0, p.food - 0.05);
  // C (lunge) is the spear: it is pulled out for the lunge and its jab hits whatever is in front
  p.spearLunge = CFG.spear.active; p.lungeHit = false; spearLungeHit(p);
  SFX.play('lunge', { x: p.x, vol: 0.7 });
}
function windJump(p) {
  if (G.old && !G.wind6) { towerUp(p); return; }                                       // 1.20 has no wind charges: up on obsidian
  if (p.cd.wind > 0) return;
  if (p.windN != null) { if (p.windN <= 0) { if (p.human) toastFor(p, 'No wind charges left', 900); return; } p.windN--; }   // a counted supply
  p.cd.wind = CFG.wind.cd; p.swAir = 0;
  const blocks = CFG.wind.minBlocks + vsDie(p) * (CFG.wind.maxBlocks - CFG.wind.minBlocks);
  p.vy = Math.sqrt(2 * (p.slowFall > 0 ? CFG.slowFall.grav : CFG.gravity) * blocks * T32); p.grounded = false; p.fallH = p.y;
  if (p.human && G.mode === 'play') p.food = Math.max(0, p.food - 0.1);
  SFX.play('windthrow', { x: p.x, vol: 0.5 }); SFX.play('wind', { x: p.x, vol: 0.9 });
  fxWind(p.x, p.y - CFG.halfH + 4);
}
// ---------- ender pearls ----------
function teleport(p, x, feetY) {
  if (W.t9) [x, feetY] = in9(x, feetY);                                      // in the tower nobody gets out through the walls
  p.x = clamp(x, -XLIM, XLIM); p.y = Math.min(TOP - 20, feetY + CFG.halfH);
  // landed inside something: out by the shortest way. Under a ceiling that is down or sideways, not up through the rock
  if (touchingSolid(p)) { const x0 = p.x, y0 = p.y; let ok = false; for (let d = 2; d <= 230 && !ok; d += 2) for (const [a, b] of [[0, 1], [0, -1], [-1, 0], [1, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) { p.x = clamp(x0 + a * d, -XLIM, XLIM); p.y = y0 + b * d; if (!touchingSolid(p)) { ok = true; break; } } if (!ok && p.safeAt) { p.x = p.safeAt[0]; p.y = p.safeAt[1]; } }
  p.vx = 0; p.vy = 0; p.kvx = 0; p.lvx = 0; p.grounded = false; p.fallH = p.y; p.px = p.x; p.py = p.y; p.glide = false;
  if (p.foodTex) SFX.play('burp', { x: p.x, vol: 0.5 }); else { fxPearl(p.x, p.y); SFX.play('pearlland', { x: p.x, vol: 0.7 }); }
}
const noPearls = p => { if (p.noPearls && p.human) toastFor(p, 'You have no ender pearls here', 1000); return !!p.noPearls; };   // the prison: they take everything away
function throwPearl(p, vx, vy) {
  if (noPearls(p)) return false;
  if (p.cd.pearl > 0) return false;
  p.cd.pearl = CFG.pearl.cd; p.stats.pearls++;
  G.proj.push({ k: 'pearl', o: p, x: p.x, y: p.y + 14, px: p.x, py: p.y + 14, vx, vy, g: CFG.pearl.grav, age: 0 });
  SFX.play('pearlthrow', { x: p.x, vol: 0.6 });
  return true;
}
function vertPearlKey(p) {
  if (p.tapT > 0 && G.proj.some(q => q.k === 'vpearl' && q.o === p)) {
    G.proj.push({ k: 'wc', o: p, x: p.x, y: p.y + 14, px: p.x, py: p.y + 14, vx: 0, vy: CFG.pearl.wcSpeed, g: CFG.pearl.wcGrav, age: 0 });
    p.tapT = 0; SFX.play('windthrow', { x: p.x, vol: 0.5 });
    return;
  }
  if (p.cd.pearl > 0 || noPearls(p)) return;
  p.cd.pearl = CFG.pearl.cd; p.tapT = CFG.pearl.tapWindow; p.stats.pearls++;
  G.proj.push({ k: 'vpearl', o: p, x: p.x, y: p.y + 14, px: p.x, py: p.y + 14, vx: 0, vy: CFG.pearl.vSpeed, g: CFG.pearl.vGrav, age: 0 });
  SFX.play('pearlthrow', { x: p.x, vol: 0.6 });
}
function autoPearl(p, err) {
  if (p.cd.pearl > 0 || noPearls(p)) return false;
  const e = other(p); if (!e || !e.alive) return false;
  const dx = e.x - p.x; let dy = e.y - (p.y + 14);
  if (dx) p.dir = dx > 0 ? 90 : -90;
  const t = Math.hypot(dx, dy) / CFG.pearl.speed;
  dy += 0.5 * CFG.pearl.grav * t * t;
  const ang = Math.atan2(dy, dx) + (err || 0);
  return throwPearl(p, Math.cos(ang) * CFG.pearl.speed, Math.sin(ang) * CFG.pearl.speed);
}
function hitsBody(x0, y0, x1, y1, e, pad) {
  if (!e.alive || e.gone) return false;
  const b = bodyBox(e); b[0] -= pad; b[1] -= pad; b[2] += pad; b[3] += pad;
  for (let i = 0; i <= 8; i++) { const t = i / 8, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return true; }
  return false;
}

// ===== FLOWTIVES'S KIT: a netherite sword and a bow with tipped arrows of Slow Falling =====
function archerActions(p) {
  if (p.restock && restockTick(p)) return;
  const k = p.key, ed = a => k[a] && !p.prev[a];
  p.spdMul = SwordAddon.tick(p, (k.right ? 1 : 0) - (k.left ? 1 : 0), p.eat < 0, facingS(p));
  if (p.eat >= 0) { if (++p.eat >= CFG.apple.eat) finishApple(p); return; }
  if (ed('eat')) { startApple(p); if (p.eat >= 0) return; }
  if (ed('wind')) windJump(p);
  if (ed('fpearl')) autoPearl(p, 0);
  if (k.shoot) { p.bowDraw = Math.min(30, p.bowDraw + 1); }
  else if (p.bowDraw > 0) { if (p.bowDraw >= 16 && p.cd.bow === 0) shootArrow(p, p.bowAim || 0); p.bowDraw = 0; }
  if (ed('use')) swordAttack(p);
}
function shootArrow(p, ang) {
  p.cd.bow = CFG.bow.cd;
  const s = facingS(p), sp = CFG.bow.speed;
  G.proj.push({ k: 'arrow', o: p, x: p.x + s * 14, y: p.y + 12, px: p.x, py: p.y + 12, vx: s * Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: CFG.bow.grav, age: 0, slow: !!p.slowArrows });
  SFX.play('bow', { x: p.x, vol: 0.8 });
}
// angle that lands an arrow on a target (lower arc); null when out of range
function arrowAngle(p, t) {
  const dx = Math.abs(t.x - p.x), dy = (t.y + 6) - (p.y + 12), v = CFG.bow.speed, g = CFG.bow.grav;
  const disc = v * v * v * v - g * (g * dx * dx + 2 * dy * v * v);
  if (disc < 0) return null;
  return Math.atan2(v * v - Math.sqrt(disc), g * dx);
}

// ===== EXPLOSIONS, ORBITAL STRIKES AND WITHER CANNONS =====
// line of sight through solid blocks: obsidian roofs shelter NULL from orbital fire
function shielded(x0, y0, x1, y1) {
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 10);
  for (let i = 1; i < n; i++) { const t = i / n, c = cellC(x0 + (x1 - x0) * t), r = cellR(y0 + (y1 - y0) * t); if (solidAt(c, r) && inGrid(c, r)) return true; }
  return false;
}
function explode(x, y, o) {
  SFX.cut('fuse', 0.05);
  const power = o.power || 4, rad = power * 0.9 * T32;
  SFX.play(o.sound || 'boom', { x, vol: o.vol || 0.9 });
  shake(o.shake != null ? o.shake : Math.min(14, power * 2.5));
  // break blocks (TNT cannot break obsidian; blue wither skulls can, but never bedrock)
  if (o.breaks !== false) {
    const br = (o.breakRad || power * 0.55), c0 = cellC(x), r0 = cellR(y);
    for (let dc = -Math.ceil(br); dc <= Math.ceil(br); dc++) for (let dr = -Math.ceil(br); dr <= Math.ceil(br); dr++) {
      if (dc * dc + dr * dr > br * br + rnd() * 1.5) continue;
      const c = c0 + dc, r = r0 + dr; if (!inGrid(c, r)) continue;
      const id = W.grid[idx(c, r)]; if (!id) { if (o.burnBg && W.bg[idx(c, r)] && rnd() < 0.6) W.bg[idx(c, r)] = 0; continue; }
      const d = BL[id]; if (d.bedrock || (d.hard && !o.breaksHard) || W.protect && W.protect(c, r)) continue;
      W.grid[idx(c, r)] = 0; if (W.deco[idx(c, r + 1)]) W.deco[idx(c, r + 1)] = 0;
      if (rnd() < 0.35 && level('pBreak') !== 'off') addPart({ x: colX(c), y: rowY(r), vx: (rnd() - 0.5) * 6, vy: 2 + rnd() * 5, tex: d.tex, sub: true, size: 3 + rnd() * 2, life: 26, g: 0.35 });
    }
  }
  for (const p of G.players) {
    if (!p.alive || p.gone || p.npc) continue;
    if (o.spare && o.spare(p)) continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d > rad) continue;
    let k = 1 - d / rad;
    if (shielded(x, y, p.x, p.y)) k *= 0.12;
    const raw = (k * k + k) / 2 * 7 * power + 1;
    const hearts = Math.round(armorHearts(raw, p) * 10) / 10 * (o.mult == null ? 1 : o.mult);
    if (hearts < 0.2) continue;
    hurt(p, hearts, o.src || null, { dir: Math.sign(p.x - x) || 1, kb: 0.6 + k, sound: 'hit', pierce: !!o.pierce, cause: o.cause || 'explosion', noIframes: true });
    if (o.wither) p.witherT = Math.max(p.witherT, 200);
  }
  fxExplosion(x, y, power);
}
// Wemmbu's orbital strike: TNT rains onto the ground ahead, aimed at the closest group of enemies
const orbOn = p => p.orb9 != null ? p.orb9 : G.orbitalOn;   // in the tower everybody has his own
function callOrbital(p) {
  if (VS.sim) return;
  if (G.special) { useSpecial(p); return; }
  if (!orbOn(p)) { if (!G.old) toastFor(p, G.orbitalMsg || 'You have no orbital cannon to call on.'); return; }
  if (p.orbitals === 0) { toastFor(p, 'No orbital strikes left'); return; }
  if (p.cd.orbital > 0) { toastFor(p, 'The cannons are still reloading'); return; }
  if (p.orbitals > 0 && p.orbitals < INF) p.orbitals--;                    // duels: a set number of them
  const s = facingS(p), foes = enemiesOf(p).filter(q => q.alive && !q.gone && (q.x - p.x) * s > 2 * T32 && Math.abs(q.x - p.x) < 30 * T32);
  let tx = p.x + s * 12 * T32;
  if (foes.length) { foes.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)); tx = foes[0].x + s * T32; }
  p.cd.orbital = G.orbitalCd || 600;
  G.strikes.push({ x: tx, t: 0, n: 0, total: 9, by: p });
  SFX.play('levelup', { vol: 0.5, rate: 0.6 });
  toastFor(p, 'Orbital strike incoming');
}
function updateStrikes() {
  for (const s of G.strikes) {
    s.t++;
    if (s.t === 16) {
      // rings around the target: the centre, then pairs at 2, 4, 6 and 8 blocks out, two layers high
      const rings = [0, 2, 4, 6, 8];
      for (const r of rings) for (const sgn of r ? [-1, 1] : [1]) for (let layer = 0; layer < 2; layer++) {
        const x = s.x + sgn * r * T32, y = (roof9() || TOP - 30) - layer * 40; if (roof9() && (x < XC(T9.a) - 8 || x > XC(T9.b) + 8)) continue;
        G.proj.push({ k: 'tnt', o: s.by, x, y, px: x, py: y, vx: 0, vy: -32, g: 0.7, age: 0, fuse: 220 });
        s.n++;
      }
      SFX.play('fuse', { x: s.x, vol: 0.6 });
    }
    if (s.t > 400) s.dead = true;
  }
  G.strikes = G.strikes.filter(s => !s.dead);
}
// NULL's Orbital Wither Cannons: blue skulls fall toward a spot, shown by a red marker first
function fireSkull(tx, o) {
  o = o || {};
  const sx = o.sx != null ? o.sx : tx + (o.from || (rnd() < 0.5 ? -1 : 1)) * (200 + rnd() * 500), sy = o.sy != null ? o.sy : Math.min(TOP - 20, (o.ty || surfaceY(tx)) + 900 + rnd() * 200);
  const ty = o.ty != null ? o.ty : surfaceY(tx, o.fromY);
  const d = Math.hypot(tx - sx, ty - sy), sp = o.speed || 11;
  G.proj.push({ k: 'skull', o: o.src || null, x: sx, y: sy, px: sx, py: sy, vx: (tx - sx) / d * sp, vy: (ty - sy) / d * sp, g: 0, age: 0, tx, ty, blue: o.blue !== false, power: o.power || 2.2 });
  if (rnd() < 0.5) SFX.play('withershoot', { x: tx, vol: 0.35 });
}
function witherStrike(tx, o) {
  o = o || {};
  const n = o.n || 16, R = (o.r || 9) * T32, cy = TOP - 90, sp = o.speed || 24, spread = o.spread || 1.5;
  for (let i = 0; i < n; i++) {
    const th = Math.PI * (i + 0.5) / n;                         // across the dome, left to right
    const sx = tx + Math.cos(th) * R * 0.5, sy = cy + Math.sin(th) * R * 0.35;
    const gx = tx + Math.cos(th) * R * spread * (0.85 + rnd() * 0.3);
    const ty = o.ground ? o.ground(gx) : surfaceY(gx);
    const d = Math.hypot(gx - sx, ty - sy);
    G.proj.push({ k: 'skull', o: o.src || null, x: sx, y: sy, px: sx, py: sy, vx: (gx - sx) / d * sp, vy: (ty - sy) / d * sp, g: 0, age: 0, tx: gx, ty, blue: true, power: o.power || 2, delay: 36 + (i % 4) * 3 });
  }
  SFX.play('withershoot', { x: tx, vol: 0.9 }); SFX.play('witherspawn', { x: tx, vol: 0.25 });
}
// the shulker tracker's bullets: purely visual, they fly off toward a far point
function fireBullet(x, y, tx, ty) { G.proj.push({ k: 'bullet', o: null, x, y, px: x, py: y, vx: 0, vy: 0, g: 0, age: 0, tx, ty }); SFX.play('shulker', { x, vol: 0.7 }); }

// guest: only what the guest of a friend duel has thrown (true), only the rest (false), or everything
function updateProj(guest) {
  for (const q of G.proj) {
    if (q.dead || guest != null && (!!q.o && q.o.vs === 1) !== guest) continue;
    q.age++; q.px = q.x; q.py = q.y;
    if (q.k === 'bullet') {
      const dx = q.tx - q.x, dy = q.ty - q.y, d = Math.hypot(dx, dy);
      const sp = Math.min(14, 3 + q.age * 0.2); q.vx += (dx / d * sp - q.vx) * 0.08; q.vy += (dy / d * sp - q.vy) * 0.08 + Math.sin(q.age * 0.3) * 0.3;
      q.x += q.vx; q.y += q.vy;
      if (q.age % 3 === 0) addPart({ x: q.x, y: q.y, tex: 'p:spark_' + randInt(0, 7), tint: [255, 255, 200], size: 3, life: 18, fade: true });
      if (d < 20 || q.age > 400) q.dead = true;
      continue;
    }
    if (q.delay > 0) { q.delay--; if (q.delay % 6 === 0) addPart({ x: q.x, y: q.y, tex: 'p:soul_' + randInt(0, 10), size: 6, life: 14, fade: true }); continue; }
    q.x += q.vx; q.y += q.vy; q.vy -= q.g;
    if (q.k === 'tnt') for (let yy = q.py; yy > q.y; yy -= 14) if (inGrid(cellC(q.x), cellR(yy)) && solidAt(cellC(q.x), cellR(yy))) { q.y = yy; break; }   // fast: do not skip through a thin roof
    const o = q.o;
    if (q.k === 'tnt' || q.k === 'skull') {
      const c = cellC(q.x), r = cellR(q.y);
      const hitP = G.players.find(p => p.alive && !p.gone && !p.npc && (q.k === 'skull' ? p !== o : true) && hitsBody(q.px, q.py, q.x, q.y, p, 4) && (q.k !== 'tnt' || p.team !== (o && o.team)));
      // blue skulls punch through whatever is above their mark; they only burst near the ground they were aimed at
      const armed = q.k !== 'skull' || q.ty == null || q.y < q.ty + 6 * T32;
      if (hitP || (armed && inGrid(c, r) && solidAt(c, r)) || q.y < Y0 - 200) {
        if (q.y > Y0 - 150) {
          if (q.k === 'tnt') explode(q.x, q.y, { power: 3.4, src: o, sound: 'boom', cause: 'orbital', spare: p => p === o ? Math.abs(p.x - q.x) > T32 * 4 : !!VS.co && !!o && p.team === o.team });
          else explode(q.x, q.y, { power: q.power, breaksHard: true, wither: q.blue, sound: 'boom', vol: 0.55, shake: 4, cause: 'wither', src: o, burnBg: true });
        }
        q.dead = true;
      }
      if (q.k === 'skull' && q.age % 2 === 0 && level('pHit') !== 'off') addPart({ x: q.x, y: q.y, tex: 'p:big_smoke_' + randInt(0, 4), size: 5, life: 16, fade: true, g: -0.02 });
      continue;
    }
    if (!o || !o.alive || o.gone || (G.mode !== 'play' && G.mode !== 'duel')) { q.dead = true; continue; }
    if (q.k === 'arrow') {
      const e = q.age >= 2 ? enemiesOf(o).find(t => hitsBody(q.px, q.py, q.x, q.y, t, 6)) : null;
      if (e) {
        if (hurt(e, armorHearts(CFG.bow.raw * Math.min(1.4, Math.hypot(q.vx, q.vy) / CFG.bow.speed), e), o, { dir: Math.sign(q.vx) || 1, kb: 0.5, sound: 'arrowhit', wear: 1.5 })) {
          if (q.poison6 && e.human) e.poisonT = Math.max(e.poisonT || 0, 100);
          if (q.slow) { e.slowFall = Math.max(e.slowFall, 60 * 7); if (e.glide) stopGlide(e); if (e.human) toastFor(e, 'Slow Falling: you cannot smash for a few seconds'); }
          fxHit(e, false);
        }
        q.dead = true; continue;
      }
      const c = cellC(q.x), r = cellR(q.y);
      if (q.age > 240 || r < -2 || (inGrid(c, r) && solidAt(c, r))) { q.dead = true; if (inGrid(c, r) && solidAt(c, r)) SFX.play('arrowhit', { x: q.x, vol: 0.3 }); }
      continue;
    }
    if (q.k === 'wc') {
      const vp = G.proj.find(v => v.k === 'vpearl' && v.o === o && !v.dead && Math.abs(v.x - q.x) < T32 && q.y >= v.y - CFG.pearl.catchDist);
      if (vp) {
        const cy = (q.y + vp.y) / 2;
        teleport(o, q.x, cy); fxWind(q.x, cy); SFX.play('wind', { x: q.x, vol: 0.8 });
        o.stats.catches++; q.dead = vp.dead = true; if (G.match && G.match.pr) prCaught(o, cy); continue;
      }
      if (q.vy < -4 || cellR(q.y) >= CFG.ROWS || solidAt(cellC(q.x), cellR(q.y))) { fxWind(q.x, q.y); q.dead = true; }
      continue;
    }
    const e = q.age >= CFG.pearl.arm ? enemiesOf(o).find(t => hitsBody(q.px, q.py, q.x, q.y, t, CFG.pearl.pad)) : null;
    if (e) { teleport(o, e.x, e.y - CFG.halfH); q.dead = true; continue; }
    const c = cellC(q.x), r = cellR(q.y);
    if (c < 0 || c >= CFG.COLS || r >= CFG.ROWS || q.y < Y0 - 300) { q.dead = true; continue; }
    if (solidAt(c, r)) {
      let lx = q.px, ly = q.py;
      for (let i = 1; i <= 8; i++) { const t = i / 8, x = q.px + (q.x - q.px) * t, y = q.py + (q.y - q.py) * t; if (solidAt(cellC(x), cellR(y))) break; lx = x; ly = y; }
      teleport(o, lx, ly - 2); q.dead = true; if (G.match && G.match.pr) prTele(o, lx);
    }
  }
  G.proj = G.proj.filter(q => !q.dead);
}
function simPearl(p, vx, vy, n) {
  let x = p.x, y = p.y + 14; const pts = [];
  for (let i = 0; i < n; i++) { x += vx; y += vy; vy -= CFG.pearl.grav; pts.push([x, y]); if (solidAt(cellC(x), cellR(y)) || enemiesOf(p).some(t => hitsBody(x, y, x, y, t, CFG.pearl.pad))) break; }
  return pts;
}
// falling into the void bans you (the End, the edge of the world)
function voidCheck(p) {
  if (!p.alive || p.gone || !W.voidBelow || p.y > Y0 - 260) return;
  if (p.floorHP > 0 || p.npc) { const sx = p.safeX != null ? p.safeX : 0; placeFighter(p, sx); p.invuln = 60; return; }
  if (p.human && G.mode === 'play' && G.cine && p.safeAt) { p.x = p.safeAt[0]; p.y = p.safeAt[1]; p.vx = p.vy = p.kvx = 0; p.invuln = 60; return; }   // a cutscene never drops you
  if (p.human && G.mode === 'play' && voidSave(p)) return;
  p.totems = 0; killPlayer(p, p.lastHitBy, 'void');
}

// ===== SWORD FIGHTERS (eggchan, NULL soldiers, bandits, Cinderrest, Emma, the OG players) and Wemmbu on slot 2: 1.8 rules =====
// kbV: this engine's gravity is stronger than Minecraft's, so a 0.4 hop is scaled to reach the same height (about 1.1 blocks)
SwordAddon.setup({ tps: CFG.TPS, blockPx: T32, eye: 23, halfW: CFG.halfW, halfH: CFG.halfH, yUp: true, sword: 'netherite', sharpness: 5,
  armor: { points: CFG.armor.points, tough: CFG.armor.tough, epf: CFG.armor.epf }, kbV: 16.2 });
// the engine, as the addon's accessor
const SW_A = {
  x: p => p.x, y: p => p.y, vx: p => p.kvx, vy: p => p.vy,
  setV(p, vx, vy) { p.kvx = vx * (p.kbMul || 1) * edgeKb(p, vx); p.vy = vy; if (vy > 0) { p.grounded = false; p.swAir = 26; } fmHit(p); if (p.glide && vy > 0) stopGlide(p); },
  grounded: p => p.grounded, facing: p => facingS(p),
  alive: p => p.alive && !p.gone && !p.npc && !p.captured,
  slow(p) { p.lvx *= 0.6; }, late: (a, t) => fmFrom(a, t),
  hurt(v, hearts, a, info) {
    if (info.fresh) { if (v.glide) stopGlide(v); return hurt(v, hearts, a, { crit: info.crit, sound: 'none', wear: 0.75 }); }
    // inside the damage cooldown: only the extra over the last hit, no knockback, no new cooldown
    if (v.invuln > CFG.iframes) return false;
    return hurt(v, hearts, a, { crit: info.crit, sound: 'none', pierce: true, noIframes: true, wear: 0.5 });
  },
};
// sword click by anyone (sword fighters, and Wemmbu/mace fighters on slot 2). 1.8 has no attack sounds: you hear the hurt sound
function swordAttack(p) {
  if (p.disarm17) { if (p.swing < 10) p.swing = 18; return; }   // the escape room: nothing in your hands
  if (p.swing < 10) p.swing = 18;                                         // the arm only starts again after half a swing
  p.swingSweep = 0;
  cutWebs(p);
  const r = SwordAddon.attack(p, enemiesOf(p), SW_A);
  if (!r || r.blocked) return r;
  const v = r.victim;
  if (r.crit) SFX.play('crit', { x: v.x, vol: 0.5 });
  fxHit(v, r.crit); fxMagic(v);
  shake(r.crit ? 2.4 : r.sprintKB ? 1.8 : 1);
  return r;
}
function fxMagic(v) {
  if (level('pHit') === 'off') return;
  for (let i = 0; i < 6; i++) { const a = rnd() * Math.PI * 2, sp = 1 + rnd() * 2; addPart({ x: v.x, y: v.y + 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp + 1, tex: 'p:enchanted_hit', tint: [111, 208, 255], size: 3, life: 12 + randInt(0, 8), drag: 0.86, g: 0.05 }); }
}
function swordActions(p) {
  if (p.human && p.gear && p.xp != null && p.key.xp) mend(p);
  if (p.restock && restockTick(p)) return;
  const k = p.key, ed = a => k[a] && !p.prev[a];
  const dir = (k.right ? 1 : 0) - (k.left ? 1 : 0);
  p.spdMul = SwordAddon.tick(p, dir, p.eat < 0, facingS(p));    // HOOK 1
  if (p.eat >= 0) { if (++p.eat >= CFG.apple.eat) finishApple(p); return; }
  if (ed('eat')) { startApple(p); if (p.eat >= 0) return; }
  if (ed('wind')) windJump(p);                                    // only to get over walls
  if (ed('fpearl')) autoPearl(p, 0);
  if (ed('use')) swordAttack(p);                                  // HOOK 3
}
