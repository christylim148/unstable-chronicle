// ===== TWO PLAYERS ON ONE PC =====
// Two people, one screen, no line: both fighters run through the game's normal steps, each with keys of his own.
// The browser never says which keyboard a key came from. So there are two ways:
//  - different keys: works at once, with one keyboard or with two
//  - two keyboards: a small program on the PC (tools/keyboards/keyboard-helper.py) reads which keyboard it was and tells the game. Then both may use the same keys
const LPURL = 'ws://127.0.0.1:38917', LPFILE = 'https://uustorymode2d.netlify.app/keyboard-helper.py';
const LPKEYS2 = { left: 'KeyJ', right: 'KeyL', jump: 'KeyI', use: 'KeyK', wind: 'KeyN', lunge: 'Period', vpearl: 'Comma', apearl: 'KeyU', fpearl: 'Semicolon', eat: 'KeyO', s1: 'Digit8', s2: 'Digit9', web: 'Digit0', rocket: 'BracketLeft', orbital: 'BracketRight', box: 'Quote', xp: 'Slash' };
const LPACT = ACTIONS.filter(a => a !== 'xp'), lpIn = () => ({ down: new Set(), tapped: new Set() }), lpCam = () => ({ x: 0, y: 0, s: 2, init: false, focus: null, zoom: 1 });
const LPX = { in: [lpIn(), lpIn()], cams: [lpCam(), lpCam()], cv: [null, null], msg: [null, null], lit: [null, null], P: [], ws: null, st: 'off', why: '', dev: [], ask: -1, hold: null, note: '', bind: null, clash: null, listen: false, n: 0, part: '', split: false };
// ---------- what is kept ----------
const lpCodes = (d, def) => { const o = {}; for (const a of ACTIONS) o[a] = d && typeof d[a] === 'string' && /^[A-Za-z0-9]{2,20}$/.test(d[a]) ? d[a] : def[a]; return o; };
const LS9 = (d => { d = d && typeof d === 'object' ? d : {}; const K = d.keys || {}, q = (L, i) => Array.isArray(L) ? L[i] : null, who = [0, 1].map(i => vsClean({ name: q(d.names, i) || 'Player ' + (i + 1), who: q(d.who, i) || (i ? 'FlameFrags' : '@Wemmbu') })); return { ppl: who, view: d.view === 'one' ? 'one' : 'split', two: d.two !== false, ids: [0, 1].map(i => typeof q(d.ids, i) === 'string' ? q(d.ids, i).slice(0, 40) : ''), known: [0, 1].map(i => vsText(q(d.known, i), 40)), rules: vsRules(d.rules), keys: { one: [lpCodes(q(K.one, 0), KEYS_DEFAULT), lpCodes(q(K.one, 1), LPKEYS2)], two: [lpCodes(q(K.two, 0), KEYS_DEFAULT), lpCodes(q(K.two, 1), KEYS_DEFAULT)] } }; })(netSaved.loc);
const lpKeep = () => { const S = LS9; netSaved.loc = { names: S.ppl.map(p => p.name), who: S.ppl.map(p => p.who), view: S.view, two: S.two, ids: S.ids, known: S.known, rules: S.rules, keys: S.keys }; netStore(); };
const lpKeys = i => LS9.keys[LS9.two ? 'two' : 'one'][i], lpName = i => LS9.ppl[i].name, lpPaired = () => LPX.st === 'on' && LS9.ids.every(id => id && LPX.dev.some(d => d.id === id)), lpReady = () => LS9.two ? lpPaired() : !lpClash().length;
// keys both would use: only a problem when they share one set
function lpClash() { if (LS9.two) return []; const [A, B] = LS9.keys.one, L = []; for (const a of LPACT) for (const b of LPACT) if (A[a] === B[b]) L.push([a, b, A[a]]); return L; }

