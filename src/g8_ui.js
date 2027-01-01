// ===== SAVE / LOAD =====
const SAVE_KEY = 'unstable_story_v1';
function loadSave() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); } catch (e) { d = null; }
  d = d && typeof d === 'object' ? d : {};
  G.settings = Object.assign({}, SET_DEFAULT, d.settings || {});
  if (!DIFF[G.settings.diff]) G.settings.diff = 'normal';
  G.keys = Object.assign({}, KEYS_DEFAULT, d.keys || {});
  // actions added since that save: if their default key is already taken by something else, take a free one
  for (const a of ACTIONS) if (d.keys && !d.keys[a] && ACTIONS.some(b => b !== a && G.keys[b] === G.keys[a])) G.keys[a] = ['KeyV', 'KeyB', 'KeyH', 'KeyZ', 'KeyY', 'KeyN'].find(k => !ACTIONS.some(b => G.keys[b] === k)) || '';
  G.save = { done: d.done || {}, duels: d.duels || {}, duelAll: !!d.duelAll, fun: d.fun || {}, tower: normTower(d.tower), trims: normTrims(d.trims), ranked: normRanked(d.ranked), practice: normPractice(d.practice), rush: normRush(d.rush), skill: normSkill(d.skill), shop: normShop(d.shop, d), duelCfg: normDuel(d.duelCfg), ep: EPISODES.some(e => e.id === d.ep) ? d.ep : d.unlocked ? 'ep154' : 'ep3', eps: {} };
  // each episode keeps its own progress; saves from before there was a second one hold Episode 49's in `unlocked`
  for (const e of EPISODES) G.save.eps[e.id] = { unlocked: Math.max(1, (d.eps && d.eps[e.id] && d.eps[e.id].unlocked) || (e.id === 'ep154' && d.unlocked) || 1) };
  if (!epOpen(EP())) G.save.ep = epNext().id;
  CHAPTERS = EP().list;
}
function persist() {
  const json = JSON.stringify({ v: 1, settings: G.settings, keys: G.keys, unlocked: G.save.eps.ep154.unlocked, ep: G.save.ep, eps: G.save.eps, done: G.save.done, duels: G.save.duels, duelCfg: G.save.duelCfg, duelAll: G.save.duelAll, fun: G.save.fun, tower: G.save.tower, trims: G.save.trims, ranked: G.save.ranked, practice: G.save.practice, rush: G.save.rush, skill: G.save.skill, shop: G.save.shop });
  try { localStorage.setItem(SAVE_KEY, json); } catch (e) { /* storage blocked: progress lasts for this visit only */ }
}
function resetSceneKeepScript() { const m = MUSIC.want, f = G.fade; resetScene(); G.fade = f; G.fadeTo = f; MUSIC.play(m); }

// ===== INPUT =====
const down = new Set();
const tapped = new Set();   // keys pressed since the last tick, so a very quick tap still counts
const touchKeys = {};
function normCode(c) { return c && c.startsWith('Numpad') && /\d$/.test(c) ? 'Digit' + c.slice(-1) : c; }
const playing = () => (G.mode === 'play' || G.mode === 'duel') && !G.paused && !arShows();   // a page over the arena (practice, boss rush): the picture moves, but nobody plays
function readInput(p) {
  if (p.lp) { lpRead(p); return; }   // two players on this PC
  const k = {};
  if (playing() && !G.cine) {
    for (const a of ACTIONS) if (down.has(G.keys[a]) || tapped.has(G.keys[a]) || (KEYS_ALT[a] && !p.tbox && (down.has(KEYS_ALT[a]) || tapped.has(KEYS_ALT[a]))) || touchKeys[a]) k[a] = true;
    if (G.clickUse || G.mouseHeld) k.use = true;
    // the stick pushed up jumps. In flight it steers instead, and must come down once before it jumps again
    const j = G.joy; if (j && j.on) { if (p.glide) j.lock = true; else if (j.y < 0.4) j.lock = false; if (j.y > 0.55 && !j.lock) k.jump = true; } if (G.joyTap) { G.joyTap = false; if (p.glide) k.jump = true; }
    // flights with a course of their own: the mouse or the stick works the same keys
    if (G.flyKeys) { let a = null; if (G.touch) a = j && j.on ? [j.x, j.y] : null; else if (G.mouse && G.tick - G.mouse.t < 1200) { const b = R.cv.getBoundingClientRect(), h = p; a = [((G.mouse.x - b.left) * R.W / b.width - SX(h.x)) / (120 * R.s), (SY(h.y) - (G.mouse.y - b.top) * R.H / b.height) / (120 * R.s)]; } if (a) { if (a[1] > 0.14) k.jump = true; if (G.flyKeys > 1) { if (a[0] > 0.3) k.right = true; if (a[0] < -0.3) k.left = true; } } }
  }
  if (G.mir) { const l = k.left, r = k.right; delete k.left; delete k.right; if (r) k.left = true; if (l) k.right = true; }   // he looks at it the other way round
  if (p.no) vsNo(p, k); p.key = k;
}
function isGameKey(code) { return ACTIONS.some(a => G.keys[a] === code || KEYS_ALT[a] === code); }
let rebinding = null;
const dlgOpen = () => !DLG.done && DLG.lines;
window.addEventListener('keydown', e => {
  const code = normCode(e.code);
  SFX.unlock();
  if (rebinding) { e.preventDefault(); finishRebind(code); return; }
  if (G.touch && isGameKey(code)) setTouch(false);
  if (code === 'Escape' || code === 'KeyP') {
    if (playing() && !overlayStack.length) { pauseGame(); e.preventDefault(); return; }
    if (code === 'Escape' && G.paused && overlayStack[overlayStack.length - 1] === 'pause') { resumeGame(); e.preventDefault(); return; }
    if (code === 'Escape' && overlayStack[overlayStack.length - 1] === 'mp' && !e.repeat && vsEsc()) { e.preventDefault(); return; }
    if (code === 'Escape' && overlayStack[overlayStack.length - 1] === 'arena' && !e.repeat) { e.preventDefault(); arEsc(); return; }
    if (code === 'Escape' && overlayStack[overlayStack.length - 1] === 'tower' && towerKey(code, e)) { e.preventDefault(); return; }
    if (code === 'Escape' && overlayStack.length > 1) { backOverlay(); e.preventDefault(); return; }
    if (code === 'Escape' && overlayStack.length === 1 && G.mode === 'menu' && overlayStack[0] !== 'title') { backOverlay(); e.preventDefault(); return; }
  }
  if (code.startsWith('Arrow') && playing() && G.hero && G.hero.tbox) { e.preventDefault(); boxPick(code === 'ArrowRight' || code === 'ArrowDown' ? 1 : -1); return; }   // the tower: the arrows choose the restock
  if (overlayStack[overlayStack.length - 1] === 'tower' && towerKey(code, e)) { e.preventDefault(); return; }
  if (playing() && dlgOpen() && !e.repeat && (code === 'Enter' || code === 'NumpadEnter' || (code === 'Space' && G.cine))) { e.preventDefault(); dlgAdvance(); return; }
  if (code === 'Enter' && (G.mode === 'dead' || G.mode === 'result') && overlayStack[overlayStack.length - 1] === 'result') { e.preventDefault(); retry(); return; }
  if (playing() && (isGameKey(code) || code === 'Space')) e.preventDefault();
  down.add(code);
  if (!e.repeat) tapped.add(code);
});
const MOD_KEYS = ['MetaLeft', 'MetaRight', 'ControlLeft', 'ControlRight', 'AltLeft', 'AltRight', 'OSLeft', 'OSRight'];
window.addEventListener('keyup', e => { if (MOD_KEYS.includes(e.code)) down.clear(); down.delete(normCode(e.code)); });
window.addEventListener('blur', () => { down.clear(); G.mouseHeld = false; for (const k in touchKeys) touchKeys[k] = false; if (G.joy) G.joy.on = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden) { down.clear(); if (playing()) pauseGame(); } });
['pointerdown', 'touchstart'].forEach(ev => window.addEventListener(ev, e => { SFX.unlock(); if ((e.pointerType === 'touch' || ev === 'touchstart') && !G.touch) setTouch(true); }, { passive: true }));
window.addEventListener('contextmenu', e => { if (playing()) e.preventDefault(); });
window.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') G.mouseHeld = false; });
window.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const m = G.mouse || (G.mouse = { x: 0, y: 0, t: -1e9, n: 0 }); if (Math.abs(e.clientX - m.x) + Math.abs(e.clientY - m.y) > 1 && playing()) { m.t = G.tick; m.n++; } m.x = e.clientX; m.y = e.clientY; });

