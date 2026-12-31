// ===================================================================================================
// UNSTABLE: How I Saved the World's Largest Minecraft Server
// A story game built on PvP Land's Mace PvP engine. Engine code (physics, mace, spear, wind, pearls,
// bots) is kept as close to the original as possible; story systems are added around it.
// ===================================================================================================
// ===== CONFIG (Mace PvP: 60 fps, 32 px tiles, 4.2 px run, 6.9 jump, 0.6 gravity) =====
const CFG = {
  TPS: 60, BS: 32, COLS: 240, ROWS: 120,
  moveSpeed: 4.2, jumpVel: 6.9, gravity: 0.6, maxFall: 18,
  // jumpVel: 36 px for everyone, half of the body height (72 px): just enough for one block, too little to smash (1.5 blocks), as in Minecraft
  halfW: 16, halfH: 36, spriteH: 64,
  iframes: 30,
  kb: { x: 8, y: 9, decay: 0.9, burstX: 1.8, burstY: 1.6 },
  mace: { raw: 6, cd: 48, minCharge: 0.2, burstCharge: 0.75, range: 32 * 1.35, airRange: 32 * 3, minFall: 1.5, bounce: 17.5 },
  // Falling momentum. In Minecraft you see others a moment late, so somebody who comes down fast is closer than he looks: he gets his hit in, and a hit does not take his fall away.
  // Here nobody is late, so it is a rule: for every step of speed beyond `from` the mace of the falling one reaches `mace` further (at most maceMax), and swords and axes from below reach `sword` less far (at most swordMax)
  fall: { from: 2, mace: 5, maceMax: 64, sword: 7, swordMax: 56 },
  armor: { points: 20, tough: 12, epf: 8 },   // full netherite, Protection IV
  // mult, maxHP: in the story, in half hearts. duel, duelMax: everywhere else, in hearts: a normal lunge is half a sword hit (0.8), and the fastest one is as much as one. fast: from this speed on it is a good one
  spear: { reach: 32 * 2.5, mult: 0.2, maxHP: 10, active: 24, duel: 0.028, duelMax: 0.8, fast: 12.5 },
  swap: { grace: 30, resetCd: 60, reach: 32 * 4 },
  lunge: { cd: 6, ground: 10, air: 15, decay: 0.92 },
  wind: { cd: 60, minBlocks: 6, maxBlocks: 8 },
  pearl: { cd: 60, speed: 15, grav: 0.28, arm: 4, pad: 20, aimSpeed: 0.035,
           vSpeed: 13, vGrav: 0.28, wcSpeed: 21, wcGrav: 0.196, tapWindow: 24, catchDist: 14 },
  natRegen: { every: 240, amt: 0.5, delay: 120 },
  apple: { eat: 54, instant: 2, regenPulses: 4, regenEvery: 75, regenAmt: 0.5, abs: 2, food: 4 },
  totem: { health: 0.5, abs: 4, invuln: 40 },
  sep: { push: 0.5, gap: 1 },
  // story additions
  glide: { fall: 2.3, drag: 0.012, speed: 7.2, lift: 0.08, rocket: 15.5, rocketT: 42, pull: 0.14, climb: 0.1, max: 16.5, aimRocket: 14.5, sink: 0.9 },
  slowFall: { grav: 0.1, maxFall: 2.2 },
  food: { max: 20, regenMin: 18, starveEvery: 240 },
  sword: { raw: 8, cd: 38, range: 32 * 1.6 },
  bow: { cd: 70, speed: 17, grav: 0.3, raw: 6 },
};
const T32 = CFG.BS;
let X0 = -CFG.COLS * T32 / 2;
const Y0 = -180, TOP = Y0 + CFG.ROWS * T32;
let XLIM = -X0 - CFG.halfW;
const SLOTS = ['mace', 'sword'];
const ACTIONS = ['left', 'right', 'jump', 'use', 'wind', 'lunge', 'vpearl', 'apearl', 'fpearl', 'eat', 's1', 's2', 'web', 'rocket', 'orbital', 'box', 'xp'];
const ACTION_LABEL = { left: 'Move left', right: 'Move right', jump: 'Jump (in the air: elytra glide)', use: 'Attack (mace smash / sword hit)', wind: 'Wind charge jump',
  lunge: 'Spear lunge (the only way to use the spear)', vpearl: 'Pearl up (tap again to catch it)', apearl: 'Aimed pearl (hold, release)', fpearl: 'Auto-aim pearl', eat: 'Eat golden apple',
  s1: 'Slot 1 - Mace', s2: 'Slot 2 - Sword', web: 'Place a cobweb on the enemy', rocket: 'Firework rocket (while gliding)', orbital: 'Orbital strike (without cannons: op loot box)', box: 'Op loot box (restock, repairs armor)', xp: 'Throw XP bottles (Episode 12: mends your armor)' };