// ---------- the keys ----------
const lpOn = () => !!(G.match && G.match.loc && G.lastKind === 'duel' && (G.mode === 'duel' || G.mode === 'result')), lpFree = () => { for (const I of LPX.in) { I.down.clear(); I.tapped.clear(); } };
function lpRead(p) { const I = LPX.in[p.lp - 1], K = lpKeys(p.lp - 1), k = {}; if (playing()) for (const a of ACTIONS) if (I.down.has(K[a]) || I.tapped.has(K[a])) k[a] = true; if (p.no) vsNo(p, k); p.key = k; }
function lpPut(i, code, on, again) { const I = LPX.in[i]; if (on) { I.down.add(code); if (!again) I.tapped.add(code); lpLight(i, code); } else I.down.delete(code); }
const lpMenu = () => overlayOpen('mp') && /^(loc|lp)/.test(VS.view), lpTyping = () => /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
// the browser's own key events. In a match they count only when the two use different keys; the helper's keys come over the line
function lpEvent(e) {
  const on = e.type === 'keydown', c = e.code; if (!c) return; if (LPX.bind || LPX.ask >= 0) { if (c === 'Escape') { if (on) { e.preventDefault(); e.stopImmediatePropagation(); LPX.bind = null; LPX.ask = -1; LPX.note = ''; vsDraw(); } return; } e.preventDefault(); e.stopImmediatePropagation(); if (on && LPX.bind && !LS9.two && !e.repeat) lpBound(LPX.bind.i, c); return; }
  if (lpOn() && playing()) { if (c === 'Escape' || /^F\d+$/.test(c)) return; e.preventDefault(); e.stopImmediatePropagation(); if (on) SFX.unlock(); if (!LS9.two) lpShare(c, on, e.repeat); return; }
  if (!on) { for (const I of LPX.in) I.down.delete(c); return; } if (lpMenu() && !LS9.two && !lpTyping() && !e.repeat) for (const i of [0, 1]) if (LPACT.some(a => lpKeys(i)[a] === c)) lpLight(i, c);
}
function lpShare(c, on, again) { for (const i of [0, 1]) if (LPACT.some(a => lpKeys(i)[a] === c)) lpPut(i, c, on, again); }
for (const ev of ['keydown', 'keyup']) window.addEventListener(ev, lpEvent, true);
// another window: nobody goes on running
window.addEventListener('blur', () => { LPX.away = true; lpFree(); lpListen(); if (lpOn() && playing()) pauseGame(); }); for (const ev of ['focus', 'pointerdown', 'keydown']) window.addEventListener(ev, e => { if (LPX.away && (ev !== 'focus' || e.target === window)) { LPX.away = false; lpListen(); } }, true);

