// ===== WORLDS OF EPISODE 30: THE EGGCHAN EMPIRE =====
// Built from frames of the video (YouTube's own preview frames, two reaction videos' previews, a fan edit), the wiki's wide shot of the finished
// civilization ("Egg Civilization view") and its screenshot of the hostage scene ("Pirates"). Colours were matched to real block textures.
// Wato's base, the Wither base, PrinceZam's house, the inside of the tower, the spawner and the skull base have no public pictures: they follow what is said
// about them in the episode. See RESEARCH.md.
['muddy_mangrove_roots_side', 'cracked_deepslate_tiles', 'polished_deepslate', 'blue_concrete', 'light_blue_concrete', 'pink_terracotta', 'melon_side', 'light_blue_stained_glass', 'jukebox_side', 'note_block', 'target_side',
  'lectern_front', 'smithing_table_front', 'magma', 'stripped_bamboo_block', 'bamboo_mosaic', 'mud', 'stripped_oak_log', 'sea_lantern', 'acacia_planks', 'lapis_block', 'white_stained_glass', 'tinted_glass', 'dripstone_block',
  'emerald_block', 'mangrove_log', 'pale_oak_planks', 'pale_oak_log', 'warped_stem', 'blue_terracotta', 'dried_kelp_side', 'cut_copper', 'crafter_north', 'composter_side', 'cauldron_side', 'soul_soil', 'azalea_leaves',
  'flowering_azalea_leaves', 'light_gray_wool', 'gray_wool', 'blue_wool', 'brown_mushroom_block', 'stripped_mangrove_log', 'cyan_terracotta', 'black_terracotta', 'gray_terracotta', 'light_gray_stained_glass'].forEach(n => { if (BID[n] == null) reg(n); });
['sugar_cane', 'spawner', 'redstone_torch', 'brewing_stand', 'iron_chain', 'bamboo_fence', 'dark_oak_fence', 'oak_fence', 'oak_door_bottom', 'oak_door_top', 'dark_oak_door_bottom', 'dark_oak_door_top', 'iron_door_bottom', 'iron_door_top',
  'bamboo_door_bottom', 'bamboo_door_top', 'soul_torch'].forEach(n => { if (BID[n] == null) reg(n, { deco: true }); });
