// ===== BOTS (Mace PvP's brain: tiers set skill, playstyles set habits) =====
const TIERS = [
  { id: 'lt5', name: 'LT5', skill: 0.12, focus: 0.12 }, { id: 'ht5', name: 'HT5', skill: 0.2, focus: 0.2 },
  { id: 'lt4', name: 'LT4', skill: 0.42, focus: 0.42 }, { id: 'ht4', name: 'HT4', skill: 0.48, focus: 0.5 },
  { id: 'lt3', name: 'LT3', skill: 0.55, focus: 0.58 }, { id: 'ht3', name: 'HT3', skill: 0.62, focus: 0.66 },
  { id: 'lt2', name: 'LT2', skill: 0.85, focus: 0.7 }, { id: 'ht2', name: 'HT2', skill: 0.9, focus: 0.72 },
  { id: 'lt1', name: 'LT1', skill: 0.95, focus: 0.74 }, { id: 'ht1', name: 'HT1', skill: 1.5, focus: 0.95 },
];
function skillParams(k) {
  const q = Math.min(1, k * 0.92 + (k > 1 ? 0.08 : 0)), p15 = Math.pow(Math.min(k, 1.15), 1.5);
  return { skill: q, stars: k < 0.3 ? 1 : k < 0.6 ? 2 : k < 0.8 ? 4 : 6, react: Math.max(0, Math.round(12 * (1 - k))),
    pearl: 0.022 * q * q, apple: 0.35 + 0.3 * q, appleCd: Math.round(320 - 170 * q), dodge: 0.5 * q, mace: 0.22 * p15,
    lunge: 0.11 * p15, wind: 0.06 * p15, catchC: 0.55 * q * q, diveWind: 0.55 * q, smash: 0.8 + 0.3 * k,
    catchDive: q < 0.3 ? 0 : 0.035 * Math.pow(Math.min(k, 1.2), 3), punish: k >= 0.9,
    mobility: k >= 0.9 ? Math.min(1.5, 1 + (k - 0.9) * 1.0) : 0 };
}
const DIFFS = TIERS.map(t => Object.assign({ id: t.id, name: t.name, focus: t.focus }, skillParams(t.skill)));
const STYLES = [
  { id: 'allround', name: 'All-rounder' },
  { id: 'diver', name: 'Mace Diver', mul: { mace: 2.5 }, min: { mace: 0.06, diveWind: 0.75, wind: 0.015 } },
  { id: 'sky', name: 'Sky Catcher', mul: { mace: 0.5 }, min: { catchDive: 0.02, catchC: 0.75, pearl: 0.006 }, punish: true },
  { id: 'lancer', name: 'Lancer', mul: { mace: 0.1, lunge: 1.5 }, min: { lunge: 0.03 }, airLunge: 0.04, spearOnly: true },
  { id: 'swapper', name: 'Swapper', min: { lunge: 0.03 }, swap: true },
  { id: 'phantom', name: 'Pearl Phantom', mul: { pearl: 3 }, min: { pearl: 0.012, lunge: 0.03 }, hitRun: 0.25 },
  { id: 'turtle', name: 'Turtle', add: { apple: 0.12 }, min: { catchDive: 0.012, catchC: 0.6 }, kite: 2.2, punish: true },
];
const SKILL_KEYS = ['skill', 'stars', 'react', 'focus', 'dodge', 'smash', 'appleCd', 'mobility'];
const HABITS = ['mace', 'lunge', 'wind', 'pearl', 'catchDive', 'airLunge'];
const STYLE_AGGR = { allround: 0.965, diver: 0.959, sky: 0.917, lancer: 0.997, swapper: 1.046, phantom: 1.053, turtle: 1.091 };
const MOB = { dodge: 1, run: 0, threat: 1, gap: 1, weave: 1, punish: 1, chase: 1, combo: 1 };
// tier index after the difficulty shift (enemies only)
function tierFor(id, shift) { const i = TIERS.findIndex(t => t.id === id); return TIERS[clamp(i + (shift || 0), 0, TIERS.length - 1)].id; }
function makeBot(styleId, diffId) {
  const St = STYLES.find(x => x.id === styleId) || pick(STYLES), Df = DIFFS.find(x => x.id === diffId) || DIFFS[4];
  const D = Object.assign({}, Df, { style: St.id, styleName: St.name, name: Df.name });
  for (const k in St.mul || {}) D[k] = (D[k] || 0) * St.mul[k];
  for (const k in St.min || {}) D[k] = Math.max(D[k] || 0, St.min[k] * Df.skill);
  for (const k in St.add || {}) D[k] = (D[k] || 0) + St.add[k];
  D.apple = Math.min(0.85, D.apple);
  D.airLunge = (St.airLunge || 0) * Df.skill; D.hitRun = (St.hitRun || 0) * Df.skill;
  for (const k of HABITS) D[k] = (D[k] || 0) * (STYLE_AGGR[St.id] || 1);
  for (const k of SKILL_KEYS) D[k] = Df[k];
  D.swap = !!St.swap; D.spearOnly = !!St.spearOnly; D.kite = St.kite || 0; D.punish = !!(Df.punish || St.punish);
  return D;
}
function mkBrain(D, o) { return Object.assign({ D, appleCd: 0, lastDealt: 0, runT: 0, hist: [], dive: false, diveT: 0, catchT: 0, dodgeT: 0, dodgeDir: 0, threatPrev: false, stuck: 0, lastX: 0, ai: 'fight' }, o || {}); }
const chance = p => rnd() < p;
function botTick(b) {
  if (!b.alive || b.gone) { b.key = {}; return; }
  if (b.bot.ai === 'idle' && !b.npc && !b.actor && b.team === 1) b.bot.ai = b.kit === 'archer' ? 'archer' : 'fight';
  if (b.actor || b.npc || b.captured || b.bot.ai === 'idle') { b.key = {}; b.faceTo = b.lookAt ? Math.sign(b.lookAt.x - b.x) || b.faceTo : b.faceTo; return; }
  if (b.brain23) { b.brain23(); return; }
  if (b.bot.ai === 'creeper') { creeperThink(b); return; }
  b.bot.pick = pickTarget(b);
  if (b.twin) { twinThink(b); return; }   // the placement test (g3c)
  if (G.mode === 'duel' && b.bot.pick && b.bot.ai === 'fight' && airEvade(b, b.bot.pick)) return;   // somebody is up there with a mace (g3d)
  if (ep23Bot(b)) return;
  if (b.bot.ai === 'archer') { archerThink(b); return; }
  if (b.kit === 'cart' && b.bot.pick) { cartThink(b); return; }
  if (b.kit === 'sword' && b.bot.pick) { swordThink(b); if (b.shield) shieldThink(b); return; }
  if (b.shield) b.shield.up = false;
  if (!b.bot.pick) { followThink(b); return; }
  botThink(b);
  const D = b.bot.D;
  if (rnd() > D.focus) { b.key.use = false; if (!D.mobility) b.key.lunge = false; }
}
// allies with nobody to fight: stay near Wemmbu (or a set spot)
function followThink(b) {
  const K = {}; b.key = K; b.faceTo = 0;
  const lead = b.bot.follow || G.hero;
  if (!lead || !lead.alive) return;
  const tx = b.bot.hold != null ? b.bot.hold : G.mode === 'duel' ? lead.x + (Math.sign(b.x - lead.x) || 1) * (b.bot.gap || 8) * T32 : lead.x - facingS(lead) * (b.bot.gap || 2.5) * T32;
  const d = tx - b.x;
  if (Math.abs(d) > T32 * 1.2) moveDir(Math.sign(d), K);
  else b.faceTo = Math.sign(lead.x - b.x) || 1;
  if (!b.noPearl && Math.abs(d) > 18 * T32 && b.cd.pearl === 0 && b.bot.hold == null) { b.dir = d > 0 ? 90 : -90; throwPearl(b, Math.sign(d) * Math.cos(0.5) * CFG.pearl.speed, Math.sin(0.5) * CFG.pearl.speed); }
  if (b.health < b.maxH * 0.5 && b.gaps > 0 && b.eat < 0 && b.bot.appleCd <= 0) { K.eat = true; b.bot.appleCd = 300; }
  if (b.bot.appleCd > 0) b.bot.appleCd--;
  navigate(b, K);
}
// Flowtives: keeps his distance, shoots tipped arrows of Slow Falling (especially at anyone flying or diving), swords you up close
function archerThink(b) {
  const K = {}; b.key = K;
  const br = b.bot, e = br.pick; if (!e) { followThink(b); return; }
  const dx = e.x - b.x, dist = Math.abs(dx), face = dx >= 0 ? 1 : -1;
  b.faceTo = face;
  if (br.appleCd > 0) br.appleCd--;
  if (b.eat >= 0) { moveDir(-face, K); navigate(b, K); return; }
  if (b.health < b.maxH * 0.45 && b.gaps > 0 && br.appleCd === 0 && dist > 4 * T32) { K.eat = true; br.appleCd = 420; return; }
  const air = !e.grounded && (e.y - surfaceY(e.x, e.y)) > 3 * T32;
  const ang = arrowAngle(b, e);
  if (!br.drawing && b.bowDraw === 0 && b.cd.bow === 0 && ang != null && dist > 2.5 * T32 && (air || e.glide || dist > 4 * T32) && b.eat < 0 && e.slowFall < 90) { K.shoot = true; b.bowAim = ang + (rnd() - 0.5) * 0.06 * (1.2 - br.D.skill); br.drawing = true; }
  if (br.drawing && b.bowDraw < 18) K.shoot = true; else br.drawing = false;
  // footwork: back off to 6-9 blocks, close in to sword when the target is grounded and spent
  const want = air || e.glide ? 7 : (maceCharge(e) < 0.5 || e.eat >= 0) ? 1.2 : 6;
  if (dist < want * T32 - T32) moveDir(-face, K); else if (dist > want * T32 + T32) moveDir(face, K);
  if (swReady(b) && !b.prev.use && SwordAddon.target(b, [e], SW_A) && chance(0.25 + 0.4 * br.D.skill)) K.use = true;
  if (dist < 2.2 * T32 && e.slot === 0 && maceCharge(e) > 0.8 && b.grounded && chance(0.04)) K.wind = true;
  if (dist > 14 * T32 && b.cd.pearl === 0 && chance(0.01)) K.fpearl = true;
  navigate(b, K);
}
function botThink(b) {
  const br = b.bot, D = br.D, e = br.pick, K = {};
  if (br.tgt !== e) { br.tgt = e; br.hist = []; }
  b.key = K; b.faceTo = 0;
  br.hist.push({ x: e.x, y: e.y }); if (br.hist.length > 32) br.hist.shift();
  if (!e.alive || !fightOn()) return;
  const seen = br.hist[Math.max(0, br.hist.length - 1 - (D.react || 0) * 2)];
  const dx = seen.x - b.x, dist = Math.abs(dx), face = dx >= 0 ? 1 : -1;
  b.faceTo = face;
  const want = s => { if (b.slot !== s) K['s' + (s + 1)] = true; };
  const T = T32;
  // an invisible target is hard to read: low tiers lose it until it is revealed
  if (e.invis && !e.revealT && D.skill < 0.8 && chance(0.6)) { moveDir(face, K); navigate(b, K); return; }
  if (br.catchT > 0 && --br.catchT === 0) K.vpearl = true;
  if (b.eat >= 0) {
    moveDir(-face, K);
    if (D.stars >= 4 && b.grounded && chance(D.stars >= 6 ? 0.06 : 0.03)) K.jump = true;
    navigate(b, K);
    return;
  }
  const hpF = b.health / b.maxH;
  if (br.appleCd > 0) br.appleCd--;
  const safe = D.mobility ? (dist > 3.5 * T || (hpF < 0.25 && b.cd.lunge > 0)) : (D.stars < 6 || dist > 3 * T || hpF < 0.4);
  if (b.gaps > 0 && hpF < D.apple && (b.regenN === 0 || hpF < 0.3) && br.appleCd === 0 && !br.dive) {
    if (safe) { K.eat = !b.prev.eat; if (K.eat) br.appleCd = D.appleCd; moveDir(-face, K); return; }
    moveDir(-face, K);
    if (D.mobility && b.cd.lunge === 0) { b.faceTo = -face; K.lunge = true; if (b.grounded && chance(0.3)) K.jump = true; }
    else if (b.grounded && b.cd.wind === 0 && chance(0.03)) K.wind = true;
    navigate(b, K); return;
  }
  // a story fighter's leash: some must hold a line (Firestar's last stand, Jaden covering the escape)
  if (br.leash) { const [l0, l1] = br.leash; if (b.x < l0) { moveDir(1, K); navigate(b, K); return; } if (b.x > l1) { moveDir(-1, K); navigate(b, K); return; } }
  if (G.items.length && !br.dive && G.mode === 'duel') {                      // apples of the fallen: in a duel anyone can grab them
    let it = null, bd = Infinity;
    for (const q of G.items) { const d = Math.abs(q.x - b.x); if (q.age > 20 && !q.kind && d < bd) { bd = d; it = q; } }
    if (it && bd < 10 * T && (bd < dist * 0.7 || hpF < 0.6)) { moveDir(Math.sign(it.x - b.x) || 1, K); navigate(b, K); return; }
  }
  const smashIn = D.mobility && !e.grounded && e.vy < -3 && e.y > b.y + T && dist < 3 * T && e.slot === 0;
  const threat = ((e.swing > 6 || e.spearLunge > 0) && dist < 4.2 * T) || smashIn;
  if (threat && MOB.dodge && !br.threatPrev && !br.dive && D.mobility && b.cd.lunge === 0 && rnd() < Math.min(0.95, 0.8 * D.mobility)) {
    b.faceTo = smashIn && rnd() < 0.5 ? face : -face; K.lunge = true; br.dodgeT = 6; br.dodgeDir = b.faceTo;
    if (b.grounded && rnd() < 0.5) K.jump = true;
    br.threatPrev = threat; navigate(b, K); return;
  }
  if (threat && !br.threatPrev && !br.dive && rnd() < D.dodge) {
    br.dodgeT = 20; br.dodgeDir = -face;
    if (b.grounded && rnd() < (D.stars >= 6 ? 0.9 : D.stars >= 4 ? 0.65 : 0.5)) K.jump = true;
    if (D.stars >= 6) {
      const r = rnd();
      if (b.cd.lunge === 0 && r < 0.4) { b.faceTo = -face; K.lunge = true; }
      else if (b.cd.wind === 0 && r < 0.65) K.wind = true;
      else if (b.cd.pearl === 0 && r < 0.8) startCatch(b, K);
    } else if (D.stars >= 4 && b.cd.lunge === 0 && rnd() < 0.25) { b.faceTo = -face; K.lunge = true; }
  }
  br.threatPrev = threat;
  if (br.dodgeT > 0) { br.dodgeT--; moveDir(br.dodgeDir, K); navigate(b, K); return; }
  if (b.stats.dealt > br.lastDealt + 0.01) {
    br.lastDealt = b.stats.dealt;
    if (D.hitRun && !br.dive && rnd() < D.hitRun) {
      br.runT = 30;
      if (b.cd.lunge === 0 && rnd() < 0.75) { b.faceTo = -face; K.lunge = true; }
      else if (b.cd.pearl === 0) { const a = 0.75; throwPearl(b, -face * Math.cos(a) * CFG.pearl.speed, Math.sin(a) * CFG.pearl.speed); }
    }
  }
  if (br.runT > 0) { br.runT--; moveDir(-face, K); navigate(b, K); return; }
  if (b.cd.pearl === 0 && D.catchDive && dist < 5 * T && br.catchT === 0 && !G.proj.some(q => q.o === b && q.k === 'vpearl') && !headBlocked(b) &&
      (chance(D.catchDive) || (D.punish && e.eat >= 0 && e.eat < 12))) {
    startCatch(b, K); br.dive = true; br.diveT = 0; want(0); navigate(b, K); return;
  }
  const setup = (D.stars >= 6 ? 12 : D.stars >= 4 ? 9 : D.stars >= 2 ? 7.5 : 6) * T;
  if (!br.dive && D.mace > 0 && dist < setup && chance(D.mace) && (b.grounded || (D.stars >= 6 && b.vy > -2))) {
    want(0);
    if (b.cd.wind === 0 && rnd() < 0.35 + 0.65 * D.diveWind) { K.wind = true; br.dive = true; br.diveT = 0; }   // a small jump cannot smash (1.5 blocks needed): it takes a wind charge
    else if (!b.grounded && fallBlocks(b) > 1.5) { br.dive = true; br.diveT = 0; }
    if (dist > 2 * T && b.cd.lunge === 0 && rnd() < (D.stars >= 6 ? 0.5 : D.stars >= 4 ? 0.25 : 0)) K.lunge = true;
  }
  if (br.dive) {
    br.diveT++;
    want(0);
    const catching = br.catchT > 0 || G.proj.some(q => q.o === b && (q.k === 'vpearl' || q.k === 'wc'));
    if (!catching && Math.abs(e.x - b.x) > 6) moveDir(Math.sign(e.x - b.x), K);
    if (catching) { navigate(b, K); return; }
    if (!b.grounded) {
      if (b.vy < 0 && b.slot === 0 && maceCharge(b) >= 0.75 && !b.prev.use && Math.hypot(e.x - b.x, e.y - b.y) < CFG.mace.airRange * D.smash) K.use = true;
    } else if (br.diveT > 8 && br.catchT === 0 && !G.proj.some(q => q.o === b && q.k !== 'pearl')) {
      if (maceReach(b, e, false) && maceCharge(b) >= 0.6 && !b.prev.use) K.use = true;
      br.dive = false;
    }
    if (br.diveT > 240) br.dive = false;
    navigate(b, K);
    return;
  }
  const melee = CFG.mace.range * 0.75;
  if (D.swap) {
    if (b.slot === 0 && b.prevSlot === 1 && b.swapT > 0 && maceCharge(b) >= 0.9 && maceReach(b, e, true) && !b.prev.use) { K.use = true; navigate(b, K); return; }
    if (b.slot === 1 && b.sw && b.sw.atkT < 20 && dist < 3.8 * T && (b.swapResetT === 0 || maceCharge(b) >= 0.9)) { want(0); moveDir(face, K); navigate(b, K); return; }
  }
  if (D.airLunge && !b.grounded && b.cd.lunge === 0 && dist < 3 * T && chance(D.airLunge)) K.lunge = true;
  if (D.kite && dist < D.kite * T && b.cd.lunge > 0 && !threat) { moveDir(-face, K); navigate(b, K); return; }
  if (dist > melee || D.spearOnly) {
    if (D.spearOnly) want(1); else if (dist > 4 * T) want(0);
    moveDir(face, K);
    if (b.cd.lunge === 0 && dist < 3.5 * T && rnd() < 0.02 + 0.1 * D.skill * D.skill * (D.spearOnly ? 1.5 : 1)) K.lunge = true;
    if (b.slot === 1 && swReady(b) && !b.prev.use && SwordAddon.target(b, [e], SW_A) && chance(0.3 + 0.6 * D.focus)) K.use = true;
  } else {
    // slot 2 is a sword: fight with it while the mace recharges (Sword Duels rules), back to the mace when it is ready
    const mc = maceCharge(b);
    if (b.slot === 1 && mc >= 0.9 && !D.spearOnly) want(0);
    else if (b.slot === 0 && mc < 0.5 && (D.stars >= 2 || D.swap) && chance(0.04 + 0.04 * D.stars)) want(1);
    if (b.slot === 0 && mc >= (D.stars >= 4 ? 0.9 : 0.6) && maceReach(b, e, false) && !b.prev.use && rnd() < 0.5 + D.stars * 0.08) K.use = true;
    else if (b.slot === 1 && swReady(b) && !b.prev.use && SwordAddon.target(b, [e], SW_A) && chance(0.3 + 0.6 * D.focus)) {
      K.use = true;
    }
    if (b.slot === 1 && b.sw && b.sw.lock && chance(D.focus)) K.left = K.right = false;   // W-tap so the next hit is a sprint hit
  }
  const lungeMax = (D.stars >= 6 ? 12 : D.stars >= 4 ? 9 : 7) * T;
  if (dist > melee && dist < lungeMax && b.cd.lunge === 0 && chance(D.lunge)) K.lunge = true;
  if (D.mobility) {
    const eLoaded = (e.slot === 0 && maceCharge(e) >= 0.7 && Math.abs(e.x - b.x) < CFG.mace.range * 1.25) || (e.slot === 1 && b.invuln === 0 && e.swing < 4 && Math.abs(e.x - b.x) < 2.9 * T);
    const opening = e.eat >= 0 || (e.slot === 0 && maceCharge(e) < 0.5) || e.cd.lunge > 2 || (e.invuln > 0 && e.invuln < 5);
    const fleeing = Math.sign(e.vx + e.kvx + e.lvx) === face && Math.abs(e.vx + e.kvx + e.lvx) > 2;
    if (MOB.combo && b.slot === 1 && b.lungeHit && b.cd.mace === 0) { want(0); }
    if (b.cd.lunge === 0 && !K.use && !K.lunge) {
      const spearIn = () => { b.faceTo = face; K.lunge = true; };
      if (MOB.punish && opening && dist < 4 * T && chance(0.3 * D.mobility)) spearIn();
      else if (MOB.chase && fleeing && dist > melee && dist < 9 * T && chance(0.2 * D.mobility)) spearIn();
      else if (eLoaded) { if (MOB.threat && chance(0.3 * D.mobility)) { b.faceTo = -face; K.lunge = true; br.dodgeT = 8; br.dodgeDir = -face; } }
      else if (MOB.gap && dist > melee * 1.4 && chance(0.08 * D.mobility)) { b.faceTo = face; K.lunge = true; }
      else if (MOB.weave && dist <= 5 * T && dist > melee * 0.6 && chance(0.05 * D.mobility)) { const out = rnd() < 0.25; b.faceTo = out ? -face : face; K.lunge = true; }
    }
  }
  if (D.wind > 0 && b.cd.wind === 0 && chance(D.wind)) {
    K.wind = true;
    if (dist < (D.stars >= 6 ? 8 : D.stars >= 4 ? 7 : 6) * T && rnd() < (D.stars >= 6 ? 0.55 : D.stars >= 4 ? 0.35 : 0.22)) { br.dive = true; br.diveT = 0; want(0); }
  }
  const wantP = (dist > 5 * T && chance(D.pearl)) || (D.stars >= 6 && hpF < 0.4 && chance(0.025)) || (D.stars >= 6 && dist > 8 * T && chance(0.01)) ||
    (D.stars === 4 && hpF < 0.3 && chance(0.01)) || (D.stars === 2 && hpF < 0.35 && chance(0.004));
  if (wantP && b.cd.pearl === 0) {
    let c = D.catchC;
    if (D.stars >= 6 && (dist > 6 * T || hpF < 0.45)) c = 0.8; else if (D.stars === 4 && (dist > 7 * T || hpF < 0.35)) c = 0.4; else if (D.stars === 2 && dist > 8 * T) c = 0.14;
    if (rnd() < c && !headBlocked(b)) { startCatch(b, K); if (D.stars >= 6 && rnd() < 0.45) { br.dive = true; br.diveT = 0; want(0); } }
    else autoPearl(b, (rnd() - 0.5) * (D.stars >= 6 ? 0.1 : 0.3));
  }
  navigate(b, K);
}
// a pearl catch straight up is pointless under a roof (obsidian shelters, buildings)
function headBlocked(b) { const c = cellC(b.x), r = cellR(b.y); for (let i = 2; i < 9; i++) if (solidAt(c, r + i)) return true; return false; }
function startCatch(b, K) { if (b.cd.pearl > 0) return; K.vpearl = true; b.bot.catchT = 7 + randInt(0, 5); }
function moveDir(s, K) { if (s > 0) { K.right = true; K.left = false; } else if (s < 0) { K.left = true; K.right = false; } }
function navigate(b, K) {
  const br = b.bot, s = K.right ? 1 : K.left ? -1 : 0;
  if (s && b.fluid) { K.jump = true; return; }                                // swim
  if (!s || !b.grounded) { br.stuck = 0; return; }
  if (b.x * s > XLIM - 10) { K.left = K.right = false; return; }
  const fr = footRow(b), nc = cellC(b.x + s * 14);
  if (solidAt(nc, fr) && !solidAt(nc, fr + 1) && !solidAt(nc, fr + 2)) K.jump = true;
  // at the bottom of a blast crater: if walking and wind charges do not get them out, they pearl up to the rim
  if (Math.abs(b.x - (br.pitX == null ? -1e9 : br.pitX)) > 2.5 * T32) { br.pitX = b.x; br.pitT = 0; }
  else if (!b.twin && ++br.pitT > 200 && br.pick && br.pick.y - b.y > 3 * T32) { const c = clamp(cellC(b.x) + s * 3, 2, CFG.COLS - 3), t = topRow(c); if (t >= 0) { fxPearl(b.x, b.y); placeFighter(b, colX(c), rowY(t) + T32 / 2); fxPearl(b.x, b.y); SFX.play('pearlland', { x: b.x, vol: 0.6 }); br.pitX = null; return; } }
  if (Math.abs(b.x - br.lastX) < 0.4) br.stuck++; else br.stuck = 0;
  br.lastX = b.x;
  if (br.stuck > 12) K.jump = true;
  // a wall two or more blocks high is too much for a jump: over it with a wind charge
  if (b.cd.wind === 0 && (br.stuck > 40 || (br.stuck > 3 && solidAt(nc, fr) && solidAt(nc, fr + 1)))) K.wind = true;
}