// ---------- the helper: which keyboard was it? ----------
function lpConnect() {
  lpDrop(); LPX.st = 'try'; LPX.why = ''; let w; try { w = new WebSocket(LPURL); } catch (e) { LPX.st = 'off'; LPX.why = 'off'; vsDraw(); return; } LPX.ws = w; vsDraw();
  w.onmessage = e => { if (LPX.ws !== w) return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.t === 'hello') { if (m.v !== 1) { LPX.why = 'version'; lpDrop(); vsDraw(); return; } LPX.st = 'on'; LPX.why = ''; lpDevs(m.devices); if (!lpPaired() && lpMenu()) lpPair(); } else if (LPX.st !== 'on') return; else if (m.t === 'devices') lpDevs(m.devices); else if (m.t === 'key') lpFrom(String(m.id), String(m.code), !!m.down, !!m.repeat); };
  w.onclose = e => { if (LPX.ws !== w) return; const was = LPX.st; LPX.ws = null; LPX.st = 'off'; LPX.listen = false; LPX.dev = []; LPX.ask = -1; lpFree(); if (was === 'on') { LPX.why = e.reason === 'replaced' ? 'other' : 'gone'; lpLost(); } else { LPX.why = LPX.why || 'off'; lpDenied(); } if (lpMenu()) vsDraw(); };
}
function lpDrop() { const w = LPX.ws; LPX.ws = null; LPX.st = 'off'; LPX.listen = false; LPX.dev = []; if (w) { w.onclose = w.onmessage = null; try { w.close(); } catch (e) { /* is closed */ } } }
// did the browser itself say no? It only tells through the permission
async function lpDenied() { for (const name of ['loopback-network', 'local-network-access']) try { const p = await navigator.permissions.query({ name }); if (p.state === 'denied') { LPX.why = 'denied'; if (lpMenu()) vsDraw(); return; } } catch (e) { /* does not know this one */ } }
function lpDevs(L) { LPX.dev = (Array.isArray(L) ? L : []).filter(d => d && d.id).map(d => ({ id: String(d.id).slice(0, 40), name: vsText(d.name, 40) || 'Keyboard' })); LS9.ids.forEach((id, i) => { const d = LPX.dev.find(q => q.id === id); if (d) LS9.known[i] = d.name; else LPX.in[i].down.clear(); }); lpListen(); if (LS9.two && LS9.ids.every(Boolean) && !lpPaired()) lpLost(); else if (VS.view === 'lpl' && lpPaired()) vsDraw(); if (lpMenu()) vsDraw(); }
function lpFrom(id, code, on, again) {
  if (LPX.hold) { if (!on && LPX.hold.id === id && LPX.hold.code === code) { LPX.hold = null; if (LPX.ask >= 0) { LPX.ask = LPX.next; vsDraw(); } } return; }
  if (LPX.ask >= 0) { if (!on || again || code === 'Escape') return; const i = LPX.ask, o = LS9.ids[1 - i]; if (id === o && LPX.dev.some(d => d.id === o)) { LPX.note = 'That is ' + lpName(1 - i) + '\u2019s keyboard. Press a key on the other one.'; SFX.play('click', { vol: .5, rate: .6 }); vsDraw(); return; } LS9.ids[i] = id; LS9.known[i] = (LPX.dev.find(d => d.id === id) || { name: 'Keyboard' }).name; LPX.note = ''; LPX.hold = { id, code }; LPX.next = i === 0 && LPX.both ? 1 : -1; lpKeep(); SFX.play('levelup', { vol: .45, rate: 1.3 }); lpLight(i, code); vsDraw(); return; }
  const i = LS9.ids.indexOf(id); if (i < 0) return; if (LPX.bind) { if (on && !again && LPX.bind.i === i && code !== 'Escape') lpBound(i, code); return; } if (lpOn() && playing()) lpPut(i, code, on, again); else if (on && !again) lpLight(i, code);
}
// "Player 1, press any key": whoever answers first is his keyboard. Let go, then the other one
function lpPair(i) { LPX.both = i == null; if (LPX.both) LS9.ids = ['', '']; else LS9.ids[i] = ''; LPX.ask = i || 0; LPX.hold = null; LPX.note = ''; LPX.bind = null; vsDraw(); lpListen(); }
// keys are only asked for while they are needed: this page has the attention, and a match or one of these pages is open
function lpListen() { if (LPX.st !== 'on' || !LPX.ws) return; const want = LS9.two && !LPX.away && !document.hidden && document.hasFocus() && !lpTyping() && (lpOn() && playing() || lpMenu()); if (want === LPX.listen) return; LPX.listen = want; if (!want) lpFree(); try { LPX.ws.send(JSON.stringify({ t: 'listen', on: want })); } catch (e) { /* closing */ } }
setInterval(() => { if (LPX.st === 'on') lpListen(); else if (VS.view === 'lpl' && overlayOpen('mp') && LPX.st === 'off' && LPX.why !== 'other' && ++LPX.n % 4 === 0) lpConnect(); }, 400);
// a keyboard or the helper is gone in the middle of a match
function lpLost() { lpFree(); LPX.ask = -1; if (lpOn() && G.mode === 'duel' && LS9.two) { G.paused = true; SFX.hush(.15); if (VS.view !== 'lpl' || !overlayOpen('mp')) vsView('lpl'); else vsDraw(); } }

// ---------- a match ----------
function lpStart() {
  lpFree(); const r = LS9.rules = vsRules(LS9.rules); lpKeep(); if (LIB.on) libHide(); if (LIB.ok) LIB.back = null; closeAllOverlays(); dlgClose(); document.getElementById('toast').style.display = 'none'; resetScene(); G.script = null; G.dir = null; G.mode = 'duel'; G.lastKind = 'duel'; G.paused = false; tapped.clear(); down.clear(); setTouch(false);
  G.match = { loc: true, cfg: { turns: 0 }, list: [], round: 1, score: [0, 0], phase: 'count', t: 0, need: r.rounds, total: 1, r, seed: 1 + Math.random() * 4e9 >>> 0 }; lpField(); MUSIC.play('boss'); lpListen();
}
function lpField() {
  const m = G.match, r = m.r, KK = [r.a, r.b || r.a]; duelGround({ field: r.field, land: r.land, seed: m.seed, round: m.round }); G.players = []; G.proj = []; G.items = []; G.strikes = []; G.bubbles = []; G.webs = []; G.icarts = []; G.parts = []; G.floats = []; G.totemPop = null; G.restockOn = KK.some(k => k.boxes > 0); G.orbitalOn = false; G.orbitalCd = 300; G.orbitalMsg = '';
  LPX.P = LS9.ppl.map((c, i) => { const p = vsPlayer(c, i, r); p.lp = i + 1; p.orb9 = KK[i].orbitals > 0; p.box9 = KK[i].boxes > 0; return p; }); G.hero = LPX.P[0]; LPX.msg = [null, null]; LPX.cams = [lpCam(), lpCam()]; G.cam.init = false;
}
function lpTick() { const m = G.match; if (m.phase === 'end' && m.t >= 130) { if (Math.max(...m.score) >= m.need) { m.phase = 'over'; G.mode = 'result'; lpFree(); SFX.hush(.3); updateTouchVis(); vsView('lpo'); } else { m.round++; lpField(); m.phase = 'count'; m.t = 0; } } }
function lpDeath(p) { const m = G.match; if (m.phase !== 'fight') return; m.phase = 'end'; m.t = 0; m.score[1 - p.vs]++; SFX.play('win', { vol: .6 }); }
function lpPause() { G.paused = true; lpFree(); SFX.hush(.15); down.clear(); vsView('lpp'); }
function lpResume() { closeAllOverlays(); lpFree(); G.paused = false; VS.view = 'loc'; lpListen(); }
const lpToast = (p, t, ms) => { LPX.msg[p.lp - 1] = { t: String(t), end: G.tick + (ms || 1500) * .06 }; };
// nobody is a wall: they drift apart, as in a duel with a friend
function lpPush() { const [a, b] = LPX.P, x = b.x; softPush(a, b); const ax = a.x; a.x = 2 * a.px - a.px; a.x = ax; const d = b.x === x; if (d) softPush(b, a); }

