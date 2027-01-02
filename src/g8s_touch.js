// ===== FINGERS: the joystick and the buttons on a touch screen =====
// Every finger is followed by itself, from the touch events of the whole page. Those say with every event which fingers are on the glass right now, so nothing can hang: a finger that is gone is let go,
// a new finger always counts, and of several on the stick the one that moves steers. A palm that rests there, or a finger that an iPhone forgot to take away, does not move. (Before, a second finger that brushed the stick and left took it away from the first one, until that was lifted, too.)
// Mouse and pen, and the tests, come as pointer events and go the same way.
const TF = { S: new Map(), joy: null, free: null, B: new Map(), re: new Set(), ghosts: 0 }, tfReal = 'ontouchstart' in window;   // S: all fingers on the stick, where and when they last moved; joy: the one that steers; free: where the stick stands while it follows the thumb; B: finger -> button; re: buttons that were pressed again although they seemed to be held (readInput lets go of them for one step)
const tfJoy = () => document.getElementById('joy');
function tfKnob(dx, dy, on) { const j = tfJoy(); j.firstChild.style.transform = `translate(${dx}px,${dy}px)`; j.classList.toggle('on', on); }
function tfSteer(x, y) {
  const r = tfJoy().getBoundingClientRect(), R0 = r.width / 2, max = R0 * .62, J = G.joy; let dx = x - r.left - R0, dy = y - r.top - R0; const d = Math.hypot(dx, dy); if (d > max) { dx *= max / d; dy *= max / d; }
  tfKnob(dx, dy, true); const nx = dx / max, ny = dy / max; touchKeys.left = nx < -.32; touchKeys.right = nx > .32; J.x = nx; J.y = -ny; J.on = true; J.far = Math.max(J.far, Math.hypot(nx, ny));
}
function tfTake(id, x, y) { TF.joy = id; G.joy.far = 0; G.joy.t0 = G.tick; tfSteer(x, y); }
// let go of the stick. tap: a short touch in flight folds the wings
function tfDrop(tap) { const J = G.joy; TF.joy = null; touchKeys.left = touchKeys.right = false; if (tap && J.on && J.far < .3 && G.tick - J.t0 < 14) G.joyTap = true; J.on = false; J.x = J.y = 0; tfKnob(0, 0, false); if (TF.free) { TF.free = null; layoutTouch(); } }
function tfUp(b) { touchKeys[b.dataset.a] = false; b.classList.remove('on'); }
// everything is let go: pause, another window, a message over the game. A finger that stays down goes on with its next move
function touchFree() { if (!G.joy) return; for (const k in touchKeys) touchKeys[k] = false; for (const b of TF.B.values()) b.classList.remove('on'); TF.B.clear(); TF.S.clear(); tfDrop(false); }
function tfDown(id, el, x, y) {
  if (TE.on && !overlayOpen('tedit')) touchEditEnd(); if (!el || !el.closest || TE.on) return false; const b = el.closest('.tb'), onJoy = el.closest('#joy'); SFX.unlock();
  if (b && b.id === 'tPause') { if (playing()) pauseGame(); return true; }
  if ((b || onJoy) && G.cine && dlgOpen()) { dlgAdvance(); return true; }
  if (b && b.dataset.a) { const a = b.dataset.a; for (const [o, e] of [...TF.B]) if (e === b) { TF.B.delete(o); TF.ghosts++; TF.re.add(a); } touchKeys[a] = true; tapped.add(G.keys[b.dataset.a]); b.classList.add('on'); TF.B.set(id, b); return true; }
  if (onJoy) { if (TF.joy !== null) TF.ghosts++; TF.S.set(id, { x, y, t: performance.now() }); tfTake(id, x, y); return true; }
  // the stick that comes to the thumb: anywhere on its half of the picture
  if (G.settings.joyFree && TF.joy === null && el.id === 'game' && playing() && !G.cine) { const j = tfJoy(), r = j.getBoundingClientRect(), W0 = innerWidth, H0 = innerHeight, left = r.left + r.width / 2 < W0 / 2, h = r.width / 2; if ((x < W0 / 2) === left && y > H0 * .3) { TF.free = [clamp(x, EDGE9.l + h, W0 - EDGE9.r - h), clamp(y, h, H0 - EDGE9.b - h)]; j.style.left = TF.free[0] - h + 'px'; j.style.top = TF.free[1] - h + 'px'; tfTake(id, x, y); return true; } }
  return false;
}
function tfMove(id, x, y, el) {
  if (TF.joy === id && !TF.S.has(id)) { tfSteer(x, y); return; }   // the stick that came to the thumb
  let s = TF.S.get(id); const n = performance.now(); if (!s) { if (TE.on || !el || !el.closest || !el.closest('#joy') || G.cine && dlgOpen()) return; TF.S.set(id, s = { x: x + 9, y, t: 0 }); }   // somebody rests on it since a dialogue or a pause
  const far = Math.hypot(x - s.x, y - s.y); if (far > 4) { s.x = x; s.y = y; s.t = n; } if (TF.joy === id) { tfSteer(x, y); return; }
  const o = TF.joy === null ? null : TF.S.get(TF.joy); if (TF.joy === null ? far > 0 : far > 4 && (!o || n - o.t > 100)) { tfTake(id, x, y); G.joy.far = 1; }   // he takes over. That is no tap any more
}
function tfEnd(id, tap) { TF.S.delete(id); if (TF.joy === id) tfDrop(tap); const b = TF.B.get(id); if (b) { TF.B.delete(id); if (![...TF.B.values()].includes(b)) tfUp(b); } }
function touchFingers() {
  const on = (ev, f) => document.addEventListener(ev, f, { passive: false, capture: true });
  const sync = e => {   // who is still there?
    const L = new Map([...e.touches].map(t => ['t' + t.identifier, t])); for (const id of [...TF.S.keys()]) if (id[0] === 't' && !L.has(id)) TF.S.delete(id); if (TF.joy !== null && TF.joy[0] === 't' && !L.has(TF.joy)) tfDrop(false); for (const id of [...TF.B.keys()]) if (id[0] === 't' && !L.has(id)) tfEnd(id, false);
  };
  // upright the stick stands near the left edge, where iPhones wait for the swipe back: a finger on a control is ours from the first moment, whatever else
  on('touchstart', e => { if (e.cancelable && e.target.closest && e.target.closest('#joy,#touch .tb')) e.preventDefault(); for (const t of e.changedTouches) tfDown('t' + t.identifier, t.target, t.clientX, t.clientY); sync(e); });
  on('touchmove', e => { for (const t of e.changedTouches) tfMove('t' + t.identifier, t.clientX, t.clientY, t.target); sync(e); });
  on('touchend', e => { for (const t of e.changedTouches) tfEnd('t' + t.identifier, true); sync(e); }); on('touchcancel', e => { for (const t of e.changedTouches) tfEnd('t' + t.identifier, false); sync(e); });
  // pointers: everything that is not a finger of the page's own touch events
  const own = e => !(tfReal && e.isTrusted && e.pointerType === 'touch'), host = document.getElementById('touch');
  host.addEventListener('pointerdown', e => { if (e.target.closest('.tb,#joy')) e.preventDefault(); if (own(e) && !TE.on) tfDown('p' + e.pointerId, e.target, e.clientX, e.clientY); });
  window.addEventListener('pointermove', e => { if (own(e)) tfMove('p' + e.pointerId, e.clientX, e.clientY); }); for (const ev of ['pointerup', 'pointercancel']) window.addEventListener(ev, e => { if (own(e)) tfEnd('p' + e.pointerId, ev === 'pointerup'); });
}

