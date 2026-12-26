// ===== WORLDS OF EPISODE 23 =====
// Block palettes come from the wiki's screenshots of these places (ManePear's Tree, the ALT thumbnails, SnowCiv1, Ice Mountain Parkour, Zam_Empire,
// Zam_empire_destroyed, SpawnInvisMafiaArc, Mafia City): each dominant colour was matched to the nearest real block texture. See RESEARCH.md.
// The mafia outpost, the storehouse, the shulker farm and the field have no screenshots: vanilla biome blocks plus Mafia City's palette.
function blob(cx, cy, rx, ry, names, layer, keep) {
  for (let dc = -Math.ceil(rx); dc <= Math.ceil(rx); dc++) for (let dr = -Math.ceil(ry); dr <= Math.ceil(ry); dr++) {
    const d = (dc * dc) / (rx * rx) + (dr * dr) / (ry * ry); if (d > 1 - srnd() * 0.18) continue;
    if (keep && inGrid(cx + dc, cy + dr) && W.bg[idx(cx + dc, cy + dr)]) continue;
    setB(cx + dc, cy + dr, sPick(names), layer || 'bg');
  }
}
function hang(c, r, n, lit) { for (let i = 0; i < n; i++) { if (r - i < 26) return; setB(c, r - i, lit && i === n - 1 ? 'cave_vines_lit' : 'vine', 'deco'); } }
function jungleTree(c, h, big) {
  const t = W.tops[c];
  for (let r = t + 1; r <= t + h; r++) { setB(c, r, 'jungle_log', 'bg'); if (big) setB(c + 1, r, 'jungle_log', 'bg'); }
  const w = big ? 6 : 3;
  for (let k = 0; k < (big ? 3 : 2); k++) for (let dc = -w + k; dc <= w - k + (big ? 1 : 0); dc++) for (let dr = 0; dr < 2; dr++) if (srnd() < 0.93) setB(c + dc, t + h + k * 2 + dr - 1, 'jungle_leaves', 'bg');
  for (let i = 0; i < (big ? 6 : 3); i++) hang(c - w + sInt(0, w * 2), t + h - 2, sInt(2, big ? 9 : 5));
}
function bamboo(c0, c1, hmin, hmax) { for (let c = c0; c <= c1; c++) { if (srnd() < 0.18) continue; const t = W.tops[c], h = sInt(hmin, hmax); for (let r = t + 1; r <= t + h; r++) if (!W.grid[idx(c, r)]) setB(c, r, r > t + h - 3 ? 'bamboo_leafy' : 'bamboo_stalks', 'deco'); } }
// a mafia building: polished basalt pillars, deepslate walls, black windows, red spires (Mafia City's cathedral)
function mafiaHall(c0, w, h, base) {
  const b = base || 25, c1 = c0 + w - 1;
  for (let c = c0; c <= c1; c++) for (let r = b; r < b + h; r++) {
    const k = (c - c0) % 6, pillar = k === 0 || c === c1, y = (r - b) % 8;
    setB(c, r, pillar ? 'polished_basalt_side' : y === 7 ? 'polished_blackstone' : (k === 3 && y > 1 && y < 6) ? 'black_concrete' : (k === 2 || k === 4) && y === 6 ? 'chiseled_deepslate' : sPick(['deepslate_tiles', 'deepslate_bricks', 'cobbled_deepslate', 'deepslate_bricks']), 'bg');
  }
  for (let c = c0 - 1; c <= c1 + 1; c++) setB(c, b + h, 'polished_blackstone_bricks', 'bg');
  const spire = (c, y, n) => { for (let i = 0; i < n; i++) { const q = Math.max(0, Math.floor((n - i) / 4)); for (let dc = -q; dc <= q; dc++) setB(c + dc, y + i, i % 5 === 4 ? 'red_nether_bricks' : 'red_concrete', 'bg'); } };
  for (let c = c0; c <= c1; c += 12) spire(c, b + h + 1, 11);
  spire(c1, b + h + 1, 11); spire(Math.round((c0 + c1) / 2), b + h + 1, 17);
}
Object.assign(WORLDS, {
  // ManePear's treehouse: a colossal tree over a jungle and a bamboo thicket. Trunk in vertical ridges of brown, oak and bamboo platforms winding around it,
  // a gabled door and lit windows at the foot, huge dark-green canopies with long hanging strands that glow at the tips by night
  treehouse(o) {
    o = o || {}; const night = o.time === 'night';
    setWorld('treehouse', night ? 'night' : o.time === 'dusk' ? 'dusk' : 'day'); far('jungle'); W.label = "ManePear's treehouse"; W.bgShade = night ? 'rgba(10,8,24,0.34)' : 'rgba(8,10,16,0.18)';
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.2, range: 1, surf: () => srnd() < 0.22 ? 'podzol_side' : 'jungle_grass_side', sub: 'dirt' });
    flatten(56, 212, 24, 'jungle_grass_side', 'dirt');
    const tc = 112; W.tree = tc;
    // the jungle behind and around it
    for (let c = 4; c < 236; c += sInt(6, 11)) if (Math.abs(c - tc) > 20) jungleTree(c, sInt(9, 20), srnd() < 0.35);
    // the canopies first, so the trunk and branches draw over them
    const lf = ['jungle_leaves', 'jungle_leaves', 'jungle_leaves', 'dark_oak_leaves'];
    [[tc - 40, 83, 17, 7], [tc - 27, 90, 16, 7], [tc + 42, 84, 18, 7], [tc + 29, 92, 15, 7], [tc - 20, 101, 17, 7], [tc + 20, 103, 18, 7], [tc - 2, 108, 20, 8], [tc + 4, 95, 11, 5]].forEach(([x, y, a, b]) => {
      blob(x, y, a, b, lf);
      for (let c = x - a + 2; c <= x + a - 2; c++) if (srnd() < 0.42) hang(c, y - Math.round(b * Math.sqrt(Math.max(0, 1 - ((c - x) / a) ** 2))) - 1, sInt(4, 17), true);
    });
    // the trunk
    // it flares where it splits into the branches, then the middle thins out
    const half = r => r < 32 ? 12 - Math.floor((r - 25) * 0.6) : r < 62 ? 8 : r < 72 ? 8 + Math.floor((r - 62) / 2) : Math.max(0, 13 - Math.floor((r - 72) * 0.75));
    const ridge = ['jungle_log', 'stripped_dark_oak_log', 'jungle_log', 'spruce_planks', 'stripped_spruce_log', 'jungle_log', 'dark_oak_planks'];
    for (let r = 25; r <= 88; r++) for (let dc = -half(r); dc <= half(r); dc++) setB(tc + dc, r, ridge[(((dc + 40) * 3 + Math.floor((r + dc) / 11)) % 7)], 'bg');
    // branches
    const limb = (x, y, dx, dy, n, w) => { for (let i = 0; i < n; i++) { const c = Math.round(x + dx * i), r = Math.round(y + dy * i), q = Math.max(0, Math.round(w * (1 - i / n))); for (let k = -q; k <= q; k++) setB(c, r + k, k % 2 ? 'stripped_dark_oak_log' : 'jungle_log', 'bg'); } };
    limb(tc - 9, 69, -1, 0.38, 36, 4); limb(tc + 9, 70, 0.95, 0.42, 34, 4); limb(tc - 8, 74, -0.55, 0.75, 30, 4); limb(tc + 7, 74, 0.5, 0.8, 34, 4); limb(tc + 16, 79, 0.25, 0.9, 18, 2); limb(tc - 1, 80, 0.02, 0.95, 24, 3);
    // platforms winding around the trunk
    [[36, 5, 1], [47, 6, -1], [59, 5, 1], [68, 7, -1]].forEach(([r, ov, s]) => {
      const w = half(r) + ov;
      for (let dc = -w; dc <= w; dc++) { const y = r + Math.round(s * dc / w * 2); setB(tc + dc, y, dc % 3 ? 'oak_planks' : 'bamboo_planks', 'bg'); setB(tc + dc, y + 1, Math.abs(dc) > half(r) - 1 || dc % 4 === 0 ? 'oak_trapdoor' : 0, 'deco'); if (Math.abs(dc) > half(r) && dc % 2 === 0) hang(tc + dc, y - 1, sInt(2, 5), true); }
    });
    // the door with its gable, and the windows
    for (let dc = -2; dc <= 2; dc++) for (let r = 25; r <= 29; r++) setB(tc + dc, r, Math.abs(dc) === 2 ? 'stripped_birch_log' : r < 28 && dc === 0 ? 'dark_oak_planks' : r < 28 ? 'spruce_planks' : 'birch_planks', 'bg');
    for (let i = 0; i < 4; i++) for (let dc = -3 + i; dc <= 3 - i; dc++) setB(tc + dc, 30 + i, 'oak_planks', 'bg');
    [[-7, 31], [6, 32], [-5, 41], [5, 42], [0, 53]].forEach(([dc, r]) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) setB(tc + dc + a, r + b, a && b ? 'birch_planks' : 'glass', 'bg'); if (night) setB(tc + dc, r, 'shroomlight', 'bg'); });
    // the big branch: a real walkway high above the jungle (used in chapter 6)
    if (o.branch) {
      const r = 72; W.branch = { c0: tc + 8, c1: tc + 62, r };
      for (let c = tc - 14; c <= tc + 62; c++) { setB(c, r, c % 7 ? 'jungle_log' : 'stripped_jungle_log'); setB(c, r - 1, 'stripped_dark_oak_log'); if (c < tc + 50) setB(c, r - 2, 'jungle_log'); W.tops[c] = r; }
      for (let c = tc + 12; c < tc + 60; c += 3) if (srnd() < 0.7) hang(c, r - 3, sInt(3, 12), true);
    }
    // the gear stash ("this basement area, which I think is my favourite part")
    for (let c = 78; c <= 94; c++) for (let r = 25; r <= 30; r++) setB(c, r, r === 30 || c === 78 || c === 94 ? 'stripped_jungle_log' : (r === 25 || r === 26) && c % 3 ? sPick(['barrel_side', 'barrel_side', 'shulker_box', 'orange_shulker_box', 'black_shulker_box']) : 'jungle_planks', 'bg');
    [81, 86, 91].forEach(c => setB(c, 29, 'lantern', 'deco'));
    W.stash = 86;
    // the dinner table on the deck
    for (let c = 129; c <= 143; c++) setB(c, 24, c % 3 ? 'oak_planks' : 'bamboo_planks');
    for (let c = 132; c <= 140; c++) setB(c, 25, 'spruce_planks', 'bg');
    G.props.push({ tex: 'i:cake', x: XC(136), y: rowY(25) + T32 / 2, w: 0.9, h: 0.9 }, { tex: 'i:bread', x: XC(133), y: rowY(25) + T32 / 2, w: 0.6, h: 0.6 }, { tex: 'i:cooked_beef', x: XC(139), y: rowY(25) + T32 / 2, w: 0.6, h: 0.6 });
    W.table = 136;
    // the arena, with the contraption that washes the cobwebs away
    for (let c = 154; c <= 208; c++) { setB(c, 24, c % 5 ? 'smooth_stone' : 'polished_andesite'); if (c % 6 === 0) for (let r = 25; r <= 28; r++) setB(c, r, r === 28 ? 'redstone_lamp_on' : 'stone_bricks', 'bg'); else setB(c, 25, sPick(['stone_bricks', 'mossy_stone_bricks']), 'bg'); }
    for (const c of [158, 172, 186, 200]) { setB(c, 29, 'dispenser_front', 'bg'); setB(c, 30, 'observer_front', 'bg'); }
    W.arena = [154, 208];
    bamboo(6, 26, 5, 13); bamboo(214, 236, 5, 13); bamboo(58, 74, 3, 9);
    // the jungle temple: the "pet house"
    for (let k = 0; k < 6; k++) for (let c = 30 + k; c <= 48 - k; c++) for (let r = 25 + k * 2; r < 27 + k * 2; r++) setB(c, r, (c > 37 && c < 41 && r < 28) ? 'black_concrete' : sPick(['mossy_cobblestone', 'cobblestone', 'mossy_cobblestone']), 'bg');
    W.temple = 39;
    if (o.eggHouse) { // eggchan's "pretty cool house": the farms and builds that earn a place to stay
      for (let c = 28; c <= 50; c++) { setB(c, W.tops[c], 'farmland'); setB(c, W.tops[c] + 1, c % 2 ? 'wheat_stage7' : 'wheat_stage2', 'deco'); }
      for (const c of [36, 42]) for (let r = 25; r <= 31; r++) setB(c, r, 'stripped_birch_log', 'bg');
      for (let c = 35; c <= 43; c++) setB(c, 32, 'birch_planks', 'bg'); [36, 42].forEach(c => setB(c, 33, 'lantern', 'deco'));
    }
    for (let c = 56; c < 212; c++) if (srnd() < 0.16 && !W.deco[idx(c, W.tops[c] + 1)] && c < 128) setB(c, W.tops[c] + 1, sPick(['jungle_short_grass', 'jungle_fern', 'jungle_short_grass']), 'deco');
  },
  // the base of the untrimmed: a small mafia hall in the woods
  outpost() {
    setWorld('outpost', 'overcast'); far('forest'); W.label = 'A mafia outpost'; W.bgShade = 'rgba(8,8,18,0.26)';
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.15, range: 1, surf: () => srnd() < 0.2 ? 'podzol_side' : 'grass_block_side', sub: 'dirt' });
    for (let c = 4; c < 236; c += sInt(5, 9)) if (c < 84 || c > 178) tree(c, W.tops[c], sPick(['oak', 'spruce', 'spruce']));
    flatten(88, 174, 24, 'grass_block_side', 'dirt');
    for (let c = 104; c <= 168; c++) setB(c, 24, c % 4 ? 'deepslate_tiles' : 'polished_basalt_side');
    mafiaHall(112, 49, 16);
    for (let c = 134; c <= 138; c++) for (let r = 25; r <= 30; r++) setB(c, r, r === 30 || c === 134 || c === 138 ? 'chiseled_deepslate' : 'black_concrete', 'bg');
    W.door = 136;
    for (let c = 144; c <= 158; c++) for (let r = 25; r <= 27; r++) if (srnd() < 0.75) setB(c, r, sPick(['barrel_side', 'barrel_side', 'shulker_box', 'iron_block', 'netherite_block']), 'bg');   // the vault
    W.vault = 151;
    for (let c = 106; c <= 168; c += 10) setB(c, 25, 'soul_lantern', 'deco');
    decorate(W.tops, 0, ['short_grass', 'fern', 'short_grass'], 0.14);
  },
  // the gold-level storehouse in the badlands
  mesa() {
    setWorld('mesa', 'day'); far('mesa'); W.label = 'The mesa storehouse'; W.bgShade = 'rgba(30,10,4,0.2)';
    const BAND = ['terracotta', 'orange_terracotta', 'terracotta', 'yellow_terracotta', 'orange_terracotta', 'brown_terracotta', 'terracotta', 'red_terracotta', 'white_terracotta', 'light_gray_terracotta', 'orange_terracotta', 'red_terracotta'];
    const band = r => BAND[((r % 12) + 12) % 12];
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.15, range: 1, surf: 'red_sand', sub: 'red_sand', subDepth: 1, deep: 'terracotta' });
    for (let c = 0; c < CFG.COLS; c++) for (let r = 2; r <= W.tops[c] - 2; r++) setB(c, r, band(r));
    // mesas behind: stepped, flat-topped, banded
    [[-6, 34, 30], [30, 26, 42], [62, 34, 26], [166, 30, 38], [196, 40, 50], [100, 70, 62]].forEach(([c0, w, h]) => {
      for (let c = c0; c < c0 + w; c++) { if (c < 0 || c >= CFG.COLS) continue; const e = Math.min(c - c0, c0 + w - 1 - c), top = 24 + (e < 2 ? h * 0.45 : e < 5 ? h * 0.75 : h) + (srnd() < 0.3 ? 1 : 0); for (let r = W.tops[c] + 1; r <= top; r++) setB(c, r, r >= top - 1 ? 'red_sand' : band(r + 3), 'bg'); }
    });
    // the storehouse, cut into the big mesa: a solid roof, the vault behind a secret door at the far end
    flatten(96, 186, 24, 'cut_red_sandstone', 'terracotta');
    for (let c = 104; c <= 184; c++) {
      setB(c, 24, c % 4 ? 'deepslate_tiles' : 'polished_basalt_side');
      for (let r = 25; r <= 36; r++) { const k = (c - 104) % 8; setB(c, r, k === 0 ? 'polished_basalt_side' : r === 36 ? 'polished_blackstone' : (r === 31 && k === 4) ? 'ochre_froglight_side' : r < 28 && k > 1 && k < 7 && srnd() < 0.55 ? sPick(['barrel_side', 'barrel_side', 'black_shulker_box', 'iron_block']) : r === 29 || r === 34 ? 'cut_red_sandstone' : sPick(['deepslate_bricks', 'deepslate_tiles', 'deepslate_bricks']), 'bg'); }
      for (let r = 37; r <= 39; r++) setB(c, r, r === 37 ? 'polished_blackstone_bricks' : r === 39 ? 'red_sand' : band(r));
    }
    for (let r = 25; r <= 39; r++) { setB(185, r, 'reinforced_deepslate_side'); setB(186, r, 'polished_blackstone_bricks'); }
    for (let c = 185; c <= 186; c++) W.tops[c] = 39;
    W.secret = 164;
    for (let r = 25; r <= 36; r++) { setB(W.secret, r, 'chiseled_deepslate'); setB(W.secret + 1, r, 'deepslate_bricks'); }
    for (let c = W.secret + 2; c <= 183; c++) for (let r = 25; r <= 31; r++) if (srnd() < 0.86) setB(c, r, sPick(['netherite_block', 'netherite_block', 'black_shulker_box', 'shulker_box', 'gold_block', 'barrel_side']), 'bg');
    for (const c of [138, 139, 140, 141]) for (let r = 25; r <= 35; r++) setB(c, r, 'lava', 'deco');                                                    // the lava falls
    for (let r = 25; r <= 36; r++) { setB(137, r, 'polished_blackstone_bricks', 'bg'); setB(142, r, 'polished_blackstone_bricks', 'bg'); }
    for (let c = 108; c < 184; c += 12) setB(c, 32, 'soul_lantern', 'deco');
    for (let c = 2; c < 96; c++) if (srnd() < 0.07) setB(c, W.tops[c] + 1, 'dead_bush', 'deco');
  },
  // a shulker farm: tiers of purpur and glass, shulker boxes, pistons and observers, with diamond blocks for a floor
  shulkerfarm() {
    setWorld('shulkerfarm', 'dusk'); far('hills'); W.label = 'A shulker farm'; W.bgShade = 'rgba(16,8,26,0.24)';
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.15, range: 1, surf: 'grass_block_side', sub: 'dirt' });
    for (let c = 4; c < 236; c += sInt(6, 10)) if (c < 84 || c > 164) tree(c, W.tops[c], 'oak');
    flatten(80, 168, 24, 'grass_block_side', 'dirt');
    for (let c = 98; c <= 150; c++) setB(c, 24, c % 5 ? 'purpur_block' : 'end_stone_bricks');
    for (let t = 0; t < 4; t++) {
      const y = 27 + t * 7, a = 98 + t * 4, z = 150 - t * 4;
      for (let c = a; c <= z; c++) {
        setB(c, y, 'purpur_block', 'bg'); setB(c, y + 1, c % 4 === 0 ? 'observer_front' : c % 4 === 2 ? 'piston_side' : 'purple_stained_glass', 'bg');
        for (let r = y + 2; r < y + 7; r++) setB(c, r, c === a || c === z || (c - a) % 9 === 0 ? 'purpur_pillar' : r === y + 2 && (c - a) % 3 === 1 ? 'purple_shulker_box' : srnd() < 0.25 ? 'glass' : 0, 'bg');
      }
    }
    for (let c = 98; c <= 150; c += 13) setB(c, 26, 'end_rod', 'deco');
    for (let c = 142; c <= 147; c++) for (let r = 25; r <= 26; r++) setB(c, r, 'diamond_block', 'bg');
    W.dia = 144;
    decorate(W.tops, 0, ['short_grass', 'poppy', 'dandelion'], 0.12);
  },
  // the hollowed ice mountain: jagged ridges of packed and blue ice with pale stone patches over a snowy plain, always seen at night
  ice() {
    setWorld('ice', 'night'); W.label = 'The ice mountain'; W.weather = 'snow'; W.bgShade = 'rgba(6,10,34,0.3)';
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.2, range: 1, surf: () => srnd() < 0.72 ? 'snow' : 'grass_block_snow', sub: 'dirt' });
    const m0 = 72, m1 = 228, len = m1 - m0; W.mountain = [m0, m1]; W.iceDoor = m0;
    const ridge = (c, r) => { const k = (c * 5 + Math.floor((r + c * 3) / 13)) % 9; if (r > 40 + 9 * Math.sin(c * 0.9) && r < 62 + 13 * Math.sin(c * 1.7 + 1) && Math.sin(c / 9 + 1) > 0.45 && srnd() < 0.8) return srnd() < 0.5 ? 'diorite' : 'calcite'; return k < 5 ? 'packed_ice' : k < 8 ? 'blue_ice' : 'packed_ice'; };
    flatten(50, m1, 24, 'snow', 'packed_ice');   // no step in front of the door: people pile up there
    const spires = [[0.16, 0.45, 9], [0.36, 0.78, 13], [0.55, 1, 20], [0.74, 0.7, 12], [0.9, 0.42, 9]];
    for (let c = m0; c <= m1; c++) {
      const f = (c - m0) / len; let out = 30;
      for (const [x, h, w] of spires) out = Math.max(out, 26 + 84 * h * Math.max(0, 1 - Math.abs(f - x) * 100 / (w * 1.35)));
      out = Math.min(116, Math.round(out + Math.sin(c * 1.7) * 2 + 10 * Math.sin(Math.PI * f)));
      const roof = Math.round(31 + 13 * Math.sin(Math.PI * Math.min(1, f * 1.02)) + 1.6 * Math.sin(c / 3.1));
      for (let r = 25; r < roof; r++) setB(c, r, ridge(c, r), 'bg');
      for (let r = roof; r <= Math.max(roof + 3, out); r++) setB(c, r, r >= out - 1 ? 'snow' : ridge(c, r));
      if (srnd() < 0.3) for (let i = 1; i <= sInt(1, 3); i++) setB(c, roof - i, 'packed_ice', 'bg');
      W.tops[c] = 24;
    }
    for (let r = 25; r <= 44; r++) for (let c = m1 - 2; c <= m1; c++) setB(c, r, 'packed_ice');
    // ice crags in front of it on the plain, some stone, spruce saplings and dirt ledges
    for (const [c, h] of [[18, 9], [40, 14], [57, 20]]) for (let dc = -4; dc <= 4; dc++) for (let r = 25; r < 25 + h - Math.abs(dc) * 2.4; r++) setB(c + dc, r, ridge(c + dc, r), 'bg');
    for (let c = 2; c < m0 - 8; c++) if (srnd() < 0.09) setB(c, W.tops[c] + 1, 'fern', 'deco');
    for (let c = 8; c < m0 - 14; c += sInt(12, 18)) tree(c, W.tops[c], 'spruce');
    // the civilization inside
    const hut = (c0, w, wall, trim, roof) => { for (let c = c0; c < c0 + w; c++) for (let r = 25; r < 30; r++) setB(c, r, c === c0 || c === c0 + w - 1 ? trim : r === 27 && (c - c0) % 3 === 2 ? 'glass' : (c === c0 + 2 && r < 28) ? 'dark_oak_planks' : wall, 'bg'); for (let i = 0; i <= Math.ceil(w / 2); i++) for (let c = c0 - 1 + i; c <= c0 + w - i; c++) setB(c, 30 + i, roof, 'bg'); setB(c0 + 1, 29, 'lantern', 'deco'); };
    hut(98, 9, 'spruce_planks', 'spruce_log', 'dark_oak_planks');        // Arcn
    hut(122, 9, 'snow', 'stripped_spruce_log', 'spruce_planks');         // LettuceK
    hut(172, 10, 'purpur_block', 'dark_oak_log', 'purple_concrete');     // loppezz
    hut(194, 9, 'packed_ice', 'spruce_log', 'spruce_planks');            // the empty one
    W.home = 198;
    // the snow golems, kept in line under dripstone; wheat; sweet berries; the tree with one rose
    for (let c = 136; c <= 148; c++) { setB(c, 24, 'snow'); if (c === 136 || c === 148) setB(c, 25, 'spruce_planks', 'bg'); }
    for (const c of [139, 142, 145]) G.props.push({ tex: 'x:snow_golem', x: XC(c), y: rowY(24) + T32 / 2, w: 0.75, h: 1.85, flip: c === 142 });
    for (let c = 110; c <= 118; c++) { setB(c, 24, 'farmland'); setB(c, 25, c % 3 ? 'wheat_stage7' : 'wheat_stage2', 'deco'); }
    for (let c = 184; c <= 190; c++) setB(c, 25, 'sweet_berry_bush_stage3', 'deco');
    W.berries = 187;
    tree(158, 24, 'spruce'); setB(160, 25, 'poppy', 'deco');
    for (let c = 90; c < 220; c += 14) setB(c, 25, 'lantern', 'deco');
    // the glacier where eggchan bunkers up
    for (let dc = -5; dc <= 5; dc++) for (let r = 25; r < 36 - Math.abs(dc) * 1.8; r++) setB(214 + dc, r, 'blue_ice', 'bg');
    W.glacier = 214;
  },
  // spawn in the mafia arc: birch and oak woods, dirt hills and a river, and behind them the enormous closed cylinder of obsidian around spawn
  cage() {
    setWorld('cage', 'day'); far('hills'); W.label = 'Spawn'; W.bgShade = 'rgba(8,8,20,0.12)';
    W.tops = ground(0, CFG.COLS - 1, { base: 25, amp: 0.35, range: 3, surf: () => srnd() < 0.2 ? 'coarse_dirt' : 'grass_block_side', sub: 'dirt' });
    const cc = 118, rx = 46;
    for (let c = cc - rx; c <= cc + rx; c++) {
      const e = Math.sqrt(Math.max(0, 1 - ((c - cc) / rx) ** 2)), top = Math.round(60 + 5 * e), seam = Math.abs(c - cc) % 16 === 0;
      for (let r = 24; r <= top; r++) setB(c, r, r >= top - 1 ? 'crying_obsidian' : seam || c > cc + 14 ? (srnd() < 0.5 ? 'obsidian' : 'black_concrete') : 'obsidian', 'bg');
    }
    // the dirt hills on the right
    for (let c = 176; c < 240; c++) { const h = Math.round(6 + 9 * Math.sin((c - 176) / 64 * Math.PI) + 2 * Math.sin(c / 4)); for (let r = 25; r < 25 + h; r++) setB(c, r, r === 24 + h ? 'grass_block_side' : srnd() < 0.3 ? 'coarse_dirt' : 'dirt', 'bg'); }
    for (let c = 6; c < 234; c += sInt(5, 9)) {
      if (Math.abs(c - 120) < 14 || (c > 150 && c < 164)) continue;
      const t = W.tops[c], birch = srnd() < 0.5, h = sInt(4, 7);
      for (let r = t + 1; r <= t + h; r++) setB(c, r, birch ? 'birch_log' : 'oak_log', 'bg');
      for (let dc = -2; dc <= 2; dc++) for (let dr = -1; dr <= 1; dr++) if (Math.abs(dc) + Math.abs(dr) < 3) setB(c + dc, t + h + dr, birch ? 'birch_leaves' : 'oak_leaves', 'bg');
    }
    flatten(106, 134, 25, 'grass_block_side', 'dirt'); flatten(150, 164, 25, 'stone_bricks', 'stone');
    for (let c = 152; c <= 162; c++) for (let r = 26; r <= 30; r++) setB(c, r, c === 152 || c === 162 ? 'oak_log' : r === 26 && c % 3 === 0 ? 'grindstone_side' : r === 28 && c % 3 === 1 ? 'glass' : 'birch_planks', 'bg');
    for (let i = 0; i <= 5; i++) for (let c = 151 + i; c <= 163 - i; c++) setB(c, 31 + i, 'spruce_planks', 'bg');
    W.anvil = 157;
    for (let c = 60; c <= 74; c++) { const t = Math.min(W.tops[59], W.tops[75]); for (let r = t - 1; r < 40; r++) setB(c, r, 0); setB(c, t - 1, 'sand'); setB(c, t, 'water', 'deco'); W.tops[c] = t - 1; }
    decorate(W.tops, 0, ['short_grass', 'poppy', 'dandelion', 'cornflower', 'short_grass'], 0.2);
  },
  // the Zam Empire after Wemmbu blew it up: broken walls of calcite and diorite in dark timber, slate roofs in heaps, the grey castle on its cliff,
  // black and gold balloons; underneath, the prison hallway where Zam once kept eggchan
  zam() {
    setWorld('zam', 'dusk'); W.label = 'The Zam Empire'; W.bgShade = 'rgba(24,12,10,0.24)';
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.3, range: 1, surf: () => sPick(['grass_block_side', 'gravel', 'cobbled_deepslate', 'coarse_dirt', 'stone']), sub: 'dirt' });
    const wreck = (c0, w, h) => {
      for (let c = c0; c < c0 + w; c++) { const lim = h * (0.35 + 0.65 * srnd()); for (let r = 25; r < 25 + h; r++) { if (r - 25 > lim) continue; setB(c, r, (c - c0) % 4 === 0 ? 'dark_oak_log' : (r - 25) % 4 === 3 ? 'stripped_dark_oak_log' : r === 27 && (c - c0) % 4 === 2 ? 'glass' : sPick(['calcite', 'calcite', 'diorite', 'white_terracotta']), 'bg'); } }
      for (let i = 0; i < 5; i++) for (let c = c0 - 1 + i; c <= c0 + w - i; c++) if (srnd() < 0.5) setB(c, 25 + h + i, sPick(['deepslate_tiles', 'cobbled_deepslate', 'blackstone']), 'bg');
    };
    for (let c = 8; c < 50; c += sInt(10, 13)) wreck(c, sInt(7, 9), sInt(5, 8));
    for (let c = 146; c < 228; c += sInt(10, 14)) wreck(c, sInt(7, 9), sInt(5, 8));
    // the castle
    for (let c = 56; c <= 118; c++) {
      const f = (c - 56) / 62, cliff = 25 + Math.round(9 * Math.sin(Math.PI * f) + srnd() * 2);
      for (let r = 25; r <= cliff; r++) setB(c, r, sPick(['deepslate', 'stone', 'andesite', 'cobbled_deepslate']), 'bg');
      const tower = [[62, 5, 18], [74, 7, 32], [90, 10, 46], [104, 6, 26], [113, 4, 14]].find(([a, w]) => Math.abs(c - a) <= w / 2);
      const bite = 0.6 + 0.4 * Math.min(1, Math.abs(Math.sin(c * 1.3)) + 0.45), h = (tower ? tower[2] : 9) * bite;                 // the blast took pieces out of it
      for (let r = cliff + 1; r <= cliff + h; r++) {
        if (srnd() < 0.05) continue; const y = r - cliff, k = tower ? c - tower[0] : c;
        const win = y % 8 > 3 && y % 8 < 7 && ((k % 4) + 4) % 4 === 1;
        setB(c, r, win ? 'black_concrete' : y % 8 === 0 ? 'stone_bricks' : sPick(['stone_bricks', 'polished_andesite', 'diorite', 'andesite', 'cracked_stone_bricks', 'diorite']), 'bg');
      }
      if (tower && bite > 0.8) { const roof = Math.max(0, Math.round((tower[1] / 2 + 1 - Math.abs(c - tower[0])) * 2.2)); for (let i = 1; i <= roof; i++) if (srnd() < 0.9) setB(c, Math.round(cliff + h) + i, 'deepslate_tiles', 'bg'); }
    }
    // hot-air balloons at the dock
    const balloon = (c, r, k) => { for (let dc = -k; dc <= k; dc++) for (let dr = -k; dr <= k * 1.2; dr++) if (dc * dc + dr * dr * (dr > 0 ? 0.75 : 1) <= k * k) setB(c + dc, r + dr, Math.abs(dr) <= Math.ceil(k * 0.45) && (Math.abs(dc) + Math.abs(dr)) % 3 === 0 ? 'yellow_wool' : 'black_wool', 'bg'); for (let i = 1; i < 4; i++) { setB(c - 2, r - k - i, 'iron_bars', 'deco'); setB(c + 2, r - k - i, 'iron_bars', 'deco'); } for (let dc = -2; dc <= 2; dc++) setB(c + dc, r - k - 4, 'barrel_side', 'bg'); };
    balloon(134, 58, 7); balloon(30, 66, 6); balloon(206, 72, 6);
    for (let c = 0; c < CFG.COLS; c++) if (srnd() < 0.3) setB(c, W.tops[c] + 1, sPick(['cobbled_deepslate', 'blackstone', 'gravel', 'calcite', 'deepslate_tiles']), 'bg');
    // stairs down to the prison hallway: it runs under the whole west side
    const s0 = 128, floor = 11; for (let c = s0; c <= 226; c++) { const d = Math.min(24 - floor, Math.max(0, c - s0)); const f = 24 - d; for (let r = f + 1; r <= Math.min(f + 7, 24); r++) { setB(c, r, 0); setB(c, r, r === f + 7 ? 'polished_blackstone_bricks' : 'deepslate_bricks', 'bg'); } setB(c, f, 'stone_bricks'); W.tops[c] = f; }
    for (let c = s0; c <= s0 + 7; c++) for (let r = 25; r < 32; r++) if (W.bg[idx(c, r)]) setB(c, r, 0, 'bg');
    for (let c = 148; c <= 222; c += 9) { for (let r = floor + 1; r <= floor + 5; r++) for (let k = 0; k < 5; k++) setB(c + k, r, 'iron_bars', 'deco'); setB(c - 2, floor + 4, 'soul_lantern', 'deco'); }
    for (let r = floor + 1; r <= 24; r++) setB(227, r, 'obsidian');
    W.prison = [142, 224]; W.prisonRow = floor; W.stash = 220;
    for (let c = 216; c <= 223; c++) for (let r = floor + 1; r <= floor + 5; r++) setB(c, r, c % 3 ? 'coal_block' : 'deepslate_bricks', 'bg');   // "the old ash room"
    for (let c = 216; c <= 223; c++) setB(c, floor + 2, 0, 'deco');
  },
  // the field where FlameFrags holds eggchan in a box
  field() {
    setWorld('field', 'day'); far('hills'); W.label = 'The coordinates'; W.bgShade = 'rgba(8,8,16,0.2)';
    W.tops = ground(0, CFG.COLS - 1, { base: 24, amp: 0.14, range: 1, surf: 'grass_block_side', sub: 'dirt' });
    flatten(80, 190, 24, 'grass_block_side', 'dirt');
    for (let c = 5; c < 235; c += sInt(9, 16)) if (c < 78 || c > 192) tree(c, W.tops[c], sPick(['oak', 'spruce']));
    const b0 = 150, b1 = 158; W.box = [b0, b1];
    for (let c = b0; c <= b1; c++) { setB(c, 24, 'cobblestone'); for (let r = 25; r <= 28; r++) setB(c, r, c === b0 || c === b1 ? 'obsidian' : 'cobblestone', 'bg'); setB(c, 29, 'cobblestone'); }
    for (let c = b0 + 2; c <= b1 - 2; c++) for (let r = 25; r <= 27; r++) setB(c, r, 'iron_bars', 'deco');
    setB(b0 + 4, 28, 'lantern', 'deco');
    decorate(W.tops, 0, ['short_grass', 'short_grass', 'poppy', 'dandelion', 'cornflower'], 0.24);
  },
});
