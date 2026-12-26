// instant 4.2 px run, -11.5 jump, 0.6 gravity. Health and damage are shown in hearts (2 HP each).
const CFG = {
  TPS: 60, BS: 32, COLS: 180, ROWS: 120,
  moveSpeed: 4.2, jumpVel: 11.5, gravity: 0.6, maxFall: 18,
  halfW: 16, halfH: 36, spriteH: 64,         // hitbox 1 x 2.25 tiles, drawn 2 tiles tall
  iframes: 30,
  kb: { x: 8, y: 9, decay: 0.9, burstX: 1.8, burstY: 1.6 },
  // Mace: 4 HP base, +1.5 HP per block fallen (max +16), scaled by charge. Fall counts from where you last
  // landed, wind-jumped or teleported, so a pearl catch high above the ground sets up the big smash.
  mace: { raw: 6, cd: 48, minCharge: 0.2, burstCharge: 0.75, range: 32 * 1.35, airRange: 32 * 3, minFall: 1.5, bounce: 17.5 },   // Wind Burst launches you about 8 blocks
  armor: { points: 20, tough: 12, epf: 8 },   // full netherite, Protection IV
  // Spear: hold attack. Hits within 4 blocks, damage = speed x 0.2 HP (min 1, max 10).
  // Spear: its only attack is the lunge. The dash hits the first time your opponent is in front of you within
  // reach, for speed x 0.2 HP (min 1, max 10), speed measured against your target (Minecraft's spear).
  spear: { reach: 32 * 2.5, mult: 0.2, maxHP: 10, active: 24 },
  swap: { grace: 30, resetCd: 60, reach: 32 * 4 },   // a mace swing right after the spear borrows the spear's 4-block reach
  lunge: { cd: 6, ground: 10, air: 15, decay: 0.92 },           // 0.1 s cooldown
  wind: { cd: 60, minBlocks: 6, maxBlocks: 8 },
  pearl: { cd: 60, speed: 15, grav: 0.28, arm: 4, pad: 20, aimSpeed: 0.035,
           vSpeed: 13, vGrav: 0.28, wcSpeed: 21, wcGrav: 0.196, tapWindow: 24, catchDist: 14 },
  natRegen: { every: 240, amt: 0.5, delay: 120 },   // passive: 5x slower than a golden apple's Regeneration
  apple: { eat: 96, instant: 2, regenPulses: 4, regenEvery: 75, regenAmt: 0.5, abs: 2 },
  totem: { health: 0.5, abs: 4, invuln: 40 },
  roundEnd: 110,
  sep: { push: 0.5, gap: 1 },
};
const T32 = CFG.BS;
const X0 = -CFG.COLS * T32 / 2, Y0 = -180, TOP = Y0 + CFG.ROWS * T32;
const XLIM = -X0 - CFG.halfW;
const SLOTS = ['mace', 'spear'];
const ACTIONS = ['left', 'right', 'jump', 'use', 'wind', 'lunge', 'vpearl', 'apearl', 'fpearl', 'eat', 's1', 's2'];
const ACTION_LABEL = { left: 'Move left', right: 'Move right', jump: 'Jump', use: 'Attack (mace swing / spear lunge)', wind: 'Wind charge jump',
  lunge: 'Lunge', vpearl: 'Pearl up (tap again to catch it)', apearl: 'Aimed pearl (hold, release)', fpearl: 'Auto-aim pearl at enemy', eat: 'Eat golden apple',
  s1: 'Slot 1 - Mace', s2: 'Slot 2 - Spear' };
const SLOT_TEX = { mace: 'i:mace', spear: 'i:netherite_spear' };
const KEYS_DEFAULT = {
  p1: { left: 'KeyA', right: 'KeyD', jump: 'KeyW', use: 'KeyS', wind: 'Space', lunge: 'KeyC', vpearl: 'KeyX', apearl: 'KeyQ', fpearl: 'KeyF', eat: 'KeyE', s1: 'Digit1', s2: 'Digit2' },
  p2: { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', use: 'ArrowDown', wind: 'ShiftRight', lunge: 'KeyL', vpearl: 'KeyK', apearl: 'KeyJ', fpearl: 'KeyH', eat: 'KeyU', s1: 'Digit8', s2: 'Digit9' },
};
const SET_DEFAULT = {
  theme: 'auto', volume: 0.8, shake: 'on', fps: false,
  pTotem: 'full', pHit: 'full', pWind: 'full', pBreak: 'full', pSnow: 'full', pRain: 'full', weather: 'auto',
  dmgNumbers: true, smashPreview: true, aimPath: true, botDiff: 'medium', skin1: 'p1', skin2: 'p2',
  maxHealth: 10, totems: 1, apples: 16, rounds: 3, biome: 'random', terrain: 1,
};

// ===== UTIL =====
const rnd = Math.random;
const randInt = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const D2R = Math.PI / 180;
const rowY = r => Y0 + T32 / 2 + r * T32;
const cellC = x => Math.floor((x - X0) / T32);
const cellR = y => Math.floor((y - Y0) / T32);
const half = v => Math.round(v * 2) / 2;

// ===== WORLD =====
const B = { AIR: 0, DEEPSLATE: 9, STONE: 1, DIRT: 2, GRASS: 3, SNOWGRASS: 4, SAND: 5, SANDSTONE: 6, BEDROCK: 8, COBBLE: 11, COAL: 12, IRON: 13, GOLD: 14, DIAMOND: 15, REDSTONE: 16, LAPIS: 17, COPPER: 18 };
const BDEF = [];
function bdef(id, tex) { BDEF[id] = { tex: 'b:' + tex }; }
bdef(B.STONE, 'stone'); bdef(B.DEEPSLATE, 'deepslate'); bdef(B.DIRT, 'dirt'); bdef(B.GRASS, 'grass_block_side'); bdef(B.SNOWGRASS, 'grass_block_snow');
bdef(B.SAND, 'sand'); bdef(B.SANDSTONE, 'sandstone'); bdef(B.BEDROCK, 'bedrock'); bdef(B.COBBLE, 'cobblestone');
bdef(B.COAL, 'coal_ore'); bdef(B.IRON, 'iron_ore'); bdef(B.GOLD, 'gold_ore'); bdef(B.DIAMOND, 'diamond_ore');
bdef(B.REDSTONE, 'redstone_ore'); bdef(B.LAPIS, 'lapis_ore'); bdef(B.COPPER, 'copper_ore');
const DECO_TEX = [null, 'b:short_grass', 'b:dandelion', 'b:poppy', 'b:dead_bush'];
const BIOMES = { plains: 'Plains', desert: 'Desert', snowy: 'Snowy Plains' };
const W = { grid: new Uint8Array(CFG.COLS * CFG.ROWS), deco: new Uint8Array(CFG.COLS * CFG.ROWS), surf: [], biome: 'plains', bg: [], weather: 'clear' };
const idx = (c, r) => r * CFG.COLS + c;
function inGrid(c, r) { return c >= 0 && c < CFG.COLS && r >= 0 && r < CFG.ROWS; }
function blockAt(c, r) { return inGrid(c, r) ? W.grid[idx(c, r)] : B.AIR; }
// outside the map left, right and below counts as solid; the sky above is open
function solidAt(c, r) { return r < 0 ? true : (c < 0 || c >= CFG.COLS || r >= CFG.ROWS) ? false : W.grid[idx(c, r)] !== B.AIR; }
function boxHitsBlocks(x0, y0, x1, y1) {
  const e = 0.0001;
  const c0 = cellC(x0 + e), c1 = cellC(x1 - e), r0 = cellR(y0 + e), r1 = cellR(y1 - e);
  for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) if (solidAt(c, r)) return true;
  return false;
}
function surfaceY(x) { const c = clamp(cellC(x), 0, CFG.COLS - 1); return rowY(W.surf[c]) + T32 / 2; }

function genWorld(opts) {
  const g = W.grid; g.fill(0); W.deco.fill(0); W.surf = [];
  let biome = opts.biome;
  if (biome === 'random' || !BIOMES[biome]) biome = ['plains', 'desert', 'snowy'][randInt(0, 2)];
  W.biome = biome;
  // PvP Club's terrain: a random walk of the surface depth (rows from the top), clamped to 14-30% of the
  // world height, then smoothed twice. Hills option: flat, as PvP Club, or steeper.
  const H = CFG.ROWS, amp = opts.terrain, raw = [];
  const lo = Math.floor(H * 0.14), hi = Math.floor(H * 0.30);
  let h = Math.floor(H * 0.21);
  for (let c = 0; c < CFG.COLS; c++) {
    if (amp > 0) { const r = rnd(); const p = amp === 2 ? 0.36 : 0.28; if (r < p) h++; else if (r < p * 2) h--; }
    h = clamp(h, lo, hi);
    raw.push(amp ? h : Math.floor(H * 0.21));
  }
  const sm = raw.slice();
  for (let pass = 0; pass < 2; pass++) for (let c = 1; c < CFG.COLS - 1; c++) sm[c] = Math.round((raw[c - 1] + raw[c] * 2 + raw[c + 1]) / 4);
  for (let c = 0; c < CFG.COLS; c++) {
    const top = H - 1 - sm[c]; W.surf.push(top);          // our rows count up from the bottom
    const dirt = 3 + randInt(0, 2), deep = 8 + randInt(0, 2), bed = 2 + randInt(0, 1);
    for (let r = 0; r <= top; r++) {
      const d = top - r; let id;
      if (r < bed) id = B.BEDROCK;
      else if (r < deep) id = (r === bed && rnd() < 0.5) ? B.BEDROCK : B.DEEPSLATE;
      else if (biome === 'desert') id = d < 2 ? B.SAND : d <= dirt ? B.SANDSTONE : B.STONE;
      else id = d === 0 ? (biome === 'snowy' ? B.SNOWGRASS : B.GRASS) : d <= dirt ? B.DIRT : B.STONE;
      g[idx(c, r)] = id;
    }
  }
  for (let i = 0; i < g.length; i++) if (g[i] === B.STONE && rnd() < 0.06) {
    const t = rnd();
    g[i] = t < 0.4 ? B.COAL : t < 0.65 ? B.IRON : t < 0.78 ? B.COPPER : t < 0.86 ? B.REDSTONE : t < 0.92 ? B.LAPIS : t < 0.97 ? B.GOLD : B.DIAMOND;
  }
  for (let c = 0; c < CFG.COLS; c++) {
    const top = W.surf[c], t = g[idx(c, top)], i = idx(c, top + 1);
    if (t === B.GRASS && rnd() < 0.35) W.deco[i] = rnd() < 0.8 ? 1 : (rnd() < 0.5 ? 2 : 3);
    else if (t === B.SAND && rnd() < 0.1) W.deco[i] = 4;
    else if (t === B.SNOWGRASS && rnd() < 0.12) W.deco[i] = 1;
  }
  const wm = opts.weather;
  if (wm === 'auto') W.weather = biome === 'snowy' ? 'snow' : biome === 'plains' ? (rnd() < 0.3 ? 'rain' : 'clear') : 'clear';
  else W.weather = wm;
}

// ===== STATE =====
const G = { mode: 'boot', match: null, players: [], items: [], parts: [], floats: [], weather: [], proj: [], tick: 0, shake: 0, settings: null, keys: null, save: null, clickUse: false, mouseHeld: false,
  cam: { x: 0, y: 0, s: 2, init: false } };
// teams: everyone fights the other team. other(p) = the nearest living enemy (the one bots and aim assist care about)
function enemiesOf(p) { return G.players.filter(q => q.team !== p.team); }
function other(p) {
  let best = null, bd = Infinity;
  for (const q of G.players) if (q.team !== p.team && q.alive) { const d = Math.abs(q.x - p.x) + Math.abs(q.y - p.y) * 0.5; if (d < bd) { bd = d; best = q; } }
  return best || enemiesOf(p)[0] || p;
}
function pickTarget(b) {
  const foes = G.players.filter(q => q.team !== b.team && q.alive);
  if (foes.length <= 1) return foes[0] || other(b);
  // paired off for a duel: stay on your partner until one of you is down
  if (b.duel && b.duel.alive) return b.duel;
  const brawl = G.match && G.match.flow === 'brawl';
  const mates = G.players.filter(q => q !== b && q.team === b.team && q.alive && q.bot);
  let best = null, bs = Infinity;
  for (const q of foes) {
    let sc = Math.abs(q.x - b.x) + Math.abs(q.y - b.y) * 0.5;
    sc += (brawl ? 1.5 : 4) * T32 * mates.filter(m => m.bot.pick === q).length;            // someone already has that one: spread out (less so in a mosh pit)
    if (q.duel && q.duel.alive && q.duel !== b) sc += 3 * T32;                               // leave other people's duels alone while there are free targets
    if (q === b.bot.pick) sc -= 2 * T32;                                                     // stay on the current target
    if (q.bot && q.bot.pick && q.bot.pick.team === b.team && q.bot.pick.human) sc -= 4 * T32;  // peel: it is attacking our person
    if (sc < bs) { bs = sc; best = q; }
  }
  return best;
}
function teamAlive(t) { return G.players.some(q => q.team === t && q.alive); }

function mkPlayer(id, opts) {
  return {
    id, team: opts.team != null ? opts.team : (id === 0 ? 0 : 1), isBot: !!opts.bot, bot: opts.bot || null, skin: opts.skin, human: !opts.bot, ctrl: opts.ctrl,
    x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, kvx: 0, lvx: 0, dir: id === 0 ? 90 : -90, faceTo: 0,
    grounded: false, fallH: 0,
    maxH: 10, health: 10, abs: 0, alive: true, totems: 1, gaps: 8, invuln: 0, hurtT: 99,
    regenN: 0, regenT: 0, natT: 0,
    slot: 1, prevSlot: 1, swapT: 0, swapResetT: 0,
    cd: { mace: 0, lunge: 0, wind: 0, pearl: 0 }, spearLunge: 0, lungeHit: false,
    tapT: 0, aim: null, eat: -1, swing: 0, swingSmash: false, landFall: 0, landGrace: 0, hitFlash: 0, swapGlow: 0, spearAnim: 0, lungeFx: 0,
    key: {}, prev: {}, bufUse: 0,
    stats: { dealt: 0, pops: 0, smashes: 0, best: 0, jabs: 0, maceHits: 0, catches: 0, pearls: 0, lunges: 0, gaps: 0 },
  };
}
function resetFighter(p, x) {
  const S = G.settings, prac = p.isBot && p.bot.D.practice;
  Object.assign(p, { x, y: surfaceY(x) + CFG.halfH + 2 * T32, vx: 0, vy: 0, kvx: 0, lvx: 0, grounded: false, alive: true, abs: 0, invuln: 0, hurtT: 99, regenN: 0, regenT: 0, natT: 0,
    maxH: S.maxHealth, health: S.maxHealth, totems: prac ? 999 : S.totems, gaps: S.apples, slot: 1, prevSlot: 1, swapT: 0, swapResetT: 0, tapT: 0, aim: null, eat: -1, swing: 0, spearAnim: 0, spearLunge: 0, lungeHit: false, bufUse: 0, landGrace: 0, key: {}, prev: {} });
  p.fallH = p.y; p.px = p.x; p.py = p.y; p.dir = 90; p.hitFlash = 0;
  for (const k in p.cd) p.cd[k] = 0;
  if (p.bot) Object.assign(p.bot, { appleCd: 0, lastDealt: p.stats.dealt, runT: 0, dive: false, diveT: 0, catchT: 0, dodgeT: 0, hist: [], stuck: 0, threatPrev: false });
}
function bodyBox(p) { return [p.x - CFG.halfW, p.y - CFG.halfH, p.x + CFG.halfW, p.y + CFG.halfH]; }
function touchingSolid(p) { const b = bodyBox(p); return boxHitsBlocks(b[0], b[1], b[2], b[3]); }
function footRow(p) { return cellR(p.y - CFG.halfH + 1); }
const facingS = p => p.dir > 0 ? 1 : -1;
const fightOn = () => !!G.match && G.match.state === 'fight' && G.match.countdown <= 0;

// ===== GAME LOGIC: physics (PvP Club's player loop) =====
// Instant run speed, knockback and lunge as separate decaying velocities, tile-snapping collision.
function moveX(p, dx) {
  if (!dx) return;
  let nx = p.x + dx;
  const r0 = cellR(p.y - CFG.halfH + 0.001), r1 = cellR(p.y + CFG.halfH - 0.001);
  if (dx > 0) { const c = cellC(nx + CFG.halfW - 0.001); for (let r = r0; r <= r1; r++) if (solidAt(c, r)) { nx = X0 + c * T32 - CFG.halfW; break; } }
  else { const c = cellC(nx - CFG.halfW); for (let r = r0; r <= r1; r++) if (solidAt(c, r)) { nx = X0 + (c + 1) * T32 + CFG.halfW; break; } }
  p.x = clamp(nx, -XLIM, XLIM);
}
function moveY(p, dy) {
  let ny = p.y + dy, landed = false, ceil = false;
  const c0 = cellC(p.x - CFG.halfW + 0.001), c1 = cellC(p.x + CFG.halfW - 0.001);
  if (dy < 0) { const r = cellR(ny - CFG.halfH); for (let c = c0; c <= c1; c++) if (solidAt(c, r)) { ny = Y0 + (r + 1) * T32 + CFG.halfH; landed = true; break; } }
  else if (dy > 0) { const r = cellR(ny + CFG.halfH - 0.001); for (let c = c0; c <= c1; c++) if (solidAt(c, r)) { ny = Y0 + r * T32 - CFG.halfH; ceil = true; break; } }
  p.y = ny;
  return { landed, ceil };
}
function physics(p) {
  p.px = p.x; p.py = p.y;
  if (!p.alive) return;
  const k = p.key, wasAir = !p.grounded, fallFrom = p.fallH;
  let move = 0;
  if (k.left) move -= 1; if (k.right) move += 1;
  if (move) p.dir = move > 0 ? 90 : -90;
  if (p.isBot && p.faceTo) p.dir = p.faceTo > 0 ? 90 : -90;
  p.kvx = Math.abs(p.kvx) > 0.15 ? p.kvx * CFG.kb.decay : 0;
  p.vx = move * CFG.moveSpeed;
  const dx = p.vx + p.kvx + p.lvx;
  p.lvx = Math.abs(p.lvx) > 0.15 ? p.lvx * CFG.lunge.decay : 0;
  if (k.jump && p.grounded) { p.vy = CFG.jumpVel; p.grounded = false; }
  p.vy = Math.max(-CFG.maxFall, p.vy - CFG.gravity);
  moveX(p, dx);
  const res = moveY(p, p.vy);
  if (res.landed) { p.vy = 0; p.grounded = true; }
  else if (res.ceil) { p.vy = 0; p.grounded = false; }
  else p.grounded = false;
  // a smash pressed on the landing frame still counts (4-frame grace with the fall it just made)
  if (p.grounded && wasAir) { p.landFall = Math.max(0, (fallFrom - p.y) / T32); p.landGrace = 4; }
  if (p.grounded) p.fallH = p.y; else if (p.y > p.fallH) p.fallH = p.y;
  if (p.y > TOP + 380) { p.y = TOP + 380; if (p.vy > 0) p.vy = 0; }
}
// fighters gently push apart instead of overlapping (PvP Club's soft separation)
function separate() {
  // fighters can touch but never overlap: push each pair apart along x (unless one is clearly above the other)
  const ps = G.players.filter(p => p.alive), W2 = CFG.halfW * 2;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
    const a = ps[i], c = ps[j];
    const overlapX = W2 - Math.abs(a.x - c.x);
    if (overlapX <= 0 || Math.abs(a.y - c.y) >= CFG.halfH * 1.6) continue;
    let diff = a.x - c.x; if (diff === 0) diff = (rnd() < 0.5 ? -1 : 1) * 0.01;
    const dir = diff < 0 ? -1 : 1, half = overlapX / 2;
    const ax = a.x; moveX(a, dir * half); const moved = Math.abs(a.x - ax);
    moveX(c, -dir * (overlapX - moved));                       // if a hit a wall, c takes the rest
    if (Math.abs(a.x - c.x) < W2 - 0.5) moveX(a, dir * (W2 - Math.abs(a.x - c.x)));
  }
}

