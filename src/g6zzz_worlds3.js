// ===== WORLDS OF EPISODE 3: BREAKING INTO MINECRAFT'S MOST ILLEGAL VAULT =====
// From the wiki's ten screenshots of the episode, YouTube's own preview frames and the wiki's pictures of the Wonders: Jamato's blackstone base, the End, the
// Gardens of Babylon with the netherrack room under it, the blown-up Pyramid of Anubis, the wormhole tower, the crying obsidian tunnels, the round hall with the
// chest on TNT, the chest minecarts, the lava defense and the underwater exit. How the vault's floors connect was never shown whole: that part is a guess.
['magenta_concrete', 'cyan_concrete', 'magenta_stained_glass', 'pink_concrete', 'purple_wool', 'light_blue_wool', 'magenta_wool', 'cyan_stained_glass', 'pink_stained_glass', 'verdant_froglight_side', 'chiseled_polished_blackstone',
  'cracked_polished_blackstone_bricks', 'cut_sandstone', 'chiseled_sandstone', 'sandstone_top', 'end_portal_frame_side', 'tube_coral_block', 'brain_coral_block', 'blue_glazed_terracotta', 'purple_terracotta', 'ice', 'cherry_planks', 'exposed_copper',
  'weathered_copper', 'granite', 'polished_granite'].forEach(n => { if (BID[n] == null) reg(n); });