const SLOT_TEX = { mace: 'i:mace', sword: 'i:netherite_sword', spear: 'i:netherite_spear' };
const KEYS_DEFAULT = { left: 'KeyA', right: 'KeyD', jump: 'KeyW', use: 'KeyS', wind: 'Space', lunge: 'KeyC', vpearl: 'KeyX', apearl: 'KeyQ', fpearl: 'KeyF', eat: 'KeyE',
  s1: 'Digit1', s2: 'Digit2', web: 'Digit3', rocket: 'KeyR', orbital: 'KeyT', box: 'KeyG', xp: 'KeyV' };
const KEYS_ALT = { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', use: 'ArrowDown' };
const SET_DEFAULT = { theme: 'dark', mute: false, volume: 0.8, music: 0.5, shake: 'on', gfx: 'normal', fps: false, pTotem: 'full', pHit: 'full', pWind: 'full', pBreak: 'full', pRain: 'full',
  dmgNumbers: true, smashPreview: true, aimPath: true, diff: 'normal', textSpeed: 'normal' };
const DIFF = {
  easy: { name: 'Easy', taken: 0.6, tierShift: -2, apples: 3, hint: 'Enemies hit softer and play like lower tiers. More golden apples.' },
  normal: { name: 'Normal', taken: 1, tierShift: 0, apples: 0, hint: 'The intended challenge.' },
  hard: { name: 'Hard', taken: 1.25, tierShift: 1, apples: -2, hint: 'Enemies hit harder and play a tier higher. Fewer apples.' },
};

// ===== UTIL =====
const rnd = Math.random;
const randInt = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const D2R = Math.PI / 180;
const rowY = r => Y0 + T32 / 2 + r * T32;
const cellC = x => Math.floor((x - X0) / T32);
const cellR = y => Math.floor((y - Y0) / T32);
const colX = c => X0 + c * T32 + T32 / 2;
const pick = a => a[(rnd() * a.length) | 0];

// ===== BLOCKS =====
const BL = [], BID = {};
function reg(name, o) { const id = BL.length; BL.push(Object.assign({ name, tex: 'b:' + name, hard: false, bedrock: false }, o || {})); BID[name] = id; return id; }
reg('air', { tex: null });
['stone', 'deepslate', 'dirt', 'coarse_dirt', 'cobblestone', 'mossy_cobblestone', 'stone_bricks', 'cracked_stone_bricks', 'mossy_stone_bricks', 'sand', 'sandstone', 'gravel',
  'end_stone', 'end_stone_bricks', 'purpur_block', 'purpur_pillar', 'gold_block', 'raw_gold_block', 'quartz_block_side', 'quartz_pillar', 'quartz_bricks', 'chiseled_quartz_block',
  'glowstone', 'oak_planks', 'spruce_planks', 'dark_oak_planks', 'oak_log', 'spruce_log', 'dark_oak_log', 'hay_block_side', 'farmland', 'tnt_side', 'beacon', 'glass',
  'purple_stained_glass', 'amethyst_block', 'coal_ore', 'iron_ore', 'gold_ore', 'diamond_ore', 'redstone_ore', 'lapis_ore', 'copper_ore', 'bookshelf', 'barrel_side',
  'grass_block_side', 'grass_block_snow', 'oak_leaves', 'spruce_leaves', 'dispenser_front', 'redstone_block', 'snow', 'podzol_side', 'stripped_spruce_log',
  'polished_blackstone_bricks', 'blackstone', 'gilded_blackstone', 'purple_shulker_box', 'black_concrete', 'white_concrete', 'red_wool', 'calcite', 'smooth_stone',
  'crafting_table_front', 'chiseled_stone_bricks'].forEach(n => reg(n));
['jungle_log', 'jungle_leaves', 'dark_oak_leaves', 'bone_block_side', 'blue_stained_glass', 'deepslate_bricks', 'netherrack', 'warped_planks', 'red_mushroom_block',
  'mushroom_stem', 'moss_block', 'sculk', 'mud_bricks', 'packed_mud', 'bamboo_block', 'purple_leaves', 'smooth_basalt', 'tuff_bricks', 'polished_tuff', 'packed_ice', 'clay', 'prismarine_bricks', 'warped_nylium_side', 'polished_andesite', 'andesite', 'nether_bricks', 'cracked_nether_bricks', 'chiseled_deepslate', 'cracked_deepslate_bricks', 'ochre_froglight_side', 'pearlescent_froglight_side', 'polished_diorite', 'mangrove_planks', 'stripped_mangrove_log', 'quartz_block_bottom',
  'cobbled_deepslate', 'deepslate_tiles', 'tuff', 'basalt_side', 'polished_basalt_side', 'warped_wart_block', 'oxidized_copper', 'prismarine', 'dark_prismarine', 'observer_front', 'piston_side', 'slime_block', 'honey_block_side', 'redstone_lamp_on', 'nether_wart_block', 'red_nether_bricks', 'shroomlight', 'diorite', 'chiseled_quartz_block_top', 'purple_concrete', 'oxidized_cut_copper', 'birch_log', 'polished_blackstone', 'gray_concrete', 'light_gray_concrete'].forEach(n => reg(n));
// episode 23: the jungle treehouse, the ice mountain, the ruined Zam Empire, the mesa, the mafia's builds
['jungle_grass_side', 'blue_ice', 'red_sand', 'red_sandstone', 'cut_red_sandstone', 'terracotta', 'orange_terracotta', 'yellow_terracotta', 'brown_terracotta', 'red_terracotta', 'white_terracotta',
  'light_gray_terracotta', 'jungle_planks', 'stripped_jungle_log', 'bamboo_planks', 'birch_planks', 'birch_leaves', 'shulker_box', 'black_shulker_box', 'orange_shulker_box', 'diamond_block', 'iron_block',
  'black_wool', 'yellow_wool', 'white_wool', 'red_concrete', 'cartography_table_side1', 'stripped_dark_oak_log', 'stripped_birch_log', 'reinforced_deepslate_side', 'soul_sand', 'smoker_front', 'loom_front',
  'grindstone_side', 'enchanting_table_side'].forEach(n => { if (BID[n] == null) reg(n); });
['cave_vines_lit', 'cave_vines_plant_lit', 'sweet_berry_bush_stage3', 'water', 'bamboo_stalks', 'bamboo_leafy', 'jungle_short_grass', 'jungle_fern', 'oak_trapdoor'].forEach(n => reg(n, { deco: true }));
['obsidian', 'crying_obsidian', 'netherite_block'].forEach(n => reg(n, { hard: true }));
reg('bedrock', { hard: true, bedrock: true });
// decorations (drawn in the foreground layer, never solid)
['short_grass', 'fern', 'dead_bush', 'cobweb', 'wheat_stage0', 'wheat_stage2', 'wheat_stage7', 'poppy', 'dandelion', 'end_rod', 'chorus_plant', 'chorus_flower', 'lantern', 'torch',
  'soul_lantern', 'iron_bars', 'ladder', 'cornflower', 'vine', 'tall_grass_top', 'tall_grass_bottom', 'sculk_shrieker_top', 'lava', 'rail', 'powered_rail_on'].forEach(n => reg(n, { deco: true }));
reg('portal', { tex: 'b:nether_portal_0', deco: true, anim: 32, frames: 'b:nether_portal_' });
reg('fire', { tex: 'b:fire_0', deco: true, anim: 16, frames: 'b:fire_' });
Object.assign(BL[BID.lava], { anim: 10, frames: 'b:lava_', slow: 3 }); Object.assign(BL[BID.water], { anim: 8, frames: 'b:water_', slow: 3 });

for (let i = 0; i < 16; i++) reg('fire_' + i, { deco: true, anim: 16, frames: 'b:fire_' }); reg('smooth_red_sandstone');

// ===== WORLD =====
// grid: solid blocks; bg: background walls (not solid, drawn darker); deco: plants and props in front (not solid)
const W = { grid: new Uint16Array(CFG.COLS * CFG.ROWS), bg: new Uint16Array(CFG.COLS * CFG.ROWS), deco: new Uint16Array(CFG.COLS * CFG.ROWS),
  sky: 'day', weather: 'clear', voidBelow: false, kind: '', label: '' };
const idx = (c, r) => r * CFG.COLS + c;
function inGrid(c, r) { return c >= 0 && c < CFG.COLS && r >= 0 && r < CFG.ROWS; }
function blockAt(c, r) { return inGrid(c, r) ? W.grid[idx(c, r)] : 0; }
// below the map is solid unless this world floats over the void (the End, the edge of the Far Lands)
// webs can be placed: not by somebody whose things were taken away (webGate: heroes who carry webs only while armed)
function webOk(p) { return !!p && p.canWeb && !(p.webGate && p.disarm17); }
// a solid block inside the grid? (outside of it: no)
function solid(c, r) { return c >= 0 && c < CFG.COLS && r >= 0 && r < CFG.ROWS && W.grid[idx(c, r)] !== 0; }
// a fixed random number 0..n-1 for a block: mixes two materials without stripes
function noi(c, r, n) { const v = Math.sin(c * 12.9898 + r * 78.233) * 43758.5453; return Math.floor((v - Math.floor(v)) * n); }
function solidAt(c, r) { return r < 0 ? !W.voidBelow : (c < 0 || c >= CFG.COLS || r >= CFG.ROWS) ? false : W.grid[idx(c, r)] !== 0; }
function setB(c, r, name, layer) { if (!inGrid(c, r)) return; const id = typeof name === 'number' ? name : (BID[name] || 0); (layer === 'bg' ? W.bg : layer === 'deco' ? W.deco : W.grid)[idx(c, r)] = id; }
function fillB(c0, r0, c1, r1, name, layer) { for (let c = Math.min(c0, c1); c <= Math.max(c0, c1); c++) for (let r = Math.min(r0, r1); r <= Math.max(r0, r1); r++) setB(c, r, name, layer); }
function boxHitsBlocks(x0, y0, x1, y1) {
  const e = 0.0001;
  const c0 = cellC(x0 + e), c1 = cellC(x1 - e), r0 = cellR(y0 + e), r1 = cellR(y1 - e);
  for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) if (solidAt(c, r)) return true;
  return false;
}
// the highest solid row in a column (scanning down from a row), or -1
function topRow(c, from) { c = clamp(c, 0, CFG.COLS - 1); for (let r = from == null ? CFG.ROWS - 1 : from; r >= 0; r--) if (W.grid[idx(c, r)]) return r; return -1; }
// y of the ground surface under x (the top of the highest block, or a given row's top), used to place fighters
function surfaceY(x, fromY) {
  const c = clamp(cellC(x), 0, CFG.COLS - 1);
  const r = topRow(c, fromY == null ? null : clamp(cellR(fromY), 0, CFG.ROWS - 1));
  return r < 0 ? Y0 : rowY(r) + T32 / 2;
}
function clearWorld() { W.grid.fill(0); W.bg.fill(0); W.deco.fill(0); }

