// ===== WORLDS =====
// Each place in the episode is built from real block textures. Worlds are seeded, so a retry looks the same.
let seed = 1;
const srnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sInt = (a, b) => a + Math.floor(srnd() * (b - a + 1));
const sPick = a => a[Math.floor(srnd() * a.length)];
const C = x => clamp(Math.round((x - X0 - T32 / 2) / T32), 0, CFG.COLS - 1);   // column at world x
const XC = c => colX(c);                                                          // world x of a column
// rolling ground between two columns; returns the surface rows
function ground(c0, c1, o) {
  const tops = [];
  let h = o.base;
  for (let c = c0; c <= c1; c++) {
    if (o.amp && srnd() < o.amp) h += srnd() < 0.5 ? 1 : -1;
    h = clamp(h, o.base - (o.range || 2), o.base + (o.range || 2));
    tops.push(h);
  }
  // smooth single-block spikes so bots never meet a 2-block wall
  for (let i = 1; i < tops.length - 1; i++) if (Math.abs(tops[i] - tops[i - 1]) > 1) tops[i] = tops[i - 1] + Math.sign(tops[i] - tops[i - 1]);
  for (let c = c0; c <= c1; c++) {
    const top = tops[c - c0];
    for (let r = o.bottom || 0; r <= top; r++) {
      const d = top - r;
      let id = d === 0 ? o.surf : d <= (o.subDepth || 3) ? o.sub : o.deep || 'stone';
      if (r <= 1 && !o.noBedrock) id = 'bedrock';
      if (id === 'stone' && srnd() < 0.05) id = sPick(['coal_ore', 'iron_ore', 'copper_ore', 'gold_ore', 'redstone_ore', 'lapis_ore']);
      setB(c, r, typeof id === 'function' ? id(c, r) : id);
    }
  }
  return tops;
}
// a tree in the background as it grows in the game: a round crown of several clumps, darker below, branches, roots. It fills only empty cells, and draws no srnd of its own
const leavesOf = { oak: ['oak_leaves', 'oak_log'], spruce: ['spruce_leaves', 'spruce_log'], birch: ['birch_leaves', 'birch_log'], dark: ['dark_oak_leaves', 'dark_oak_log'], jungle: ['jungle_leaves', 'jungle_log'] };
function grown(c, r, kind, h) {
  const [lf, lg] = leavesOf[kind] || leavesOf.oak, q = (a, b, n) => noi(c * 3 + a, r + b, n), put = (x, y, n) => { if (inGrid(x, y) && !W.grid[idx(x, y)] && !W.bg[idx(x, y)]) setB(x, y, n, 'bg'); };
  if (kind === 'spruce') { h += 4 + q(1, 2, 5); for (let i = 1; i <= h; i++) setB(c, r + i, lg, 'bg'); const n = h - 2; for (let i = 0; i < n; i++) { const y = r + 3 + i, k = n - i, w = Math.max(k < 3 ? 0 : 1, Math.min(4, Math.round(k / 2.6)) - (i % 2)); for (let d = -w; d <= w; d++) if (d && !(Math.abs(d) === w && w > 1 && q(d, i, 5) === 0)) put(c + d, y, lf); } put(c, r + h + 1, lf); return; }
  h += 1 + q(1, 2, 3); for (let i = 1; i <= h; i++) setB(c, r + i, lg, 'bg'); const w = kind === 'birch' ? 2 : 3, L = [[0, h + 1, w, 2.1], [-2 + q(3, 1, 2), h, w - .6, 1.7], [2 - q(4, 1, 2), h - (q(5, 1, 2)), w - .6, 1.7]]; if (h > 7) L.push([q(6, 1, 3) - 1, h + 2, w - .8, 1.6]);
  if (h > 6 && kind !== 'birch') { const d = q(7, 1, 2) ? 1 : -1; put(c + d, r + h - 3, lg); put(c + 2 * d, r + h - 2, lg); L.push([3 * d, h - 2, 1.8, 1.3]); }
  for (const [x0, y0, rw, rh] of L) for (let x = -4; x <= 4; x++) for (let y = -3; y <= 3; y++) if ((x / (rw + .35)) ** 2 + (y / (rh + .2)) ** 2 <= 1 && !((x / rw) ** 2 + (y / rh) ** 2 > .8 && noi(c + x + x0, r + y + y0, 6) === 0)) put(c + x0 + x, r + y0 + y, lf);
}
function tree(c, r, kind, layer) {
  const log = kind === 'spruce' ? 'spruce_log' : 'oak_log', leaf = kind === 'spruce' ? 'spruce_leaves' : 'oak_leaves', h = sInt(4, kind === 'spruce' ? 8 : 6);
  if ((!layer || layer === 'bg') && !/70$/.test(W.kind)) return grown(c, r, kind, h);
  for (let i = 1; i <= h; i++) setB(c, r + i, log, layer || 'bg');
  if (kind === 'spruce') { for (let i = 0; i < h - 1; i++) { const w = Math.max(0, Math.floor((h - i) / 2.5)); for (let d = -w; d <= w; d++) if (d) setB(c + d, r + h - i + 1 - 2, leaf, layer || 'bg'); } setB(c, r + h + 1, leaf, layer || 'bg'); }
  else for (let dc = -2; dc <= 2; dc++) for (let dr = -1; dr <= 1; dr++) if (Math.abs(dc) + Math.abs(dr) < 4) setB(c + dc, r + h + dr, leaf, layer || 'bg');
}
function decorate(tops, c0, list, p) { for (let i = 0; i < tops.length; i++) if (srnd() < p) { const c = c0 + i; if (!W.grid[idx(c, tops[i] + 1)]) setB(c, tops[i] + 1, sPick(list), 'deco'); } }
function setWorld(kind, sky) { W.t9 = null; W.pads = null; SLOT_TEX.sword = 'i:netherite_sword'; ep3Clear(); G.items = []; G.webs = []; G.props = []; G.signs = []; G.loot = []; G.lootNear = null; G.withers = []; W.fluids = false; W.dark = false; W.lights = []; clearWorld(); seed = kind.split('').reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7); W.kind = kind; W.sky = sky; W.weather = 'clear'; W.voidBelow = false; W.backdrop = null; W.tint = null; W.protect = null; W.bgShade = null; }

