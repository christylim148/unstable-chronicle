// ===== STORY API =====
// Helpers the chapter scripts use. A chapter part is a generator: it builds its scene, then yields steps
// (dialogue, waits, conditions) that the script runner resumes when each one is done.
let PID = 0;
// the skulls dig caves under the surface: let the ground above them fall in, so that a wind charge always gets you out
function openPits(c0, c1) {
  for (let c = Math.max(1, c0); c <= Math.min(CFG.COLS - 2, c1); c++) {
    let gap = false; for (let r = 8; r <= 25; r++) { if (!solidAt(c, r)) gap = true; else if (gap) { if (rnd() < 0.5) addPart({ x: XC(c), y: rowY(r), vx: (rnd() - 0.5) * 2, vy: 1, tex: 'b:' + BL[W.grid[idx(c, r)]].name, sub: true, size: 4, life: 26, g: 0.22 }); setB(c, r, 0); } }
  }
}
function groundTop(c) {
  c = clamp(Math.round(c), 0, CFG.COLS - 1);
  const t = W.tops && W.tops[c];
  return t != null && t >= 0 ? rowY(t) + T32 / 2 : surfaceY(XC(c));
}
const colOf = p => C(p.x);
function spawn(key, c, o) {
  o = o || {};
  const cast = CAST[key] || { name: key, skin: 'default_steve', color: '#ffffff' };
  const team = o.team != null ? o.team : 1;
  let bot = null;
  if (!o.hero) {
    let tier = o.tier || cast.tier || 'lt3';
    if (team === 1 && G.mode === 'play') tier = tierFor(tier, DIFF[G.settings.diff].tierShift);
    bot = mkBrain(makeBot(o.style || cast.style || 'allround', tier), {
      ai: o.ai || (o.npc ? 'idle' : 'fight'), follow: o.follow || null, gap: o.gap,
      hold: o.hold != null ? XC(o.hold) : null, leash: o.leash ? [XC(o.leash[0]), XC(o.leash[1])] : null });
  }
  const p = mkPlayer(PID++, { name: o.name || cast.name, skin: o.skin || cast.skin, team, bot, maxH: o.maxH, totems: o.totems || 0, gaps: o.gaps || 0,
    kit: o.kit || (o.hero ? null : cast.kit), armorMat: o.armorMat, armor: o.armor, elytra: o.elytra, rockets: o.rockets, floorHP: o.floorHP, onFloor: o.onFloor, npc: o.npc,
    label: o.label, nameColor: o.color || cast.color, invis: o.invis, food: o.food, tag: o.tag, noMace: o.noMace, webs: o.webs, webber: o.webber, boxes: o.boxes, spd: o.spd, ghost: o.ghost });
  if (p.spd > 1) p.speedT = 60 * 480;
  if (o.always) p.always = true;              // a named rival: never waits for the director's turn
  p.castKey = key;
  p.role = o.role || (o.hero ? 'hero' : team === 0 ? 'ally' : team === 1 ? 'enemy' : 'npc');
  if (o.dmgTaken) p.dmgTaken = o.dmgTaken;
  if (o.dmgDealt) p.dmgDealt = o.dmgDealt;
  if (o.slowArrows) p.slowArrows = true;
  if (p.kit === 'cart') cartKit(p, o.carts);
  if (o.dropFood) p.dropFood = o.dropFood;
  if (o.boss) { p.boss = true; p.heroToken = true; }
  if (o.lookAt) p.lookAt = o.lookAt;
  if (o.onPop) p.onPop = o.onPop;
  placeFighter(p, XC(c), o.y != null ? o.y : groundTop(c));
  if (o.dir) { p.dir = o.dir > 0 ? 90 : -90; p.faceTo = o.dir; }
  p.safeX = XC(c);
  G.players.push(p);
  return p;
}
function spawnHero(c, o) {
  o = o || {};
  const p = spawn('Wemmbu', c, Object.assign({ hero: true, team: 0, elytra: true, webs: 16 }, o));
  p.gaps = Math.max(0, (o.gaps != null ? o.gaps : 4) * 2 + 4 + DIFF[G.settings.diff].apples * 2);
  p.totems = (o.totems != null ? o.totems : 1) + 2;
  p.rockets = o.rockets != null ? o.rockets : 4;
  G.hero = p;
  return p;
}
// friends have plot armour: at the floor they back off and regenerate instead of being banned by a stray hit
function allyFloor(p) { p.regenN = Math.max(p.regenN, 6); p.regenT = 20; p.invuln = Math.max(p.invuln, 50); }
function spawnAlly(key, c, o) { const p = spawn(key, c, Object.assign({ team: 0, floorHP: 1.5, onFloor: allyFloor, gaps: 2, elytra: false, dmgDealt: 1.15 }, o || {})); p.gaps += 6; p.totems += 1; return p; }
const NULL_STYLES = ['allround', 'diver', 'lancer', 'swapper', 'allround'];
function spawnNull(c, o) {
  const p = spawn('NULL', c, Object.assign({ name: nullName(), skin: 'null_armored', tier: 'lt3', style: pick(NULL_STYLES), gaps: rnd() < 0.7 ? 2 : 1, dropTotem: 0.12 }, o || {}));
  p.noPearl = true;   // only the Wraith and the slow-falling archers use pearls
  return p;
}
const BANDIT_SKINS = ['bandit_kai', 'bandit_noor', 'bandit_zuri', 'bandit_efe', 'bandit_makena', 'bandit_sunny'];
function spawnBandit(c, o) {
  return spawn('Bandit', c, Object.assign({ name: 'Bandit', skin: pick(BANDIT_SKINS), tier: pick(['ht5', 'lt4']), dmgDealt: 0.85, style: pick(['allround', 'lancer', 'diver']), armor: 0.55, gaps: 0, dropFood: 0.6, color: '#ff9c9c' }, o || {}));
}
const foes = () => G.players.filter(q => q.team === 1 && q.alive && !q.gone && !q.captured && !q.npc);
// Wemmbu plus his fighting friends
const partySize = () => G.players.filter(q => q.team === 0 && q.alive && !q.gone && !q.npc).length;
// keep the field topped up to cap NULL (spawning off-screen); returns the new soldier or null
const GRUNT = () => rnd() < 0.15 ? {} : { tier: rnd() < 0.5 ? 'ht5' : 'lt4', maxH: 6, dmgDealt: 0.55, gaps: rnd() < 0.5 ? 1 : 0 };
function reinforce(cap, side, o) { if (foes().length >= dirCap(cap)) return null; return spawnNull(edgeCol(side === 'both' ? (rnd() < 0.5 ? -1 : 1) : side, randInt(20, 30)), Object.assign(GRUNT(), o || {})); }
// a column a few screens away from the hero, kept on solid ground (the End floats over the void)
function edgeCol(side, dist) {
  const h = G.hero, hc = h ? colOf(h) : 120;
  let c = hc + side * (dist || randInt(22, 30));
  const lo = W.voidBelow ? 27 : 2, hi = W.voidBelow ? 213 : CFG.COLS - 3;
  if (c < lo || c > hi) c = hc - side * (dist || randInt(22, 30));
  return clamp(c, lo, hi);
}
function wave(n, side, o) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const s = side === 'both' ? (i % 2 ? 1 : -1) : side === 'left' ? -1 : 1;
    out.push(spawnNull(edgeCol(s, randInt(22, 30) + i), o));
  }
  return out;
}
function vanish(p, fx) { if (!p || p.gone) return; if (fx !== false) { fxPearl(p.x, p.y); SFX.play('pearlland', { x: p.x, vol: 0.6 }); } p.gone = true; p.walkTo = null; }
function popIn(p, c) { placeFighter(p, XC(c), groundTop(c)); fxPearl(p.x, p.y); SFX.play('pearlland', { x: p.x, vol: 0.6 }); }
function K(a) { return G.touch ? ({ jump: 'up on the joystick', left: 'the joystick', right: 'the joystick', use: 'the big button', orbital: 'TNT', rocket: 'the rocket', wind: G.old && !G.wind6 ? 'TOWER' : 'WIND', box: 'BOX', xp: 'MEND', web: 'WEB', lunge: G.old ? 'BLOCK' : 'LUNGE', eat: 'EAT', vpearl: 'UP x2', s1: G.old && !G.wind6 ? 'the axe' : 'the mace', s2: 'the sword' }[a] || a) : keyMark(keyName(G.keys[a])); }
function endAll() { for (const p of foes()) vanish(p, false); G.proj = G.proj.filter(q => q.k !== 'skull'); G.strikes = []; G.boss = null; }

const STORY = {
  world(kind, arg) { WORLDS[kind](arg); },
  hero: spawnHero, ally: spawnAlly, spawn, nul: spawnNull, bandit: spawnBandit, wave, foes, vanish, popIn,
  say: (lines, o) => OPS.say(lines, o),
  wait: n => OPS.wait(n),
  until: fn => OPS.until(fn),
  card: (t, s, l) => OPS.card(t, s, l),
  fade: (to, sp) => OPS.fade(to, sp),
  hold(on) { if (on) dropPearls(); if (G.script) G.script.cineHold = !!on; G.cine = !!on; },
  focus(t, z) { G.cam.focus = t || null; G.cam.zoom = z || 1; },
  objective(t, sec, band) { G.objective = t || ''; G.objBand = band || null; G.objTimer = sec != null ? sec * 60 : null; },
  walk(p, c, fast) { return STORY.walkAll([[p, c]], fast); },
  // several walkers at once; resolves when all have arrived
  walkAll(list, fast) {
    for (const [p, c] of list) { p.walkTo = XC(c); p.walkFast = !!fast; p.walkLast = p.x; p.walkStall = 0; }
    let t = 0;
    return OPS.until(() => {
      t++;
      return list.every(([p, c]) => {
        if (p.walkTo == null || !p.alive || p.gone) return true;
        if (Math.abs(p.x - p.walkLast) < 0.5) p.walkStall++; else p.walkStall = 0;
        p.walkLast = p.x;
        if (p.walkStall > 40 || t > 600) { p.walkTo = null; placeFighter(p, XC(c), groundTop(c)); fxPearl(p.x, p.y); }
        return p.walkTo == null;
      });
    });
  },
};


// ---------- more cast helpers ----------
function spawnWraith(c, o) {
  o = o || {};
  const p = spawn('Wraith', c, Object.assign({ name: 'Wraith', skin: 'wraith_armored', tier: 'lt3', style: 'diver', gaps: 1, color: '#c9c9d6' }, o));
  if (o.kit === 'archer') { p.bot.ai = 'archer'; p.slowArrows = true; }
  return p;
}
function spawnCinder(c, o) { return spawn('Cinderrest', c, Object.assign({ name: 'Cinderrest', skin: pick(BANDIT_SKINS), tier: 'lt4', style: pick(['allround', 'lancer']), armor: 0.7, color: '#ff8a3d' }, o || {})); }
function spawnMinion(c, o) {
  const p = spawn('Bandit', c, Object.assign({ name: "Flowtives's friend", skin: pick(BANDIT_SKINS), tier: 'lt4', kit: 'archer', slowArrows: true, armor: 0.55, color: '#f2f2f2', dmgDealt: 0.8 }, o || {}));
  p.bot.ai = 'archer'; return p;
}
// flying machines, built from blocks
function ship(cells, x, y) { const sh = { cells, x, y, tx: null, sp: 2 }; G.ships.push(sh); return sh; }
// the NULL Skull: NULL's redstone flying machine, a huge grey skull with horns, hanging tentacles curling underneath
function nullSkullCells() {
  const out = [], seen = new Set();
  let sd = 991; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const put = (dc, dr, b) => { const k = dc + ',' + dr; if (seen.has(k)) return; seen.add(k); out.push([dc, dr, b]); };
  const stone = () => { const v = r(); return v < 0.3 ? 'smooth_basalt' : v < 0.5 ? 'basalt_side' : v < 0.68 ? 'cobbled_deepslate' : v < 0.84 ? 'tuff' : v < 0.94 ? 'deepslate_tiles' : 'polished_basalt_side'; };
  for (let dr = 4; dr <= 25; dr++) for (let dc = -11; dc <= 11; dc++) {
    const dome = (dc * dc) / 110 + ((dr - 15) * (dr - 15)) / 100 <= 1;           // the cranium
    const jaw = dr >= 4 && dr <= 9 && Math.abs(dc) <= 6 - (dr < 6 ? 1 : 0);      // the jaw, narrower
    if (!dome && !jaw) continue;
    const eye = ((dc + 4.5) ** 2) / 6 + ((dr - 14.5) ** 2) / 7 <= 1 || ((dc - 4.5) ** 2) / 6 + ((dr - 14.5) ** 2) / 7 <= 1;
    const nose = dr >= 10 && dr <= 11 && Math.abs(dc) <= (dr === 10 ? 1 : 0);
    const mouth = dr === 7 && Math.abs(dc) <= 5 && dc % 2 !== 0;                 // gaps between the teeth
    if (eye) { put(dc, dr, 'blackstone'); continue; }
    if (nose || mouth) continue;
    if (dr >= 6 && dr <= 8) { put(dc, dr, (dc + (dr === 7 ? 1 : 0)) % 2 === 0 ? 'polished_basalt_side' : 'blackstone'); continue; }   // separate teeth
    put(dc, dr, stone());
  }
  // the horns
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const dc = s * (7 + Math.round(i * 0.6)), dr = 23 + i; put(dc, dr, 'blackstone'); put(dc - s, dr, i < 5 ? 'polished_blackstone' : 'blackstone'); }
  // the tentacles, curling out underneath
  const curl = (s, len, out0) => { for (let i = 0; i < len; i++) { const t = i / len, dc = s * (out0 + Math.round(Math.sin(t * 2.6) * 4 + t * 3)), dr = 4 - i; put(dc, dr, i % 3 ? 'blackstone' : 'cobbled_deepslate'); put(dc + s, dr, 'polished_blackstone'); } };
  curl(-1, 11, 4); curl(1, 9, 3); curl(-1, 6, 1);
  return out;
}
// an Orbital Wither Cannon: a square stone chamber glowing red inside; skulls burst out of the bottom
function witherCannonCells() {
  const out = [];
  for (let dc = -5; dc <= 5; dc++) for (let dr = 0; dr <= 6; dr++) {
    const edge = Math.abs(dc) === 5 || dr === 6;
    out.push([dc, dr, dr === 0 ? 'blackstone' : edge ? sPick(['cobbled_deepslate', 'chiseled_deepslate', 'deepslate_tiles', 'cracked_deepslate_bricks', 'polished_blackstone_bricks']) : (rnd() < 0.15 ? 'nether_wart_block' : rnd() < 0.5 ? 'nether_bricks' : 'cracked_nether_bricks')]);
  }
  for (const dc of [-5, 5]) for (let dr = 7; dr <= 9; dr++) out.push([dc, dr, 'chiseled_deepslate']);
  return out;
}
function witherCannon() { return null; }   // the cannon is never seen: its skulls appear at the height limit
// a wither strike centred on x (n skulls in a semicircle, fanning out over about r * 1.5 blocks each way)
function skullAt(x, o) { o = o || {}; witherStrike(x, { n: o.n || 6, r: o.r || 4, power: o.power || 2, src: o.src, ground: gx => groundTop(C(gx)) }); }
const lead = (p, k) => p.x + (p.vx + p.kvx) * (k || 45);
function volley(x, n, spread, o) { o = o || {}; witherStrike(x, { n: Math.max(8, n * 2), r: spread || 8, power: o.power || 2, ground: gx => groundTop(C(gx)) }); }