// ===== TOUCH CONTROLS =====
const TOUCH_BTNS = ['use', 'wind', 'lunge', 'vpearl', 'apearl', 'fpearl', 'eat', 's1', 's2', 'rocket', 'orbital', 'web', 'box', 'xp'];
const SVG = {
  left: '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M17 4 L7 13 L17 22" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/></svg>',
  right: '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M9 4 L19 13 L9 22" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/></svg>',
  jump: '<svg width="26" height="26" viewBox="0 0 26 26"><path d="M4 17 L13 7 L22 17" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/></svg>',
};
const TOUCH_LABEL = { lunge: 'LUNGE', vpearl: 'UP x2', apearl: 'AIM', fpearl: 'AUTO', eat: 'EAT', wind: 'WIND', rocket: 'ROCKET', orbital: 'ORBITAL', web: 'WEB', box: 'BOX', xp: 'MEND' };
const TOUCH_TEX = { wind: 'i:wind_charge', lunge: 'i:netherite_spear', get eat() { return G.hero && G.hero.foodTex || 'i:golden_apple'; }, vpearl: 'i:ender_pearl', apearl: 'i:ender_pearl', fpearl: 'i:ender_pearl', rocket: 'i:firework_rocket', orbital: 'b:tnt_side', web: 'i:cobweb', box: 'i:shulker_box', xp: 'i:experience_bottle' };
function buildTouch() {
  const host = document.getElementById('touch');
  for (const a of TOUCH_BTNS) {
    const b = document.createElement('div'); b.className = 'tb' + (a === 'use' ? ' big' : ''); b.dataset.a = a;
    if (SVG[a]) b.innerHTML = SVG[a];
    else {
      const c = document.createElement('canvas'); c.width = 32; c.height = 32; b.appendChild(c); b._cv = c;
      if (TOUCH_LABEL[a]) { const l = document.createElement('span'); l.className = 'tl'; l.textContent = TOUCH_LABEL[a]; b.appendChild(l); }
    }
    const on = ev => { ev.preventDefault(); if (G.cine && dlgOpen()) { dlgAdvance(); return; } touchKeys[a] = true; tapped.add(G.keys[a]); b.classList.add('on'); try { b.setPointerCapture(ev.pointerId); } catch (x) { /* */ } SFX.unlock(); };
    const off = ev => { ev.preventDefault(); touchKeys[a] = false; b.classList.remove('on'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
    host.appendChild(b);
  }
  document.getElementById('tPause').addEventListener('pointerdown', e => { e.preventDefault(); if (playing()) pauseGame(); });
  // the joystick: left and right to move, push up to jump, up again in mid-air opens the elytra. In flight you go where the stick points; a tap on it folds the wings
  const joy = document.createElement('div'); joy.id = 'joy'; joy.innerHTML = '<div class="knob"></div>'; host.appendChild(joy);
  const knob = joy.firstChild; let jid = null; G.joy = { x: 0, y: 0, on: false, far: 0, t0: 0, lock: false };
  const setKnob = (dx, dy) => { knob.style.transform = `translate(${dx}px,${dy}px)`; };
  const move = ev => {
    const r = joy.getBoundingClientRect(), R = r.width / 2;
    let dx = ev.clientX - (r.left + R), dy = ev.clientY - (r.top + R);
    const d = Math.hypot(dx, dy), max = R * 0.62; if (d > max) { dx *= max / d; dy *= max / d; }
    setKnob(dx, dy);
    const nx = dx / max, ny = dy / max;
    touchKeys.left = nx < -0.32; touchKeys.right = nx > 0.32; const j = G.joy; j.x = nx; j.y = -ny; j.on = true; j.far = Math.max(j.far, Math.hypot(nx, ny));
  };
  const release = ev => { if (ev && jid !== null && ev.pointerId !== jid) return; jid = null; touchKeys.left = touchKeys.right = false; const j = G.joy; if (j.on && j.far < 0.3 && G.tick - j.t0 < 14) G.joyTap = true; j.on = false; j.x = j.y = 0; setKnob(0, 0); joy.classList.remove('on'); };
  joy.addEventListener('pointerdown', ev => { ev.preventDefault(); if (G.cine && dlgOpen()) { dlgAdvance(); return; } jid = ev.pointerId; try { joy.setPointerCapture(jid); } catch (x) { /* */ } joy.classList.add('on'); SFX.unlock(); G.joy.far = 0; G.joy.t0 = G.tick; move(ev); });
  joy.addEventListener('pointermove', ev => { if (ev.pointerId === jid) { ev.preventDefault(); move(ev); } });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => joy.addEventListener(t, release));
}
function paintTouchIcons() {
  const p = G.hero, slot = p ? p.slot : 0;
  document.querySelectorAll('#touch .tb').forEach(b => {
    if (!b._cv || !R.atlas) return; const x = b._cv.getContext('2d'); x.imageSmoothingEnabled = false; x.clearRect(0, 0, 32, 32);
    const a = b.dataset.a;
    const key = a === 'orbital' && G.special ? G.special.tex : G.old && (a === 'wind' && !G.wind6 || a === 'lunge' && !G.spear) ? 'b:obsidian' : a === 'orbital' && G.restockOn && !G.orbitalOn ? 'i:shulker_box' : a === 'use' ? slotTex(SLOTS[slot], p) : TOUCH_TEX[a] || slotTex(SLOTS[+a.slice(1) - 1], p);
    if (a === 'wind' || a === 'lunge') { const l = b.querySelector('.tl'); if (l) l.textContent = G.old && !(a === 'wind' && G.wind6) && !(a === 'lunge' && G.spear) ? (a === 'wind' ? 'TOWER' : 'BLOCK') : TOUCH_LABEL[a]; }
    const m = R.map[key]; if (m) x.drawImage(R.atlas, m[0], m[1], m[2], m[3], 4, 4, 24, 24);
    b.classList.toggle('sel', a.length === 2 && a[0] === 's' && +a.slice(1) - 1 === slot);
  });
}
let touchShown = null, touchLook = null;
function setTouch(on) {
  G.touch = !!on;
  if (!on) for (const k in touchKeys) touchKeys[k] = false;
  updateTouchVis(true);
}
// the lower edge of the pause button (it sits at the top centre on touch devices, under the notch if there is one), in picture pixels: what the game writes at the top centre starts below it
let pauseB = 58, pauseK = '';
function pauseLow() { if (!G.touch) return 0; const k = window.innerWidth + 'x' + window.innerHeight; if (pauseK !== k) { const r = document.getElementById('tPause').getBoundingClientRect(); if (r.height) { pauseB = r.bottom; pauseK = k; } } return pauseB * R.dpr - R.ht; }
function updateTouchVis(force) {
  const show = !!(G.touch && playing());
  if (force || show !== touchShown) { document.getElementById('touch').classList.toggle('show', show); touchShown = show; }
  if (!show) return;
  const p = G.hero;
  const look = p ? [p.no, p.axe, p.slot, p.noMace, G.restockOn, G.orbitalOn, G.old, G.spear, G.wind6, G.special ? G.special.lab : ''].join() : ''; if (look !== touchLook) { touchLook = look; paintTouchIcons(); layoutTouch(); }   // what the buttons show depends on these
  document.querySelectorAll('#touch .tb').forEach(b => {
    const a = b.dataset.a;
    const off = G.cine || (p && ((a === 'rocket' && (!p.elytra || p.rockets <= 0)) || (a === 'orbital' && !(G.special ? G.special.n !== 0 : G.orbitalOn ? p.orbitals !== 0 : G.restockOn && p.boxes > 0)) || (a === 'box' && p.boxes <= 0) || (a === 'web' && p.webs <= 0) || (a === 'eat' && p.gaps <= 0) || (a === 'xp' && p.xp <= 0)));
    if (b._off !== !!off) { b._off = !!off; b.classList.toggle('off', !!off); }
    let hide = !!(p && p.no && p.no.includes(a));
    if (hide) { /* not in this kit */ } else if (a === 'orbital') { const box = G.restockOn && !G.orbitalOn; hide = !G.special && !G.orbitalOn && !G.orbitalMsg && !G.restockOn; const lb = G.special ? G.special.lab : box ? 'BOX' : 'ORBITAL'; if (b._lab !== lb) { b._lab = lb; const l = b.querySelector('.tl'); if (l) l.textContent = lb; } }
    else if (a === 'box') hide = !(G.restockOn && G.orbitalOn); else if (a === 'web') hide = !webOk(p); else if (a === 's1') hide = !!(p && p.noMace && !p.axe); else if (a === 'xp') hide = !(p && p.gear && p.xp != null);
    if (b._hide !== hide) { b._hide = hide; b.style.display = hide ? 'none' : 'flex'; }
  });
}
function layoutTouch() {
  const vw = window.innerWidth, vh = window.innerHeight;
  const sz = Math.round(clamp(Math.min(vw, vh) / 8, 44, 68)), gap = Math.round(sz * 0.16), sm = Math.round(sz * 0.8);
  const sb = Math.max(14, EDGE9.b), sl = Math.max(14, EDGE9.r), big = Math.round(sz * 1.3);
  const pos = { use: [vw - sl - big, vh - sb - big, big] };
  const joy = document.getElementById('joy');
  if (joy) { const js = Math.round(sz * 2.3); joy.style.width = joy.style.height = js + 'px'; joy.style.left = (Math.max(14, EDGE9.l) + 6) + 'px'; joy.style.top = (vh - sb - js - 6) + 'px'; }
  pos.wind = [vw - sl - big - gap - sm, vh - sb - sm, sm];
  pos.lunge = [vw - sl - big - 2 * (gap + sm), vh - sb - sm, sm];
  const row1 = vh - sb - big - gap - sm, row2 = row1 - gap - sm;
  ['eat', 'vpearl', 'apearl', 'fpearl'].forEach((a, i) => { pos[a] = [vw - sl - (4 - i) * (sm + gap) + gap, row1, sm]; });
  const row3 = row2 - gap - sm; pos.web = [vw - sl - sm, row3, sm]; pos.box = [vw - sl - 2 * sm - gap, row3, sm]; pos.xp = pos.box;   // never both: boxes repair armor everywhere but in Episode 12
  ['rocket', 'orbital', 's1', 's2'].forEach((a, i) => { pos[a] = [vw - sl - (4 - i) * (sm + gap) + gap, row2, sm]; });
  document.querySelectorAll('#touch .tb').forEach(b => {
    const a = b.dataset.a; if (!a || !pos[a]) return;
    const [x, y, w] = pos[a]; b.style.width = b.style.height = w + 'px'; b.style.left = x + 'px'; b.style.top = y + 'px';
  });
}

// ===== KEY NAMES =====
function keyLabel(code) {
  if (!code) return '';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return 'N' + code.slice(6);
  const m = { Space: 'SPC', ArrowLeft: '\u2190', ArrowRight: '\u2192', ArrowUp: '\u2191', ArrowDown: '\u2193', ShiftLeft: 'SHF', ShiftRight: 'SHF', ControlLeft: 'CTL', ControlRight: 'CTL', Enter: 'ENT', Tab: 'TAB',
    Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', Backslash: '\\', AltLeft: 'ALT', AltRight: 'ALT' };
  return m[code] || code.slice(0, 3).toUpperCase();
}
function keyName(code) { const l = keyLabel(code); return l === 'SPC' ? 'Space' : l === 'SHF' ? (code === 'ShiftRight' ? 'R-Shift' : 'L-Shift') : l; }

// ===== GAME FLOW =====
function pauseGame() {
  if (!playing()) return; if (VS.live) { vsAskPause(); return; } if (lpOn()) { lpPause(); return; }
  SFX.hush(0.15);
  G.paused = true; down.clear(); G.mouseHeld = false; for (const k in touchKeys) touchKeys[k] = false; if (G.joy) G.joy.on = false;
  const C = CHAPTERS[PROGRESS.ch];
  document.getElementById('pauseSub').textContent = G.mode === 'duel' ? G.match.pr ? 'Practice: ' + G.match.pr.M.name + '.' : G.match.br ? (G.match.br.one ? 'Boss rush: only ' + brName(G.match.q) + '.' : 'Boss rush: ' + (G.match.br.i + 1) + ' of ' + BOSSES.length + ', ' + brTime(G.match.br.t) + '. The clock waits while you are here.') : G.match.pl ? 'Skill test, fight ' + G.match.round + ' of ' + plTotal(RK.run.test) + '. ' + (G.match.phase === 'end' ? 'You can stop here and go on another time.' : 'If you leave now, this fight counts as lost. You can go on with the next one whenever you like.') : G.match.rk ? 'Round ' + RK.run.n + ' against the bots. If you leave now, this run ends.' : G.match.tower ? 'Floor ' + G.match.tower.f + ': ' + FLOORS9[G.match.plan.map].name + '. If you leave, you start this floor again next time.' : 'Duel against ' + duelNames(G.match.list) : 'Chapter ' + (PROGRESS.ch + 1) + ': ' + C.title + (C.parts.length > 1 ? ' (part ' + (PROGRESS.part + 1) + ' of ' + C.parts.length + ')' : '');
  document.querySelector('#pause [data-act="restart"]').textContent = G.mode === 'duel' ? G.match.pr ? 'Begin again' : G.match.br ? G.match.br.one ? 'Begin again' : 'Start over from the first one' : 'Restart the duel' : 'Restart this part'; const ar = !!(G.match && (G.match.pr || G.match.br)), su = document.getElementById('pauseSetup'); su.textContent = ar ? G.match.pr ? 'All moves' : 'All bosses' : 'Change the setup'; su.dataset.act = ar ? 'arback' : 'duels'; const tw = !!(G.match && (G.match.tower || G.match.rk)); document.getElementById('pauseSetup').style.display = G.mode === 'duel' && !tw ? '' : 'none'; document.querySelector('#pause [data-act="restart"]').style.display = tw ? 'none' : '';
  updateTouchVis(); openOverlay('pause', true);
}
function resumeGame() { closeAllOverlays(); G.paused = false; updateTouchVis(); }
function retry() { if (G.match && G.match.pr) prStart(); else if (G.match && G.match.br) { BR.sel = G.match.br.i; brStart(G.match.br.one); } else if (G.match && G.match.tower) towerView('home'); else if (G.lastKind === 'duel' && G.match) startDuel(G.match.cfg); else retryPart(); }
function startStory() {
  const n = CHAPTERS.length, allDone = CHAPTERS.every(c => G.save.done[c.id]);
  G.lastKind = 'story';
  startPart(allDone ? 0 : clamp(prog().unlocked, 1, n) - 1, 0);
}
// title-screen backdrop: the End, NULL's ranks, the camera drifting past
function enterMenu() {
  resetScene(); G.script = null; G.match = null;
  G.mode = 'menu'; G.paused = false;
  if (EP().menu) { EP().menu(); G.menuT = 0; G.cam.init = false; MUSIC.play(LIB.on ? null : 'menu'); updateTouchVis(); return; }
  WORLDS.end();
  const fl = W.floor;
  for (let c = 60; c <= 160; c += 9) spawnNull(c, { team: 2, npc: true, dir: 1 });
  spawn('SpokeIsHere', 202, { team: 2, npc: true, y: rowY(fl + 1) + T32 / 2, dir: -1 });
  spawnNull(196, { team: 2, npc: true, dir: 1 }); spawnNull(208, { team: 2, npc: true, dir: -1 });
  G.menuCam = null; G.menuT = 0; G.cam.focus = { x: XC(201), y: rowY(25) }; G.cam.zoom = 1; G.cam.init = false;
  MUSIC.play(LIB.on ? null : 'menu'); updateTouchVis();
}
function menuTick() {
  G.menuT++;
  const k = (Math.sin(G.menuT / 2400 - Math.PI / 2) + 1) / 2;
  const mc = G.menuCam || [201, 150, 25];
  G.cam.focus = { x: XC(mc[0]) + k * (XC(mc[1]) - XC(mc[0])), y: rowY(mc[2]) };
  for (const p of G.players) { p.key = {}; physics(p); }
  if (G.tick % 2 === 0) updateParts();
  if (G.menuT % 400 === 0) { const q = G.players[randInt(0, G.players.length - 1)]; if (q && q.skin === 'null_armored') bubble(q, '...', 100); }
}
function toMenu() { if (LIB.ok) { const b = LIB.back; LIB.back = null; libShow(b); return; } closeAllOverlays(); dlgClose(); enterMenu(); setTitleLabels(); openOverlay('title', true); }
function selectEpisode(id) { G.save.ep = id; CHAPTERS = EP().list; persist(); setTitleLabels(); }
function setTitleLabels() {
  showEpisodeText(); paintSound(); document.getElementById('ttLib').style.display = window.__canLib ? '' : 'none';
  const b = document.getElementById('btnContinue'), u = clamp(prog().unlocked, 1, CHAPTERS.length);
  const allDone = CHAPTERS.every(c => G.save.done[c.id]), n = epSeries(EP().ff).indexOf(EP()) + 1, fresh = u === 1 && !G.save.done[CHAPTERS[0].id];
  b.textContent = ''; b.append(kbE('b', '', allDone ? 'Play the story again' : fresh ? 'Start the story' : 'Continue the story'), kbE('i', '', allDone ? 'Episode ' + n + ', from the first chapter' : 'Episode ' + n + ', chapter ' + u + ': ' + CHAPTERS[u - 1].title)); titleTiles();
}

// ===== THE DIRECTOR =====
// Keeps the fight at the right pressure. G.dir.I is the damage Wemmbu took over roughly the last 8 seconds (a totem pop counts as a lot).
// Below the band: more NULL may attack him at once and more may join the field. Above it: they back off and reinforcements pause.
const DIR_BAND = { easy: [1.5, 3.5], normal: [2.5, 5.5], hard: [4, 8] };
const DIR_SLOTS = { easy: [1, 3], normal: [1, 4], hard: [2, 6] };
function directorReset() { G.dir = { I: 0, slots: 2, cap: 6, calm: 0, t: 0, mult: 1 }; }
function directorTick() {
  const d = G.dir, h = G.hero; if (!d || !h) return;
  d.I *= 0.9979;                                    // about an 8 second memory at 60 ticks a second
  if (d.calm > 0) d.calm--;
  if (++d.t % 60) return;
  const diff = G.settings.diff, [lo, hi] = DIR_BAND[diff] || DIR_BAND.normal, [smin, smax] = DIR_SLOTS[diff] || DIR_SLOTS.normal;
  const fighting = foes().length;
  if (d.I > hi * 1.3) d.mult = Math.max(partySize() <= 1 ? 0.42 : 0.55, d.mult - 0.08); else if (d.I < hi) d.mult = Math.min(1, d.mult + 0.04);
  if (d.I > hi || d.calm > 0 || h.health < 3) { d.slots = Math.max(smin, d.slots - 1); d.cap = Math.max(3, d.cap - 2); }
  else if (d.I < lo && fighting > 0) { d.slots = Math.min(smax, d.slots + 1); d.cap = Math.min(30, d.cap + 2); }
  else if (d.I < lo) d.cap = Math.min(30, d.cap + 1);
  // hand out the attack slots to the closest soldiers; the rest hang back around Wemmbu
  const list = foes().filter(f => !f.always && f.castKey !== 'SpokeIsHere' && f.castKey !== 'Flowtives' && f.castKey !== 'Nitenly').sort((a, b) => Math.abs(a.x - h.x) - Math.abs(b.x - h.x));
  list.forEach((f, i) => { f.heroToken = i < d.slots; if (f.bot && !f.heroToken) f.bot.gap = 6 + (f.id % 4); });
  for (const f of foes()) if (!list.includes(f)) f.heroToken = true;   // the named fighters (Flowtives, Spoke, Nitenly) always come for you
}
// battles ask the director how many NULL may be on the field at most
const dirCap = cap => G.dir ? Math.min(cap, G.dir.cap + partySize() * 2) : cap;

// ===== MAIN LOOP =====
function tick() {
  fadeTick();
  if (VS.live && !vsHost()) { vsGuestTick(); return; }
  if (G.mode === 'menu') { G.tick++; menuTick(); return; }
  if (!['play', 'duel', 'dead', 'result', 'ending'].includes(G.mode)) return;
  G.tick++;
  if (G.mode === 'play') { scriptTick(); dlgTick(); if (G.objTimer != null && !G.cine && G.objTimer > 0) G.objTimer--; if (!G.cine) directorTick(); }
  VS.inTick = VS.live; if (G.mode === 'duel') duelTick();
  if (VS.live) vsHostTick(); else {
  for (const p of G.players) { if (p.gone) continue; if (p.pilot) { p.key = p.pilot(p) || {}; continue; } if (p.human && !(window.__AUTO && p.bot)) readInput(p); else { botTick(p); if (G.icarts.length) cartDodge(p); } if (p.human && window.__AUTO && G.cine) p.key = {}; if (p.human && window.__KEYS && !G.cine) p.key = window.__KEYS(p); }
  G.clickUse = false; tapped.clear();
  if (!fightOn()) for (const p of G.players) p.key = {};
  for (const p of G.players) if (!p.gone) physics(p);
  const loc = lpOn(); if (loc) { lpPush(); for (const I of LPX.in) I.tapped.clear(); } else separate();
  for (const p of (loc ? G.tick % 2 : G.players.some(q => q.twin) && mix32(G.tick, 3) & 1) ? G.players.slice().reverse() : G.players) if (!p.gone) { actions(p); }
  updateProj(); if (G.icarts.length) cartsTick(); updateItems(); updateStrikes(); updateWebs(); ep30Tick(); ep3Tick();
  for (const p of G.players) { if (!p.gone) { voidCheck(p); timers(p); } p.prev = p.key; if (p.hitFlash > 0) p.hitFlash--; }
  }
  for (const sh of G.ships || []) { if (sh.follow && G.hero) sh.tx = G.hero.x + sh.off; if (sh.tx != null) sh.x += clamp(sh.tx - sh.x, -sh.sp, sh.sp); if (sh.glow > 0) sh.glow--; }
  G.players = G.players.filter(p => p.alive || p.human || p.deadT < 90 || (G.boss && G.boss.p === p));
  funTick(); funTalk(); feelTick();
  if (VS.live) { VS.inTick = false; vsSpeak(); }
  if (G.tick % 2 === 0) updateParts();
}
let last = 0, acc = 0, fpsT = 0, fpsN = 0;
const STEP = 1 / CFG.TPS;
// The picture behind the simple menu stands still: it is drawn a few times after it changes, and then the page rests.
// (The library has a loop of its own, and a game being played is drawn as always.)
let stillN = 0;
const menuRests = () => G.mode === 'menu' && !LIB.on && !VS.live;
function restFrame(t) {
  last = t / 1000; acc = 0; setTimeout(() => requestAnimationFrame(frame), 125); MUSIC.update(8); SFX.update(); updateTouchVis();
  if (G.menuT === 0) { for (let i = 0; i < 90; i++) { G.tick++; menuTick(); } stillN = 8; document.getElementById('fps').style.display = 'none'; }
  if (stillN > 0 && G.players.length) { stillN--; drawWorld(1); }
}
function frame(t) {
  if (menuRests()) { restFrame(t); return; }
  requestAnimationFrame(frame); const w0 = performance.now();
  const now = t / 1000; let dt = now - last; last = now;
  if (dt > 0.25) dt = 0.25;
  if (!G.paused && G.mode !== 'boot' && !LIB.on) {
    acc += dt; let n = 0;
    while (acc >= STEP && n < 5) { if (funHold()) SM.k++; else { tick(); SM.k = 0; } acc -= STEP; n++; } SFX.demo = false;
    if (n >= 5) acc = 0;
  }
  MUSIC.update(); SFX.update();
  if (LIB.on) return;
  updateTouchVis();
  arCaps(); if (G.mode !== 'boot' && G.players.length && !(G.lagT > 0 && G.tick % 17 > 1)) { const net = VS.live && (vsHost() ? vsShowGuest(last * 1000) : (vsShow(last * 1000), null)); SM.step = dt * 60; (lpOn() ? lpDraw : drawWorld)(G.paused ? 1 : smAlpha(acc / STEP)); if (net) net(); }
  fpsN++; fpsT += dt; if (playing() && !G.paused) fpsNote(performance.now() - w0);
  if (fpsT >= 0.5) { if (playing() && !G.paused) fpsGot(fpsN / fpsT); const el = document.getElementById('fps'); el.style.display = G.settings.fps ? 'block' : 'none'; if (G.settings.fps) el.textContent = Math.round(fpsN / fpsT) + ' fps'; fpsT = 0; fpsN = 0; }
}

// ===== OVERLAYS =====
const overlayStack = [];
function overlayOpen(id) { return overlayStack.includes(id); }
function openOverlay(id, replace) {
  if (libTakes(id)) return;
  if (replace) { overlayStack.forEach(o => document.getElementById(o).classList.remove('show')); overlayStack.length = 0; }
  else if (overlayStack.length) document.getElementById(overlayStack[overlayStack.length - 1]).classList.remove('show');
  overlayStack.push(id);
  document.getElementById('toast').style.display = 'none'; const el = document.getElementById(id); el.classList.add('show');
  if (id === 'title') setTitleLabels();
  if (id === 'chapters' || id === 'credits') showEpisodeText();
  if (id === 'chapters') buildChapters();
  if (id === 'duels') buildDuels();
  if (id === 'settings') buildSettings();
  if (id === 'keys') buildKeys();
  if (id === 'books') buildBooks(); if (id === 'app') appPage();
  if (id === 'pause') paintSound(); if (id === 'how') buildHow();
  if (id === 'result') el.classList.toggle('win', G.mode === 'result' && !!(G.match && G.match.score[0] > G.match.score[1]));
  if (id === 'result') document.getElementById('resSetup').style.display = G.lastKind === 'duel' ? '' : 'none';
  const f = el.querySelector('.btn.primary'); if (f && !G.touch) setTimeout(() => f.focus({ preventScroll: true }), 30);
}
function backOverlay() {
  const id = overlayStack.pop(); if (id === 'app') appLeave(); if (id) document.getElementById(id).classList.remove('show'); if (id === 'duels' && LIB.on) LIB.lib.refresh();   // the book in the library shows the same kit
  if (rebinding) cancelRebind();
  if (overlayStack.length) { const top = overlayStack[overlayStack.length - 1]; document.getElementById(top).classList.add('show'); if (top === 'title') setTitleLabels(); }
  else if (G.mode === 'menu') openOverlay('title', true);
  else if (G.paused) openOverlay('pause', true);
  else if (G.mode === 'dead' || G.mode === 'result') openOverlay('result', true);
  else if (G.mode === 'ending') openOverlay('ending', true);
}
function closeAllOverlays() { overlayStack.forEach(o => document.getElementById(o).classList.remove('show')); overlayStack.length = 0; }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act; SFX.unlock(); MUSIC.unlock();
  SFX.play('click', { vol: 0.6 });
  if (a === 'episode' && !epOpen(EPISODES.find(e => e.id === b.dataset.ep))) toast(epLockText(EPISODES.find(e => e.id === b.dataset.ep)), 2600);
  else if (a === 'episode') { if (G.save.ep !== b.dataset.ep) { selectEpisode(b.dataset.ep); if (overlayOpen('chapters')) buildChapters(); if (G.mode === 'menu') enterMenu(); const nb = document.querySelector('.ov.show [data-act="episode"].on'); if (nb) nb.focus(); } }
  else if (a === 'continue') startStory();
  else if (a === 'nextep') { const e = epAfter(EP()); if (e && epOpen(e)) { selectEpisode(e.id); closeAllOverlays(); startStory(); } }
  else if (['chapters', 'duels', 'books', 'how', 'settings', 'keys', 'credits', 'app'].includes(a)) openOverlay(a);
  else if (a === 'back') backOverlay();
  else if (a === 'tower') towerView('home');
  else if (a === 'practice') prView();
  else if (a === 'rush') brView();
  else if (a === 'arback') { if (G.match && G.match.br) brView(BR.from); else prShow(PR.move, true); }
  else if (a === 'trims') trimView();
  else if (a === 'shop') shopView();
  else if (a === 'friend') vsView(NET.on ? VS.view : 'home');
  else if (a === 'mute') soundOn(!!G.settings.mute);
  else if (a === 'library') switchMenu('library');
  else if (a === 'resume') resumeGame();
  else if (a === 'restart' || a === 'retry') retry();
  else if (a === 'menu') toMenu();
});
document.getElementById('dlg').addEventListener('click', () => dlgAdvance());
document.getElementById('skipBtn').addEventListener('click', e => { e.stopPropagation(); dlgSkip(); });