// ===== damage / health =====
function hurt(v, hearts, attacker, o) {
  o = o || {};
  if (!v.alive || v.invuln > 0 || hearts <= 0) return false;
  if (!G.match || G.match.state !== 'fight') return false;
  const soak = Math.min(v.abs, hearts);
  v.abs -= soak; v.health -= hearts - soak;
  v.invuln = CFG.iframes; v.hurtT = 0;
  if (attacker) attacker.stats.dealt += hearts;
  if (o.dir) {
    v.kvx = o.dir * CFG.kb.x * (o.burst ? CFG.kb.burstX : 1);
    v.vy = CFG.kb.y * (o.burst ? CFG.kb.burstY : 1); v.grounded = false;
    if (v.human) v.hitFlash = 12;
    v.fallH = v.y;
  }
  SFX.play(o.sound || 'hit', { x: v.x, vol: 0.8 }); SFX.play('hurt', { x: v.x, vol: 0.5 });
  if (G.settings.dmgNumbers) addFloat(v.x, v.y + 44, hearts, o.crit);
  if (v.health <= 0.001) {
    if (v.totems > 0) popTotem(v);
    else killPlayer(v);
  }
  return true;
}
function popTotem(p) {
  p.totems--; p.health = CFG.totem.health; p.abs = CFG.totem.abs; p.invuln = CFG.totem.invuln;
  p.regenN = CFG.apple.regenPulses; p.regenT = CFG.apple.regenEvery; p.eat = -1; p.stats.pops++;
  SFX.play('totem', { x: p.x, vol: 1 }); fxTotem(p);
}
function killPlayer(p) {
  p.health = 0; p.abs = 0; p.alive = false; p.eat = -1; p.aim = null;
  fxDeath(p); SFX.play('hurt', { x: p.x, vol: 1 });
  // leftover golden apples drop on the ground for anyone still fighting
  if (p.gaps > 0) { G.items.push({ x: p.x, y: p.y, px: p.x, py: p.y, vx: (rnd() - 0.5) * 3, vy: 5, count: p.gaps, age: 0 }); p.gaps = 0; }
  if (!teamAlive(p.team)) endRound(1 - p.team);
}
// ---------- dropped golden apples ----------
const DROP = { life: 60 * 20, pickup: 28, grav: 0.4 };
function updateItems() {
  for (const it of G.items) {
    it.age++; it.px = it.x; it.py = it.y;
    it.vy = Math.max(-12, it.vy - DROP.grav); it.x += it.vx; it.vx *= 0.95;
    const ny = it.y + it.vy;
    if (it.vy < 0 && solidAt(cellC(it.x), cellR(ny - 6))) { it.y = Y0 + (cellR(ny - 6) + 1) * T32 + 6; it.vy = 0; it.vx *= 0.5; } else it.y = ny;
    if (it.age > 20) for (const q of G.players) {
      if (!q.alive || Math.abs(q.x - it.x) > DROP.pickup || Math.abs(q.y - it.y) > CFG.halfH + 10) continue;
      q.gaps += it.count; it.dead = true;
      SFX.play('click', { x: it.x, vol: 0.7 }); fxSparkle(it.x, it.y, [255, 215, 90], 10);
      if (G.settings.dmgNumbers) G.floats.push({ x: it.x, y: it.y + 20, v: 0, label: '+' + it.count, t: 0 });
      break;
    }
    if (it.age > DROP.life) it.dead = true;
  }
  G.items = G.items.filter(it => !it.dead);
}
function drawItems(alpha) {
  const g = R.g, s = R.s;
  for (const it of G.items) {
    if (it.age > DROP.life - 120 && (it.age >> 3) % 2) continue;   // blinks before it disappears
    const x = SX(it.px + (it.x - it.px) * alpha), y = SY(it.py + (it.y - it.py) * alpha) - 4 * s * (1 + Math.sin(it.age * 0.08)), w = 16 * s;
    spr('i:golden_apple', x - w / 2, y - w / 2, w, w);
    if (it.count > 1) { g.font = `bold ${Math.round(10 * s)}px ui-monospace,monospace`; g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText('x' + it.count, x + s, y - w / 2 - 2 * s + s); g.fillStyle = '#ffe680'; g.fillText('x' + it.count, x, y - w / 2 - 2 * s); }
  }
}
function timers(p) {
  for (const k in p.cd) if (p.cd[k] > 0) p.cd[k]--;
  if (p.invuln > 0) p.invuln--;
  p.hurtT++;
  if (p.swapT > 0) p.swapT--; if (p.swapResetT > 0) p.swapResetT--;
  if (p.tapT > 0) p.tapT--; if (p.bufUse > 0) p.bufUse--;
  if (p.landGrace > 0) p.landGrace--;
  if (p.swing > 0) p.swing--; if (p.spearAnim > 0) p.spearAnim--; if (p.lungeFx > 0) p.lungeFx--; if (p.swapGlow > 0) p.swapGlow--;
  if (!p.alive) return;
  if (p.health < p.maxH && p.hurtT > CFG.natRegen.delay) {
    if (++p.natT >= CFG.natRegen.every) { p.natT = 0; p.health = Math.min(p.maxH, p.health + CFG.natRegen.amt); }
  } else p.natT = 0;
  if (p.regenN > 0 && --p.regenT <= 0) { p.health = Math.min(p.maxH, p.health + CFG.apple.regenAmt); p.regenN--; p.regenT = CFG.apple.regenEvery; }
}