// ===================================================================================================
// CHAPTER 1: THE FAMINE
// ===================================================================================================
function* ch1a(S) {
  S.world('ruins');
  const mid = W.mid;
  const hero = S.hero(mid - 2, { totems: 1, gaps: 4, rockets: 3, dir: 1 });
  const egg = S.ally('eggchan', mid + 2, { dir: -1, gaps: 3, armor: 0.3 });
  egg.bot.ai = 'idle'; egg.lookAt = hero;
  S.focus(hero, 1.1);
  MUSIC.play('menu');
  yield S.card('Chapter 1', 'The Famine', 220);
  yield S.say([
    ['Narrator', "This is the Unstable SMP, the world's largest Minecraft server. Tens of thousands of players online at any given moment. But every player only has one life."],
    ['Narrator', "With this many players, there aren't enough resources to go around. The whole server is in a famine."],
    ['Narrator', "The current king, Saparata, promised to fix it. All he's done so far is ban any new player who tries to join. Players have taken to griefing and stealing just to survive."],
    ['Wemmbu', 'Why is our entire base cooked, bro?'],
    ['Narrator', "I couldn't care less what happens to the server. As long as my friends aren't banned, and I have a place to live, I'm fine."],
    ['Narrator', 'But as I looked at the ruins of my base, I had no idea what I was about to get myself into.'],
  ]);
  S.focus(null);
  S.objective("Salvage what's left of the base \u2192");
  toast(G.touch ? 'Push the joystick left or right to move, up to jump' : K('left') + ' / ' + K('right') + ' to move, ' + K('jump') + ' to jump', 4000);
  egg.bot.ai = 'fight'; egg.lookAt = null;
  yield S.until(() => hero.x > XC(mid + 9));
  S.objective('');
  // the bandits
  S.hold(true);
  const bandits = [mid + 26, mid + 29, mid + 32].map(c => S.bandit(c, { team: 2, npc: true }));
  yield S.walkAll(bandits.map((b, i) => [b, mid + 14 + i * 2]));
  for (const b of bandits) b.lookAt = hero;
  S.focus(bandits[1], 1.1);
  yield S.say([
    ['Bandit', "You drop all your items right now or we're banning you both."],
    ['eggchan', 'Um, who are these guys?'],
    ['Narrator', 'Bandits. Players who survive by stealing and griefing. But I was not afraid of them in the slightest.'],
    ['Wemmbu', 'You really think that\u2019s a good idea?'],
    ['Bandit', "There's three of us and two of you. Also, your friend only has one piece of armor."],
    ['Narrator', 'But they forgot that on Unstable, unexpected danger is lurking everywhere.'],
  ]);
  // Flowtives arrives and deals with the bandits himself
  const flow = S.spawn('Flowtives', mid + 40, { team: 2, npc: true, kit: 'archer', dir: -1 });
  popIn(flow, mid + 22);
  S.focus(flow, 1.1);
  yield S.say([['Flowtives', "Yo, what's up, bro?"]]);
  for (const b of bandits) { SFX.play('bow', { x: flow.x }); yield S.wait(14); b.npc = false; b.team = 1; killPlayer(b, flow, 'arrow'); SFX.play('arrowhit', { x: b.x }); yield S.wait(12); }
  flow.lookAt = hero;
  yield S.say([
    ['Narrator', 'Flowtives. A master assassin on the server. Seeing him could only mean trouble.'],
    ['Flowtives', 'That bounty that, uh, King Saparata put up. It\u2019s looking pretty good.'],
    ['eggchan', 'We have a bounty?'],
    ['Flowtives', "80,000 diamonds. You know what I could do with that? I'm going to kill you, and then I'm going to take it to the king."],
    ['Wemmbu', 'Well, I may as well attack you first, then.'],
    ['Flowtives', 'Oh, okay.'],
  ]);
  S.hold(false);
}
function* ch1b(S) {
  S.world('ruins');
  const mid = W.mid;
  const hero = S.hero(mid + 8, { totems: 1, gaps: 3, rockets: 3, dir: 1 });
  hero.wearsDown = true; hero.wearRate = 1.1;
  const egg = S.ally('eggchan', mid + 4, { gaps: 3, armor: 0.3 });
  const flow = S.spawn('Flowtives', mid + 20, { team: 1, kit: 'cart', carts: 12, tier: 'ht2', gaps: 4, slowArrows: true, dmgDealt: 0.72, totems: 2, floorHP: 2.5, dir: -1, onFloor: p => { G.flags.flee = true; p.npc = true; } });
  flow.ct.need = 70; flow.popFirst = true;   // two totems first, then he looks for the way out
  G.boss = { p: flow, name: 'Flowtives, the assassin' };
  G.orbitalOn = true; G.orbitalCd = 99999;
  MUSIC.play('boss');
  S.objective('Fight Flowtives');
  toast(K('use') + ' swings the mace. ' + K('wind') + ' (wind charge) throws you up: hit on the way down to SMASH. A jump is too low for it.', 5500);
  let t = 0, minions = [];
  yield S.until(() => {
    t++;
    if (t === 130 || !G.flags.cartTip && G.icarts.length) { if (!G.flags.cartTip) { G.flags.cartTip = 1; toast('A red ring: rail, TNT minecart, fire. Step off it, smash the cart, or hit him while he builds. Do not eat while his crossbow is loaded', 5200); } }
    if (t === 360) { bubble(flow, 'Oh, hello friends.', 160); minions = [spawnMinion(edgeCol(1, 22)), spawnMinion(edgeCol(1, 25)), spawnMinion(edgeCol(-1, 24))]; chat("Flowtives's reinforcements are here, with Slow Falling arrows", '#f2f2f2'); }
    if (t === 420) toast('Slow Falling arrows stop your smash for a while. Your strongest weapon: press ' + K('orbital') + ' for one orbital strike. This base is already griefed anyway.', 7000);
    if (t > 600 && t % 600 === 0) bubble(flow, 'Guys, just shoot him with the slow falling!', 140);
    return hero.armor <= 0.45 || (hero.health <= 4 && (t > 20 * 60 || hero.totems === 0)) || t > 70 * 60 || G.flags.flee;
  });
  bubble(flow, 'Yo, your armor has to be getting low.', 150);
  yield S.wait(60);
  // MinuteTech arrives with experience bottles
  const minute = S.ally('MinuteTech', Math.min(CFG.COLS - 3, colOf(hero) + 22), { gaps: 3, tier: 'ht2' });
  minute.bot.ai = 'idle';
  S.hold(true);
  yield S.say([['Wemmbu', 'Any chance I can talk you out of this?'], ['Flowtives', 'Nope.']]);
  popIn(minute, colOf(hero) + 3);
  S.focus(minute, 1.1);
  yield S.say([['MinuteTech', 'Do you need some help here?'], ['Wemmbu', 'Yes.'], ['Flowtives', "Okay, guys. Be careful. MinuteTech is also quite powerful."]]);
  regear(hero); hero.slowFall = 0;
  for (let i = 0; i < 8; i++) addPart({ x: hero.x + (rnd() - 0.5) * 30, y: hero.y + 30, vy: -2, tex: 'i:experience_bottle', size: 5, life: 20 });
  SFX.play('orb', { vol: 0.8 });
  toast("MinuteTech's experience bottles repaired your armor", 3500);
  yield S.say([['MinuteTech', "Kill the little minions first. They're shooting us with slow fall."]]);
  S.hold(false); S.focus(null);
  minute.bot.ai = 'fight';
  S.objective("Take out Flowtives's minions");
  yield S.until(() => foes().filter(f => f !== flow).length === 0 || G.flags.flee);
  // Flowtives escapes into the tunnels
  flow.npc = true; G.boss = null; G.orbitalOn = false;
  for (const f of foes()) vanish(f);
  S.objective('');
  S.hold(true);
  S.focus(flow, 1.15);
  yield S.say([
    ['Flowtives', "All right, guys. Well, it was nice knowing you. I'm going to get out now."],
    ['Narrator', 'MinuteTech and I are both aerial fighters, and Flowtives had lured us underground.'],
    ['Wemmbu', "Yo, Egg, bro, he's escaping. Don't let him escape!"],
    ['eggchan', "Yo, I'm not going to lie. I'm not a hero, bro. I'm letting him go."],
  ]);
  flow.walkTo = flow.x + 200; yield S.wait(40); vanish(flow, false);
  MUSIC.play('menu');
  yield S.walkAll([[egg, colOf(hero) - 3], [minute, colOf(hero) + 3]]);
  egg.lookAt = hero; minute.lookAt = hero; egg.bot.ai = 'idle'; minute.bot.ai = 'idle';
  S.focus(minute, 1.2);
  yield S.say([
    ['MinuteTech', "Where have you guys been? I've been searching for you. Are you aware of the bounty on your head?"],
    ['Wemmbu', 'Well, I am now.'],
    ['MinuteTech', "There's a lot going on on the server right now. Aside from Saps, there's also a new king. But this time, he's in the End. Which is kind of why I'm coming to you now."],
    ['eggchan', "Aren't you the guardian of the End?"],
    ['MinuteTech', 'Yeah, I was. I was forced to leave by an army. And they weren\u2019t even players. They were like machines, just programmed to listen to whatever their leader said.'],
    ['MinuteTech', "I need your help. Not only because I promised to protect the End, but because it's Spoke."],
    ['Wemmbu', "Just to be crystal clear, we're on neither side of this. Okay?"],
    ['eggchan', "Yeah. Neither side. We're just investigating."],
  ]);
  S.focus(null);
  yield S.card('Chapter 1 complete', 'The Famine', 160);
}