function skinCanvas(key, h) {
  const sk = R.skins[key]; const c = document.createElement('canvas');
  if (!sk) { c.width = 1; c.height = h; return c; }
  const sc = h / sk.img.height; c.width = Math.ceil(sk.img.width * sc); c.height = h;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(sk.img, 0, 0, c.width, c.height);
  c.style.cssText = 'float:right;margin:0 0 4px 8px;image-rendering:pixelated';
  return c;
}
// ===== SETTINGS =====
const SETTINGS_UI = [
  ['Story', [
    ['diff', 'Difficulty', 'Easy: enemies hit softer, more apples. Hard: the opposite.', Object.keys(DIFF).map(k => [k, DIFF[k].name])],
    ['textSpeed', 'Text speed', 'How fast dialogue types out.', [['slow', 'Slow'], ['normal', 'Normal'], ['fast', 'Fast'], ['instant', 'Instant']]],
    ['smashPreview', 'Smash preview', 'Shows how hard your mace would hit while you fall.', [[true, 'On'], [false, 'Off']]],
    ['aimPath', 'Pearl aim path', 'Dots showing where an aimed pearl will go.', [[true, 'On'], [false, 'Off']]],
    ['dmgNumbers', 'Damage numbers', '', [[true, 'On'], [false, 'Off']]],
  ]],
  ['Sound & Display', [
    ['mute', 'Sound', 'The M key does the same, anywhere.', [[false, 'On'], [true, 'Off']]],
    ['volume', 'Volume', '', 'range'],
    ['music', 'Music', '', 'range'],
    ['gfx', 'Graphics', 'High adds motion blur, but only to what is really fast: swings, falls, lunges, gliding, pearls and arrows. Everything else stays sharp.', [['normal', 'Normal'], ['high', 'High']]],
    ['shake', 'Screen shake', '', [['off', 'Off'], ['low', 'Low'], ['on', 'On']]],
    ['theme', 'Menu theme', '', [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']]],
    ['fps', 'Show FPS', '', [[false, 'Off'], [true, 'On']]],
    ['fpsCheck', 'More FPS', 'The game has no limit of its own. Stuck at 60? This finds out what holds it back.', 'check'],
    ['app', 'Full screen', '', 'app'],
    ['menuKind', 'Main menu', 'Simple opens quickly and is easy on the computer. Switching loads the page again, your progress stays.', [['simple', 'Simple'], ['library', 'Library']]],
  ]],
  ['Particles', [
    ['pTotem', 'Totem pop', '', 'lvl'], ['pHit', 'Hits, crits and pearls', '', 'lvl'], ['pWind', 'Wind bursts', '', 'lvl'],
    ['pBreak', 'Explosions and debris', '', 'lvl'], ['pRain', 'Rain', '', 'lvl'],
  ]],
];
let setTab = 0;
function buildSettings() {
  const tabs = document.getElementById('setTabs'); tabs.innerHTML = '';
  SETTINGS_UI.forEach((t, i) => { const b = document.createElement('button'); b.className = 'btn small' + (i === setTab ? ' on' : ''); b.textContent = t[0]; b.onclick = () => { setTab = i; SFX.play('click', { vol: 0.5 }); buildSettings(); }; tabs.appendChild(b); });
  const body = document.getElementById('setBody'); body.innerHTML = '';
  const grid = document.createElement('div'); grid.className = 'set';
  for (const [key, label, hint, opts] of SETTINGS_UI[setTab][1]) {
    if (key === 'menuKind' && !(window.__canLib && (G.mode === 'menu' || LIB.on))) continue;   // not in the middle of a level
    if (key === 'app' && !appWay()) continue;
    const l = document.createElement('label'); l.innerHTML = label + (hint ? `<span class="hint">${hint}</span>` : ''); grid.appendChild(l);
    if (opts === 'range') {
      const r = document.createElement('input'); r.type = 'range'; r.min = 0; r.max = 1; r.step = 0.05; r.value = G.settings[key];
      r.oninput = () => { G.settings[key] = +r.value; if (key === 'volume') SFX.setVol(+r.value); persist(); };
      r.onchange = () => SFX.play('click', { vol: 0.8 });
      grid.appendChild(r); continue;
    }
    if (opts === 'app') { l.innerHTML = appRow()[0] + `<span class="hint">${appRow()[1]}</span>`; const b = document.createElement('button'); b.type = 'button'; b.className = 'btn small'; b.textContent = appRow()[2]; b.dataset.act = 'app'; grid.append(b); continue; }
    if (opts === 'check') { const b = document.createElement('button'), out = document.createElement('div'); b.type = 'button'; b.className = 'btn small'; b.id = 'fpsGo'; b.textContent = 'Check'; out.className = 'fpsout'; out.hidden = true; out.setAttribute('aria-live', 'polite'); b.onclick = () => { SFX.play('click', { vol: 0.5 }); fpsCheck(b, out); }; grid.append(b, out); continue; }
    const list = opts === 'lvl' ? [['off', 'Off'], ['min', 'Minimal'], ['full', 'Full']] : opts;
    const seg = document.createElement('div'); seg.className = 'seg';
    for (const [v, t] of list) {
      const b = document.createElement('button'); b.textContent = t; if ((key === 'menuKind' ? LIB.on ? 'library' : 'simple' : G.settings[key]) === v) b.className = 'on';
      b.onclick = () => { if (key === 'menuKind') { if (b.className !== 'on') switchMenu(v); return; } G.settings[key] = v; persist(); if (key === 'mute') soundOn(!v); applyTheme(); SFX.play('click', { vol: 0.5 }); buildSettings(); };
      seg.appendChild(b);
    }
    grid.appendChild(seg);
  }
  body.appendChild(grid);
}
// the artifact frame blocks confirm(): press twice to reset
let resetArm = 0;
document.getElementById('setReset').onclick = e => {
  const b = e.currentTarget;
  if (Date.now() - resetArm > 3000) { resetArm = Date.now(); b.textContent = 'Press again to reset'; setTimeout(() => { b.textContent = 'Reset all settings'; }, 3000); return; }
  resetArm = 0; b.textContent = 'Reset all settings';
  G.settings = Object.assign({}, SET_DEFAULT); SFX.setVol(G.settings.volume); persist(); applyTheme(); buildSettings(); toast('Settings reset');
};
// wipe everything this game keeps on this device: chapter progress, duel records, settings and keybinds
let wipeArm = 0;
document.getElementById('saveWipe').onclick = e => {
  const b = e.currentTarget;
  if (Date.now() - wipeArm > 3000) { wipeArm = Date.now(); b.textContent = 'Press again: delete all progress'; setTimeout(() => { b.textContent = 'Delete save'; }, 3000); return; }
  wipeArm = 0; b.textContent = 'Delete save';
  try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* storage blocked */ }
  loadSave(); setTitleLabels(); if (G.mode === 'menu') enterMenu();                        // back to the first episode, the others are locked again
  applyTheme(); SFX.setVol(G.settings.volume); buildSettings();
  toast('Save deleted. You start again with the first episode.', 3000);
};
function applyTheme() { const t = G.settings.theme; if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t); }
function buildKeys() {
  const host = document.getElementById('kbList'); host.innerHTML = '';
  for (const a of ACTIONS) {
    const l = document.createElement('span'); l.textContent = ACTION_LABEL[a]; host.appendChild(l);
    const b = document.createElement('button'); b.className = 'btn small k'; b.textContent = keyName(G.keys[a]);
    b.onclick = () => startRebind(a, b); host.appendChild(b);
  }
}
function startRebind(a, btn) { if (rebinding) cancelRebind(); rebinding = { a, btn }; btn.classList.add('wait'); btn.textContent = 'Press a key'; }
function cancelRebind() { if (!rebinding) return; rebinding.btn.classList.remove('wait'); rebinding.btn.textContent = keyName(G.keys[rebinding.a]); rebinding = null; }
function finishRebind(code) {
  if (code === 'Escape') { cancelRebind(); return; }
  const { a } = rebinding;
  for (const b of ACTIONS) if (G.keys[b] === code && b !== a) G.keys[b] = G.keys[a];
  G.keys[a] = code; rebinding = null; persist(); buildKeys(); SFX.play('click', { vol: 0.5 });
}
document.getElementById('kbReset').onclick = () => { G.keys = Object.assign({}, KEYS_DEFAULT); persist(); buildKeys(); };