// ===== SWORD FIGHTERS, 1.8 style: level 1..10 = LT5..HT1 =====
// They only press keys, with the same reach, speed and rules as you: they click fast, W-tap so the next hit is a sprint
// hit again, S-tap to stay just out of your reach, and jump-reset your knockback. Runs on Minecraft's 20 ticks per second.
const SD_LEVELS = {
  reaction:   [7, 6, 6, 5, 5, 4, 4, 3, 2, 1],
  cps:        [2.5, 3, 4, 5, 6, 7, 8.5, 10, 11, 12],
  reachJudge: [2.05, 2.2, 2.3, 2.4, 2.47, 2.55, 2.61, 2.66, 2.7, 2.74],
  early:      [.1, .2, .3, .4, .5, .6, .7, .8, .85, .9],      // how often they already click while walking into range
  wtap:       [0, .05, .15, .3, .45, .6, .72, .82, .9, .96],
  stap:       [0, 0, 0, .05, .1, .15, .2, .26, .32, .38],
  jr:         [0, 0, .03, .08, .15, .25, .35, .48, .62, .8],
  crit:       [0, 0, .02, .04, .06, .08, .1, .12, .14, .16],
  hitSelect:  [0, 0, 0, 0, 0, .03, .05, .07, .09, .1],
  punish:     [0, 0, .05, .1, .2, .3, .4, .55, .7, .85],
  lapse:      [.3, .2, .13, .08, .05, .03, .02, .01, .005, 0],
};
// a click by a fighter who only sometimes uses the sword (mace fighters, archers): no faster than their tier can click
const swReady = b => !b.sw || b.sw.atkT >= 60 / (3 + 8 * b.bot.D.skill);
function sdParams(D) {
  const i = clamp(TIERS.findIndex(t => t.id === D.id), 0, 9);
  const P = {}; for (const k in SD_LEVELS) P[k] = SD_LEVELS[k][i]; P.level = i + 1; return P;
}
function sdState(b) {
  const br = b.bot;
  if (!br.sd || br.sd.D !== br.D) br.sd = { D: br.D, P: sdParams(br.D), hist: [], nextClick: 0, tap: null, lapseT: 0, selectAt: -1,
    lateJump: 0, oppSwingTick: -99, backT: 0, selecting: 0, fw: 0, jump: false, click: false, lastHits: 0, lastHurtT: 0, lastHealth: b.health, tgt: null };
  return br.sd;
}
// eye to hitbox distance in blocks, against a remembered position
function sdDist(b, p) { return SwordAddon.reachTo(b, b.x, b.y, p.x, p.y) / T32; }
// pearl onto the same ledge as the target, 2 to 4 blocks to one side
function pearlBeside(b, e) {
  const c0 = cellC(e.x), r0 = cellR(e.y - CFG.halfH + 6);
  for (const dc of (b.x < e.x ? [-3, -2, -4, 3, 2, 4] : [3, 2, 4, -3, -2, -4])) for (const dr of [0, 1, -1, 2, -2, 3, -3]) {
    const c = c0 + dc, r = r0 + dr;
    if (!inGrid(c, r) || !solidAt(c, r - 1) || solidAt(c, r) || solidAt(c, r + 1) || solidAt(c, r + 2)) continue;
    fxPearl(b.x, b.y); SFX.play('pearlthrow', { x: b.x, vol: 0.5 });
    placeFighter(b, colX(c), Y0 + r * T32); b.cd.pearl = 420; b.bot.upT = 0; G.flags.pearlUp = G.tick;
    fxPearl(b.x, b.y); SFX.play('tp', { x: b.x, vol: 0.7 }); return true;
  }
  return false;
}
function swordThink(b) {
  const K = {}; b.key = K;
  const br = b.bot, D = br.D, e = br.pick;
  const dx = e.x - b.x, dist = Math.abs(dx), face = dx >= 0 ? 1 : -1;
  b.faceTo = face;                                                   // the crosshair stays on the target
  if (br.appleCd > 0) br.appleCd--;
  if (b.eat >= 0) { moveDir(-face, K); navigate(b, K); return; }
  if (b.gaps > 0 && b.health < b.maxH * D.apple && br.appleCd === 0 && dist > 5 * T32) { K.eat = true; br.appleCd = Math.round(D.appleCd * 1.8); return; }   // 1.8 knockback opens 3-4 blocks after every sprint hit: that alone is no time to eat
  if (br.leash) { const [l0, l1] = br.leash; if (b.x < l0) { moveDir(1, K); navigate(b, K); return; } if (b.x > l1) { moveDir(-1, K); navigate(b, K); return; } }
  // the target is high above (on a roof, on a ledge): whoever has pearls goes up there, the others keep moving underneath
  br.upT = Math.abs(e.y - b.y) > (e.y > b.y ? 6 : 8) * T32 ? (br.upT || 0) + 1 : 0;
  if (br.upT > 80 && dist < 7 * T32) {
    if (!b.noPearl && e.grounded && b.cd.pearl === 0 && G.tick - (G.flags.pearlUp || -999) > 60 && pearlBeside(b, e)) return;
    if (b.seed == null) b.seed = rnd() * 6.3;
    const gx = e.x + Math.sin(G.tick / 80 + b.seed) * 5 * T32 - b.x; if (Math.abs(gx) > 14) { moveDir(Math.sign(gx), K); navigate(b, K); } return;
  }
  if (e.invis && !e.revealT && D.skill < 0.8 && chance(0.6)) { moveDir(face, K); navigate(b, K); return; }
  if (!b.noPearl && dist > 10 * T32 && b.cd.pearl === 0 && chance(0.004 + D.pearl)) { K.fpearl = true; }
  const S = sdState(b), P = S.P, sw = b.sw || SwordAddon.init(b);
  if (S.tgt !== e) { S.tgt = e; S.hist = []; }
  const k = SwordAddon.C.k, MT = Math.floor(G.tick / k);
  // think once per game tick (every 3rd engine tick), hold the keys in between
  if (G.tick % k === 0) sdThink(b, e, S, P, sw, MT);
  if (S.fw > 0) moveDir(face, K); else if (S.fw < 0) moveDir(-face, K);
  if (S.jump) K.jump = true;
  if (S.click && !b.prev.use) { K.use = true; S.click = false; }
  if (K.left || K.right) navigate(b, K);
}
function sdThink(b, e, S, P, sw, T) {
  // perception: what they did `reaction` game ticks ago
  S.hist.push({ x: e.x, y: e.y, px: e.px, swingStart: e.swing >= 17, tick: T });
  if (S.hist.length > 14) S.hist.shift();
  const p = S.hist[Math.max(0, S.hist.length - 1 - P.reaction)];
  if (p.swingStart) S.oppSwingTick = Math.max(S.oppSwingTick, p.tick);
  const d = sdDist(b, p);
  S.jump = false;
  // landed hits and hits taken (Sword Duels' onEvent)
  if (sw.hits !== S.lastHits) {
    S.lastHits = sw.hits;
    const kbHit = S.lastSprint !== sw.sprintHits || S.fw > 0;           // a sprint (or client-sprint) hit
    S.lastSprint = sw.sprintHits;
    if (kbHit) {
      if (d < 2.3 && rnd() < P.stap) S.tap = { kind: 's', start: T + 1, end: T + 3 + randInt(0, 2) };
      else if (rnd() < P.wtap) { const s0 = T + 1 + randInt(0, 1); S.tap = { kind: 'w', start: s0, end: s0 + 1 + randInt(0, 1) }; }
    }
  }
  if (b.health < S.lastHealth - 0.01) {
    if (S.selecting) { S.selecting = 0; S.selectAt = T + 5 + Math.round((rnd() - 0.5) * (12 - P.level)); }
    // jump reset: jump the tick the hit lands (better levels more often, some a tick late)
    if (b.grounded) { const r = rnd(); if (r < P.jr) S.jump = true; else if (r < P.jr * 1.6) S.lateJump = 1 + randInt(0, 1); }
  }
  S.lastHealth = b.health;
  if (S.lateJump > 0 && --S.lateJump === 0) S.jump = true;
  // a whiff from them: punish (walk straight in)
  if (e.swing >= 17 && !(e.sw && e.sw.hits !== S.eHits) && rnd() < P.punish) { S.backT = 0; S.tap = null; }
  S.eHits = e.sw ? e.sw.hits : 0;

  if (S.lapseT > 0) { S.lapseT--; S.fw = S.lapseT % 6 < 3 ? 0 : 1; S.click = false; return; }
  if (rnd() < P.lapse / 20) S.lapseT = 6 + randInt(0, 11);

  const immune = SwordAddon.immune(e);                                   // game ticks until they can be hit again
  const closing = (p.x - p.px) * -Math.sign(e.x - b.x) > 0.05 * T32 / 3;

  // movement: always forward, letting go for a moment after a hit (W-tap), or stepping back (S-tap)
  let fw = 1;
  if (S.backT > 0) { S.backT--; fw = -1; }
  if (S.tap) {
    if (T >= S.tap.start && T < S.tap.end) fw = S.tap.kind === 's' ? -1 : 0;
    else if (T >= S.tap.end) S.tap = null;
  }
  if (d < 0.9) fw = 0;
  if (sw.lock && !S.tap && rnd() < 0.15 + P.wtap / 2) fw = 0;             // let go of forward so the next hit sprints again
  S.fw = fw;

  // a jump timed so that the next full hit lands on the way down
  if (b.grounded && d < 2.6 && immune >= 4 && immune <= 6 && rnd() < P.crit) S.jump = true;
  // hit select: let them swing first, answer inside their knockback
  if (!S.selecting && P.hitSelect && immune === 0 && closing && d > 2.75 && d < 4.2 && rnd() < P.hitSelect * 0.25) S.selecting = T;
  if (S.selecting && T - S.selecting > 30) S.selecting = 0;

  // clicking
  let click = false;
  if (S.selectAt >= 0) { if (T >= S.selectAt) { S.selectAt = -1; click = d <= 2.8; } }
  else if (!S.selecting && T >= S.nextClick) {
    const inRange = d <= P.reachJudge + (rnd() - 0.5) * 0.15;
    if (inRange || (d < 3.6 && rnd() < P.early)) { click = true; }
    if (click || d < 3.6) S.nextClick = T + Math.max(1, Math.round(20 / P.cps * (0.6 + rnd() * 0.8)));
  }
  if (click) S.click = true;
}