// ===================================================================================================
// CHAPTER 2: THE EMPEROR OF THE END
// ===================================================================================================
function* ch2a(S) {
  S.world('end');
  const fl = W.floor;
  const hero = S.hero(W.portalC + 5, { totems: 1, gaps: 4, rockets: 4, dir: 1 });
  const egg = S.ally('eggchan', W.portalC + 2, { gaps: 2, armor: 0.3 });
  for (let c = 66; c <= 158; c += 4) S.nul(c, { team: 2, npc: true, dir: -1 });
  const spoke = S.spawn('SpokeIsHere', 202, { team: 2, npc: true, lookAt: hero, y: rowY(fl + 1) + T32 / 2 });
  ship(nullSkullCells(), XC(120), rowY(36));
  MUSIC.play('menu');
  S.focus(hero, 1.05);
  yield S.card('Chapter 2', 'The Emperor of the End', 220);
  yield S.say([
    ['Narrator', "Spoke's soldiers stood in perfect formation: rows and rows of fully enchanted netherite."],
    ['eggchan', "How do they even achieve this level of coordination? In a server of utter chaos, they've somehow made a hundred people line up."],
    ['Wemmbu', "That's what you're most impressed by? Not the fact that they all have enchanted netherite with netherite trims?"],
    ['eggchan', "I'm not going to lie, bro. This is convincing me to hear them out."],
  ]);
  S.focus(null);
  S.objective("Walk to Spoke's palace \u2192");
  yield S.until(() => hero.x > XC(186));
  S.objective('');
  S.hold(true);
  yield S.walkAll([[hero, 190], [egg, 187]]);
  hero.dir = 90; egg.lookAt = spoke;
  S.focus(spoke, 1.15);
  yield S.say([
    ['SpokeIsHere', "Hey. It's good to see you, man. It's good to see you."],
    ['Wemmbu', "It's good to see you too, my man."],
    ['SpokeIsHere', 'Well, thank you Egg for bringing my old friend Wemmbu. When was the last time we saw each other, man? The LAW war?'],
    ['SpokeIsHere', 'We started off as humble inhabitants of the End dimension. And as of recently, we decided to expand.'],
    ['SpokeIsHere', "I've been looking for you guys for so long. I want to invite you to our End civilization."],
    ['Wemmbu', "Yeah, I'm not really trying to join another civilization."],
    ['SpokeIsHere', "Wouldn't it be awesome to have a house right next to the egg orchard? Commander! Build them a house."],
  ]);
  // NULL build eggchan's house by the "egg orchard", block by block
  const hc = 150, hr = W.tops[150] + 1;
  for (let c = hc - 6; c <= hc + 12; c++) if (!W.deco[idx(c, W.tops[c] + 1)] && c % 2) setB(c, W.tops[c] + 1, 'cornflower', 'deco');
  S.focus({ x: XC(hc + 3), y: rowY(hr + 3) }, 1.2);
  const cells = eggHouseCells(hc, hr); let k = 0;
  yield S.until(() => { if (G.tick % 3 === 0 && k < cells.length) { const [c, r, b] = cells[k++]; setB(c, r, b, 'bg'); if (W.deco[idx(c, r)]) W.deco[idx(c, r)] = 0; SFX.play('click', { vol: 0.15, rate: 0.7 }); } return k >= cells.length; });
  yield S.say([
    ['eggchan', "Dude, it's blue stained glass. This is the house of Egg."],
    ['SpokeIsHere', "I understand if you don't want to join my civilization, but I still want to make sure you guys feel welcome. This is your house now."],
    ['SpokeIsHere', 'And Eggchan, you said you only had one armor set. Commander, drop him his new fit. Drop him some enchanted bottles. And one more thing for our good friend Eggchan.'],
  ]);
  egg.armor = 1; egg.gaps += 16; SFX.play('equip', { vol: 0.8 }); fxSparkle(egg.x, egg.y, [255, 215, 90], 16);
  toast('Spoke gave eggchan netherite armor, experience bottles and a stack of golden apples', 3500);
  yield S.say([
    ['eggchan', "I'm richer than you now, bro."],
    ['Wemmbu', 'I mean, you could split that stack of god apples.'],
    ['eggchan', "No, you didn't split that stack when Minute geared you."],
    ['SpokeIsHere', 'Listen, I have a little special event planned to welcome your arrival. Feel free to explore. Look around the civilization. Come back here in thirty minutes.'],
  ]);
  S.hold(false); S.focus(null);
  // MinuteTech is hiding under the island
  S.objective('Explore the End civilization');
  yield S.until(() => hero.x < XC(172) && hero.grounded);
  S.hold(true);
  const minute = S.spawn('MinuteTech', colOf(hero) - 3, { team: 2, npc: true, lookAt: hero });
  fxSmash(minute, 3); SFX.play('smash', { x: minute.x, vol: 0.5 });
  S.focus(minute, 1.2);
  yield S.say([
    ['eggchan', 'He came out like a mole rat.'],
    ['MinuteTech', "Okay, I don't have too much time to explain. We can talk freely here. The NULL usually ignore anything said by regular people."],
    ['Wemmbu', "Look, I already told you, I'm not picking either side. I'm really not trying to get involved in this."],
    ['MinuteTech', "I get it. But honestly, Spoke's ambition has no bounds. And sooner rather than later, it'll become your problem too. He wants to take over the entire server."],
    ['Wemmbu', "The whole reason Spoke wants me to join is because I can wipe civilizations off the map. I don't lose when I'm at full strength. And if this becomes a problem for me, I'll just take out all the NULL."],
    ['MinuteTech', 'You think it\u2019s that easy? What happens if you have to fight them in the End and you can\u2019t use your orbital cannons?'],
    ['Wemmbu', "...Yeah, I guess. Spoke doesn't seem like he's going to take too kindly to me not wanting to join."],
  ]);
  fxSmash(minute, 3); vanish(minute, false);
  S.hold(false); S.focus(null);
  S.objective('Return to Spoke \u2192');
  yield S.until(() => hero.x > XC(186));
  S.objective('');
  S.hold(true);
  yield S.walkAll([[hero, 192], [egg, 188]]);
  hero.dir = 90;
  S.focus(spoke, 1.2);
  yield S.say([
    ['SpokeIsHere', "We've taken the End dimension and transformed it into something beautiful. But why can't the rest of the server look as good as this place?"],
    ['SpokeIsHere', 'With the power of the NULL, we can make the server the most advanced place in all of Minecraft. Castles built in front of you, at the will of a command. Any item you want.'],
    ['SpokeIsHere', "Egg, stay here for a second. Eat some cake. ...So. You think I'm going to conquer and destroy the server?"],
    ['Wemmbu', "Something to that effect, probably. I mean, that's what I would do."],
    ['SpokeIsHere', "You and me are the only ones who would understand why Unstable is so special. We've both traveled to the furthest and deepest parts of the server. The Great Sea, the Amplified, the Far Lands. And of course, the Underworld."],
    ['SpokeIsHere', "Someone needs to preserve the uniqueness of Unstable. That is my goal. And to defeat someone like Cinderrest, someone like ClownPierce, it won't be through any peaceful means."],
    ['SpokeIsHere', "But after that, you would never have to worry about an empty ender chest ever again. If you join me, and lend me your strength to take over the server."],
    ['Wemmbu', "Nah, I'm good. I don't care if you try and conquer the server. You stay out of my way, you stay out of my friends' way, and we don't have a problem. But I'm not joining you."],
    ['SpokeIsHere', "Okay. That's okay. Well, if that's the case, there is one favor I have to ask from you. You owe me in the first place, remember?"],
    ['SpokeIsHere', 'Does the Wraith have any meaning to you?'],
    ['Wemmbu', "I will help you with one thing, because you saved me from the LAW prison and because you geared up Egg. But that's all I'm doing. I'm not joining you."],
    ['SpokeIsHere', 'Find the Wraith, and bring them back to this civilization.'],
    ['Wemmbu', "Sure. But then I'm leaving the End."],
    ['SpokeIsHere', 'Perfect. See you soon.'],
  ]);
  S.focus(null);
  yield S.card('Chapter 2 complete', 'The Emperor of the End', 160);
}

// ===================================================================================================
// CHAPTER 3: THE FAVOUR
// ===================================================================================================
function* ch3a(S) {
  S.world('spawn');
  const hero = S.hero(20, { totems: 1, gaps: 5, rockets: 5, dir: 1 });
  const egg = S.ally('eggchan', 17, { gaps: 6 });
  for (const c of [27, 42, 47, 54, 60]) spawnCinder(c);
  MUSIC.play('boss');
  S.focus(hero, 1.1);
  yield S.card('Chapter 3', 'The Favour', 220);
  yield S.say([
    ['Wemmbu', "Yo, what is happening in here? Oh. This is Cinderrest. This is their spawn trap."],
    ['eggchan', "There's like twenty Cinderrest guys, bro. We don't want to fight here."],
    ['Wemmbu', "Pearl out. Pearl out. I don't want them to call in Shoebill."],
  ]);
  S.focus(null);
  S.objective('Escape the spawn trap: over the rooftops \u2192');
  toast('Go up with ' + K('wind') + ', then press ' + K('jump') + ' in the air to open your elytra and glide. ' + K('rocket') + ' fires a rocket. Mind the lava pit.', 6500);
  let t = 0;
  yield S.until(() => {
    t++;
    if (t % 120 === 0 && foes().length < dirCap(8) && hero.x < XC(150)) spawnCinder(edgeCol(-1, 20));
    // the lava pit of the trap
    if (hero.grounded && hero.x > XC(W.pit[0]) && hero.x < XC(W.pit[1]) && hero.y < rowY(21) && G.tick % 30 === 0) hurt(hero, 0.5, null, { cause: 'lava', noIframes: true, sound: 'hurt' });
    return hero.x > XC(150);
  });
  S.objective('');
  S.hold(true);
  endAll();
  MUSIC.play('sad');
  if (Math.abs(egg.x - hero.x) > 5 * T32) popIn(egg, colOf(hero) - 2);
  egg.lookAt = hero; egg.bot.ai = 'idle';
  S.focus(hero, 1.15);
  yield S.say([
    ['eggchan', "Bro, what do you think the property value of these homes are? Do you see these trees? They're missing all the leaves."],
    ['Wemmbu', "I think it's cause everyone's starving to death."],
    ['eggchan', "Why can't we let new players on the server? They're literally gatekeeping, by definition."],
    ['Wemmbu', 'Hold on a sec. You know the Wraith? The blue invis people that pretended to be a single person?'],
    ['eggchan', 'The ones that stole my mace?'],
    ['Wemmbu', "That was never your mace. Whatever. I'm going to tell you where to find those guys. You're good at diplomacy. Convince them to go to the End and meet Spoke there."],
    ['eggchan', 'Wait, what else do you have to do?'],
    ['Wemmbu', "I'm a little doubtful that Spoke's just going to let us go after this favor. So I'm going to make some preparations."],
    ['eggchan', 'Dude, just say you need to restock your nuke shots.'],
    ['Wemmbu', 'Well, yeah. That is exactly where I\u2019m actually going to go.'],
    ['Narrator', 'Eggchan found the Wraith and talked them into meeting Spoke in the End. I restocked, and got ready for the worst.'],
  ]);
  yield S.card('Chapter 3 complete', 'The Favour', 160);
}