// dark beams in the plaster of a house of Highwater
function timber6(c0, w, h) { for (let r = 25; r < 25 + h; r++) for (let c = c0 + 1; c < c0 + w - 1; c++) { const b = W.bg[idx(c, r)], x = c - c0; if (b === BID.calcite && (x === r - 25 + 1 || x === w - 2 - (r - 25) || r === 24 + h)) setB(c, r, 'spruce_planks', 'bg'); } }
// the lighthouse of Highwater
function light6(c0, t) { for (let r = t + 1; r <= t + 7; r++) for (let c = c0 - 5 + Math.floor((r - t) / 2); c <= c0 + 5 - Math.floor((r - t) / 2); c++) setB(c, r, (c + r) % 5 ? 'stone_bricks' : 'cobblestone', 'bg'); for (let r = t + 6; r <= t + 31; r++) for (let x = -2; x <= 2; x++) setB(c0 + x, r, Math.abs(x) === 2 ? 'quartz_pillar' : x === 0 && r % 6 === 2 ? 'black_concrete' : 'calcite', 'bg'); for (let x = -3; x <= 3; x++) { setB(c0 + x, t + 32, 'spruce_planks', 'bg'); setB(c0 + x, t + 36, 'spruce_planks', 'bg'); } for (let r = t + 33; r <= t + 35; r++) for (let x = -2; x <= 2; x++) setB(c0 + x, r, Math.abs(x) === 2 ? 'spruce_log' : 'glowstone', 'bg'); for (let i = 0; i < 7; i++) for (let x = -Math.max(0, 3 - Math.floor(i / 2)); x <= Math.max(0, 3 - Math.floor(i / 2)); x++) setB(c0 + x, t + 37 + i, 'oxidized_cut_copper', 'bg'); }
// replaces blocks everywhere in the world: { from: to }
function swapB(m) { const M = {}; for (const k in m) { if (BID[m[k]] == null) reg(m[k]); M[BID[k]] = BID[m[k]]; } for (const L of [W.grid, W.bg, W.deco]) for (let i = 0; i < L.length; i++) if (L[i] && M[L[i]]) L[i] = M[L[i]]; }
const WORLDS = {
  // Wemmbu's civilization near spawn, as it looks in this episode: a valley ringed by Horace_Altman's giant dark walls
  // (blackstone and obsidian, paneled, crying obsidian accents, crenellated), the village inside gutted, at sunset
  ruins() {
    setWorld('ruins', 'dusk'); far('hills'); W.label = "Wemmbu's civilization";
    const tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.25, range: 2, surf: c => (srnd() < 0.18 ? 'coarse_dirt' : 'grass_block_side'), sub: 'dirt' });
    const mid = 120;
    // a wide flat stage: nothing solid in anyone's way
    for (let c = mid - 70; c <= mid + 70; c++) { const inBase = Math.abs(c - mid) <= 40; for (let r = 2; r <= 60; r++) setB(c, r, r <= 24 ? (r === 24 ? (inBase && srnd() < 0.5 ? sPick(['coarse_dirt', 'gravel', 'podzol_side']) : 'grass_block_side') : r > 20 ? 'dirt' : 'stone') : 0); tops[c] = 24; }
    // the far side of the ring wall, rising behind the village
    const wallCell = (c, r, r0, r1) => {
      const top = r === r1, crenel = r === r1 + 1, frame = (c % 8 === 0) || r === r0 || (r - r0) % 9 === 0;
      if (crenel) return c % 2 ? 'polished_blackstone_bricks' : 0;
      if (top) return 'polished_blackstone';
      if (frame) return 'polished_blackstone_bricks';
      const inner = (c % 8 === 2 || c % 8 === 6) || ((r - r0) % 9 === 2 || (r - r0) % 9 === 7);
      return inner ? (((c >> 3) + Math.floor((r - r0) / 9)) % 3 === 0 ? 'crying_obsidian' : 'blackstone') : 'obsidian';
    };
    for (let c = mid - 66; c <= mid + 66; c++) for (let r = 34; r <= 58; r++) { const b = wallCell(c, r, 34, 57); if (b) setB(c, r, b, 'bg'); }
    // the near wall towers at both ends of the village
    for (const [a, z] of [[mid - 66, mid - 56], [mid + 56, mid + 66]]) for (let c = a; c <= z; c++) for (let r = 25; r <= 59; r++) { const b = wallCell(c, r, 25, 58); if (b) setB(c, r, b, 'bg'); }
    // the gutted village: timber houses with dark slate roofs, holes burnt through, rubble in front
    const ruinHouse = (c0, w, h) => {
      for (let c = c0; c < c0 + w; c++) for (let r = 25; r < 25 + h; r++) {
        if (srnd() < 0.28 && r > 26) continue;                                   // burnt-out holes
        const post = c === c0 || c === c0 + w - 1 || (c - c0) % 4 === 0;
        setB(c, r, post ? sPick(['stripped_spruce_log', 'spruce_log']) : (r === 27 && (c - c0) % 4 === 2) ? 'glass' : srnd() < 0.2 ? 'blackstone' : sPick(['calcite', 'white_terracotta', 'spruce_planks']), 'bg');
      }
      for (let i = 0; i <= Math.ceil(w / 2); i++) for (let c = c0 - 1 + i; c <= c0 + w - i; c++) if (srnd() < 0.6) setB(c, 25 + h + i, sPick(['deepslate_tiles', 'cobbled_deepslate', 'deepslate_tiles']), 'bg');
    };
    [[mid - 44, 8, 5], [mid - 33, 7, 6], [mid - 22, 9, 5], [mid - 6, 8, 7], [mid + 8, 7, 5], [mid + 20, 9, 6], [mid + 34, 7, 5]].forEach(([c, w, h]) => ruinHouse(c, w, h));
    for (let c = mid - 48; c <= mid + 46; c++) if (srnd() < 0.18) setB(c, 25, sPick(['cobbled_deepslate', 'gravel', 'mossy_cobblestone', 'blackstone']), 'bg');
    [[mid - 12, 25], [mid + 9, 25], [mid + 3, 26], [mid - 27, 25]].forEach(([c, r]) => setB(c, r, 'cobweb', 'deco'));
    // spruce trees inside the walls, some burnt to bare trunks
    for (const c of [mid - 50, mid - 38, mid - 15, mid + 30, mid + 48]) { if (srnd() < 0.5) tree(c, tops[c], 'spruce'); else for (let r = 25; r < 30; r++) setB(c, r, 'spruce_log', 'bg'); }
    // failed farmland: dry soil, dead crops
    for (let c = mid + 40; c <= mid + 52; c++) { setB(c, tops[c], 'farmland'); if (srnd() < 0.7) setB(c, tops[c] + 1, srnd() < 0.8 ? 'wheat_stage0' : 'dead_bush', 'deco'); }
    decorate(tops, 0, ['dead_bush', 'short_grass', 'dead_bush'], 0.12);
    W.tops = tops; W.mid = mid;
  },
  // the End: an island over the void, NULL's ranks, Spoke's palace of purpur
  end() {
    setWorld('end', 'end'); W.label = 'The End'; W.voidBelow = true; W.bgShade = 'rgba(12,4,24,0.5)';
    const tops = [];
    for (let c = 0; c < CFG.COLS; c++) tops.push(-1);
    const t = ground(24, 216, { base: 22, amp: 0.15, range: 1, surf: 'end_stone', sub: 'end_stone', deep: 'end_stone', bottom: 8, noBedrock: true });
    for (let c = 24; c <= 216; c++) tops[c] = t[c - 24];
    // ragged underside
    for (let c = 24; c <= 216; c++) { const d = Math.min(c - 24, 216 - c); for (let r = 8; r < 8 + Math.max(0, 10 - d); r++) setB(c, r, 0); }
    // obsidian pillars in the background
    for (let c = 34; c < 150; c += sInt(14, 20)) { const h = sInt(14, 26); for (let r = tops[c] + 1; r <= tops[c] + h; r++) { setB(c, r, 'obsidian', 'bg'); setB(c + 1, r, 'obsidian', 'bg'); } setB(c, tops[c] + h + 1, 'end_rod', 'deco'); }
    // the exit portal on the left (where the party arrives and leaves)
    const pc = 36; for (let c = pc - 2; c <= pc + 2; c++) { setB(c, tops[pc], 'bedrock'); tops[c] = tops[pc]; }
    for (let r = tops[pc] + 1; r <= tops[pc] + 4; r++) { setB(pc - 3, r, 'bedrock', 'bg'); setB(pc + 3, r, 'bedrock', 'bg'); }
    for (let c = pc - 2; c <= pc + 2; c++) for (let r = tops[pc] + 1; r <= tops[pc] + 3; r++) setB(c, r, 'endportal', 'deco');
    W.portalC = pc;
    // Spoke's palace: raised purpur floor, pillars, stained glass, end rods
    const p0 = 168, p1 = 214, fl = 24;
    for (let c = p0; c <= p1; c++) { for (let r = 9; r <= fl + 3; r++) setB(c, r, r <= fl ? (r >= fl - 1 ? 'purpur_block' : 'end_stone') : 0); tops[c] = fl; }
    for (let c = p0; c <= p1; c++) setB(c, fl, (c - p0) % 6 === 0 ? 'ochre_froglight_side' : (c - p0) % 6 === 3 ? 'gold_block' : 'quartz_block_bottom');
    W.tint = 'rgba(120,60,200,0.13)';
    const tower = (tc, w, h) => {
      for (let c = tc; c < tc + w; c++) for (let r = fl + 1; r <= fl + h; r++) {
        const edge = c === tc || c === tc + w - 1, mid = c === tc + Math.floor(w / 2);
        setB(c, r, edge ? 'quartz_pillar' : r % 7 === 0 ? 'gold_block' : (mid && r % 7 > 1) ? 'pearlescent_froglight_side' : ((c - tc) % 2 && r % 7 > 2 && r % 7 < 6) ? 'ochre_froglight_side' : sPick(['calcite', 'quartz_block_side', 'quartz_block_bottom']), 'bg');
      }
      for (let i = 0; i < Math.ceil(w / 2); i++) for (let c = tc + i; c < tc + w - i; c++) { setB(c, fl + h + 1 + i * 2, i % 2 ? 'gold_block' : 'quartz_pillar', 'bg'); setB(c, fl + h + 2 + i * 2, 'calcite', 'bg'); }
      setB(tc + Math.floor(w / 2), fl + h + 2 + Math.ceil(w / 2) * 2, 'end_rod', 'deco');
    };
    tower(p0 + 1, 5, 24); tower(p0 + 9, 7, 32); tower(p0 + 27, 9, 28); tower(p0 + 39, 6, 22);
    const ptree = c => { for (let r = fl + 1; r <= fl + 4; r++) setB(c, r, 'dark_oak_log', 'bg'); for (let dc = -2; dc <= 2; dc++) for (let dr = 0; dr <= 2; dr++) if (Math.abs(dc) + dr < 4) setB(c + dc, fl + 5 + dr, 'purple_leaves', 'bg'); };
    [p0 + 7, p0 + 19, p0 + 23, p0 + 37].forEach(ptree);
    for (let c = p0 + 2; c <= p1 - 2; c += 5) setB(c, fl + 1, 'end_rod', 'deco');
    // the throne dais
    for (let c = 198; c <= 206; c++) setB(c, fl + 1, 'end_stone_bricks');
    for (let c = 199; c <= 205; c++) tops[c] = fl + 1;
    setB(202, fl + 2, 'purple_shulker_box', 'bg'); setB(202, fl + 3, 'purpur_pillar', 'bg');
    decorate(t, 24, ['chorus_plant', 'chorus_flower'], 0.04);
    // a hidden hollow beneath the palace floor, where MinuteTech hides
    for (let c = 180; c <= 186; c++) for (let r = fl - 4; r <= fl - 2; r++) setB(c, r, 0);
    for (let c = 180; c <= 186; c++) setB(c, fl - 5, 'obsidian');
    W.tops = tops; W.floor = fl; W.hollow = { c: 183, r: fl - 4 };
  },
  // a spruce forest at night: the Wraith hunts here
  night() {
    setWorld('night', 'night'); W.label = 'The search for the Wraith'; W.tint = 'rgba(10,14,40,0.28)';
    const tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.3, range: 2, surf: c => srnd() < 0.3 ? 'podzol_side' : 'grass_block_side', sub: 'dirt' });
    for (let c = 4; c < CFG.COLS - 4; c += sInt(3, 7)) tree(c, tops[c], srnd() < 0.8 ? 'spruce' : 'oak');
    decorate(tops, 0, ['fern', 'short_grass', 'short_grass'], 0.3);
    W.tops = tops;
  },
  // the Far Lands: broken stripes of terrain at the edge of the world, Wemmbu's cannon array, NULL's obsidian shelters
  farlands(variant) {
    setWorld('farlands', 'farlands'); W.label = 'The Far Lands';
    const tops = ground(0, CFG.COLS - 1, { base: 26, amp: 0.2, range: 2, surf: 'grass_block_side', sub: 'dirt' });
    // the Far Lands wall: tall striped layers with long horizontal holes, in the background and above
    for (let c = 0; c < CFG.COLS; c++) {
      for (let r = tops[c] + 8; r < 104; r++) {
        const band = Math.floor((r + Math.floor(c / 9)) / 3) % 5;
        if (band === 0 || band === 3) continue;
        setB(c, r, band === 1 ? 'stone' : band === 2 ? 'dirt' : 'stone', 'bg');
      }
      if (c % 37 < 4) for (let r = tops[c] + 10; r < 104; r++) setB(c, r, 0, 'bg');
    }
    // solid overhangs high up (elytra territory)
    for (let c = 20; c < CFG.COLS - 20; c += sInt(18, 30)) { const r = sInt(44, 60), w = sInt(5, 10); for (let i = 0; i < w; i++) { setB(c + i, r, 'stone'); setB(c + i, r + 1, 'grass_block_side'); } }
    decorate(tops, 0, ['short_grass', 'short_grass', 'poppy', 'dandelion'], 0.16);
    // the ruined Far Lands Civilization (left of centre): broken walls and its "beacons of hope"
    for (let c = 40; c <= 80; c++) { if (srnd() < 0.55) { const h = sInt(1, 7); for (let r = tops[c] + 1; r <= tops[c] + h; r++) setB(c, r, sPick(['stone_bricks', 'cracked_stone_bricks', 'mossy_stone_bricks']), 'bg'); } }
    [48, 62, 74].forEach(c => { setB(c, tops[c] + 1, 'beacon', 'bg'); setB(c - 1, tops[c], 'gold_block'); setB(c, tops[c], 'gold_block'); setB(c + 1, tops[c], 'gold_block'); });
    W.beacons = [48, 62, 74];
    // Wemmbu's Orbital Strike Cannons (far left): a long machine of repeating modules on a raised track,
    // obsidian and glass, observers, pistons, slime and honey, redstone, TNT and dispensers, rails underneath
    W.cannons = [];
    if (!variant) {
      const c0 = 2, c1 = 47, R0 = Math.max(...tops.slice(c0, c1 + 2)) + 4;
      W.cannonRow = R0;
      for (let c = c0; c <= c1; c += 9) for (let r = tops[c] + 1; r < R0; r++) { setB(c, r, 'polished_blackstone_bricks', 'bg'); setB(c + 1, r, r % 4 ? 'obsidian' : 'polished_blackstone_bricks', 'bg'); }
      for (let c = c0 - 1; c <= c1 + 1; c++) { setB(c, R0, c % 3 ? 'smooth_stone' : 'polished_andesite', 'bg'); setB(c, R0 + 1, c % 4 ? 'rail' : 'powered_rail_on', 'deco'); }
      const MOD = ['GGGGGGGG', 'BOSPHBGB', 'KDKBKDXO', 'GLBGOBGS', 'BRPSDBPA', 'KBKKBKKB'];
      const KEY = { G: 'glass', B: 'polished_blackstone_bricks', K: 'obsidian', O: 'observer_front', S: 'smooth_stone', P: 'piston_side', H: 'polished_andesite', A: 'andesite', R: 'redstone_block', L: 'redstone_lamp_on', D: 'dispenser_front', X: 'slime_block' };
      for (let m = 0; m * 9 + c0 + 1 <= c1 - 7; m++) {
        const mc0 = c0 + 1 + m * 9;
        for (let dc = 0; dc < 8; dc++) for (let k = 0; k < MOD.length; k++) setB(mc0 + dc, R0 + 2 + (MOD.length - 1 - k), KEY[MOD[k][(dc + m) % 8]], 'bg');
        W.cannons.push({ c: mc0 + 3, r: R0 + 4, c0: mc0, c1: mc0 + 7, r0: R0 + 1, r1: R0 + 8 });
      }
    }
    W.shelters = [];
    W.tops = tops;
  },
  // the City of Gods: the golden kingdom of the First Generation Players
  gods() {
    setWorld('gods', 'gold'); W.label = 'The City of Gods'; W.bgShade = 'rgba(30,14,30,0.35)';
    const tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.12, range: 1, surf: c => srnd() < 0.5 ? 'quartz_bricks' : 'smooth_stone', sub: 'stone', subDepth: 2 });
    for (let c = 60; c <= 180; c++) { tops[c] = 24; for (let r = 2; r <= 30; r++) setB(c, r, r <= 24 ? (r === 24 ? (c % 2 ? 'gold_block' : 'quartz_bricks') : 'stone') : 0); }
    // golden towers in the background
    for (let t = 0; t < 9; t++) {
      const c0 = 62 + t * 13 + sInt(0, 3), w = sInt(5, 8), h = sInt(12, 30);
      for (let c = c0; c < c0 + w; c++) for (let r = 25; r < 25 + h; r++) {
        const edge = c === c0 || c === c0 + w - 1;
        setB(c, r, edge ? 'quartz_pillar' : r % 7 === 4 ? 'gold_block' : r % 7 > 4 || r % 7 < 3 ? ((c - c0) % 3 === 1 ? 'black_concrete' : 'quartz_bricks') : 'calcite', 'bg');
      }
      for (let c = c0 - 1; c <= c0 + w; c++) setB(c, 25 + h, 'quartz_bricks', 'bg');
      const m = c0 + (w - 1) / 2, R0 = w / 2 + 0.4; for (let c = c0; c < c0 + w; c++) for (let r = 0; r <= Math.floor(Math.sqrt(Math.max(0, R0 * R0 - (c - m) * (c - m))) * 1.15); r++) setB(c, 26 + h + r, (c - c0) % 3 === 1 ? 'raw_gold_block' : 'gold_block', 'bg');
      setB(Math.round(m), 27 + h + Math.floor(R0 * 1.15), 'gold_block', 'bg'); setB(Math.round(m), 28 + h + Math.floor(R0 * 1.15), 'end_rod', 'deco');
    }
    // the treasure vault in the middle of the city
    W.vault = [114, 126];
    for (let c = 114; c <= 126; c++) for (let r = 25; r <= 31; r++) setB(c, r, (c === 114 || c === 126 || r === 31) ? 'quartz_pillar' : 0, 'bg');
    for (let c = 116; c <= 124; c++) for (let r = 25; r <= 27; r++) if (srnd() < 0.8) setB(c, r, sPick(['gold_block', 'raw_gold_block', 'gold_block', 'amethyst_block']), 'bg');
    decorate(tops.slice(0, 58), 0, ['poppy', 'short_grass'], 0.1);
    for (let c = 66; c < 178; c += 6) setB(c, 25, 'lantern', 'deco');
    W.tops = tops;
  },
  // CookieBunsquat's civilization
  cookie() {
    setWorld('cookie', 'day'); W.label = 'Theondale'; W.bgShade = 'rgba(8,10,16,0.12)';
    const tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.2, range: 2, surf: 'grass_block_side', sub: 'dirt' });
    for (let c = 100; c <= 170; c++) { tops[c] = 24; for (let r = 2; r <= 30; r++) setB(c, r, r <= 24 ? (r === 24 ? 'grass_block_side' : r > 21 ? 'dirt' : 'stone') : 0); }
    for (let h = 0; h < 6; h++) {
      const c0 = 102 + h * 11 + sInt(0, 2), w = sInt(6, 8), hh = sInt(4, 6), wood = sPick(['mangrove_planks', 'stripped_mangrove_log']), log = 'dark_oak_log';
      for (let c = c0; c < c0 + w; c++) for (let r = 25; r < 25 + hh; r++) setB(c, r, (c === c0 || c === c0 + w - 1) ? log : (r === 27 && (c - c0) % 3 === 1) ? 'glass' : wood, 'bg');
      for (let i = 0; i <= Math.ceil(w / 2); i++) for (let c = c0 - 1 + i; c <= c0 + w - i; c++) setB(c, 25 + hh + i, (c + i) % 4 ? 'warped_planks' : 'oxidized_copper', 'bg');
      setB(c0 + Math.floor(w / 2), 24, 'cobblestone');
    }
    for (let c = 100; c <= 170; c += 9) setB(c, 25, 'lantern', 'deco');
    for (let c = 172; c <= 190; c++) { setB(c, tops[c], 'farmland'); setB(c, tops[c] + 1, srnd() < 0.5 ? 'wheat_stage2' : 'wheat_stage0', 'deco'); }
    [97, 171].forEach(c => { setB(c, tops[c] + 1, 'hay_block_side', 'bg'); });
    decorate(tops, 0, ['short_grass', 'poppy', 'dandelion', 'short_grass'], 0.18);
    for (let c = 8; c < 96; c += sInt(8, 14)) tree(c, tops[c], 'oak');
    for (let c = 196; c < CFG.COLS - 6; c += sInt(7, 12)) tree(c, tops[c], 'oak');
    swapB({ oak_leaves: 'warped_wart_block', oak_log: 'dark_oak_log' }); W.tops = tops;
  },
  // the road to the Forge: the Far Lands, then a forest, then a staircase down to a portal into the Underworld
  road() {
    WORLDS.farlands('road'); W.kind = 'road'; W.sky = 'dusk'; W.label = 'Toward the Forge';
    const tops = W.tops;
    for (let c = 150; c < CFG.COLS; c++) { for (let r = tops[c] + 1; r < 104; r++) setB(c, r, 0, 'bg'); }
    for (let c = 156; c < 208; c += sInt(3, 6)) tree(c, tops[c], sPick(['spruce', 'oak', 'spruce']));
    // staircase down into the ground and the portal at the bottom
    const s0 = 214, base = tops[s0];
    for (let c = s0; c < CFG.COLS; c++) { for (let r = base - 7; r <= base + 8; r++) setB(c, r, 0); for (let r = 2; r < base - 7; r++) setB(c, r, 'stone'); tops[c] = base - 8; }
    for (let i = 0; i < 7; i++) { const c = s0 + i; for (let r = base - 7; r <= base - 1 - i; r++) setB(c, r, 'stone_bricks'); tops[c] = base - 1 - i; }
    for (let c = s0 + 7; c < CFG.COLS; c++) for (let r = base - 7; r <= base + 2; r++) setB(c, r, c === s0 + 7 ? 0 : 'stone_bricks', 'bg');
    const pc = s0 + 13, pr = base - 7;
    for (let r = pr; r <= pr + 5; r++) { setB(pc - 3, r, 'crying_obsidian', 'bg'); setB(pc + 3, r, 'crying_obsidian', 'bg'); }
    for (let c = pc - 3; c <= pc + 3; c++) { setB(c, pr + 5, 'crying_obsidian', 'bg'); setB(c, pr - 1, 'crying_obsidian'); }
    for (let c = pc - 2; c <= pc + 2; c++) for (let r = pr; r <= pr + 4; r++) setB(c, r, 'portal', 'deco');
    // a roof of earth over the portal chamber, so the stairs lead underground
    for (let c = s0 + 7; c < CFG.COLS; c++) { setB(c, base, 'stone'); setB(c, base + 1, 'dirt'); setB(c, base + 2, 'grass_block_side'); for (let r = base + 3; r <= base + 8; r++) setB(c, r, 0); }
    for (let c = s0 + 8; c < CFG.COLS; c += 5) setB(c, pr + 2, 'soul_lantern', 'deco');
    W.portal = { c: pc, r: pr };
  },
  // a plain arena for duels
  arena() {
    setWorld('arena', 'day'); W.label = 'Arena';
    const tops = ground(40, 200, { base: 24, amp: 0.2, range: 1, surf: 'grass_block_side', sub: 'dirt' });
    for (let c = 0; c < 40; c++) for (let r = 0; r < 60; r++) setB(c, r, 'bedrock');
    for (let c = 201; c < CFG.COLS; c++) for (let r = 0; r < 60; r++) setB(c, r, 'bedrock');
    decorate(tops, 40, ['short_grass', 'poppy', 'dandelion'], 0.2);
    W.tops = []; for (let c = 0; c < CFG.COLS; c++) W.tops[c] = c >= 40 && c <= 200 ? tops[c - 40] : 59;
  },
};
reg('endportal', { tex: null, deco: true, endportal: true });

