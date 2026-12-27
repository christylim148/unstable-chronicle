// ===== THE GROUND OF THE DUELS =====
// Eleven biomes of the real game: their blocks from the grass down to the deepslate, their plants and trees, their colours (Minecraft Wiki: "Biome", "Block colors", "Badlands", "Pale Garden").
// The ground is the same on both halves, column by column, mirrored at the point in the middle between the two fighters: nobody stands higher, and nobody has the shorter way out of a valley.
// Between two steps there is always room to land and to run. Trees, plants and the landscape behind are only to look at.
for (const b of ['birch', 'meadow', 'cherry', 'taiga', 'savanna', 'pale']) { reg('grass_' + b + '_side'); reg('grass_' + b + '_top'); }
for (const n of ['cherry_log', 'cherry_leaves', 'acacia_log', 'acacia_savanna_leaves', 'pale_oak_log', 'pale_oak_leaves', 'pale_moss_block', 'cactus_side', 'melon_side', 'birch_log', 'red_sandstone', 'granite', 'mossy_cobblestone', 'bush_birch', 'bush_meadow', 'bush_savanna']) if (BID[n] == null) reg(n);
for (const n of ['birch', 'meadow', 'cherry', 'taiga', 'savanna', 'pale'].flatMap(b => ['sgrass_' + b, 'tgrass_' + b + '_bottom', 'tgrass_' + b + '_top']).concat('taiga_fern taiga_large_fern_bottom taiga_large_fern_top short_dry_grass tall_dry_grass cactus_flower pale_hanging_moss pale_hanging_moss_tip closed_eyeblossom open_eyeblossom sweet_berry_bush_stage2 sweet_berry_bush_stage3 lily_of_the_valley petals_side wild_side snow_layer pale_carpet'.split(' '))) if (BID[n] == null) reg(n, { deco: true });

const BIOMES = [   // id, name, the block that stands for it (top, side)
  ['plains', 'Plains', 'grass_block_top', 'grass_block_side'], ['birch', 'Birch forest', 'grass_birch_top', 'grass_birch_side'], ['meadow', 'Meadow', 'grass_meadow_top', 'grass_meadow_side'], ['cherry', 'Cherry grove', 'cherry_leaves', 'cherry_log'],
  ['taiga', 'Taiga', 'podzol_top', 'podzol_side'], ['snowy', 'Snowy plains', 'snow', 'grass_block_snow'], ['savanna', 'Savanna', 'grass_savanna_top', 'grass_savanna_side'], ['jungle', 'Jungle', 'jungle_leaves', 'jungle_log'],
  ['desert', 'Desert', 'sand', 'sandstone'], ['badlands', 'Badlands', 'red_sand', 'orange_terracotta'], ['pale', 'Pale garden', 'pale_moss_block', 'pale_oak_log']];
const FIELDS = ['mix'].concat(BIOMES.map(b => b[0])), LANDS = ['hills', 'flat'];
// how the ground lies. lo, hi: rows below and above the middle; z: how long a hill is; run: columns between two steps; rim: how much the ground rises toward both ends
const LIE = { plains: { lo: -1, hi: 2, z: 19, run: 4 }, birch: { lo: -2, hi: 2, z: 15, run: 3 }, meadow: { lo: -2, hi: 3, z: 17, run: 3 }, cherry: { lo: -2, hi: 3, z: 14, run: 3 }, taiga: { lo: -2, hi: 2, z: 11, run: 3 }, snowy: { lo: -1, hi: 1, z: 22, run: 6 }, savanna: { lo: -1, hi: 1, z: 24, run: 7 },
  jungle: { lo: -2, hi: 2, z: 10, run: 3 }, desert: { lo: -2, hi: 3, z: 12, run: 3 }, badlands: { lo: -1, hi: 2, z: 16, run: 6, rim: 3 }, pale: { lo: -2, hi: 2, z: 14, run: 4 } };
