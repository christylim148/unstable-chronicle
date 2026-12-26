// ===== WORLDS OF FLAMEFRAGS 18: 1000 LAWMEN =====
// The battlefield with the giant knight, the old railway and the LAW's city are the ones of Wemmbu's episode 31 and FlameFrags 16. New: the inside of the maze they wall him into (blocks of all kinds, placed in a hurry) and the hole in the deepslate. Neither has a picture: ours.
['cobblestone', 'cobbled_deepslate', 'deepslate', 'deepslate_tiles', 'tuff', 'dirt', 'oak_planks', 'obsidian', 'stone', 'netherrack', 'end_stone', 'gravel', 'magma', 'torch', 'cobweb'].forEach(n => { if (BID[n] == null) reg(n, /torch|web/.test(n) ? { deco: true } : undefined); });
Object.assign(WORLDS, {
  // walls: two thick, to be dug through
  maz18() {
    setWorld('maz18', 'end'); W.label = 'The impenetrable maze'; W.bgShade = 'rgba(10,8,14,.3)'; W.protect = () => true; W.tops = Array(CFG.COLS).fill(24); const P = ['cobblestone', 'cobblestone', 'cobbled_deepslate', 'dirt', 'oak_planks', 'obsidian', 'netherrack', 'end_stone', 'stone'], p = () => P[srnd() * P.length | 0]; for (let c = 0; c < CFG.COLS; c++) for (let r = 0; r <= 60; r++) { const inn = c > 60 && c < 184 && r > 24 && r < 31; setB(c, r, inn ? 0 : p()); if (inn) setB(c, r, srnd() < .5 ? 'cobbled_deepslate' : 'stone', 'bg'); } W.wal18 = [82, 102, 124, 146, 166]; for (const c of W.wal18) for (let r = 25; r < 31; r++) for (const x of [c, c + 1]) setB(x, r, p()); for (let c = 68; c < 182; c += 13) { setB(c, 28, 'torch', 'deco'); glow3(c, 28, 1, 1.5); }
  },
  hol18() {
    setWorld('hol18', 'end'); W.label = 'A hole in the deepslate'; W.dark = true; W.lights = []; W.protect = () => true; W.tops = []; for (let c = 0; c < CFG.COLS; c++) { W.tops.push(c < 100 ? 24 : c < 150 ? 24 - Math.round((c - 100) / 7) : 17); } smoothT17(W.tops); for (let c = 0; c < CFG.COLS; c++) { const t = W.tops[c], hi = t + 6 + Math.round(1.4 * Math.sin(c / 5)); for (let r = 0; r <= 60; r++) { const inn = c > 60 && c < 178 && r > t && r < hi; setB(c, r, inn ? 0 : srnd() < .72 ? 'deepslate' : srnd() < .6 ? 'cobbled_deepslate' : 'tuff'); if (inn) setB(c, r, srnd() < .8 ? 'deepslate' : 'tuff', 'bg'); } } for (const c of [64, 84, 108, 132, 156, 172]) { setB(c, W.tops[c] + 1, 'torch', 'deco'); glow3(c, W.tops[c] + 2, 1, 2.2); W.lights.push([c, W.tops[c] + 2, 6]); } W.dark = false;
  },
});