// ===== items & actions =====
const maceCharge = p => 1 - p.cd.mace / CFG.mace.cd;
function selectSlot(p, i) {
  if (p.slot === i || p.eat >= 0) return;
  p.prevSlot = p.slot; p.slot = i; p.swapT = CFG.swap.grace; p.spearLunge = 0;
  // attribute swap: switching onto the mace reads as fully charged (at most once a second)
  if (i === 0 && p.swapResetT === 0 && p.cd.mace > 0) { p.cd.mace = 0; p.swapResetT = CFG.swap.resetCd; }
  if (p.human && p.ctrl === 'p1') paintTouchIcons();
}
function actions(p) {
  const k = p.key, pk = p.prev, ed = a => k[a] && !pk[a];
  if (!p.alive || !fightOn()) { p.aim = null; return; }
  for (let i = 0; i < SLOTS.length; i++) if (ed('s' + (i + 1))) selectSlot(p, i);
  if (p.eat >= 0) { // chewing blocks everything else
    if (++p.eat >= CFG.apple.eat) finishApple(p);
    return;
  }
  if (ed('eat')) { startApple(p); if (p.eat >= 0) return; }
  if (ed('wind')) windJump(p);
  if (ed('lunge')) lunge(p);
  if (ed('vpearl')) vertPearlKey(p);
  if (ed('fpearl')) autoPearl(p, 0);
  // aimed pearl: hold to sweep the aim, let go to throw
  if (k.apearl) {
    if (!p.aim && !pk.apearl && p.cd.pearl === 0) p.aim = { a: 0, d: 1 };
    else if (p.aim) { p.aim.a += p.aim.d * CFG.pearl.aimSpeed; if (p.aim.a >= Math.PI) { p.aim.a = Math.PI; p.aim.d = -1; } if (p.aim.a <= 0) { p.aim.a = 0; p.aim.d = 1; } }
  } else if (p.aim) { const a = p.aim.a; p.aim = null; throwPearl(p, facingS(p) * Math.cos(a) * CFG.pearl.speed, Math.sin(a) * CFG.pearl.speed); }
  const it = SLOTS[p.slot];
  if (it === 'mace') {
    if (ed('use')) p.bufUse = p.grounded ? 10 : 60;
    if (p.bufUse > 0 && maceCharge(p) >= CFG.mace.minCharge) {
      // falling: hold an early press until the target comes into reach (or the buffer runs out)
      const wait = !p.grounded && p.bufUse > 1 && !maceReach(p, other(p), p.prevSlot === 1 && p.swapT > 0);
      if (!wait) { swingMace(p); p.bufUse = 0; }
    }
  } else if (it === 'spear') {
    if (ed('use')) lunge(p);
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
  p.regenN = CFG.apple.regenPulses; p.regenT = CFG.apple.regenEvery; p.abs = Math.max(p.abs, CFG.apple.abs);
  fxSparkle(p.x, p.y + 10, [255, 215, 90], 10);
}

// ---------- mace ----------
function smashBonus(b) { return b <= 3 ? 4 * b : b <= 8 ? 12 + 2 * (b - 3) : 22 + (b - 8); }
// Minecraft's armor formula (armor points + toughness), then Protection's enchantment reduction; result in hearts
function armorHearts(raw) {
  const a = CFG.armor.points, t = CFG.armor.tough;
  const f = Math.min(20, Math.max(a / 5, a - raw / (2 + t / 4)));
  return raw * (1 - f / 25) * (1 - Math.min(20, CFG.armor.epf) / 25) / 2;
}
function fallBlocks(p) { return Math.max(0, (p.fallH - p.y) / T32); }
function maceDamage(p, charge) {
  let fb = fallBlocks(p), air = !p.grounded && p.vy < 0;
  if (!air && p.landGrace > 0) { fb = p.landFall; air = true; }
  const smash = air && fb > CFG.mace.minFall;
  // Minecraft: 6 base, smash adds +4 per block for the first 3 blocks, +2 per block up to 8, +1 per block after
  const raw = (CFG.mace.raw + (smash ? smashBonus(fb) : 0)) * charge;
  return { hearts: Math.round(armorHearts(raw) * 10) / 10, smash, fb, raw };
}
function maceReach(a, v, borrow) {
  if (!v.alive) return false;
  const air = !a.grounded || a.landGrace > 0, r = borrow ? CFG.swap.reach : air ? CFG.mace.airRange : CFG.mace.range;
  const dx = v.x - a.x, dy = v.y - a.y;
  if (!air && (facingS(a) > 0 ? dx < -8 : dx > 8)) return false;
  return dx * dx + dy * dy <= r * r;
}
function swingMace(p) {
  const e = other(p), charge = maceCharge(p);
  const borrow = p.prevSlot === 1 && p.swapT > 0;
  p.cd.mace = CFG.mace.cd; p.swing = 18;
  const md = maceDamage(p, charge);
  p.swingSmash = md.smash;
  if (borrow) p.swapT = 0;
  void e;
  const burst = md.smash && charge >= CFG.mace.burstCharge;
  const big = md.fb >= 5;
  let any = false;
  for (const t of enemiesOf(p)) {
    if (!maceReach(p, t, borrow)) continue;
    const dir = Math.sign(t.x - p.x) || facingS(p);
    if (!hurt(t, md.hearts, p, { dir, burst, crit: md.smash, sound: md.smash ? (big ? 'smashheavy' : t.grounded ? 'smash' : 'smashair') : 'hit' })) continue;
    any = true; p.stats.maceHits++;
    if (md.smash) { p.stats.smashes++; p.stats.best = Math.max(p.stats.best, md.hearts); fxSmash(t, md.fb); shake(Math.min(12, 3 + md.fb)); }
    else { fxHit(t, false); shake(2); }
  }
  if (!any) return;
  if (borrow) { fxSparkle(p.x, p.y, [255, 215, 60], 10); p.swapGlow = 22; }
  if (burst) { p.vy = CFG.mace.bounce; p.fallH = p.y; p.grounded = false; fxWind(p.x, p.y - CFG.halfH); SFX.play('wind', { x: p.x, vol: 0.6 }); }
}
// ---------- spear (hold) ----------
function speedOf(p) { return Math.hypot(p.vx + p.kvx + p.lvx, p.vy); }
// charge damage comes from how fast you and your target close on each other (Minecraft's spear)
function relSpeed(p, e) { return Math.hypot((p.vx + p.kvx + p.lvx) - (e.vx + e.kvx + e.lvx), p.vy - e.vy); }
function spearHearts(p, tgt) { const t = tgt || other(p), s = t && t !== p ? relSpeed(p, t) : speedOf(p); return Math.max(1, Math.round(Math.min(CFG.spear.maxHP, s * CFG.spear.mult))) / 2; }
function spearReach(a, v) {
  if (!v.alive) return false;
  const dx = v.x - a.x, dy = v.y - a.y;
  if (facingS(a) > 0 ? dx < -8 : dx > 8) return false;
  return dx * dx + dy * dy <= CFG.spear.reach * CFG.spear.reach;
}
function spearLungeHit(p) {
  let e = null;
  for (const t of enemiesOf(p)) if (spearReach(p, t) && (!e || Math.abs(t.x - p.x) < Math.abs(e.x - p.x))) e = t;
  if (!e) return;
  const h = spearHearts(p, e), fast = h >= 1.5;
  p.lungeHit = true;
  if (!hurt(e, h, p, { dir: Math.sign(e.x - p.x) || facingS(p), crit: fast, sound: 'spearhit' })) return;
  p.spearAnim = 16; p.stats.jabs++;
  fxHit(e, fast); shake(fast ? 3 : 1.5);
}
// ---------- lunge (with the spear in hand it is the spear's attack) ----------
function lunge(p) {
  if (p.cd.lunge > 0) return;
  p.cd.lunge = CFG.lunge.cd;
  const air = !p.grounded;
  p.lvx = facingS(p) * (air ? CFG.lunge.air : CFG.lunge.ground); p.kvx = 0;
  if (air) p.vy *= 0.5;
  p.lungeFx = 20; p.stats.lunges++;
  if (SLOTS[p.slot] === 'spear') { p.spearLunge = CFG.spear.active; p.lungeHit = false; spearLungeHit(p); }
  SFX.play('lunge', { x: p.x, vol: 0.7 });
}
// ---------- wind charge jump ----------
function windJump(p) {
  if (p.cd.wind > 0) return;
  p.cd.wind = CFG.wind.cd;
  const blocks = CFG.wind.minBlocks + rnd() * (CFG.wind.maxBlocks - CFG.wind.minBlocks);
  p.vy = Math.sqrt(2 * CFG.gravity * blocks * T32); p.grounded = false; p.fallH = p.y;
  SFX.play('windthrow', { x: p.x, vol: 0.5 }); SFX.play('wind', { x: p.x, vol: 0.9 });
  fxWind(p.x, p.y - CFG.halfH + 4);
}
// ---------- ender pearls ----------
function teleport(p, x, feetY) {
  p.x = clamp(x, -XLIM, XLIM); p.y = Math.min(TOP - 20, feetY + CFG.halfH);
  let n = 0; while (touchingSolid(p) && n < 200) { p.y += 1; n++; }
  p.vx = 0; p.vy = 0; p.kvx = 0; p.lvx = 0; p.grounded = false; p.fallH = p.y; p.px = p.x; p.py = p.y;
  fxPearl(p.x, p.y); SFX.play('pearlland', { x: p.x, vol: 0.7 });
}
function throwPearl(p, vx, vy) {
  if (p.cd.pearl > 0) return false;
  p.cd.pearl = CFG.pearl.cd; p.stats.pearls++;
  G.proj.push({ k: 'pearl', o: p, x: p.x, y: p.y + 14, px: p.x, py: p.y + 14, vx, vy, g: CFG.pearl.grav, age: 0 });
  SFX.play('pearlthrow', { x: p.x, vol: 0.6 });
  return true;
}
function vertPearlKey(p) {
  // second tap while our vertical pearl is flying: fire a fast wind charge up to catch it
  if (p.tapT > 0 && G.proj.some(q => q.k === 'vpearl' && q.o === p)) {
    G.proj.push({ k: 'wc', o: p, x: p.x, y: p.y + 14, px: p.x, py: p.y + 14, vx: 0, vy: CFG.pearl.wcSpeed, g: CFG.pearl.wcGrav, age: 0 });
    p.tapT = 0; SFX.play('windthrow', { x: p.x, vol: 0.5 });
    return;
  }
  if (p.cd.pearl > 0) return;
  p.cd.pearl = CFG.pearl.cd; p.tapT = CFG.pearl.tapWindow; p.stats.pearls++;
  G.proj.push({ k: 'vpearl', o: p, x: p.x, y: p.y + 14, px: p.x, py: p.y + 14, vx: 0, vy: CFG.pearl.vSpeed, g: CFG.pearl.vGrav, age: 0 });
  SFX.play('pearlthrow', { x: p.x, vol: 0.6 });
}
function autoPearl(p, err) {
  if (p.cd.pearl > 0) return false;
  const e = other(p); if (!e.alive) return false;
  const dx = e.x - p.x; let dy = e.y - (p.y + 14);
  if (dx) p.dir = dx > 0 ? 90 : -90;
  const t = Math.hypot(dx, dy) / CFG.pearl.speed;
  dy += 0.5 * CFG.pearl.grav * t * t;          // aim above to cancel the drop
  const ang = Math.atan2(dy, dx) + (err || 0);
  return throwPearl(p, Math.cos(ang) * CFG.pearl.speed, Math.sin(ang) * CFG.pearl.speed);
}
function hitsBody(x0, y0, x1, y1, e, pad) {
  if (!e.alive) return false;
  const b = bodyBox(e); b[0] -= pad; b[1] -= pad; b[2] += pad; b[3] += pad;
  for (let i = 0; i <= 8; i++) { const t = i / 8, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return true; }
  return false;
}
function updateProj() {
  for (const q of G.proj) {
    if (q.dead) continue;
    q.age++; q.px = q.x; q.py = q.y;
    q.x += q.vx; q.y += q.vy; q.vy -= q.g;
    const o = q.o;
    if (!o.alive || !G.match || G.match.state !== 'fight') { q.dead = true; continue; }
    if (q.k === 'wc') {
      // catch our own vertical pearl: teleport to where they meet
      const vp = G.proj.find(v => v.k === 'vpearl' && v.o === o && !v.dead && Math.abs(v.x - q.x) < T32 && q.y >= v.y - CFG.pearl.catchDist);
      if (vp) {
        const cy = (q.y + vp.y) / 2;
        teleport(o, q.x, cy); fxWind(q.x, cy); SFX.play('wind', { x: q.x, vol: 0.8 });
        o.stats.catches++; q.dead = vp.dead = true; continue;
      }
      if (q.vy < -4 || cellR(q.y) >= CFG.ROWS || solidAt(cellC(q.x), cellR(q.y))) { fxWind(q.x, q.y); q.dead = true; }
      continue;
    }
    const e = q.age >= CFG.pearl.arm ? enemiesOf(o).find(t => hitsBody(q.px, q.py, q.x, q.y, t, CFG.pearl.pad)) : null;
    if (e) { teleport(o, e.x, e.y - CFG.halfH); q.dead = true; continue; }
    const c = cellC(q.x), r = cellR(q.y);
    if (c < 0 || c >= CFG.COLS || r >= CFG.ROWS) { q.dead = true; continue; }
    if (solidAt(c, r)) {
      // land on the last free spot along the path
      let lx = q.px, ly = q.py;
      for (let i = 1; i <= 8; i++) { const t = i / 8, x = q.px + (q.x - q.px) * t, y = q.py + (q.y - q.py) * t; if (solidAt(cellC(x), cellR(y))) break; lx = x; ly = y; }
      teleport(o, lx, ly - 2); q.dead = true;
    }
  }
  G.proj = G.proj.filter(q => !q.dead);
}
function simPearl(p, vx, vy, n) { // aim preview
  let x = p.x, y = p.y + 14; const pts = [];
  for (let i = 0; i < n; i++) { x += vx; y += vy; vy -= CFG.pearl.grav; pts.push([x, y]); if (solidAt(cellC(x), cellR(y)) || enemiesOf(p).some(t => hitsBody(x, y, x, y, t, CFG.pearl.pad))) break; }
  return pts;
}

// ===== ROUNDS =====
function startRound() {
  const m = G.match; m.state = 'fight'; m.countdown = 0; m.fightT = 0; m.timer = 0;
  G.proj = []; G.items = [];
  const c = Math.floor(CFG.COLS / 2);
  const teamGame = G.players.length > 2;
  m.flow = !teamGame ? 'duel' : ['brawl', 'duels', 'mixed'][randInt(0, 2)];
  m.banner = '';   // how the round plays out stays hidden
  const gapT = m.flow === 'duels' || m.flow === 'mixed' ? 4 : 2;
  for (const team of [0, 1]) {
    // teams start 16 tiles apart, teammates 2 tiles behind each other; a person on a bot team spawns second so an ally takes point
    const line = G.players.filter(p => p.team === team);
    const hi = line.findIndex(p => p.human);
    if (hi === 0 && line.length > 1 && !line[1].human) line.splice(1, 0, line.shift());
    line.forEach((p, k) => {
      const col = team === 0 ? c - 8 - gapT * k : c + 8 + gapT * k;
      resetFighter(p, X0 + col * T32 + T32 / 2);
      if (team === 1) p.dir = -90;
    });
  }
  // pair fighters off for duels (front with front, and so on)
  G.players.forEach(p => { p.duel = null; });
  if (teamGame && m.flow !== 'brawl') {
    const A = G.players.filter(p => p.team === 0).sort((p, q) => q.x - p.x), Bt = G.players.filter(p => p.team === 1).sort((p, q) => p.x - q.x);
    for (let i = 0; i < Math.min(A.length, Bt.length); i++) if (m.flow === 'duels' || rnd() < 0.55) { A[i].duel = Bt[i]; Bt[i].duel = A[i]; }
  }
  G.cam.init = false;
}
function endRound(winner) {
  const m = G.match; if (!m || m.state !== 'fight') return;
  m.score[winner]++; m.state = 'roundEnd'; m.timer = CFG.roundEnd; m.lastWin = winner;
  if (m.type !== 'demo' && G.players.some(q => q.team === winner && q.human)) SFX.play('confirm', { vol: 0.6 });
}
function updateRounds() {
  const m = G.match; if (!m) return;
  if (m.countdown > 0) { m.countdown--; if (m.countdown === 0) m.fightT = 25; }
  else if (m.fightT > 0) m.fightT--;
  if (m.state !== 'roundEnd') return;
  if (--m.timer > 0) return;
  if (m.score[0] >= m.need || m.score[1] >= m.need) {
    if (m.type === 'demo') { m.score = [0, 0]; m.round = 1; startRound(); m.countdown = 0; return; }
    endMatch(); return;
  }
  m.round++; startRound();
  if (m.type === 'demo') m.countdown = 0;
}

// ===== BOTS =====
// One brain, five settings (PvP Club's difficulty presets). Bots press the same keys a person would.
// Tiers, lowest to highest. Skill sets how well a bot plays; the big jumps sit between HT5-LT4, HT3-LT2 and LT1-HT1.
const TIERS = [
  { id: 'lt5', name: 'LT5', skill: 0.12, focus: 0.12, style: 'turtle' }, { id: 'ht5', name: 'HT5', skill: 0.2, focus: 0.2, style: 'phantom' },
  { id: 'lt4', name: 'LT4', skill: 0.42, focus: 0.42, style: 'turtle' }, { id: 'ht4', name: 'HT4', skill: 0.48, focus: 0.5, style: 'sky' },
  { id: 'lt3', name: 'LT3', skill: 0.55, focus: 0.58, style: 'phantom' }, { id: 'ht3', name: 'HT3', skill: 0.62, focus: 0.66, style: 'diver' },
  { id: 'lt2', name: 'LT2', skill: 0.85, focus: 0.7, style: 'allround' }, { id: 'ht2', name: 'HT2', skill: 0.9, focus: 0.72, style: 'sky' },
  { id: 'lt1', name: 'LT1', skill: 0.95, focus: 0.74, style: 'swapper' }, { id: 'ht1', name: 'HT1', skill: 1.5, focus: 0.95, style: 'diver' },
];
// every habit grows with skill (rates are per 60 fps frame)
function skillParams(k) {
  const q = Math.min(1, k * 0.92 + (k > 1 ? 0.08 : 0)), p15 = Math.pow(Math.min(k, 1.15), 1.5);
  return { skill: q, stars: k < 0.3 ? 1 : k < 0.6 ? 2 : k < 0.8 ? 4 : 6, react: Math.max(0, Math.round(12 * (1 - k))),
    pearl: 0.022 * q * q, apple: 0.35 + 0.3 * q, appleCd: Math.round(320 - 170 * q), dodge: 0.5 * q, mace: 0.22 * p15,
    lunge: 0.11 * p15, wind: 0.06 * p15, catchC: 0.55 * q * q, diveWind: 0.55 * q, smash: 0.8 + 0.3 * k,
    catchDive: q < 0.3 ? 0 : 0.035 * Math.pow(Math.min(k, 1.2), 3), punish: k >= 0.9,
    // HT2 and above: the spear lunge becomes their movement (gap closing, dodging, hit and run), 0 below HT2
    mobility: k >= 0.9 ? Math.min(1.5, 1 + (k - 0.9) * 1.0) : 0 };
}
const SKINS = ['p1', 'p2', 'itz', 'golf', 'cold', 'donut', 'clown', 'marl', 'rasp', 'fresh', 'khal', 'swig', 'king', 'daq'];
const TIER_SKIN = { lt5: 'itz', ht5: 'golf', lt4: 'cold', ht4: 'donut', lt3: 'fresh', ht3: 'khal', lt2: 'swig', ht2: 'marl', lt1: 'rasp', ht1: 'daq' };
const DIFFS = TIERS.map(t => Object.assign({ id: t.id, name: t.name, focus: t.focus }, skillParams(t.skill)));
const DIFF_HINT_UNUSED = { easy: 'Slow reactions, rarely dodges, barely uses the kit.', medium: 'Reacts quickly and starts mixing in the kit.', hard: 'Fast reactions, dodges, dives and pearl catches.', extreme: 'Instant reactions and the full kit at its best.' };
const PRACTICE = { id: 'practice', name: 'Practice', skin: 'itz', practice: true, stars: 0, desc: 'A training dummy that stands still and never runs out of totems. Practise your pearl catches and smashes here.' };
// mul: multiply the difficulty's habit; min: at least this much (scaled by skill); add: flat change; the rest are behaviours
const STYLES = [
  { id: 'allround', name: 'All-rounder', skin: 'cold', desc: 'Uses the whole kit evenly: spear lunges, mace dives, pearls and the odd catch.' },
  { id: 'diver', name: 'Mace Diver', skin: 'clown', desc: 'Wind-charges straight up and smashes down, then rides the Wind Burst for another one.', mul: { mace: 2.5 }, min: { mace: 0.06, diveWind: 0.75, wind: 0.015 } },
  { id: 'sky', name: 'Sky Catcher', skin: 'king', desc: 'Lives on pearl catches. Goes ten blocks up and drops the mace on you, and punishes you for eating.', mul: { mace: 0.5 }, min: { catchDive: 0.02, catchC: 0.75, pearl: 0.006 }, punish: true },
  { id: 'lancer', name: 'Lancer', skin: 'golf', desc: 'Spear only. Lunges in from range, lunges again in the air and never stops moving.', mul: { mace: 0.1, lunge: 1.5 }, min: { lunge: 0.03 }, airLunge: 0.04, spearOnly: true },
  { id: 'swapper', name: 'Swapper', skin: 'marl', desc: 'Lunges in with the spear, then swaps to a fully charged mace that borrows the spear\'s reach.', min: { lunge: 0.03 }, swap: true },
  { id: 'phantom', name: 'Pearl Phantom', skin: 'rasp', desc: 'Pearls onto you, lands a hit, then pearls or lunges straight back out before you can answer.', mul: { pearl: 3 }, min: { pearl: 0.012, lunge: 0.03 }, hitRun: 0.25 },
  { id: 'turtle', name: 'Turtle', skin: 'donut', desc: 'Keeps its distance, pokes with lunges, eats early and pearl-catches out of trouble. Patient and hard to finish off.', add: { apple: 0.12 }, min: { catchDive: 0.012, catchC: 0.6 }, kite: 2.2, punish: true },
];
// Skill comes only from the tier: reactions, attack focus, dodging, smash timing, eating discipline. A playstyle can
// only change habits (how often it dives, lunges, pearls or catches, when it eats) and add special moves.
const SKILL_KEYS = ['skill', 'stars', 'react', 'focus', 'dodge', 'smash', 'appleCd', 'mobility'];
const HABITS = ['mace', 'lunge', 'wind', 'pearl', 'catchDive', 'airLunge'];
// balance knob per style: scales its attacking habits (how often, not how well), tuned so styles are even
const STYLE_AGGR = { allround: 0.965, diver: 0.959, sky: 0.917, lancer: 0.997, swapper: 1.046, phantom: 1.053, turtle: 1.091 };
// HT2 and above lean aggressive: Mace Diver, Lancer, Swapper and Pearl Phantom come up twice as often
const AGGR_STYLES = ['diver', 'lancer', 'swapper', 'phantom'];
// the HT2+ lunge moves, each switchable for tuning (qa/mobparts.js)
const MOB = { dodge: 1, run: 0,   // run (lunge back out after a hit) tested weaker: HT2+ stays on you instead
  threat: 1, gap: 1, weave: 1, punish: 1, chase: 1, combo: 1 };
function pickStyle(diffId) {
  const Df = DIFFS.find(x => x.id === diffId), hi = Df && Df.mobility > 0;
  const w = STYLES.map(s => hi && AGGR_STYLES.includes(s.id) ? 2 : 1), tot = w.reduce((a, b) => a + b, 0);
  let r = rnd() * tot; for (let i = 0; i < STYLES.length; i++) { r -= w[i]; if (r < 0) return STYLES[i].id; }
  return STYLES[0].id;
}
function makeBot(styleId, diffId) {
  if (styleId === 'practice') return Object.assign({}, PRACTICE);
  const St = STYLES.find(x => x.id === styleId) || STYLES[0], Df = DIFFS.find(x => x.id === diffId) || DIFFS[1];
  const D = Object.assign({}, Df, { style: St.id, styleName: St.name, name: Df.name, skin: TIER_SKIN[Df.id] || St.skin, diffName: '' });
  for (const k in St.mul || {}) D[k] = (D[k] || 0) * St.mul[k];
  for (const k in St.min || {}) D[k] = Math.max(D[k] || 0, St.min[k] * Df.skill);
  for (const k in St.add || {}) D[k] = (D[k] || 0) + St.add[k];
  D.apple = Math.min(0.85, D.apple);
  D.airLunge = (St.airLunge || 0) * Df.skill; D.hitRun = (St.hitRun || 0) * Df.skill;
  for (const k of HABITS) D[k] = (D[k] || 0) * (STYLE_AGGR[St.id] || 1);
  for (const k of SKILL_KEYS) D[k] = Df[k];        // the tier, and only the tier, sets skill
  D.swap = !!St.swap; D.spearOnly = !!St.spearOnly; D.kite = St.kite || 0; D.punish = !!(Df.punish || St.punish);
  return D;
}
// Counters are tactics, not skill: facing the style it counters, a bot switches to a game plan that exploits it.
// Nothing about its reactions, focus or dodging changes, and the countered bot is not weakened at all.
// The counter circle: each playstyle beats the next one and loses to the one before it.
const COUNTERS = { lancer: 'sky', sky: 'turtle', turtle: 'phantom', phantom: 'diver', diver: 'swapper', swapper: 'allround', allround: 'lancer' };
const COUNTER_WHY = { lancer: 'rushes in before a pearl catch can set up', sky: 'drops on it from above and punishes its early eating', turtle: 'holds its ground and outlasts the hit and run',
  phantom: 'pearls out from under the dives', diver: 'smashes from above, out of reach of the ground combo', swapper: 'punishes a predictable approach with its borrowed reach', allround: 'mixes dives over its ground lunges' };
const COUNTER_TACTIC = {
  lancer: { mul: { lunge: 2, pearl: 2, catchDive: 0 }, set: { kite: 0 } },            // rush a Sky Catcher before the catch sets up
  sky: { mul: { catchDive: 2.5, mace: 1.5 }, set: { punish: true } },                   // drop on a Turtle from above, punish its eating
  turtle: { mul: { lunge: 1.6 }, set: { kite: 3.2, hitRun: 0 } },                        // hold the line against Pearl Phantom's pearl-ins
  phantom: { mul: { pearl: 2 }, set: { hitRun: 0.6 } },                                  // pearl out from under Mace Diver's dives
  diver: { mul: { mace: 1.8 }, set: { diveWind: 0.9 } },                                 // smash a Swapper from above, out of its ground combo
  swapper: { mul: { lunge: 1.8 } },                                                      // borrowed reach punishes the All-rounder's approach
  allround: { mul: { mace: 2, catchDive: 2, lunge: 0.5 } },                              // dive over the Lancer's ground lunges
};
let TACTIC_K = 1;
function counterVariants(D) {
  const t = COUNTER_TACTIC[D.style] || {}, win = Object.assign({}, D);
  for (const k in t.mul || {}) win[k] = (win[k] || 0) * (1 + (t.mul[k] - 1) * TACTIC_K);
  Object.assign(win, t.set || {});
  for (const k of SKILL_KEYS) win[k] = D[k];
  return { base: D, win, lose: D };
}
function counterMode(b, e) {
  const br = b.bot;
  if (!br || br.D.practice) return;
  if (!br.vars) br.vars = counterVariants(br.D);
  const me = br.vars.base.style, them = e && e.bot && !e.bot.D.practice ? (e.bot.vars ? e.bot.vars.base.style : e.bot.D.style) : null;
  const D = them && COUNTERS[me] === them ? br.vars.win : br.vars.base;
  if (br.D !== D) { br.D = D; br.L = D; }
}
function applyCounters() { /* counters apply live, per target (see counterMode) */ }
function mkBrain(D) { return { D, appleCd: 0, lastDealt: 0, runT: 0, hist: [], dive: false, diveT: 0, catchT: 0, dodgeT: 0, dodgeDir: 0, threatPrev: false, stuck: 0, lastX: 0 }; }
const chance = p => rnd() < p; // presets are per 60 fps frame, like PvP Club
// lower tiers hesitate: some attack presses just do not happen
function botTick(b) {
  if (b.bot && !b.bot.D.practice) b.bot.pick = b.alive ? pickTarget(b) : null;
  if (b.alive) counterMode(b, b.bot.pick || other(b));
  botThink(b);
  const D = b.bot && b.bot.D; if (!D || D.practice) return;
  const focus = D.focus != null ? D.focus : Math.min(1, 0.15 + 0.85 * D.skill * D.skill);
  if (rnd() > focus) { b.key.use = false; if (!D.mobility) b.key.lunge = false; }   // HT2+ never hesitates on a movement lunge
}
function botThink(b) {
  const br = b.bot, D = br.D, e = (br.pick && br.pick.alive) ? br.pick : other(b), K = {};
  if (br.tgt !== e) { br.tgt = e; br.hist = []; }
  b.key = K; b.faceTo = 0;
  br.hist.push({ x: e.x, y: e.y }); if (br.hist.length > 32) br.hist.shift();
  if (!b.alive || !e.alive || !fightOn()) return;
  const seen = br.hist[Math.max(0, br.hist.length - 1 - (D.react || 0) * 2)];
  const dx = seen.x - b.x, dist = Math.abs(dx), face = dx >= 0 ? 1 : -1;
  b.faceTo = face;
  if (D.practice) return;
  const want = s => { if (b.slot !== s) K['s' + (s + 1)] = true; };
  const T = T32;
  // the catch: second tap a few ticks after the pearl goes up
  if (br.catchT > 0 && --br.catchT === 0) K.vpearl = true;
  if (b.eat >= 0) {
    moveDir(-face, K);
    if (D.stars >= 4 && b.grounded && chance(D.stars >= 6 ? 0.06 : 0.03)) K.jump = true;
    navigate(b, K);
    return;
  }
  const hpF = b.health / b.maxH;
  // eat only when actually low, never on top of a running regeneration, and not back to back.
  // Smarter bots wait for a gap (opponent 4+ blocks away) unless they are in real danger.
  if (br.appleCd > 0) br.appleCd--;
  // HT2+ makes room with a lunge first, even when low; it only eats in your face when nearly dead with no lunge ready
  const safe = D.mobility ? (dist > 3.5 * T || (hpF < 0.25 && b.cd.lunge > 0)) : (D.stars < 6 || dist > 3 * T || hpF < 0.4);
  if (b.gaps > 0 && hpF < D.apple && (b.regenN === 0 || hpF < 0.3) && br.appleCd === 0 && !br.dive) {
    if (safe) { K.eat = !b.prev.eat; if (K.eat) br.appleCd = D.appleCd; moveDir(-face, K); return; }
    // too close to eat: back off first (and sometimes wind-jump away) to make room.
    // HT2+: lunge away (again and again as the lunge recharges) to open the gap fast, then eat
    moveDir(-face, K);
    if (D.mobility && b.cd.lunge === 0) { b.faceTo = -face; K.lunge = true; if (b.grounded && chance(0.3)) K.jump = true; }
    else if (b.grounded && b.cd.wind === 0 && chance(0.03)) K.wind = true;
    navigate(b, K); return;
  }

  // ---------- grab dropped golden apples ----------
  if (G.items.length && !br.dive) {
    let it = null, bd = Infinity;
    for (const q of G.items) { const d = Math.abs(q.x - b.x); if (q.age > 20 && d < bd) { bd = d; it = q; } }
    if (it && bd < 10 * T && (bd < dist * 0.7 || hpF < 0.6)) { moveDir(Math.sign(it.x - b.x) || 1, K); navigate(b, K); return; }
  }
  // ---------- dodge what's coming ----------
  const smashIn = D.mobility && !e.grounded && e.vy < -3 && e.y > b.y + T && dist < 3 * T && e.slot === 0;   // a mace dive coming down on us
  const threat = ((e.swing > 6 || e.spearLunge > 0) && dist < 4.2 * T) || smashIn;
  // HT2+: sidestep with a lunge (away, or straight through and past a diver)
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

  // ---------- hit and run (Pearl Phantom) ----------
  if (b.stats.dealt > br.lastDealt + 0.01) {
    br.lastDealt = b.stats.dealt;
    // HT2+: after landing a hit, lunge back out of reach before the trade comes (then re-engage)
    if (D.mobility && MOB.run && !D.hitRun && !br.dive && b.cd.lunge === 0 && rnd() < 0.15 * D.mobility) { b.faceTo = -face; K.lunge = true; br.runT = 8; }
    if (D.hitRun && !br.dive && rnd() < D.hitRun) {
      br.runT = 30;
      if (b.cd.lunge === 0 && rnd() < 0.75) { b.faceTo = -face; K.lunge = true; }
      else if (b.cd.pearl === 0) { const a = 0.75; throwPearl(b, -face * Math.cos(a) * CFG.pearl.speed, Math.sin(a) * CFG.pearl.speed); }
    }
  }
  if (br.runT > 0) { br.runT--; moveDir(-face, K); navigate(b, K); return; }
  // ---------- pearl-catch dive: go high, then smash from above (and punish anyone who stops to eat) ----------
  if (b.cd.pearl === 0 && D.catchDive && dist < 5 * T && br.catchT === 0 && !G.proj.some(q => q.o === b && q.k === 'vpearl') &&
      (chance(D.catchDive) || (D.punish && e.eat >= 0 && e.eat < 12))) {
    startCatch(b, K); br.dive = true; br.diveT = 0; want(0); navigate(b, K); return;
  }
  // ---------- mace dive ----------
  const setup = (D.stars >= 6 ? 12 : D.stars >= 4 ? 9 : D.stars >= 2 ? 7.5 : 6) * T;
  if (!br.dive && D.mace > 0 && dist < setup && chance(D.mace) && (b.grounded || (D.stars >= 6 && b.vy > -2))) {
    br.dive = true; br.diveT = 0; want(0);
    if (b.cd.wind === 0 && rnd() < D.diveWind) K.wind = true;
    else if (b.grounded) K.jump = true;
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

  // ---------- ground game: spear pressure, mace up close (the swap gives an instant full charge) ----------
  const melee = CFG.mace.range * 0.75;
  // Swapper: right after a spear lunge, swap to the mace and swing with the borrowed 4-block reach
  if (D.swap) {
    if (b.slot === 0 && b.prevSlot === 1 && b.swapT > 0 && maceCharge(b) >= 0.9 && maceReach(b, e, true) && !b.prev.use) { K.use = true; navigate(b, K); return; }
    if (b.slot === 1 && b.cd.lunge > 0 && dist < 3.8 * T && (b.swapResetT === 0 || maceCharge(b) >= 0.9)) { want(0); moveDir(face, K); navigate(b, K); return; }
  }
  // air lunge (Lancer)
  if (D.airLunge && !b.grounded && b.slot === 1 && b.cd.lunge === 0 && dist < 3 * T && !b.prev.use && chance(D.airLunge)) K.use = true;
  // Turtle: back off while the lunge recharges, come in only when it is ready
  if (D.kite && dist < D.kite * T && b.cd.lunge > 0 && !threat) { want(1); moveDir(-face, K); navigate(b, K); return; }
  if (dist > melee || D.spearOnly) {
    want(1); moveDir(face, K);
    if (b.slot === 1 && b.cd.lunge === 0 && dist < 3.5 * T && !b.prev.use && rnd() < 0.02 + 0.1 * D.skill * D.skill * (D.spearOnly ? 1.5 : 1)) K.use = true; // lunge in with the spear
  }
  else {
    want(0);
    if (b.slot === 0 && maceCharge(b) >= (D.stars >= 4 ? 0.9 : 0.6) && maceReach(b, e, false) && !b.prev.use && rnd() < 0.5 + D.stars * 0.08) K.use = true;
    else if (D.stars >= 4 && maceCharge(b) < 0.5 && b.swapResetT === 0 && chance(0.025)) want(1); // hop to the spear and back
  }
  const lungeMax = (D.stars >= 6 ? 12 : D.stars >= 4 ? 9 : 7) * T;
  if (dist > melee && dist < lungeMax && b.cd.lunge === 0 && chance(D.lunge)) { want(1); if (b.slot === 1) K.use = true; else K.lunge = true; }
  // HT2+: the lunge is how they move AND how they attack
  if (D.mobility) {
    const eLoaded = (e.slot === 0 && maceCharge(e) >= 0.7 && Math.abs(e.x - b.x) < CFG.mace.range * 1.25) || (e.slot === 1 && e.cd.lunge === 0 && Math.abs(e.x - b.x) < 3.2 * T);
    const opening = e.eat >= 0 || (e.slot === 0 && maceCharge(e) < 0.5) || e.cd.lunge > 2 || (e.invuln > 0 && e.invuln < 5);   // eating, empty mace, lunge spent, hit-invulnerability ending
    const fleeing = Math.sign(e.vx + e.kvx + e.lvx) === face && Math.abs(e.vx + e.kvx + e.lvx) > 2;          // moving away from us
    // combo: our spear lunge just connected -> swap to the mace and swing with the borrowed spear reach
    if (MOB.combo && b.slot === 1 && b.lungeHit && b.cd.mace === 0) { want(0); }
    if (b.cd.lunge === 0 && !K.use && !K.lunge) {
      const spearIn = () => { b.faceTo = face; want(1); if (b.slot === 1) K.use = true; else K.lunge = true; };
      if (MOB.punish && opening && dist < 4 * T && chance(0.3 * D.mobility)) spearIn();                       // punish the window with a spear lunge
      else if (MOB.chase && fleeing && dist > melee && dist < 9 * T && chance(0.2 * D.mobility)) spearIn();     // run them down
      else if (eLoaded) { if (MOB.threat && chance(0.3 * D.mobility)) { b.faceTo = -face; K.lunge = true; br.dodgeT = 8; br.dodgeDir = -face; } }   // out of a loaded mace's reach, never into it
      else if (MOB.gap && dist > melee * 1.4 && chance(0.08 * D.mobility)) { b.faceTo = face; K.lunge = true; }   // chain lunges to close in
      else if (MOB.weave && dist <= 5 * T && dist > melee * 0.6 && chance(0.05 * D.mobility)) { const out = rnd() < 0.25; b.faceTo = out ? -face : face; K.lunge = true; if (!out) want(1); }
    }
  }
  if (D.wind > 0 && b.cd.wind === 0 && chance(D.wind)) {
    K.wind = true;
    if (dist < (D.stars >= 6 ? 8 : D.stars >= 4 ? 7 : 6) * T && rnd() < (D.stars >= 6 ? 0.55 : D.stars >= 4 ? 0.35 : 0.22)) { br.dive = true; br.diveT = 0; want(0); }
  }
  // pearls: close the gap, or go up for a catch
  const wantP = (dist > 5 * T && chance(D.pearl)) || (D.stars >= 6 && hpF < 0.4 && chance(0.025)) || (D.stars >= 6 && dist > 8 * T && chance(0.01)) ||
    (D.stars === 4 && hpF < 0.3 && chance(0.01)) || (D.stars === 2 && hpF < 0.35 && chance(0.004));
  if (wantP && b.cd.pearl === 0) {
    let c = D.catchC;
    if (D.stars >= 6 && (dist > 6 * T || hpF < 0.45)) c = 0.8; else if (D.stars === 4 && (dist > 7 * T || hpF < 0.35)) c = 0.4; else if (D.stars === 2 && dist > 8 * T) c = 0.14;
    if (rnd() < c) { startCatch(b, K); if (D.stars >= 6 && rnd() < 0.45) { br.dive = true; br.diveT = 0; want(0); } }
    else autoPearl(b, (rnd() - 0.5) * (D.stars >= 6 ? 0.1 : 0.3));
  }
  navigate(b, K);
}
function startCatch(b, K) { if (b.cd.pearl > 0) return; K.vpearl = true; b.bot.catchT = 7 + randInt(0, 5); }  // second tap ~0.12-0.2 s later
function moveDir(s, K) { if (s > 0) { K.right = true; K.left = false; } else if (s < 0) { K.left = true; K.right = false; } }
function navigate(b, K) {
  const br = b.bot, s = K.right ? 1 : K.left ? -1 : 0;
  if (!s || !b.grounded) { br.stuck = 0; return; }
  if (b.x * s > XLIM - 10) { K.left = K.right = false; return; }
  const fr = footRow(b), nc = cellC(b.x + s * 14);
  if (solidAt(nc, fr) && !solidAt(nc, fr + 1) && !solidAt(nc, fr + 2)) K.jump = true;
  if (Math.abs(b.x - br.lastX) < 0.4) br.stuck++; else br.stuck = 0;
  br.lastX = b.x;
  if (br.stuck > 12) K.jump = true;
  if (br.stuck > 40 && b.cd.wind === 0) K.wind = true;
}

// ===== AUDIO =====
// MP3 files start with ~20-40 ms of encoder padding and quiet lead-in: cut it so a sound starts the moment it is played
function trimLead(ctx, b) {
  const th = 0.004, n = b.length; let first = n;
  for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < first; i++) if (d[i] > th || d[i] < -th) { first = i; break; } }
  const start = Math.max(0, first - Math.round(b.sampleRate * 0.002));
  if (start < 64 || start >= n - 64) return b;
  const out = ctx.createBuffer(b.numberOfChannels, n - start, b.sampleRate);
  for (let c = 0; c < b.numberOfChannels; c++) out.getChannelData(c).set(b.getChannelData(c).subarray(start));
  return out;
}
const SFX = {
  ctx: null, master: null, buf: {}, groups: {}, muted: false,
  gain: { rain: 0.35, click: 0.6, eat: 0.8, totem: 0.8, hit: 0.8, crit: 0.8, hurt: 0.7, smash: 0.9, smashheavy: 1, smashair: 0.9, spearhit: 0.9, spearswing: 0.6, lunge: 0.7, wind: 0.8, windthrow: 0.6, pearlthrow: 0.6, pearlland: 0.7 },
  alias: { select: 'click', confirm: 'click', back: 'click' },
  init() {
    try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.ctx = new AC({ latencyHint: 'interactive' }); this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination); this.setVol(G.settings.volume); } catch (e) { this.ctx = null; }
  },
  setVol(v) { if (this.master) this.master.gain.value = v; },
  decode(name, b64) {
    return new Promise(res => {
      if (!this.ctx) return res(false);
      let bin; try { bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer; } catch (e) { return res(false); }
      let done = false;
      const ok = b => { if (done) return; done = true; this.buf[name] = trimLead(this.ctx, b); res(true); };
      const bad = () => { if (done) return; done = true; res(false); };
      try { const pr = this.ctx.decodeAudioData(bin, ok, bad); if (pr && pr.then) pr.then(ok, bad); } catch (e) { bad(); }
    });
  },
  unlock() { if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); },
  play(name, o) {
    if (this.muted) return null;
    o = o || {};
    if (this.alias[name]) name = this.alias[name];
    let b = this.buf[name];
    if (!b) {
      let g = this.groups[name];
      if (!g) { g = this.groups[name] = Object.keys(this.buf).filter(k => k.length > name.length && k.startsWith(name) && /^\d+$/.test(k.slice(name.length))); }
      if (g.length) b = this.buf[g[(rnd() * g.length) | 0]];
    }
    if (!b || !this.ctx || this.ctx.state !== 'running') return null;
    try {
      const s = this.ctx.createBufferSource(); s.buffer = b;
      s.playbackRate.value = (o.rate || 1) * (0.95 + rnd() * 0.1);
      const g = this.ctx.createGain(); g.gain.value = (o.vol == null ? 1 : o.vol) * (this.gain[name] != null ? this.gain[name] : 1);
      let node = g;
      if (this.ctx.createStereoPanner && o.x != null) { const pn = this.ctx.createStereoPanner(); pn.pan.value = clamp((o.x - G.cam.x) / 600, -0.8, 0.8); g.connect(pn); node = pn; }
      s.connect(g); node.connect(this.master); s.start(); return s;
    } catch (e) { return null; }
  },
};