// ---------- where everything stands ----------
// what the player has moved: for upright (p) and sideways (l), for every button the middle as a share of the free picture, and its size. Nothing is written down for what stands where it always did
const TBALL = ['joy', 'use', 'wind', 'lunge', 'vpearl', 'apearl', 'fpearl', 'eat', 's1', 's2', 'rocket', 'orbital', 'web', 'box', 'pause'];   // MEND has the place of BOX: never both, boxes repair armor everywhere but in Episode 12
const TBNAME = { joy: 'Joystick', use: 'Attack', wind: 'Wind charge', lunge: 'Spear lunge', vpearl: 'Pearl up', apearl: 'Aimed pearl', fpearl: 'Automatic pearl', eat: 'Golden apple', s1: 'Mace', s2: 'Sword', rocket: 'Rocket', orbital: 'Orbital strike', web: 'Cobweb', box: 'Restock', pause: 'Pause' };
function normTouch(d) { const o = { p: {}, l: {}, all: 1, see: 1 }; d = d && typeof d === 'object' ? d : {}; const n = (v, a, b, e) => Number.isFinite(+v) && v !== null ? clamp(+v, a, b) : e; o.all = n(d.all, .6, 1.6, 1); o.see = n(d.see, .25, 1, 1); for (const k of ['p', 'l']) for (const a of TBALL) { const q = d[k] && d[k][a]; if (Array.isArray(q) && q.length === 3 && q.every(v => Number.isFinite(+v))) o[k][a] = [n(q[0], 0, 1, .5), n(q[1], 0, 1, .5), n(q[2], .5, 2, 1)]; } return o; }
const touchSet = () => G.settings.touch9 && G.settings.touch9.p ? G.settings.touch9 : G.settings.touch9 = normTouch(G.settings.touch9), touchWay = () => innerWidth > innerHeight ? 'l' : 'p';
// the places they have by themselves: { name: [left, top, size] }
function touchPlaces() {
  const vw = innerWidth, vh = innerHeight, all = touchSet().all, sz = Math.round(clamp(Math.min(vw, vh) / 8, 44, 68) * all), gap = Math.round(sz * .16), sm = Math.round(sz * .8), sb = Math.max(14, EDGE9.b + (EDGE9.b ? 5 : 0)), up = vw < vh, sl = Math.max(up ? 20 : 14, EDGE9.r), big = Math.round(sz * 1.3), js = Math.round(sz * 2.3), P = { use: [vw - sl - big, vh - sb - big, big], joy: [Math.max(up ? 28 : 14, EDGE9.l) + 6, vh - sb - js - 6, js], wind: [vw - sl - big - gap - sm, vh - sb - sm, sm], lunge: [vw - sl - big - 2 * (gap + sm), vh - sb - sm, sm], pause: [vw / 2 - 24, Math.max(10, EDGE9.t), 48] };
  const row1 = vh - sb - big - gap - sm, row2 = row1 - gap - sm, row3 = row2 - gap - sm; ['eat', 'vpearl', 'apearl', 'fpearl'].forEach((a, i) => { P[a] = [vw - sl - (4 - i) * (sm + gap) + gap, row1, sm]; }); ['rocket', 'orbital', 's1', 's2'].forEach((a, i) => { P[a] = [vw - sl - (4 - i) * (sm + gap) + gap, row2, sm]; });
  P.web = [vw - sl - sm, row3, sm]; P.box = [vw - sl - 2 * sm - gap, row3, sm];
  return P;
}
// and where they are now: what was moved, kept inside the free picture
function touchNow() {
  const P = touchPlaces(), S = touchSet()[touchWay()], L = EDGE9.l, T = EDGE9.t, W0 = innerWidth - L - EDGE9.r, H0 = innerHeight - T - EDGE9.b; for (const a in S) { const [fx, fy, k] = S[a], w = Math.round(P[a][2] * k); P[a] = [clamp(L + fx * W0 - w / 2, L, Math.max(L, L + W0 - w)), clamp(T + fy * H0 - w / 2, T, Math.max(T, T + H0 - w)), w]; } return P;
}
const touchEl = a => a === 'joy' ? tfJoy() : a === 'pause' ? document.getElementById('tPause') : document.querySelector(`#touch .tb[data-a="${a}"]`);
function layoutTouch() {
  const host = document.getElementById('touch'); if (!host || !tfJoy()) return; const P = touchNow(), S = touchSet(), C = S[touchWay()]; host.style.setProperty('--see', S.see);
  for (const a of [...TBALL, 'xp']) { const e = touchEl(a), q = P[a === 'xp' ? 'box' : a]; if (!e || !q) continue; let [x, y, w] = q; if (a === 'joy' && TF.free) { x = TF.free[0] - w / 2; y = TF.free[1] - w / 2; } Object.assign(e.style, { width: w + 'px', height: w + 'px', left: x + 'px', top: y + 'px' }); if (a !== 'joy') e.style.setProperty('--k', ((C[a === 'xp' ? 'box' : a] ? C[a === 'xp' ? 'box' : a][2] : 1) * (a === 'pause' ? 1 : S.all)).toFixed(3)); }
  pauseK = '';
}