// ===================================================================================================
// CHAPTER 4: PICK A SIDE
// ===================================================================================================
function* ch4a(S) {
  S.world('end');
  const fl = W.floor;
  const hero = S.hero(189, { totems: 1, gaps: 5, rockets: 4, dir: 1 });
  const egg = S.ally('eggchan', 185, { gaps: 8 });
  egg.bot.ai = 'idle'; egg.lookAt = hero;
  const spoke = S.spawn('SpokeIsHere', 202, { team: 2, npc: true, lookAt: hero, y: rowY(fl + 1) + T32 / 2 });
  const wr = [207, 209, 211, 213].map(c => spawnWraith(c, { team: 2, npc: true, lookAt: hero }));
  const soldiers = [172, 176, 179, 195, 198, 212].map(c => S.nul(c, { team: 2, npc: true, lookAt: hero }));
  const minute = S.spawn('MinuteTech', W.hollow.c, { team: 2, npc: true, y: rowY(W.hollow.r - 1) + T32 / 2, tier: 'ht2', style: 'swapper', dir: 1 });
  MUSIC.play('menu');
  S.focus(spoke, 1.15);
  yield S.card('Chapter 4', 'Pick a Side', 220);
  yield S.say([
    ['Wemmbu', "Wow. Completely empty. I'm sure that's not a bad sign."],
    ['SpokeIsHere', 'Wraiths. Step forward.'],
    ['Wemmbu', "Aren't you guys supposed to be pretending to be one person? Isn't that your whole thing?"],
    ['Wraith', 'Our operations have changed.'],
    ['Wemmbu', "Okay. So we're going to go now, right?"],
    ['SpokeIsHere', 'You really do intend to stay uninvolved. Is that true?'],
    ['Wemmbu', "Yeah. I'm really not trying to join your civilization. But thank you for gearing Egg, and the house, I guess."],
    ['SpokeIsHere', 'What do you think? Does he look uninvolved? ...This friend below us is really uninvolved.'],
  ]);
  S.focus({ x: XC(W.hollow.c), y: rowY(W.hollow.r) + 40 }, 1.3);
  yield S.say([
    ['SpokeIsHere', "Minute, can you dig up here? Can you meet us at the surface, and not just stay right below my base?"],
    ['SpokeIsHere', "When I realized MinuteTech was invisible below my civilization during the same time you decided to pull up, it's really hard to think it isn't somewhat of a coincidence."],
  ]);
  S.focus(spoke, 1.15);
  yield S.say([
    ['Wemmbu', "Yeah, that's exactly why I'm exiting the situation now, with my good friend Egg here. So, enjoy your fight against Minute."],
    ['SpokeIsHere', "In that case, I'll have you pick a side. It's either MinuteTech, or me. And if you don't make a decision, then I will unfortunately have to take away your greatest weapon."],
    ['SpokeIsHere', 'Your orbital cannons, far, deep in the Far Lands. Massive machines. Enough for you to wipe out any army you come across.'],
    ['SpokeIsHere', 'And yet, as of this moment, during your time in the End dimension, 200 NULL have gathered at their exact location. Once I give them the command, they will destroy all of it.'],
    ['MinuteTech', "He's bluffing."],
  ]);
  S.focus(hero, 1.15);
  yield S.say([['Narrator', 'I went to check anyway, through my Far Lands stasis.']]);
  SFX.play('pearlthrow', { x: hero.x, vol: 0.7 }); fxPearl(hero.x, hero.y);
  S.hold(true);
  // the tracker: shulker bullets follow wherever Wemmbu's pearl goes
  S.focus({ x: (XC(202) + hero.x) / 2, y: hero.y + 60 }, 1.05);
  for (let i = 0; i < 3; i++) { fireBullet(XC(202), rowY(fl + 2), hero.x + (i - 1) * 8, hero.y + 10); yield S.wait(28); }
  yield S.wait(60);
  S.focus(spoke, 1.2);
  yield S.say([
    ['MinuteTech', 'Wemmbu, what did you just do? Why did you go there?'],
    ['SpokeIsHere', 'So. Once again, you have a decision to make.'],
    ['Wemmbu', "I mean, you already tried bluffing once and it didn't work. So why don't you just let us leave and be uninvolved? I think making us be involved is a very bad idea on your end."],
    ['SpokeIsHere', "You're right. It was a bluff. But not anymore."],
    ['SpokeIsHere', '-29496. Y 100. Z 12561140.'],
    ['SpokeIsHere', "Join me, and watch Unstable change forever. Alternatively, you can join Minute, and you won't even get to watch. But every last orbital will be destroyed."],
    ['MinuteTech', "You can't listen to him. There won't be anything special about this. It will be at the expense of the server. You can't expect to gain anything from a man whose only goal is to take everything for himself."],
    ['Wemmbu', "Yeah. I think you're making one key assumption about this deal, Spoke."],
    ['SpokeIsHere', 'What is that?'],
    ['Wemmbu', 'That your NULL are going to be on the server to destroy the cannons.'],
  ]);
  // the signal: Jaden_MAN drops out of the sky straight onto Spoke; a NULL soldier sees it, launches itself up above Spoke and takes the hit
  const shield = soldiers[3];
  shield.actor = true; placeFighter(shield, spoke.x - 2.2 * T32, groundTop(C(spoke.x) - 2)); shield.lookAt = spoke;
  const jaden = S.spawn('Jaden_MAN', C(spoke.x), { team: 0, y: rowY(fl + 26), gaps: 3, tier: 'ht1', style: 'diver', floorHP: 1.5, onFloor: allyFloor });
  jaden.actor = true; jaden.slot = 0; jaden.dir = 90; placeFighter(jaden, spoke.x, rowY(fl + 26)); jaden.vy = 0;
  S.focus({ x: spoke.x, y: rowY(fl + 10) }, 1.0);
  bubble(jaden, 'SPOKE!', 90);
  let launched = false;
  yield S.until(() => {
    // the soldier reacts when Jaden is about eight blocks above Spoke: wind charge, straight up over Spoke's head
    if (!launched && jaden.y < spoke.y + 9 * T32) {
      launched = true; shield.x = spoke.x; shield.vy = 13; shield.grounded = false;
      fxWind(shield.x, shield.y - CFG.halfH); SFX.play('wind', { x: shield.x, vol: 0.9 }); SFX.play('windthrow', { x: shield.x, vol: 0.6 });
    }
    return launched && Math.abs(jaden.y - shield.y) < CFG.halfH * 2.2;
  });
  fxSmash(shield, 20); shake(14); SFX.play('smashheavy', { x: shield.x, vol: 1 });
  shield.npc = false; shield.team = 1; killPlayer(shield, jaden, 'mace');
  jaden.vy = CFG.mace.bounce; jaden.fallH = jaden.y; jaden.x = spoke.x - 1.5 * T32;
  yield S.wait(80);
  jaden.actor = false;
  yield S.say([
    ['SpokeIsHere', "You really think I didn't realize you were going to pull something like this? You think I'm that stupid?"],
    ['SpokeIsHere', 'Commander! Arm the cannon. Arm the cannon!'],
    ['MinuteTech', "Run to the flying machine! We're going to have to fight our way out!"],
  ]);
  S.hold(false);
}
function* ch4b(S) {
  S.world('end');
  const hero = S.hero(165, { totems: 1, gaps: 6, rockets: 5, dir: -1 });
  const egg = S.ally('eggchan', 162, { gaps: 8 });
  const minute = S.ally('MinuteTech', 168, { gaps: 4, tier: 'ht2' });
  const jaden = S.ally('Jaden_MAN', 171, { gaps: 4, tier: 'ht1' });
  for (const c of [180, 183, 186, 189, 192, 195, 198, 201]) S.nul(c, c < 186 ? {} : GRUNT());
  spawnWraith(197); spawnWraith(200, { kit: 'archer' }); spawnWraith(204);
  const ahead = [];
  for (const c of [148, 132, 110, 90, 70, 52]) for (let i = 0; i < 3; i++) ahead.push(S.nul(c + i * 2, Object.assign(i ? GRUNT() : {}, { team: 2, npc: true, lookAt: hero })));
  const sh = ship(nullSkullCells(), XC(116), rowY(31));
  witherCannon(-12 * T32, 33); witherCannon(15 * T32, 34);
  MUSIC.play('boss');
  S.objective('Run to the flying machine \u2190');
  toast("The Wraiths have maces and Slow Falling arrows. Blue wither skulls land on the red marks.", 5000);
  let t = 0;
  yield S.until(() => {
    t++;
    for (const n of ahead) if (n.npc && Math.abs(n.x - hero.x) < 18 * T32) { n.npc = false; n.team = 1; n.lookAt = null; }
    if (t % 200 === 0) volley(lead(hero), 9, 9, { power: 2 });
    if (t % 50 === 0) reinforce(partySize() * 5, 1);
    return hero.x < XC(126);
  });
  // the wither cannon wrecks the flying machine
  S.hold(true);
  S.focus({ x: sh.x, y: sh.y }, 1.0);
  for (let i = 0; i < 5; i++) { fxExplosion(sh.x + (rnd() - 0.5) * 14 * T32, sh.y + (rnd() - 0.5) * 3 * T32, 3); SFX.play('boom', { vol: 0.8 }); shake(8); yield S.wait(10); }
  G.ships = G.ships.filter(x => x !== sh);
  yield S.say([
    ['Jaden_MAN', 'What just happened?!'],
    ['MinuteTech', 'This is one of his machines. They\u2019re firing the wither cannon on it.'],
    ['Wemmbu', "Bridge the terrain! There's an End gateway somewhere this way. Get Egg there!"],
  ]);
  S.hold(false); S.focus(null);
  S.objective('Get everyone to the End gateway \u2190');
  yield S.until(() => {
    t++;
    for (const n of ahead) if (n.npc && Math.abs(n.x - hero.x) < 18 * T32) { n.npc = false; n.team = 1; n.lookAt = null; }
    if (t % 170 === 0) volley(lead(hero), 10, 10, { power: 2 });
    if (t % 50 === 0) reinforce(partySize() * 5, 1);
    return hero.x < XC(W.portalC + 3) && hero.alive;
  });
  S.objective('');
  S.hold(true);
  endAll();
  [egg, jaden, minute].forEach((a, i) => popIn(a, W.portalC + 2 + i * 2));
  yield S.say([
    ['Wemmbu', "Go through! Don't throw a pearl, or it's going to put you at spawn with Cinderrest."],
    ['Jaden_MAN', "Let's meet at Codmaster's house. Go!"],
  ]);
  SFX.play('portal', { vol: 0.8 });
  yield S.fade(1, 0.025);
  yield S.card('Chapter 4 complete', 'Pick a Side', 160);
}

// ===================================================================================================
// CHAPTER 5: THE DEAL
// ===================================================================================================
function* ch5a(S) {
  S.world('highwater');
  const hc = W.codHouse;
  const hero = S.hero(hc - 2, { totems: 1, gaps: 4, rockets: 4, dir: 1 });
  const cod = S.spawn('Codmaster', hc + 2, { team: 2, npc: true, lookAt: hero, dir: -1 });
  const jaden = S.ally('Jaden_MAN', hc - 4, { gaps: 3 });
  jaden.bot.ai = 'idle'; jaden.lookAt = cod;
  MUSIC.play('menu');
  S.focus(cod, 1.2);
  yield S.card('Chapter 5', 'The Deal', 220);
  yield S.say([
    ['Codmaster', "Wemmbu, bro, why would you think it's a good idea to come to my house when you're being hunted?"],
    ['Wemmbu', "We're dealing with problems. It'll be fine."],
    ['Wemmbu', 'We should be safe in here. If Spoke sends the NULL into Cinderrest territory, he\u2019s going to have bigger problems than us.'],
  ]);
  S.hold(true);
  const egg = S.ally('eggchan', hc - 30, { gaps: 4 }), minute = S.ally('MinuteTech', hc - 33, { tier: 'ht2' });
  for (const a of [egg, minute]) a.bot.ai = 'idle';
  yield S.walkAll([[egg, hc - 6], [minute, hc - 8]]);
  egg.lookAt = hero; minute.lookAt = hero;
  yield S.say([
    ['eggchan', 'Thankfully, I had this cod to carry me through the journey, bro.'],
    ['MinuteTech', "I think I know his two main machines. He has the wither cannon. That's how he shot the blue skulls down on us. I think he can only summon them in the End."],
    ['Wemmbu', "Well, if it's only in the End, we have the advantage in the overworld. I have all my orbital cannons fully stocked."],
    ['MinuteTech', 'We need to get back to the Far Lands. He read out your coordinates. We need to get there before he does, or else he\u2019s going to destroy them.'],
    ['Wemmbu', 'How did he even do that?'],
    ['MinuteTech', "I think that's his second machine. Some sort of player tracker."],
    ['Wemmbu', "I have a stasis rod, but I forgot to throw another pearl in the chaos. We're going to need a pearl cannon to get to the Far Lands."],
  ]);
  // Saparata, with Cinderrest's horn
  SFX.play('growl', { vol: 0.6, rate: 0.6 });
  const sap = S.spawn('Saparata', hc + 30, { team: 2, npc: true, dir: -1 });
  const guards = [hc + 33, hc + 35].map(c => spawnCinder(c, { team: 2, npc: true }));
  yield S.walkAll([[sap, hc + 6], [guards[0], hc + 9], [guards[1], hc + 11]]);
  sap.lookAt = hero; for (const gd of guards) gd.lookAt = hero;
  S.focus(sap, 1.2);
  yield S.say([
    ['Codmaster', "Isn't that the Cinderrest horn? I didn't do anything, bro! It was them!"],
    ['Saparata', "I'm not here for violence right now. I'm not trying to kill anyone. I'm not trying to capture anyone."],
    ['Wemmbu', 'Little hard to believe that when you put a bounty on my head.'],
    ['Saparata', "Listen, Wemmbu. I know you don't like me. I don't like you either, and I don't blame you."],
    ['Saparata', "But I'm not a fan of this new king of the End, and I know you aren't either. So, let's make this simple. I propose a deal."],
    ['Saparata', "You kill Spoke and NULL for me, and I'll make sure your bounty disappears. You know, I'll even build you an ender pearl cannon to the Far Lands."],
    ['Wemmbu', 'Wait. Were you spying on us?'],
    ['Saparata', 'You get your freedom, and I get my problem solved. Everyone wins.'],
    ['Saparata', "Listen. I never want to hear anything about a King of the End dimension ever again. You understand? I already have enough on my plate as is."],
    ['Wemmbu', 'All right. Deal.'],
  ]);
  S.hold(false); S.focus(null);
  for (const a of [egg, minute, jaden]) { a.bot.ai = 'fight'; a.lookAt = null; }
  const cv = S.spawn('4CVIT', 190, { team: 2, npc: true, lookAt: hero, dir: -1 });
  for (let r = W.tops[193] + 1; r <= W.tops[193] + 5; r++) setB(193, r, r % 2 ? 'dispenser_front' : 'obsidian', 'bg');
  S.objective("Go to 4CVIT's pearl cannon \u2192");
  let said = false;
  yield S.until(() => {
    if (!said && hero.x > XC(160)) { said = true; bubble(minute, "If it comes down to it, you have to destroy your own orbital cannons, if it means Spoke's going to get them.", 260); }
    return hero.x > XC(186);
  });
  S.objective('');
  S.hold(true);
  yield S.walkAll([[egg, 183], [minute, 181], [jaden, 179]]);
  S.focus(cv, 1.2);
  yield S.say([
    ['Wemmbu', "No. I don't think I'm going to do that."],
    ['MinuteTech', "You know what's going to happen if Spoke gets his hands on those? The withers in the End, and the orbital cannons of the overworld."],
    ['Wemmbu', "Don't worry. I won't let him get them."],
    ['4CVIT', "Here it is. The pearl cannon. It'll throw you all the way to the Far Lands. Good luck."],
  ]);
  SFX.play('boom', { vol: 0.7 }); shake(8); fxExplosion(XC(193), rowY(W.tops[193] + 3), 1.5);
  for (const p of [hero, egg, minute, jaden]) { p.vy = 26; p.grounded = false; p.actor = true; SFX.play('pearlthrow', { x: p.x, vol: 0.5 }); }
  yield S.wait(30);
  yield S.fade(1, 0.04);
  S.hold(false);
}
function* ch5b(S) {
  S.world('entrance');
  const edge = W.flEdge;
  const hero = S.hero(edge + 12, { totems: 2, gaps: 6, rockets: 3, dir: 1 });
  const egg = S.ally('eggchan', edge + 8, { gaps: 6 }), minute = S.ally('MinuteTech', edge + 15, { tier: 'ht2' }), jaden = S.ally('Jaden_MAN', edge + 5, { tier: 'ht1' });
  const spoke = S.spawn('SpokeIsHere', 232, { team: 2, npc: true, lookAt: hero, dir: -1 });
  G.orbitalOn = true; G.orbitalCd = 300;
  // NULL's obsidian tunnel: a roofed tube they build, block by block, toward the Far Lands
  const tube = { head: 168 };
  const build = c => { const t = W.tops[c]; setB(c, t + 4, 'obsidian'); for (let r = t + 1; r <= t + 3; r++) setB(c, r, 'obsidian', 'bg'); if (W.deco[idx(c, t + 1)]) W.deco[idx(c, t + 1)] = 0; };
  for (let c = 180; c >= tube.head; c--) build(c);
  for (let i = 0; i < 6; i++) S.nul(172 + i, i < 2 ? {} : GRUNT());
  MUSIC.play('boss');
  S.focus({ x: XC(150), y: rowY(32) }, 0.8);
  yield S.say([
    ['MinuteTech', 'Before we get into battle, let me give you guys some totems.'],
    ['Wemmbu', "We need to ban them all before they reach the Far Lands. If they reach the Far Lands, the terrain's going to block my orbital cannons. And too deep in, firework rockets stop working."],
    ['Jaden_MAN', "There's someone on the ice bike. It's definitely Spoke."],
    ['Wemmbu', "I'm going to be spamming nukes, so watch out."],
    ['SpokeIsHere', 'Take cover. Cover the roof in obsidian. Continue the tunnel.'],
    ['Jaden_MAN', "They're making a tunnel! We need to stop them making this tunnel."],
  ]);
  S.focus(null);
  toast('Press ' + K('orbital') + " for an orbital strike, but TNT can't break the tunnel's obsidian roof. Fight them at the open end.", 6500);
  const taunts = { 50: '<SpokeIsHere> Continue the tunnel. We are like 50 blocks away.', 40: '<SpokeIsHere> Keep building. Keep building.', 20: '<SpokeIsHere> 20 blocks away. Go, go, go.', 8: '<SpokeIsHere> Fortify the roof. Fortify the sides.' };
  let t = 0;
  const left = () => tube.head - edge - 1;
  const obj = () => S.objective("Stop NULL's obsidian tunnel: " + Math.max(0, left()) + ' blocks to the Far Lands');
  obj();
  yield S.until(() => {
    t++;
    // the tunnel grows toward the edge; slower while you hold the mouth of it
    const mouth = XC(tube.head);
    const held = G.players.some(p => p.team === 0 && p.alive && !p.gone && Math.abs(p.x - mouth) < 5 * T32);
    if (t % (held ? 120 : 82) === 0 && tube.head > edge + 1) { tube.head--; build(tube.head); SFX.play('click', { x: mouth, vol: 0.3, rate: 0.6 }); obj(); if (taunts[left()]) chat(taunts[left()], '#9ee8ff'); }
    // NULL come down the tunnel and out of its mouth; more of them the more of you there are
    if (t % 45 === 0 && foes().length < dirCap(Math.min(30, partySize() * 5))) {
      const c = Math.min(180, tube.head + randInt(2, 8)); const n = spawnNull(c, GRUNT());
      if (rnd() < 0.15) { n.gone = true; spawnWraith(c, { kit: 'archer' }); }
    }
    return tube.head <= edge + 1;
  });
  S.objective('');
  S.hold(true);
  chat('<SpokeIsHere> We are there. Enter, everyone. It\u2019s complete.', '#9ee8ff');
  for (let i = 0; i < 6; i++) { const n = S.nul(edge + 3 + i, { team: 2, npc: true, dir: -1 }); n.walkTo = XC(4 + i); }
  S.focus(spoke, 1.0);
  yield S.say([
    ['SpokeIsHere', "Wemmbu, you're going to be left with no armor, no orbitals, and no one by your side."],
    ['Wemmbu', 'And if you came out here instead of hiding behind your army, you would die instantly.'],
    ['SpokeIsHere', 'I gave you a chance to keep your orbitals. I gave you a chance to avoid all of this. How do you not realize this is a battle you\u2019re going to lose?'],
    ['Wemmbu', "I'd rather die trying than let you take over the server like this."],
    ['SpokeIsHere', 'Take over the server? My goal is not to conquer the server. My goal is to simply preserve it. Make it a better place.'],
    ['MinuteTech', 'By killing everyone? You want to preserve it?'],
  ]);
  endAll();
  S.focus(minute, 1.15);
  yield S.say([
    ['MinuteTech', "I can't lie, we're not beating them like this. They have too many resources. They're bypassing us for the cannons."],
    ['MinuteTech', 'I need to go find a larger group and distract them. You need to go get Egg and Jaden.'],
    ['MinuteTech', 'And you need to remember what I said. If it comes down to it, you have to break the orbital cannons. We can\u2019t let Spoke get another weapon.'],
    ['MinuteTech', "I'll distract them while you go figure out what you need to do. Good luck."],
    ['Wemmbu', 'Good luck.'],
  ]);
  minute.npc = true;
  yield S.walk(minute, Math.min(CFG.COLS - 3, colOf(minute) + 30), true);
  vanish(minute, false);
  yield S.say([['Narrator', 'NULL got into the Far Lands. MinuteTech stayed behind at the entrance to hold them off, for as long as he could.']]);
  yield S.card('Chapter 5 complete', 'The Deal', 160);
}