// ===== BOOT =====
function loadImage(src) { return new Promise(res => { if (!src) return res(null); const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
// sounds: a few at a time, the click first; wait: a pause in between, so nobody notices the work
async function unpackSounds(many, wait, on) {
  const S = window.__A && window.__A.snd; if (!S) return; const L = Object.keys(S).sort((a, b) => (b === 'click') - (a === 'click'));
  for (let i = 0; i < L.length; i += many) { await Promise.all(L.slice(i, i + many).map(k => SFX.decode(k, S[k]).then(() => { delete S[k]; }))); if (on) on(Math.min(1, (i + many) / L.length)); if (wait) await new Promise(r => setTimeout(r, wait)); }
}
async function boot() {
  loadSave(); applyTheme();
  R.cv = document.getElementById('game'); R.g = R.cv.getContext('2d');
  R.cv.addEventListener('pointerdown', e => {
    if (!playing()) return;
    if (G.cine && dlgOpen()) { dlgAdvance(); return; }
    if (e.pointerType === 'mouse' && e.button === 0) { G.clickUse = true; G.mouseHeld = true; }
  });
  SFX.init();
  const A = window.__A || { snd: {}, skins: {}, equip: {} };
  R.map = A.map || {};
  const raw = {};
  const jobs = [];
  jobs.push(['Textures', () => loadImage(A.atlas).then(i => { R.atlas = i; })]);
  jobs.push(['Sky', () => loadImage(A.clouds).then(i => { R.clouds = i; })]);
  jobs.push(['Sky', () => loadImage(A.endsky).then(i => { R.endsky = i; })]);
  jobs.push(['Sky', () => loadImage(A.rain).then(i => { R.rainTex = i; })]);
  jobs.push(['Sky', () => loadImage(A.snow).then(i => { R.snowTex = i; })]);
  jobs.push(['Sky', () => loadImage(A.portalTex).then(i => { R.portalTex = i; })]);
  if (A.trims) jobs.push(['Armor', () => loadImage(A.trims.d).then(i => { TRC.img = i; })]);
  for (const k in A.skins) jobs.push(['Player skins', () => loadImage(A.skins[k].d).then(i => { raw[k] = i; })]);
  for (const k in A.equip) jobs.push(['Armor', () => loadImage(A.equip[k]).then(i => { R.equip[k] = i; })]);
  let done = 0;
  const upd = label => { const f = done / jobs.length; window.__bar(window.__FILES ? .85 + .15 * f : f, label); };
  upd('Loading');
  for (let i = 0; i < jobs.length; i += 6) await Promise.all(jobs.slice(i, i + 6).map(j => Promise.resolve().then(j[1]).catch(() => {}).then(() => { done++; upd(j[0]); })));
  // player sprites from the real skins, plus armoured variants for NULL and the bandits
  for (const k in raw) if (raw[k]) R.skins[k] = buildSprite(raw[k], A.skins[k].slim);
  R.raw = raw;
  const E = R.equip;
  // NULL: black skins in full netherite, flow-trimmed (netherite trim), Protection IV
  if (raw.null) R.skins.null_armored = buildSprite(raw.null, false, { tex: E.netherite_flow || E.netherite, legs: E.netherite_flow_legs || E.netherite_legs, chest: true, legsOn: true, boots: true, helmet: true });
  // the Invisible Mafia: nobody inside the armour. Untrimmed, copper, iron, gold and diamond eye trims on the chestplate
  const blank = document.createElement('canvas'); blank.width = blank.height = 64;
  for (const m of ['none', 'copper', 'iron', 'gold', 'diamond']) R.skins['mafia_' + m] = buildSprite(blank, false, { tex: E.netherite, chestTex: E['netherite_eye_' + m] || E.netherite, legs: E.netherite_legs, chest: true, legsOn: true, boots: true, helmet: true, empty: true });
  const RANK_COL = { none: '#b9b2cf', copper: '#e88a55', iron: '#f4f4f4', gold: '#ffd23f', diamond: '#63f0ec' };
  for (const m in RANK_COL) { const sk = R.skins['mafia_' + m], c = document.createElement('canvas'); c.width = sk.img.width; c.height = sk.img.height; const x = c.getContext('2d'); x.drawImage(sk.img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = RANK_COL[m]; x.fillRect(0, 0, c.width, c.height); sk.glow = c; }
  R.skins.creeper = mobSprite('x:creeper', 26);
  if (raw.null) R.skins.wraith_armored = buildSprite(raw.null, false, { tex: E.netherite_rib || E.netherite, legs: E.netherite_rib_legs || E.netherite_legs, chest: true, legsOn: true, boots: true, helmet: true });
  ['kai', 'noor', 'zuri', 'efe', 'makena', 'sunny'].forEach((n, i) => {
    const img = raw['default_' + n]; if (!img) return;
    const m = i % 2 ? 'chainmail' : 'iron';
    R.skins['bandit_' + n] = buildSprite(img, false, { tex: E[m], legs: E[m + '_legs'], chest: true, legsOn: i % 3 !== 0, boots: true, helmet: i % 2 === 0 });
  });
  resize(); window.addEventListener('resize', () => { resize(); stillN = 3; if (overlayOpen('chapters')) buildChapters(); });
  try { await Promise.all([document.fonts.load('16px UPix'), document.fonts.load('500 16px Rubik')]); } catch (e) { /* the fallback fonts are fine */ }
  buildTouch(); layoutTouch(); paintTouchIcons();
  if (('ontouchstart' in window || navigator.maxTouchPoints > 0) && window.matchMedia && matchMedia('(pointer: coarse)').matches) G.touch = true;
  window.__bar(1, 'Ready');
  // the library waits for its own files and for all sounds; the simple menu opens now and the sounds come after it
  let lib = false;
  if (await window.__pick === 'library') { const got = await Promise.all([needPart('lib'), needPart('snd')]); await unpackSounds(6, 0, f => window.__lp(3, f * .5)); lib = got[0] && libCan(); }
  if (lib) LIB.on = true; else { document.documentElement.classList.remove('lib0'); const l = document.querySelector('.lib-load'); if (l) l.remove(); }
  document.getElementById('boot').style.display = 'none';
  enterMenu();
  if (lib) libStart(); else { openOverlay('title', true); needPart('snd').then(() => unpackSounds(4, 60)); lpArrive(); }
  requestAnimationFrame(t => { last = t / 1000; requestAnimationFrame(frame); });
}
// test hooks
window.__G = G;
window.__T = { ST9, swordAttack, get BRING9() { return BRING9; }, get SM() { return SM; }, get FW() { return FW; }, get groundCut() { return groundCut; }, get shopView() { return shopView; }, get coins() { return coins; }, get shSave() { return shSave; }, get shOwn() { return shOwn; }, get shPrice() { return shPrice; }, get shList() { return shList; }, get normShop() { return normShop; }, get shTrim() { return shTrim; }, get trimView() { return trimView; }, get myTrim9() { return myTrim; }, get twinBrain() { return twinBrain; }, get twinMargin() { return twinMargin; }, get TWX() { return TWX; }, get rkBotSpec() { return rkBotSpec; }, get realDuel() { return startDuel; }, get rkBot() { return rkBot; }, get skPart() { return skPart; }, get vsDraw() { return vsDraw; }, get skKnow() { return skKnow; }, get skEvidence() { return skEvidence; }, get SKCAL() { return SKCAL; }, get plRun() { return plRun; }, get plSum() { return plSum; }, get plNew() { return plNew; }, get plBook() { return plBook; }, get plNext() { return plNext; }, get plTotal() { return plTotal; }, get rkTwin() { return rkTwin; }, get twinElo() { return twinElo; }, get twinSkill() { return twinSkill; }, get TWINSTYLES() { return TWINSTYLES; }, get TWINELO() { return TWINELO; }, get normSkill() { return normSkill; }, get normRush() { return normRush; }, get normPractice() { return normPractice; }, get PRMOVES() { return PRMOVES; }, get PR() { return PR; }, get prView() { return prView; }, get prShow() { return prShow; }, get prStart() { return prStart; }, get prCatchAt() { return prCatchAt; }, get BOSSES() { return BOSSES; }, get BR() { return BR; }, get brView() { return brView; }, get brStart() { return brStart; }, get brScene() { return brScene; }, get brTime() { return brTime; }, get WORLDS() { return WORLDS; }, get resetScene() { return resetScene; }, get solidAt() { return solidAt; }, get W() { return W; }, get RF() { return RF; }, get rfSkip() { return rfSkip; }, get rfStop() { return rfStop; }, get rfSnd() { return rfSnd; }, get vsClean() { return vsClean; }, get vsGone() { return vsGone; }, get rkQuit() { return rkQuit; }, get RK() { return RK; }, get rkFind() { return rkFind; }, get rkRun() { return rkRun; }, get rkBot() { return rkBot; }, get RKPOW() { return RKPOW; }, get rkRules() { return rkRules; }, get rkRound() { return rkRound; }, get rkCount() { return rkCount; }, get rkWide() { return rkWide; }, get rkOf() { return rkOf; }, get normRanked() { return normRanked; }, get skinOf() { return skinOf; }, get gearStats() { return gearStats; }, get trimKey() { return trimKey; }, get trimmed() { return trimmed; }, get trimClean() { return trimClean; }, get myTrim() { return myTrim; }, get trMat() { return trMat; }, get LPX() { return LPX; }, get LS9() { return LS9; }, lpStart: () => lpStart(), lpOn: () => lpOn(), lpDraw: a => lpDraw(a), get VSKITS() { return VSKITS; }, get vsRules() { return vsRules; }, get normKit() { return normKit; },  lpKeys: i => lpKeys(i), lpFrom: (...a) => lpFrom(...a), get CO() { return VS.co; }, floor9, climber9, get coBegin() { return coBegin; }, get coEyes() { return coEyes; }, get coGive() { return coGive; }, get coNext() { return coNext; }, towerPlan, get coHostTick() { return coHostTick; }, get coOver() { return coOver; }, vsWire: () => vsWire(), get kmList() { return () => kmList(kmScope()); }, get kmAfter() { return kmAfter; }, get KM() { return KM; }, get coFloor() { return coFloor; }, get coTurns() { return coTurns; }, get coTake() { return coTake; }, get coClean() { return coClean; }, get coCleared() { return coCleared; }, duelGround, T9, FLOORS9, TWR, get TV() { return TV; }, towerFloor, towerView, towerPlan, towerTake, towerStart, climbTick, CARDS9, BOX9, newRun9, offer9, normTower, boxPick, startRestock, BIOMES, lieOf, get NET() { return NET; }, vsPath, get VS() { return VS; }, netHost, netJoin, netEnd, netLost, vsLeave, vsView, drawWorld, get CAST() { return CAST; }, FUN, cartKit, CART, cartHearts, placeRail, instaCart, cartsClear, railSpot, 
  WORLDS, BL, pirate, addWither, addLoot, setGear, mend, dress, zombie, resetScene, W, PROGRESS, EPISODES, selectEpisode, epOpen, partComplete, WEB, placeWeb, putWeb, predictPos, websOn, startRestock, spawn, spawnHero, SwordAddon, SLOTS, SW_A, get CHAPTERS() { return CHAPTERS; }, partySize: () => G.players.filter(q => q.team === 0 && q.alive && !q.gone && !q.npc).length, mkBrain, makeBot, DUELS, spawnAlly, mafia, setB, clearWebs, hurt, killPlayer, dlgAdvance, placeFighter, groundTop, OPS, startPart, startDuel: quickDuel, customDuel: c => startDuel(Object.assign(normDuel(c), { test: true })), normDuel, duelList, startStrike: callOrbital, toMenu, XC, C, foes, CFG, R, SFX, DLG,
  rowY, tick, G, keyDown: c => { down.add(c); tapped.add(c); }, keyUp: c => down.delete(c),
  skip() { if (G.mode !== 'play' || !G.script) return; dlgClose(); G.script.done = true; G.cine = false; G.objective = ''; partComplete(); },
  god(on) { if (G.hero) G.hero.dmgTaken = on === false ? 1 : 0; },
};