// ---------- the picture: two halves, each with its own camera, or one for both ----------
function lpCanvas(i, w, h) { let c = LPX.cv[i]; if (!c) { c = LPX.cv[i] = document.createElement('canvas'); c.g9 = c.getContext('2d'); } if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
// everything a picture is made from belongs to player i while fn runs, and goes back afterwards, whatever happens
function lpAs(i, w, fn) {
  const O = [R.g, R.W, R.hs, R.vw, G.hero, G.keys, G.orbitalOn, G.restockOn], p = LPX.P[i], c = lpCanvas(i, w, R.H); try { R.g = c.g9; R.W = w; R.hs = Math.min(w / 440, R.H / 330); R.vw = LPX.split ? 1050 * R.dpr * clamp(w / R.dpr / 860, .5, 1.35) / R.dpr : w / R.dpr; G.hero = p; G.keys = lpKeys(i); G.orbitalOn = p.orb9; G.restockOn = p.box9; fn(c); } finally { [R.g, R.W, R.hs, R.vw, G.hero, G.keys, G.orbitalOn, G.restockOn] = O; }
}
function lpDraw(alpha) {
  const W0 = R.W, H0 = R.H, g = R.g, split = LS9.view === 'split' && W0 > H0 * .9, gap = split ? Math.max(4, Math.round(3 * R.dpr)) : 0, w = Math.floor((W0 - gap) / 2), cam = G.cam; LPX.split = split;
  if (split) { for (const i of [0, 1]) { G.cam = LPX.cams[i]; try { lpAs(i, w, () => drawWorld(alpha)); } finally { G.cam = cam; } } }
  else { LPX.part = 'world'; try { drawWorld(alpha); } finally { LPX.part = ''; } for (const i of [0, 1]) lpAs(i, w, c => { c.g9.setTransform(1, 0, 0, 1, 0, 0); c.g9.clearRect(0, 0, w, H0); c.g9.imageSmoothingEnabled = false; if (G.fade < .5) drawDuelHUD(); }); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; if (split) { g.fillStyle = '#000'; g.fillRect(w, 0, gap, H0); } g.drawImage(LPX.cv[0], 0, 0); g.drawImage(LPX.cv[1], w + gap, 0); R.s = split ? LPX.cams[0].s : R.s;
  if (split) { cam.x = (LPX.P[0].x + LPX.P[1].x) / 2; cam.y = LPX.P[0].y; cam.s = R.s; }   // where sounds are heard from
}
// the camera of one half: on its player, leaning a little toward the other one. Always the same size, so that both halves show the ground from the same pieces
function lpView(h) { const o = LPX.P[2 - h.lp], d = o.x - h.x; return { x: h.x + clamp(d, -330, 330) * .36, y: h.y + clamp(o.y - h.y, -160, 220) * .22 + clamp(R.H / R.s, 300, 1100) * .13, w: 560, h: 420 }; }
function lpHud(h) {
  const g = R.g, m = G.match, p = G.hero, q = LPX.msg[p.lp - 1], i = p.lp - 1; g.textAlign = 'center';
  if (m.phase === 'count' && m.t < 110) { g.globalAlpha = clamp((110 - m.t) / 25, 0, 1); g.font = hudFont(12 * h); hudText(lpName(i), R.W / 2, R.H * .43, i ? '#ff9d8a' : '#9fd0ff'); g.font = hudFont(6.6 * h); hudText(LS9.two ? LS9.known[i] || 'Your keyboard' : ['left', 'right', 'jump', 'use'].map(a => keyName(lpKeys(i)[a])).join('  '), R.W / 2, R.H * .43 + 11 * h, '#e6dcc2'); g.globalAlpha = 1; }
  if (!q) return; const left = q.end - G.tick; if (left <= 0) { LPX.msg[i] = null; return; } g.globalAlpha = clamp(left / 14, 0, 1); g.font = hudFont(7.2 * h); const L = []; let s = ''; for (const wd of q.t.split(' ')) { if (s && g.measureText(s + ' ' + wd).width > R.W * .8) { L.push(s); s = wd; } else s = s ? s + ' ' + wd : wd; } L.push(s); const tw = Math.max(...L.map(t => g.measureText(t).width)) + 14 * h, y = R.H * .22; g.fillStyle = 'rgba(16,8,24,.82)'; g.fillRect(R.W / 2 - tw / 2, y, tw, (L.length * 10 + 6) * h); L.forEach((t, k) => hudText(t, R.W / 2, y + (10 * k + 10) * h, '#fff')); g.globalAlpha = 1;
}

// ---------- the pages ----------
Object.assign(VSUP, { loc: 'home', lpe0: 'lpk', lpe1: 'lpk', lpb: 'loc' }); Object.defineProperty(VSUP, 'lpk', { enumerable: true, get: () => lpOn() && G.mode === 'duel' ? VS.view === 'lpl' || LPX.fromLost ? 'lpl' : 'lpp' : 'loc' });
Object.assign(VSTITLE, { loc: 'Two players, this PC', lpk: 'Keyboards', lpe0: 'Player 1', lpe1: 'Player 2', lpp: 'Paused', lpo: 'The match is over', lpl: 'Keyboard missing', lpb: 'Fighters and kits' });
const lpCap = (i, a) => keyName(lpKeys(i)[a]), lpWhere = i => LS9.two ? (LS9.ids[i] ? LS9.known[i] || 'Keyboard' : 'No keyboard yet') + (LPX.st === 'on' && LS9.ids[i] && !LPX.dev.some(d => d.id === LS9.ids[i]) ? ' (unplugged)' : '') : ['left', 'jump', 'right', 'use'].map(a => lpCap(i, a)).join(' ');
function lpLight(i, code) { LPX.lit[i] = code; const c = document.getElementById('lpc' + i); if (!c) return; const k = c.querySelector('kbd'); k.textContent = keyName(code); c.classList.remove('lit'); void c.offsetWidth; c.classList.add('lit'); }
function lpCards(tap) {
  const w = kbE('div', 'twtwo lp'); [0, 1].forEach(i => { const c = kbE(tap ? 'button' : 'div', 'twman p' + (i + 1)), k = kbE('canvas'), D = DUELS.find(d => d.key === LS9.ppl[i].who); c.id = 'lpc' + i; if (tap) { c.type = 'button'; c.onclick = () => { SFX.play('click', { vol: .5 }); tap(i); }; } k.width = k.height = 8; const x = k.getContext('2d'), sk = R.skins[(CAST[D.key] || {}).skin] || R.skins[D.skin]; x.imageSmoothingEnabled = false; if (sk) { const Q = sk.img, s = Q.width / 16; x.drawImage(Q, 4 * s, 0, 8 * s, 8 * s, 0, 0, 8, 8); } const t = kbE('div', 'mctx'); t.append(kbE('b', '', lpName(i)), kbE('span', '', lpWhere(i))); c.append(k, t, kbE('kbd', '', '')); w.append(c); }); return w;
}
function lpPage(v, u) {
  const { add, say, end, title, col } = u, back = () => vsView(VSUP[v]); lpListen(); if (v !== 'lpk' && !/^lpe/.test(v)) { LPX.ask = -1; LPX.bind = null; }
  if (v === 'loc') {
    const L = lpClash(), sw = LS9.rules, k = VSKITS.find(q => kitSame(sw.a, normKit(q.k))), f = fieldClean(sw.field); add(lpCards(i => vsView('lpe' + i)));
    add(mcBtn('Kit: ' + (sw.b ? 'One for each' : k ? k.name : 'Your own'), () => vsView('lpb'), { id: 'lpKit', pics: k && !sw.b ? k.icon : ['c:shulker'] })); say(LS9.ppl.map(p => fighterName(DUELS.find(d => d.key === p.who))).join(' against ') + ', first to ' + sw.rounds + ', ' + (f === 'mix' ? 'a new place every round' : fieldName(f)), 'mid');
    add(mcBtn('Keyboards: ' + (LS9.two ? 'two' : 'different keys'), () => vsView('lpk'), { id: 'lpBoards' }), mcCycle('Picture', [['split', 'Split screen'], ['one', 'One camera']], () => LS9.view, x => { LS9.view = x; lpKeep(); }));
    if (L.length) say(keyName(L[0][2]) + ' belongs to both of you. Change it under Keyboards.', 'mperr'); else if (LS9.two && !lpPaired()) say(LS9.ids.every(Boolean) && LPX.st !== 'on' ? 'The helper is not connected yet.' : 'The game does not know both keyboards yet.', 'mid'); end(mcBtn('Fight', lpStart, { id: 'lpGo', cls: 'primary', dis: !lpReady() }), mcBtn('Back', back));
  } else if (v === 'lpk') {
    add(mcCycle('Who presses what', [[false, 'Different keys'], [true, 'Two keyboards']], () => LS9.two, x => { LS9.two = x; LPX.ask = -1; lpKeep(); lpListen(); }, { id: 'lpMode', then: () => vsDraw() }));
    if (LPX.ask >= 0) { const c = lpCards(); c.children[LPX.ask].classList.add('ask'); add(c); add(kbE('p', 'mcbig lpask', LPX.hold ? 'Good. Let go' : lpName(LPX.ask) + ', press any key on your keyboard')); if (LPX.note) say(LPX.note, 'mperr').setAttribute('role', 'alert'); end(mcBtn('Cancel', () => { LPX.ask = -1; LPX.note = ''; vsDraw(); })); return; }
    add(lpCards(i => vsView('lpe' + i))); if (!LS9.two) { const L = lpClash(); if (L.length) { const [a, b, c] = L[0]; say(keyName(c) + ' is used twice: ' + lpName(0) + ' for \u201c' + lpShort(a) + '\u201d, ' + lpName(1) + ' for \u201c' + lpShort(b) + '\u201d.', 'mperr'); add(mcBtn('Give ' + lpName(1) + ' the usual key back', () => { const K = LS9.keys.one[1], d = LPKEYS2[b]; for (const q of ACTIONS) if (K[q] === d && q !== b) K[q] = K[b]; K[b] = d; if (lpClash().some(z => z[1] === b)) LS9.keys.one[0] = lpCodes(null, KEYS_DEFAULT); lpKeep(); vsDraw(); })); } say('Press a key: the card of the one it belongs to lights up. This works with one keyboard, and also with two.', 'mid'); add(mcBtn('Swap the keys', () => { LS9.keys.one.reverse(); lpKeep(); vsDraw(); })); end(mcBtn('Done', back)); return; }
    if (LPX.st === 'on') { if (lpPaired()) say('Both keyboards are known. Press a key: the right card lights up.', 'mid'); else if (LPX.dev.length < 2) say('The helper sees ' + (LPX.dev.length ? 'only ' + LPX.dev[0].name : 'no keyboard') + '. Plug the other one in.', 'mperr'); const w = kbE('div', 'mcrow'); w.append(mcBtn('Pair again', () => lpPair(), { id: 'lpPair' }), mcBtn('Swap keyboards', () => { LS9.ids.reverse(); LS9.known.reverse(); lpKeep(); vsDraw(); })); add(w); }
    else if (LPX.st === 'try') { add(mcDots()); say('Looking for the helper. If Edge asks whether this page may reach apps on this device, choose Allow.', 'mid'); }
    else {
      if (LPX.why) say({ off: 'The helper does not answer. Is its window open?', denied: 'Edge does not let this page reach the helper. Click the symbol left of the address, open the permissions of this site, and allow apps on this device (local network access).', version: 'This helper is another version. Download it again.', gone: 'The helper was closed.', other: 'The game is open in another tab, and that one has the keyboards now.' }[LPX.why], 'mperr').setAttribute('role', 'alert'); const o = kbE('ol', 'lphow'), a = kbE('a', '', 'keyboard-helper.py'); a.href = LPFILE; a.download = 'keyboard-helper.py'; const l1 = kbE('li', '', 'Download '); l1.append(a, ' (once).'); o.append(l1, kbE('li', '', 'Open it with a double click and leave its window open.'), kbE('li', '', 'Press the button below. If Edge asks, choose Allow.')); add(o, mcBtn(LPX.why ? 'Try again' : 'Connect keyboards', lpConnect, { id: 'lpCon', cls: 'primary' })); say('The helper tells the game which keyboard a key came from. It only does that while this game is in front, and it keeps nothing.', 'low');
    } end(mcBtn('Done', back));
  } else if (/^lpe/.test(v)) {
    const i = +v[3], K = lpKeys(i), def = LS9.two || !i ? KEYS_DEFAULT : LPKEYS2, bad = new Set(lpClash().map(q => q[2])); title(lpName(i)); col.classList.add('wide'); const top = kbE('div', 'mcrow'), n = kbE('input', 'mcin'); Object.assign(n, { id: 'lpNm', maxLength: 16, value: lpName(i), autocomplete: 'off', spellcheck: false }); n.setAttribute('aria-label', 'Name'); n.oninput = () => { LS9.ppl[i] = vsClean({ name: n.value.trim() || 'Player ' + (i + 1), who: LS9.ppl[i].who }); lpKeep(); }; n.onblur = () => lpListen(); top.append(n); if (LS9.two) top.append(mcBtn(LS9.ids[i] ? 'Change keyboard' : 'Find keyboard', () => { VS.view = 'lpk'; if (LPX.st === 'on') lpPair(i); else vsDraw(); })); add(top);
    if (LPX.bind) say('Press the new key' + (LS9.two ? ' on ' + (LS9.known[i] || 'this keyboard') : '') + '. Escape: leave it as it is.', 'mid'); else if (LS9.two && !lpPaired()) say('To change these keys, connect the keyboards first.', 'mid'); else if (LPX.note) say(LPX.note, 'mperr');
    const g = kbE('div', 'lpkeys'); for (const a of LPACT) { const on = LPX.bind && LPX.bind.a === a, b = kbE('button', 'lpkey' + (on ? ' wait' : '') + (bad.has(K[a]) ? ' bad' : '')); b.type = 'button'; b.id = 'lpk_' + a; b.append(kbE('span', '', lpShort(a)), kbE('kbd', '', on ? '\u2026' : keyName(K[a]))); b.disabled = LS9.two && !lpPaired(); b.onclick = () => { LPX.bind = on ? null : { i, a }; LPX.note = ''; SFX.play('click', { vol: .5 }); vsDraw(); lpListen(); }; g.append(b); } add(g);
    end(mcBtn('Done', () => { LPX.bind = null; LPX.note = ''; back(); }), mcBtn('Usual keys', () => { LS9.keys[LS9.two ? 'two' : 'one'][i] = lpCodes(null, def); LPX.bind = null; LPX.note = ''; lpKeep(); vsDraw(); }));
  } else if (v === 'lpp') {
    add(mcBtn('Back to game', lpResume, { id: 'lpBack', cls: 'primary' }), mcCycle('Sound', [[true, 'On'], [false, 'Off']], () => !G.settings.mute, x => soundOn(x)), mcCycle('Picture', [['split', 'Split screen'], ['one', 'One camera']], () => LS9.view, x => { LS9.view = x; lpKeep(); G.cam.init = false; }), mcBtn('Keyboards and keys', () => vsView('lpk')), mcBtn('Start again', lpStart, { cls: 'gap' }), mcBtn('Change the setup', () => { G.mode = 'result'; vsView('loc'); })); end(mcBtn('Main menu', vsOut));
  } else if (v === 'lpo') {
    const [a, b] = G.match.score, w = a > b ? 0 : 1; title(lpName(w) + ' wins'); const c = lpCards(); c.children[w].classList.add('on'); add(kbE('p', 'mcbig', a + ' : ' + b), c, mcBtn('Rematch', lpStart, { id: 'lpGo', cls: 'primary gap', dis: !lpReady() }), mcBtn('Change the setup', () => vsView('loc'))); end(mcBtn('Main menu', vsOut));
  } else if (v === 'lpl') {
    const miss = LPX.st === 'on' ? [0, 1].filter(i => !LPX.dev.some(d => d.id === LS9.ids[i])) : [0, 1]; if (!miss.length) { title('Connected again'); add(mcBtn('Back to game', lpResume, { id: 'lpBack', cls: 'primary' })); } else { title(LPX.st === 'on' ? lpName(miss[0]) + '\u2019s keyboard disconnected' : 'The helper was closed'); add(mcDots()); say(LPX.st === 'on' ? 'Plug ' + (LS9.known[miss[0]] || 'it') + ' in again. The match waits.' : 'Open keyboard-helper.py again. The match waits.', 'mid'); add(mcBtn('Go on with different keys', () => { LS9.two = false; lpKeep(); lpClash().length ? vsView('lpk') : lpResume(); }, { cls: 'gap' })); } end(mcBtn('Main menu', vsOut));
  }
}
const lpShort = a => ({ left: 'Left', right: 'Right', jump: 'Jump, wings', use: 'Hit', wind: 'Wind charge', lunge: 'Spear lunge', vpearl: 'Pearl up', apearl: 'Aim a pearl', fpearl: 'Pearl at them', eat: 'Eat an apple', s1: 'Mace or axe', s2: 'Sword', web: 'Cobweb', rocket: 'Rocket', orbital: 'Orbital strike', box: 'Restock' })[a] || a;
// a new key: the same player's other use of it takes the old one; if it belongs to the other player, that is said
function lpBound(i, code) { const K = lpKeys(i), a = LPX.bind.a, old = K[a]; if (/^(Meta|OS)/.test(code)) return; for (const b of ACTIONS) if (K[b] === code && b !== a) K[b] = old; K[a] = code; LPX.bind = null; const c = lpClash().find(q => q[2] === code); LPX.note = c ? keyName(code) + ' is also ' + lpName(1 - i) + '\u2019s key for \u201c' + lpShort(c[1 - i]) + '\u201d. Choose another one.' : ''; lpKeep(); SFX.play('click', { vol: .5 }); vsDraw(); }
// the kit book for the two of them
function lpBook(box) {
  if (LPX.book && LPX.book.el.parentNode === box) { LPX.book.paint(); return; } const r = () => LS9.rules, quick = VSKITS.map(k => { const K = normKit(k.k); return { id: k.id, name: k.name, pics: k.icon, on: o => kitSame(o, K), set: o => Object.assign(o, K) }; }), D9 = i => DUELS.find(d => d.key === LS9.ppl[i].who), kitOf = i => i && r().b || r().a, skin = (D, mat) => D.mat || !D.skin ? dress(D.key === 'Bandit' ? BANDIT_SKINS[0] : D.key === 'Pirate' ? CREW[0][1] : CAST[D.key].skin, mat, D.k ? 15 : 14) : D.skin;
  const kit = (id, name, short, K) => ({ id, name, short, page: add => add.kit(K, quick) }), who = i => ({ id: 'w' + i, name: lpName(i), short: 'P' + (i + 1), page: add => kbRoster(add, { open: D => duelOpen(D) || VSFREE.includes(D.key) || D.key === LS9.ppl[i].who, n: D => LS9.ppl[i].who === D.key ? 1 : 0, tap: D => { LS9.ppl[i] = vsClean({ name: lpName(i), who: D.key }); lpKeep(); SFX.play('equip1', { vol: .5 }); book.paint(); } }) });
  const book = kitBook({ changed: () => { LS9.rules = vsRules(LS9.rules); lpKeep(); }, tab: 'a', tabs: () => (r().b ? [kit('a', lpName(0) + '\u2019s kit', 'Kit 1', () => r().a), kit('b', lpName(1) + '\u2019s kit', 'Kit 2', () => r().b)] : [kit('a', 'Kit for both', 'Kit', () => r().a)]).concat(who(0), who(1), fieldPage(r, ''),
      { id: 'rules', name: 'Rules', page: add => { add.head('Rules'); add.rows([['i:nether_star', 'Rounds to win', DUEL_SEG.rounds.map(q => q[0]), () => r().rounds, v => { r().rounds = v; }]]); add.icons([['c:shulker', 'Same kit', () => !r().b, v => { r().b = v ? null : normKit(r().a); }], ['i:netherite_scrap', 'Armor wears', () => r().wear, v => { r().wear = v; }]], 'Rules'); add.words('How hard hits are', DUEL_SEG.dmg, () => r().dmg, v => { r().dmg = v; }); } }),
    left: tab => ({ big: '', title: 'Two players', sub: 'On this PC', figs: [0, 1].map(i => { const D = D9(i), K = kitOf(i); return { id: 'p' + i, key: [D.key, K.mat, kitHands(K), K.elytra].join(), draw: () => kitDoll(skin(D, K.mat), K), name: lpName(i), sub: fighterName(D), stamp: '' }; }), ground: tab === 'place' ? [fieldClean(r().field), landClean(r().land)] : null, kit: tab === 'b' ? r().b : tab === 'a' ? r().a : null }) });
  LPX.book = book; book.build(); const f = kbE('div', 'kbfoot'), b = kbE('button', 'btn primary', 'Done'); b.type = 'button'; b.onclick = () => { SFX.play('click', { vol: .5 }); vsView('loc'); }; f.append(kbE('p'), b); box.replaceChildren(book.el, f); book.paint();
}