// ===== NEW PLACES (from the episode itself) =====
function house(c0, w, h, wood, log, roof, layer) {
  for (let c = c0; c < c0 + w; c++) for (let r = 25; r < 25 + h; r++) setB(c, r, (c === c0 || c === c0 + w - 1) ? log : (r === 27 && (c - c0) % 3 === 1) ? 'glass' : wood, layer || 'bg');
  for (let i = 0; i <= Math.ceil(w / 2); i++) for (let c = c0 - 1 + i; c <= c0 + w - i; c++) setB(c, 25 + h + i, roof, layer || 'bg');
}
function flatten(c0, c1, top, surf, sub) { for (let c = c0; c <= c1; c++) { for (let r = 2; r <= top + 12; r++) setB(c, r, r <= top ? (r === top ? surf : r > top - 3 ? sub : 'stone') : 0); W.tops[c] = top; } }
Object.assign(WORLDS, {
  // the entrance of the Far Lands: ordinary plains, and where the edge begins, the towering striped terrain
  entrance() {
    setWorld('entrance', 'farlands'); W.label = 'The edge of the Far Lands';
    W.tops = ground(0, CFG.COLS - 1, { base: 26, amp: 0.12, range: 1, surf: 'grass_block_side', sub: 'dirt' });
    const edge = 90; W.flEdge = edge;
    for (let c = 0; c < edge; c++) {
      // the Far Lands wall: stripes of stone and dirt with long holes, rising high above the plains
      for (let r = W.tops[c] + 1; r < 104; r++) {
        const band = Math.floor((r + Math.floor(c / 9)) / 3) % 5;
        if (band === 0 || band === 3) continue;
        setB(c, r, band === 2 ? 'dirt' : 'stone', 'bg');
      }
      if (c % 37 < 4) for (let r = W.tops[c] + 10; r < 104; r++) setB(c, r, 0, 'bg');
    }
    // a hard line where the Far Lands start
    for (let r = W.tops[edge] + 1; r < 104; r++) setB(edge, r, r % 2 ? 'stone' : 'grass_block_side', 'bg');
    decorate(W.tops, 0, ['short_grass', 'short_grass', 'poppy', 'dandelion'], 0.16);
    for (let c = edge + 30; c < CFG.COLS - 4; c += sInt(9, 15)) tree(c, W.tops[c], 'oak');
  },
  // spawn: Cinderrest's spawn trap, then the starving city where the trees have no leaves left
  spawn() {
    setWorld('spawn', 'overcast'); W.label = 'Spawn (Cinderrest territory)';
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.15, range: 1, surf: c => srnd() < 0.3 ? 'coarse_dirt' : 'grass_block_side', sub: 'dirt' });
    flatten(8, 70, 24, 'stone_bricks', 'stone');
    // the spawn castle: tall walls, and the lava pit of the trap
    for (let c = 10; c <= 68; c++) for (let r = 25; r <= 40; r++) if (c < 13 || c > 65 || r > 37 || (r > 30 && c % 9 === 0)) setB(c, r, sPick(['stone_bricks', 'cracked_stone_bricks', 'polished_blackstone_bricks']), 'bg');
    for (let c = 30; c <= 38; c++) { for (let r = 20; r <= 24; r++) setB(c, r, 0); setB(c, 19, 'blackstone'); setB(c, 20, 'lava', 'deco'); W.tops[c] = 19; }
    W.pit = [30, 38];
    // the starving city: rooftops and dead trees (logs, no leaves)
    for (let h = 0; h < 9; h++) house(76 + h * 13 + sInt(0, 2), sInt(6, 9), sInt(4, 7), sPick(['oak_planks', 'spruce_planks', 'cobblestone']), sPick(['oak_log', 'spruce_log']), sPick(['dark_oak_planks', 'spruce_planks']));
    for (let c = 74; c < 200; c += sInt(5, 9)) { const t = W.tops[c], h = sInt(3, 6); for (let r = t + 1; r <= t + h; r++) setB(c, r, 'oak_log', 'bg'); if (srnd() < 0.5) setB(c + 1, t + h - 1, 'oak_log', 'bg'); }
    for (let c = 74; c < 200; c++) if (srnd() < 0.08 && !W.deco[idx(c, W.tops[c] + 1)]) setB(c, W.tops[c] + 1, 'dead_bush', 'deco');
    for (let c = 205; c < CFG.COLS - 4; c += sInt(8, 12)) tree(c, W.tops[c], 'oak');
  },
  // High Water: TheCodMaster14's house, where the party regroups
  highwater() {
    setWorld('highwater', 'day'); far('hills'); W.label = 'High Water'; W.bgShade = 'rgba(8,10,16,0.10)';
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.15, range: 1, surf: 'grass_block_side', sub: 'dirt' });
    flatten(96, 146, 24, 'grass_block_side', 'dirt');
    for (let h = 0; h < 4; h++) if (h !== 2) { house(98 + h * 12, 8, 5, 'calcite', 'spruce_log', 'oxidized_cut_copper'); timber6(98 + h * 12, 8, 5); }
    // Codmaster's house: barrels of cod
    house(121, 10, 6, 'calcite', 'stripped_spruce_log', 'oxidized_cut_copper'); timber6(121, 10, 6); light6(158, 24);
    for (let c = 123; c <= 128; c += 2) setB(c, 25, 'barrel_side', 'bg');
    W.codHouse = 126;
    for (let c = 6; c < 92; c += sInt(7, 11)) tree(c, W.tops[c], 'oak');
    for (let c = 172; c < CFG.COLS - 6; c += sInt(7, 11)) tree(c, W.tops[c], 'oak');
    decorate(W.tops, 0, ['short_grass', 'fern', 'poppy'], 0.15);
  },
  // the void bridge: the party bridges out from the city's edge, NULL won't follow over the void
  voidbridge() {
    setWorld('voidbridge', 'gold'); W.label = 'Over the void'; W.voidBelow = true; W.tint = 'rgba(255,90,20,0.06)';
    W.tops = []; for (let c = 0; c < CFG.COLS; c++) W.tops[c] = -1;
    for (let c = 0; c <= 34; c++) { for (let r = 8; r <= 24; r++) setB(c, r, r === 24 ? (c % 2 ? 'gold_block' : 'quartz_bricks') : 'stone'); W.tops[c] = 24; }
    for (let c = 2; c <= 30; c += 7) { const h = sInt(6, 14); for (let r = 25; r < 25 + h; r++) setB(c, r, srnd() < 0.3 ? 0 : sPick(['gold_block', 'quartz_pillar', 'amethyst_block']), 'bg'); }
    for (let c = 35; c <= 205; c++) { setB(c, 24, sPick(['cobblestone', 'cobblestone', 'dirt', 'netherrack'])); W.tops[c] = 24; }
    for (let c = 206; c < CFG.COLS; c++) { for (let r = 10; r <= 24; r++) setB(c, r, r === 24 ? 'grass_block_side' : r > 20 ? 'dirt' : 'stone'); W.tops[c] = 24; }
    for (let c = 212; c < CFG.COLS - 3; c += 9) tree(c, 24, 'oak');
  },
  // the Wavylands: a single ribbon of grass rolling over the void, a village, and NULL's nether portals
  wavy() {
    setWorld('wavy', 'day'); W.label = 'The Wavylands'; W.voidBelow = true;
    W.tops = [];
    for (let c = 0; c < CFG.COLS; c++) {
      const t = Math.round(26 + 5 * Math.sin(c / 9) + 2 * Math.sin(c / 3.7));
      const flat = c >= 118 && c <= 168;
      const top = flat ? 26 : t;
      for (let r = top - 3; r <= top; r++) setB(c, r, r === top ? 'grass_block_side' : 'dirt');
      W.tops[c] = top;
      if (srnd() < 0.3) setB(c, top + 1, 'short_grass', 'deco');
    }
    for (let h = 0; h < 4; h++) house(120 + h * 12, 7, 4, 'oak_planks', 'oak_log', 'spruce_planks');
    W.portals = [];
    for (const c of [127, 151, 166]) { for (let r = 27; r <= 31; r++) { setB(c - 2, r, 'obsidian', 'bg'); setB(c + 2, r, 'obsidian', 'bg'); } for (let cc = c - 2; cc <= c + 2; cc++) setB(cc, 32, 'obsidian', 'bg'); for (let cc = c - 1; cc <= c + 1; cc++) for (let r = 27; r <= 31; r++) setB(cc, r, 'portal', 'deco'); W.portals.push(c); }
  },
  // the dark biome: tall grass and dark oak, almost no light
  dark() {
    setWorld('dark', 'night'); W.label = 'The dark biome'; W.dark = true;
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.2, range: 1, surf: c => srnd() < 0.5 ? 'podzol_side' : 'moss_block', sub: 'dirt' });
    for (let c = 4; c < CFG.COLS - 4; c += sInt(3, 6)) {
      const t = W.tops[c], h = sInt(6, 11);
      for (let r = t + 1; r <= t + h; r++) setB(c, r, 'dark_oak_log', 'bg');
      for (let dc = -3; dc <= 3; dc++) for (let dr = -1; dr <= 2; dr++) if (Math.abs(dc) + Math.abs(dr) < 5) setB(c + dc, t + h + dr, 'dark_oak_leaves', 'bg');
    }
    for (let c = 0; c < CFG.COLS; c++) if (srnd() < 0.6 && !W.grid[idx(c, W.tops[c] + 1)]) { setB(c, W.tops[c] + 1, 'tall_grass_bottom', 'deco'); setB(c, W.tops[c] + 2, 'tall_grass_top', 'deco'); }
  },
  // Theondale: Emma's kingdom of escaped Purgatory prisoners, trees reinforced with obsidian, arrow cannons on the walls
  theondale() {
    setWorld('theondale', 'day'); far('hills'); W.label = 'Theondale'; W.bgShade = 'rgba(8,10,16,0.10)';
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.2, range: 2, surf: c => srnd() < 0.5 ? 'warped_nylium_side' : 'moss_block', sub: 'dirt' });
    flatten(92, 182, 24, 'moss_block', 'dirt');
    for (let c = 92; c <= 182; c++) if (srnd() < 0.4) setB(c, 24, 'warped_nylium_side');
    const K0 = 124, K1 = 150;
    for (let c = K0; c <= K1; c++) for (let r = 25; r <= 44; r++) {
      const edge = c === K0 || c === K1 || (c - K0) % 6 === 0;
      setB(c, r, edge ? 'quartz_pillar' : (r - 25) % 7 > 1 && (r - 25) % 7 < 6 && (c - K0) % 6 === 3 ? 'gray_concrete' : (r - 25) % 7 === 0 ? 'polished_diorite' : 'calcite', 'bg');
    }
    for (let c = K0 + 10; c <= K0 + 16; c++) for (let r = 25; r <= 29; r++) setB(c, r, r === 29 || c === K0 + 10 || c === K0 + 16 ? 'chiseled_quartz_block_top' : 0, 'bg');
    const spire = (c, base, h) => { for (let i = 0; i < h; i++) { const w = Math.max(0, 2 - Math.floor(i / 3)); for (let dc = -w; dc <= w; dc++) setB(c + dc, base + i, i % 4 === 3 ? 'warped_planks' : 'oxidized_copper', 'bg'); } };
    spire(K0, 45, 8); spire(K1, 45, 8); spire(K0 + 13, 45, 14); spire(K0 + 6, 45, 6); spire(K1 - 6, 45, 6);
    const mush = (c, h, w) => { const t = W.tops[c]; for (let r = t + 1; r <= t + h; r++) { setB(c, r, r % 4 ? 'sandstone' : 'mushroom_stem', 'bg'); setB(c + 1, r, 'sandstone', 'bg'); } for (let dc = -w; dc <= w + 1; dc++) for (let dr = 0; dr <= 2; dr++) if (Math.abs(dc - 0.5) + dr * 1.8 <= w + 0.5) setB(c + dc, t + h + 1 + dr, 'red_mushroom_block', 'bg'); };
    mush(118, 20, 3); mush(154, 24, 3); mush(160, 14, 2); mush(112, 12, 2);
    const giant = (c, h) => {
      const t = W.tops[c];
      for (let r = t + 1; r <= t + h; r++) for (let dc = 0; dc < 4; dc++) setB(c + dc, r, dc === 1 && (r + c) % 9 < 6 ? (r % 2 ? 'packed_ice' : 'clay') : dc === 2 && r % 5 === 0 ? 'prismarine_bricks' : sPick(['obsidian', 'black_concrete', 'obsidian']), 'bg');
      for (let k = 0; k < 3; k++) { const cy = t + h - k * 4, rw = 9 - k; for (let dc = -rw; dc <= rw + 3; dc++) for (let dr = 0; dr <= 1; dr++) if (srnd() < 0.92) setB(c + dc, cy + dr, sPick(['warped_wart_block', 'dark_prismarine', 'warped_wart_block', 'warped_planks']), 'bg'); }
      const hy = t + Math.floor(h / 2), hx = c + (srnd() < 0.5 ? -6 : 4);
      for (let dc = 0; dc < 6; dc++) setB(hx + dc, hy, 'mangrove_planks', 'bg');
      for (let dc = 1; dc < 5; dc++) for (let dr = 1; dr <= 2; dr++) setB(hx + dc, hy + dr, dc === 1 || dc === 4 ? 'stripped_mangrove_log' : 'mangrove_planks', 'bg');
      for (let dc = 0; dc < 6; dc++) setB(hx + dc, hy + 3, 'moss_block', 'bg');
      setB(hx + 2, hy - 1, 'vine', 'deco');
    };
    giant(40, 30); giant(66, 26); giant(96, 34); giant(176, 32); giant(204, 28);
    for (const c of [90, 184]) { for (let r = 25; r <= 30; r++) setB(c, r, 'mossy_stone_bricks'); setB(c, 31, 'dispenser_front'); W.tops[c] = 31; }
    W.cannonsAt = [90, 184];
    for (let c = 94; c <= 180; c += 8) if (c < K0 || c > K1) setB(c, 25, 'lantern', 'deco');
    decorate(W.tops, 0, ['short_grass', 'fern', 'poppy', 'short_grass'], 0.2);
  },
  // the end of the road: the maze with shriekers on top, the staircase out, and the jungle tree with the portal to the Underworld
  forge() {
    setWorld('forge', 'dusk'); W.label = 'The maze';
    W.tops = ground(0, CFG.COLS - 1, { base: 22, amp: 0.1, range: 1, surf: 'moss_block', sub: 'dirt' });
    // maze: three floors of deepslate tunnels with walls, gaps and dead ends
    const m0 = 10, m1 = 120, floors = [22, 28, 34];
    for (let c = m0; c <= m1; c++) for (let r = 23; r <= 40; r++) { setB(c, r, 'deepslate_bricks'); setB(c, r, 'deepslate', 'bg'); }
    W.bgShade = 'rgba(6,6,12,0.55)';
    for (const f of floors) for (let c = m0 + 1; c <= m1 - 1; c++) for (let r = f + 1; r <= f + 4; r++) setB(c, r, 0);
    // walls inside corridors (jumpable: 1 high), and holes between floors
    for (const f of floors) for (let c = m0 + 6; c < m1 - 4; c += sInt(7, 12)) setB(c, f + 1, 'deepslate_bricks');
    const holes = [[30, 28], [58, 28], [90, 28], [44, 34], [76, 34], [104, 34]];
    for (const [c, f] of holes) for (let dc = 0; dc < 2; dc++) { setB(c + dc, f, 0); setB(c + dc, f - 1, 0); }
    for (let r = 23; r <= 26; r++) setB(m0, r, 0);
    // dead ends: blocked sections
    for (const [c, f] of [[50, 22], [70, 28], [96, 22], [24, 34]]) for (let r = f + 1; r <= f + 4; r++) setB(c, r, 'deepslate_bricks');
    for (let c = m0; c <= m1; c++) { setB(c, 41, 'sculk'); if (c % 6 === 0) setB(c, 42, 'sculk_shrieker_top', 'deco'); }
    for (let c = m0; c <= m1; c++) W.tops[c] = 22;
    W.maze = [m0, m1]; W.mazeExit = m1 - 2;
    // exit on the top floor at the right, then the staircase up and out
    for (let r = 35; r <= 38; r++) setB(m1, r, 0);
    for (let i = 0; i < 12; i++) { const c = m1 + 1 + i; for (let r = 22; r <= 34 + i; r++) setB(c, r, 'stone_bricks'); W.tops[c] = 34 + i; }
    // the jungle at the top
    for (let c = m1 + 13; c < CFG.COLS; c++) { for (let r = 2; r <= 46; r++) setB(c, r, r === 46 ? 'grass_block_side' : r > 42 ? 'dirt' : 'stone'); W.tops[c] = 46; }
    for (let c = m1 + 16; c < 210; c += sInt(5, 8)) { const h = sInt(6, 10); for (let r = 47; r <= 46 + h; r++) setB(c, r, 'jungle_log', 'bg'); for (let dc = -2; dc <= 2; dc++) for (let dr = 0; dr <= 1; dr++) setB(c + dc, 46 + h + dr, 'jungle_leaves', 'bg'); if (srnd() < 0.5) setB(c + 1, 46 + h - 1, 'vine', 'deco'); }
    // the great tree with the portal in its trunk
    const pc = 222;
    for (let c = pc - 4; c <= pc + 4; c++) for (let r = 47; r <= 70; r++) setB(c, r, 'jungle_log', 'bg');
    for (let dc = -9; dc <= 9; dc++) for (let dr = 0; dr <= 5; dr++) if (Math.abs(dc) + dr * 1.5 < 11) setB(pc + dc, 70 + dr, 'jungle_leaves', 'bg');
    for (let c = pc - 2; c <= pc + 2; c++) for (let r = 47; r <= 51; r++) setB(c, r, 'portal', 'deco');
    for (let r = 47; r <= 52; r++) { setB(pc - 3, r, 'crying_obsidian', 'bg'); setB(pc + 3, r, 'crying_obsidian', 'bg'); }
    W.portal = { c: pc, r: 47 };
  },
});
// Spoke's End civilization: build eggchan's house by the "egg orchard", one block at a time
function eggHouseCells(c0, r0) {
  const out = [];
  for (let c = 0; c < 7; c++) for (let r = 0; r < 5; r++) { const edge = c === 0 || c === 6 || r === 4; out.push([c0 + c, r0 + r, edge ? 'purpur_block' : (r === 2 ? 'blue_stained_glass' : 'end_stone_bricks')]); }
  for (let c = -1; c <= 7; c++) out.push([c0 + c, r0 + 5, 'blue_stained_glass']);
  return out;
}