// ===== RENDER =====
const R = { cv: null, g: null, dpr: 1, W: 0, H: 0, s: 1, hs: 1, atlas: null, map: {}, skins: {}, clouds: null };
function resize() {
  const cv = R.cv; R.dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = window.innerWidth, h = window.innerHeight;
  cv.width = Math.round(w * R.dpr); cv.height = Math.round(h * R.dpr);
  R.W = cv.width; R.H = cv.height;
  R.hs = Math.min(R.W / 480, R.H / 330);
  R.g.imageSmoothingEnabled = false;
  layoutTouch();
}
// camera: PvP Club follows you at 1:1 with a 0.15 lerp. Two players on one screen: follow the middle and
// zoom out only as far as needed to keep both in view.
function updateCamera(snap) {
  const C = G.cam;
  if (!G.players.length || !R.W) return;
  const pvp = G.match && G.match.type === 'pvp';
  const focus = G.players.find(p => p.human) || G.players[0];
  let tx = focus.x, ty = focus.y, ts = R.dpr;
  if (pvp) {
    const [a, b] = G.players;
    tx = (a.x + b.x) / 2; ty = (a.y + b.y) / 2;
    const needW = Math.abs(a.x - b.x) + 260, needH = Math.abs(a.y - b.y) + 260;
    ts = Math.min(R.dpr, R.W / needW, R.H / needH); ts = Math.max(ts, R.dpr * 0.45);
  }
  const k = snap || !C.init ? 1 : 0.15;
  C.s += (ts - C.s) * (snap || !C.init ? 1 : 0.08); C.init = true;
  R.s = C.s;
  C.x += (tx - C.x) * k; C.y += (ty - C.y) * k;
  const hw = R.W / 2 / C.s, hh = R.H / 2 / C.s;
  C.x = clamp(C.x, X0 + hw, -X0 - hw);
  C.y = clamp(C.y, Y0 - 100 + hh, TOP + 400 - hh);
}
const SX = x => R.W / 2 + (x - G.cam.x) * R.s;
const SY = y => R.H / 2 - (y - G.cam.y) * R.s;
function spr(key, x, y, w, h, o) {
  const m = R.map[key]; if (!m || !R.atlas) return;
  const g = R.g;
  if (o && (o.rot || o.flip)) {
    g.save(); g.translate(x + w / 2, y + h / 2); if (o.rot) g.rotate(o.rot); if (o.flip) g.scale(-1, 1);
    g.drawImage(R.atlas, m[0], m[1], m[2], m[3], -w / 2, -h / 2, w, h); g.restore();
  } else g.drawImage(R.atlas, m[0], m[1], m[2], m[3], x, y, w, h);
}
function cellRect(c, r) {
  const x0 = Math.round(SX(X0 + c * T32)), x1 = Math.round(SX(X0 + (c + 1) * T32));
  const y0 = Math.round(SY(Y0 + (r + 1) * T32)), y1 = Math.round(SY(Y0 + r * T32));
  return [x0, y0, x1 - x0, y1 - y0];
}
const SKY = { plains: ['#5c8fe8', '#9fc3ff', '#cfe3ff'], desert: ['#5f97e0', '#a8cdf5', '#f1e3bf'], snowy: ['#7d98c2', '#b9c9df', '#e6edf6'], rain: ['#4c5f7b', '#7d8fa8', '#a9b6c6'] };
function drawWorld(alpha) {
  const g = R.g;
  updateCamera(false);
  const s = R.s;
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  // PvP Club's sky
  const gr = g.createLinearGradient(0, 0, 0, R.H);
  if (W.weather === 'rain') { gr.addColorStop(0, '#5d7491'); gr.addColorStop(1, '#a9b6c6'); }
  else if (W.biome === 'snowy') { gr.addColorStop(0, '#8fb0d6'); gr.addColorStop(1, '#e3edf7'); }
  else { gr.addColorStop(0, '#6fb2ff'); gr.addColorStop(1, '#bfe6ff'); }
  g.fillStyle = gr; g.fillRect(0, 0, R.W, R.H);
  drawSkyTime(g, R.W, R.H);   // your local time of day
  if (R.clouds) { // a drifting cloud layer high in the sky
    const cs = 3 * s, cw = 256 * cs, off = (((G.tick * 0.03 + G.cam.x / 3 / 3) % 256) + 256) % 256;
    g.globalAlpha = W.weather === 'rain' ? 0.45 : 0.75;
    const cy = SY(TOP - 2 * T32);
    for (let x = -off * cs; x < R.W; x += cw) g.drawImage(R.clouds, 0, 120, 256, 10, Math.floor(x), Math.floor(cy), Math.ceil(cw), Math.ceil(10 * cs));
    g.globalAlpha = 1;
  }
  let shx = 0, shy = 0;
  if (G.shake > 0 && G.settings.shake !== 'off') { const k = G.settings.shake === 'low' ? 0.35 : 1; shx = (rnd() - 0.5) * G.shake * 1.3 * s * k; shy = (rnd() - 0.5) * G.shake * 1.3 * s * k; }
  g.translate(shx, shy);
  drawWeather();
  const c0 = Math.max(0, cellC(G.cam.x - R.W / 2 / s) - 1), c1 = Math.min(CFG.COLS - 1, cellC(G.cam.x + R.W / 2 / s) + 1);
  const r0 = Math.max(0, cellR(G.cam.y - R.H / 2 / s) - 1), r1 = Math.min(CFG.ROWS - 1, cellR(G.cam.y + R.H / 2 / s) + 1);
  for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) {
    const id = W.grid[idx(c, r)];
    if (id) { const rc = cellRect(c, r); spr(BDEF[id].tex, rc[0], rc[1], rc[2], rc[3]); }
    else if (W.deco[idx(c, r)]) { const rc = cellRect(c, r); spr(DECO_TEX[W.deco[idx(c, r)]], rc[0], rc[1], rc[2], rc[3]); }
  }
  for (const p of G.players) drawPlayer(p, alpha);
  drawItems(alpha);
  drawProj(alpha);
  drawParts(alpha);
  g.setTransform(1, 0, 0, 1, 0, 0);
  drawNightShade(g, R.W, R.H);
  // red flash when you get hit (PvP Club's hit vignette)
  const me = G.players.find(p => p.human && p.hitFlash > 0);
  if (me && G.mode === 'play') { g.fillStyle = `rgba(200,0,0,${(me.hitFlash / 12) * 0.35})`; g.fillRect(0, 0, R.W, R.H); }
  // round result tint
  const m = G.match;
  if (m && m.state === 'roundEnd' && m.type !== 'demo') {
    const won = m.type === 'pvp' ? true : m.lastWin === 0;
    g.fillStyle = won ? 'rgba(0,55,10,0.5)' : 'rgba(60,0,0,0.5)'; g.fillRect(0, 0, R.W, R.H);
  }
  drawHUD();
}
function lerpPos(p, alpha) { return [p.px + (p.x - p.px) * alpha, p.py + (p.y - p.py) * alpha]; }
// item textures point up-right at 45 degrees with the handle in the bottom-left corner
function drawItemAt(key, hx, hy, len, ang, fs) {
  const g = R.g, m = R.map[key]; if (!m) return;
  g.save(); g.translate(hx, hy); if (fs < 0) g.scale(-1, 1);
  g.rotate((-ang + 45) * D2R);
  g.drawImage(R.atlas, m[0], m[1], m[2], m[3], -len * 0.18, -len * 0.82, len, len);
  g.restore();
}
function hudFont(px) { return `bold ${Math.round(px)}px ui-monospace,monospace`; }
function drawPlayer(p, alpha) {
  const g = R.g, s = R.s;
  if (!p.alive) return;
  const [x, y] = lerpPos(p, alpha);
  const u = CFG.spriteH / 37 * s;          // one skin pixel, on screen
  const feet = y - CFG.halfH;
  const hurtNow = p.hurtT < 16;
  const sk = R.skins[p.skin + (hurtNow ? 'h' : '')] || R.skins[p.skin];
  const fs = facingS(p);
  const sw = sk ? sk.w * u : 22 * s, sh = CFG.spriteH * s, sx = SX(x) - (sk ? sk.cx * u : sw / 2), sy = SY(feet) - sh;
  // regen / absorption / lunge glows (PvP Club)
  if (p.regenN > 0) { g.globalAlpha = 0.25 + 0.15 * Math.sin(G.tick / 9); g.fillStyle = '#4dff7a'; g.fillRect(sx - 3 * s, sy - 3 * s, sw + 6 * s, sh + 6 * s); }
  if (p.abs > 0) { g.globalAlpha = 0.2; g.fillStyle = '#ffd75e'; g.fillRect(sx - 2 * s, sy - 2 * s, sw + 4 * s, sh + 4 * s); }
  if (p.lungeFx > 0) { g.globalAlpha = p.lungeFx / 20 * 0.4; g.fillStyle = '#cfe8ff'; g.fillRect(sx - 6 * fs * s, sy, sw, sh); }
  if (p.swapGlow > 0) { g.globalAlpha = 0.5 * p.swapGlow / 22; g.strokeStyle = '#ffd75e'; g.lineWidth = 3 * s; g.strokeRect(sx - 4 * s, sy - 4 * s, sw + 8 * s, sh + 8 * s); }
  g.globalAlpha = p.invuln > 0 && p.hurtT > 16 && (G.tick >> 2) % 2 ? 0.55 : 1;   // totem i-frames flicker
  if (sk) g.drawImage(sk.img, Math.round(sx), Math.round(sy), Math.round(sw), Math.round(sh));
  else { g.fillStyle = p.id ? '#c96b4a' : '#3d6fd6'; g.fillRect(sx, sy, sw, sh); }
  g.globalAlpha = 1;
  if (p.totems > 0 && p.totems < 99) { const w = 9 * u; g.globalAlpha = 0.9; spr('i:totem_of_undying', SX(x - fs * 9 * u / s) - w / 2, SY(y + 2 * u / s), w, w); g.globalAlpha = 1; }
  const it = SLOTS[p.slot], hx = SX(x) + fs * 6 * u, hy = SY(y) - 2 * u;
  if (p.eat >= 0) {
    const w = 10 * u, bite = Math.min(2, Math.floor(p.eat / (CFG.apple.eat / 3))), frac = 1 - bite / 3;
    const m = R.map['i:golden_apple'];
    if (m) {
      const yy = SY(y) - 15 * u + 2 * u * Math.sin(G.tick * 0.4);
      const sx0 = fs > 0 ? m[0] : m[0] + m[2] * (1 - frac), dx0 = fs > 0 ? SX(x) - w / 2 : SX(x) - w / 2 + w * (1 - frac);
      g.drawImage(R.atlas, sx0, m[1], m[2] * frac, m[3], dx0, yy, w * frac, w);
    }
    // PvP Club's chew ring
    const pr = p.eat / CFG.apple.eat, rx = SX(x), ry = sy - 12 * s;
    g.lineWidth = 4 * s; g.strokeStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(rx, ry, 8 * s, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#ffd75e'; g.beginPath(); g.arc(rx, ry, 8 * s, -Math.PI / 2, -Math.PI / 2 + pr * Math.PI * 2); g.stroke();
  } else if (it === 'mace') {
    let ang = 70;
    if (p.swing > 0) { const t = 1 - p.swing / 18; ang = 110 - t * 200; }
    else if (!p.grounded && p.vy < 0) ang = 120 + Math.sin(G.tick * 0.3) * 8;
    drawItemAt('i:mace', hx, hy, 16 * u, ang, fs);
    if (p.swing > 8 && p.swingSmash) { g.globalAlpha = 0.5; spr('p:sweep_' + clamp(Math.floor((18 - p.swing) / 1.3), 0, 7), SX(x) + fs * 14 * u - 14 * u, SY(y) + 6 * u - 7 * u, 28 * u, 14 * u, { flip: fs < 0 }); g.globalAlpha = 1; }
  } else if (it === 'spear') {
    const thrust = p.spearLunge > 0;
    const push = p.spearAnim > 0 ? 14 * p.spearAnim / 16 : thrust ? 8 : 0;
    drawItemAt('i:netherite_spear', hx + fs * (push - 8) * u, SY(y) - 4 * u, 22 * u, thrust ? 0 : 25, fs);
  }
  // aimed pearl: sweeping arrow and path
  if (p.aim) {
    const a = p.aim.a, vx = fs * Math.cos(a) * CFG.pearl.speed, vy = Math.sin(a) * CFG.pearl.speed;
    g.save(); g.translate(SX(x), SY(y + 14)); g.rotate(-Math.atan2(vy, vx));
    g.globalAlpha = 0.6; g.fillStyle = '#1f8f78'; g.fillRect(0, -2 * s, 30 * s, 4 * s);
    g.beginPath(); g.moveTo(42 * s, 0); g.lineTo(28 * s, -9 * s); g.lineTo(28 * s, 9 * s); g.closePath(); g.fill(); g.restore(); g.globalAlpha = 1;
    if (G.settings.aimPath && p.human) { g.fillStyle = 'rgba(40,220,180,.85)'; simPearl(p, vx, vy, 120).forEach((q, i) => { if (i % 3 === 0) g.fillRect(SX(q[0]) - 1.5 * s, SY(q[1]) - 1.5 * s, 3 * s, 3 * s); }); }
  }
  const font = px => `bold ${Math.round(px * s)}px ui-monospace,monospace`;
  if (p.human) {
    const ch = maceCharge(p);
    if (it === 'mace' && ch < 1) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(SX(x) - 14 * s, sy - 8 * s, 28 * s, 4 * s); g.fillStyle = ch >= CFG.mace.burstCharge ? '#ffe066' : ch >= CFG.mace.minCharge ? '#bbb' : '#e05a4a'; g.fillRect(SX(x) - 14 * s, sy - 8 * s, 28 * s * ch, 4 * s); }
    if (G.settings.smashPreview && it === 'mace' && !p.grounded && p.vy < 0) {
      const md = maceDamage(p, ch);
      if (md.smash) {
        const t = 'SMASH ' + md.hearts.toFixed(1);
        g.font = font(12); g.textAlign = 'center';
        g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(t, SX(x) + s, sy - 14 * s + s);
        g.fillStyle = '#ffd23f'; g.fillText(t, SX(x), sy - 14 * s);
      }
    }
  } else {
    // bot health bar (PvP Club)
    const bw = 30 * s, bx = SX(x) - bw / 2, by = sy - 10 * s;
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(bx, by, bw, 5 * s);
    g.fillStyle = G.players.length > 2 ? (p.team === 0 ? '#5aa9ff' : '#ff6b6b') : '#4caf50'; g.fillRect(bx, by, bw * Math.max(0, p.health / p.maxH), 5 * s);
    if (G.players.length > 2) { g.font = font(9); g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillText(p.team === 0 ? 'ALLY' : p.bot.D.name, SX(x) + s, by - 4 * s + s); g.fillStyle = p.team === 0 ? '#9cc4ff' : '#ffb3b3'; g.fillText(p.team === 0 ? 'ALLY' : p.bot.D.name, SX(x), by - 4 * s); }
    if (p.abs > 0) { g.fillStyle = '#ffd75e'; g.fillRect(bx, by - 4 * s, bw * Math.min(1, p.abs / CFG.totem.abs), 3 * s); }
  }
  if (G.match && G.match.type === 'pvp') {
    g.font = font(11); g.textAlign = 'center';
    const t = 'P' + (p.id + 1), tw = g.measureText(t).width + 8 * s;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(SX(x) - tw / 2, sy - 30 * s, tw, 14 * s);
    g.fillStyle = p.id ? '#9cc4ff' : '#ff9c9c'; g.fillText(t, SX(x), sy - 19 * s);
  }
}
function drawProj(alpha) {
  const g = R.g, s = R.s;
  for (const q of G.proj) {
    const x = SX(q.px + (q.x - q.px) * alpha), y = SY(q.py + (q.y - q.py) * alpha);
    if (q.k === 'wc') { const w = 18 * s; spr('i:wind_charge', x - w / 2, y - w / 2, w, w, { rot: G.tick * 0.25 }); }
    else {
      g.globalAlpha = 0.35; g.fillStyle = '#1f8f78'; g.fillRect(SX(q.px) - 1.5 * s, SY(q.py) - 1.5 * s, 3 * s, 3 * s); g.globalAlpha = 1;
      const w = 16 * s; spr('i:ender_pearl', x - w / 2, y - w / 2, w, w);
    }
  }
}