// ===== STATE =====
const G = { mode: 'boot', match: null, icarts: [], players: [], items: [], parts: [], floats: [], weather: [], proj: [], tick: 0, shake: 0, settings: null, keys: null, save: null,
  clickUse: false, mouseHeld: false, chat: [], bubbles: [], strikes: [], flash: 0, bolts: [], fade: 0, fadeTo: 0, objective: '', boss: null, compass: null,
  webs: [], props: [], signs: [], loot: [], lootNear: null, withers: [], restockOn: false, goalC: null, cam: { x: 0, y: 0, s: 2, init: false, focus: null, zoom: 1 }, script: null, cine: false, hero: null, paused: false };
// hostility: teams 0 (Wemmbu's side) and 1 (enemies) fight; team 2 is neutral (story characters standing around)
// G.pair: two characters in a one-off duel the hero only watches (eggchan vs CookieBunsquat)
const hostile = (a, b) => (a.team !== b.team && a.team < 2 && b.team < 2) || !!(G.pair && a !== b && G.pair.includes(a) && G.pair.includes(b));
function enemiesOf(p) { return G.players.filter(q => hostile(p, q) && !q.gone && !q.captured); }
function other(p) {
  let best = null, bd = Infinity;
  for (const q of G.players) if (hostile(p, q) && q.alive && !q.gone && !q.captured) { const d = Math.abs(q.x - p.x) + Math.abs(q.y - p.y) * 0.5; if (d < bd) { bd = d; best = q; } }
  return best;
}
function pickTarget(b) {
  let foes = G.players.filter(q => hostile(b, q) && q.alive && !q.gone && !q.captured && !q.npc);
  if (b.team === 1 && !b.heroToken && G.mode === 'duel' && G.match.cfg.turns) return null;                 // waiting for their turn
  if (G.dir && b.team === 1 && !b.heroToken && G.mode === 'play') foes = foes.filter(q => !q.human || Math.abs(q.x - b.x) < 1.0 * T32);
  if (foes.length <= 1) return foes[0] || null;
  if (b.duel && b.duel.alive) return b.duel;
  const mates = G.players.filter(q => q !== b && q.team === b.team && q.alive && q.bot);
  let best = null, bs = Infinity;
  for (const q of foes) {
    let sc = Math.abs(q.x - b.x) + Math.abs(q.y - b.y) * 0.5;
    sc += 1.5 * T32 * mates.filter(m => m.bot.pick === q).length;
    if (q === b.bot.pick) sc -= 2 * T32;
    if (q.bot && q.bot.pick && q.bot.pick.team === b.team && q.bot.pick.human) sc -= 4 * T32;   // peel for Wemmbu
    if (q.invis && !q.revealT) sc += 3 * T32;                                                    // invisible: harder to pick out
    if (sc < bs) { bs = sc; best = q; }
  }
  return best;
}