// ---------- the page on which they are moved ----------
// The real buttons over the real picture. Drag one, or tap it and change its size. TE.pick: the one that is chosen
const TE = { on: false, pick: '', d: null, back: '' };
function touchEdit() {
  if (TE.on) return; TE.back = overlayStack[overlayStack.length - 1] || ''; touchFree(); TE.on = true; TE.pick = ''; openOverlay('tedit'); document.body.classList.add('tedit'); const h = document.getElementById('touch'); h.classList.add('edit'); layoutTouch(); paintTouchIcons(); tePaint();
}
function touchEditEnd() { if (!TE.on) return; TE.on = false; TE.d = null; document.body.classList.remove('tedit'); const h = document.getElementById('touch'); h.classList.remove('edit'); for (const a of [...TBALL, 'xp']) { const e = touchEl(a); if (e) { e.classList.remove('pick', 'hit'); e._hide = null; e._off = null; e.classList.remove('off'); } } persist(); updateTouchVis(true); }
// put one somewhere: the middle in page pixels
function tePut(a, cx, cy, k) { const S = touchSet(), L = EDGE9.l, T = EDGE9.t, W0 = innerWidth - L - EDGE9.r, H0 = innerHeight - T - EDGE9.b, o = S[touchWay()][a], w = touchPlaces()[a][2] * (k || o && o[2] || 1) / 2; S[touchWay()][a] = [clamp((clamp(cx, L + w, L + W0 - w) - L) / W0, 0, 1), clamp((clamp(cy, T + w, T + H0 - w) - T) / H0, 0, 1), clamp(k || o && o[2] || 1, .5, 2)].map(v => Math.round(v * 1e4) / 1e4); layoutTouch(); }
const teMid = a => { const q = touchNow()[a]; return [q[0] + q[2] / 2, q[1] + q[2] / 2]; };
function tePaint() {
  const S = touchSet(), a = TE.pick, k = a ? (S[touchWay()][a] || [0, 0, 1])[2] : S.all, P = touchNow(), c = id => document.getElementById(id); c('teName').textContent = a ? TBNAME[a] : 'All buttons'; const r = c('teSize'); r.min = a ? 50 : 60; r.max = a ? 200 : 160; r.value = Math.round(k * 100); c('teSizeN').textContent = Math.round(k * 100) + '%'; r.setAttribute('aria-label', 'Size of ' + (a ? TBNAME[a] : 'all buttons')); c('teSee').value = Math.round(S.see * 100); c('teSeeN').textContent = Math.round(S.see * 100) + '%'; c('teOne').hidden = !a;
  for (const b of c('teJoy').children) b.className = (b.dataset.v === '1') === !!G.settings.joyFree ? 'on' : '';
  // two on top of each other
  const hit = new Set(); TBALL.forEach((x, i) => TBALL.slice(i + 1).forEach(y => { const A = P[x], B = P[y], d = Math.hypot(A[0] + A[2] / 2 - B[0] - B[2] / 2, A[1] + A[2] / 2 - B[1] - B[2] / 2); if (d < (A[2] + B[2]) / 2 * .82) { hit.add(x); hit.add(y); } }));
  for (const x of TBALL) { const e = touchEl(x); e.classList.toggle('pick', x === a); e.classList.toggle('hit', hit.has(x)); } c('teHint').textContent = hit.size ? 'The orange ones lie on top of each other.' : a ? 'Drag it, or change its size. Tap an empty place for all of them.' : 'Drag every button where you want it. Tap one to change only its size.'; c('teHint').classList.toggle('warn', hit.size > 0);
  teCard();
}
// the card keeps out of the way of the chosen button: it takes the free place that is furthest from everything
function teCard() {
  const e = document.getElementById('teCard'); if (TE.d) return; const w = e.offsetWidth, h = e.offsetHeight, P = Object.values(touchNow()), L = EDGE9.l + 8, T = EDGE9.t + 8, X1 = innerWidth - EDGE9.r - w - 8, Y1 = innerHeight - EDGE9.b - h - 8; let best = null;
  for (let i = 0; i <= 8; i++) for (let j = 0; j <= 12; j++) { const x = L + (X1 - L) * i / 8, y = T + (Y1 - T) * j / 12; let o = 0; for (const [a, b, s] of P) o += Math.max(0, Math.min(a + s, x + w) - Math.max(a, x)) * Math.max(0, Math.min(b + s, y + h) - Math.max(b, y)); o += Math.abs(x - (L + X1) / 2) * .6 + Math.abs(y - (T + (Y1 - T) * .3)) * .3; if (!best || o < best[0]) best = [o, x, y]; }
  e.style.left = Math.max(4, best[1]) + 'px'; e.style.top = Math.max(4, best[2]) + 'px';
}
function teGuide(x, y) { const a = document.getElementById('teX'), b = document.getElementById('teY'); a.hidden = x == null; b.hidden = y == null; if (x != null) a.style.left = x + 'px'; if (y != null) b.style.top = y + 'px'; }
function touchEditInit() {
  const c = id => document.getElementById(id), host = c('touch'), ov = c('tedit'), name = e => { const j = e.closest && e.closest('#joy'), b = e.closest && e.closest('.tb'); return j ? 'joy' : !b ? '' : b.id === 'tPause' ? 'pause' : b.dataset.a; };
  host.addEventListener('pointerdown', e => { if (!TE.on) return; const a = name(e.target); if (!a) return; e.preventDefault(); const [x, y] = teMid(a); TE.pick = a; TE.d = { id: e.pointerId, a, ox: x - e.clientX, oy: y - e.clientY, x0: e.clientX, y0: e.clientY, go: false }; tePaint(); });
  window.addEventListener('pointermove', e => {
    const d = TE.d; if (!TE.on || !d || e.pointerId !== d.id) return; if (!d.go && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 5) return; d.go = true; let x = e.clientX + d.ox, y = e.clientY + d.oy, gx = null, gy = null;
    // it clicks into line with its neighbours
    let bx = 6, by = 6; for (const a of TBALL) { if (a === d.a) continue; const [mx, my] = teMid(a); if (Math.abs(mx - x) < bx) { bx = Math.abs(mx - x); gx = mx; } if (Math.abs(my - y) < by) { by = Math.abs(my - y); gy = my; } } if (gx != null) x = gx; if (gy != null) y = gy; tePut(d.a, x, y); teGuide(gx, gy);
  });
  const up = e => { const d = TE.d; if (!d || e.pointerId !== d.id) return; TE.d = null; teGuide(null, null); if (d.go) SFX.play('click', { vol: .4 }); persist(); tePaint(); }; window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  ov.addEventListener('pointerdown', e => { if (e.target === ov && TE.pick) { TE.pick = ''; tePaint(); } });
  c('teSize').oninput = e => { const v = e.target.value / 100; if (TE.pick) { const [x, y] = teMid(TE.pick); tePut(TE.pick, x, y, v); } else { touchSet().all = v; layoutTouch(); } c('teSizeN').textContent = Math.round(v * 100) + '%'; }; c('teSize').onchange = () => { persist(); tePaint(); };
  c('teSee').oninput = e => { touchSet().see = e.target.value / 100; layoutTouch(); c('teSeeN').textContent = e.target.value + '%'; }; c('teSee').onchange = () => persist();
  for (const b of c('teJoy').children) b.onclick = () => { G.settings.joyFree = b.dataset.v === '1'; persist(); SFX.play('click', { vol: .5 }); tePaint(); };
  c('teOne').onclick = () => { delete touchSet()[touchWay()][TE.pick]; persist(); SFX.play('click', { vol: .5 }); layoutTouch(); tePaint(); };
  let sure = 0; c('teAll').onclick = e => { const b = e.currentTarget; SFX.play('click', { vol: .5 }); if (Date.now() - sure > 3000) { sure = Date.now(); b.textContent = 'Tap again'; setTimeout(() => { b.textContent = 'Reset all'; }, 3000); return; } sure = 0; b.textContent = 'Reset all'; G.settings.touch9 = normTouch(null); G.settings.joyFree = false; TE.pick = ''; persist(); layoutTouch(); tePaint(); };
  window.addEventListener('resize', () => { if (TE.on) setTimeout(() => { if (TE.on) { layoutTouch(); tePaint(); } }, 60); });
}