const DUELMID = 119.5, DUELEND = 81;   // the middle between the two fighters (they stand on 112 and 127), and how far the field goes to each side
// what lies in the ground, from the top down
const BANDS = ['terracotta', 'orange_terracotta', 'orange_terracotta', 'terracotta', 'yellow_terracotta', 'terracotta', 'brown_terracotta', 'terracotta', 'red_terracotta', 'red_terracotta', 'terracotta', 'white_terracotta', 'light_gray_terracotta', 'terracotta', 'orange_terracotta', 'terracotta', 'terracotta', 'yellow_terracotta', 'terracotta', 'brown_terracotta'];
const SOIL = {
  plains: ['grass_block_side', 'dirt', 3], birch: ['grass_birch_side', 'dirt', 3], meadow: ['grass_meadow_side', 'dirt', 3], cherry: ['grass_cherry_side', 'dirt', 3], snowy: ['grass_block_snow', 'dirt', 3], savanna: ['grass_savanna_side', 'dirt', 3], jungle: ['jungle_grass_side', 'dirt', 3], desert: ['sand', 'sand', 3, 'sandstone', 5],
  taiga: ['grass_taiga_side', 'dirt', 3], pale: ['grass_pale_side', 'dirt', 3], badlands: ['red_sand', 'orange_terracotta', 3],
};
const MIXTOP = { taiga: (c, k) => vn98(c, 0, 5, k) > .56 ? (nz98(c, 1, k) > .8 ? 'coarse_dirt' : 'podzol_side') : 0, pale: (c, k) => vn98(c, 0, 6, k) > .42 ? 'pale_moss_block' : 0, savanna: (c, k) => vn98(c, 0, 5, k) > .83 ? 'coarse_dirt' : 0, meadow: () => 0 };
// what grows: [chance, plants of one block with their share, plants of two blocks with their share]
const GROW = {
  plains: [.6, { short_grass: 30, dandelion: 2, poppy: 2, azure_bluet: 2, oxeye_daisy: 2, cornflower: 2, red_tulip: 1, orange_tulip: 1, white_tulip: 1, pink_tulip: 1 }, { tall_grass: 7 }],
  birch: [.5, { sgrass_birch: 16, wild_side: 16, lily_of_the_valley: 3, dandelion: 2, poppy: 2 }, { tgrass_birch: 2, lilac: 2, rose_bush: 2, peony: 2 }],
  meadow: [.8, { sgrass_meadow: 26, dandelion: 3, cornflower: 3, azure_bluet: 3, oxeye_daisy: 3, allium: 3, poppy: 3, wild_side: 5 }, { tgrass_meadow: 9 }],
  cherry: [.78, { sgrass_cherry: 14, petals_side: 30 }, { tgrass_cherry: 3 }],
  taiga: [.46, { taiga_fern: 18, sgrass_taiga: 8, sweet_berry_bush_stage3: 3, sweet_berry_bush_stage2: 2, brown_mushroom: 2, red_mushroom: 1, dandelion: 1 }, { taiga_large_fern: 6 }],
  snowy: [.95, { snow_layer: 60 }, {}], savanna: [.72, { sgrass_savanna: 24, dandelion: 1, poppy: 1 }, { tgrass_savanna: 16 }],
  jungle: [.66, { jungle_short_grass: 24, jungle_fern: 9, poppy: 1, dandelion: 1 }, { large_fern: 0 }],
  desert: [.13, { dead_bush: 6, short_dry_grass: 7, tall_dry_grass: 3 }, {}], badlands: [.17, { dead_bush: 9, short_dry_grass: 6, tall_dry_grass: 3 }, {}],
  pale: [.55, { sgrass_pale: 9, pale_carpet: 26, closed_eyeblossom: 5 }, { tgrass_pale: 2 }],
};
// the trees: they stand behind everybody. put fills empty cells only
function duelTree(kind, c, r, rr) {
  const lay = (x, y, n) => { if (inGrid(x, y) && !W.grid[idx(x, y)] && !W.bg[idx(x, y)]) setB(x, y, n, 'bg'); }, blob = (x0, y0, w, h, n, holes) => { for (let y = -Math.ceil(h); y <= Math.ceil(h); y++) for (let x = -Math.ceil(w); x <= Math.ceil(w); x++) if ((x / (w + .35)) ** 2 + (y / (h + .3)) ** 2 <= 1 && !(holes && (x / w) ** 2 + (y / h) ** 2 > .75 && rr() < .16)) lay(x0 + x, y0 + y, n); };
  const trunk = (x, a, b, n) => { for (let y = a; y <= b; y++) lay(x, y, n); };
  if (kind === 'oak' || kind === 'birch' || kind === 'spruce') return grown(c, r, kind, kind === 'spruce' ? 5 + (rr() * 3 | 0) : 4 + (rr() * 3 | 0));
  if (kind === 'cherry') {   // a short trunk, arms that go out and up, wide pink clouds, and leaves that hang below them
    const h = 3 + (rr() * 2 | 0), L = 'cherry_leaves', G9 = 'cherry_log', two = rr() < .7, s = rr() < .5 ? 1 : -1; trunk(c, r + 1, r + h, G9); const arm = (d, n, up) => { for (let i = 1; i <= n; i++) lay(c + d * i, r + h, G9); trunk(c + d * n, r + h + 1, r + h + up, G9); blob(c + d * n, r + h + up + 1, 3.6, 1.5, L, 1); for (let x = -3; x <= 3; x++) if (rr() < .4) { lay(c + d * n + x, r + h + up - 1, L); if (rr() < .35) lay(c + d * n + x, r + h + up - 2, L); } };
    arm(s, 3, 2); if (two) arm(-s, 2 + (rr() * 2 | 0), 3 + (rr() * 2 | 0)); else { trunk(c, r + h + 1, r + h + 3, G9); blob(c - s, r + h + 4, 3.4, 1.5, L, 1); } return;
  }
  if (kind === 'acacia') {   // it leans, and its crowns are flat plates
    const L = 'acacia_savanna_leaves', G9 = 'acacia_log', s = rr() < .5 ? 1 : -1, h = 3 + (rr() * 2 | 0), n = 2 + (rr() * 2 | 0); trunk(c, r + 1, r + h, G9); let x = c, y = r + h; for (let i = 0; i < n; i++) { x += s; y++; lay(x, y, G9); } const plate = (x0, y0, w) => { for (let q = -w; q <= w; q++) lay(x0 + q, y0, L); for (let q = -w + 2; q <= w - 2; q++) lay(x0 + q, y0 + 1, L); }; plate(x, y + 1, 3);
    if (rr() < .75) { let a = c, b = r + h - 1; for (let i = 0; i < 2; i++) { a -= s; b++; lay(a, b, G9); } plate(a - s, b + 1, 2); } return;
  }
  if (kind === 'jungle') { const h = 9 + (rr() * 8 | 0), big = h > 13; trunk(c, r + 1, r + h, 'jungle_log'); if (big) trunk(c + 1, r + 1, r + h, 'jungle_log'); blob(c, r + h, 4, 1.4, 'jungle_leaves', 1); blob(c, r + h + 2, 2.4, 1, 'jungle_leaves', 1); if (big) blob(c + 3, r + (h * .6 | 0), 2, .8, 'jungle_leaves'); for (let i = 0; i < 7; i++) { const x = c - 4 + (rr() * 9 | 0), n = 2 + (rr() * 4 | 0); for (let y = 0; y < n; y++) { const q = idx(x, r + h - 2 - y); if (inGrid(x, r + h - 2 - y) && !W.bg[q] && !W.grid[q] && !W.deco[q]) setB(x, r + h - 2 - y, 'vine', 'deco'); } } return; }
  if (kind === 'jbush') { lay(c, r + 1, 'jungle_log'); blob(c, r + 1, 2.2, 1.2, 'jungle_leaves', 1); return; }
  if (kind === 'pale') { const h = 5 + (rr() * 3 | 0); trunk(c, r + 1, r + h, 'pale_oak_log'); trunk(c + 1, r + 1, r + h, 'pale_oak_log'); blob(c, r + h + 1, 3.6, 1.4, 'pale_oak_leaves', 1); blob(c + 1, r + h + 2, 2.6, 1.2, 'pale_oak_leaves', 1);
    for (let x = c - 4; x <= c + 5; x++) { let y = r + h + 2; while (y > r + 2 && !(W.bg[idx(x, y)] === BID.pale_oak_leaves && !W.bg[idx(x, y - 1)])) y--; if (y <= r + 2 || rr() < .45) continue; const n = 1 + (rr() * 3 | 0); for (let i = 1; i <= n; i++) if (y - i > r + 1 && !W.bg[idx(x, y - i)] && !W.deco[idx(x, y - i)]) setB(x, y - i, i === n ? 'pale_hanging_moss_tip' : 'pale_hanging_moss', 'deco'); } return; }
  if (kind === 'cactus') { const h = 1 + (rr() * 3 | 0); trunk(c, r + 1, r + h, 'cactus_side'); if (rr() < .3 && !W.deco[idx(c, r + h + 1)]) setB(c, r + h + 1, 'cactus_flower', 'deco'); return; }
  if (kind === 'rock') { const n = 'mossy_cobblestone'; for (let x = -1; x <= 1; x++) lay(c + x, r + 1, n); lay(c, r + 2, n); if (rr() < .6) lay(c + (rr() < .5 ? 1 : -1), r + 2, n); return; }
  if (kind === 'melon') { lay(c, r + 1, 'melon_side'); if (rr() < .5) lay(c + 2, r + 1, 'melon_side'); return; }
  if (kind === 'bamboo') { for (let q = 0; q < 2 + (rr() * 3 | 0); q++) { const h = 6 + (rr() * 6 | 0), x = c + q; for (let y = 1; y <= h; y++) if (!W.grid[idx(x, r + y)] && !W.bg[idx(x, r + y)] && !W.deco[idx(x, r + y)]) setB(x, r + y, y > h - 3 ? 'bamboo_leafy' : 'bamboo_stalks', 'deco'); } }
}
const TREES = { plains: [22, 40, ['oak']], birch: [4, 8, ['birch']], meadow: [30, 52, ['oak', 'birch']], cherry: [9, 14, ['cherry']], taiga: [4, 8, ['spruce', 'spruce', 'spruce', 'spruce', 'rock']], snowy: [18, 34, ['spruce']], savanna: [12, 22, ['acacia', 'acacia', 'acacia', 'oak']], jungle: [4, 8, ['jungle', 'jbush', 'jungle', 'bamboo', 'jbush', 'melon']], desert: [9, 20, ['cactus']], badlands: [18, 34, ['cactus']], pale: [6, 10, ['pale']] };