function mkPlayer(id, o) {
  return {
    id, name: o.name || 'Player', team: o.team != null ? o.team : 1, isBot: !!o.bot, bot: o.bot || null, skin: o.skin || 'default_steve', human: !o.bot, ctrl: o.bot ? null : 'p1',
    role: o.role || (o.bot ? 'enemy' : 'hero'), x: 0, y: 0, px: 0, py: 0, vx: 0, vy: 0, kvx: 0, lvx: 0, dir: 90, faceTo: 0,
    grounded: false, fallH: 0,
    maxH: o.maxH || 10, health: o.maxH || 10, abs: 0, alive: true, totems: o.totems != null ? o.totems : 0, gaps: o.gaps || 0, invuln: 0, hurtT: 99,
    regenN: 0, regenT: 0, natT: 0,
    slot: 0, prevSlot: 0, swapT: 0, swapResetT: 0,
    cd: { mace: 0, lunge: 0, wind: 0, pearl: 0, sword: 0, bow: 0, orbital: 0, web: 0, box: 0 }, noMace: !!o.noMace, canWeb: !!(o.webs != null ? o.webs : o.noMace), webs: o.webs != null ? o.webs : 64, webT: 0, webber: o.webber || 0, boxes: o.boxes || 0, restock: null, spd: o.spd || 1, speedT: 0, ghost: !!o.ghost, spearLunge: 0, lungeHit: false,
    tapT: 0, aim: null, eat: -1, swing: 0, swingSmash: false, landFall: 0, landGrace: 0, hitFlash: 0, swapGlow: 0, spearAnim: 0, lungeFx: 0,
    key: {}, prev: {}, bufUse: 0,
    // story
    kit: o.kit || 'mace', armorMat: o.armorMat || null, armor: o.armor != null ? o.armor : 1, armorPieces: [1, 1, 1, 1], showArmor: o.showArmor || null,
    food: o.food != null ? o.food : 20, foodEx: 0, starveT: 0, slowFall: 0, witherT: 0, witherTick: 0, invis: !!o.invis, revealT: 0,
    glide: false, rockets: o.rockets || 0, rocketT: 0, elytra: !!o.elytra, floorHP: o.floorHP || 0, npc: !!o.npc, label: o.label || null,
    nameColor: o.nameColor || '#ffffff', tag: o.tag !== false, gone: false, deadT: 0, walkTo: null, walkCb: null, onFloor: o.onFloor || null, actor: false,
    stats: { dealt: 0, pops: 0, smashes: 0, best: 0, jabs: 0, maceHits: 0, catches: 0, pearls: 0, lunges: 0, gaps: 0, kills: 0 },
    lastHitBy: null, captured: false, dmgTaken: o.dmgTaken || 1, dmgDealt: o.dmgDealt || 1, noSmashT: 0, bowDraw: 0, bowAim: 0,
  };
}
function placeFighter(p, x, y) {
  p.x = clamp(x, -XLIM, XLIM);
  p.y = (y != null ? y : surfaceY(x)) + CFG.halfH + 1;
  let n = 0; while (touchingSolid(p) && n < 400) { p.y += 2; n++; }
  p.vx = p.vy = p.kvx = p.lvx = 0; p.grounded = false; p.fallH = p.y; p.px = p.x; p.py = p.y;
}
function bodyBox(p) { return [p.x - CFG.halfW, p.y - CFG.halfH, p.x + CFG.halfW, p.y + CFG.halfH]; }
function touchingSolid(p) { const b = bodyBox(p); return boxHitsBlocks(b[0], b[1], b[2], b[3]); }
function footRow(p) { return cellR(p.y - CFG.halfH + 1); }
const facingS = p => p.dir > 0 ? 1 : -1;
const fightOn = () => (G.mode === 'play' && !G.cine) || (G.mode === 'duel' && duelFightOn());