// ===================================================================================================
// CHAPTER 6: ALONE
// ===================================================================================================
function* ch6a(S) {
  S.world('farlands');
  const hero = S.hero(64, { totems: 1, gaps: 6, rockets: 0, dir: -1 });
  const egg = S.ally('eggchan', 68), jaden = S.ally('Jaden_MAN', 71);
  for (const a of [egg, jaden]) { a.bot.ai = 'idle'; a.lookAt = hero; }
  MUSIC.play('menu');
  S.focus(hero, 1.15);
  yield S.card('Chapter 6', 'Alone', 220);
  yield S.say([
    ['Narrator', 'We crossed deeper into the Far Lands, where fireworks stop working. Past the ruins of the Zam Empire, where echoes replay old fights over and over.'],
    ['eggchan', "Wait, so are we going to the orbitals, or to the city? Isn't Spoke going to beat us to the orbitals? He already knows the location."],
    ['Wemmbu', 'You two will go to the city of OG players. Try and find Serpentbound. Ask them for help. A threat like this threatens them in the Far Lands too.'],
    ['Wemmbu', "I'm going to go to the orbitals, and I'm going to ban them all. I won't let them get them."],
    ['Jaden_MAN', 'You really got that?'],
    ['Wemmbu', 'Yeah. And I can beat them there with my elytra. And if your diplomacy doesn\u2019t work, well, my mace better.'],
    ['eggchan', "Bro, hold on. Take this. You might actually need it, for real."],
  ]);
  hero.totems++; hero.gaps += 3; SFX.play('equip', { vol: 0.7 });
  toast('Eggchan gave you a Totem of Undying and some golden apples', 3000);
  yield S.walkAll([[egg, 96], [jaden, 98]]);
  vanish(egg, false); vanish(jaden, false);
  S.focus(null);
  G.orbitalOn = true; G.orbitalCd = 300;
  S.objective('Get to your Orbital Strike Cannons \u2190');
  yield S.until(() => hero.x < XC(50));
  S.objective('');
  S.hold(true);
  // the cannons: show the whole array
  yield S.walk(hero, 40);
  hero.dir = -90;
  S.focus({ x: XC(25), y: rowY(W.cannonRow + 2) }, 0.75);
  yield S.say([
    ['Narrator', 'My Orbital Strike Cannons. A repeating machine, module after module, stretched along the Far Lands. Every one of them loaded.'],
    ['Wemmbu', "Still here. Good. Now I just have to make sure Spoke doesn't get them."],
  ]);
  S.focus(hero, 1.0);
  const spoke = S.spawn('SpokeIsHere', 66, { team: 2, npc: true, lookAt: hero, dir: -1 });
  const army = [72, 76, 80, 84].map((c, i) => S.nul(c, Object.assign(i ? GRUNT() : {}, { team: 2, npc: true, lookAt: hero })));
  MUSIC.play('boss');
  S.focus(spoke, 1.05);
  yield S.say([
    ['SpokeIsHere', 'Well. It took all this time to finally see you again.'],
    ['SpokeIsHere', "At this point, Wemmbu, it's just you against what? 600, 800 NULL?"],
    ['Wemmbu', "Hey, you guys look to be missing some netherite armor pieces there. Maybe this has been depleting your numbers a little bit."],
    ['SpokeIsHere', "But where's your friends? Where's Jaden, man? Where's Eggchan? Where's MinuteTech?"],
    ['Wemmbu', 'You know something about me, Spoke? I fight best alone. And I think you\u2019re about to find that out.'],
    ['SpokeIsHere', 'If you want to die alone, then so be it. Today, we ban Wemmbu.'],
  ]);
  for (const n of army) { n.npc = false; n.team = 1; n.lookAt = null; }
  S.hold(false); S.focus(null);
  S.objective('Hold your orbitals');
  let t = 0, k0 = hero.stats.kills;
  yield S.until(() => {
    t++;
    if (t % 55 === 0) reinforce(8, 1);
    if (t === 900) bubble(spoke, 'MinuteTech is dead because of you. Jaden will die because of you.', 240);
    if (t === 1500) bubble(spoke, 'Shields up. How are you guys dying? It\u2019s one player!', 200);
    return hero.stats.kills - k0 >= 20 || t > 150 * 60;
  });
  // NULL reach the cannons
  S.hold(true);
  for (const f of foes()) vanish(f, false);
  const wreckers = W.cannons.map(cn => S.nul(cn.c, { team: 2, npc: true }));
  S.focus({ x: XC(24), y: rowY(W.cannonRow + 2) }, 0.75);
  yield S.say([
    ['SpokeIsHere', 'This is it. These are your orbitals.'],
    ['Wemmbu', "I don't think you realize what happens when these cannons get loaded in when they're not supposed to."],
  ]);
  for (let i = 0; i < W.cannons.length; i++) {
    const cn = W.cannons[i];
    for (let c = cn.c0; c <= cn.c1; c++) for (let r = cn.r0; r <= cn.r1; r++) { if (rnd() < 0.8) W.bg[idx(c, r)] = rnd() < 0.15 ? BID.obsidian : 0; if (W.deco[idx(c, r)]) W.deco[idx(c, r)] = 0; }
    fxExplosion(XC(cn.c), rowY(cn.r), 4); SFX.play('boom', { vol: 0.9 }); shake(10);
    const w = wreckers[i]; if (w && w.alive) { w.npc = false; w.team = 1; killPlayer(w, hero, 'orbital'); }
    yield S.wait(16);
  }
  G.orbitalOn = false; G.orbitalMsg = 'Your Orbital Strike Cannons are gone.';
  S.focus(hero, 1.1);
  yield S.say([
    ['Wemmbu', 'Enjoy the void.'],
    ['Narrator', 'Some of them still worked. Then none of them did. The Orbital Strike Cannons were gone, and the NULL standing on them with them.'],
  ]);
  S.hold(false);
}
function* ch6b(S) {
  S.world('farlands', 'ruined');
  const hero = S.hero(40, { totems: 1, gaps: 3, rockets: 0, dir: 1 });
  hero.health = 7;
  G.orbitalOn = false; G.orbitalMsg = 'Your Orbital Strike Cannons are gone.';
  const nul = [52, 30].map(c => S.nul(c));
  witherCannon(-11 * T32, 37); witherCannon(13 * T32, 38);
  MUSIC.play('boss');
  chat('<SpokeIsHere> Fire the cannons. Every last cannon on these coords. Send them now.', '#9ee8ff');
  yield S.wait(80);
  chat("<SpokeIsHere> I don't care if the server crashes. I don't care how many NULL it kills. Send it on Wemmbu.", '#9ee8ff');
  S.objective('Survive the Wither Cannons', 75);
  toast('Blue wither skulls land on the red marks. Keep moving. They break even obsidian.', 5000);
  let t = 0;
  yield S.until(() => {
    t++;
    const every = Math.max(130, 260 - Math.floor(t / 30));
    if (t % every === 0) volley(lead(hero, 30) + (rnd() - 0.5) * 6 * T32, 9, 9, { power: 1.8 });
    if (t % 420 === 210) volley(hero.x + (rnd() < 0.5 ? -1 : 1) * 14 * T32, 7, 7, { power: 1.6 });
    if (t % 300 === 150 && foes().length < 4) reinforce(4, rnd() < 0.5 ? 1 : -1);
    if (t === 600) chat("Wemmbu: Spoke, I don't know if you noticed, but you're kind of banning your own guys with this.", '#d58cff');
    if (t === 1500) chat("Wemmbu: I'm out of golden apples. Any NULL want to be a loot drop for me?", '#d58cff');
    return G.objTimer <= 0;
  });
  S.objective('');
  S.hold(true);
  endAll();
  for (const n of nul) vanish(n, false);
  hero.health = Math.min(hero.health, 3);
  const fire = S.spawn('Firestar2008', colOf(hero) + 3, { team: 0, role: 'ally', tier: 'ht2', gaps: 4 });
  fire.bot.ai = 'idle'; fire.lookAt = hero;
  popIn(fire, colOf(hero) + 3);
  S.focus(fire, 1.2);
  yield S.say([
    ['Firestar2008', "Here. Take a few of these. Let's go."],
    ['Wemmbu', "Firestar? How'd you know I was out here?"],
    ['Firestar2008', "Your friends Jaden and Egg told me. They're at the city. We need to get back really quickly."],
    ['Wemmbu', 'My armor is really low, and I have no healing.'],
    ['Firestar2008', 'We have villagers. We have farms, XP farms. We have everything. You will be good to go.'],
    ['Wemmbu', 'You saw some of the battle? So you were watching, and not helping. Thanks, man.'],
    ['Firestar2008', 'I did save you, though. So I think you should be a bit more appreciative of that.'],
  ]);
  yield S.card('Chapter 6 complete', 'Alone', 160);
}

