// ===== THE WORLD IN FEW STROKES =====
// The ground, the walls behind it and everything that stands still are painted once, 8 x 8 blocks at a time, at the full size of the screen's pixels. After that
// these pieces are only moved. The camera stands on whole pixels, so a piece looks exactly like its blocks painted one by one (tools/testkit/same.js compares them).
// A piece is painted again when one of its blocks changes; that is found by looking, nobody has to report it. Moving blocks (water, fire, portals) are painted fresh.
// While the camera zooms the pieces have no lasting size. Then small ones are used, 16 dots for a block like the textures themselves, and drawn as large as they are needed:
// a hundred pictures instead of thousands of blocks. When the zoom has come to rest the full-size pieces are made, a few in each picture.
const FW = { N: 8, m: new Map(), pool: [], s: 0, same: 0, f: 0, still: null, map: null, max: 3, sm: new Map(), smap: null, ssh: null };
const cellX = c => Math.round(SX(X0)) + Math.round(c * T32 * R.s), cellYb = r => Math.round(SY(Y0)) - Math.round(r * T32 * R.s);   // left edge of a column, lower edge of a row
// does this block stand still? 1 yes, 2 no
function stillOf(id, deco) {
  if (FW.map !== R.map) { FW.still = [new Map(), new Map()]; FW.map = R.map; } const S = FW.still[deco]; let v = S.get(id); if (v) return v;
  const d = BL[id], m = R.map[d.tex]; v = d.endportal || deco && (d.anim || d.name === 'water') || m && m.length > 4 ? 2 : 1; S.set(id, v); return v;
}
// the blocks of a rectangle: walls behind, their shade, ground and decoration, edges. ox, oy: where the picture's corner is. Shade and edges go in runs
function paintCells(g, c0, c1, r0, r1, ox, oy, skip, small) {
  const s = R.s, COLS = CFG.COLS, G0 = R.g, xs = [], ys = []; for (let c = c0; c <= c1 + 1; c++) xs.push(small ? (c - c0) * 16 : cellX(c) - ox); for (let r = r0; r <= r1 + 1; r++) ys.push(small ? (r1 + 1 - r) * 16 : cellYb(r) - oy); R.g = g;
  const X = c => xs[c - c0], Y = r => ys[r - r0], tile = (tex, c, r) => spr(tex, X(c), Y(r + 1), X(c + 1) - X(c), Y(r) - Y(r + 1)), off = i => skip && (W.bg[i] && !W.grid[i] && stillOf(W.bg[i], 0) === 2);
  for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) { const i = r * COLS + c, b = W.bg[i]; if (b && !W.grid[i] && !off(i)) tile(BL[b].tex, c, r); }
  g.fillStyle = W.bgShade || 'rgba(8,6,16,0.42)';
  for (let c = c0; c <= c1; c++) { let a = -1; for (let r = r0; r <= r1 + 1; r++) { const i = r * COLS + c, on = r <= r1 && W.bg[i] && !W.grid[i] && !off(i); if (on) { if (a < 0) a = r; } else if (a >= 0) { g.fillRect(X(c), Y(r), X(c + 1) - X(c), Y(a) - Y(r)); a = -1; } } }
  for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) { const i = r * COLS + c, id = W.grid[i]; if (id) { if (!skip || stillOf(id, 0) === 1) tile(BL[id].tex, c, r); } else { const d = W.deco[i]; if (d && (skip ? stillOf(d, 1) === 1 && !off(i) : true)) { if (skip) tile(BL[d].tex, c, r); else decoCell(g, c, r, d); } } }
  // edges: lit from above, dark sides and underside, so that ground never melts into the backdrop
  const e = small ? 1 : Math.max(1, Math.round(2.2 * s)), mov = i => skip && stillOf(W.grid[i], 0) === 2;
  for (let r = r0; r <= r1; r++) { let a = -1; for (let c = c0; c <= c1 + 1; c++) { const i = r * COLS + c, t = c <= c1 && W.grid[i] && !mov(i) && !solidAt(c, r + 1); if (t) { if (a < 0) a = c; } else if (a >= 0) { g.fillStyle = 'rgba(255,246,220,.30)'; g.fillRect(X(a), Y(r + 1), X(c) - X(a), e); g.fillStyle = 'rgba(0,0,0,.20)'; g.fillRect(X(a), Y(r + 1) + e, X(c) - X(a), e); a = -1; } } }
  g.fillStyle = 'rgba(0,0,0,.30)';
  for (let c = c0; c <= c1; c++) { let a = -1, b = -1; for (let r = r0; r <= r1 + 1; r++) { const i = r * COLS + c, on = r <= r1 && W.grid[i] && !mov(i), l = on && c > 0 && !solidAt(c - 1, r), q = on && c < COLS - 1 && !solidAt(c + 1, r); if (l) { if (a < 0) a = r; } else if (a >= 0) { g.fillRect(X(c), Y(r), e, Y(a) - Y(r)); a = -1; } if (q) { if (b < 0) b = r; } else if (b >= 0) { g.fillRect(X(c + 1) - e, Y(r), e, Y(b) - Y(r)); b = -1; } } }
  for (let r = Math.max(1, r0); r <= r1; r++) { let a = -1; for (let c = c0; c <= c1 + 1; c++) { const i = r * COLS + c, u = c <= c1 && W.grid[i] && !mov(i) && !solidAt(c, r - 1); if (u) { if (a < 0) a = c; } else if (a >= 0) { g.fillRect(X(a), Y(r) - e, X(c) - X(a), e); a = -1; } } }
  R.g = G0;
}
function decoCell(g, c, r, d) {
  const x = cellX(c), y = cellYb(r + 1), w = cellX(c + 1) - x, h = cellYb(r) - y, df = BL[d];
  if (df.endportal) { g.fillStyle = '#050310'; g.fillRect(x, y, w, h); if (R.portalTex) { const pw = R.portalTex.width, o = ((G.tick >> 1) + c * 16) % (pw - 16), o2 = (r * 16 + (G.tick >> 2)) % (R.portalTex.height - 16); g.globalAlpha = 0.9; g.drawImage(R.portalTex, o, o2, 16, 16, x, y, w, h); g.globalAlpha = 1; } }
  else { if (df.name === 'water' && W.bg[idx(c, r)]) g.globalAlpha = 0.6; spr(df.anim ? df.frames + (G.tick >> (df.slow || 2)) % df.anim : df.tex, x, y, w, h); g.globalAlpha = 1; }
}
// what stands in a piece (and one block around it, for the edges): has anything changed since it was painted?
function pieceLook(q, ca, cb, ra, rb) {
  const COLS = CFG.COLS, ROWS = CFG.ROWS, I = q.id; let j = 0, dirty = false;
  for (let c = ca - 1; c <= cb + 1; c++) for (let r = ra - 1; r <= rb + 1; r++, j++) { let v = 0; if (c >= 0 && c < COLS && r >= 0 && r < ROWS) { const i = r * COLS + c; v = c >= ca && c <= cb && r >= ra && r <= rb ? W.grid[i] ? W.grid[i] + 1 : -1 - W.bg[i] - W.deco[i] * 4096 : W.grid[i] ? 1 : 0; } if (I[j] !== v) { I[j] = v; dirty = true; } }
  if (dirty) { q.any = false; q.mv.length = 0; for (let c = ca; c <= cb; c++) for (let r = ra; r <= rb; r++) { const i = r * COLS + c, gr = W.grid[i], bg = W.bg[i], d = W.deco[i]; if (gr || bg || d) q.any = true; if (gr ? stillOf(gr, 0) === 2 : bg && stillOf(bg, 0) === 2 || d && stillOf(d, 1) === 2) q.mv.push(c, r); } }
  return dirty;
}
const pieceNew = () => ({ cv: null, id: new Int32Array((FW.N + 2) * (FW.N + 2)), n: 0, mv: [], any: false, todo: true });
function pieceCv(q, w, h) { if (!q.cv) { q.cv = FW.pool.pop() || document.createElement('canvas'); q.g = q.cv.getContext('2d'); } if (q.cv.width !== w || q.cv.height !== h) { q.cv.width = w; q.cv.height = h; } else q.g.clearRect(0, 0, w, h); q.g.imageSmoothingEnabled = false; }
// the small piece, drawn at the size of the moment
function drawSmall(g, k, ca, cb, ra, rb) {
  let q = FW.sm.get(k); if (!q) FW.sm.set(k, q = pieceNew()); if (pieceLook(q, ca, cb, ra, rb)) q.todo = true;
  if (q.todo) { q.todo = false; if (q.any) { if (!q.cv) { q.cv = document.createElement('canvas'); q.cv.width = (cb - ca + 1) * 16; q.cv.height = (rb - ra + 1) * 16; q.g = q.cv.getContext('2d'); } else q.g.clearRect(0, 0, q.cv.width, q.cv.height); q.g.imageSmoothingEnabled = false; paintCells(q.g, ca, cb, ra, rb, 0, 0, true, true); } }
  if (q.any) { const x = cellX(ca), y = cellYb(rb + 1); g.drawImage(q.cv, x, y, cellX(cb + 1) - x, cellYb(ra) - y); } return q.mv;
}
function drawBlocks(g, c0, c1, r0, r1) {
  if (c1 < c0 || r1 < r0) return; const s = R.s; FW.f++; if (FW.s === s && FW.sh === W.bgShade) FW.same++; else { FW.s = s; FW.sh = W.bgShade; FW.same = 0; for (const q of FW.m.values()) if (q.cv) FW.pool.push(q.cv); FW.m.clear(); if (FW.pool.length > 48) FW.pool.length = 48; }
  if (R.slow) { paintCells(g, c0, c1, r0, r1, 0, 0, false); return; } if (FW.smap !== R.map || FW.ssh !== W.bgShade) { FW.smap = R.map; FW.ssh = W.bgShade; FW.sm.clear(); }
  const N = FW.N, COLS = CFG.COLS, ROWS = CFG.ROWS, A = Math.floor(c0 / N), B = Math.floor(c1 / N), C = Math.floor(r0 / N), D = Math.floor(r1 / N), mv = [], rest = FW.same >= 4; let made = 0;
  for (let a = A; a <= B; a++) for (let b = C; b <= D; b++) {
    const k = a * 100 + b, ca = a * N, cb = Math.min(COLS, ca + N) - 1, ra = b * N, rb = Math.min(ROWS, ra + N) - 1; let M = null;
    if (rest) {
      let q = FW.m.get(k); if (!q) FW.m.set(k, q = pieceNew()); q.n = FW.f; if (pieceLook(q, ca, cb, ra, rb)) q.todo = true;
      if (q.todo && made < FW.max) { q.todo = false; const x = cellX(ca), y = cellYb(rb + 1), w = cellX(cb + 1) - x, h = cellYb(ra) - y; if (q.any && w > 0 && h > 0) { made++; pieceCv(q, w, h); paintCells(q.g, ca, cb, ra, rb, x, y, true); } }
      if (!q.todo) { if (q.any) g.drawImage(q.cv, cellX(ca), cellYb(rb + 1)); M = q.mv; }
    }
    if (!M) M = drawSmall(g, k, ca, cb, ra, rb); for (let i = 0; i < M.length; i += 2) mv.push(M[i], M[i + 1]);
  }
  for (let i = 0; i < mv.length; i += 2) { const c = mv[i], r = mv[i + 1]; if (c < c0 || c > c1 || r < r0 || r > r1) continue; const j = r * COLS + c; if (W.grid[j] || W.bg[j] && stillOf(W.bg[j], 0) === 2) paintCells(g, c, c, r, r, 0, 0, false); else decoCell(g, c, r, W.deco[j]); }
  if (FW.f % 60 === 0) for (const [k, q] of FW.m) if (FW.f - q.n > 90) { if (q.cv && FW.pool.length < 48) FW.pool.push(q.cv); FW.m.delete(k); }
}
