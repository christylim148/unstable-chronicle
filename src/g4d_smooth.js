// ===== SMOOTH AND LIGHT: every picture between two steps of the game, nothing painted that nobody can see, and the motion blur of high graphics =====
// The game works in 60 steps a second; a screen may show 60, 144 or 240 pictures. SM says where between two steps this picture stands.
// al: 0 the step before, 1 the last step. ft: the same as a running time, in steps. pa: for particles, which only move every other step. step: how many steps have gone by since the last picture
const SM = { al: 1, ft: 0, pa: 1, step: 1, k: 0, shT: -1, sh: [0, 0] };
const smAt = (p, k) => p['p' + k] + (p[k] - p['p' + k]) * SM.al, smEase = k => SM.step === 1 ? k : 1 - Math.pow(1 - k, clamp(SM.step, 0, 6));
function smSet(alpha) { SM.al = alpha; SM.ft = G.tick - 1 + alpha; SM.pa = window.__PA || ((G.tick & 1) + alpha) / 2; }
// after a great hit only every third step is taken: the pictures in between glide on instead of standing still twice
const smAlpha = f => FUN.slow > 0 || SM.k ? Math.min(1, (SM.k + f) / (SM.k + (FUN.slow % 3 || 3))) : f;
// the shaking: one push for each step, not for each picture, so that it is as strong on every screen
function smShake(n) { if (SM.shT !== G.tick) { SM.shT = G.tick; SM.sh = [rnd() - .5, rnd() - .5]; } return [SM.sh[0] * n, SM.sh[1] * n]; }

// ---------- what the ground hides ----------
// From this height down the whole picture is covered by solid blocks, so sky and landscape need not be painted there. The picture stays the same, dot by dot
const FULL = { map: null, m: null, px: null };
function fullTile(id) {
  if (FULL.map !== R.map) { FULL.map = R.map; FULL.m = new Map(); const c = document.createElement('canvas'); c.width = R.atlas.width; c.height = R.atlas.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(R.atlas, 0, 0); FULL.g = g; }
  let v = FULL.m.get(id); if (v !== undefined) return v; const m = R.map[BL[id].tex]; v = !!m && stillOf(id, 0) === 1; if (v) { const d = FULL.g.getImageData(m[0], m[1], m[2], m[3]).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 255) { v = false; break; } } FULL.m.set(id, v); return v;
}
function groundCut(c0, c1, r0, r1) {
  while (c0 < c1 && cellX(c0 + 1) <= 0) c0++; while (c1 > c0 && cellX(c1) >= R.W) c1--; if (c1 < c0 || cellX(c0) > 0 || cellX(c1 + 1) < R.W || cellYb(r0) < R.H) return R.H;
  let y = R.H; for (let r = r0; r <= r1; r++) { const o = r * CFG.COLS; for (let c = c0; c <= c1; c++) { const a = W.grid[o + c], b = a || W.bg[o + c]; if (!b || !fullTile(b)) return y; } y = Math.min(y, cellYb(r + 1)); if (y <= 0) return 0; } return y;
}