// ===================================================================================================
// CHAPTER 7: THE CITY OF GODS
// ===================================================================================================
function* ch7a(S) {
  S.world('gods');
  W.tint = 'rgba(255,90,20,0.12)';
  for (let c = 60; c < 182; c++) for (let r = 25; r < 60; r++) if (W.bg[idx(c, r)] && rnd() < 0.25) W.bg[idx(c, r)] = 0;
  const hero = S.hero(50, { totems: 1, gaps: 4, rockets: 0, dir: 1 });
  hero.health = 6;
  const fire = S.ally('Firestar2008', 47, { tier: 'ht2', gaps: 4 });
  witherCannon(16 * T32, 36);
  MUSIC.play(null);
  S.focus(hero, 1.1);
  yield S.card('Chapter 7', 'The City of Gods', 220);
  yield S.say([
    ['Firestar2008', 'Someone went through here. These are blocks from the city. What could possibly have done this? I was just here.'],
    ['Wemmbu', 'They really cooked your bridge. I see wither cannons.'],
  ]);
  S.focus(null);
  S.objective('Search the City of Gods \u2192');
  const flames = () => { if (G.tick % 5 === 0) addPart({ x: XC(randInt(60, 180)), y: rowY(randInt(26, 50)), vy: 1 + rnd(), tex: 'p:flame', size: 4, life: 40, fade: true }); };
  let said = 0, t = 0;
  yield S.until(() => {
    t++; flames();
    if (t % 200 === 0) { let x = XC(randInt(64, 176)); if (Math.abs(x - hero.x) < 10 * T32) x = hero.x + 14 * T32; skullAt(x, { power: 2.2, burnBg: true }); }
    if (!said && hero.x > XC(110)) { said = 1; bubble(fire, 'This used to be filled with every item in the game.', 220); }
    if (said === 1 && hero.x > XC(130)) { said = 2; bubble(fire, 'The villagers. They\u2019re all gone.', 200); }
    return hero.x > XC(150);
  });
  S.objective('');
  S.hold(true);
  const serp = S.spawn('Serpentbound333', 162, { team: 2, npc: true, lookAt: hero, dir: -1 });
  const egg = S.ally('eggchan', 158), jaden = S.ally('Jaden_MAN', 160), nit = S.ally('Nitenly', 165, { tier: 'ht2' });
  for (const a of [egg, jaden, nit, fire]) { a.bot.ai = 'idle'; a.lookAt = hero; }
  S.focus(jaden, 1.2);
  yield S.say([
    ['Jaden_MAN', 'Yo! Hide here. Why are you revealing our hiding spot, bro?'],
    ['Wemmbu', 'What happened here?'],
    ['eggchan', 'Once we got here, a bunch of Wraiths showed up. So they had to kill all the villagers and destroy all the loot.'],
    ['eggchan', 'And then they started shooting the wither cannon. So we just hid in here.'],
    ['Wemmbu', "So you guys destroyed all the items? That's kind of terrible. My orbitals are destroyed, and I have, like, scraps."],
  ]);
  S.focus(serp, 1.2);
  yield S.say([
    ['Serpentbound333', "Look. I know we've had our differences. But we all need to work together here. The NULL are an army of pure evil."],
    ['Serpentbound333', "They serve whoever holds the enchanted totem, which you may have seen Spoke carrying. It has corrupted many players who tried to wield them, and Spoke is no exception."],
    ['Serpentbound333', 'The player who had the NULL before Spoke was called JamatoP. He came to me and explained how much good we could do for the server with the NULL. I urged him not to use them. He didn\u2019t listen.'],
    ['Serpentbound333', 'As unstoppable as they may seem, there is a way to defeat them. Wemmbu, you need to travel to the Forge. The actual Forge.'],
    ['Serpentbound333', "There, you'll find what you need to defeat the NULL, as well as anything in the future that may threaten the server. Because the NULL is just the start."],
    ['Wemmbu', 'Okay, but what even is the Forge?'],
    ['Serpentbound333', "I'm not sure. I've never been myself. But I know the way. Follow this compass. It should lead you to the Forge."],
  ]);
  G.compass = { x: XC(CFG.COLS - 2) };
  SFX.play('levelup', { vol: 0.5 });
  toast("You received Serpentbound333's compass. It points to the Forge.", 3500);
  yield S.say([
    ['Serpentbound333', "You're the only player here who can do this. Because you're the only one I know who's willing to go far enough."],
    ['Serpentbound333', "I'm going to go make a distraction. When I do, you guys need to sneak out. Follow the compass all the way. If you fail, the entire server will be destroyed."],
  ]);
  serp.lookAt = null;
  yield S.walk(serp, 120, true);
  serp.gone = true;
  for (let i = 0; i < 3; i++) { skullAt(XC(110 + i * 6), { power: 2.6, burnBg: true }); yield S.wait(20); }
  chat('Serpentbound333 left the game', '#ffff55'); SFX.play('logoff', { vol: 0.7 });
  yield S.say([['Narrator', 'Serpentbound333 logged off rather than be captured by NULL.']]);
  S.hold(false); S.focus(null);
  for (const a of [egg, jaden, nit, fire]) { a.bot.ai = 'fight'; a.lookAt = null; }
  S.objective('Sneak out of the city: follow the compass \u2192');
  for (const c of [170, 174, 178, 182, 186, 190]) S.nul(c, c > 174 ? GRUNT() : {}); spawnWraith(196); spawnWraith(199);
  t = 0;
  yield S.until(() => { t++; flames(); if (t % 150 === 0) skullAt(hero.x + (rnd() < 0.5 ? -1 : 1) * (5 + rnd() * 8) * T32, { power: 2, burnBg: true }); return hero.x > XC(206); });
  S.objective('');
  S.hold(true);
  endAll();
  yield S.fade(1, 0.04);
  S.hold(false);
}
function* ch7b(S) {
  S.world('voidbridge');
  const hero = S.hero(44, { totems: 1, gaps: 5, rockets: 0, dir: 1 });
  const egg = S.ally('eggchan', 41), jaden = S.ally('Jaden_MAN', 39), fire = S.ally('Firestar2008', 47, { tier: 'ht2' }), nit = S.ally('Nitenly', 50, { tier: 'ht2' });
  const party = [egg, jaden, fire, nit];
  for (const a of party) { a.bot.ai = 'idle'; a.lookAt = hero; a.bot.hold = null; }
  G.compass = { x: XC(CFG.COLS - 2) };
  const spoke = S.spawn('SpokeIsHere', 22, { team: 2, npc: true, lookAt: hero, dir: 1 });
  const shooters = [14, 18, 26, 30].map(c => spawnWraith(c, { team: 2, npc: true, kit: 'archer', lookAt: hero }));
  S.nul(10, { team: 2, npc: true }); S.nul(6, { team: 2, npc: true });
  MUSIC.play('menu');
  S.focus({ x: (XC(22) + hero.x) / 2, y: hero.y + 40 }, 1.0);
  yield S.say([
    ['SpokeIsHere', 'Wemmbu. Come closer. All I want is a few words with you.'],
    ['Wemmbu', "Why don't you bridge out ten blocks closer?"],
    ['SpokeIsHere', 'Every time you get a chance to escape, a chance to flee, even after losing your most powerful weapon, you continue on. You and I both know what it takes to obtain unimaginable power. You have my respect, Wemmbu.'],
    ['SpokeIsHere', "And when I take over spawn and eliminate every last empire in my way, you will still be remembered as the most powerful player to ever join this server. But I can't afford to let you stand in my way."],
    ['Wemmbu', "You're surrounded by ten invisible dudes who don't know how to use the maces they're holding, and a guy whose username is literally just underscores. And even then, they don't want to get within fifteen blocks of me."],
    ['SpokeIsHere', "I've killed every last friend of mine to obtain the NULL."],
    ['Wemmbu', "Okay. That's sad, man."],
    ['SpokeIsHere', 'You continue on into what could possibly be an endless void. You and Eggchan and Jaden are walking to your deaths.'],
    ['Wemmbu', "Well, you're sure welcome to try."],
    ['SpokeIsHere', "Open fire. We don't cross the void until my command."],
  ]);
  for (const s of shooters) { s.npc = false; s.team = 1; s.lookAt = null; s.bot.leash = [XC(2), XC(33)]; }
  S.focus(null);
  for (const a of party) { a.bot.ai = 'idle'; a.lookAt = null; a.bot.follow = hero; }
  S.objective('Cross the void on the bridge \u2192  (mind the wind charges)');
  let t = 0;
  yield S.until(() => {
    t++;
    // the party keeps up with Wemmbu
    for (const a of party) if (Math.abs(a.x - hero.x) > 10 * T32 && t % 45 === 0) popIn(a, colOf(hero) - 2 - party.indexOf(a));
    return hero.x > XC(210);
  });
  S.objective('');
  S.hold(true);
  endAll();
  for (const s of G.players) if (s.team !== 0 && s !== spoke) vanish(s, false);
  party.forEach((a, i) => popIn(a, 212 + i * 2));
  for (const a of party) a.lookAt = hero;
  S.focus(fire, 1.2);
  yield S.say([
    ['Firestar2008', 'Speaking of. Why do you have that compass?'],
    ['Wemmbu', 'Well, Serpent gave it to me. So it\u2019s mine.'],
    ['Firestar2008', "He's my friend. I think I should actually have it."],
    ['Wemmbu', 'He gave it to me, not you.'],
    ['eggchan', "Guys, calm down. If everyone cares about who has the compass, I can hold it."],
    ['Wemmbu', "No. You're going to do something stupid and lose it."],
  ]);
  yield S.card('Chapter 7 complete', 'The City of Gods', 160);
}

// ===================================================================================================
// CHAPTER 8: THE COMPASS
// ===================================================================================================
function* ch8a(S) {
  S.world('wavy');
  const hero = S.hero(30, { totems: 1, gaps: 5, rockets: 0, dir: 1 });
  const egg = S.ally('eggchan', 27), jaden = S.ally('Jaden_MAN', 24, { tier: 'ht1' }), fire = S.ally('Firestar2008', 33, { tier: 'ht2' }), nit = S.ally('Nitenly', 36, { tier: 'ht2' });
  const party = [egg, jaden, fire, nit];
  G.compass = { x: XC(CFG.COLS - 2) };
  const villagers = ['default_ari', 'default_noor', 'default_efe', 'default_sunny', 'default_kai'].map((sk, i) => S.spawn('Villager', 124 + i * 9, { name: 'Villager', skin: sk, team: 2, npc: true, color: '#cfe8cf' }));
  MUSIC.play('menu');
  S.focus(hero, 1.0);
  yield S.card('Chapter 8', 'The Compass', 220);
  yield S.say([
    ['Narrator', "The compass led past the Forge's strange entrance: a huge circular portal over the void, beanstalks between floating islands, and knight statues covered in gold that nobody had ever looted."],
    ['Narrator', 'Then the Wavylands. One layer of grass, rolling over nothing.'],
  ]);
  // NULL come out of the portals and attack the village
  const raid = [];
  for (const pc of W.portals) { const n = S.nul(pc, { team: 2, npc: true }); fxPearl(n.x, n.y); raid.push(n); }
  raid.push(spawnWraith(W.portals[1] + 1, { team: 2, npc: true }));
  S.focus({ x: XC(145), y: rowY(30) }, 0.95);
  yield S.wait(40);
  for (const v of villagers.slice(0, 3)) { const n = raid[villagers.indexOf(v) % raid.length]; placeFighter(n, v.x - 20, groundTop(C(v.x - 20))); SFX.play('hit', { x: v.x }); v.npc = false; v.team = 1; killPlayer(v, n, 'mace'); yield S.wait(20); }
  yield S.say([
    ['Jaden_MAN', "Yo, they're appearing out of nether portals. They're banning everyone in the village!"],
    ['eggchan', "There's an obligation to life, bro. You have to save them."],
    ['Firestar2008', "No, we shouldn't do that. If the squad goes missing, he's going to know right where we are."],
    ['Wemmbu', "They're going the exact direction we need to go. We're going to have to fight them anyway. May as well strike first."],
  ]);
  for (const n of raid) { n.npc = false; n.team = 1; }
  S.nul(170); S.nul(178);
  S.focus(null);
  MUSIC.play('boss');
  S.objective('Fight the NULL raiding the village');
  let sentR = 0, tr = 0;
  const raidTotal = Math.min(40, partySize() * 8);
  yield S.until(() => { tr++; if (sentR < raidTotal && tr % 35 === 0 && foes().length < dirCap(15)) { const pc = pick(W.portals); const n = S.nul(pc, GRUNT()); fxPearl(n.x, n.y); sentR++; } return sentR >= raidTotal && foes().length === 0; });
  S.objective('');
  S.hold(true);
  MUSIC.play(null);
  for (const a of party) { a.bot.ai = 'idle'; a.lookAt = hero; }
  yield S.walkAll(party.map((a, i) => [a, colOf(hero) + (i % 2 ? 2 + i : -2 - i)]));
  S.focus(fire, 1.2);
  yield S.say([
    ['Firestar2008', "We should not have taken that fight. If we keep taking fights every time we see someone, we're slowly going to lose resources, and get banned one by one. And I don't want to get banned because of you."],
    ['Firestar2008', 'Give me the compass.'],
    ['Wemmbu', "Yeah, counterpoint. If you want the compass so bad, then come and take it. But I think we both know how that would go. So maybe just trust in your friend."],
    ['Wemmbu', 'Your little friend Serpentbound clearly trusted me over you.'],
    ['Firestar2008', "You made him choose in a moment of haste. That doesn't define him. That's not the choice he would have made if he had time to think about it."],
    ['Wemmbu', "I don't know, man. Seemed pretty thought-out to me. So either you're traveling with us, or go off on your own. I'm keeping the compass, and we're going where we need to go."],
  ]);
  fire.lookAt = null; nit.lookAt = null;
  yield S.walkAll([[fire, Math.max(2, colOf(fire) - 30)], [nit, Math.min(CFG.COLS - 3, colOf(nit) + 30)]]);
  vanish(fire, false); vanish(nit, false);
  S.focus(hero, 1.15);
  yield S.say([
    ['eggchan', "Well, now we've just divided our power against a tremendous force such as Spoke."],
    ['Narrator', "Firestar2008 went his own way. Nitenly left too, but not with him. Not long after, Nitenly was with NULL and the Wraith."],
  ]);
  S.hold(false);
}
function* ch8b(S) {
  S.world('dark');
  const hero = S.hero(6, { totems: 1, gaps: 5, rockets: 0, dir: 1 });
  const egg = S.ally('eggchan', 4), jaden = S.ally('Jaden_MAN', 2, { tier: 'ht1' });
  for (const a of [egg, jaden]) a.bot.follow = hero;
  G.compass = { x: XC(CFG.COLS - 2) };
  // NULL search parties carry torches; get too close and they see you
  const patrols = [];
  for (const [a, b] of [[40, 56], [70, 92], [104, 120], [132, 156], [168, 184], [196, 214]]) {
    const n = S.nul(a, { team: 2, npc: true }); n.torch = true; n.hold = 'b:torch'; n.pA = a; n.pB = b; n.pTo = b; n.walkTo = XC(b); patrols.push(n);
  }
  MUSIC.play(null);
  S.focus(hero, 1.2);
  yield S.say([
    ['Jaden_MAN', 'Wait, why is it so dark?'],
    ['eggchan', "Dude, I'm kind of scared. What if there's an entity in here?"],
    ['Wemmbu', 'I can see your armor glint. Just follow me. Let\u2019s move with stealth.'],
  ]);
  S.focus(null);
  chat('<SpokeIsHere> They should be right around here. There have been sightings.', '#9ee8ff');
  S.objective('Get through the dark biome without being found \u2192');
  toast("NULL's search parties carry torches. Keep your distance, or fly over them.", 5000);
  let t = 0, found = 0;
  yield S.until(() => {
    t++;
    if (t === 900) chat('<SpokeIsHere> Light up every square inch of this forest.', '#9ee8ff');
    for (const n of patrols) {
      if (!n.alive || n.gone) continue;
      if (n.npc) {
        if (n.walkTo == null) { n.pTo = n.pTo === n.pB ? n.pA : n.pB; n.walkTo = XC(n.pTo); }
        if (Math.abs(n.x - hero.x) < 4.5 * T32 && Math.abs(n.y - hero.y) < 3 * T32) {
          found++; chat('<NULL> Found them.', '#b9b9c9'); SFX.play('growl', { vol: 0.5 });
          for (const m of patrols) if (m.npc && Math.abs(m.x - hero.x) < 16 * T32) { m.npc = false; m.team = 1; m.walkTo = null; }
        }
      }
    }
    return hero.x > XC(228);
  });
  S.objective('');
  S.hold(true);
  endAll();
  for (const n of patrols) vanish(n, false);
  yield S.say([
    ['Wemmbu', found ? 'That was close. How do they even keep tracking us down?' : "I don't think they ever saw us."],
    ['Narrator', 'Through many more biomes, and through a creature so big we walked straight into its mouth, the compass led us across a sea, toward a city.'],
  ]);
  yield S.card('Chapter 8 complete', 'The Compass', 160);
}