// ---------- the landscape behind: the same biome, far away ----------
const TREEB = {
  cherry(put, c, t, rr) { const h = 3 + (rr() * 2 | 0); for (let i = 1; i <= h; i++) put(c, t + i, 'cherry_log'); for (const [x, y, w] of [[-2, h + 1, 3], [2, h + 2, 3], [0, h + 3, 2]]) for (let q = -w; q <= w; q++) for (let i = 0; i < 2; i++) if (!(Math.abs(q) === w && i)) put(c + x + q, t + y + i, 'cherry_leaves'); },
  acacia(put, c, t, rr) { const s = rr() < .5 ? 1 : -1, h = 3 + (rr() * 2 | 0); for (let i = 1; i <= h; i++) put(c, t + i, 'acacia_log'); for (let i = 1; i <= 2; i++) put(c + s * i, t + h + i, 'acacia_log'); for (let q = -3; q <= 3; q++) put(c + s * 2 + q, t + h + 3, 'acacia_savanna_leaves'); for (let q = -1; q <= 1; q++) put(c + s * 2 + q, t + h + 4, 'acacia_savanna_leaves'); for (let q = -2; q <= 2; q++) put(c - s * 2 + q, t + h + 1, 'acacia_savanna_leaves'); },
  pale(put, c, t, rr) { const h = 5 + (rr() * 3 | 0); for (let i = 1; i <= h; i++) { put(c, t + i, 'pale_oak_log'); put(c + 1, t + i, 'pale_oak_log'); } for (let q = -3; q <= 4; q++) for (let i = 0; i < 3; i++) if (!(i === 2 && (q < -1 || q > 2))) put(c + q, t + h + i, 'pale_oak_leaves'); for (let q = -3; q <= 4; q += 2) for (let i = 1; i <= 1 + (rr() * 3 | 0); i++) put(c + q, t + h - i, 'pale_hanging_moss'); },
};
const bioLand = (put, cols, k, A, top, side, soil, z) => landF(put, cols, c => wavF(c, cols, A, k, z), (c, r, t) => r === t ? side : r > t - 3 ? (noi(c >> 1, r, 9) ? top : side) : slope(c, r, t, top, soil));
const mounts = (put, cols, rr, foot, snow) => { for (let c = 8; c < cols - 6; c += 19 + (rr() * 9 | 0)) { const h = 19 + (rr() * 15 | 0); for (let i = 0; i <= h; i++) { const q = Math.round((h - i) * .62 * (1 + .1 * Math.sin(i * 1.7 + c))); for (let x = -q; x <= q; x++) put(c + x, GNDF + i, i > h * snow + noi(c + x, 3, 4) ? 'snow' : i < foot + noi(c + x, 5, 4) ? 'grass_meadow_top' : noi(c + x, i, 11) === 0 ? 'andesite' : noi(c + x, i, 17) === 0 ? 'gravel' : 'stone'); } } };
Object.assign(SCNF, {
  bplains: { z: [.42, .62], gen(k, put, rr, cols) { const T = bioLand(put, cols, k ? 6 : 11, k ? 6 : 11, 'grass_block_top', 'grass_block_side', 'dirt'); for (let c = 3; c < cols - 3; c += k ? 17 + (rr() * 16 | 0) : 8 + (rr() * 12 | 0)) treeF.oak(put, c, T[c], rr); } },
  bbirch: { z: [.42, .62], gen(k, put, rr, cols) { const T = bioLand(put, cols, k, k ? 6 : 11, 'grass_birch_top', 'grass_birch_side', 'dirt'); for (let c = 2; c < cols - 2; c += 3 + (rr() * 4 | 0)) treeF.birch(put, c, T[c], rr); } },
  bmeadow: { z: [.42, .62], rows: 56, gen(k, put, rr, cols) { if (!k) mounts(put, cols, rr, 5, .5); const T = bioLand(put, cols, k, k ? 9 : 5, 'grass_meadow_top', 'grass_meadow_side', 'dirt'); if (k) for (let c = 9; c < cols - 3; c += 31) treeF.oak(put, c, T[c], rr); } },
  bcherry: { z: [.42, .62], rows: 56, gen(k, put, rr, cols) { if (!k) mounts(put, cols, rr, 8, .62); const T = bioLand(put, cols, k, k ? 9 : 7, 'grass_cherry_top', 'grass_cherry_side', 'dirt'); for (let c = 4; c < cols - 5; c += 9 + (rr() * 6 | 0)) TREEB.cherry(put, c, T[c], rr); } },
  btaiga: { z: [.4, .58], rows: 48, gen(k, put, rr, cols) { const T = bioLand(put, cols, k, k ? 8 : 14, 'grass_taiga_top', 'grass_taiga_side', 'dirt'); for (let c = 1; c < cols - 1; c += 3 + (rr() * 3 | 0)) treeF.spruce(put, c, T[c], rr); } },
  bsnow: { z: [.4, .58], rows: 48, gen(k, put, rr, cols) { const T = landF(put, cols, c => wavF(c, cols, k ? 5 : 12, k), (c, r, t) => r === t ? 'snow' : (t - r) % 7 === 5 ? 'grass_block_snow' : 'snow'); for (let c = 2; c < cols - 1; c += 9 + (rr() * 13 | 0)) treeF.spruce(put, c, T[c], rr); } },
  bsavanna: { z: [.42, .62], gen(k, put, rr, cols) { const T = landF(put, cols, c => k ? 1 + wavF(c, cols, 6, k) : 3 + 9 * Math.max(0, Math.min(1, 3 * Math.sin(c / cols * Math.PI * 4) - .6)), (c, r, t) => r === t ? 'grass_savanna_side' : r > t - 4 || k ? (noi(c >> 1, r, 7) ? 'grass_savanna_top' : 'coarse_dirt') : noi(c, r, 9) ? 'stone' : 'andesite'); for (let c = 5; c < cols - 5; c += 13 + (rr() * 9 | 0)) TREEB.acacia(put, c, T[c], rr); } },
  bdesert: { z: [.42, .62], rows: 44, gen(k, put, rr, cols) { const T = landF(put, cols, c => wavF(c, cols, k ? 6 : 10, k, 1), (c, r, t) => r > t - 5 ? 'sand' : 'sandstone'); for (let c = 6; c < cols - 3; c += 11 + (rr() * 13 | 0)) { const h = 1 + (rr() * 3 | 0); for (let i = 1; i <= h; i++) put(c, T[c] + i, 'cactus_side'); }
    if (!k) { const c0 = 52, t = Math.min(T[c0 - 10], T[c0 + 10], T[c0]); for (let i = 0; i <= 9; i++) for (let x = -(10 - i); x <= 10 - i; x++) put(c0 + x, t + 1 + i, 'sandstone'); for (const s of [-1, 1]) for (let x = 0; x < 3; x++) for (let i = 1; i <= 10; i++) put(c0 + s * 10 + x - 1, t + i, i > 6 && i < 9 && x === 1 ? 'orange_terracotta' : 'sandstone'); } } },
  bpale: { z: [.4, .58], rows: 46, gen(k, put, rr, cols) { const T = landF(put, cols, c => wavF(c, cols, k ? 6 : 11, k), (c, r, t) => r === t ? (noi(c >> 2, 1, 2) ? 'pale_moss_block' : 'grass_pale_side') : r > t - 3 ? 'pale_moss_block' : slope(c, r, t, 'grass_pale_top', 'dirt')); for (let c = 4; c < cols - 6; c += 7 + (rr() * 4 | 0)) TREEB.pale(put, c, T[c], rr); } },
});
const BACKB = { plains: ['bplains'], birch: ['bbirch'], meadow: ['bmeadow', { a: [.5, .24] }], cherry: ['bcherry', { a: [.5, .26] }], taiga: ['btaiga'], snowy: ['bsnow', { hz: '#cfdcec', a: [.5, .3] }], savanna: ['bsavanna', { hz: '#c9d6d2', a: [.5, .26] }], jungle: ['jungle', { hz: '#a9d3cf' }], desert: ['bdesert', { hz: '#dfe0cf', a: [.5, .24] }], badlands: ['mesa', { hz: '#dcc7b4', a: [.5, .26] }], pale: ['bpale', { hz: '#a5a29d', a: [.74, .5] }] };