// ---------- motion blur: only what is really fast, and only behind it. Whoever moves stays sharp ----------
const hiGfx = () => G.settings.gfx === 'high' && G.mode !== 'boot';
// how he has moved, a little smoothed: it is there at once and fades within a few steps, so after a landing the way down is seen for a moment
function smTrail(p, lo, hi, len) {
  let vx = p.x - p.px, vy = p.y - p.py; if (VS.live && !vx && !vy) { vx = (p.vx || 0) + (p.kvx || 0); vy = p.grounded ? 0 : p.vy || 0; } if (Math.abs(vx) + Math.abs(vy) > 60) vx = vy = 0;   // from one place to another (a pearl): no line between them
  const T = p.tr9 || (p.tr9 = [vx, vy, SM.ft]), d = SM.ft - T[2]; if (d < 0 || d > 12) { T[0] = vx; T[1] = vy; } else if (d > 0) { const k = 1 - Math.pow(Math.hypot(vx, vy) > Math.hypot(T[0], T[1]) ? .3 : .62, d); T[0] += (vx - T[0]) * k; T[1] += (vy - T[1]) * k; } T[2] = SM.ft;
  const v = Math.hypot(T[0], T[1]), f = clamp((v - lo) / (hi - lo), 0, 1); return f > .02 ? [-T[0] * f * len * R.s, T[1] * f * len * R.s, f] : null;
}
// many faint copies on the way he came; fn paints one. Close enough to each other that no single one is seen
function smBlur(t, peak, gap, fn) {
  if (!t) return; const g = R.g, n = clamp(Math.ceil(Math.hypot(t[0], t[1]) / (gap * R.s)), 2, 30), a0 = g.globalAlpha, a = (1 - Math.pow(1 - peak * Math.min(1, .35 + t[2]), 1 / n)) * a0;
  for (let i = n; i > 0; i--) { g.save(); g.translate(t[0] * i / n, t[1] * i / n); g.globalAlpha = a; fn(); g.restore(); } g.globalAlpha = a0;
}
// a weapon that is swung: the same copies along the arc, fading toward where it came from. sw: how many degrees back
function smSwing(m, len, ang, sw) {
  const g = R.g, n = clamp(Math.ceil(Math.abs(sw) * D2R * len * .8 / (2.4 * R.s)), 3, 28), a0 = g.globalAlpha;
  for (let i = n; i > 0; i--) { g.save(); g.globalAlpha = a0 * .36 * Math.pow(1 - (i - .5) / n, 1.15); g.rotate((-(ang + sw * i / n) + 45) * D2R); g.drawImage(R.atlas, m[0], m[1], m[2], m[3], -len * .18, -len * .82, len, len); g.restore(); }
}
// pearls, charges, arrows, skulls, falling TNT
const SMTEX = { wc: ['i:wind_charge', 18], tnt: ['b:tnt_side', 32], skull: ['x:wither_skull', 16], arrow: ['i:arrow', 18], bullet: null };
function smProj(q, x, y) {
  const K = q.k in SMTEX ? SMTEX[q.k] : ['i:ender_pearl', 16]; if (!K) return; let vx = q.x - q.px, vy = q.y - q.py; if (!vx && !vy) { vx = q.vx || 0; vy = q.vy || 0; } const v = Math.hypot(vx, vy); if (v < 6 || v > 90) return;
  const f = clamp((v - 6) / 7, 0, 1), w = K[1] * R.s, len = Math.min(3, 60 / v) * f * R.s, rot = q.k === 'wc' ? SM.ft * .25 : q.k === 'arrow' ? -Math.atan2(q.vy, q.vx) + Math.PI / 4 : q.k === 'skull' ? -Math.atan2(q.vy, q.vx) - Math.PI / 2 : 0, tex = q.k === 'arrow' && q.slow ? 'i:slow_arrow' : q.k === 'skull' && q.blue ? 'x:wither_skull_blue' : K[0];
  smBlur([-vx * len, vy * len, f], .55, 2.2, () => spr(tex, x - w / 2, y - w / 2, w, w, rot ? { rot } : null));
}
// flying crumbs: three fainter ones behind
function smBit(q, x, y, w) { const g = R.g, a = g.globalAlpha, dx = (q.ox - q.x) * R.s * .3, dy = (q.y - q.oy) * R.s * .3, m = q.sub ? R.map[q.tex] : null; for (let i = 3; i > 0; i--) { g.globalAlpha = a * (.44 - i * .1); const X = x + dx * i - w / 2, Y = y + dy * i - w / 2; if (q.sub) { if (m) g.drawImage(R.atlas, m[0] + 4, m[1] + 4, 4, 4, X, Y, w, w); } else if (q.tint) { if (R.map[q.tex]) g.drawImage(tinted(q.tex, q.tint), X, Y, w, w); } else spr(q.tex, X, Y, w, w); } g.globalAlpha = a; }