// ===================================================================================================
// CHAPTER 9: THEONDALE
// ===================================================================================================
function* ch9a(S) {
  S.world('theondale');
  const hero = S.hero(80, { totems: 1, gaps: 4, rockets: 0, dir: 1 });
  const egg = S.ally('eggchan', 77), jaden = S.ally('Jaden_MAN', 74, { tier: 'ht1' });
  G.compass = { x: XC(CFG.COLS - 2) };
  const guards = [98, 101].map(c => S.spawn('Theondale guard', c, { name: 'Theondale guard', skin: 'default_makena', team: 2, npc: true, color: '#e8e2d8', dir: -1 }));
  const emma = S.spawn('CookieBunsquat', 137, { team: 2, npc: true, dir: -1, tier: 'ht3', style: 'allround', gaps: 4 });
  MUSIC.play('menu');
  S.focus(guards[0], 1.15);
  yield S.card('Chapter 9', 'Theondale', 220);
  yield S.say([
    ['Theondale guard', "No outsiders allowed in Theondale! Leave at once, or we're going to ban you three."],
    ['Wemmbu', "Look, if you don't want to be helpful, I can just burn this village to the ground. But I'd really prefer not to do that."],
  ]);
  S.hold(true);
  yield S.walk(emma, 104);
  emma.lookAt = jaden;
  S.focus(emma, 1.2);
  yield S.say([
    ['CookieBunsquat', 'Jaden?! How are you possibly here, bro?'],
    ['Jaden_MAN', "Emma! I haven't seen you since, like, before my pirates."],
    ['CookieBunsquat', "You guys stand down. I don't get many visitors, especially ones I recognize. You're welcome here."],
    ['CookieBunsquat', 'Grab what you need from the storehouse, and meet me at the castle. I have a lot of information you might find useful.'],
    ['Wemmbu', 'Nobody here has armor. This place is genuinely poor.'],
    ['CookieBunsquat', "We just broke out of a prison. You can't blame us."],
  ]);
  regear(hero); hero.gaps += 3; toast('You restocked from the Theondale storehouse', 3000);
  // eggchan challenges Emma for the throne
  yield S.say([
    ['eggchan', "You say you're the leader of this place? I was messed with by your denizens, and I won't tolerate this disrespect. I challenge you to a duel!"],
    ['Wemmbu', 'We are not affiliated with this dude, by the way.'],
    ['eggchan', 'Do you accept my challenge? Or will you be a coward in front of your people?'],
    ['CookieBunsquat', 'A coward? Fine. Let\u2019s do that, then.'],
  ]);
  emma.npc = false; emma.lookAt = null; emma.floorHP = 2; emma.onFloor = p => { p.regenN = 4; p.regenT = 20; };
  emma.bot = mkBrain(makeBot('allround', 'ht2')); emma.bot.ai = 'fight'; emma.gaps = 3;   // she fights for her throne (a sword duel)
  egg.floorHP = 2; egg.onFloor = () => { G.flags.eggLost = true; }; egg.dmgTaken = 0.9; egg.bot.ai = 'fight';
  jaden.bot.ai = 'idle'; jaden.lookAt = egg;
  G.pair = [egg, emma];
  S.hold(false);
  S.focus({ x: (egg.x + emma.x) / 2, y: emma.y + 30 }, 1.0);
  S.objective('Watch eggchan duel CookieBunsquat for the throne');
  let t = 0;
  yield S.until(() => { t++; G.cam.focus = { x: (egg.x + emma.x) / 2, y: Math.max(egg.y, emma.y) }; return G.flags.eggLost || t > 45 * 60; });
  if (!G.flags.eggLost) {   // Emma lands the last hit
    S.hold(true); emma.x = egg.x - facingS(egg) * 1.2 * T32; emma.dir = egg.x > emma.x ? 90 : -90; emma.swing = 14;
    SFX.play('crit', { x: egg.x }); fxHit(egg, true); egg.health = egg.floorHP; egg.kvx = Math.sign(egg.x - emma.x) * 8; egg.vy = 7;
    yield S.wait(40);
  }
  G.pair = null; emma.npc = true; egg.dmgTaken = 1; egg.floorHP = 1.5; egg.onFloor = allyFloor; egg.health = Math.max(egg.health, 4);
  S.objective('');
  S.hold(true);
  S.focus(emma, 1.2);
  yield S.say([
    ['eggchan', 'Oh, I\u2019m dead. I lost. I lost everything.'],
    ['Wemmbu', "Okay. Let's actually do what we came here to do. What do you know about the NULL?"],
    ['CookieBunsquat', "I came out to the Far Lands because I did not like the main server. I made a village with a couple of other people who wanted a safe place. That's where I met Spoke."],
    ['CookieBunsquat', 'Your stories are very similar. He had the same compass as you. He said he was getting tracked down by NULL. Soon after he came, all of us, including Spoke, got trapped in Purgatory.'],
    ['CookieBunsquat', 'Purgatory was basically a jail that NULL put us all through. It was really bad. Until apparently, Spoke took it over. Every citizen here was a prisoner of Purgatory.'],
    ['CookieBunsquat', 'Before Spoke, NULL was owned by someone named JamatoP. Spoke took it over with some kind of freaky totem. He came out of Purgatory a completely different guy. I think the totem changed him.'],
    ['CookieBunsquat', "The enchanted totem is the reason he can control NULL. If it gets popped, every single one of NULL gets banned. And that's a pretty good motivation to keep someone alive."],
    ['Wemmbu', 'Wait, really? So if we just pop Spoke\u2019s totem, all the NULL get banned?'],
    ['CookieBunsquat', "That's if you can pop his totem."],
    ['CookieBunsquat', "I have three machines that send TNT dupers into the Nether, over and over, so they can't portal in here. There are traps all over the place, and I reinforced the trees with obsidian."],
    ['CookieBunsquat', 'This is the best place to fight. We can fight Spoke together and pop his totem. Give it some thought. We have some time before Spoke arrives.'],
    ['eggchan', "Does it even make sense for us to fight here? We could just follow the compass and go."],
    ['Jaden_MAN', "But if we leave, everyone here is going to get banned. We've got to help Emma, bro."],
    ['Wemmbu', "Okay, then you're the tiebreaker, Egg. I say no. Jaden says yes."],
    ['eggchan', "If we don't fight here, this entire civilization is going to get locked up or banned. I think we can win. Ban them, take their gear, use it against them. We'll fight."],
    ['Wemmbu', "...So we're really fighting this. Yeah. I guess we're committed."],
  ]);
  S.hold(false);
}
function* ch9b(S) {
  S.world('theondale');
  const hero = S.hero(150, { totems: 2, gaps: 8, rockets: 0, dir: 1 });
  const egg = S.ally('eggchan', 146, { gaps: 5 }), jaden = S.ally('Jaden_MAN', 154, { tier: 'ht1', gaps: 5 });
  const emma = S.spawn('CookieBunsquat', 166, { team: 2, npc: true, dir: 1 });
  G.compass = { x: XC(CFG.COLS - 2) };
  MUSIC.play(null);
  // the wither cannons start on the trees, then the Cranium arrives
  S.hold(true);
  S.focus({ x: XC(200), y: rowY(34) }, 0.85);
  witherCannon(-16 * T32, 37); witherCannon(20 * T32, 38);
  for (let i = 0; i < 3; i++) { volley(XC(178), 4, 5, { power: 2.6, burnBg: true }); yield S.wait(40); }
  const cr = ship(nullSkullCells(), XC(CFG.COLS + 12), rowY(40));
  cr.tx = XC(214); cr.sp = 1.6;
  yield S.until(() => Math.abs(cr.x - cr.tx) < 2);
  yield S.say([
    ['Jaden_MAN', "What's that? It's in the mist."],
    ['eggchan', "It's Theseus's Cranium. We're actually cooked."],
    ['Wemmbu', "It's the flying machine from the End. Spoke loves his coordinated theatrics."],
  ]);
  const spoke = S.spawn('SpokeIsHere', 214, { team: 2, npc: true, dir: -1 });
  popIn(spoke, 196);
  const line = [200, 203, 206, 209, 212].map(c => S.nul(c, { team: 2, npc: true, dir: -1 }));
  yield S.walkAll([[hero, 182], [emma, 184], [egg, 180], [jaden, 186]]);
  spoke.lookAt = emma; emma.lookAt = spoke;
  S.focus({ x: (spoke.x + emma.x) / 2, y: spoke.y + 40 }, 1.1);
  yield S.say([
    ['CookieBunsquat', 'Spoke. Why are you here with your army?'],
    ['SpokeIsHere', "Emma. I didn't think I would actually see you again. To think that we would be reunited, with fugitives standing right by your side."],
    ['CookieBunsquat', "They're not fugitives. They're part of my kingdom."],
    ['SpokeIsHere', "These are fugitives that I intend on banning. And I'm giving you a chance to surrender them over. If not, there will be consequences."],
    ['CookieBunsquat', "Banning them would be like war on my kingdom. Don't you remember when you first came out here? My tiny village had nothing, and gave you everything we could. From one survivor of Purgatory to another. Just leave my kingdom alone."],
    ['SpokeIsHere', "Emma, I'm not just hunting fugitives. I'm building an empire. You saw what Purgatory did to us. I'm never letting something like that happen again. And now I wield the power of Purgatory."],
    ['SpokeIsHere', "You've brought your citizens all right here in one spot. Perfect for the recruitment. Join my empire, or be destroyed."],
    ['SpokeIsHere', "I was wrong about you too, Wemmbu. I guess the both of you haven't learned anything."],
    ['CookieBunsquat', "Oh, trust me, Spoke. I've learned a lot. Fire! Fire the real guns! Do it now!"],
  ]);
  // the arrow cannons
  vanish(spoke);
  for (const n of line) { n.npc = false; n.team = 1; }
  for (let i = 0; i < 26; i++) {
    const tgt = foes()[i % Math.max(1, foes().length)];
    if (tgt) { const sx = XC(178), sy = rowY(32); const dx = tgt.x - sx, d = Math.abs(dx) || 1; G.proj.push({ k: 'arrow', o: hero, x: sx, y: sy, px: sx, py: sy, vx: dx / d * 16, vy: 3, g: 0.3, age: 0 }); SFX.play('bow', { vol: 0.35 }); }
    yield S.wait(4);
  }
  yield S.wait(40);
  yield S.say([['CookieBunsquat', "Jaden, Wemmbu: Spoke's probably going to send his Wraiths. Make sure they don't get in the city. Secure the perimeter!"]]);
  S.hold(false); S.focus(null);
  emma.walkTo = XC(137);
  MUSIC.play('boss');
  S.objective('Defend Theondale');
  let t = 0;
  yield S.until(() => {
    t++;
    if (t % 50 === 1 && foes().length < dirCap(partySize() * 4 + 2)) { if (rnd() < 0.2) spawnWraith(edgeCol(1, 20), { kit: rnd() < 0.4 ? 'archer' : undefined }); else reinforce(99, 1); }
    if (t % 240 === 120) { let x = XC(randInt(100, 176)); if (Math.abs(x - hero.x) < 8 * T32) x += 14 * T32; skullAt(x, { power: 2.4, burnBg: true }); }
    if (t % 5 === 0) addPart({ x: XC(randInt(96, 178)), y: rowY(randInt(25, 33)), vy: 1 + rnd(), tex: 'p:flame', size: 4, life: 40, fade: true });
    return t > 90 * 60;
  });
  // Spoke comes for Wemmbu himself
  const boss = S.spawn('SpokeIsHere', Math.min(CFG.COLS - 3, colOf(hero) + 8), { team: 1, tier: 'ht1', style: 'swapper', gaps: 6, dmgTaken: 0.65, dmgDealt: 0.75, floorHP: 4, onFloor: p => { G.flags.spokeOut = true; p.npc = true; }, boss: true });
  popIn(boss, Math.min(CFG.COLS - 3, colOf(hero) + 6));
  G.boss = { p: boss, name: 'SpokeIsHere' };
  bubble(boss, 'You really thought you could stop this? It\u2019s simply futile, Wemmbu.', 220);
  openPits(colOf(hero) - 14, colOf(hero) + 14);
  S.objective('Pop Spoke\u2019s totem');
  t = 0;
  yield S.until(() => {
    t++;
    if (t === 300) bubble(hero, 'All I have to do is pop you once, right?', 180);
    if (t === 700) bubble(boss, "Don't you want to save them, Wemmbu? All of the friends you've dragged into this.", 220);
    if (t % 90 === 45 && foes().length < 8) { if (rnd() < 0.3) spawnWraith(edgeCol(1, 18)); else reinforce(99, 1); }
    return G.flags.spokeOut || t > 70 * 60;
  });
  S.objective('');
  S.hold(true);
  G.boss = null;
  S.focus(boss, 1.15);
  yield S.say([
    ['SpokeIsHere', 'Is this really it, Wemmbu? You really thought this was how it was going to end? No matter what you do, there is nothing you can do against the power of NULL.'],
  ]);
  vanish(boss);
  for (const f of foes()) vanish(f, false);
  popIn(emma, colOf(hero) - 3); emma.lookAt = hero;
  S.focus(emma, 1.2);
  yield S.say([
    ['CookieBunsquat', "The anti-portal machine is broken. We lost. You need to go. Keep following the compass. I made sure everyone else escaped."],
    ['SpokeIsHere', 'Ban Jaden. And then ban Wemmbu.'],
  ]);
  MUSIC.play('sad');
  popIn(jaden, colOf(hero) - 2);
  S.focus(jaden, 1.25);
  yield S.say([['Jaden_MAN', "Yo, they're here, run. Wemmbu, fly away, I'll catch up."]]);
  // the last stand
  const nit = S.spawn('Nitenly', Math.max(2, colOf(hero) - 22), { team: 1, tier: 'ht2', style: 'diver', gaps: 4, floorHP: 3, onFloor: p => { p.regenN = 6; p.regenT = 20; p.invuln = 40; } });
  for (let i = 0; i < 3; i++) { const n = spawnWraith(Math.max(2, colOf(hero) - 18 - i * 2)); n.duel = jaden; }
  nit.duel = jaden;
  jaden.bot.leash = [XC(colOf(jaden) - 6), XC(colOf(jaden) + 3)]; jaden.bot.hold = jaden.x; jaden.bot.ai = 'fight';
  vanish(emma, false);
  egg.actor = true;
  S.hold(false); S.focus(null);
  hero.elytra = true; hero.rockets = Math.max(hero.rockets, 4);
  openPits(colOf(hero) - 14, colOf(hero) + 14);
  S.objective('Fly away \u2192');
  let dead = false;
  yield S.until(() => {
    if (!dead && hero.x > XC(colOf(jaden) + 24)) {
      dead = true;
      jaden.floorHP = 0; jaden.onFloor = null;
      killPlayer(jaden, nit, 'mace');
      chat('Jaden_MAN was smashed by Nitenly', '#ffffff');
      setTimeout(() => chat('Jaden_MAN left the game', '#ffff55'), 900);
    }
    if (Math.abs(egg.x - hero.x) > 14 * T32 && G.tick % 60 === 0) popIn(egg, colOf(hero) - 2);
    return hero.x > XC(226);
  });
  S.objective('');
  S.hold(true);
  endAll();
  for (const p of G.players) if (p.team === 1) vanish(p, false);
  hero.dir = -90;
  yield S.wait(60);
  S.focus(hero, 1.3);
  yield S.say([['Wemmbu', 'You good? Jaden, are you good?']]);
  yield S.wait(120);
  popIn(egg, colOf(hero) - 2); egg.actor = false; egg.lookAt = hero;
  yield S.say([
    ['eggchan', "Wait. Jaden's coming, though, right?"],
    ['Wemmbu', '...Yeah. He got banned.'],
    ['eggchan', "Nah, you're trolling, bro. Are you serious? Is there anything we could do to bring him back?"],
    ['Wemmbu', "I mean, you of all people should know it's impossible to unban anyone who dies."],
    ['eggchan', 'Dude. This compass better be worth it, man.'],
    ['Wemmbu', "Yeah. I sure hope so. You don't have an elytra, right? Here. Take this for now."],
    ['Narrator', 'Emma stayed behind, like a captain going down with her ship. NULL razed Theondale, and she was presumably captured.'],
  ]);
  yield S.card('Chapter 9 complete', 'Theondale', 180);
}

