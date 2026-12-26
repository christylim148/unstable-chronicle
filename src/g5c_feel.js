// ===== FEEL: what a playtest of episode 1 asked for. Key names you can read, more room to use things, no cheap falls, how many totems are left, who is watching =====
// ---------- key names: drawn as key caps in a plain font. In the pixel font an S looks like a 5 ----------
const KEYM = '\u0001', keyMark = t => KEYM + t + KEYM, plainKeys = t => t.split(KEYM).join('');
const BAND = { g: '#86e67d', y: '#ffd23f', r: '#ff6f5c' };
const useMark = () => G.touch ? 'Attack:' : keyMark(keyName(G.keys.use));
const capFont = () => `500 ${Math.round((R.fpx || 1) * 9)}px Rubik,system-ui,sans-serif`;
function richParts(t) {
  const g = R.g, f = g.font, d = R.fpx || 1; let w = 0; const L = t.split(KEYM).map((q, i) => { if (!q) return null; if (i % 2) { g.font = capFont(); const k = { cap: q, w: Math.max(g.measureText(q).width + d * 7, d * 13), pad: d * 2 }; g.font = f; w += k.w + k.pad * 2; return k; } const k = { t: q, w: g.measureText(q).width }; w += k.w; return k; }).filter(Boolean); return { L, w };
}
const richWidth = t => t.includes(KEYM) ? richParts(t).w : R.g.measureText(t).width;
// text with key caps in it, centred on x
function richText(t, x, y, col) {
  const g = R.g; if (!t.includes(KEYM)) { g.textAlign = 'center'; hudText(t, x, y, col); return; }
  const d = R.fpx || 1, f = g.font, { L, w } = richParts(t); let c = Math.round(x - w / 2);
  for (const q of L) {
    if (q.t) { g.textAlign = 'left'; hudText(q.t, c, y, col); c += q.w; continue; }
    c += q.pad; const h = d * 13, y0 = Math.round(y - d * 10); g.fillStyle = '#8d8799'; g.fillRect(c, y0 + d * 2, q.w, h - d); g.fillStyle = '#f7f4ff'; g.fillRect(c, y0, q.w, h - d); g.font = capFont(); g.textAlign = 'center'; g.fillStyle = '#1b1424'; g.fillText(q.cap, c + q.w / 2, y0 + d * 9.4); g.font = f; c += q.w + q.pad;
  }
  g.textAlign = 'center';
}
// ---------- things to use: everything reaches at least two and a half blocks, but the extra never goes through a wall ----------
function useReach(q, h) {
  const r = q.rad == null ? 1.7 : q.rad; if (r < 0.85 || r >= 2.5) return r;
  const d = Math.abs(q.x - h.x); if (d < r * T32) return r; return d < 2.5 * T32 && !shielded(h.x, h.y, q.x + Math.sign(h.x - q.x) * T32 * 0.9, h.y) ? 2.5 : r;
}
// walking up to something you can use, you slow down a little, and once you let go you drift the last bit towards it. Never in a fight
function nearUse(p, move) {
  if (!G.loot.length || G.mode !== 'play' || G.cine || p.walkTo != null || !p.grounded || p.puppet) return 1; if (move) p.moveAt = G.tick;
  let b = null, bd = 3.4 * T32; for (const q of G.loot) { if (q.open || q.off || q.gone || q.rad != null && q.rad < 0.85) continue; const d = Math.abs(q.x - p.x); if (d < bd && Math.abs(q.y + 24 - p.y) < (q.ry || 2.6) * T32) { bd = d; b = q; } }
  if (!b || G.players.some(f => f.team === 1 && f.alive && !f.gone && !f.npc && Math.abs(f.x - p.x) < 10 * T32)) return 1;
  if (!move) { if (G.tick - (p.moveAt || -99) < 34 && bd > 0.7 * T32) { const x = p.x + Math.sign(b.x - p.x) * 0.9; if (!solidAt(cellC(x + Math.sign(b.x - p.x) * CFG.halfW), cellR(p.y))) p.x = x; } return 1; }
  return Math.sign(b.x - p.x) === move && bd < 2.2 * T32 ? 0.7 : 1;
}
// ---------- the void ----------
const voidCol = c => { if (c < 0 || c >= CFG.COLS) return true; if (!W.voidCols || W.voidT !== (G.tick >> 5)) { W.voidT = G.tick >> 5; W.voidCols = {}; } const m = W.voidCols; if (m[c] == null) { m[c] = true; for (let r = 0; r < CFG.ROWS; r++) if (W.grid[idx(c, r)] !== 0) { m[c] = false; break; } } return m[c]; };
const voidWithin = (x, dir, n) => { const c = cellC(x); for (let i = 0; i <= n; i++) if (voidCol(c + dir * i)) return i; return 99; };
// a story hit does not throw you off the world: close to the edge you hold your footing
function edgeKb(v, dir) { if (v !== G.hero || v.isBot || !v.human || G.mode !== 'play' || !W.voidBelow || !dir) return 1; const n = voidWithin(v.x, Math.sign(dir), 9); return n <= 4 ? 0.18 : n <= 9 ? 0.45 : 0.85; }
// the last place you stood safely
function feelTick() {
  const h = G.hero; if (!h || G.mode !== 'play' || !W.voidBelow) return;
  if (h.alive && h.grounded && G.tick % 6 === 0 && voidWithin(h.x, 1, 2) === 99 && voidWithin(h.x, -1, 2) === 99 && !touchingSolid(h)) h.solidPos = { W: W.grid, x: h.x, y: h.y };
}
// a fall costs three hearts, or a totem when you are low. Without either it is the end, as before
function voidSave(p) {
  const s = p.solidPos; if (!s || s.W !== W.grid || G.cine) return false;
  if (p.health > 3.5) p.health -= 3; else if (p.totems > 0) { p.totems--; p.health = Math.min(p.maxH, 5); G.flash = 4; SFX.play('totem', { vol: 0.7 }); } else return false;
  if (p.glide) stopGlide(p); p.x = s.x; p.y = s.y; p.vx = p.vy = p.kvx = p.lvx = 0; p.fallH = p.y; p.invuln = 90; fxPearl(p.x, p.y); SFX.play('pearlland', { vol: 0.8 }); FUN.combo = 0; toast('A pearl brings you back. Careful at the edge', 2200); return true;
}
// in a fight near the edge: red marks where the ground ends
function drawEdge() {
  const h = G.hero; if (!W.voidBelow || G.mode !== 'play' || G.cine || !h || !h.alive || h.glide || !G.players.some(f => f.team === 1 && f.alive && !f.gone && !f.npc && Math.abs(f.x - h.x) < 14 * T32)) return;
  const g = R.g, s = R.s; for (const d of [-1, 1]) {
    const n = voidWithin(h.x, d, 6); if (n > 6) continue; const c = cellC(h.x) + d * (n - 1); let r = clamp(cellR(h.y) + 3, 0, CFG.ROWS - 1); while (r > 0 && W.grid[idx(clamp(c, 0, CFG.COLS - 1), r)] === 0) r--;
    const x = SX(XC(c) + d * T32 / 2), y = SY(rowY(r) + T32 / 2), a = 0.45 + 0.4 * Math.sin(G.tick / 7); g.globalAlpha = a; g.fillStyle = BAND.r; for (let i = 0; i < 3; i++) { const X = x - d * (i * 9 + 3) * s, z = 7 * s; g.beginPath(); g.moveTo(X, y - 14 * s); g.lineTo(X - d * z, y - 14 * s - z); g.lineTo(X - d * z * 1.6, y - 14 * s - z); g.lineTo(X - d * z * 0.6, y - 14 * s); g.lineTo(X - d * z * 1.6, y - 14 * s + z); g.lineTo(X - d * z, y - 14 * s + z); g.fill(); } g.fillRect(x - (d > 0 ? T32 * s : 0), y - 2 * s, T32 * s, 3 * s); g.globalAlpha = 1;
    if (n <= 3) { g.font = hudFont(9 * s); g.textAlign = 'center'; hudText('The edge!', x - d * 18 * s, y - 28 * s, BAND.r); }
  }
}
// ---------- totems of the boss: icons under the bar ----------
function bossTotems(b, cx, y, h) {
  if (!(b.totems > 0) || b.npc) return 0; const n = Math.min(b.totems, 12), z = Math.round(11 * h), w = n * z, more = b.totems - n; for (let i = 0; i < n; i++) spr('i:totem_of_undying', Math.round(cx - w / 2 + i * z), y - 4 * h, z, z);
  if (more) { R.g.font = hudFont(7 * h); R.g.textAlign = 'left'; hudText('+' + more, cx + w / 2 + 3 * h, y + 4 * h, '#ffe27a'); R.g.textAlign = 'center'; } return z - 2 * h;
}
// ---------- being watched: an eye with a bar under the objective. f: 0 nobody cares, 1 caught ----------
function watching(f, label, band) { G.watch = { f: clamp(f, 0, 1), label: label || '', band, t: G.tick }; }
function drawWatch(cx, y, h) {
  const w = G.watch; if (!w || G.tick - w.t > 20 || G.cine) return 0; const g = R.g, col = w.band ? BAND[w.band] : w.f > 0.6 ? BAND.r : w.f > 0.15 ? BAND.y : BAND.g, bw = 74 * h, e = 13 * h, t = w.label || (w.f > 0.6 ? 'Almost caught!' : w.f > 0.15 ? 'Suspicious' : 'Unnoticed'); g.font = hudFont(6.5 * h);
  const tw = Math.max(bw, g.measureText(t).width), W0 = e + 5 * h + tw + 12 * h, x = cx - W0 / 2; hudBox(x, y, W0, 21 * h, 0.8);
  // the eye opens with the danger
  const ex = x + 6 * h + e / 2, ey = y + 10.5 * h, o = (0.5 + 0.5 * w.f) * e * 0.42; g.fillStyle = col; g.beginPath(); g.moveTo(ex - e / 2, ey); g.quadraticCurveTo(ex, ey - o * 2, ex + e / 2, ey); g.quadraticCurveTo(ex, ey + o * 2, ex - e / 2, ey); g.fill(); g.fillStyle = '#140b18'; g.beginPath(); g.arc(ex, ey, Math.min(o * 0.9, e * 0.2), 0, 7); g.fill();
  const bx = x + e + 11 * h; g.textAlign = 'left'; hudText(t, bx, y + 9.5 * h, col); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(bx, y + 13 * h, tw, 3.6 * h); g.fillStyle = col; g.fillRect(bx, y + 13 * h, tw * w.f, 3.6 * h); g.textAlign = 'center'; return 26 * h;
}
// messages keep clear of the banner above them
function toastBelow(y, now) { if (!now && Math.abs(y - (G.hudY || 0)) < 3) return; G.hudY = y; const el = document.getElementById('toast'); if (el.style.display !== 'block' || G.cine) return; const r = el.getBoundingClientRect(); if (r.top < y + 6) el.style.top = Math.round(y + 8) + 'px'; }
// ---------- one switch for all sound: pause menu, settings, the M key, and the library ----------
function soundOn(v) {
  G.settings.mute = !v; persist(); SFX.setVol(G.settings.volume); paintSound();
  if (LIB.lib && LIB.lib.st().sound !== v) { const s = JSON.parse(JSON.stringify(LIB.lib.st())); s.sound = v; LIB.lib.panels.setState(s); LIB.lib.setState(s, true); }
  if (!LIB.on && G.mode !== 'menu') toast(v ? 'Sound on' : 'Sound off', 1100); if (v) SFX.play('click', { vol: 0.5 });
}
function paintSound() { document.querySelectorAll('.sndBtn').forEach(b => { b.textContent = G.settings.mute ? 'Sound: off' : 'Sound: on'; b.setAttribute('aria-pressed', !G.settings.mute); }); }
window.addEventListener('keydown', e => { if (e.code !== 'KeyM' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || rebinding || isGameKey('KeyM') || /INPUT|SELECT|TEXTAREA/.test((e.target && e.target.tagName) || '')) return; soundOn(LIB.on && LIB.lib ? !LIB.lib.st().sound : !!G.settings.mute); });
// ---------- no zooming by accident ----------
// Safari on the iPad ignores user-scalable=no and takes two quick taps (smash, then WIND) for "zoom in here": huge buttons, joystick and hearts off the screen.
// So: the game's own surfaces swallow the tap, quick second taps anywhere else become a plain click, and a page that got zoomed all the same is put back
const VV = window.visualViewport, zoomed = () => !!VV && VV.scale > 1.02;
const VPM = document.querySelector('meta[name=viewport]'), VP0 = VPM ? VPM.content : ''; let lastTap = 0, lastTapEl = null, unzoomT = 0;
const gameArea = t => !!(t && t.closest && t.closest('#touch,#game,.lib-view,.lib-stick'));
document.addEventListener('touchstart', e => { if (!zoomed() && gameArea(e.target) && e.cancelable) e.preventDefault(); }, { passive: false });
document.addEventListener('touchend', e => {
  if (zoomed() || !e.cancelable) return; const t = e.target, now = performance.now(), quick = now - lastTap < 400; lastTap = now;
  if (gameArea(t)) { e.preventDefault(); return; }
  if (quick && !/INPUT|SELECT|TEXTAREA/.test((t && t.tagName) || '')) { e.preventDefault(); const same = lastTapEl === t; lastTapEl = t; if (t && t.click && (same || t.closest('button,a,[data-act],#dlg'))) t.click(); return; } lastTapEl = t;
}, { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 && !zoomed() && e.cancelable && (playing() || gameArea(e.target))) e.preventDefault(); }, { passive: false });
for (const ev of ['gesturestart', 'gesturechange']) document.addEventListener(ev, e => { if (!zoomed() && (playing() || LIB.on)) e.preventDefault(); }, { passive: false });
document.addEventListener('dblclick', e => { if (gameArea(e.target)) e.preventDefault(); }, { passive: false });
function unzoom() {
  if (!zoomed() || !VPM) return; clearTimeout(unzoomT); VPM.content = 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, viewport-fit=cover, user-scalable=no'; window.scrollTo(0, 0);
  // still zoomed: stop the game and say how to get back, instead of leaving somebody without a joystick
  unzoomT = setTimeout(() => { VPM.content = VP0; if (zoomed() && playing()) { pauseGame(); document.getElementById('pauseSub').textContent = 'The page is zoomed in. Pinch two fingers together until you see everything again.'; } }, 700);
}
if (VV) VV.addEventListener('resize', () => { if (zoomed() && (playing() || LIB.on)) unzoom(); });