const SHADEB = { taiga: 'rgba(132,168,186,.42)', birch: 'rgba(150,186,204,.34)', jungle: 'rgba(130,190,170,.36)', cherry: 'rgba(214,214,232,.34)', pale: 'rgba(150,150,150,.46)', snowy: 'rgba(190,206,226,.36)', savanna: 'rgba(196,202,176,.3)', desert: 'rgba(220,212,170,.2)', badlands: 'rgba(220,190,160,.2)' };

// ---------- the field itself ----------
const mix32 = (a, b) => { let t = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) + Math.imul(b + 1, 0xC2B2AE35) | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return (t ^ t >>> 14) >>> 0; };
// which biome a round is fought in: one after the other in an order that the match has drawn, none twice before all were there
function fieldOf(o) { if (BIOMES.some(b => b[0] === o.field)) return o.field; const L = BIOMES.map(b => b[0]); let s = mix32(o.seed, 7); for (let i = L.length - 1; i > 0; i--) { s = mix32(s, i); const j = s % (i + 1); [L[i], L[j]] = [L[j], L[i]]; } return L[(Math.max(1, o.round) - 1) % L.length]; }
// the height of every column on one side, from the middle outward. No step higher than one block, and never two of them close together
function lieOf(b, flat, k) {
  const H = [], S = LIE[b]; let h = 0, since = 99, want = S.run; for (let d = 0; d <= 130; d++) {
    const v = (vn98(d, 0, S.z, k) - .5) * 1.5 + (vn98(d, 0, S.z * .45, k + 5) - .5) * .5, u = clamp(v + .5, 0, 1), to = flat ? 0 : clamp(Math.round(S.lo + u * (S.hi - S.lo) + (S.rim || 0) * clamp((d - 30) / 45, 0, 1)), S.lo, S.hi + (S.rim || 0));
    if (d === 0) h = to; else if (to !== h && since >= want && !(d > 5 && d < 10)) { h += Math.sign(to - h); since = 0; want = S.run + (nz98(d, 3, k) * 3 | 0); } since++; H.push(h); }   // where a fighter starts there is no step
  return H;
}
function duelGround(o) {
  o = Object.assign({ field: 'mix', land: 'hills', seed: 1, round: 1 }, o); const b = fieldOf(o), k = mix32(o.seed, o.round * 31 + 3) % 991, B = BIOMES.find(q => q[0] === b); let s = mix32(o.seed, o.round * 17 + 11); const rr = () => (s = mix32(s, 13)) / 4294967296;
  setWorld('duel_' + b, b === 'pale' ? 'overcast' : 'day'); W.label = B[1]; W.field = b; W.bgShade = SHADEB[b] || 'rgba(120,160,190,.28)';   // trees stand in light haze, so that both fighters are clear to see in front of them
  const [bk, bo] = BACKB[b]; W.backdrop = scape(bk, bo); if (b === 'snowy' && rr() < .5) W.weather = 'snow';
  const H = lieOf(b, o.land === 'flat', k), base = 25, S = SOIL[b], T = [], C9 = CFG.COLS, bandAt = r => BANDS[(r + k) % BANDS.length], a = Math.ceil(DUELMID - DUELEND), z = Math.floor(DUELMID + DUELEND);
  for (let c = 0; c < C9; c++) {
    const d = Math.abs(c - DUELMID) - .5, wall = c < a || c > z, out = wall ? (c < a ? a - c : c - z) : 0;
    // both ends: a cliff, straight at first, then in steps
    const top = wall ? Math.min(62, base + H[DUELEND | 0] + 26 + Math.floor(out * .3 + 5 * vn98(out, 0, 6, k + 2))) : base + H[Math.round(d)]; T[c] = top;
    const mt = !wall && MIXTOP[b] && MIXTOP[b](c, k + 9) || S[0], soil = S[2] + (nz98(c >> 2, 2, k) > .6 ? 1 : 0);
    for (let r = 0; r <= top; r++) { const e = top - r; let id = r <= 1 ? 'bedrock' : e === 0 ? mt : e <= soil ? S[1] : S[3] && e <= soil + S[4] * (wall ? 5 : 1) ? S[3] : 'stone';
      if (b === 'badlands' && r > 1 && e > 0 && r > base - 13) id = wall || r > base - 1 ? (e <= 1 && !wall ? 'orange_terracotta' : bandAt(r)) : e <= 3 ? 'orange_terracotta' : bandAt(r);
      setB(c, r, id); }
  }
  geo98(k); W.protect = (c, r) => r < 22 || c < a || c > z; W.tops = T;
  // trees first, then what grows between them
  const [t0, t1, TK] = TREES[b]; for (let c = 4 + (rr() * t0 | 0); c < C9 - 4; c += t0 + (rr() * (t1 - t0 + 1) | 0)) if (Math.abs(T[c] - T[c + 1]) < 2 && !(c > a - 6 && c < a + 3) && !(c > z - 3 && c < z + 6)) duelTree(TK[rr() * TK.length | 0], c, T[c], rr);
  const [p, ONE, TWO] = GROW[b], P1 = Object.entries(ONE), P2 = Object.entries(TWO), sum = L => L.reduce((n, q) => n + q[1], 0), s1 = sum(P1), s2 = sum(P2), take = (L, n) => { let u = rr() * n; for (const q of L) if ((u -= q[1]) <= 0) return q[0]; return L[0][0]; };
  let last = null; for (let c = 0; c < C9; c++) { const r = T[c] + 1, free = y => inGrid(c, y) && !W.grid[idx(c, y)] && !W.deco[idx(c, y)] && !W.bg[idx(c, y)]; if (!free(r)) continue; if (rr() > p * (b === 'snowy' ? 1 : .55 + .9 * vn98(c, 0, 8, k + 21))) { last = null; continue; }
    const pod = BL[W.grid[idx(c, T[c])]].name; if (rr() < s2 / (s1 + s2) && free(r + 1)) { const n = take(P2, s2); setB(c, r, n + '_bottom', 'deco'); setB(c, r + 1, n + '_top', 'deco'); } else { const n = last && rr() < .45 ? last : take(P1, s1); last = /grass|fern|snow|carpet/.test(n) ? null : n; if (n === 'pale_carpet' && pod === 'pale_moss_block') continue; if (n === 'petals_side' || rr() < 2) setB(c, r, n, 'deco'); } }
  if (b === 'snowy') for (let c = 2; c < C9 - 2; c++) { const i = idx(c, T[c] + 1); if (W.deco[i] === BID.snow_layer && T[c] !== T[c - 1] && rr() < .3) W.deco[i] = 0; }
  return b;
}
// the settings of a match, cleaned
const fieldClean = v => FIELDS.includes(v) ? v : 'mix', landClean = v => LANDS.includes(v) ? v : 'hills';