// ===== PHYSICS (Mace PvP's player loop, plus elytra gliding and slow falling) =====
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
  if (p.puppet) { p.puppet(p); return; }                            // moved by the script (elevators, flights in cutscenes)
  const k = p.key, wasAir = !p.grounded, fallFrom = p.fallH;
  p.webT = websOn(p).length ? p.webT + 1 : 0;                       // stuck in a cobweb?
  if (p.webT > 0) { if (p.glide) stopGlide(p); p.lvx *= 0.5; p.kvx *= 0.7; }
  let move = 0;
  if (p.restock) { k.left = k.right = k.jump = false; }
  if (k.left) move -= 1; if (k.right) move += 1;
  if (move) p.dir = move > 0 ? 90 : -90;
  if (p.isBot && p.faceTo) p.dir = p.faceTo > 0 ? 90 : -90;
  p.kvx = Math.abs(p.kvx) > 0.15 ? p.kvx * CFG.kb.decay : 0;
  // scripted walking (cutscenes)
  if (p.walkTo != null) {
    const d = p.walkTo - p.x;
    if (Math.abs(d) < 4) { p.walkTo = null; move = 0; const cb = p.walkCb; p.walkCb = null; if (cb) cb(); }
    else { move = Math.sign(d); p.dir = move > 0 ? 90 : -90; }
    if (p.grounded && move) { const fr = footRow(p), nc = cellC(p.x + move * 18); if (solidAt(nc, fr) && !solidAt(nc, fr + 1) && !solidAt(nc, fr + 2)) { p.vy = CFG.jumpVel; p.grounded = false; } }
  }
  const sp = (p.walkTo != null && p.walkFast ? CFG.moveSpeed * 1.25 : CFG.moveSpeed) * (p.spdMul || 1) * (p.spdZ || 1) * (p.spd > 1 && p.speedT > 0 ? p.spd : 1) * (p.webT > 0 ? WEB.slow : 1) * (p.swAir > 0 ? 0.35 : 1) * (p.human && !p.isBot ? funSprint(p, move) * nearUse(p, move) : 1);   // swAir: flying from a sword hit, little air control as in 1.8 (this is what makes combos)
  const fa = p.glide && (p.human || p.twin) ? flyAim(p) : null; if (!p.glide) p.mfly = null; p.aimV = fa;
  if (p.glide && p.human && !p.remote && !G.cine) { const v = Math.hypot(p.vx, p.vy); SFX.hold('fly', 'elytra', 0.06 + 0.34 * clamp((v - 3) / 11, 0, 1), 0.85 + v * 0.02); }
  if (fa) { aimFly(p, fa); p.fallH = p.y; }
  else if (p.glide) {
    // elytra without a mouse or a stick: speed builds along your facing, you sink slowly, steer by turning around; fall distance stays at zero
    const want = facingS(p) * (p.rocketT > 0 ? CFG.glide.rocket : CFG.glide.speed);
    p.vx += (want - p.vx) * (p.rocketT > 0 ? 0.18 : 0.06);
    if (p.rocketT > 0) { p.rocketT--; p.vy = Math.min(p.vy + 0.9, 7.5); }
    else if (p.vy < -CFG.glide.fall) p.vy += (-CFG.glide.fall - p.vy) * 0.12; else p.vy = Math.max(p.vy - CFG.glide.lift * 1.6, -CFG.glide.fall);
    p.fallH = p.y;
  } else p.vx = move * sp;
  let dx = p.vx + p.kvx + p.lvx;
  p.lvx = Math.abs(p.lvx) > 0.15 ? p.lvx * CFG.lunge.decay : 0;
  if (k.jump && p.grounded && !p.glide && !p.jam) { p.vy = CFG.jumpVel; p.grounded = false; p.jumpTick = G.tick; }
  if (!p.glide) {
    if (p.slowFall > 0) { p.vy = Math.max(-CFG.slowFall.maxFall, p.vy - CFG.slowFall.grav); p.fallH = Math.min(p.fallH, p.y + T32 * 0.5); }
    else p.vy = Math.max(-CFG.maxFall, p.vy - CFG.gravity);
  }
  if (p.webT > 0) { p.vy = clamp(p.vy, -WEB.fall, WEB.up); p.fallH = p.y; }
  if (W.fluids) { fluidStep(p, k); if (p.fluid) dx = p.vx + p.kvx + p.lvx; }
  const xb = p.x; moveX(p, dx);
  const res = moveY(p, p.vy);
  if (res.landed) { p.vy = 0; p.grounded = true; if (p.glide) stopGlide(p); }
  else if (res.ceil) { p.vy = 0; p.grounded = false; }
  else p.grounded = false;
  if (fa) { if (Math.abs(dx) > 2 && Math.abs(p.x - xb) < 0.3) { p.vx *= 0.3; if (++p.wallT > 16) stopGlide(p); } else p.wallT = 0; }
  else if (p.glide && Math.abs(dx) < 0.5 && p.rocketT <= 0) stopGlide(p);   // flew into a wall
  if (p.grounded && wasAir) { p.landFall = Math.max(0, (fallFrom - p.y) / T32); p.landGrace = 4; }
  if (p.grounded || p.glide || p.webT > 0) p.swAir = 0; else if (p.swAir > 0) p.swAir--;
  if (p.grounded) p.fallH = p.y; else if (p.y > p.fallH) p.fallH = p.y;
  if (p.slowFall > 0) p.fallH = Math.min(p.fallH, p.y + T32 * 0.5);   // Slow Falling: no fall builds up, so no smash
  if (p.y > TOP + 380) { p.y = TOP + 380; if (p.vy > 0) p.vy = 0; }
}
function startGlide(p) {
  if (!p.elytra || p.grounded || p.glide) return;
  p.glide = true; p.wallT = 0; p.vx = facingS(p) * Math.max(Math.abs(p.vx), 4); if (p.vy < -4) p.vy = -4;
  if (p.human && !p.remote && !p.lp && !p.pilot && !G.cine && !G.flyTip) { G.flyTip = true; toast(G.touch ? 'Push the stick where you want to fly. Attack folds the wings' : 'You fly toward your mouse. Click folds the wings', 3400); }
  SFX.play('elytra', { x: p.x, vol: 0.35 });
}
function stopGlide(p) { p.glide = false; p.rocketT = 0; p.fallH = p.y; p.aimV = null; }
// where the player wants to fly: toward the mouse, or where the stick points. null: neither is in use, so the keys turn him around
const mirD = v => G.mir ? -v : v;   // left and right as this player sees them (see "The mirror" in g4_render)
function flyAim(p) {
  if (p.pilot || p.twin) return p.flyTo || null;   // somebody shows it, or a twin (g3c) steers
  if (p.lp) return null;   // two on one PC: the wings are steered with the keys
  if (p.remote) return p.netAim || null; if (G.cine) return null;
  if (G.touch) { const j = G.joy, d = j && j.on ? Math.hypot(j.x, j.y) : 0; return d > 0.25 ? [mirD(j.x / d), j.y / d] : null; }
  const m = G.mouse; if (!m) return null;
  if (p.mfly == null) { p.mfly = G.tick - m.t < 360; p.mt0 = m.n; } if (!p.mfly) { if (m.n - p.mt0 > 1) p.mfly = true; else return null; }
  const b = R.cv.getBoundingClientRect(), dx = mirX((m.x - b.left) * R.W / b.width) - SX(p.x), dy = SY(p.y) - (m.y - b.top) * R.H / b.height, d = Math.hypot(dx, dy);
  if (d < 16 * R.s) return p.aimV || [facingS(p), 0];
  return [dx / d, dy / d];
}
// elytra as in the real game: down is faster, up costs speed, too slow and the nose drops. A rocket pushes along the aim
function aimFly(p, a) {
  const F = CFG.glide, up = a[1]; let s = Math.hypot(p.vx, p.vy);
  if (p.rocketT > 0) { p.rocketT--; s += (F.aimRocket - s) * 0.16; }
  else { s -= up * (up > 0 ? F.climb : F.pull); if (s > F.speed) s -= (s - F.speed) * 0.008; else if (up < 0.15) s += 0.06; s = clamp(s, 1.2 + 1.6 * Math.abs(a[0]), F.max); }
  const lift = p.rocketT > 0 ? 1 : clamp((s - 1.2) / 1.8, 0, 1);
  p.vx += (a[0] * s - p.vx) * 0.17; p.vy += (up * s * (up > 0 ? lift : 1) - (p.rocketT > 0 ? 0 : F.sink + (1 - lift) * 2.4) - p.vy) * 0.17;
  if (Math.abs(a[0]) > 0.12) p.dir = a[0] > 0 ? 90 : -90;
}
function useRocket(p) {
  if (!p.elytra || p.rockets <= 0) return;
  if (!p.glide) { if (p.grounded) return; startGlide(p); }
  p.rockets--; p.rocketT = CFG.glide.rocketT; SFX.play('firework', { x: p.x, vol: 0.7 });
  for (let i = 0; i < 10; i++) addPart({ x: p.x - facingS(p) * 14, y: p.y - 10, vx: -facingS(p) * (1 + rnd() * 2), vy: (rnd() - 0.5) * 2, tex: 'p:spark_' + randInt(0, 7), size: 3, life: 16, drag: 0.9 });
}
// fighters touch but never overlap
function separate(L) {
  if (G.cine) return;
  const ps = (L || G.players).filter(p => p.alive && !p.gone && !p.glide && !p.noBody), W2 = CFG.halfW * 2;
  for (const p of ps) if ((p.human || p.twin) && p.slipT > 0) p.slipT--;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
    const a = ps[i], c = ps[j];
    const overlapX = W2 - Math.abs(a.x - c.x);
    if (overlapX <= 0 || Math.abs(a.y - c.y) >= CFG.halfH * 1.6) continue;
    if ((a.team === c.team && (a.actor || c.actor)) || a.npc || c.npc || a.walkTo != null || c.walkTo != null || G.cine) continue;
    // friends make way for you, they never push you around
    if (a.team === c.team && (a.human || c.human)) { const h = a.human ? a : c, o = a.human ? c : a; moveX(o, (o.x === h.x ? (rnd() < 0.5 ? -1 : 1) : Math.sign(o.x - h.x)) * Math.min(overlapX, 6)); continue; }
    // pinned against a wall by somebody: keep pushing and you step around them, as you would in three dimensions
    let by = false; for (const [h, o] of [[a, c], [c, a]]) { if (!(h.human || h.twin)) continue; if (h.slipT > 0 && h.slipO === o) { by = true; break; } if (a.human && h === c && !c.twin) continue; const s = Math.sign(o.x - h.x) || 1; if (pass === 0 && (s > 0 ? h.key.right : h.key.left)) { const r = footRow(h) + 1; if (Math.abs(h.x - s * 2.4 * T32) > XLIM || h.kbMul < 0.6 || [1, 2].some(k => solidAt(cellC(h.x - s * k * T32), r))) { h.pinT = (h.pinT || 0) + 1; if (h.pinT > 14) { h.pinT = 0; h.slipT = 32; h.slipO = o; } } else h.pinT = 0; } }
    if (by) continue;
    let diff = a.x - c.x; if (diff === 0) diff = (rnd() < 0.5 ? -1 : 1) * 0.01;
    const dir = diff < 0 ? -1 : 1, half = overlapX / 2;
    const ax = a.x; moveX(a, dir * half); const moved = Math.abs(a.x - ax);
    moveX(c, -dir * (overlapX - moved));
    if (Math.abs(a.x - c.x) < W2 - 0.5) moveX(a, dir * (W2 - Math.abs(a.x - c.x)));
  }
}