// ===== FX / PARTICLES =====
function level(k) { return G.settings[k]; }
function addPart(o) { if (G.parts.length < 900) G.parts.push(Object.assign({ vx: 0, vy: 0, g: 0, drag: 1, life: 30, t: 0, size: 4 }, o)); }
function fxSparkle(x, y, col, n) {
  if (level('pHit') === 'off') return;
  for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, v = 0.6 + rnd() * 2; addPart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1, tex: 'p:glitter_' + randInt(0, 7), tint: col, size: 3.5, life: 18 + randInt(0, 10), drag: 0.92 }); }
}
function fxTotem(p) {
  const lv = level('pTotem'); if (lv === 'off') return;
  const n = lv === 'min' ? 14 : 70;
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, v = 2 + rnd() * (lv === 'min' ? 3 : 6);
    const col = rnd() < 0.5 ? [255, 230, 60] : rnd() < 0.5 ? [110, 230, 70] : [200, 255, 90];
    addPart({ x: p.x, y: p.y + 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 2, tex: 'p:glitter_' + randInt(0, 7), tint: col, size: 4 + rnd() * 3, life: 30 + randInt(0, 25), drag: 0.9, g: 0.12 });
  }
  if (p.human && lv === 'full') G.totemPop = { t: 0, id: p.id };
}
function fxHit(p, crit) {
  const lv = level('pHit'); if (lv === 'off') return;
  const n = crit ? (lv === 'min' ? 4 : 14) : (lv === 'min' ? 2 : 6);
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, v = 1 + rnd() * 3;
    addPart({ x: p.x, y: p.y + 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1, tex: crit ? 'p:critical_hit' : 'p:generic_' + randInt(2, 6), tint: crit ? null : [180, 30, 30], size: crit ? 5 : 3.5, life: 14 + randInt(0, 8), drag: 0.88, g: 0.1 });
  }
}
function fxSmash(v, blocks) {
  fxHit(v, true);
  const lv = level('pBreak'); if (lv === 'off') return;
  let tex = 'b:stone';
  const fr = footRow(v); for (let r = fr; r >= Math.max(0, fr - 8); r--) { const id = blockAt(cellC(v.x), r); if (id) { tex = BDEF[id].tex; break; } }
  const n = (lv === 'min' ? 6 : 18) + Math.min(14, Math.round(blocks * 2));
  for (let i = 0; i < n; i++) addPart({ x: v.x + (rnd() - 0.5) * 30, y: v.y - CFG.halfH + 2, vx: (rnd() - 0.5) * 6, vy: 2 + rnd() * 5, tex, sub: true, size: 3 + rnd() * 2.5, life: 20 + randInt(0, 12), g: 0.4 });
  addPart({ x: v.x, y: v.y - 6, tex: 'p:flash', size: 30 + blocks * 4, life: 4, fade: true });
}
function fxWind(x, y) {
  const lv = level('pWind'); if (lv === 'off') return;
  addPart({ x, y: y + 4, anim: 'gust', frames: 12, size: 60, life: 14 });
  if (lv === 'full') for (let i = 0; i < 6; i++) { const a = rnd() * Math.PI * 2, v = 1 + rnd() * 2; addPart({ x: x + Math.cos(a) * 10, y: y + Math.sin(a) * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, anim: 'small_gust', frames: 7, size: 18, life: 14, drag: 0.9 }); }
}
function fxPearl(x, y) {
  if (level('pHit') === 'off') return;
  for (let i = 0; i < 16; i++) addPart({ x: x + (rnd() - 0.5) * 20, y: y + (rnd() - 0.5) * 50, vx: (rnd() - 0.5) * 1.5, vy: (rnd() - 0.5) * 1.5, tex: 'p:generic_' + randInt(0, 7), tint: [180, 60, 255], size: 3, life: 20, drag: 0.9 });
}
function fxDeath(p) {
  if (level('pHit') === 'off') return;
  for (let i = 0; i < 24; i++) addPart({ x: p.x + (rnd() - 0.5) * 14, y: p.y + (rnd() - 0.5) * 34, vx: (rnd() - 0.5) * 1.2, vy: rnd() * 1.5, tex: 'p:big_smoke_' + [0, 4][randInt(0, 1)], size: 7, life: 30, drag: 0.95, g: -0.02, fade: true });
}
function addFloat(x, y, hearts, crit) { if (hearts < 0.05) return; /* damage number */ G.floats.push({ x: x + (rnd() - 0.5) * 10, y, v: hearts, crit, t: 0 }); }
function shake(n) { G.shake = Math.max(G.shake, n); }
const tintCache = {};
function tinted(key, col) {
  const k = key + col.join(','); if (tintCache[k]) return tintCache[k];
  const m = R.map[key]; const c = document.createElement('canvas'); c.width = m[2]; c.height = m[3];
  const x = c.getContext('2d'); x.drawImage(R.atlas, m[0], m[1], m[2], m[3], 0, 0, m[2], m[3]);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`; x.fillRect(0, 0, m[2], m[3]);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(R.atlas, m[0], m[1], m[2], m[3], 0, 0, m[2], m[3]);
  return (tintCache[k] = c);
}
function updateParts() {
  for (const q of G.parts) { q.t++; if (q.t < 0) continue; q.x += q.vx; q.y += q.vy; q.vx *= q.drag; q.vy *= q.drag; q.vy -= q.g; }
  G.parts = G.parts.filter(q => q.t < q.life);
  for (const f of G.floats) { f.t++; f.y += 0.6; }
  G.floats = G.floats.filter(f => f.t < 36);
  if (G.shake > 0) G.shake = Math.max(0, G.shake - 0.8);
  if (G.totemPop) { G.totemPop.t++; if (G.totemPop.t > 40) G.totemPop = null; }
}
function drawParts(alpha) {
  const g = R.g, s = R.s;
  for (const q of G.parts) {
    if (q.t < 0) continue;
    const x = SX(q.x), y = SY(q.y), w = q.size * 1.35 * s;
    g.globalAlpha = q.fade ? clamp(1 - q.t / q.life, 0, 1) : 1;
    if (q.anim) { const f = Math.min(q.frames - 1, Math.floor(q.t / q.life * q.frames)); spr('p:' + q.anim + '_' + f, x - w / 2, y - w / 2, w, w); }
    else if (q.sub) { const m = R.map[q.tex]; if (m) g.drawImage(R.atlas, m[0] + 4, m[1] + 4, 4, 4, x - w / 2, y - w / 2, w, w); }
    else if (q.tint) { if (R.map[q.tex]) g.drawImage(tinted(q.tex, q.tint), x - w / 2, y - w / 2, w, w); }
    else spr(q.tex, x - w / 2, y - w / 2, w, w);
  }
  g.globalAlpha = 1;
  if (G.settings.dmgNumbers) {
    g.textAlign = 'center';
    for (const f of G.floats) {
      g.globalAlpha = clamp(1 - f.t / 36, 0, 1);
      g.font = hudFont((f.crit ? 14 : 11) * s);
      const t = f.label || '-' + f.v.toFixed(1);
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(t, SX(f.x) + s, SY(f.y) + s);
      g.fillStyle = f.label ? '#ffe680' : f.crit ? '#ffd23f' : '#ff5a5a'; g.fillText(t, SX(f.x), SY(f.y));
      const w = 10 * s, tw = g.measureText(t).width; spr(f.label ? 'i:golden_apple' : 'h:full', SX(f.x) + tw / 2 + s, SY(f.y) - w * 0.85, w, w);
    }
    g.globalAlpha = 1;
  }
}
// ---------- weather (in screen space) ----------
function updateWeather() {
  const type = W.weather, key = type === 'snow' ? 'pSnow' : 'pRain';
  const lv = type === 'clear' ? 'off' : level(key);
  const target = lv === 'off' ? 0 : lv === 'min' ? (type === 'snow' ? 40 : 50) : (type === 'snow' ? 140 : 200);
  while (G.weather.length < target) G.weather.push(newDrop(type, true));
  if (G.weather.length > target) G.weather.length = target;
  for (const d of G.weather) {
    d.x += d.vx; d.y += d.vy;
    if (type === 'snow') d.vx = Math.sin((G.tick + d.ph) * 0.05) * 0.0012;
    if (d.y > 1.02) Object.assign(d, newDrop(type, false));
    if (d.x < 0) d.x += 1; if (d.x > 1) d.x -= 1;
  }
}
function newDrop(type, any) {
  return type === 'snow' ? { x: rnd(), y: any ? rnd() : -0.02, vx: 0, vy: 0.002 + rnd() * 0.002, ph: rnd() * 100, sz: 1.5 + rnd() * 1.5 }
    : { x: rnd(), y: any ? rnd() : -0.05 - rnd() * 0.05, vx: -0.0012, vy: 0.022 + rnd() * 0.01, ph: 0, sz: 1 };
}
function drawWeather() {
  const g = R.g, h = R.hs;
  if (!G.weather.length) return;
  if (W.weather === 'snow') { g.fillStyle = 'rgba(255,255,255,.9)'; for (const d of G.weather) g.fillRect(d.x * R.W, d.y * R.H, d.sz * h, d.sz * h); }
  else { g.fillStyle = 'rgba(170,195,235,.5)'; for (const d of G.weather) g.fillRect(d.x * R.W, d.y * R.H, Math.max(1, h * 0.7), 9 * h); }
}

// ===== HUD (screen space) =====
function drawHearts(p, x, y, sz, right) {
  const hp2 = Math.max(0, Math.ceil(p.health * 2 - 0.001)), n = Math.ceil(p.maxH);
  const ab2 = Math.max(0, Math.ceil(p.abs * 2 - 0.001)), na = Math.ceil(ab2 / 2);
  const blink = p.hurtT < 20 && (p.hurtT >> 2) % 2 === 0;
  const perRow = 10, step = sz * 0.9;
  for (let i = 0; i < n + na; i++) {
    const row = Math.floor(i / perRow), col = i % perRow;
    const xx = right ? x - (col + 1) * step : x + col * step, yy = y + row * (sz + 2);
    spr(blink ? 'h:container_blinking' : 'h:container', xx, yy, sz, sz);
    if (i < n) { const v = hp2 - i * 2; if (v >= 2) spr(blink ? 'h:full_blinking' : 'h:full', xx, yy, sz, sz); else if (v === 1) spr(blink ? 'h:half_blinking' : 'h:half', xx, yy, sz, sz); }
    else { const v = ab2 - (i - n) * 2; if (v >= 2) spr('h:absorbing_full', xx, yy, sz, sz); else if (v === 1) spr('h:absorbing_half', xx, yy, sz, sz); }
  }
  return Math.ceil((n + na) / perRow);
}
function hudText(t, x, y, col) { const g = R.g, h = R.hs; g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(t, x + h * 0.7, y + h * 0.7); g.fillStyle = col; g.fillText(t, x, y); }
function drawHUD() {
  const g = R.g, h = R.hs, m = G.match;
  if (!G.players.length || !m) return;
  const sz = Math.round(9 * h), pad = Math.round(7 * h);
  const top = pad, left = pad, rightX = R.W - pad;
  g.font = hudFont(7.5 * h); g.textBaseline = 'alphabetic';
  const lead = [G.players.find(q => q.team === 0 && q.human) || G.players.find(q => q.team === 0), G.players.find(q => q.team === 1 && q.human) || G.players.find(q => q.team === 1)];
  const extraY = [0, 0];
  lead.forEach((p, i) => {
    if (!p) return;
    const right = i === 1, ax = right ? rightX : left;
    const rows = drawHearts(p, ax, top, sz, right);
    let yy = top + rows * (sz + 2) + 2;
    const tw = Math.round(11 * h);
    g.textAlign = right ? 'right' : 'left';
    const items = [['i:totem_of_undying', p.totems >= 99 ? '\u221e' : p.totems], ['i:golden_apple', p.gaps]];
    let cx = ax;
    for (const [tex, n] of items) {
      const label = 'x' + n, lw = g.measureText(label).width, bx = right ? cx - tw : cx;
      g.globalAlpha = n === 0 ? 0.35 : 1; spr(tex, bx, yy, tw, tw); g.globalAlpha = 1;
      const tx = right ? bx - 2 * h : bx + tw + 2 * h;
      hudText(label, tx, yy + tw * 0.78, n === 0 ? '#ff8080' : '#fff');
      cx = right ? tx - lw - 7 * h : tx + lw + 7 * h;
    }
    yy += tw + 4 * h;
    const name = p.isBot ? 'BOT ' + p.bot.D.name.toUpperCase() + '' : (m.type === 'pvp' ? 'PLAYER ' + (p.id + 1) : 'YOU');
    hudText(name, ax, yy + 7 * h, p.team ? '#a9ccff' : '#ffb3b3');
    extraY[i] = yy + 12 * h;
  });
  // the rest of each team: a name and a health bar each
  for (let side = 0; side < 2; side++) {
    let yy = extraY[side];
    for (const q of G.players) {
      if (q.team !== side || q === lead[side]) continue;
      const right = side === 1, ax = right ? rightX : left, bw = 70 * h;
      g.font = hudFont(6.5 * h); g.textAlign = right ? 'right' : 'left';
      const label = (q.human ? 'PLAYER' : (side === 0 ? 'ALLY ' : 'BOT ') + q.bot.D.name.toUpperCase());
      g.globalAlpha = q.alive ? 1 : 0.4;
      hudText(label, ax, yy + 6 * h, side ? '#ffb3b3' : '#a9ccff');
      const bx = right ? ax - bw : ax, by = yy + 8 * h;
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(bx, by, bw, 4 * h);
      g.fillStyle = side ? '#ff6b6b' : '#5aa9ff'; g.fillRect(right ? bx + bw * (1 - Math.max(0, q.health / q.maxH)) : bx, by, bw * Math.max(0, q.health / q.maxH), 4 * h);
      if (q.abs > 0) { g.fillStyle = '#ffd75e'; g.fillRect(bx, by + 4 * h, bw * Math.min(1, q.abs / CFG.totem.abs), 1.5 * h); }
      if (q.totems > 0 && q.totems < 99) { const tw = 8 * h; spr('i:totem_of_undying', right ? bx - tw - 2 * h : bx + bw + 2 * h, by - 2 * h, tw, tw); }
      g.globalAlpha = 1;
      yy += 16 * h;
    }
  }
  g.font = hudFont(7.5 * h);
  if (m.type !== 'demo') { // round and score pips
    const cx = R.W / 2, ty = top + 8 * h + (G.touch ? 56 * R.dpr : 0);
    g.textAlign = 'center'; g.font = hudFont(8 * h);
    hudText('ROUND ' + m.round, cx, ty, '#fff');
    for (let side = 0; side < 2; side++) for (let k = 0; k < m.need; k++) {
      const px = cx + (side ? 1 : -1) * (38 * h + k * 9 * h), py = ty - 6 * h;
      g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(px - 3.5 * h, py - 0.5 * h, 7 * h, 7 * h);
      g.fillStyle = k < m.score[side] ? (side ? '#7fb2ff' : '#ff8a8a') : 'rgba(255,255,255,.18)';
      g.fillRect(px - 2.5 * h, py + 0.5 * h, 5 * h, 5 * h);
    }
  }
  const humans = G.players.filter(p => p.human);
  humans.forEach((p, i) => drawHotbar(p, humans.length === 1 ? 'center' : i === 0 ? 'left' : 'right'));
  if (G.totemPop) {
    const t = G.totemPop.t / 40, w = (40 + 60 * Math.sin(Math.min(1, t * 2) * Math.PI / 2)) * h;
    g.globalAlpha = clamp(1.6 - t * 1.6, 0, 1);
    const cx = R.W / 2 + (m.type === 'pvp' ? (G.totemPop.id ? 1 : -1) * R.W / 4 : 0);
    spr('i:totem_of_undying', cx - w / 2, R.H * (0.5 - 0.12 * t) - w / 2, w, w, { rot: Math.sin(t * 12) * 0.25 });
    g.globalAlpha = 1;
  }
  let big = '', col = '#fff', sub = '';
  if (m.state === 'roundEnd' && m.type !== 'demo') {
    const w = m.lastWin, done = m.score[w] >= m.need;
    if (m.type === 'pvp') { big = 'PLAYER ' + (w + 1) + (done ? ' WINS' : ' SCORES'); col = w ? '#9cc4ff' : '#ff9c9c'; }
    else { big = w === 0 ? (done ? 'VICTORY' : 'ROUND WON') : (done ? 'DEFEAT' : 'ROUND LOST'); col = w === 0 ? '#7dff8a' : '#ff6b6b'; }
    sub = m.score[0] + ' - ' + m.score[1];
  } else if (m.countdown > 0 && m.type !== 'demo') { big = String(Math.ceil(m.countdown / 20)); sub = 'ROUND ' + m.round; }
  else if (m.fightT > 0 && m.type !== 'demo') { big = m.banner || 'FIGHT'; col = '#ffd23f'; g.globalAlpha = clamp(m.fightT / 15, 0, 1); }
  if (big) {
    g.textAlign = 'center'; g.font = `900 ${Math.round(Math.min(34 * h, R.W * 0.9 / (big.length * 0.62)))}px ui-monospace,monospace`;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText(big, R.W / 2 + 2 * h, R.H * 0.38 + 2 * h);
    g.fillStyle = col; g.fillText(big, R.W / 2, R.H * 0.38);
    if (sub) { g.font = hudFont(10 * h); hudText(sub, R.W / 2, R.H * 0.38 + 16 * h, '#fff'); }
    g.globalAlpha = 1;
  }
}
const ABIL = [['wind', 'i:wind_charge'], ['lunge', 'i:netherite_spear'], ['vpearl', 'i:ender_pearl'], ['fpearl', 'i:ender_pearl'], ['eat', 'i:golden_apple']];
// hotbar: the 2 weapon slots, then a 5-slot bar of abilities with their cooldowns (both cut from Minecraft's hotbar picture)
function drawHotbar(p, where) {
  const g = R.g, h = R.hs;
  const k = where === 'center' ? 1.05 : 0.8, u = h * k, slot = 20 * u, gap = 5 * u;
  const barA = 43 * u, barB = 103 * u, total = barA + gap + barB;
  const x0 = where === 'center' ? (R.W - total) / 2 : where === 'left' ? 8 * h : R.W - total - 8 * h;
  const y0 = R.H - 26 * u;
  const m = R.map['g:hotbar'];
  if (m && R.atlas) {
    g.globalAlpha = 0.9;
    g.drawImage(R.atlas, m[0], m[1], 41, 22, x0, y0, 41 * u, 22 * u); g.drawImage(R.atlas, m[0] + 180, m[1], 2, 22, x0 + 41 * u, y0, 2 * u, 22 * u);
    const bx = x0 + barA + gap;
    g.drawImage(R.atlas, m[0], m[1], 101, 22, bx, y0, 101 * u, 22 * u); g.drawImage(R.atlas, m[0] + 180, m[1], 2, 22, bx + 101 * u, y0, 2 * u, 22 * u);
    g.globalAlpha = 1;
  }
  const keys = G.keys[p.ctrl || 'p1'], iw = slot * 0.66;
  g.font = hudFont(5.5 * u + 1);
  const cover = (sx, f) => { if (f > 0) { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(sx + 2 * u, y0 + u + slot * (1 - Math.min(1, f)), slot - 4 * u, slot * Math.min(1, f)); } };
  SLOTS.forEach((n, i) => {
    const sx = x0 + u + i * slot;
    spr(SLOT_TEX[n], sx + (slot - iw) / 2, y0 + u + (slot - iw) / 2, iw, iw); g.globalAlpha = 1;
    cover(sx, n === 'mace' ? p.cd.mace / CFG.mace.cd : p.cd.lunge / CFG.lunge.cd);
    g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(keyLabel(keys['s' + (i + 1)]), sx + 2.5 * u, y0 + 7.5 * u);
    if (p.slot === i) spr('g:hotbar_selection', sx - 2 * u, y0 - u, 24 * u, 23 * u);
  });
  const bx = x0 + barA + gap + u;
  ABIL.forEach(([a, tex], i) => {
    const sx = bx + i * slot;
    const cdv = a === 'wind' ? p.cd.wind / CFG.wind.cd : a === 'lunge' ? p.cd.lunge / CFG.lunge.cd : a === 'eat' ? (p.eat >= 0 ? 1 - p.eat / CFG.apple.eat : 0) : p.cd.pearl / CFG.pearl.cd;
    g.globalAlpha = cdv > 0 || (a === 'eat' && p.gaps <= 0) ? 0.45 : 1;
    spr(tex, sx + (slot - iw) / 2, y0 + u + (slot - iw) / 2, iw, iw, a === 'lunge' ? { rot: -0.6 } : null);
    g.globalAlpha = 1;
    if (a === 'vpearl') { g.fillStyle = '#fff'; g.beginPath(); const ax = sx + slot - 4 * u, ay = y0 + 6 * u; g.moveTo(ax, ay - 3 * u); g.lineTo(ax - 2.5 * u, ay); g.lineTo(ax + 2.5 * u, ay); g.fill(); }
    if (a === 'fpearl') { g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, u * 0.8); g.beginPath(); g.arc(sx + slot - 4.5 * u, y0 + 5 * u, 2.2 * u, 0, Math.PI * 2); g.stroke(); }
    cover(sx, cdv);
    g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(keyLabel(keys[a]), sx + 2 * u, y0 + slot - u);
    if (a === 'eat') { g.textAlign = 'right'; hudText(String(p.gaps), sx + slot - 1.5 * u, y0 + 7.5 * u, p.gaps ? '#fff' : '#ff8080'); }
  });
}
function keyLabel(code) {
  if (!code) return '';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'N' + code.slice(6);
  const m = { Space: 'SPC', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', ShiftLeft: 'SHF', ShiftRight: 'SHF', ControlLeft: 'CTL', ControlRight: 'CTL', Enter: 'ENT', Tab: 'TAB',
    Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', Backslash: '\\', AltLeft: 'ALT', AltRight: 'ALT' };
  return m[code] || code.slice(0, 3).toUpperCase();
}

// ===== SAVE / LOAD =====
const SAVE_KEY = 'macepvp_save_v2';
function loadSave(raw) {   // raw: a save the lobby hands over (its copy wins: it gets every change)
  let d = null;
  try { d = JSON.parse(raw != null ? raw : (localStorage.getItem(SAVE_KEY) || 'null')); } catch (e) { d = null; }
  d = d && typeof d === 'object' ? d : {};
  G.settings = Object.assign({}, SET_DEFAULT, d.settings || {});
  G.keys = { p1: Object.assign({}, KEYS_DEFAULT.p1, (d.keys || {}).p1 || {}), p2: Object.assign({}, KEYS_DEFAULT.p2, (d.keys || {}).p2 || {}) };
  G.save = { wins: d.wins || {}, losses: d.losses || {} };
}
function persist() {
  const json = JSON.stringify({ v: 2, settings: G.settings, keys: G.keys, wins: G.save.wins, losses: G.save.losses });
  try { localStorage.setItem(SAVE_KEY, json); } catch (e) { /* storage blocked */ }
  lobbyPost('save', { data: json });   // the lobby keeps a copy too, in case this frame has no storage of its own
}

// ===== INPUT =====
const down = new Set();
const tapped = new Set(); // keys pressed since the last tick, so a very quick tap still counts
const touchKeys = {};
function normCode(c) { return c && c.startsWith('Numpad') && /\d$/.test(c) ? 'Digit' + c.slice(-1) : c; }
function bindingsFor(p) {
  const out = [G.keys[p.ctrl]];
  if (G.match && G.match.type === 'bot' && p.ctrl === 'p1') out.push(G.keys.p2);
  return out;
}
function readInput(p) {
  const k = {};
  for (const map of bindingsFor(p)) for (const a of ACTIONS) if (down.has(map[a]) || tapped.has(map[a])) k[a] = true;
  if (p.ctrl === 'p1') { for (const a of ACTIONS) if (touchKeys[a]) k[a] = true; if (G.clickUse || G.mouseHeld) k.use = true; }
  p.key = k;
}
function isGameKey(code) { return ACTIONS.some(a => G.keys.p1[a] === code || G.keys.p2[a] === code); }
let rebinding = null;
window.addEventListener('keydown', e => {
  const code = normCode(e.code);
  SFX.unlock();
  if (rebinding) { e.preventDefault(); finishRebind(code); return; }
  if (G.touch && isGameKey(code)) setTouch(false);
  if (code === 'Escape' || code === 'KeyP') {
    if (G.mode === 'play') { pauseGame(); e.preventDefault(); return; }
    if (code === 'Escape' && G.mode === 'paused' && !overlayOpen('settings') && !overlayOpen('keys')) { resumeGame(); e.preventDefault(); return; }
    if (code === 'Escape' && overlayStack.length) { backOverlay(); e.preventDefault(); return; }
  }
  if (code === 'Enter' && G.mode === 'result') { e.preventDefault(); rematch(); return; }
  if (G.mode === 'play' && (isGameKey(code) || code === 'Space')) e.preventDefault();
  down.add(code);
  if (!e.repeat) tapped.add(code);
});
// letting go of Cmd / Ctrl / Alt can swallow the key-up of a key released while it was held (macOS): drop every held key then
const MOD_KEYS = ['MetaLeft', 'MetaRight', 'ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'OSLeft', 'OSRight'];
window.addEventListener('keyup', e => { if (MOD_KEYS.includes(e.code)) down.clear(); down.delete(normCode(e.code)); });
window.addEventListener('blur', () => { down.clear(); G.mouseHeld = false; for (const k in touchKeys) touchKeys[k] = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { down.clear(); if (G.mode === 'play') pauseGame(); } });
['pointerdown', 'touchstart'].forEach(ev => window.addEventListener(ev, e => { SFX.unlock(); if ((e.pointerType === 'touch' || ev === 'touchstart') && !G.touch) setTouch(true); }, { passive: true }));
window.addEventListener('contextmenu', e => { if (G.mode === 'play') e.preventDefault(); });
window.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') G.mouseHeld = false; });

const TOUCH_BTNS = ['left', 'right', 'jump', 'use', 'wind', 'lunge', 'vpearl', 'apearl', 'fpearl', 'eat', 's1', 's2'];
const SVG = {
  left: '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M17 4 L7 13 L17 22" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/></svg>',
  right: '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M9 4 L19 13 L9 22" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/></svg>',
  jump: '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M4 17 L13 7 L22 17" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/></svg>',
};
const TOUCH_LABEL = { lunge: 'LUNGE', vpearl: 'UP x2', apearl: 'AIM', fpearl: 'AUTO', eat: 'EAT', wind: 'WIND' };
function buildTouch() {
  const host = document.getElementById('touch');
  for (const a of TOUCH_BTNS) {
    const b = document.createElement('div'); b.className = 'tb' + (a === 'use' ? ' big' : ''); b.dataset.a = a;
    if (SVG[a]) b.innerHTML = SVG[a];
    else {
      const c = document.createElement('canvas'); c.width = 32; c.height = 32; b.appendChild(c); b._cv = c;
      if (TOUCH_LABEL[a]) { const l = document.createElement('span'); l.className = 'tl'; l.textContent = TOUCH_LABEL[a]; b.appendChild(l); }
    }
    const on = ev => { ev.preventDefault(); touchKeys[a] = true; b.classList.add('on'); try { b.setPointerCapture(ev.pointerId); } catch (x) { /* */ } SFX.unlock(); };
    const off = ev => { ev.preventDefault(); touchKeys[a] = false; b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
    host.appendChild(b);
  }
  document.getElementById('tPause').addEventListener('pointerdown', e => { e.preventDefault(); if (G.mode === 'play') pauseGame(); });
}
function paintTouchIcons() {
  const p1 = G.players.find(p => p.human && p.ctrl === 'p1');
  const slot = p1 ? p1.slot : 1;
  document.querySelectorAll('#touch .tb').forEach(b => {
    if (!b._cv || !R.atlas) return; const x = b._cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 32, 32);
    const a = b.dataset.a;
    const key = a === 'use' ? SLOT_TEX[SLOTS[slot]] : a === 'wind' ? 'i:wind_charge' : a === 'lunge' ? 'i:netherite_spear' : a === 'eat' ? 'i:golden_apple' : /pearl/.test(a) ? 'i:ender_pearl' : SLOT_TEX[SLOTS[+a.slice(1) - 1]];
    const m = R.map[key]; if (m) x.drawImage(R.atlas, m[0], m[1], m[2], m[3], 4, 4, 24, 24);
    b.classList.toggle('sel', a.length === 2 && a[0] === 's' && +a.slice(1) - 1 === slot);
  });
}
function setTouch(on) {
  G.touch = !!on; document.getElementById('touch').classList.toggle('show', G.touch && G.mode === 'play');
  if (!on) for (const k in touchKeys) touchKeys[k] = false;
}
function layoutTouch() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const sz = Math.round(clamp(Math.min(vw, vh) / 8, 46, 70)), gap = Math.round(sz * 0.16), sm = Math.round(sz * 0.82);
  const sb = 14, sl = 14, big = Math.round(sz * 1.3);
  const pos = {
    left: [sl, vh - sb - sz, sz], right: [sl + sz + gap, vh - sb - sz, sz], jump: [sl + (sz + gap) / 2, vh - sb - sz * 2 - gap, sz],
    use: [vw - sl - big, vh - sb - big, big],
  };
  pos.wind = [vw - sl - big - gap - sm, vh - sb - sm, sm];
  pos.lunge = [vw - sl - big - 2 * (gap + sm), vh - sb - sm, sm];
  const row1 = vh - sb - big - gap - sm, row2 = row1 - gap - sm;
  ['eat', 'vpearl', 'apearl', 'fpearl'].forEach((a, i) => { pos[a] = [vw - sl - (4 - i) * (sm + gap) + gap, row1, sm]; });
  ['s1', 's2'].forEach((a, i) => { pos[a] = [vw - sl - (2 - i) * (sm + gap) + gap, row2, sm]; });
  document.querySelectorAll('#touch .tb').forEach(b => {
    const a = b.dataset.a; if (!a || !pos[a]) return;
    const [x, y, w] = pos[a]; b.style.width = b.style.height = w + 'px'; b.style.left = x + 'px'; b.style.top = y + 'px';
  });
}

// ===== GAME FLOW =====
function newMatch(type, diffId) {
  const S = G.settings;
  G.match = { type, diff: diffId, round: 1, score: [0, 0], need: type === 'demo' ? 3 : S.rounds, state: 'fight', countdown: 0, fightT: 0, timer: 0, lastWin: 0 };
  G.parts = []; G.floats = []; G.weather = []; G.proj = []; G.items = []; G.totemPop = null; G.shake = 0;
  genWorld({ biome: type === 'demo' ? 'random' : S.biome, terrain: S.terrain, weather: type === 'demo' ? 'auto' : S.weather });
  if (type === 'demo') { const a = makeBot(['diver', 'sky', 'swapper'][randInt(0, 2)], 'ht1'), b = makeBot(['lancer', 'phantom', 'allround'][randInt(0, 2)], 'lt1'); G.players = [mkPlayer(0, { bot: mkBrain(a), skin: a.skin }), mkPlayer(1, { bot: mkBrain(b), skin: b.skin })]; applyCounters(G.players[0], G.players[1]); }
  else if (type === 'pvp') G.players = [mkPlayer(0, { skin: S.skin1, ctrl: 'p1', team: 0 }), mkPlayer(1, { skin: S.skin2 === S.skin1 ? 'p2' : S.skin2, ctrl: 'p2', team: 1 })];
  else {
    // 1v1 against a bot of the chosen tier with its own hidden random playstyle (or the practice dummy)
    const Tr = TIERS.find(t => t.id === diffId);
    const D = Tr ? makeBot(pickStyle(Tr.id), Tr.id) : makeBot('practice');
    D.skin = (Tr ? TIER_SKIN[Tr.id] : PRACTICE.skin) || 'itz'; if (D.skin === S.skin1) D.skin = S.skin1 === 'p2' ? 'p1' : 'p2';
    G.match.level = diffId;
    G.players = [mkPlayer(0, { skin: S.skin1, ctrl: 'p1', team: 0 }), mkPlayer(1, { bot: mkBrain(D), skin: D.skin, team: 1 })];
  }
  startRound();
  if (type === 'demo') G.match.countdown = 0;
}
function startDemo() { newMatch('demo'); G.mode = 'menu'; SFX.muted = true; }
function startMatch(type, diffId) {
  closeAllOverlays(); tapped.clear();
  SFX.muted = false;
  newMatch(type, diffId);
  G.mode = 'play'; setTouch(G.touch); paintTouchIcons();
  SFX.play('confirm', { vol: 0.5 });
}
function rematch() { startMatch(G.match.type === 'demo' ? 'bot' : G.match.type, G.match.diff || 'lt3'); }
function endMatch() {
  const m = G.match, w = m.score[0] > m.score[1] ? 0 : 1;
  m.state = 'over';   // the loop keeps ticking on the result screen: end the match once (it used to end again every tick)
  const a = G.players[0], b = G.players[1];
  let title, sub, ctrS = null;
  if (m.type === 'bot') {
    const D = b.bot.D, who = D.practice ? 'the Practice dummy' : 'the ' + D.name + ' bot (it was playing ' + D.styleName + ')', rk = m.diff;
    const ctr = !D.practice && Object.keys(COUNTERS).find(k => COUNTERS[k] === D.style); ctrS = ctr ? STYLES.find(x => x.id === ctr) : null;
    if (w === 0) { title = 'Victory'; sub = 'You beat ' + who + ', ' + m.score[0] + ' - ' + m.score[1] + '.'; G.save.wins[rk] = (G.save.wins[rk] || 0) + 1; SFX.play('win'); }
    else { title = 'Defeat'; sub = who.charAt(0).toUpperCase() + who.slice(1) + ' won ' + m.score[1] + ' - ' + m.score[0] + '.'; G.save.losses[rk] = (G.save.losses[rk] || 0) + 1; SFX.play('lose'); }
    persist();
  } else { title = 'Player ' + (w + 1) + ' wins'; sub = m.score[0] + ' - ' + m.score[1]; SFX.play('win'); }
  document.getElementById('resTitle').textContent = title;
  document.getElementById('resTitle').style.color = title === 'Victory' ? 'var(--good)' : title === 'Defeat' ? 'var(--bad)' : '';
  if (ctrS) sub += ' Tip: play like a ' + ctrS.name + ', which ' + COUNTER_WHY[ctrS.id] + '.';
  document.getElementById('resSub').textContent = sub;
  m.result = m.type === 'bot' ? (w === 0 ? 'win' : 'loss') : null;
  const names = m.type === 'bot' ? ['You', 'Bot'] : ['P1', 'P2'];
  const rows = [['', names[0], names[1]], ['Damage dealt (hearts)', a.stats.dealt.toFixed(1), b.stats.dealt.toFixed(1)], ['Totems popped', a.stats.pops, b.stats.pops],
    ['Mace smashes', a.stats.smashes, b.stats.smashes], ['Biggest smash (hearts)', a.stats.best.toFixed(1), b.stats.best.toFixed(1)], ['Spear hits', a.stats.jabs, b.stats.jabs],
    ['Pearl catches', a.stats.catches, b.stats.catches], ['Pearls thrown', a.stats.pearls, b.stats.pearls], ['Golden apples eaten', a.stats.gaps, b.stats.gaps]];
  document.getElementById('resStats').innerHTML = rows.map((r, i) => i === 0 ? `<span></span><b>${r[1]}</b><b>${r[2]}</b>` : `<span>${r[0]}</span><b>${r[1]}</b><b>${r[2]}</b>`).join('');
  lobbyPost('result', { type: m.type, tier: m.diff || null, result: m.type === 'bot' ? m.result : 'p' + (w + 1), style: m.type === 'bot' ? (b.bot.D.practice ? 'Practice' : b.bot.D.styleName) : null, score: m.score.slice() });
  G.mode = 'result'; setTouch(G.touch);
  openOverlay('result', true);
}
function pauseGame() { if (G.mode !== 'play') return; G.mode = 'paused'; down.clear(); G.mouseHeld = false; setTouch(G.touch); openOverlay('pause', true); }
function resumeGame() { closeAllOverlays(); G.mode = 'play'; setTouch(G.touch); }

// ===== MAIN LOOP =====
function tick() {
  G.tick++;
  for (const p of G.players) { if (p.isBot) botTick(p); else readInput(p); }
  G.clickUse = false; tapped.clear();
  if (!fightOn()) for (const p of G.players) p.key = {};
  for (const p of G.players) physics(p);
  separate();
  for (const p of G.players) actions(p);
  updateProj(); updateItems();
  for (const p of G.players) { timers(p); p.prev = p.key; }
  updateRounds();
  if (G.tick % 2 === 0) { updateParts(); updateWeather(); }
  for (const p of G.players) if (p.hitFlash > 0) p.hitFlash--;
}
let last = 0, acc = 0, fpsT = 0, fpsN = 0;
const STEP = 1 / CFG.TPS;
const AMB = { next: 0, src: null };
function updateAmbience(now) {
  const want = G.mode === 'play' && W.weather === 'rain' && !SFX.muted;
  if (!want) { if (AMB.src) { try { AMB.src.stop(); } catch (e) { /* already ended */ } AMB.src = null; } AMB.next = 0; return; }
  if (now >= AMB.next) { AMB.src = SFX.play('rain', { vol: 1 }); AMB.next = now + (AMB.src && AMB.src.buffer ? AMB.src.buffer.duration * 0.97 : 1); }
}
function frame(t) {
  requestAnimationFrame(frame);
  const now = t / 1000; let dt = now - last; last = now;
  updateAmbience(now);
  if (dt > 0.25) dt = 0.25;
  const running = G.mode === 'play' || G.mode === 'menu' || G.mode === 'result';
  if (running && G.players.length) {
    acc += dt; let n = 0;
    while (acc >= STEP && n < 5) { tick(); acc -= STEP; n++; }
    if (n >= 5) acc = 0;
  }
  if (G.mode !== 'boot') drawWorld(running ? acc / STEP : 1);
  fpsN++; fpsT += dt; if (fpsT >= 0.5) { const el = document.getElementById('fps'); el.style.display = G.settings.fps ? 'block' : 'none'; if (G.settings.fps) el.textContent = Math.round(fpsN / fpsT) + ' fps'; fpsT = 0; fpsN = 0; }
}

// ===== UI / SCREENS =====
const overlayStack = [];
function overlayOpen(id) { return overlayStack.includes(id); }
function openOverlay(id, replace) {
  if (replace) { overlayStack.forEach(o => document.getElementById(o).classList.remove('show')); overlayStack.length = 0; }
  else if (overlayStack.length) document.getElementById(overlayStack[overlayStack.length - 1]).classList.remove('show');
  overlayStack.push(id);
  const el = document.getElementById(id); el.classList.add('show');
  if (id === 'botsel') buildBotCards();
  if (id === 'settings') buildSettings();
  if (id === 'keys') buildKeys();
  if (id === 'how') buildHow();
  if (id === 'skins') buildSkins();
  const f = el.querySelector('.btn.primary, .card'); if (f && !G.touch) setTimeout(() => f.focus({ preventScroll: true }), 30);
}
function backOverlay() {
  const id = overlayStack.pop(); if (id) document.getElementById(id).classList.remove('show');
  if (rebinding) cancelRebind();
  if (overlayStack.length) document.getElementById(overlayStack[overlayStack.length - 1]).classList.add('show');
  else if (G.mode === 'menu') openOverlay('title', true);
  else if (G.mode === 'paused') openOverlay('pause', true);
  else if (G.mode === 'result') openOverlay('result', true);
}
function closeAllOverlays() { overlayStack.forEach(o => document.getElementById(o).classList.remove('show')); overlayStack.length = 0; }
// ===== LOBBY BRIDGE (PvP Land) =====
// Inside the PvP Land lobby this game runs in an iframe with window.__LOBBY = { mode, type: 'bot' | 'pvp', tier, skin }.
// It then skips its own title screen, starts the queued match, and reports results and leaving to the lobby.
let LOBBY = (window.__LOBBY && typeof window.__LOBBY === 'object') ? window.__LOBBY : null;
// Inside the lobby's iframe the game asks the lobby for its match (a 'hello' message answered with 'config')
// keys the lobby passes on while the keyboard focus is still on the lobby page
window.addEventListener('message', ev => {
  const d = ev.data; if (!d || d.pvpclub !== 1 || ev.source !== window.parent) return;
  if (d.ev === 'release') { down.clear(); for (const k in touchKeys) touchKeys[k] = false; return; }   // the lobby page lost the keyboard
  if (d.ev !== 'key') return;
  window.dispatchEvent(new KeyboardEvent(d.type, { code: d.code, key: d.key, repeat: !!d.repeat, bubbles: true, cancelable: true }));
});
function lobbyHandshake(fallback) {
  if (LOBBY || window.parent === window) { fallback(); return; }
  let done = false;
  const onMsg = ev => { const d = ev.data; if (done || !d || d.pvpclub !== 1 || d.ev !== 'config' || ev.source !== window.parent) return;
    done = true; window.removeEventListener('message', onMsg); LOBBY = d.cfg; lobbyBoot(); };
  window.addEventListener('message', onMsg);
  try { window.parent.postMessage({ pvpclub: 1, ev: 'hello' }, '*'); } catch (e) { /* */ }
  setTimeout(() => { if (!done) { done = true; window.removeEventListener('message', onMsg); fallback(); } }, 1500);
}

function lobbyPost(ev, data) {
  if (!LOBBY || window.parent === window) return;
  try { window.parent.postMessage(Object.assign({ pvpclub: 1, ev, mode: LOBBY.mode }, data || {}), '*'); } catch (e) { /* lobby gone */ }
}
function lobbyLabels() {
  document.querySelectorAll('#result [data-act="menu"]').forEach(b => { b.textContent = 'Back to lobby'; });
  document.querySelectorAll('#pause [data-act="menu"]').forEach(b => { b.textContent = 'Leave match'; });
  const rb = document.querySelector('#result [data-act="restart"]'); if (rb) rb.innerHTML = 'Queue again <kbd>Enter</kbd>';
}
function lobbyBoot() {
  // settings and keybinds kept by the lobby (works even where this frame cannot use storage)
  if (typeof LOBBY.save === 'string') { loadSave(LOBBY.save); try { localStorage.setItem(SAVE_KEY, LOBBY.save); } catch (e) { /* */ } applyTheme(); SFX.setVol(G.settings.volume); }
  if (LOBBY.skin && SKINS.includes(LOBBY.skin)) { G.settings.skin1 = LOBBY.skin; if (G.settings.skin2 === LOBBY.skin) G.settings.skin2 = LOBBY.skin === 'p2' ? 'p1' : 'p2'; }
  lobbyLabels();
  startMatch(LOBBY.type === 'pvp' ? 'pvp' : 'bot', LOBBY.tier || 'lt3');
  lobbyPost('ready');
}
function toMenu() { if (LOBBY) { lobbyPost('leave'); return; } closeAllOverlays(); startDemo(); setTouch(G.touch); openOverlay('title', true); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act; SFX.unlock();
  const wasMuted = SFX.muted; SFX.muted = false; SFX.play('click', { vol: 0.6 }); SFX.muted = wasMuted;
  if (a === 'bots') openOverlay('botsel');
  else if (a === 'pvp') startMatch('pvp');
  else if (a === 'settings') openOverlay('settings');
  else if (a === 'keys') openOverlay('keys');
  else if (a === 'how') openOverlay('how');
  else if (a === 'skins') openOverlay('skins');
  else if (a === 'back') backOverlay();
  else if (a === 'resume') resumeGame();
  else if (a === 'restart') rematch();
  else if (a === 'menu') toMenu();
});
function skinCanvas(key, h) {
  const sk = R.skins[key]; const c = document.createElement('canvas');
  if (!sk) { c.width = 1; c.height = h; return c; }
  const sc = h / sk.h; c.width = Math.ceil(sk.w * sc); c.height = h;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(sk.img, 0, 0, c.width, c.height); return c;
}
function recKey(style, diff) { return style === 'practice' ? 'practice' : style + '_' + diff; }
function segRow(id, key, opts) {
  const seg = document.getElementById(id); if (!seg) return; seg.innerHTML = '';
  for (const [v, t] of opts) { const b = document.createElement('button'); b.textContent = t; if (G.settings[key] === v) b.className = 'on'; b.onclick = () => { G.settings[key] = v; persist(); SFX.play('select', { vol: 0.5 }); buildBotCards(); }; seg.appendChild(b); }
}
function buildSkins() {
  for (const [id, key] of [['skinP1', 'skin1'], ['skinP2', 'skin2']]) {
    const host = document.getElementById(id); if (!host) continue; host.innerHTML = '';
    for (const k of SKINS) {
      const b = document.createElement('button'); b.className = 'skinbtn' + (G.settings[key] === k ? ' on' : ''); b.title = k;
      b.appendChild(skinCanvas(k, 64));
      b.onclick = () => { G.settings[key] = k; persist(); SFX.play('select', { vol: 0.5 }); buildSkins(); };
      host.appendChild(b);
    }
  }
}
function buildBotCards() {
  const row = document.getElementById('botDiff'); if (row && row.parentNode) row.parentNode.style.display = 'none';
  const host = document.getElementById('botCards'); host.innerHTML = '';
  const TIER_DESC = { 5: 'Beginner. Slow to react and misses a lot.', 4: 'Knows the kit and uses some of it.', 3: 'Solid. Dodges, dives and lunges with purpose.', 2: 'Strong. Fast reactions, pearl catches and combos.', 1: 'Top tier. Near-perfect reactions and the full kit.' };
  [{ id: 'practice', P: PRACTICE }].concat(TIERS.map(t => ({ id: t.id, T: t }))).forEach(o => {
    const d = document.createElement('div'); d.className = 'card'; d.tabIndex = 0;
    d.appendChild(skinCanvas(o.T ? TIER_SKIN[o.id] : PRACTICE.skin, 84));
    const rk = o.id;
    const w = G.save.wins[rk] || 0, l = G.save.losses[rk] || 0;
    const info = document.createElement('div');
    info.innerHTML = o.T ? `<span class="lv">${o.T.id[0] === 'h' ? 'HIGH' : 'LOW'} TIER ${o.T.name.slice(2)}</span><b>${o.T.name}</b><p>${TIER_DESC[o.T.name.slice(2)]} Playstyle is random and hidden until the match ends.</p><p style="margin-top:6px">Record: ${w}W / ${l}L</p>`
      : `<span class="lv">TRAINING</span><b>Practice</b><p>${PRACTICE.desc}</p>`;
    d.appendChild(info);
    const go = () => { SFX.play('confirm', { vol: 0.5 }); startMatch('bot', o.id); };
    d.addEventListener('click', go); d.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    host.appendChild(d);
  });
}
const SETTINGS_UI = [
  ['Match', [
    ['rounds', 'First to', 'Rounds needed to win the match.', [[1, '1'], [3, '3'], [5, '5']]],
    ['maxHealth', 'Max health (hearts)', '', [[10, '10'], [15, '15'], [20, '20']]],
    ['totems', 'Totems per round', 'They pop by themselves when you would die.', [[0, '0'], [1, '1'], [2, '2'], [3, '3']]],
    ['apples', 'Golden apples per round', '', [[0, '0'], [4, '4'], [8, '8'], [16, '16']]],
    ['smashPreview', 'Smash preview', 'Shows how hard your mace would hit while you fall.', [[true, 'On'], [false, 'Off']]],
    ['aimPath', 'Pearl aim path', 'Dots showing where an aimed pearl will go.', [[true, 'On'], [false, 'Off']]],
    ['dmgNumbers', 'Damage numbers', '', [[true, 'On'], [false, 'Off']]],
  ]],
  ['Arena', [
    ['biome', 'Biome', '', [['random', 'Random'], ['plains', 'Plains'], ['desert', 'Desert'], ['snowy', 'Snowy']]],
    ['terrain', 'Hills', '', [[0, 'Flat'], [1, 'Rolling'], [2, 'Steep']]],
    ['weather', 'Weather', '', [['auto', 'Auto'], ['clear', 'Clear'], ['rain', 'Rain'], ['snow', 'Snow']]],
  ]],
  ['Particles', [
    ['pTotem', 'Totem pop', '', 'lvl'], ['pHit', 'Hits, crits and pearls', '', 'lvl'], ['pWind', 'Wind bursts', '', 'lvl'],
    ['pBreak', 'Smash debris', '', 'lvl'], ['pSnow', 'Snow', '', 'lvl'], ['pRain', 'Rain', '', 'lvl'],
  ]],
  ['Display & Sound', [
    ['volume', 'Volume', '', 'range'],
    ['shake', 'Screen shake', '', [['off', 'Off'], ['low', 'Low'], ['on', 'On']]],
    ['theme', 'Menu theme', '', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]],
    ['fps', 'Show FPS', '', [[false, 'Off'], [true, 'On']]],
  ]],
];
let setTab = 0;
function buildSettings() {
  const tabs = document.getElementById('setTabs'); tabs.innerHTML = '';
  SETTINGS_UI.forEach((t, i) => { const b = document.createElement('button'); b.className = 'btn small' + (i === setTab ? ' on' : ''); b.textContent = t[0]; b.onclick = () => { setTab = i; SFX.play('select', { vol: 0.5 }); buildSettings(); }; tabs.appendChild(b); });
  const body = document.getElementById('setBody'); body.innerHTML = '';
  const grid = document.createElement('div'); grid.className = 'set';
  for (const [key, label, hint, opts] of SETTINGS_UI[setTab][1]) {
    const l = document.createElement('label'); l.innerHTML = label + (hint ? `<span class="hint">${hint}</span>` : ''); grid.appendChild(l);
    if (opts === 'range') {
      const r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 1; r.step = 0.05; r.value = G.settings[key];
      r.oninput = () => { G.settings[key] = +r.value; SFX.setVol(+r.value); persist(); };
      r.onchange = () => SFX.play('select', { vol: 0.8 });
      grid.appendChild(r); continue;
    }
    const list = opts === 'lvl' ? [['off', 'Off'], ['min', 'Minimal'], ['full', 'Full']] : opts;
    const seg = document.createElement('div'); seg.className = 'seg';
    for (const [v, t] of list) {
      const b = document.createElement('button'); b.textContent = t; if (G.settings[key] === v) b.className = 'on';
      b.onclick = () => { G.settings[key] = v; persist(); applyTheme(); SFX.play('select', { vol: 0.5 }); buildSettings(); };
      seg.appendChild(b);
    }
    grid.appendChild(seg);
  }
  body.appendChild(grid);
}
document.getElementById('setReset').onclick = () => { if (confirm('Reset all settings to default?')) { G.settings = Object.assign({}, SET_DEFAULT); SFX.setVol(G.settings.volume); persist(); applyTheme(); buildSettings(); } };
function applyTheme() { const t = G.settings.theme; if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t); }
function buildKeys() {
  const host = document.getElementById('kbList'); host.innerHTML = '<b>Player 1</b><span></span><b>Player 2</b><span></span>';
  for (const a of ACTIONS) for (const pl of ['p1', 'p2']) {
    const l = document.createElement('span'); l.textContent = ACTION_LABEL[a]; host.appendChild(l);
    const b = document.createElement('button'); b.className = 'btn small k'; b.textContent = keyName(G.keys[pl][a]);
    b.onclick = () => startRebind(pl, a, b); host.appendChild(b);
  }
}
function keyName(code) { const l = keyLabel(code); return l === 'SPC' ? 'Space' : l === 'SHF' ? (code === 'ShiftRight' ? 'R-Shift' : 'L-Shift') : l; }
function startRebind(pl, a, btn) { if (rebinding) cancelRebind(); rebinding = { pl, a, btn }; btn.classList.add('wait'); btn.textContent = 'Press a key'; }
function cancelRebind() { if (!rebinding) return; rebinding.btn.classList.remove('wait'); rebinding.btn.textContent = keyName(G.keys[rebinding.pl][rebinding.a]); rebinding = null; }
function finishRebind(code) {
  if (code === 'Escape') { cancelRebind(); return; }
  const { pl, a } = rebinding;
  for (const p2 of ['p1', 'p2']) for (const b of ACTIONS) if (G.keys[p2][b] === code && !(p2 === pl && b === a)) G.keys[p2][b] = G.keys[pl][a];
  G.keys[pl][a] = code; rebinding = null; persist(); buildKeys(); SFX.play('select', { vol: 0.5 });
}
document.getElementById('kbReset').onclick = () => { G.keys = JSON.parse(JSON.stringify(KEYS_DEFAULT)); persist(); buildKeys(); };
function buildHow() {
  const t = document.getElementById('howKeys');
  t.innerHTML = '<tr><td>Action</td><td>Player 1</td><td>Player 2</td></tr>' + ACTIONS.map(a => `<tr><td>${ACTION_LABEL[a]}</td><td><kbd>${keyName(G.keys.p1[a])}</kbd></td><td><kbd>${keyName(G.keys.p2[a])}</kbd></td></tr>`).join('') +
    '<tr><td>Attack (mouse)</td><td colspan="2">Left click</td></tr><tr><td>Pause</td><td colspan="2"><kbd>Esc</kbd> or <kbd>P</kbd></td></tr>';
}

// ===== BOOT =====
function loadImage(src) { return new Promise(res => { if (!src) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
async function boot() {
  loadSave(); applyTheme();
  R.cv = document.getElementById('game'); R.g = R.cv.getContext('2d');
  R.cv.addEventListener('pointerdown', e => { if (G.mode === 'play' && e.pointerType === 'mouse' && e.button === 0) { G.clickUse = true; G.mouseHeld = true; } });
  SFX.init();
  const A = window.__A || { snd: {} };
  R.map = A.atlasMap || {};
  const jobs = [];
  jobs.push(['Textures', () => loadImage(A.atlas).then(i => { R.atlas = i; })]);
  jobs.push(['Sky', () => loadImage(A.clouds).then(i => { R.clouds = i; })]);
  for (const k in (A.skins || {})) jobs.push(['Player skins', () => loadImage(A.skins[k].d).then(i => { const s = A.skins[k]; if (i) R.skins[k] = { img: i, w: s.w, h: s.h, cx: s.cx, cy: s.cy }; })]);
  for (const k in A.snd) jobs.push(['Sounds', () => SFX.decode(k, A.snd[k])]);
  const bar = document.getElementById('bootBar'), pct = document.getElementById('bootPct'), st = document.getElementById('bootStage'), tip = document.getElementById('bootTip');
  let done = 0;
  const upd = label => { const f = 0.55 + 0.45 * done / jobs.length; bar.style.width = (f * 100).toFixed(1) + '%'; pct.textContent = Math.round(f * 100) + '%'; st.textContent = label + ' (' + done + '/' + jobs.length + ')'; };
  tip.textContent = 'Decoding textures, skins and sounds';
  upd(jobs[0][0]);
  for (let i = 0; i < jobs.length; i += 4) {
    await Promise.all(jobs.slice(i, i + 4).map(j => Promise.resolve().then(j[1]).catch(() => {}).then(() => { done++; upd(j[0]); })));
  }
  resize(); window.addEventListener('resize', resize);
  buildTouch(); layoutTouch(); paintTouchIcons();
  if (('ontouchstart' in window || navigator.maxTouchPoints > 0) && window.matchMedia && matchMedia('(pointer: coarse)').matches) G.touch = true;
  st.textContent = 'Ready'; bar.style.width = '100%'; pct.textContent = '100%';
  await new Promise(r => setTimeout(r, 150));
  document.getElementById('boot').style.display = 'none';
  if (LOBBY) lobbyBoot(); else lobbyHandshake(() => { startDemo(); openOverlay('title', true); });
  requestAnimationFrame(t => { last = t / 1000; requestAnimationFrame(frame); });
}
window.__G = G;
window.__T = { setTacticK: k => { TACTIC_K = k; }, STYLE_AGGR, pickStyle, MOB, updateItems, applyCounters, COUNTERS, TIERS, makeBot, STYLES, startRound, physics, actions, timers, botTick, updateProj, updateRounds, maceReach, spearReach, maceDamage, maceCharge, spearHearts, updateParts, CFG, DIFFS, mkPlayer, mkBrain, tick, newMatch, genWorld, W, startMatch, SFX, X0, TOP, resetFighter, surfaceY, windJump, vertPearlKey, autoPearl, lunge, swingMace };
boot();

})();

// ===== TIME OF DAY (the player's own clock) =====
// Shared by the lobby and both games (build scripts paste it in). Uses the device's local time, so it follows your time zone:
// day 7:00-18:00, sunset 18:00-20:30, night 20:30-5:00, sunrise 5:00-7:00. window.__HOUR (0-24) overrides it for tests.
const DAYTIME = { next: 0, night: 0, warm: 0, h: 12, stars: null };
function dayInfo() {
  const now = Date.now();
  if (now < DAYTIME.next) return DAYTIME;
  DAYTIME.next = now + 15000;
  const d = new Date(), h = typeof window.__HOUR === 'number' ? window.__HOUR : d.getHours() + d.getMinutes() / 60;
  let night;
  if (h >= 7 && h < 18) night = 0;
  else if (h >= 18 && h < 20.5) night = (h - 18) / 2.5;
  else if (h >= 5 && h < 7) night = 1 - (h - 5) / 2;
  else night = 1;
  DAYTIME.h = h; DAYTIME.night = night;
  DAYTIME.warm = night > 0 && night < 1 ? 1 - Math.abs(night - 0.5) * 2 : 0;   // orange glow peaks mid sunset / sunrise
  return DAYTIME;
}
function dayPhase() { const D = dayInfo(); return D.night >= 1 ? 'night' : D.night <= 0 ? 'day' : D.h < 12 ? 'sunrise' : 'sunset'; }
// call right after painting the sky (screen space): sunset glow, night darkening, stars, sun and moon
function drawSkyTime(g, W, H) {
  const D = dayInfo();
  if (D.warm > 0) {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, 'rgba(255,110,70,0)'); gr.addColorStop(1, 'rgba(255,120,50,' + (0.55 * D.warm).toFixed(3) + ')');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  if (D.night > 0) {
    g.fillStyle = 'rgba(6,10,34,' + (0.88 * D.night).toFixed(3) + ')'; g.fillRect(0, 0, W, H);
    if (!DAYTIME.stars) { let s = 99; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; DAYTIME.stars = Array.from({ length: 110 }, () => [r(), r() * 0.7, 0.5 + r() * 1.5, r() * 6]); }
    const tw = Date.now() / 900, sz = Math.max(1, Math.round(H / 500));
    for (const [x, y, b, ph] of DAYTIME.stars) {
      g.globalAlpha = Math.max(0, D.night * 1.3 - 0.3) * (0.55 + 0.45 * Math.sin(tw + ph)) * Math.min(1, b);
      g.fillStyle = '#fff'; g.fillRect(Math.round(x * W), Math.round(y * H), sz * (b > 1.4 ? 2 : 1), sz * (b > 1.4 ? 2 : 1));
    }
    g.globalAlpha = 1;
  }
  // sun from 6:00 to 19:00, moon from 19:00 to 6:00, each crossing the sky left to right (Minecraft style square bodies)
  const day = D.h >= 6 && D.h < 19, t = day ? (D.h - 6) / 13 : ((D.h + 24 - 19) % 24) / 11;
  const x = W * (0.08 + 0.84 * t), y = H * (0.42 - 0.32 * Math.sin(Math.PI * t)), r = Math.max(14, H * 0.045);
  if (day) {
    g.globalAlpha = 0.25; g.fillStyle = '#fff6c8'; g.fillRect(x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2);
    g.globalAlpha = 1; g.fillStyle = D.warm > 0 ? '#ffb45a' : '#fff3a0'; g.fillRect(x - r, y - r, r * 2, r * 2);
  } else {
    g.globalAlpha = 0.2; g.fillStyle = '#cfe0ff'; g.fillRect(x - r * 1.5, y - r * 1.5, r * 3, r * 3);
    g.globalAlpha = 1; g.fillStyle = '#e9eef8'; g.fillRect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6);
    g.fillStyle = '#c3cbdb'; g.fillRect(x - r * 0.45, y - r * 0.35, r * 0.4, r * 0.4); g.fillRect(x + r * 0.15, y + r * 0.1, r * 0.3, r * 0.3);
  }
  g.globalAlpha = 1;
}
// call after the world is drawn and before the HUD: the world itself gets darker at night
function drawNightShade(g, W, H) {
  const D = dayInfo(); if (D.night <= 0 && D.warm <= 0) return;
  if (D.night > 0) { g.fillStyle = 'rgba(10,16,48,' + (0.42 * D.night).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
  if (D.warm > 0) { g.fillStyle = 'rgba(255,120,40,' + (0.08 * D.warm).toFixed(3) + ')'; g.fillRect(0, 0, W, H); }
}

</script>
</body>
