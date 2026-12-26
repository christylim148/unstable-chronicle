// ===== WORLDS OF EPISODE 49: HOW I SURVIVED A HARDCORE MINECRAFT TOURNAMENT =====
// Merchant City's colosseum after the video's preview frames: birch planks walls with ribs, a dark red strip at the foot and along the rim, brown brick seats with birch stairs between them,
// a colonnade against the sky, and AJ's box: a quartz gable, a niche, red nether brick braziers. Below it a birch podium with a quartz top. The floor is coarse dirt and packed mud (round 1, final),
// grass terraces with tall grass (round 2), ice (round 3). The festival: oxidized copper lamps on diorite, white and cyan bunting, dark oak posts with red and white bunting, paths, azaleas, a red tent.
['birch_planks', 'bricks', 'quartz_block_side', 'quartz_block_bottom', 'nether_wart_block', 'red_nether_bricks', 'packed_mud', 'coarse_dirt', 'flowering_azalea_leaves', 'azalea_leaves', 'oxidized_copper', 'diorite', 'white_wool', 'cyan_wool', 'red_wool', 'lime_wool', 'stripped_dark_oak_log', 'packed_ice', 'blue_ice', 'ice', 'stone', 'mud_bricks', 'crafting_table_front', 'note_block', 'redstone_lamp', 'soul_sand', 'sandstone_top', 'red_concrete', 'polished_granite', 'chiseled_quartz_block', 'dirt', 'rooted_dirt', 'glass', 'stone_bricks', 'birch_log', 'stripped_birch_log', 'dark_oak_planks', 'spruce_planks', 'hay_block_side', 'barrel_side'].forEach(n => { if (BID[n] == null) reg(n); });
['fire_0', 'soul_lantern', 'lantern', 'torch', 'ladder', 'cobweb', 'short_grass', 'tall_grass_bottom', 'tall_grass_top'].forEach(n => { if (BID[n] == null) reg(n, { deco: true }); });
const RED49 = 'nether_wart_block', CREAM49 = (c, r) => 'birch_planks';
// people in the stands. They hop and turn now and then
const PEOPLE49 = ['Steve_ep54', 'loppezz_ep30', 'Horace_Altman_ep30', 'eggchan', 'Hexatope_ep30', 'TheSorta_ep30', 'ManePear', 'Pangi_ep30', 'Rejoicin', 'Spongs', 'LettuceK', 'Jaden_MAN'];
function crowd49(L) { const Q = L.map(([c, r], i) => ({ c, r, k: PEOPLE49.filter(k => R.skins[k])[(i * 7 + 3) % Math.max(1, PEOPLE49.filter(k => R.skins[k]).length)], t: (i * 37) % 200, f: i % 2 })); W.cheer49 = 0; W.back3 = () => { const g = R.g, s = R.s; if (W.cheer49 > 0) W.cheer49--; for (const q of Q) { const x = SX(XC(q.c)); if (x < -40 || x > R.W + 40) continue; const sk = R.skins[q.k]; if (!sk) continue; const w = SPR.W * CFG.spriteH / SPR.H * s * 0.86, h = CFG.spriteH * s * 0.86, z = (G.tick + q.t) % (W.cheer49 > 0 ? 34 : 230), up = z < 17 ? Math.sin(z / 17 * Math.PI) * 13 * s : 0, y = SY(rowY(q.r) - T32 / 2) - h - up; g.globalAlpha = 0.9; if (q.f) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(sk.img, -w / 2, y, w, h); g.restore(); } else g.drawImage(sk.img, x - w / 2, y, w, h); g.globalAlpha = 1; } }; }
// the building itself. a..b: the arena's floor
function colo49(a, b, m) {
  const seat = (c, r) => (c - a) % 24 < 3 ? 'birch_planks' : (r - 33) % 3 === 0 ? 'mud_bricks' : 'bricks';
  for (let c = 0; c < CFG.COLS; c++) { const ins = c >= a && c <= b;
    for (let r = 25; r <= 58; r++) { let n = 0; if (r === 25) n = RED49; else if (r <= 31) n = 'birch_planks'; else if (r <= 43) n = seat(c, r); else if (r <= 45) n = 'birch_planks'; else if (r <= 53) n = (c - a) % 7 < 2 ? 'birch_planks' : 0; else if (r <= 55) n = 'birch_planks'; else if (r === 56) n = RED49; if (n) setB(c, r, n, 'bg'); }
    if (ins && (c - a) % 8 === 0) for (let r = 26; r <= 31; r++) setB(c, r, 'stripped_birch_log', 'bg');
    if (!ins) { const d = c < a ? a - c : c - b, top = d <= 9 ? 32 : Math.min(43, 32 + 2 * Math.floor((d - 6) / 4)); for (let r = 0; r <= top; r++) setB(c, r, r === 0 ? 'bedrock' : r < 24 ? 'dirt' : r === 25 ? RED49 : d <= 9 ? 'birch_planks' : r === top ? 'bricks' : 'birch_planks'); W.tops[c] = top; } }
  // AJ's box
  for (let c = m - 13; c <= m + 13; c++) { for (let r = 33; r <= 38; r++) setB(c, r, r === 38 ? 'quartz_block_side' : (r === 34 || r === 36) ? 'stripped_birch_log' : 'birch_planks', 'bg'); for (let r = 39; r <= 57; r++) { const x = Math.abs(c - m); setB(c, r, x === 5 ? 'quartz_block_side' : x < 3 && r < 49 - (x === 2 ? 1 : 0) ? 'mud_bricks' : x > 7 && x < 11 && r > 46 && r < 52 ? 'stripped_birch_log' : 'birch_planks', 'bg'); } }
  for (let x = 0; x <= 5; x++) for (let r = 58; r <= 63 - x; r++) for (const s of [-1, 1]) setB(m + s * x, r, r >= 62 - x ? 'quartz_block_side' : 'birch_planks', 'bg');
  for (const s of [-1, 1]) { for (const x of [7, 8, 9]) { setB(m + s * x, 41, 'red_nether_bricks', 'bg'); setB(m + s * x, 42, 'fire_0', 'deco'); } setB(m + s * 8, 40, 'red_nether_bricks', 'bg'); setB(m + s * 8, 39, 'red_nether_bricks', 'bg'); glow3(m + s * 8, 43, 1, 1); }
  for (let c = m - 10; c <= m + 10; c++) for (let r = 25; r <= 30; r++) setB(c, r, r === 30 ? 'quartz_block_side' : r === 26 || r === 27 ? 'stripped_birch_log' : 'birch_planks', 'bg'); W.m49 = m;
}
const seats49 = (a, b, m, n) => { const L = []; for (let i = 0; i < n; i++) { const c = a + 2 + (i * 37.7) % (b - a - 4); if (Math.abs(c - m) < 15) continue; L.push([c, 33 + 3 * (i % 4)]); } return L; };
Object.assign(WORLDS, {
  // st 0: dirt (round 1, final), 1: grass terraces with a pond, 2: ice
  arena49(o) {
    o = o || {}; const st = o.st || 0, a = 72, b = 168; setWorld('arena49', o.time || 'day'); W.label = 'The colosseum of Merchant City'; far('hills'); W.bgShade = 'rgba(40,24,6,.10)'; W.fluids = true; const T = W.tops = Array(CFG.COLS).fill(24);
    for (let c = a; c <= b; c++) { let t = 24; if (st === 1) { const x = c - a; t = x < 6 ? 25 : x < 14 ? 27 : x < 22 ? 25 : x < 34 ? 24 : x < 41 ? 25 : x < 54 ? 24 : x < 62 ? 25 : x < 70 ? 27 : x < 78 ? 28 : x < 85 ? 26 : 25; } T[c] = t; for (let r = 0; r <= t; r++) { const top = r === t; setB(c, r, r === 0 ? 'bedrock' : st === 1 ? (top ? 'grass_block_side' : r > t - 4 ? 'dirt' : 'stone') : st === 2 ? (r >= t - 2 ? (noi(c, r, 9) < 5 ? 'packed_ice' : 'blue_ice') : 'stone') : top ? (srnd() < 0.72 ? 'coarse_dirt' : 'packed_mud') : r > t - 5 ? (srnd() < 0.6 ? 'coarse_dirt' : 'dirt') : 'stone'); } }
    colo49(a, b, 120); W.ar49 = [a, b];
    if (st === 1) { for (let c = 109; c <= 122; c++) { for (let r = 21; r <= 24; r++) { setB(c, r, 0); setB(c, r, 'water', 'deco'); } setB(c, 20, 'sandstone_top'); T[c] = 20; } for (let c = a; c <= b; c++) if (T[c] > 20 && srnd() < 0.3) { if (srnd() < 0.42) { setB(c, T[c] + 1, 'tall_grass_bottom', 'deco'); setB(c, T[c] + 2, 'tall_grass_top', 'deco'); } else setB(c, T[c] + 1, 'short_grass', 'deco'); } W.pond49 = [109, 122]; }
    if (st === 2) for (const [c, w, h] of [[84, 3, 6], [104, 4, 9], [138, 4, 8], [158, 3, 6]]) for (let r = 25; r < 25 + h; r++) for (let x = -Math.round(w * (1 - (r - 25) / h)); x <= Math.round(w * (1 - (r - 25) / h)); x++) setB(c + x, r, (c + x + r) % 3 ? 'packed_ice' : 'blue_ice', 'bg');
    if (o.crowd !== 0) crowd49(seats49(a, b, 120, o.crowd || 34)); W.protect = () => true;
  },
  // the gearing room (left) and the preparation room with the stasis machine (right), under the stands
  room49() {
    setWorld('room49', 'day'); W.label = 'Under the stands'; W.bgShade = 'rgba(20,12,4,.24)'; W.fluids = true; W.tops = Array(CFG.COLS).fill(24); W.carved = new Set([1]);
    for (let c = 0; c < CFG.COLS; c++) for (let r = 0; r <= 74; r++) { const inr = c >= 14 && c <= 224 && r >= 25 && r <= (c > 116 && c < 128 ? 29 : 36); if (!inr) setB(c, r, r === 0 ? 'bedrock' : r === 24 ? (c % 9 === 0 ? 'polished_granite' : 'mud_bricks') : 'birch_planks'); else setB(c, r, r === 25 ? RED49 : r === 36 ? 'stripped_birch_log' : (c - 14) % 12 < 2 ? 'stripped_birch_log' : r === 30 ? 'bricks' : 'birch_planks', 'bg'); }
    for (let c = 58; c <= 74; c++) { setB(c, 25, c === 58 || c === 74 ? 'quartz_block_side' : 'birch_planks'); W.tops[c] = 25; } for (const c of [20, 44, 86, 108, 134, 160, 184, 210]) { setB(c, 33, 'lantern', 'deco'); glow3(c, 32, 1, 1.3); }
    for (const c of [26, 30, 34]) { setB(c, 25, 'barrel_side', 'bg'); setB(c, 26, 'barrel_side', 'bg'); }
    // the automatic stasis machine: a water column on soul sand, a note block, lamps for the three totems
    for (let c = 170; c <= 176; c++) for (let r = 25; r <= 34; r++) { const e = c === 170 || c === 176; if (e) setB(c, r, 'glass', 'bg'); else setB(c, r, 'water', 'deco'); } for (let c = 170; c <= 176; c++) setB(c, 24, 'soul_sand'); for (let r = 26; r <= 30; r += 2) setB(180, r, 'redstone_lamp', 'bg'); setB(180, 25, 'note_block', 'bg'); W.stasis49 = 173; W.lamps49 = [[180, 26], [180, 28], [180, 30]]; W.protect = () => true;
  },
  // the festival grounds outside
  fest49(o) {
    o = o || {}; setWorld('fest49', 'day'); W.label = 'The festival grounds'; far('hills'); const T = W.tops = Array(CFG.COLS).fill(24); for (let c = 0; c < CFG.COLS; c++) for (let r = 0; r <= 24; r++) { const pa = (c + 7) % 46 > 13; setB(c, r, r === 0 ? 'bedrock' : r === 24 ? (pa ? sPick(['packed_mud', 'packed_mud', 'coarse_dirt', 'polished_granite']) : 'grass_block_side') : r > 19 ? 'dirt' : 'stone'); }
    for (let c = 0; c < CFG.COLS; c++) for (let r = 25; r <= 33 + (c % 6 < 3 ? 1 : 0); r++) if (c > 176) setB(c, r, 'birch_planks', 'bg');                            // the colosseum's outer wall
    for (let c = 176; c < CFG.COLS; c++) { for (let r = 25; r <= 52; r++) setB(c, r, r === 25 || r === 52 ? RED49 : (c - 176) % 7 < 2 ? 'stripped_birch_log' : r % 9 === 7 ? 'bricks' : r % 9 > 1 && r % 9 < 6 ? 'mud_bricks' : 'birch_planks', 'bg'); }
    const bunt = (x0, x1, h, A) => { for (let c = x0 + 1; c < x1; c++) { const k = (c - x0) / (x1 - x0), y = Math.round(h - 4 * Math.sin(Math.PI * k) * 0.8); setB(c, 24 + y, A[c % 2], 'bg'); if (c % 2) setB(c, 23 + y, A[c % 2], 'bg'); } };
    const LP = [22, 40, 58], DP = [92, 108]; for (const c of LP) { for (let r = 25; r <= 33; r++) setB(c, r, 'diorite', 'bg'); for (const [x, r] of [[0, 34], [1, 34], [-1, 34], [0, 35]]) setB(c + x, r, 'oxidized_copper', 'bg'); setB(c + 1, 33, 'soul_lantern', 'deco'); glow3(c + 1, 33, 0, 0.9); } bunt(22, 40, 10, ['white_wool', 'cyan_wool']); bunt(40, 58, 10, ['white_wool', 'cyan_wool']); for (const c of DP) { for (let r = 25; r <= 33; r++) setB(c, r, 'stripped_dark_oak_log', 'bg'); setB(c + 1, 32, 'lantern', 'deco'); glow3(c + 1, 32, 1, 0.9); } bunt(92, 108, 9, ['white_wool', 'red_wool']);
    for (const c of [10, 72, 84, 128, 166]) { for (let r = 25; r < 29; r++) setB(c, r, 'birch_log', 'bg'); for (let x = -3; x <= 3; x++) for (let r = 29; r < 34; r++) if (Math.abs(x) + Math.abs(r - 31) < 5) setB(c + x, r, (c + x * 3 + r) % 4 === 0 ? 'flowering_azalea_leaves' : 'azalea_leaves', 'bg'); }
    for (let c = 146; c <= 162; c++) { const x = Math.abs(c - 154); for (let r = 25; r <= 36 - Math.floor(x * 0.7); r++) setB(c, r, c % 4 < 2 ? 'red_wool' : 'white_wool', 'bg'); }   // Merchant City's circus tent
    // the parkour
    W.pk49 = []; if (!o.game) { const P = [[118, 25, 3], [123, 26, 2], [127, 27, 2], [131, 28, 2], [135, 28, 1], [138, 29, 2], [143, 28, 2], [147, 29, 1], [150, 30, 1], [153, 31, 1], [156, 32, 3]]; P.forEach(([c, r, w], i) => { for (let x = 0; x < w; x++) setB(c + x, r, i % 2 ? 'red_concrete' : 'white_wool'); W.pk49.push([c, r, w]); }); }
    // stone cubes and the crafting game
    if (o.game) { for (const c of [118, 132]) for (let x = -1; x <= 5; x++) setB(c + x, 24, 'dark_oak_planks'); for (const c of [118, 132]) for (let x = 0; x < 5; x++) for (let r = 25; r < 30; r++) setB(c + x, r, 'stone'); for (let x = 0; x < 3; x++) for (let r = 26; r < 29; r++) setB(102 + x, r, 'crafting_table_front', 'bg'); W.cube49 = [118, 132]; }
    for (let c = 2; c < 176; c++) if (W.grid[idx(c, 24)] === BID.grass_block_side && srnd() < 0.3) setB(c, 25, 'short_grass', 'deco'); W.protect = () => true;
  },
});
Object.assign(CAST, {
  AJ49: { name: 'AJTHEBOLD', skin: 'AJTHEBOLD_ep49', color: '#ffd24a', tier: 'ht1', kit: 'sword' }, Cnx49: { name: 'conexion', skin: 'Conexion_ep49', color: '#ff7a7a', tier: 'ht3', kit: 'sword' }, Epx49: { name: 'Epaxialfx', skin: 'Epaxialfx_ep49', color: '#6aa8ff', tier: 'lt4', kit: 'sword' }, Wsn49: { name: 'Willsion', skin: 'Willsion_ep49', color: '#e8eef4', tier: 'lt3', kit: 'sword' },
  Wyl49: { name: 'WyLL', skin: 'WyLL_ep42', color: '#7cf0a4', tier: 'ht3', kit: 'sword' }, Hor49: { name: 'Horace_Altman', skin: 'Horace_Altman_ep30', color: '#b8d8a0', tier: 'lt4', kit: 'sword' }, Thb49: { name: 'TheobaldTheBird', skin: 'TheobaldTheBird_ep28', color: '#ffe98a', tier: 'ht3', kit: 'sword' }, Fer49: { name: 'FerreMC', skin: 'FerreMC_ep30', color: '#ffc36a', tier: 'ht3', kit: 'sword' }, Lop49: { name: 'loppezz', skin: 'loppezz_ep30', color: '#e6a8ff', tier: 'lt3', kit: 'sword' },
});