// ---------- the landscape on the horizon ----------
// two layers of hills and trees painted once in coarse pixels (one per quarter block), fading into the colour of the sky; they move slower than the world
// the landscape behind: blocks, see g4z_far.js
function far(kind) { W.backdrop = scape(kind); }
const door = (c, r, k) => { setB(c, r, 0, 'bg'); setB(c, r, k + '_door_bottom', 'deco'); setB(c, r + 1, k + '_door_top', 'deco'); };
// beams of light from beacons, straight up into the sky
function beams(cols, r, col) { W.beams = cols; const back = W.backdrop; W.backdrop = g => { if (back) back(g); const s = R.s; for (const c of W.beams) { const x = SX(XC(c)), y = SY(rowY(r)); const q = R.map['x:beam'], h = 32 * s, o = (G.tick * 0.6 * s) % h; g.save(); g.beginPath(); g.rect(x - 9 * s, 0, 18 * s, Math.max(0, y)); g.clip(); for (let yy = y + o; yy > -h; yy -= h) { g.globalAlpha = 0.32; g.drawImage(R.atlas, q[0], q[1], q[2], q[3], x - 9 * s, yy - h, 18 * s, h + 1); g.globalAlpha = 0.85; g.drawImage(R.atlas, q[0], q[1], q[2], q[3], x - 5 * s, yy - h, 10 * s, h + 1); } g.restore(); } }; }
// terraced jungle hills: dirt steps with grass on top, patches of stone, bamboo
function terraces(c0, c1, h, o) {
  o = o || {}; const n = c1 - c0; let y = 0; const ph = srnd() * 6;
  for (let c = c0; c <= c1; c++) {
    const f = (c - c0) / n, k = o.dir > 0 ? f : o.dir < 0 ? 1 - f : Math.sin(Math.PI * f); if (srnd() < 0.55) y = Math.round(h * Math.pow(k, 0.8) * (o.dir ? 1 : 0.62 + 0.38 * Math.sin(c / 9 + ph) + 0.25 * Math.sin(c / 4 + ph * 2)) / 2) * 2;
    for (let r = W.tops[c] + 1; r <= W.tops[c] + y; r++) { const top = r === W.tops[c] + y; setB(c, r, top ? 'jungle_grass_side' : (Math.sin(c * 0.45 + r * 0.3) > 0.72 ? 'stone' : srnd() < 0.12 ? 'coarse_dirt' : 'dirt'), 'bg'); }
    if (o.bamboo && srnd() < o.bamboo) { const b = W.tops[c] + y, hb = sInt(5, 12); for (let r = b + 1; r <= b + hb; r++) if (!W.bg[idx(c, r)]) setB(c, r, r > b + hb - 3 ? 'bamboo_leafy' : 'bamboo_stalks', 'deco'); }
  }
}
// what is left of ManePear's treehouse: leaves, vines and bits of trunk hanging in the sky
function burntTree(tc) {
  for (let i = 0; i < 230; i++) { const a = srnd() * 6.283, q = Math.sqrt(srnd()), c = Math.round(tc + Math.cos(a) * q * 34), r = Math.round(88 + Math.sin(a) * q * 13); setB(c, r, srnd() < 0.8 ? 'jungle_leaves' : 'dark_oak_leaves', 'bg'); }
  for (let i = 0; i < 46; i++) hang(tc + sInt(-36, 36), sInt(68, 86), sInt(2, 8));
  const limb = (x, y, dx, dy, n) => { for (let i = 0; i < n; i++) if (srnd() < 0.7) setB(Math.round(x + dx * i), Math.round(y + dy * i + Math.sin(i / 2)), srnd() < 0.5 ? 'jungle_log' : 'stripped_dark_oak_log', 'bg'); };
  limb(tc - 4, 70, -0.9, 0.7, 24); limb(tc - 6, 68, -1, 0.1, 16); limb(tc + 6, 72, 0.35, 0.9, 16);
  for (const r of [50, 57, 63]) for (let dc = -8; dc <= 8; dc++) if (srnd() < 0.6 - Math.abs(dc) * 0.03) setB(tc + dc, r + (srnd() < 0.3 ? 1 : 0), sPick(['oak_planks', 'bamboo_planks', 'jungle_log']), 'bg');
  for (let r = 36; r < 84; r++) if (srnd() < 0.24) setB(tc + sInt(-3, 3), r, sPick(['jungle_log', 'stripped_spruce_log', 'dark_oak_planks']), 'bg');
}
// Egg's first house: bamboo planks between four pillars of bamboo, and a stepped arch. o.done: with walls and a roof
function bambooHouse(c0, done) {
  const w = 15, c1 = c0 + w;
  for (let c = c0; c <= c1; c++) { setB(c, 24, 'bamboo_planks'); setB(c, 25, 'bamboo_planks', 'bg'); }
  for (const c of [c0, c0 + 5, c1 - 5, c1]) for (let r = 25; r <= (done ? 32 : 30); r++) setB(c, r, 'bamboo_block', 'bg');
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) for (let r = 25; r <= 30 - Math.abs(3 - i) + 0; r++) if (i > 1 || r < 27 + i) setB(c0 + 7 + (s < 0 ? -i : i + 1), r, 'bamboo_planks', 'bg');
  for (const c of [c0 + 7, c0 + 8]) for (let r = 25; r <= 28; r++) setB(c, r, done ? 'black_concrete' : 0, 'bg');
  if (!done) return;
  for (let c = c0; c <= c1; c++) for (let r = 25; r <= 31; r++) { const nm = BL[W.bg[idx(c, r)]].name; if (nm === 'bamboo_planks' || nm === 'bamboo_block' || nm === 'black_concrete') continue; const k = (c - c0) % 5; setB(c, r, (r === 27 || r === 28) && k === 2 ? 'glass' : r === 29 ? 'stripped_bamboo_block' : 'bamboo_planks', 'bg'); }
  for (let i = 0; i < 5; i++) for (let c = c0 - 1 + i; c <= c1 + 1 - i; c++) setB(c, 32 + i, i % 2 ? 'bamboo_mosaic' : 'bamboo_planks', 'bg');
  door(c0 + 7, 25, 'bamboo'); setB(c0 + 6, 28, 'lantern', 'deco');
}
// the tower: deepslate from the foot to the horns, and Egg's own eye between them (measured from the wide shot)
function eggTower(tc) {
  const wall = () => sPick(['deepslate_tiles', 'cracked_deepslate_tiles', 'deepslate_tiles', 'chiseled_deepslate', 'cracked_deepslate_bricks']);
  const half = r => r < 32 ? 15 : r < 34 ? 14 : r < 44 ? 11 : r < 46 ? 12 : r < 52 ? 9 : r < 53 ? 10 : r < 70 ? 8 : r < 71 ? 10 : r < 80 ? 8 : r < 81 ? 9 : r < 90 ? 9 : r < 95 ? 11 : 7;
  for (let r = 25; r <= 97; r++) { const h = half(r); for (let dc = -h; dc <= h; dc++) { const k = Math.abs(dc), rib = k === h || k === h - 3 || (k % 4 === 1 && r > 45); setB(tc + dc, r, r % 9 === 0 ? 'polished_deepslate' : rib ? 'deepslate_bricks' : k === h - 1 ? 'black_concrete' : wall(), 'bg'); } }
  for (const [r0, n, c] of [[38, 4, 0], [47, 4, -5], [47, 4, 5], [56, 6, 0], [62, 3, 0], [73, 7, -1], [73, 7, 1], [84, 5, -2], [84, 5, 2]]) for (let r = r0; r < r0 + n; r++) setB(tc + c, r, 'black_concrete', 'bg');
  for (const [r, h] of [[34, 14], [46, 11], [53, 10], [71, 10], [95, 11]]) for (const s of [-1, 1]) { setB(tc + s * (h + 1), r, 'deepslate_bricks', 'bg'); setB(tc + s * (h + 1), r + 1, 'deepslate_tiles', 'bg'); setB(tc + s * (h + 1), r + 2, 'polished_deepslate', 'bg'); }
  for (let i = 0; i < 5; i++) for (let dc = -i; dc <= i; dc++) setB(tc + dc, 92 - i, 'polished_deepslate', 'bg');                                      // the chevron under the top
  for (let dc = -2; dc <= 2; dc++) for (let r = 25; r <= 30; r++) setB(tc + dc, r, r === 30 || Math.abs(dc) === 2 ? 'chiseled_deepslate' : 'black_concrete', 'bg');
  // the eye: white with pink veins, a blue iris, a black pupil and one light pixel
  for (let dc = -6; dc <= 6; dc++) for (let r = 99; r <= 111; r++) {
    const x = Math.abs(dc), y = Math.abs(r - 105), d = Math.max(x, y);
    setB(tc + dc, r, d <= 2 ? (dc === 2 && r === 107 ? 'light_gray_wool' : 'black_concrete') : d <= 4 ? 'blue_concrete' : (dc * 2 + r * 3) % 7 === 0 ? 'white_terracotta' : 'white_concrete', 'bg');
  }
  for (const s of [-1, 1]) for (let i = 0; i < 20; i++) { const x = 8 + Math.round(2.4 * Math.sin(i / 19 * Math.PI * 0.95)), w = i < 13 ? 2 : i < 17 ? 1 : 0; for (let k = 0; k <= w; k++) setB(tc + s * (x + k), 96 + i, i % 5 ? 'deepslate_tiles' : 'cracked_deepslate_bricks', 'bg'); }
}
function caneFarm(c0, c1) {
  for (let c = c0; c <= c1; c++) { const w = (c - c0) % 4 === 3; if (w) { setB(c, 24, 0); setB(c, 23, 'mud'); setB(c, 24, 'water', 'deco'); } else { setB(c, 24, 'sand'); for (let r = 25; r <= 25 + sInt(1, 2); r++) setB(c, r, 'sugar_cane', 'deco'); } }
}
function creeperFarm(c0, n) {
  for (let c = c0 - 1; c <= c0 + 12; c++) for (let r = 25; r < 60; r++) W.deco[idx(c, r)] = 0;
  const w = 11; for (let k = 0; k < n; k++) for (let c = c0; c <= c0 + w; c++) for (let r = 0; r < 4; r++) setB(c, 27 + k * 4 + r, r === 0 ? (srnd() < 0.55 ? 'cobblestone' : 'dirt') : c === c0 || c === c0 + w ? sPick(['cobblestone', 'cobblestone', 'dirt']) : 'black_concrete', 'bg');
  for (const c of [c0, c0 + w]) for (let r = 25; r < 27; r++) setB(c, r, 'cobblestone', 'bg'); G.props.push({ tex: 'x:chest', x: XC(c0 + 5), y: rowY(24) + T32 / 2, w: 1, h: 1 });
}
Object.assign(WORLDS, {
  // The site: ManePear's burned treehouse in the jungle. st: 0 first day, 1 houses, 2 farms, 3 bamboo walls and citizens, 4 the tower, 5 on fire
  egg(o) {
    o = o || {}; const st = o.st || 0, tc = 112;
    setWorld('egg', o.time || 'day'); W.label = st >= 3 ? 'The Eggchan Empire' : "ManePear's old treehouse"; W.bgShade = o.time === 'night' ? 'rgba(6,8,26,0.44)' : 'rgba(8,10,16,0.16)'; W.tree = tc; W.fluids = true; W.st = st;
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.15, range: 1, surf: () => srnd() < 0.14 ? 'podzol_side' : 'jungle_grass_side', sub: 'dirt' });
    flatten(52, 222, 24, 'jungle_grass_side', 'dirt');
    for (let c = 2; c < 238; c += sInt(5, 9)) if (c < 50 || c > 222) jungleTree(c, sInt(9, 18), srnd() < 0.35);
    terraces(2, 58, 13, { dir: -1, bamboo: 0.5 }); terraces(210, 238, 14, { dir: 1, bamboo: 0.55 }); if (st < 4) terraces(58, 212, 9, { bamboo: 0.3 }); else terraces(58, 212, 7, { bamboo: 0.2 }); far('jungle');
    const clear = (a, z) => { for (let c = a; c <= z; c++) for (let r = 25; r < 60; r++) W.deco[idx(c, r)] = 0; };   // no bamboo growing through a house
    clear(77, 94); clear(131, 144); clear(147, 158); if (st >= 2) { clear(160, 178); clear(181, 194); } if (st >= 3) { clear(196, 210); clear(61, 70); } if (st >= 4) { clear(94, 130); clear(64, 80); } if (st < 2) clear(105, 119);
    for (let c = 60; c < 214; c++) if (srnd() < 0.2) setB(c, 24, sPick(['gravel', 'coarse_dirt', 'cobblestone', 'mossy_cobblestone', 'coarse_dirt']));
    if (st < 2 || o.tree) burntTree(tc);
    if (st < 2) for (let r = 25; r <= 30; r++) for (let dc = -5; dc <= 5; dc++) if (r < 26 + 4 * srnd() * (1 - Math.abs(dc) / 7)) setB(tc + dc, r, sPick(['jungle_log', 'stripped_dark_oak_log', 'coal_block']), 'bg');   // the stump
    W.house = 78; bambooHouse(78, st >= 1);
    // the group storage and the second house: dark oak frames, jungle planks, bamboo and cobblestone
    const hut = (c0, w, wall, wall2, st2) => { for (let c = c0; c <= c0 + w; c++) for (let r = 25; r <= 30; r++) { const e = c === c0 || c === c0 + w; setB(c, r, e || r === 30 ? 'dark_oak_log' : r < 28 && st2 && (c - c0) % 3 !== 1 ? wall2 : wall, 'bg'); } setB(c0, 31, 'dark_oak_log', 'bg'); setB(c0 + w, 31, 'dark_oak_log', 'bg'); };
    hut(132, 11, 'jungle_planks', 'barrel_side', false); for (let c = 134; c <= 141; c++) for (let r = 25; r <= 27; r++) if (srnd() < 0.7) setB(c, r, sPick(['barrel_side', 'barrel_side', 'jungle_planks', 'crafting_table_front']), 'bg'); W.store = 137;
    hut(148, 9, 'bamboo_planks', 'cobblestone', true); door(152, 25, 'oak'); setB(150, 29, 'lantern', 'deco'); setB(135, 29, 'lantern', 'deco');
    for (const c of [70, 72, 96]) { setB(c, 25, 'melon_side', 'bg'); }
    for (let c = 94; c <= 97; c++) setB(c, 25, 'bamboo_fence', 'deco');
    if (st >= 2) { caneFarm(162, 176); creeperFarm(182, o.layers || 4); W.cane = 169; W.farm = 187; }
    if (st >= 3) {
      // the bamboo wall, the gate, and the houses the citizens built themselves
      for (const [a, z] of [[54, 60], [212, 219]]) for (let c = a; c <= z; c++) for (let r = 25; r <= 25 + sInt(8, 12); r++) setB(c, r, r > 33 ? 'bamboo_leafy' : 'bamboo_stalks', 'deco');
      // Wato's: "this is just a surface" with a hole in it
      for (let c = 198; c <= 208; c++) for (let r = 25; r <= 28; r++) setB(c, r, (c - 198) % 5 === 0 ? 'mangrove_log' : r === 28 ? 'stripped_mangrove_log' : 'dark_oak_planks', 'bg');
      for (let i = 0; i < 4; i++) for (let c = 197 + i; c <= 209 - i; c++) setB(c, 29 + i, i % 2 ? 'smooth_basalt' : 'polished_basalt_side', 'bg'); for (let c = 201; c <= 205; c++) for (let r = 33; r <= 37; r++) setB(c, r, r === 37 && c > 201 && c < 205 ? 'black_concrete' : 'brown_terracotta', 'bg'); door(203, 25, 'dark_oak'); W.wato = 203;
      // Arcn's: "is this a house?" "let it manifest"
      for (let c = 62; c <= 69; c++) for (let r = 25; r <= 25 + Math.round(3.4 * Math.sin((c - 61) / 9 * Math.PI)); r++) setB(c, r, srnd() < 0.8 ? 'white_wool' : 'white_concrete', 'bg'); setB(65, 25, 'black_concrete', 'bg'); setB(66, 25, 'black_concrete', 'bg'); W.arcn = 65;
    }
    if (st >= 4) {
      eggTower(tc); W.door = tc;
      // the round granary on its stalk
      for (let r = 25; r <= 46; r++) for (let dc = -1; dc <= 1; dc++) setB(222 + dc - 150, r, r % 6 ? 'deepslate_bricks' : 'polished_deepslate', 'bg'); for (let r = 47; r <= 59; r++) { const w = r < 49 || r > 57 ? 4 : r % 3 === 0 ? 6 : 5; for (let dc = -w; dc <= w; dc++) setB(72 + dc, r, r % 3 === 0 ? 'nether_bricks' : r % 3 === 1 ? 'brown_terracotta' : 'dark_oak_planks', 'bg'); }
      // Egg's garden: a leafy hut behind a bamboo fence, and the orange sheep
      for (let c = 177; c <= 181; c++) setB(c, 25, 'bamboo_fence', 'deco');
      for (let c = 98; c <= 126; c++) setB(c, 24, sPick(['deepslate_tiles', 'cobbled_deepslate', 'deepslate_bricks', 'jungle_grass_side']));
      if (!o.noBeams) beams([146, 159], 27);
    }
    if (st >= 5) {
      // the hostage platform: iron and bamboo planks on a spruce base, crying obsidian behind it, fire all around
      for (let c = 134; c <= 146; c++) { setB(c, 25, 'spruce_planks'); W.tops[c] = 25; } for (let c = 136; c <= 144; c++) { setB(c, 26, c % 4 ? 'bamboo_planks' : 'iron_block'); W.tops[c] = 26; }
      for (let c = 137; c <= 143; c++) for (let r = 27; r <= 31; r++) setB(c, r, r === 31 ? 'crying_obsidian' : r > 28 && c > 138 && c < 142 ? 'crying_obsidian' : 0, 'bg');
      for (const c of [129, 130, 131, 132, 133, 147, 148, 149, 150, 151]) setB(c, 25, 'fire', 'deco'); W.stage = 140;
      for (let c = 60; c < 214; c++) if (Math.abs(c - 140) > 12 && srnd() < 0.09) setB(c, 25, 'fire', 'deco');
      for (let i = 0; i < 260; i++) { const c = sInt(62, 212), r = sInt(25, 36); if (Math.abs(c - tc) > 17 && Math.abs(c - 140) > 9) { setB(c, r, 0, 'bg'); setB(c + 1, r, 0, 'bg'); } }
    }
    for (let c = 52; c < 224; c++) if (srnd() < 0.12 && !W.deco[idx(c, 25)] && !W.grid[idx(c, 25)] && BL[W.grid[idx(c, 24)]].name === 'jungle_grass_side') setB(c, 25, sPick(['jungle_short_grass', 'jungle_fern', 'jungle_short_grass']), 'deco');
  },
  // bases worth robbing: a cabin, the ender chest room with its trapdoor and what is under it, and a camouflaged one
  raid() {
    setWorld('raid', 'day'); W.label = "Someone else's base"; W.bgShade = 'rgba(8,10,14,0.24)'; W.fluids = true;
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.25, range: 1, surf: () => srnd() < 0.1 ? 'podzol_side' : 'grass_block_side', sub: 'dirt' });
    flatten(34, 70, 24, 'grass_block_side', 'dirt'); flatten(88, 126, 24, 'grass_block_side', 'dirt'); flatten(172, 214, 24, 'grass_block_side', 'dirt');
    for (let c = 4; c < 236; c += sInt(5, 9)) if ((c < 36 || c > 66) && (c < 88 || c > 160) && (c < 172 || c > 216)) tree(c, W.tops[c], sPick(['oak', 'spruce', 'oak']));
    far('hills');
    // the cabin
    for (let c = 42; c <= 62; c++) { setB(c, 24, 'spruce_planks'); for (let r = 25; r <= 31; r++) setB(c, r, c === 42 || c === 62 || c === 52 ? 'oak_log' : r === 28 && c % 4 === 1 ? 'glass' : r === 31 ? 'stripped_oak_log' : 'oak_planks', 'bg'); } for (let i = 0; i < 6; i++) for (let c = 41 + i * 2; c <= 63 - i * 2; c++) setB(c, 32 + i, i % 2 ? 'cobblestone' : 'dark_oak_planks', 'bg'); W.cabin = 52;
    for (const c of [46, 58]) setB(c, 30, 'lantern', 'deco');
    // the ender chest room, a trapdoor, stairs down to the fight nobody cleaned up and a beacon
    for (let c = 92; c <= 118; c++) { setB(c, 24, 'polished_andesite'); for (let r = 25; r <= 32; r++) setB(c, r, c % 7 === 1 ? 'stone_bricks' : r === 32 ? 'chiseled_stone_bricks' : r === 28 && c % 7 === 4 ? 'sea_lantern' : sPick(['stone_bricks', 'andesite', 'polished_andesite', 'cracked_stone_bricks']), 'bg'); setB(c, 33, 'stone_bricks', 'bg'); }
    const f0 = 13; for (let c = 120; c <= 160; c++) { const d = c < 131 ? c - 120 : c > 150 ? 160 - c : 11, f = 24 - Math.min(24 - f0, Math.max(0, d)); for (let r = f + 1; r <= Math.min(24, f + 8); r++) { setB(c, r, 0); setB(c, r, r === f + 8 ? 'stone_bricks' : sPick(['cobbled_deepslate', 'deepslate_bricks', 'stone_bricks']), 'bg'); } setB(c, f, 'deepslate_tiles'); W.tops[c] = f; if (c > 131 && c < 150) for (let r = f + 9; r <= 24; r++) setB(c, r, r === 24 ? 'grass_block_side' : 'dirt'); }
    for (let i = 0; i < 9; i++) putWeb(sInt(132, 149), f0 + sInt(1, 3), null, 0); for (let c = 139; c <= 143; c++) setB(c, f0, 'iron_block'); W.beacon = 141; W.under = [131, 150];
    // the hidden one, dug into a hill
    for (let c = 176; c <= 212; c++) { const h = Math.round(12 * Math.sin((c - 175) / 38 * Math.PI)); for (let r = 25; r <= 25 + h; r++) { const room = c > 183 && c < 206 && r < 31; setB(c, r, room ? (r === 30 ? 'spruce_planks' : (c % 6 === 0 ? 'spruce_log' : 'spruce_planks')) : r === 25 + h ? 'grass_block_side' : r > 22 + h ? 'dirt' : 'stone', 'bg'); } } W.hidden = [184, 205];
    for (const c of [188, 201]) setB(c, 29, 'lantern', 'deco');
    decorate(W.tops, 0, ['short_grass', 'fern', 'short_grass', 'poppy', 'dandelion'], 0.16);
  },
  // Spongs's base: a green hillside, a lake, and whatever this white thing on deepslate legs is
  spongs(o) {
    o = o || {}; setWorld('spongs', o.time || 'day'); W.label = "Spongs's base"; W.bgShade = 'rgba(8,10,16,0.14)'; W.fluids = true;
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.12, range: 1, surf: 'grass_block_side', sub: 'dirt' }); flatten(70, 176, 24, 'grass_block_side', 'dirt');
    let y = 0; for (let c = 0; c <= 100; c++) { if (srnd() < 0.4) y = Math.round(34 * Math.pow(1 - c / 100, 1.15) / 2) * 2; for (let r = W.tops[c] + 1; r <= W.tops[c] + y; r++) setB(c, r, r === W.tops[c] + y ? 'grass_block_side' : srnd() < 0.08 ? 'stone' : 'dirt', 'bg'); if (y && srnd() < 0.45) setB(c, W.tops[c] + y + 1, 'fern', 'deco'); }
    for (const c of [22, 38, 57]) { let t = 24; while (W.bg[idx(c, t + 1)] || W.grid[idx(c, t + 1)]) t++; tree(c, t, 'oak'); }
    for (let c = 178; c < 236; c++) { for (let r = 21; r <= 24; r++) setB(c, r, 0); setB(c, 20, 'sand'); W.tops[c] = 20; for (let r = 21; r <= 23; r++) setB(c, r, 'water', 'deco'); } for (let r = 21; r <= 26; r++) setB(236, r, 'sand'); W.lake = 178;
    far('hills'); G.lakeC = 178;
    // the hull, the tail going up in steps, the slab with the campfire
    for (let c = 118; c <= 136; c++) for (let r = 31; r <= 35; r++) if (Math.abs(c - 127) / 10 + Math.abs(r - 33) / 4.6 < 1.15) setB(c, r, r === 31 ? 'spruce_planks' : srnd() < 0.7 ? 'white_concrete' : 'iron_block', 'bg');
    for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) setB(135 + i * 2 + (k >> 1), 34 + i + (k % 2), i > 3 ? 'deepslate_tiles' : 'iron_block', 'bg'); for (let i = 0; i < 4; i++) setB(145 + i, 38 + (i % 2), 'deepslate_tiles', 'bg');
    for (const c of [121, 127, 133]) for (let r = 25; r <= 30; r++) setB(c, r, r > 28 ? 'deepslate_tiles' : 'polished_deepslate', 'bg'); for (let c = 116; c <= 138; c++) setB(c, 24, c % 5 ? 'deepslate_tiles' : 'polished_deepslate'); setB(136, 25, 'fire', 'deco'); setB(137, 25, 'fire', 'deco');
    W.base = 127; W.barrel = 131; setB(131, 25, 'barrel_side', 'bg'); setB(132, 25, 'barrel_side', 'bg'); setB(131, 26, 'barrel_side', 'bg');
    if (o.cage) { for (let c = 122; c <= 126; c++) { setB(c, 28, 'iron_block'); for (let r = 25; r <= 27; r++) setB(c, r, 'iron_bars', 'deco'); } W.cage = 124; G.signs = [{ x: XC(113), y: rowY(24) + T32 / 2, text: 'ur ugly', w: 2 }, { x: XC(142), y: rowY(24) + T32 / 2, text: 'u look like\na twig', w: 2.4 }]; }
    decorate(W.tops, 60, ['short_grass', 'fern', 'short_grass', 'tall_grass_bottom'], 0); for (let c = 60; c < 176; c++) if (srnd() < 0.22 && !W.deco[idx(c, W.tops[c] + 1)] && (c < 116 || c > 138)) setB(c, W.tops[c] + 1, sPick(['short_grass', 'fern', 'short_grass', 'dandelion']), 'deco');
  },
  // Wato's base: the most technically advanced player on the server. Redstone everywhere, chests of everything
  wato() {
    setWorld('wato', 'day'); W.label = "Wato's base"; W.bgShade = 'rgba(8,10,16,0.18)';
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.2, range: 1, surf: 'grass_block_side', sub: 'dirt' }); flatten(112, 206, 24, 'smooth_stone', 'stone');
    for (let c = 4; c < 112; c += sInt(6, 11)) tree(c, W.tops[c], sPick(['oak', 'spruce'])); for (let c = 214; c < 238; c += 7) tree(c, W.tops[c], 'spruce');
    for (let c = 122; c <= 196; c++) for (let r = 25; r <= 42; r++) {
      const k = (c - 122) % 15, e = c === 122 || c === 196; if (r > 36 && (c < 137 || c > 181)) continue;
      setB(c, r, e || k === 0 ? 'quartz_pillar' : r === 36 || r === 42 ? 'smooth_stone' : r === 30 ? 'quartz_bricks' : k === 7 && r === 33 ? 'redstone_lamp_on' : r < 30 ? (r === 25 && k % 3 ? sPick(['barrel_side', 'crafter_north', 'shulker_box', 'barrel_side']) : k > 2 && k < 12 && r > 26 ? sPick(['observer_front', 'piston_side', 'target_side', 'redstone_block', 'light_gray_concrete', 'light_gray_concrete', 'note_block', 'dispenser_front']) : 'light_gray_concrete') : r > 36 ? 'light_blue_stained_glass' : k % 4 === 2 ? 'tinted_glass' : 'white_concrete', 'bg');
    }
    for (let c = 176; c <= 184; c++) for (let r = 25; r <= 28; r++) setB(c, r, sPick(['netherite_block', 'diamond_block', 'emerald_block', 'gold_block', 'diamond_block']), 'bg'); W.rich = 180; W.gate = 124; far('hills');
    for (let c = 128; c < 196; c += 15) { setB(c, 29, 'redstone_torch', 'deco'); setB(c + 7, 25, 'brewing_stand', 'deco'); }
    decorate(W.tops, 0, ['short_grass', 'poppy', 'dandelion', 'short_grass'], 0); for (let c = 2; c < 110; c++) if (srnd() < 0.2) setB(c, W.tops[c] + 1, sPick(['short_grass', 'poppy', 'cornflower', 'short_grass']), 'deco');
  },
  // "a base that was completely overrun with Withers for some reason"
  witherbase() {
    setWorld('witherbase', 'storm'); W.label = 'A long abandoned empire'; W.bgShade = 'rgba(6,4,12,0.3)';
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.25, range: 1, surf: () => sPick(['grass_block_side', 'soul_soil', 'coarse_dirt', 'gravel', 'soul_sand', 'cobbled_deepslate']), sub: 'dirt' });
    far('ruins');
    const wall = (c0, w, h, gate) => { for (let c = c0; c < c0 + w; c++) { const lim = h * (0.45 + 0.55 * srnd()); for (let r = 25; r < 25 + lim; r++) setB(c, r, gate && r < 30 && c > c0 + 2 && c < c0 + w - 3 ? 'black_concrete' : (r - 25) % 7 === 6 ? 'polished_blackstone' : sPick(['stone_bricks', 'cracked_stone_bricks', 'mossy_stone_bricks', 'polished_blackstone_bricks', 'cobbled_deepslate']), 'bg'); } };
    for (let c = 18; c < 226; c += sInt(12, 17)) wall(c, sInt(7, 11), sInt(9, 20), srnd() < 0.4);
    // cover to hide under: low solid roofs
    W.cover = []; for (const c of [44, 78, 112, 146, 180]) { for (let k = 0; k < 9; k++) setB(c + k, 29, k % 3 ? 'polished_blackstone_bricks' : 'obsidian'); for (const k of [0, 8]) for (let r = 25; r <= 28; r++) setB(c + k, r, 'polished_blackstone_bricks', 'bg'); W.cover.push([c, c + 8]); }
    for (let c = 6; c < 234; c++) if (srnd() < 0.06) setB(c, W.tops[c] + 1, 'soul_torch', 'deco'); W.protect = (c, r) => r < 23 || r === 29;
  },
  // the forest that is not natural, and in the clearing the house PrinceZam retired to
  zamwood(o) {
    o = o || {}; setWorld('zamwood', o.time || 'day'); W.label = o.time === 'night' ? "Pangi's forest" : 'A forest nobody grew'; W.bgShade = o.time === 'night' ? 'rgba(4,8,24,0.46)' : 'rgba(6,12,10,0.2)';
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.15, range: 1, surf: () => srnd() < 0.35 ? 'podzol_side' : 'grass_block_side', sub: 'dirt' }); flatten(140, 206, 24, 'grass_block_side', 'dirt');
    far('forest');
    const big = (c, h) => { const t = W.tops[c]; for (let r = t + 1; r <= t + h; r++) for (let k = -1; k <= 1; k++) if (k === 0 || r < t + h - 5) setB(c + k, r, (r + k) % 6 === 0 ? 'stripped_dark_oak_log' : 'dark_oak_log', 'bg'); for (const s of [-2, 2]) setB(c + s, t + 1, 'dark_oak_log', 'bg');
      for (let k = 0; k < 5; k++) { const w = 8 - k, y = t + h - 12 + k * 4; for (let dc = -w; dc <= w; dc++) for (let dr = 0; dr <= 2; dr++) if (Math.abs(dc) + dr * 1.5 < w + 0.8 && srnd() < 0.9 && !(Math.abs(dc) < 2 && dr === 0)) setB(c + dc, y + dr, srnd() < 0.7 ? 'spruce_leaves' : 'dark_oak_leaves', 'bg'); } };
    for (let c = 8; c < 138; c += sInt(11, 15)) big(c, sInt(24, 38)); for (let c = 210; c < 238; c += 12) big(c, sInt(24, 34));
    W.strip = 34; for (let c = 30; c <= 38; c++) setB(c, W.tops[c], 'coarse_dirt');
    // the house: calcite and dark oak like the empire he lost, black and gold, a slate roof
    const a = 156, z = 184; for (let c = a; c <= z; c++) { setB(c, 24, c % 4 ? 'dark_oak_planks' : 'stripped_dark_oak_log'); for (let r = 25; r <= 35; r++) { const k = (c - a) % 7; setB(c, r, k === 0 || c === z ? 'dark_oak_log' : r === 30 ? 'stripped_dark_oak_log' : (r === 27 || r === 28 || r === 33) && k === 3 ? 'glass' : r > 30 ? 'calcite' : sPick(['calcite', 'white_terracotta', 'calcite']), 'bg'); } }
    for (let i = 0; i < 9; i++) for (let c = a - 2 + i * 2; c <= z + 2 - i * 2; c++) setB(c, 36 + i, i % 3 === 2 ? 'cracked_deepslate_tiles' : 'deepslate_tiles', 'bg'); for (let r = 36; r <= 48; r++) for (let k = 0; k < 2; k++) setB(178 + k, r, 'stone_bricks', 'bg');
    door(163, 25, 'dark_oak'); W.house = 170; W.stash = 181; for (let c = 178; c <= 183; c++) for (let r = 25; r <= 28; r++) setB(c, r, sPick(['bookshelf', 'barrel_side', 'bookshelf']), 'bg'); for (const c of [160, 168, 175]) setB(c, 29, 'lantern', 'deco'); for (const c of [152, 188]) { for (let r = 25; r <= 28; r++) setB(c, r, 'dark_oak_fence', 'deco'); setB(c, 29, 'lantern', 'deco'); }
    for (const [c, k] of [[158, 'yellow_wool'], [159, 'black_wool'], [172, 'yellow_wool'], [173, 'black_wool']]) for (let r = 31; r <= 34; r++) setB(c, r, k, 'bg');
    decorate(W.tops, 0, ['fern', 'short_grass', 'fern', 'poppy'], 0.22);
  },
  // inside the tower: the sign-in hall, the glass elevator, and Egg's study behind the eye
  tower(o) {
    o = o || {}; setWorld('tower', 'dusk'); W.label = "Egg's tower"; W.bgShade = 'rgba(6,6,12,0.3)'; const a = 92, z = 148;
    W.tops = new Array(CFG.COLS).fill(24); for (let c = 0; c < CFG.COLS; c++) for (let r = 0; r <= 24; r++) setB(c, r, r === 24 ? 'polished_deepslate' : 'deepslate');
    const wall = () => sPick(['deepslate_tiles', 'deepslate_bricks', 'cracked_deepslate_tiles', 'deepslate_tiles', 'chiseled_deepslate']);
    for (let c = a; c <= z; c++) for (let r = 25; r <= 112; r++) setB(c, r, (c - a) % 9 === 0 ? 'polished_deepslate' : (c - a) % 9 === 4 && r % 12 > 4 && r % 12 < 9 ? 'light_gray_stained_glass' : wall(), 'bg');
    for (let r = 25; r <= 113; r++) for (const c of [a - 1, a - 2, z + 1, z + 2]) setB(c, r, wall()); for (let c = a - 2; c <= z + 2; c++) { setB(c, 113, 'deepslate_bricks'); }
    // the shaft
    const s0 = 138, s1 = 143; W.shaft = [s0, s1]; for (let r = 25; r <= 112; r++) for (let c = s0; c <= s1; c++) setB(c, r, c === s0 || c === s1 ? 'polished_deepslate' : 'light_blue_stained_glass', 'bg');
    W.top = 88; for (let c = a; c <= z; c++) for (let k = 0; k < 2; k++) if (c < s0 || c > s1) setB(c, W.top - k, k ? 'deepslate_bricks' : 'dark_oak_planks');
    // the hall: carpet, desk, the sign-in book
    for (let c = a; c < s0; c++) setB(c, 24, (c - a) % 6 ? 'purple_concrete' : 'gold_block'); for (let c = 116; c <= 120; c++) setB(c, 25, c === 118 ? 'lectern_front' : 'dark_oak_planks', 'bg'); W.desk = 118; for (let c = a + 4; c < s0; c += 9) { setB(c, 29, 'soul_lantern', 'deco'); }
    for (let c = 98; c <= 104; c++) for (let r = 30; r <= 34; r++) setB(c, r, r === 32 && Math.abs(c - 101) < 2 ? 'blue_concrete' : c === 101 && r === 32 ? 'black_concrete' : Math.abs(c - 101) < 3 && r > 30 && r < 34 ? 'white_concrete' : 'gold_block', 'bg'); setB(101, 32, 'black_concrete', 'bg');
    // the study: books, a big desk, the eye from the inside
    const t = W.top; for (let c = a + 1; c < s0; c++) for (let r = t + 1; r <= t + 8; r++) setB(c, r, r === t + 8 ? 'dark_oak_log' : (c - a) % 7 === 0 ? 'dark_oak_log' : r < t + 6 ? 'bookshelf' : 'dark_oak_planks', 'bg'); for (let c = 104; c <= 116; c++) for (let r = t + 2; r <= t + 14; r++) { const d = Math.max(Math.abs(c - 110), Math.abs(r - t - 8)); setB(c, r, d <= 2 ? 'black_concrete' : d <= 4 ? 'blue_concrete' : d <= 6 ? 'white_concrete' : 0, 'bg'); }
    for (let c = 121; c <= 127; c++) setB(c, t + 1, 'spruce_planks', 'bg'); setB(122, t + 2, 'lantern', 'deco'); setB(126, t + 2, 'brewing_stand', 'deco'); W.study = 124; W.chest = 130;
    for (let c = s0 + 1; c < s1; c++) W.tops[c] = 24;
  },
  // the pirates' base: terraced ground, a hall of dark roots and hay, lava, cages over water, the Lava Lake, and storage underneath
  piratebase(o) {
    o = o || {}; setWorld('piratebase', o.time || 'day'); W.label = 'The pirate base'; W.bgShade = 'rgba(10,8,10,0.22)'; W.fluids = true;
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.12, range: 1, surf: () => srnd() < 0.2 ? sPick(['coarse_dirt', 'gravel', 'coarse_dirt']) : 'grass_block_side', sub: 'dirt' }); flatten(44, 232, 24, 'grass_block_side', 'dirt');
    for (let c = 46; c < 230; c++) if (srnd() < 0.18) setB(c, 24, sPick(['coarse_dirt', 'gravel']));
    let y = 0; for (let c = 0; c <= 52; c++) { if (srnd() < 0.4) y = Math.round(16 * (1 - c / 52) / 2) * 2; for (let r = W.tops[c] + 1; r <= W.tops[c] + y; r++) setB(c, r, r === W.tops[c] + y ? 'grass_block_side' : 'dirt', 'bg'); }
    for (const c of [8, 20, 33, 60, 74, 182, 236]) tree(c, W.tops[c], 'oak');
    far('hills');
    // the hall: roots and dark oak, hay, a mast with a blue flag
    for (let c = 96; c <= 128; c++) { const h = 8 + Math.round(7 * Math.sin((c - 95) / 34 * Math.PI)); for (let r = 25; r <= 25 + h; r++) setB(c, r, (c - 96) % 8 === 0 ? 'dark_oak_log' : r === 25 + h ? 'muddy_mangrove_roots_side' : (r - 25) % 5 === 4 ? 'stripped_dark_oak_log' : c > 108 && c < 116 && r < 29 ? 'black_concrete' : srnd() < 0.1 ? 'hay_block_side' : sPick(['dark_oak_planks', 'muddy_mangrove_roots_side', 'dark_oak_planks', 'spruce_planks']), 'bg'); }
    for (let r = 38; r <= 66; r++) setB(112, r, 'dark_oak_log', 'bg'); for (let dc = -8; dc <= 8; dc++) setB(112 + dc, 58, 'stripped_dark_oak_log', 'bg');
    const FL = ['.........', '..#####..', '.##.#.##.', '.##.#.##.', '..#####..', '...#.#...', '.#.....#.', '...###...', '.#.....#.']; FL.forEach((L, i) => [...L].forEach((ch, k) => setB(114 + k, 66 - i, ch === '#' ? 'white_wool' : 'blue_wool', 'bg')));
    W.hall = 112; for (const c of [100, 104, 120, 124]) setB(c, 29, 'soul_lantern', 'deco');
    for (let c = 80; c <= 87; c++) { setB(c, 24, 0); setB(c, 23, 'magma'); setB(c, 24, 'lava', 'deco'); W.tops[c] = 23; }
    // storage underneath, with one hole down to it
    const f = 12; for (let c = 100; c <= 142; c++) { for (let r = f + 1; r <= f + 7; r++) { setB(c, r, 0); setB(c, r, c % 7 === 2 ? 'dark_oak_log' : r === f + 7 ? 'spruce_planks' : sPick(['stone', 'cobbled_deepslate', 'dark_oak_planks', 'stone']), 'bg'); } setB(c, f, 'spruce_planks'); } W.hole = 136;   // filled in until e9b opens it: it is 12 blocks deep, nobody climbs out of that with a wind charge
    W.under = [101, 141]; W.underRow = f; for (let c = 104; c < 142; c += 8) setB(c, f + 5, 'lantern', 'deco');
    // cages over water
    for (const c0 of [158, 167]) { for (let c = c0; c <= c0 + 6; c++) { for (let r = 21; r <= 24; r++) { setB(c, r, 0); if (r < 24) setB(c, r, 'water', 'deco'); } setB(c, 20, 'stone_bricks'); W.tops[c] = 24; setB(c, 24, c === c0 || c === c0 + 6 ? 'stone_bricks' : 'dark_oak_planks'); for (let r = 25; r <= 28; r++) setB(c, r, 'iron_bars', 'deco'); setB(c, 29, 'iron_block', 'bg'); } } W.cages = [161, 170];
    // the Lava Lake
    for (let c = 190; c <= 222; c++) { const d = 1 + Math.round(2 * Math.sin((c - 189) / 34 * Math.PI)); for (let r = 25 - d; r <= 24; r++) { setB(c, r, 0); setB(c, r, 'lava', 'deco'); } setB(c, 24 - d, 'magma'); W.tops[c] = 24 - d; } W.lava = [190, 222]; for (const c of [199, 206, 213]) { for (let r = 20; r <= 24; r++) setB(c, r, 'blackstone'); setB(c, 24, 'polished_blackstone'); W.tops[c] = 24; }
    decorate(W.tops, 0, ['short_grass', 'short_grass', 'dandelion'], 0); for (let c = 44; c < 188; c++) if (srnd() < 0.16 && !W.deco[idx(c, 25)] && W.grid[idx(c, 24)]) setB(c, 25, 'short_grass', 'deco');
    const keep = new Set(); W.protect = (c, r) => r < 23 || (c >= 188 && r < 25);
  },
  // a mob spawner in a forgotten cave: Mending without a single bottle
  spawner() {
    setWorld('spawner', 'night'); W.label = 'Somewhere under the pirate base'; W.bgShade = 'rgba(4,4,10,0.5)';
    W.tops = new Array(CFG.COLS).fill(20);
    for (let c = 0; c < CFG.COLS; c++) { const roof = 30 + Math.round(3 * Math.sin(c / 7) + 2 * Math.sin(c / 2.7)); const open = c > 62 && c < 172; for (let r = 0; r < 70; r++) { if (open && r > 20 && r < roof) { setB(c, r, srnd() < 0.7 ? 'stone' : sPick(['cobblestone', 'mossy_cobblestone', 'andesite', 'coal_ore']), 'bg'); continue; } setB(c, r, r < 2 ? 'bedrock' : r === 20 && open ? sPick(['cobblestone', 'mossy_cobblestone', 'stone', 'gravel']) : srnd() < 0.05 ? sPick(['coal_ore', 'iron_ore', 'copper_ore', 'gold_ore']) : 'stone'); } }
    for (let r = 26; r < 70; r++) for (let k = 0; k < 2; k++) { setB(78 + k, r, 0); setB(78 + k, r, 'stone', 'bg'); } W.drop = 78;
    for (let c = 106; c <= 134; c++) { setB(c, 20, srnd() < 0.5 ? 'mossy_cobblestone' : 'cobblestone'); for (let r = 21; r <= 28; r++) setB(c, r, srnd() < 0.5 ? 'mossy_cobblestone' : 'cobblestone', 'bg'); } W.spawner = 120; for (const c of [110, 131]) { G.props.push({ tex: 'x:chest', x: XC(c), y: rowY(20) + T32 / 2, w: 1, h: 1 }); }
    setB(120, 21, 'spawner', 'deco'); for (let i = 0; i < 6; i++) setB(sInt(107, 133), 21 + sInt(4, 6), 'cobweb', 'deco'); for (const c of [70, 92, 146, 164]) setB(c, 24, 'torch', 'deco');
  },
  // "looked exactly like a pirate, like, skull thing. Holy corny."
  skull(o) {
    o = o || {}; setWorld('skull', o.time || 'night'); W.label = 'A pirate base. Probably.'; W.bgShade = 'rgba(4,6,18,0.34)'; W.fluids = true; const sc = 150;
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.15, range: 1, surf: () => srnd() < 0.3 ? 'sand' : 'jungle_grass_side', sub: 'dirt' }); flatten(110, 196, 24, 'sand', 'sandstone'); for (let c = 4; c < 104; c += sInt(6, 10)) jungleTree(c, sInt(9, 17), srnd() < 0.3); for (let c = 206; c < 238; c += 8) jungleTree(c, sInt(9, 15), false);
    far('jungle');
    const bone = () => sPick(['bone_block_side', 'calcite', 'white_concrete', 'bone_block_side', 'diorite']);
    // crossbones behind
    for (const s of [-1, 1]) for (let i = -40; i <= 40; i++) { const c = sc + s * i, r = 50 + Math.round(i * 0.62); if (r < 25) continue; for (let k = 0; k < 4; k++) setB(c, r + k, 'bone_block_side', 'bg'); if (Math.abs(i) > 35) for (let k = -3; k < 7; k++) setB(c, r + k, 'calcite', 'bg'); }
    for (let r = 25; r <= 76; r++) for (let dc = -24; dc <= 24; dc++) {
      const dome = (dc * dc) / 560 + ((r - 54) * (r - 54)) / 470 <= 1, jaw = r <= 40 && Math.abs(dc) <= 15 - (r < 28 ? 1 : 0); if (!dome && !jaw) continue;
      const eye = Math.max(Math.abs(Math.abs(dc) - 10) * 1.0, Math.abs(r - 55) * 0.95) <= 5, nose = r > 41 && r < 47 && Math.abs(dc) <= (47 - r) * 0.7, tooth = r >= 34 && r <= 37 && Math.abs(dc) <= 13 && dc % 4 === 0, mouth = r < 34 && Math.abs(dc) <= 11;
      setB(sc + dc, r, eye ? (Math.abs(Math.abs(dc) - 10) <= 1 && Math.abs(r - 55) <= 1 ? 'redstone_lamp_on' : 'black_concrete') : nose || tooth ? 'black_concrete' : mouth ? (r === 33 ? 'dark_oak_log' : (dc + 40) % 6 === 0 ? 'dark_oak_log' : 'dark_oak_planks') : bone(), 'bg');
    }
    for (let dc = -11; dc <= 11; dc++) setB(sc + dc, 24, dc % 4 ? 'dark_oak_planks' : 'stripped_dark_oak_log'); for (const dc of [-9, -3, 3, 9]) setB(sc + dc, 31, 'soul_lantern', 'deco'); for (const dc of [-7, -6, 6, 7]) setB(sc + dc, 25, 'barrel_side', 'bg'); W.skull = sc;
    for (let c = 0; c < 110; c++) if (srnd() < 0.18) setB(c, W.tops[c] + 1, sPick(['jungle_short_grass', 'jungle_fern']), 'deco');
  },
});
Object.assign(CAST, {
  Spongs: { name: 'Spongs', skin: 'Spongs_ep30', color: '#f4e04d', tier: 'lt3', kit: 'sword' }, Wato1876: { name: 'Wato1876', skin: 'Wato1876_ep30', color: '#9be86a', kit: 'sword' }, Pangi: { name: 'Pangi', skin: 'Pangi_ep30', color: '#ff8a5a', tier: 'ht3', kit: 'sword' },
  loppezz30: { name: 'loppezz', skin: 'loppezz_ep30', color: '#e3a8ff', tier: 'ht3', kit: 'sword' }, Arcn30: { name: 'Arcn', skin: 'Arcn_ep30', color: '#ff8c5c', tier: 'ht3', kit: 'sword' }, Horace_Altman: { name: 'Horace_Altman', skin: 'Horace_Altman_ep30', color: '#8fb7e8', kit: 'none' },
  Dione4k: { name: 'Dione4k', skin: 'Dione4k_ep30', color: '#ffb36b', kit: 'none' }, Willerhide: { name: 'Willerhide', skin: 'Willerhide_ep30', color: '#8fd96a', tier: 'lt4', kit: 'sword' }, DRWHOCOBY: { name: 'DRWHOCOBY', skin: 'DRWHOCOBY_ep30', color: '#e07ad0', kit: 'none' },
  Jaden30: { name: 'Jaden_MAN', skin: 'Jaden_MAN', color: '#7fb0ff', tier: 'ht2', style: 'diver', kit: null }, PrinceZam: { name: 'PrinceZam', skin: 'PrinceZam_ep30', color: '#ffe45e' },
  Pirate: { name: 'Pirate', skin: 'lezy_ep30', color: '#9cc3ff', kit: 'sword' }, Homeowner: { name: 'Some player', skin: 'eyedunno_ep30', color: '#e6e6ee', kit: 'sword', tier: 'ht5' }, Zombie: { name: 'Zombie', skin: 'zombie', color: '#7ed957', kit: 'sword', tier: 'lt5' },
});