['lever', 'iron_trapdoor', 'white_candle_lit', 'sculk_vein', 'dark_oak_trapdoor'].forEach(n => { if (BID[n] == null) reg(n, { deco: true }); });
const fill3 = (c0, c1, r0, r1, tex, layer) => { for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) setB(c, r, typeof tex === 'function' ? tex(c, r) : tex, layer); };
const mix3 = (...L) => (c, r) => { const v = srnd(); let s = 0; for (let i = 0; i < L.length; i += 2) { s += L[i + 1]; if (v < s) return L[i]; } return L[0]; };
const OBS = mix3('obsidian', 0.7, 'crying_obsidian', 0.3), OBSBG = mix3('obsidian', 0.62, 'crying_obsidian', 0.38);
// carve a room out of solid rock: empty inside, a lining, a back wall, lamps along the ceiling
function room3(c0, c1, r0, r1, o) {
  o = o || {}; const lin = o.wall || OBS; for (let c = c0 - 1; c <= c1 + 1; c++) for (let r = r0 - 1; r <= r1 + 1; r++) { const edge = c < c0 || c > c1 || r < r0 || r > r1; if (edge) { if (W.grid[idx(c, r)] || !W.carved || !W.carved.has(c * 200 + r)) setB(c, r, typeof lin === 'function' ? lin(c, r) : lin); } }
  W.carved = W.carved || new Set(); for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) { W.carved.add(c * 200 + r); setB(c, r, 0); setB(c, r, 0, 'deco'); const b = o.bg || OBSBG; setB(c, r, typeof b === 'function' ? b(c, r) : b, 'bg'); }
  if (o.floor) for (let c = c0; c <= c1; c++) setB(c, r0 - 1, typeof o.floor === 'function' ? o.floor(c, r0 - 1) : o.floor);
  if (o.lamp) for (let c = c0 + 3; c <= c1 - 1; c += o.every || 8) { glow3(c, r1, /soul/.test(o.lamp) ? 0 : 1); setB(c, r1, o.lamp, /lantern$/.test(o.lamp) && o.lamp !== 'sea_lantern' ? 'deco' : 'bg'); }
}
const glow3 = (c, r, k, z) => { (W.glow = W.glow || []).push([c, r, k || 0, z || 1]); };
// solid rock everywhere (it stays black: nobody sees it), rooms are carved with room3 and only their lining shows
function rock3(kind, sky, label, o) { o = o || {}; setWorld(kind, sky); W.label = label; W.carved = null; W.bgShade = o.shade || 'rgba(6,2,14,.4)'; fill3(0, CFG.COLS - 1, 0, CFG.ROWS - 1, o.rock || 'black_concrete'); for (let c = 0; c < CFG.COLS; c++) { setB(c, 0, 'bedrock'); W.tops[c] = o.floor || 20; } W.protect = () => true; }
// stairs without 2-block steps
function stair3(c0, r0, c1, r1, h) { const n = Math.abs(c1 - c0), s = Math.sign(c1 - c0); for (let i = 0; i <= n; i++) { const c = c0 + s * i, r = Math.round(r0 + (r1 - r0) * i / n); for (let k = 0; k < (h || 4); k++) { setB(c, r + k, 0); setB(c, r + k, OBSBG(c, r), 'bg'); } W.tops[c] = r - 1; } }
const water3 = (c0, c1, r0, r1) => { fill3(c0, c1, r0, r1, 0); fill3(c0, c1, r0, r1, 'water', 'deco'); W.fluids = true; };
const lava3 = (c0, c1, r0, r1) => { fill3(c0, c1, r0, r1, 0); fill3(c0, c1, r0, r1, 'lava', 'deco'); W.fluids = true; };
const flat3 = (surf, sub, base, o) => { W.tops = ground(0, CFG.COLS - 1, Object.assign({ base: base || 24, amp: 0.14, range: 1, surf, sub }, o || {})); };
// ---------- the wormhole: stripes twisting up the tower, a galaxy turning on top. Painted once, one pixel per half block ----------
const WORM = [[16, 8, 28], [52, 20, 92], [150, 52, 190], [226, 96, 220], [44, 84, 190], [90, 170, 232], [30, 40, 110], [120, 120, 150]];
let wormCv = null;
function wormhole() {
  if (wormCv) return wormCv; const w = 460, h = 250, q = 4, cv = document.createElement('canvas'); cv.width = w * q; cv.height = h * q; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; let sd = 7; const rr = () => (sd = (sd * 16807) % 2147483647) / 2147483647, cx = w / 2, B = ['obsidian', 'purple_concrete', 'magenta_concrete', 'pink_concrete', 'blue_concrete', 'light_blue_concrete', 'crying_obsidian', 'amethyst_block'];
  const put = (x, y, n, sh) => { const m = R.map['b:' + n]; if (!m) return; g.drawImage(R.atlas, m[0], m[1], m[2], m[3], x * q, y * q, 16, 16); if (sh > 0) { g.fillStyle = 'rgba(6,2,14,' + sh + ')'; g.fillRect(x * q, y * q, 16, 16); } };
  // one block is four painted pixels. The disc: seen from a little below, arms wound around the middle
  for (let y = 0; y < 96; y += 4) for (let x = 0; x < w; x += 4) { const dx = (x + 2 - cx) / 222, dy = (y + 2 - 52) / 40, d = Math.hypot(dx, dy); if (d > 1.02) continue; const a = Math.atan2(dy, dx) + d * 5.2, arm = Math.sin(a * 5), edge = 1 - d, k = rr(); if (edge < 0.22 && k > 0.45 + edge * 3 * (0.6 + 0.4 * arm)) continue; put(x, y, k > 0.965 ? 'sea_lantern' : B[arm > 0.75 ? 3 : arm > 0.3 ? 2 : arm > -0.2 ? (k < 0.5 ? 4 : 1) : k < 0.55 ? 5 : 6], (d < 0.24 ? 0.55 - d * 2 : 0) + rr() * 0.16); }
  // the tower: narrower in the middle, glittering bands that climb as they go around
  for (let y = 64; y < h; y += 4) { const t = (y - 62) / (h - 62), hw = 62 + 16 * Math.pow(Math.abs(t - 0.45) * 2, 2) + (y < 74 ? (74 - y) * 2.6 : 0); for (let x = Math.ceil((cx - hw) / 4) * 4; x <= cx + hw; x += 4) { const u = (x + 2 - cx) / hw, z = Math.asin(clamp(u, -1, 1)) / Math.PI, band = (y * 0.088 + z * 3.4 + 40) % 4; put(x, y, band < 0.9 ? B[0] : band < 1.5 ? B[6] : band < 1.85 ? (rr() < 0.3 ? 'sea_lantern' : B[5]) : band < 2.5 ? B[1] : band < 3.0 ? B[2] : band < 3.25 ? B[3] : B[7], clamp(0.5 - 0.5 * Math.sqrt(Math.max(0, 1 - u * u)) + (y < 78 ? 0.25 : 0), 0, 0.8)); } }
  return wormCv = cv;
}
// c, r: where the middle of its foot stands; k: world pixels per painted pixel; p: how much it moves with the camera (1 = part of the world)
function wormBack(c, r, k, p) {
  const back = W.backdrop; W.backdrop = g => { if (back) back(g); const cv = wormhole(), s = R.s, w = cv.width / 4 * k * s, h = cv.height / 4 * k * s, wx = XC(c), wy = rowY(r); const x = R.W / 2 + (wx - G.cam.x) * p * s - w / 2, y = R.H / 2 - (wy - G.cam.y) * p * s - h; g.imageSmoothingEnabled = false; g.drawImage(cv, Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
}
const skyMoon = () => { };
Object.assign(WORLDS, {
  // the plains around spawn, Jamato's base and the cave nearby. o.gone: abandoned
  jbase3(o) {
    o = o || {}; setWorld('jbase3', o.time || 'day'); W.label = "JamatoP's base"; flat3('grass_block_side', 'dirt'); far('hills'); W.bgShade = 'rgba(6,4,10,.34)';
    for (const c of [8, 22, 66, 90, 168, 183, 204, 222]) tree(c, W.tops[c], 'oak'); decorate(W.tops, 0, ['short_grass', 'short_grass', 'dandelion', 'poppy'], 0.24);
    // the cave: steps down into a small stone room
    for (let c = 34; c <= 54; c++) { const d = c > 53 ? 0 : c > 42 ? 54 - c : 12; if (!d) continue; for (let r = 24 - d + 1; r <= Math.min(30, 24 - d + 5); r++) { if (r <= W.tops[c]) { setB(c, r, 0); setB(c, r, sPick(['stone', 'andesite', 'stone', 'cobblestone']), 'bg'); } setB(c, r, 0, 'deco'); } W.tops[c] = 24 - d; setB(c, 24 - d, 'stone'); }
    setB(39, 15, 'torch', 'deco'); glow3(39, 15, 1); W.cave = 38;
    // the base: polished blackstone bricks, deepslate pillars, shroomlights behind trapdoors, a wall of glass on the right
    const c0 = 112, c1 = 160; for (let c = c0 - 2; c <= c1 + 2; c++) { for (let r = 18; r <= 24; r++) setB(c, r, r === 24 ? 'dark_oak_planks' : 'polished_blackstone_bricks'); W.tops[c] = 24; setB(c, 25, 0, 'deco'); }
    fill3(c0, c1, 25, 34, (c, r) => c > 150 && c % 2 === 0 ? 'light_gray_stained_glass' : (c - c0) % 9 === 0 ? 'deepslate_tiles' : (c - c0) % 9 === 1 || (c - c0) % 9 === 8 ? 'polished_blackstone' : srnd() < 0.12 ? 'cracked_polished_blackstone_bricks' : 'polished_blackstone_bricks', 'bg');
    fill3(c0 - 1, c1 + 1, 35, 36, 'polished_blackstone_bricks'); fill3(c0 - 1, c0 - 1, 29, 34, 'deepslate_tiles'); fill3(c1 + 1, c1 + 1, 25, 34, 'deepslate_tiles');
    for (let c = c0 + 4; c < c1; c += 9) { setB(c, 34, 'shroomlight', 'bg'); setB(c, 33, 'dark_oak_trapdoor', 'deco'); } for (let c = c0 + 4; c < c1; c += 9) glow3(c, 33, 1, 1.2); setB(127, 28, 'lever', 'deco'); setB(129, 28, 'lever', 'deco');
    fill3(142, 143, 25, 26, 'stone_bricks', 'bg'); setB(142, 27, 'barrel_side', 'bg'); setB(143, 27, 'barrel_side', 'bg'); setB(148, 25, 'enchanting_table_side', 'bg');
    if (o.gone) { for (let c = c0; c <= c1; c++) for (let r = 25; r <= 34; r++) if (srnd() < 0.09) setB(c, r, 'cobweb', 'deco'); for (const c of [118, 131, 139, 152]) setB(c, 25, 'cobweb', 'deco'); fill3(142, 143, 27, 27, 0, 'bg'); }
    W.base = [c0, c1]; W.protect = () => true;
  },
  // the End: the main island with its pillars and the exit portal, then the gateway and the outer islands
  end3() {
    setWorld('end3', 'end'); W.label = 'The End'; W.voidBelow = true; W.bgShade = 'rgba(12,4,24,.42)'; W.tops = []; let h = 24;
    for (let c = 0; c < CFG.COLS; c++) { const main = c >= 12 && c <= 150, out = c >= 168 && c <= 236; W.tops[c] = -1; if (!main && !out) continue; if (srnd() < 0.12) h += srnd() < 0.5 ? 1 : -1; h = clamp(h, 23, 25); const a = main ? 12 : 168, b = main ? 150 : 236, k = Math.sin(Math.PI * clamp((c - a) / (b - a), 0.02, 0.98)), lo = Math.round(h - 3 - (main ? 17 : 9) * Math.sqrt(k) - srnd() * 2); for (let r = Math.max(2, lo); r <= h; r++) setB(c, r, 'end_stone'); W.tops[c] = h; }
    for (let c = 84; c <= 100; c++) { for (let r = W.tops[c] + 1; r <= 24; r++) setB(c, r, 'end_stone'); for (let r = 25; r <= 27; r++) setB(c, r, 0); W.tops[c] = 24; }
    // the exit portal: a bedrock bowl with a pillar and torches
    for (let c = 88; c <= 96; c++) setB(c, 24, 'bedrock'); for (let c = 89; c <= 95; c++) setB(c, 25, 'end_portal_frame_side', 'bg'); fill3(92, 92, 25, 28, 'bedrock', 'bg'); setB(91, 27, 'torch', 'deco'); setB(93, 27, 'torch', 'deco'); W.portalC = 92;
    // the pillars stand behind you; the caged one is hollow
    W.pillars = [[24, 22], [44, 30], [64, 26], [122, 34], [142, 24]]; for (const [c, n] of W.pillars) { for (let dc = -2; dc <= 2; dc++) for (let r = W.tops[c + dc] + 1; r <= 24 + n; r++) setB(c + dc, r, 'obsidian', 'bg'); setB(c, 25 + n, 'bedrock', 'bg'); }
    for (const dc of [-1, 1]) for (let r = 25 + 24; r <= 25 + 27; r++) setB(142 + dc, r, 'iron_bars', 'deco');
    // Spoke's room inside and under the pillar at 122: a shaft from the top of the island down
    const f = 12; for (let c = 114; c <= 130; c++) for (let r = f + 1; r <= f + 6; r++) { setB(c, r, 0); setB(c, r, srnd() < 0.8 ? 'obsidian' : 'end_stone', 'bg'); } fill3(113, 131, f - 2, f, 'end_stone'); fill3(113, 113, f + 1, f + 7, 'obsidian'); fill3(131, 131, f + 1, f + 7, 'obsidian'); fill3(114, 130, f + 7, f + 7, 'obsidian');
    for (let r = f + 7; r <= W.tops[122]; r++) for (const c of [122, 123]) { setB(c, r, 0); setB(c, r, 'obsidian', 'bg'); } W.hollow = [122, f]; W.room = [114, 130]; setB(118, f + 6, 'soul_lantern', 'deco'); setB(127, f + 6, 'soul_lantern', 'deco');
    // the gateway, and an end city far out
    for (const [c, r] of [[152, 27], [152, 31], [151, 28], [153, 28], [151, 30], [153, 30]]) setB(c, r, 'bedrock', 'bg'); setB(152, 29, 'endportal', 'deco'); W.gate = 152;
    for (let c = 206; c <= 222; c++) { const d = Math.abs(c - 214); for (let r = W.tops[c] + 1; r <= 52; r++) if (d <= 3 || (r > 32 && r < 37 && d <= 6) || (r > 42 && d <= 5) || r >= 50 && d <= 7) setB(c, r, (r === 33 || r === 43 || r === 50) ? 'purpur_pillar' : d <= 1 && r % 9 === 3 ? 'purple_stained_glass' : srnd() < 0.3 ? 'end_stone_bricks' : 'purpur_block', 'bg'); }
    for (let c = 170; c < 235; c++) if (Math.abs(c - 214) > 8 && srnd() < 0.16 && W.tops[c] > 0) { const n = sInt(2, 6); for (let i = 1; i <= n; i++) setB(c, W.tops[c] + i, i === n ? 'chorus_flower' : 'chorus_plant', 'deco'); } W.protect = () => true;
  },
  // the Gardens of Babylon (one of the five Wonders) on its savanna hill; the netherrack room is deep under it
  wonder3(o) {
    o = o || {}; setWorld('wonder3', o.time || 'day'); W.label = 'The Gardens of Babylon'; flat3('grass_block_side', 'dirt'); far('hills'); W.bgShade = 'rgba(20,16,10,.1)'; decorate(W.tops, 0, ['short_grass', 'short_grass', 'short_grass', 'dead_bush'], 0.3);
    for (const c of [8, 22, 38, 52, 74, 90, 226]) { const t = W.tops[c]; for (let i = 1; i <= 5; i++) setB(c + (i > 3 ? 1 : 0), t + i, 'stripped_jungle_log', 'bg'); fill3(c - 2, c + 4, t + 6, t + 6, 'oak_leaves', 'bg'); fill3(c - 1, c + 3, t + 7, t + 7, 'oak_leaves', 'bg'); }
    const wc = 168; for (let c = wc - 44; c <= wc + 44; c++) { for (let r = W.tops[c] + 1; r <= 24; r++) setB(c, r, 'grass_block_side'); for (let r = 25; r <= W.tops[c]; r++) setB(c, r, 0); setB(c, 24, Math.abs(c - wc) < 42 ? 'smooth_stone' : 'grass_block_side'); W.tops[c] = 24; for (let r = 25; r < 28; r++) setB(c, r, 0, 'deco'); }
    let r = 25; for (const [hw, h] of [[42, 7], [36, 6], [30, 9], [23, 6], [17, 9], [11, 6], [7, 9], [3, 6]]) { for (let c = wc - hw; c <= wc + hw; c++) for (let k = 0; k < h; k++) { const arch = h > 6 && k > 0 && k < h - 2 && (c - wc + 60) % 5 >= 3; setB(c, r + k, k === h - 1 ? 'smooth_stone' : arch ? 'light_gray_concrete' : (c - wc + 60) % 5 === 0 ? 'quartz_pillar' : srnd() < 0.2 ? 'polished_diorite' : 'calcite', 'bg'); } for (let c = wc - hw; c <= wc + hw; c++) if (srnd() < 0.62) { setB(c, r + h, 'oak_leaves', 'bg'); if (srnd() < 0.4) setB(c, r + h + 1, 'oak_leaves', 'bg'); if (srnd() < 0.3) for (let k = 1; k < sInt(2, 4); k++) setB(c, r + h - k, 'vine', 'deco'); } r += h; }
    fill3(wc - 2, wc + 2, 25, 30, 'black_concrete', 'bg'); fill3(wc - 3, wc - 3, 25, 31, 'quartz_pillar', 'bg'); fill3(wc + 3, wc + 3, 25, 31, 'quartz_pillar', 'bg'); fill3(wc - 3, wc + 3, 31, 31, 'chiseled_quartz_block', 'bg'); for (const c of [wc - 24, wc + 24]) { fill3(c - 1, c + 1, 25, 28, 'black_concrete', 'bg'); fill3(c - 2, c + 2, 29, 29, 'chiseled_quartz_block', 'bg'); }
    for (const c of [wc - 14, wc + 14, wc - 34, wc + 34]) for (let k = 25; k <= 38; k++) setB(c, k, 'water', 'deco'); W.wonder = wc; W.doors = [wc - 24, wc, wc + 24]; W.protect = (c, rr) => rr < 20 || c > 110;
  },
  // the room under it: netherrack all around, torches on the floor, a stack of barrels, the brewing stand and the armor stand
  under3() {
    rock3('under3', 'night', 'Under the Gardens of Babylon', { rock: mix3('stone', 0.9, 'coal_ore', 0.05, 'iron_ore', 0.05), floor: 24, shade: 'rgba(20,2,2,.42)' }); room3(70, 160, 25, 38, { wall: 'netherrack', bg: 'netherrack' }); for (const c of [74, 84, 97, 108, 121, 133, 146, 156]) { setB(c, 25, 'torch', 'deco'); glow3(c, 26, 1, 1.1); }
    fill3(138, 139, 25, 38, (c, r) => 'barrel_side', 'bg'); setB(130, 25, 'brewing_stand', 'deco'); setB(143, 25, 'target_side', 'bg'); setB(144, 25, 'observer_front', 'bg'); setB(149, 25, 'crafting_table_front', 'bg'); setB(150, 25, 'smithing_table_front', 'bg');
    for (let r = 25; r <= 27; r++) for (let c = 60; c < 70; c++) { setB(c, r, 0); setB(c, r, 'stone', 'bg'); W.tops[c] = 24; } W.stand = 126; W.protect = () => true;
  },
  // an empty field: plains, a few trees, brown hills behind
  field3() { setWorld('field3', 'day'); W.label = 'Nowhere'; flat3('grass_block_side', 'dirt', 24, { amp: 0.06 }); far('mesa'); decorate(W.tops, 0, ['short_grass', 'short_grass', 'short_grass', 'dandelion', 'cornflower'], 0.42); for (const c of [6, 20, 33, 58, 206, 221, 233]) tree(c, W.tops[c], 'oak'); W.protect = (c, r) => r < 14; },
  // what is left of the Pyramid of Anubis: a crater full of sandstone, four obelisks still standing
  pyramid3() {
    setWorld('pyramid3', 'day'); W.label = 'The Pyramid of Anubis'; flat3('sand', 'sandstone'); far('mesa'); W.bgShade = 'rgba(40,24,6,.08)';
    for (let c = 92; c <= 172; c++) { const d = Math.round(6 * Math.sin(Math.PI * (c - 92) / 80)); for (let r = 24 - d + 1; r <= W.tops[c]; r++) setB(c, r, 0); for (let r = 18; r <= 24 - d; r++) setB(c, r, sPick(['sandstone', 'cut_sandstone', 'sandstone', 'smooth_stone', 'sand'])); for (let r = 24 - d + 1; r <= 23; r++) setB(c, r, sPick(['sandstone', 'cut_sandstone', 'sandstone', 'stone']), 'bg'); W.tops[c] = 24 - d; if (srnd() < 0.3) { const n = sInt(1, 4); for (let k = 1; k <= n; k++) setB(c, W.tops[c] + k, sPick(['cut_sandstone', 'sandstone', 'chiseled_sandstone', 'brown_terracotta']), 'bg'); } if (srnd() < 0.05) setB(c, W.tops[c] + 1, sPick(['observer_front', 'redstone_block', 'piston_side', 'slime_block', 'netherrack']), 'bg'); }
    for (const c of [70, 88, 178, 198]) { const g0 = ['###', '#.#', '.#.', '##.', '#.#', '.##']; for (let r = 25; r <= 66; r++) for (let dc = -2; dc <= 2; dc++) { const q = r - 25, on = q % 7 < 3 && Math.abs(dc) < 2 && g0[Math.floor(q / 7) % 6][dc + 1] === '#'; setB(c + dc, r, q % 7 === 5 ? 'lapis_block' : on ? 'brown_terracotta' : 'cut_sandstone', 'bg'); } for (let dc = -1; dc <= 1; dc++) setB(c + dc, 67, 'chiseled_sandstone', 'bg'); }
    for (let c = 0; c < 26; c++) { setB(c, 24, 0); setB(c, 23, 0); for (let r = 22; r > 19; r--) setB(c, r, 'sand'); W.tops[c] = 22; setB(c, 23, 'water', 'deco'); setB(c, 24, 'water', 'deco'); } W.fluids = true; for (let c = 206; c < 240; c++) { setB(c, W.tops[c], 'red_sand'); setB(c, W.tops[c] - 1, 'orange_terracotta'); } decorate(W.tops, 0, ['dead_bush'], 0.03); W.protect = () => true;
  },
  // the open sea at night, millions of blocks out: a sandbar, then the wormhole. o.foot: at its foot, with the way in
  worm3(o) {
    o = o || {}; setWorld('worm3', 'night'); W.label = 'Millions of blocks out'; W.bgShade = 'rgba(8,4,24,.3)'; W.tops = []; W.fluids = true; const S = SKIES.dusk; skyMoon(); wormBack(170, 20, 17, 1); W.wormC = 170;
    for (let c = 0; c < CFG.COLS; c++) { const isl = c < 34 ? 24 : c > 100 && c < 126 ? 24 : c < 40 ? 24 - (c - 33) : c > 94 && c <= 100 ? 18 + (c - 94) : 17; for (let r = 0; r <= isl; r++) setB(c, r, r < 2 ? 'bedrock' : isl - r < 3 ? 'sand' : 'stone'); W.tops[c] = isl; for (let r = isl + 1; r <= 23; r++) setB(c, r, 'water', 'deco'); if (isl === 24) { setB(c, 24, c % 5 ? 'grass_block_side' : 'sand'); if (srnd() < 0.3) setB(c, 25, 'short_grass', 'deco'); } }
    // the shell of the tower and the first defense behind it: soul sand, then lava, then the guard's tunnel
    for (let c = 126; c <= 236; c++) for (let r = 2; r <= 44; r++) { setB(c, r, c < 129 ? ['black_concrete', 'purple_concrete', 'magenta_concrete', 'blue_concrete', 'light_blue_concrete', 'purple_concrete'][Math.floor((r + c) / 3) % 6] : OBS(c, r)); setB(c, r, 0, 'deco'); W.tops[c] = 24; }
    W.carved = null; room3(130, 224, 25, 31, { lamp: 'soul_lantern', every: 11 }); for (let c = 130; c <= 142; c++) setB(c, 24, 'soul_sand'); fill3(143, 152, 22, 24, 0); lava3(143, 152, 23, 24); fill3(143, 152, 22, 22, 'magma'); for (const c of [145, 148, 151]) { for (const r of [23, 24]) { setB(c, r, 'obsidian'); setB(c, r, 0, 'deco'); } }
    for (let c = 143; c <= 152; c++) W.tops[c] = 24; for (const c of [160, 178, 196, 214]) { fill3(c, c, 25, 31, 'crying_obsidian', 'bg'); setB(c, 29, 'soul_lantern', 'deco'); } W.shell = 126; W.protect = (c, r) => r < 25 || r > 31 || c > 128;
  },
  // the second defense: a flooded tunnel with wardens behind glass, then the guards' corridor behind the wall and rock to dig through
  sonic3() {
    rock3('sonic3', 'night', 'The second defense', { floor: 20 }); W.fluids = true; room3(8, 24, 21, 27, { lamp: 'soul_lantern' }); room3(25, 150, 18, 30, { bg: mix3('dark_prismarine', 0.5, 'prismarine_bricks', 0.3, 'obsidian', 0.2), wall: OBS }); water3(25, 150, 18, 30); for (let c = 25; c <= 150; c++) W.tops[c] = 17;
    fill3(25, 27, 17, 20, 'obsidian'); for (let c = 25; c <= 27; c++) W.tops[c] = 20;
    // cover: pillars from the floor or the ceiling, one every nine blocks
    W.cover = []; for (let c = 36, i = 0; c < 146; c += 10, i++) { const up = i % 2; fill3(c, c + 1, up ? 23 : 18, up ? 30 : 25, (cc, r) => r % 3 ? 'dark_prismarine' : 'sea_lantern'); W.cover.push(c); }
    fill3(148, 150, 18, 20, 'obsidian'); for (let c = 148; c <= 150; c++) W.tops[c] = 20; room3(151, 178, 21, 27, { lamp: 'soul_lantern' }); W.wardens = [[41, 18], [61, 18], [81, 18], [101, 18], [121, 18], [141, 18]];
    room3(196, 230, 21, 27, { lamp: 'soul_lantern', floor: 'polished_blackstone_bricks' }); for (let c = 151; c <= 230; c++) W.tops[c] = 20; fill3(179, 195, 21, 24, 0); fill3(179, 195, 21, 24, OBSBG, 'bg'); W.digs = [180, 184, 188, 192]; for (const c of [204, 212, 220]) { setB(c, 23, 'oak_trapdoor', 'deco'); }
    // the guards' room, seen through tinted glass above the tunnel's end
    room3(152, 176, 31, 36, { floor: 'tinted_glass', bg: mix3('polished_blackstone_bricks', 0.7, 'crying_obsidian', 0.3), lamp: 'shroomlight', every: 6 }); W.lounge = [152, 176, 30];
  },
  // the corridors: an upper floor with doors, buttons and signs, a lower one with the elder guardians' tank, and the resupply room
  halls3(o) {
    o = o || {}; rock3('halls3', 'night', 'Inside the vault', { floor: 44 }); const bg = mix3('obsidian', 0.4, 'crying_obsidian', 0.34, 'polished_blackstone_bricks', 0.2, 'purple_terracotta', 0.06);
    room3(8, 204, 45, 50, { bg, lamp: 'soul_lantern', every: 9, floor: 'polished_blackstone_bricks' }); for (let c = 8; c <= 204; c++) W.tops[c] = 44;
    for (const c of [30, 62, 94, 126, 158, 190]) { fill3(c, c + 1, 45, 50, 'chiseled_polished_blackstone', 'bg'); setB(c, 47, 'soul_lantern', 'deco'); glow3(c, 47, 0); } W.alcoves = [30, 62, 94, 126, 158, 190];
    for (const c of [44, 46, 48, 50, 52]) { setB(c, 47, 'oak_planks', 'bg'); setB(c, 46, 'lever', 'deco'); } W.buttons = [44, 52];
    // the shaft at 170: down to the lower floor (low enough that one obsidian wall seals it)
    room3(8, 204, 21, 25, { bg, lamp: 'soul_lantern', every: 10, floor: OBS }); fill3(170, 172, 26, 44, 0); fill3(170, 172, 26, 44, 'obsidian', 'bg'); W.shaft = [170, 172]; W.low = 20;
    // the tank: elder guardians in the water, a walkway through
    room3(96, 134, 21, 28, {}); for (const c of [102, 114, 126]) glow3(c, 27, 0, 1.4); water3(96, 134, 21, 28); fill3(96, 134, 21, 21, 'prismarine_bricks'); fill3(96, 134, 21, 28, mix3('prismarine', 0.5, 'dark_prismarine', 0.3, 'sea_lantern', 0.05, 'prismarine_bricks', 0.15), 'bg'); fill3(95, 95, 21, 21, 'dark_prismarine'); fill3(135, 135, 21, 21, 'dark_prismarine'); W.tank = [96, 134];
    // resupply: chests and barrels
    fill3(12, 40, 21, 25, mix3('barrel_side', 0.35, 'polished_blackstone_bricks', 0.5, 'crying_obsidian', 0.15), 'bg'); W.supply = [12, 40];
  },
  // the lowest floor: a corridor, a soul sand floor that hides the way down, a cow, and the water column up
  deep3() {
    rock3('deep3', 'night', 'The lowest floor', { floor: 20 }); const bg = mix3('obsidian', 0.44, 'crying_obsidian', 0.4, 'nether_bricks', 0.16); room3(10, 60, 45, 50, { bg, lamp: 'soul_lantern' }); for (let c = 40; c <= 48; c++) setB(c, 44, 'soul_sand'); W.soul = 44;
    room3(16, 210, 21, 28, { bg, lamp: 'soul_lantern', every: 9 }); fill3(43, 45, 29, 43, 0); fill3(43, 45, 29, 43, 'crying_obsidian', 'bg'); fill3(120, 134, 21, 27, mix3('spruce_planks', 0.6, 'hay_block_side', 0.4), 'bg'); W.cow = 126; for (let c = 10; c < CFG.COLS; c++) W.tops[c] = 20;
    fill3(150, 152, 29, 62, 0); water3(150, 152, 21, 62); fill3(150, 152, 21, 62, 'dark_prismarine', 'bg'); W.column = 151; room3(142, 196, 63, 68, { bg, lamp: 'soul_lantern', every: 9 }); fill3(150, 152, 60, 62, 0); fill3(150, 152, 60, 62, 'water', 'deco'); W.upper = 62;
  },
  // the hall: a round stone floor, red brick walls with crying obsidian doors, one trapped chest on one block of TNT. Under it, the pit
  hall3() {
    rock3('hall3', 'night', 'The Vault', { floor: 74, shade: 'rgba(8,2,8,.36)' }); W.fluids = true; const brick = mix3('red_nether_bricks', 0.62, 'nether_bricks', 0.3, 'cracked_nether_bricks', 0.08);
    room3(20, 57, 75, 80, { lamp: 'soul_lantern' }); fill3(38, 40, 60, 74, 0); water3(38, 40, 60, 74); fill3(38, 40, 60, 74, 'crying_obsidian', 'bg'); fill3(37, 41, 58, 59, 'soul_sand'); room3(12, 36, 60, 65, { lamp: 'soul_lantern' }); fill3(37, 37, 60, 62, 0); W.bub = 39;
    room3(62, 118, 75, 92, { bg: brick, wall: 'nether_bricks', floor: c => Math.abs(c - 90) < 7 ? 'smooth_stone' : c % 3 === 0 ? 'chiseled_stone_bricks' : 'stone_bricks' }); fill3(58, 61, 75, 77, 0); fill3(58, 61, 75, 77, 'obsidian', 'bg');
    for (const c of [68, 80, 100, 112]) fill3(c, c, 75, 92, 'stripped_dark_oak_log', 'bg'); for (const c of [73, 90, 107]) { fill3(c - 3, c + 3, 75, 82, 'polished_blackstone', 'bg'); fill3(c - 2, c + 2, 75, 81, 'crying_obsidian', 'bg'); fill3(c - 1, c + 1, 83, 83, 'chiseled_deepslate', 'bg'); } for (const c of [65, 77, 84, 96, 103, 115]) { setB(c, 75, 'white_candle_lit', 'deco'); glow3(c, 76, 1, 0.9); }
    setB(90, 75, 'verdant_froglight_side'); W.chest = 90; for (let c = 58; c <= 118; c++) W.tops[c] = 74;
    // the pit: forty blocks down, wardens in the walls, Spoke's window near the bottom
    fill3(66, 114, 22, 73, 0); fill3(66, 114, 22, 73, mix3('obsidian', 0.6, 'crying_obsidian', 0.28, 'blackstone', 0.12), 'bg'); fill3(65, 65, 21, 74, OBS); fill3(115, 115, 21, 74, OBS); fill3(65, 115, 21, 21, 'obsidian'); fill3(62, 118, 74, 74, 'stone_bricks');
    for (const [c0, c1, r] of [[66, 70, 30], [110, 114, 30], [80, 86, 27], [94, 100, 27]]) fill3(c0, c1, r, r, 'crying_obsidian'); for (const [c, r] of [[72, 26], [90, 24], [108, 26], [78, 38], [102, 38], [90, 50], [72, 60], [108, 60]]) { setB(c, r, 'sea_lantern', 'bg'); glow3(c, r, 0, 1.5); } W.pit = [66, 114, 21]; W.ledges = [[67, 31], [113, 31]];
    room3(116, 128, 25, 30, { bg: 'polished_blackstone_bricks', wall: 'crying_obsidian', lamp: 'shroomlight', every: 5 }); fill3(115, 115, 25, 29, 'tinted_glass'); W.booth = 119;
  },
  // the room full of chest minecarts, Spoke's window next to it, and the lava defense outside
  carts3() {
    rock3('carts3', 'night', "Spoke's prison", { floor: 20, shade: 'rgba(10,4,2,.42)' }); W.fluids = true; room3(40, 66, 21, 28, { bg: mix3('obsidian', 0.7, 'crying_obsidian', 0.3) }); W.cart = [40, 66, 21, 28];
    // Spoke walks along above, behind purple glass
    room3(36, 216, 34, 38, { bg: mix3('polished_blackstone_bricks', 0.8, 'crying_obsidian', 0.2), floor: 'purple_stained_glass', lamp: 'shroomlight', every: 12 }); fill3(40, 66, 29, 33, 'tinted_glass'); W.walk = 33;
    // the lava defense: chambers with lava on the floor, purple panes, ledges
    const bg = (c, r) => (c % 6 === 0 || r % 5 === 0) ? 'purple_stained_glass' : srnd() < 0.6 ? 'orange_terracotta' : 'red_terracotta'; room3(72, 206, 13, 28, { bg, wall: OBS }); lava3(72, 206, 13, 17); fill3(72, 206, 12, 12, 'obsidian'); for (let c = 72; c <= 206; c++) W.tops[c] = 12;
    fill3(67, 71, 21, 23, 0); fill3(67, 71, 21, 23, 'obsidian', 'bg'); const L = [[72, 79, 18], [82, 86, 18], [89, 92, 18], [95, 98, 18], [101, 104, 18], [107, 113, 18], [116, 119, 18], [122, 125, 18], [128, 138, 18], [141, 144, 18], [147, 150, 18], [153, 156, 18], [159, 163, 18]]; for (const [a, b, r] of L) { fill3(a, b, 16, r, 'crying_obsidian'); for (let c = a; c <= b; c++) for (let k = 16; k <= r; k++) setB(c, k, 0, 'deco'); for (let c = a; c <= b; c++) W.tops[c] = r; } W.ledges = L;
    fill3(164, 206, 13, 18, OBS); for (let c = 164; c <= 206; c++) { W.tops[c] = 18; for (let r = 13; r <= 18; r++) setB(c, r, 0, 'deco'); } for (const c of [110, 134]) fill3(c, c, 19, 28, 'purple_stained_glass');
    // the way out: a hole behind the last wall, back into the vault
    room3(207, 232, 19, 25, { lamp: 'soul_lantern' }); for (let c = 207; c <= 232; c++) W.tops[c] = 18; W.hole = 226; for (const c of [87, 114, 139, 157]) for (let r = 18; r <= 28; r++) if (!W.grid[idx(c, r)]) setB(c, r, 'lava', 'deco');
  },
  // the way out: Spoke's room, the corridors, the trapdoor over the witches, the fake exits, the bubble column, the crawl tunnel and the sea
  exit3(o) {
    o = o || {}; rock3('exit3', 'night', 'The way out', { floor: 20 }); W.fluids = true; const bg = mix3('polished_blackstone_bricks', 0.45, 'crying_obsidian', 0.3, 'obsidian', 0.25);
    room3(8, 84, 21, 27, { bg, lamp: 'soul_lantern', every: 9, floor: 'polished_blackstone_bricks' }); fill3(12, 26, 21, 26, mix3('barrel_side', 0.5, 'polished_blackstone_bricks', 0.5), 'bg'); W.chests = [14, 18, 23];
    // the trap: a trapdoor in the floor, then a pit with lava and witches on ledges behind bars
    fill3(76, 79, 20, 20, 'dark_oak_planks'); W.trap = [76, 79]; room3(68, 100, 6, 16, { bg: mix3('nether_bricks', 0.6, 'red_nether_bricks', 0.4), wall: 'nether_bricks' }); fill3(76, 79, 17, 19, 0); fill3(76, 79, 17, 20, 'nether_bricks', 'bg'); lava3(68, 100, 6, 7); fill3(68, 100, 5, 5, 'obsidian'); for (const [a, b, r] of [[68, 72, 8], [75, 81, 8], [84, 89, 8], [92, 100, 8]]) { fill3(a, b, 6, r, 'nether_bricks'); for (let c = a; c <= b; c++) for (let k = 6; k <= r; k++) setB(c, k, 0, 'deco'); } W.pitFloor = 8; W.witches = [[69, 9], [87, 9], [98, 9]]; for (const c of [74, 86, 98]) { setB(c, 15, 'soul_lantern', 'deco'); glow3(c, 15, 0); }
    fill3(101, 108, 9, 12, 0); fill3(101, 108, 9, 12, OBSBG, 'bg'); fill3(101, 108, 8, 8, OBS); for (let c = 68; c <= 108; c++) W.tops[c] = 8; W.trapOut = 106;
    // the corridor with the doors that go nowhere
    room3(110, 186, 21, 27, { bg, lamp: 'soul_lantern', every: 9, floor: 'polished_blackstone_bricks' }); W.fakes = [122, 138, 154]; for (const c of W.fakes) { door(c, 21, 'iron'); fill3(c - 1, c + 1, 21, 24, 'black_concrete', 'bg'); setB(c, 25, 'soul_lantern', 'deco'); } for (let c = 110; c <= 186; c++) W.tops[c] = 20;
    // the column, the trapdoor, the crawl tunnel, the door
    fill3(180, 182, 28, 46, 0); water3(180, 182, 21, 46); fill3(180, 182, 21, 46, 'crying_obsidian', 'bg'); fill3(179, 183, 19, 20, 'soul_sand'); W.col = 181; fill3(174, 178, 47, 50, 0); room3(174, 188, 47, 50, { bg }); fill3(180, 182, 45, 46, 0); fill3(180, 182, 45, 46, 'water', 'deco'); fill3(189, 199, 47, 49, 0); fill3(189, 199, 47, 49, 'obsidian', 'bg'); door(199, 47, 'iron'); fill3(199, 199, 47, 48, 'obsidian', 'bg'); for (let c = 174; c <= 199; c++) if (c < 180 || c > 182) W.tops[c] = 46;
    // the sea floor outside: the frame of crying obsidian, stained glass of the tower's foot, coral
    fill3(200, 239, 47, 72, 0); water3(200, 239, 47, 72); for (let c = 200; c <= 239; c++) { for (let r = 40; r <= 46; r++) setB(c, r, r > 44 ? 'sand' : 'sandstone'); W.tops[c] = 46; if (srnd() < 0.25) setB(c, 47, 'short_grass', 'deco'); } fill3(200, 214, 47, 72, mix3('cyan_stained_glass', 0.2, 'light_blue_stained_glass', 0.24, 'prismarine', 0.2, 'purple_stained_glass', 0.14, 'magenta_stained_glass', 0.08, 'blue_concrete', 0.14), 'bg'); fill3(215, 239, 47, 72, 'blue_concrete', 'bg');
    fill3(200, 208, 47, 55, (c, r) => c > 206 || r > 53 ? 'crying_obsidian' : c > 200 && r < 53 ? 'blue_concrete' : 'crying_obsidian', 'bg'); fill3(211, 212, 49, 52, 'obsidian', 'bg'); for (const [c, r] of [[204, 51], [216, 52], [226, 54], [236, 50]]) { glow3(c, r, 0, 1.3); }
    for (const [c, r] of [[216, 47], [217, 47], [217, 48], [224, 47], [231, 47], [232, 47], [232, 48]]) setB(c, r, sPick(['tube_coral_block', 'brain_coral_block', 'blue_glazed_terracotta']), 'bg'); W.sea = 200;
  },
});
Object.assign(CAST, {
  Spoke3: { name: 'SpokeIsHere', skin: 'SpokeIsHere_ep3', color: '#9ee8ff', tier: 'lt4', kit: 'sword' }, Jamato: { name: 'JamatoP', skin: 'JamatoP_ep3', color: '#c79bff', kit: 'sword' }, Parrot: { name: 'ParrotX2', skin: 'ParrotX2_ep3', color: '#7dff6a', kit: 'sword' },
  Tyrad: { name: 'Tyrad', skin: 'Tyrad_ep3', color: '#ffb86b', tier: 'ht3', kit: 'sword' }, Reeon: { name: 'RealReeon', skin: 'RealReeon_ep3', color: '#ff8f8f', tier: 'lt3', kit: 'sword' }, Sharkilz: { name: 'Sharkilz_', skin: 'Sharkilz__ep3', color: '#6affd6', tier: 'lt3', kit: 'sword' },
  Squid: { name: 'Only_A_Squid', skin: 'Only_A_Squid_ep3', color: '#ffa63d', tier: 'ht3', kit: 'sword' }, Vex: { name: 'Vex', skin: 'creeper', color: '#cfe3f5', kit: 'none' }, Witch: { name: 'Witch', skin: 'creeper', color: '#c78bff', kit: 'none' }, Elder: { name: 'Elder Guardian', skin: 'creeper', color: '#e6e2c8', kit: 'none' },
});