// ===================================================================================================
// CHAPTER 10: THE MAZE
// ===================================================================================================
function* ch10a(S) {
  S.world('forge');
  const hero = S.hero(4, { totems: 1, gaps: 6, rockets: 0, dir: 1 });
  const egg = S.ally('eggchan', 2, { gaps: 5, elytra: true });
  egg.bot.follow = hero; egg.actor = true;
  G.compass = { x: XC(W.mazeExit) };
  const fire = S.spawn('Firestar2008', 64, { team: 2, npc: true, y: rowY(28) + T32 / 2, tier: 'ht2', gaps: 6 });
  MUSIC.play('menu');
  S.focus(hero, 1.15);
  yield S.card('Chapter 10', 'The Maze', 220);
  yield S.say([
    ['Narrator', "The compass pointed into a cave, then up a giant mushroom, and into a maze. Shriekers lined the top of it. Fly over the walls, and a Warden could come."],
    ['eggchan', "I don't think I've ever actually successfully gone through a maze."],
    ['Wemmbu', 'Stay to the right no matter what. Even at a dead end, wrap around by holding right. Eventually, we\u2019ll solve it.'],
  ]);
  S.focus(null);
  S.objective('Get through the maze (wind charges get you up the shafts)');
  toast('Press ' + K('wind') + ' under a gap in the ceiling to launch up to the next floor.', 5000);
  let met = false;
  yield S.until(() => {
    if (Math.abs(egg.x - hero.x) > 6 * T32 && G.tick % 60 === 0) popIn(egg, colOf(hero) - 1);
    if (!met && Math.abs(fire.x - hero.x) < 4 * T32 && Math.abs(fire.y - hero.y) < 2 * T32) met = true;
    return met || hero.x > XC(W.mazeExit - 6);
  });
  if (met) {
    S.hold(true);
    fire.lookAt = hero; popIn(egg, colOf(hero) - 1);
    S.focus(fire, 1.25);
    yield S.say([
      ['Wemmbu', "There's another player in the maze. Oh. It's you."],
      ['Firestar2008', 'What are you doing here?'],
      ['Wemmbu', 'What are you doing here? You ditched us. How did you even get here? You have no compass.'],
      ['Firestar2008', 'Well, I just followed the direction it was pointing. Where\u2019s Nitenly? And where\u2019s Jaden?'],
      ['Wemmbu', "Nitenly banned Jaden. He betrayed us. I think he joined the Wraiths."],
      ['Firestar2008', "What? Well, you didn't tell me that."],
      ['eggchan', 'Guys, guys, calm down. Surely we can work together. Collaboration is key here.'],
    ]);
    fire.npc = false; fire.team = 0; fire.role = 'ally'; fire.floorHP = 1.5; fire.onFloor = allyFloor; fire.lookAt = null; fire.bot.follow = hero; fire.actor = true;
    S.hold(false); S.focus(null);
    S.objective('Get through the maze (wind charges get you up the shafts)');
    yield S.until(() => {
      if (Math.abs(egg.x - hero.x) > 6 * T32 && G.tick % 60 === 0) popIn(egg, colOf(hero) - 1);
      if (Math.abs(fire.x - hero.x) > 6 * T32 && G.tick % 60 === 20) popIn(fire, colOf(hero) - 2);
      return hero.x > XC(W.mazeExit - 6);
    });
  } else { fire.npc = false; fire.team = 0; fire.role = 'ally'; fire.floorHP = 1.5; fire.onFloor = allyFloor; fire.actor = true; }
  // Spoke waits at the exit
  S.objective('');
  S.hold(true);
  popIn(egg, colOf(hero) - 1); popIn(fire, colOf(hero) - 2);
  const spoke = S.spawn('SpokeIsHere', W.maze[1] + 6, { team: 2, npc: true, lookAt: hero, dir: -1 });
  const guard = [W.maze[1] + 8, W.maze[1] + 10].map(c => S.nul(c, { team: 2, npc: true, lookAt: hero }));
  S.focus(spoke, 1.2);
  yield S.say([
    ['SpokeIsHere', 'Wemmbu. Do you have any idea what this place really is?'],
    ['SpokeIsHere', 'This was the last scenery I saw before I was taken to Purgatory. The place I lost everything, to obtain the totem I now hold in my hand.'],
    ['SpokeIsHere', 'And now, you have a chance to destroy it. To avenge your fallen friends. To avenge MinuteTech. Jaden. You could finally finish everything, just right over here.'],
    ['eggchan', 'Guys, this is an obvious trap. Just go.'],
    ['SpokeIsHere', 'It seems you\u2019ve learned. Every last one. Finish them.'],
  ]);
  vanish(spoke);
  for (const n of guard) { n.npc = false; n.team = 1; n.lookAt = null; }
  for (let i = 0; i < 7; i++) S.nul(Math.max(2, colOf(hero) - 10 - i * 2), i > 2 ? GRUNT() : {});
  G.compass = { x: XC(W.portal.c) };
  witherCannon(12 * T32, 58);
  MUSIC.play('boss');
  S.hold(false); S.focus(null);
  S.objective('Up the staircase! Follow the compass \u2192');
  let stayed = false, t = 0;
  yield S.until(() => {
    t++;
    if (!stayed && hero.x > XC(W.maze[1] + 16)) {
      stayed = true; fire.actor = false; fire.bot.follow = null;
      popIn(fire, colOf(hero) - 3);
      fire.bot.leash = [XC(colOf(fire) - 8), XC(colOf(fire) + 2)]; fire.bot.hold = fire.x;
      bubble(fire, 'You guys go. You guys go! Do your own thing.', 220);
      for (let i = 0; i < 3; i++) S.nul(Math.max(2, colOf(hero) - 14 - i * 2));
    }
    if (hero.x > XC(140) && t % 180 === 0) volley(lead(hero), 9, 9, { power: 2 });
    if (Math.abs(egg.x - hero.x) > 10 * T32 && G.tick % 60 === 0) popIn(egg, colOf(hero) - 2);
    return hero.x > XC(W.portal.c - 5);
  });
  S.objective('');
  S.hold(true);
  endAll();
  for (const p of G.players) if (p.team === 1) vanish(p, false);
  popIn(egg, W.portal.c - 6);
  S.focus({ x: XC(W.portal.c), y: rowY(W.portal.r + 2) }, 1.15);
  yield S.say([
    ['eggchan', "Wait, this place is familiar. This is the forest JamatoP took us to. The compass is pointing at the portal in the tree."],
    ['Wemmbu', "Wither cannon! It's the wither cannon! This portal leads to the Underworld. Go, go, go! Go through!"],
    ['Narrator', 'Behind us, Firestar2008 held off NULL. Nobody knows what happened to him after that.'],
  ]);
  yield S.walkAll([[hero, W.portal.c], [egg, W.portal.c - 1]]);
  SFX.play('portal', { vol: 0.9 });
  yield S.wait(60);
  yield S.fade(1, 0.015);
}

const CHAPTERS_154 = [
  { id: 'c1', title: 'The Famine', desc: 'A server-wide famine, a griefed base, bandits, and Flowtives the assassin: a bounty, a crossbow, TNT minecarts and Slow Falling arrows.', parts: [ch1a, ch1b] },
  { id: 'c2', title: 'The Emperor of the End', desc: "Spoke's End civilization and its NULL army. A house for Egg, a secret warning from MinuteTech, and Spoke's offer.", parts: [ch2a] },
  { id: 'c3', title: 'The Favour', desc: "Escape Cinderrest's spawn trap. Egg goes to find the Wraith while Wemmbu prepares for the worst.", parts: [ch3a] },
  { id: 'c4', title: 'Pick a Side', desc: "Spoke's ultimatum, the coordinates, Jaden's dive, and a desperate escape across the End.", parts: [ch4a, ch4b] },
  { id: 'c5', title: 'The Deal', desc: "Codmaster's house, Saparata's deal, 4CVIT's pearl cannon, and the battle at the entrance of the Far Lands.", parts: [ch5a, ch5b] },
  { id: 'c6', title: 'Alone', desc: 'Wemmbu defends his orbital cannons alone against Spoke and his army. Then every wither cannon fires at him.', parts: [ch6a, ch6b] },
  { id: 'c7', title: 'The City of Gods', desc: "The OG players' city has fallen. Serpentbound333's compass, and the bridge over the void.", parts: [ch7a, ch7b] },
  { id: 'c8', title: 'The Compass', desc: 'The Wavylands, the argument over the compass, and a biome so dark only torches give you away.', parts: [ch8a, ch8b] },
  { id: 'c9', title: 'Theondale', desc: "Emma's kingdom of Purgatory survivors, Egg's duel for the throne, and the battle that costs Jaden_MAN.", parts: [ch9a, ch9b] },
  { id: 'c10', title: 'The Maze', desc: "The maze, Firestar's return, Spoke's trap, and the portal in the tree.", parts: [ch10a] },
];
