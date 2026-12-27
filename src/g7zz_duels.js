// ===== DUELS: pick who you fight, how many, what they carry and what you carry =====
// `open`: always available. The others unlock with the chapter they appear in.
const DUELS = [
  { key: 'NULL', open: true, tier: 'ht3', style: 'allround', skin: 'null_armored', tag: 'Sword', label: 'NULL soldier' },
  { key: 'Bandit', open: true, tier: 'lt4', style: 'lancer', armor: 0.7, tag: 'Sword, worn armor' },
  { key: 'Iron', open: true, tier: 'lt3', kit: 'sword', ghost: true, tag: 'Sword, invisible' },
  { key: 'eggchan', ch: 'c1', tier: 'lt2', style: 'allround', tag: 'Sword' },
  { key: 'Flowtives', ch: 'c1', tier: 'ht2', kit: 'cart', slow: true, tag: 'Crossbow, TNT minecarts, Slow Falling' },
  { key: 'MinuteTech', ch: 'c1', tier: 'ht2', style: 'swapper', tag: 'Swaps sword to mace' },
  { key: 'Wraith', ch: 'c4', tier: 'ht3', style: 'diver', skin: 'wraith_armored', tag: 'Mace dives, pearls' },
  { key: 'Jaden_MAN', ch: 'c4', tier: 'ht1', style: 'diver', tag: 'Mace, straight out of the sky' },
  { key: 'Firestar2008', ch: 'c6', tier: 'ht2', style: 'diver', tag: 'Sword' },
  { key: 'Serpentbound333', ch: 'c7', tier: 'ht2', style: 'allround', tag: 'Sword' },
  { key: 'CookieBunsquat', ch: 'c9', tier: 'ht3', style: 'allround', tag: 'Sword' },
  { key: 'Nitenly', ch: 'c9', tier: 'ht2', style: 'phantom', tag: 'Mace, hit and run with pearls' },
  { key: 'SpokeIsHere', ch: 'c10', tier: 'ht1', style: 'swapper', tag: 'Swaps sword to mace' },
  { key: 'ManePear', ch: 'm4', tier: 'ht1', style: 'allround', kit: 'sword', webber: 0.012, noMace: true, tag: 'Sword and cobwebs' },
  { key: 'Gold', ch: 'm5', tier: 'lt2', style: 'allround', kit: 'sword', ghost: true, webber: 0.004, noMace: true, tag: 'Sword and cobwebs, invisible' },
  { key: 'Diamond', ch: 'm8', tier: 'ht2', style: 'allround', kit: 'sword', ghost: true, webber: 0.005, tag: 'Sword and cobwebs, invisible' },
  { key: 'FlameFrags', ch: 'm11', tier: 'ht2', style: 'allround', kit: 'archer', slow: true, webber: 0.014, tag: 'Bow (Slow Falling) and cobwebs' },
  { key: 'Spongs', ch: 'e2', tier: 'ht3', style: 'allround', kit: 'sword', mat: 'diamond', shield: 'x:shield', tag: 'Sword and shield' },
  { key: 'Pirate', ch: 'e3', tier: 'lt3', style: 'allround', kit: 'sword', mat: 'diamond', shield: 'x:pirate_shield', armor: 0.93, tag: 'Sword and pirate shield' },
  { key: 'Pangi', ch: 'e5', tier: 'ht3', style: 'allround', kit: 'sword', mat: 'netherite', tag: 'Sword' },
  { key: 'Arcn30', ch: 'e6', tier: 'ht3', style: 'allround', kit: 'sword', mat: 'netherite', shield: 'x:pirate_shield', tag: 'Sword and pirate shield' },
  { key: 'loppezz30', ch: 'e9', tier: 'ht2', style: 'allround', kit: 'sword', mat: 'diamond', shield: 'x:pirate_shield', tag: 'Sword, pearls, pirate shield' },
  { key: 'Jaden30', ch: 'e7', tier: 'ht1', style: 'allround', kit: 'sword', mat: 'netherite', shield: 'x:pirate_shield', label: 'Jaden, pirate king', tag: 'Sword and pirate shield' },
  { key: 'The01', ch: 'fe6', tier: 'ht2', style: 'allround', kit: 'cart', mat: 'netherite', tag: 'Cart master: crossbow, TNT minecarts' },
  { key: 'Leo01', ch: 'fg4', tier: 'ht2', style: 'allround', kit: 'cart', mat: 'netherite', tag: 'Crossbow carts, one against five' },
  { key: 'Sar23', ch: 'fx7', tier: 'ht3', style: 'allround', kit: 'cart', mat: 'netherite', tag: 'TNT minecarts, 137 of them' },
  { key: 'God25', ch: 'fz11', tier: 'ht1', style: 'allround', kit: 'cart', mat: 'netherite', shield: 'x:shieldlaw', tag: 'Crossbow carts and a sword' },
];
const DUEL_MAX = 12, INF = 999, DUEL_WEAR = 0.6;
const cnt = n => n >= INF ? '\u221e' : String(n);
const STEPS = { totems: [0, 1, 2, 3, 4, 5, 6, 8, 10, 15, 20], gaps: [0, 2, 4, 6, 8, 12, 16, 24, 32, 64], boxes: [0, 1, 2, 3, 4, 5, 6, 8, 10, INF], webs: [0, 8, 16, 32, 64], rockets: [0, 2, 4, 8, 16, 32], orbitals: [0, 1, 2, 3, 5, 10, INF] };
const DUEL_SEG = {
  weapon: [['own', 'Their own'], ['sword', 'Sword'], ['mace', 'Mace'], ['archer', 'Bow'], ['cart', 'Carts']],
  skill: [['own', 'Their own'], ['lt4', 'Easy'], ['ht3', 'Medium'], ['ht2', 'Hard'], ['ht1', 'Max']],
  webs: [['own', 'Their own'], ['on', 'All'], ['off', 'None']],
  dmg: [[0.5, '50%'], [0.75, '75%'], [1, '100%'], [1.25, '125%']],
  onoff: [[true, 'On'], [false, 'Off']],
  turns: [[0, 'All at once'], [3, '3 at a time'], [2, '2 at a time'], [1, 'One by one']],
  rounds: [[1, '1'], [2, '2'], [3, '3'], [5, '5']],
};
const DUEL_PRE = {
  foe: { 'Their own': { own: true }, Light: { own: false, totems: 1, gaps: 4, boxes: 0 }, Geared: { own: false, totems: 3, gaps: 8, boxes: 1 }, Stacked: { own: false, totems: 5, gaps: 16, boxes: 3 } },
  me: { Light: { totems: 1, gaps: 4, boxes: 0, webs: 0, rockets: 2, orbitals: 0 }, Geared: { totems: 3, gaps: 12, boxes: 2, webs: 32, rockets: 8, orbitals: 0 }, Stacked: { totems: 6, gaps: 24, boxes: 5, webs: 64, rockets: 16, orbitals: 3 } },
};
const DUEL_DEF = () => ({ foes: { NULL: 1 }, foe: Object.assign({ weapon: 'own', skill: 'own', webs: 'own', dmg: 1, speed: false }, DUEL_PRE.foe.Geared, { own: true }), me: Object.assign({ mace: true, speed: false }, DUEL_PRE.me.Geared), wear: true, turns: 0, rounds: 2 });
// a saved setup may come from another version: keep only values this one knows
function normDuel(c) {
  const d = DUEL_DEF(); if (!c || typeof c !== 'object') return d;
  const seg = (k, v, def) => DUEL_SEG[k].some(o => o[0] === v) ? v : def, step = (k, v, def) => STEPS[k].includes(v) ? v : def;
  const F = c.foe || {}, M = c.me || {}, o = { foes: {}, foe: {}, me: {} }; let n = 0;
  for (const D of DUELS) { const q = Math.min(DUEL_MAX - n, Math.floor(+((c.foes || {})[D.key]) || 0)); if (q > 0) { o.foes[D.key] = q; n += q; } }
  for (const k of ['totems', 'gaps', 'boxes']) o.foe[k] = step(k, F[k], d.foe[k]);
  for (const k of ['weapon', 'skill', 'webs', 'dmg']) o.foe[k] = seg(k, F[k], d.foe[k]);
  o.foe.speed = !!F.speed; o.foe.own = !!F.own;
  for (const k of ['totems', 'gaps', 'boxes', 'webs', 'rockets', 'orbitals']) o.me[k] = step(k, M[k], d.me[k]);
  o.wear = c.wear !== false; o.me.mace = M.mace !== false; o.me.speed = !!M.speed;
  o.turns = seg('turns', c.turns, 0); o.rounds = seg('rounds', c.rounds, 2);
  return o;
}
const duelOpen = D => !!(D.open || G.save.duelAll || D.ch && D.ch.split(' ').some(c => G.save.done[c]));
const fighterName = D => D.label || CAST[D.key].name;
// the fighters of a setup, one entry each, locked ones left out
function duelList(c) { const L = []; for (const D of DUELS) if (duelOpen(D) || c.test) for (let i = 0; i < (c.foes[D.key] || 0); i++) L.push(D); return L.slice(0, DUEL_MAX); }
function duelNames(L) {
  const m = new Map(); for (const D of L) m.set(D, (m.get(D) || 0) + 1);
  const a = [...m].map(([D, n]) => (n > 1 ? n + '\u00d7 ' : D.k ? (/^[AEIOU]/.test(fighterName(D)) ? 'an ' : 'a ') : '') + fighterName(D));
  return a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
}
const duelRec = L => L.length === 1 ? L[0].key : 'group';

function duelFightOn() { return !!(G.match && G.match.phase === 'fight'); }
// the cheat code: exactly ten NULL soldiers and one iron trim. Everything counts as played
function duelCheat(c) {
  const F = Object.entries(c.foes || {}).filter(q => q[1] > 0); if (F.length !== 2 || c.foes.NULL !== 10 || c.foes.Iron !== 1) return false;
  for (const e of EPISODES) { for (const q of e.list) G.save.done[q.id] = G.save.done[q.id] || true; (G.save.eps[e.id] = G.save.eps[e.id] || {}).unlocked = e.list.length; } G.save.duelAll = true; persist(); return true;
}
function startDuel(cfg) {
  const c = cfg || G.save.duelCfg, L = duelList(c); if (!L.length) return;
  const cheat = !c.test && duelCheat(c);
  closeAllOverlays(); dlgClose(); document.getElementById('toast').style.display = 'none';
  resetScene(); G.script = null; G.dir = null;
  G.mode = 'duel'; G.lastKind = 'duel'; G.paused = false; tapped.clear(); down.clear();
  G.match = { cfg: JSON.parse(JSON.stringify(c)), list: L, round: 1, score: [0, 0], phase: 'count', t: 0, need: c.rounds };
  duelRound();
  MUSIC.play('boss'); setTouch(G.touch); paintTouchIcons();
  if (cheat) { SFX.play('levelup', { vol: 1 }); toast('Everything is unlocked: all episodes, chapters and fighters', 5000); }
}
// one enemy, light gear, first to 3: what duels used to be (the tests use it)
function quickDuel(i) {
  const D = DUELS[i];
  startDuel({ test: true, foes: { [D.key]: 1 }, foe: { totems: 1, gaps: 4, boxes: 0, weapon: 'own', skill: 'own', webs: 'own', dmg: 1, speed: false }, me: { mace: !D.noMace, totems: 3, gaps: 4, boxes: 0, webs: D.noMace ? 16 : 0, rockets: 3, orbitals: 0, speed: false }, wear: false, turns: 0, rounds: 3 });
}
// where n enemies stand: a few in front of you, a crowd on both sides
function duelSpots(n) { const S = []; for (let i = 0; i < n; i++) { const left = n > 4 && i % 2 === 1, k = n > 4 ? Math.floor(i / 2) : i; S.push(left ? 97 - k * 3 : 127 + k * 3); } return S; }
function duelRound() {
  const m = G.match, c = m.cfg, F = c.foe, M = c.me;
  WORLDS.arena();                                                          // orbital strikes leave craters: every round gets fresh ground
  W.protect = (col, r) => r < 22;                                          // ...and they only go a few blocks deep, so nobody gets stuck
  G.players = []; G.proj = []; G.items = []; G.strikes = []; G.bubbles = []; G.webs = []; G.totemPop = null;
  G.restockOn = M.boxes > 0; G.orbitalOn = M.orbitals > 0; G.orbitalCd = 300; G.orbitalMsg = '';
  const h = spawnHero(112, { dir: 1, noMace: !M.mace, webs: M.webs, boxes: M.boxes, rockets: M.rockets, spd: M.speed ? 1.18 : 1 });
  h.totems = M.totems; h.gaps = M.gaps; h.orbitals = M.orbitals; h.slot = M.mace ? 0 : 1;
  h.kitMax = { totems: M.totems, gaps: M.gaps, webs: M.webs, rockets: M.rockets };
  if (c.wear) { h.dressKey = 'Wemmbu'; setGear(h, 'netherite'); h.wearRate = DUEL_WEAR; }   // armor wears out, yours and theirs; a restock repairs it
  const spots = duelSpots(m.list.length), seen = {};
  m.list.forEach((D, i) => {
    const kit = F.weapon === 'own' ? D.kit || CAST[D.key].kit || 'mace' : F.weapon, k = seen[D.key] = (seen[D.key] || 0) + 1, base = CAST[D.key];
    const Z = duelKit(F, D);
    const name = D.key === 'NULL' ? nullName() : D.key === 'Pirate' ? CREW[(k + m.round) % CREW.length][0] : fighterName(D) + (c.foes[D.key] > 1 ? ' ' + k : '');
    const o = spawn(D.key, spots[i], { team: 1, tier: F.skill === 'own' ? D.tier : F.skill, style: D.style, kit, skin: duelSkin(D, k + m.round), armor: D.armor, ghost: D.ghost, name, always: true,
      webber: F.webs === 'off' ? 0 : F.webs === 'on' ? Math.max(D.webber || 0, 0.006) : D.webber, spd: F.speed ? 1.18 : 1, boxes: Z.boxes, gaps: Z.gaps, totems: Z.totems, slowArrows: D.slow, dir: spots[i] > 112 ? -1 : 1 });
    o.dmgDealt = F.dmg; o.kitMax = { totems: Z.totems, gaps: Z.gaps };
    if (D.shield) giveShield(o, D.shield);
    duelGear(o, D, c.wear, k + m.round);
    if (kit === 'archer') o.bot.ai = 'archer';
    if (kit === 'sword') o.slot = 1;
  });
  m.phase = 'count'; m.t = 0; m.total = m.list.length; G.cam.init = false; paintTouchIcons();
}
function duelTick() {
  const m = G.match; m.t++;
  if (m.phase === 'count' && m.t >= 150) { m.phase = 'fight'; m.t = 0; SFX.play('levelup', { vol: 0.4, rate: 1.4 }); }
  // taking turns: only so many come at you, each until they are down; the rest wait on their side
  if (m.phase === 'fight' && m.cfg.turns && m.t % 20 === 1) {
    const h = G.hero, L = foes().sort((a, b) => (b.heroToken ? 1 : 0) - (a.heroToken ? 1 : 0) || Math.abs(a.x - h.x) - Math.abs(b.x - h.x));
    L.forEach((f, i) => { f.heroToken = i < m.cfg.turns; if (f.bot) f.bot.gap = f.heroToken ? null : 8 + (f.id % 5) * 1.5; });
  }
  if (m.net) { vsTick(); return; }
  if (m.phase === 'end' && m.t >= 130) {
    if (m.score[0] >= m.need || m.score[1] >= m.need) duelFinish();
    else { m.round++; duelRound(); }
  }
}
function duelDeath(p) {
  const m = G.match; if (!m || m.phase !== 'fight') return; if (m.net) { vsDeath(p); return; }
  if (!p.human && foes().some(f => f !== p)) { chat(p.name + ' is down', p.nameColor); return; }
  m.phase = 'end'; m.t = 0; m.score[p.human ? 1 : 0]++;
  SFX.play(p.human ? 'lose' : 'win', { vol: 0.6 });
}
function duelFinish() {
  const m = G.match, won = m.score[0] > m.score[1], key = duelRec(m.list);
  m.phase = 'over'; G.mode = 'result';
  const rec = G.save.duels[key] || { w: 0, l: 0 }; if (won) rec.w++; else rec.l++; G.save.duels[key] = rec; persist();
  document.getElementById('resTitle').textContent = won ? 'Victory' : 'Defeat';
  document.getElementById('resTitle').style.color = won ? 'var(--good)' : 'var(--bad)';
  document.getElementById('resSub').textContent = (won ? 'You beat ' : 'You lost to ') + duelNames(m.list) + ', ' + Math.max(...m.score) + ' - ' + Math.min(...m.score) + '. ' + (m.list.length > 1 ? 'Group fights: ' : 'Record: ') + rec.w + 'W / ' + rec.l + 'L.';
  updateTouchVis(); openOverlay('result', true);
}

// ---------- HUD ----------
function drawDuelHUD() {
  const g = R.g, h = R.hs, m = G.match, p = G.hero; if (!m || !p) return;
  const E = G.players.filter(q => q.team === 1), alive = E.filter(q => q.alive);
  const sz = Math.round(9 * h), pad = Math.round(7 * h) + 4 * R.dpr;
  let y = pad;
  const rows = drawHearts(p, pad, y, sz); y += rows * (sz + 2) + 4;
  g.font = hudFont(7.5 * h); g.textAlign = 'left';
  const tw = Math.round(11 * h); let cx = pad;
  const inv = [['i:totem_of_undying', p.totems], ['i:golden_apple', p.gaps], ['i:firework_rocket', p.rockets]].slice(0, p.no && p.no.includes('rocket') ? 2 : 3);
  if (p.canWeb) inv.push(['i:cobweb', p.webs]); if (G.restockOn) inv.push(['i:shulker_box', p.boxes]); if (G.orbitalOn) inv.push(['b:tnt_side', p.orbitals]);
  inv.forEach(([tex, n], i) => {
    if (i === 3) { cx = pad; y += tw + 4 * h; }                              // two short rows instead of one long one
    g.globalAlpha = n ? 1 : 0.35; spr(tex, cx, y, tw, tw); g.globalAlpha = 1; const l = 'x' + cnt(n); hudText(l, cx + tw + 2 * h, y + tw * 0.78, n ? '#fff' : '#ff8080'); cx += tw + 9 * h + g.measureText(l).width;
  });
  if (p.gear) drawGear(p, pad, y + tw + 5 * h, h);
  // the enemies, top right: health, then what they still carry
  const one = m.total === 1, rx = R.W - pad, bw = (one ? 90 : 74) * h, rh = (one ? 30 : 21) * h, room = Math.max(3, Math.floor(R.H * (G.touch ? 0.42 : 0.7) / rh));
  let ey = pad + (G.touch ? 0 : 0);
  for (const o of (one ? E : alive).slice(0, room)) {
    const bx = rx - bw; g.textAlign = 'right'; g.font = hudFont((one ? 7.5 : 6.2) * h); hudText(o.label || o.name, rx, ey + 6.5 * h, o.nameColor);
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(bx, ey + 8.5 * h, bw, (one ? 5 : 3) * h);
    g.fillStyle = '#ff5f5f'; g.fillRect(bx, ey + 8.5 * h, bw * Math.max(0, o.health / o.maxH), (one ? 5 : 3) * h);
    if (o.abs > 0) { g.fillStyle = '#ffd75e'; g.fillRect(bx, ey + 7.5 * h, bw * Math.min(1, o.abs / CFG.totem.abs), 1.4 * h); }
    const iw = (one ? 9 : 7) * h, iy = ey + (one ? 15 : 12) * h; g.font = hudFont((one ? 6.5 : 5.6) * h);
    let ix = rx; for (const [tex, n] of [m.net && !G.restockOn ? null : ['i:shulker_box', o.boxes], ['i:golden_apple', o.gaps], ['i:totem_of_undying', o.totems]].filter(Boolean)) { const l = cnt(n); g.globalAlpha = n ? 1 : 0.4; hudText(l, ix, iy + iw * 0.8, '#ddd'); ix -= g.measureText(l).width + iw + 1.5 * h; spr(tex, ix, iy, iw, iw); ix -= 4 * h; g.globalAlpha = 1; }
    ey += rh;
  }
  if (!one && alive.length > room) { g.textAlign = 'right'; g.font = hudFont(6.2 * h); hudText('and ' + (alive.length - room) + ' more', rx, ey + 6 * h, '#ddd'); }
  const ty = Math.max(pad, pauseLow());
  const q = G.touch ? Math.max(h, 1.35 * R.dpr) : h;   // readable on a phone held upright, too
  g.textAlign = 'center'; g.font = hudFont(10 * q); hudText(m.score[0] + '  -  ' + m.score[1], R.W / 2, ty + 10 * q, '#fff');
  g.font = hudFont(6.5 * q); hudText((m.need > 1 ? 'Round ' + m.round + '   First to ' + m.need : 'One round') + (one ? '' : '   Enemies ' + alive.length + '/' + m.total), R.W / 2, ty + 20 * q, '#cbb8e6');
  if (m.phase === 'count' || (m.phase === 'fight' && m.t < 40)) {
    const n = m.phase === 'fight' ? 'FIGHT' : String(3 - Math.floor(m.t / 50));
    g.font = hudFont(34 * h); hudText(n, R.W / 2, R.H * 0.38, n === 'FIGHT' ? '#ffd75e' : '#fff');
  }
  if (m.phase === 'end') { g.font = hudFont(20 * h); const won = p.alive; hudText(won ? 'Round won' : 'Round lost', R.W / 2, R.H * 0.38, won ? '#7dff9a' : '#ff7a7a'); }
  drawChat(); drawHotbar(p);
}
// one enemy: both in view. A group: you in the middle, zoomed out to hold the ones around you
function duelCamera() {
  const h = G.hero, L = G.players.filter(q => q.team === 1 && (q.alive || G.match.total === 1));
  if (!h || !L.length) return null;
  const near = G.match.total === 1 ? L : L.filter(q => Math.abs(q.x - h.x) < 16 * T32 && Math.abs(q.y - h.y) < 14 * T32);
  const xs = near.map(q => q.x).concat(h.x), ys = near.map(q => q.y).concat(h.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 + 20, w: x1 - x0 + 420, h: y1 - y0 + 330 };
}

// ---------- the setup screen ----------
function buildDuels() {
  const c = G.save.duelCfg, $ = id => document.getElementById(id), click = () => SFX.play('click', { vol: 0.5 });
  const total = () => duelList(c).length, refresh = [];
  const changed = () => { persist(); click(); refresh.forEach(f => f()); };
  const btn = (t, cls, fn, aria) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = t; if (aria) b.setAttribute('aria-label', aria); b.onclick = e => { e.stopPropagation(); fn(); }; return b; };
  // who: by difficulty, filtered by gear, weapon and name; the pictures are drawn when they come into view
  const host = $('duelList'), cards = []; if (buildDuels.io) buildDuels.io.disconnect();
  const io = buildDuels.io = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { io.unobserve(e.target); const c9 = skinCanvas(duelSkin(e.target._d), 52); c9.style.cssText = 'image-rendering:pixelated'; e.target.replaceChildren(c9); } }, { root: null, rootMargin: '300px' });
  const addFoe = (D, k) => { const v = (c.foes[D.key] || 0) + k; if (v < 0 || (k > 0 && total() >= DUEL_MAX)) return; if (v) c.foes[D.key] = v; else delete c.foes[D.key]; changed(); };
  const card = D => {
    const d = document.createElement('div'), nm = fighterName(D); d.className = 'fighter'; d.title = duelAbout(D); const pic = document.createElement('div'); pic.className = 'fpic'; pic._d = D; io.observe(pic); d.appendChild(pic);
    const info = document.createElement('div'), rec = G.save.duels[D.key], b9 = document.createElement('b'), s9 = document.createElement('span'); info.className = 'fi'; b9.textContent = nm; if (nm.length > 11) b9.style.fontSize = nm.length > 14 ? '11.5px' : '13px'; s9.textContent = D.tag; info.append(b9, s9); if (rec) { const r9 = document.createElement('span'); r9.className = 'rec'; r9.textContent = rec.w + 'W / ' + rec.l + 'L'; info.append(r9); } d.appendChild(info);
    const n = document.createElement('output'), st = document.createElement('div'); st.className = 'stp'; const mi = btn('\u2212', '', () => addFoe(D, -1), 'One ' + nm + ' less'), pl = btn('+', '', () => addFoe(D, 1), 'One ' + nm + ' more'); st.append(mi, n, pl); d.appendChild(st);
    d.addEventListener('click', () => { if (!c.foes[D.key]) addFoe(D, 1); });
    cards.push(() => { const v = c.foes[D.key] || 0; n.textContent = v; d.classList.toggle('on', v > 0); mi.disabled = !v; pl.disabled = total() >= DUEL_MAX; }); return d;
  };
  const list = () => {
    host.innerHTML = ''; cards.length = 0; const L = DUELS.filter(D => duelOpen(D) && duelShown(D));
    for (let lv = 5; lv; lv--) { const Q = L.filter(D => D.lv === lv); if (!Q.length) continue; const h = document.createElement('h4'), k = OWN_KIT[lv]; h.textContent = LEVELS[lv] + ' (' + Q.length + ')'; const m = document.createElement('span'); m.textContent = (k.totems ? k.totems + (k.totems > 1 ? ' totems' : ' totem') : 'no totem') + ', ' + k.gaps + ' apples' + (k.boxes ? ', ' + k.boxes + (k.boxes > 1 ? ' restocks' : ' restock') : ''); h.append(m); host.append(h); const g = document.createElement('div'); g.className = 'fighters'; Q.forEach(D => g.append(card(D))); host.append(g); }
    if (!L.length) { const e = document.createElement('p'); e.className = 'sub'; e.textContent = 'Nobody fits. Change the filters.'; host.append(e); } cards.forEach(f => f());
  };
  const bar = $('dFilt'); bar.innerHTML = ''; const inp = document.createElement('input'); inp.type = 'search'; inp.placeholder = 'Search a name'; inp.setAttribute('aria-label', 'Search a fighter'); inp.value = DF.q; inp.oninput = () => { DF.q = inp.value.trim().toLowerCase(); list(); };
  const sel = (label, key, opts) => { const s9 = document.createElement('select'); s9.setAttribute('aria-label', label); for (const [v, t] of opts) { const o9 = document.createElement('option'); o9.value = v; o9.textContent = t; s9.append(o9); } s9.value = String(DF[key]); s9.onchange = () => { DF[key] = key === 'lv' ? +s9.value : s9.value; click(); list(); }; bar.append(s9); };
  bar.append(inp); sel('Difficulty', 'lv', [['0', 'Every difficulty'], ...[5, 4, 3, 2, 1].map(l => [String(l), LEVELS[l]])]); sel('Gear', 'gear', [['', 'Any gear'], ...Object.entries(GEARS)]); sel('Weapon', 'arm', [['', 'Any weapon'], ...Object.entries(ARMG)]);
  bar.append(btn('Surprise me', 'btn small', () => { const D = duelRandom(DUELS.filter(duelShown)); if (!D) return; c.foes = { [D.key]: 1 }; changed(); }));
  refresh.push(() => { cards.forEach(f => f()); const q = $('dChosen'); q.innerHTML = ''; for (const D of DUELS) if (c.foes[D.key] && duelOpen(D)) q.append(btn(fighterName(D) + (c.foes[D.key] > 1 ? ' \u00d7' + c.foes[D.key] : '') + '  \u2715', 'btn small', () => { delete c.foes[D.key]; changed(); }, 'Remove ' + fighterName(D))); });
  list();
  const locked = DUELS.filter(D => !duelOpen(D)).length, lk = $('duelLocked'); lk.textContent = locked ? locked + ' more fighters unlock as you play the chapters they appear in. ' : '';
  if (locked) lk.append(btn('Unlock everybody now', 'btn small', () => { G.save.duelAll = true; persist(); click(); buildDuels(); }));
  // rows
  const row = (box, label, hint, el) => { const r = document.createElement('div'), l = document.createElement('div'); r.className = 'dr'; l.className = 'lb'; l.innerHTML = label + (hint ? `<span class="hint">${hint}</span>` : ''); r.append(l, el); box.append(r); };
  const stepper = (box, label, hint, obj, key) => {
    const V = STEPS[key], st = document.createElement('div'), out = document.createElement('output'), move = k => { const i = V.indexOf(obj[key]) + k; if (i >= 0 && i < V.length) { obj[key] = V[i]; if (obj === c.foe) obj.own = false; changed(); } };
    st.className = 'stp'; const a = btn('\u2212', '', () => move(-1), 'Fewer: ' + label), b = btn('+', '', () => move(1), 'More: ' + label); st.append(a, out, b); row(box, label, hint, st);
    refresh.push(() => { const i = V.indexOf(obj[key]); out.textContent = obj === c.foe && obj.own ? 'own' : cnt(obj[key]); a.disabled = i <= 0; b.disabled = i >= V.length - 1; });
  };
  const seg = (box, label, hint, obj, key, opts) => {
    const s = document.createElement('div'); s.className = 'seg'; for (const [v, t] of opts) { const b = btn(t, '', () => { obj[key] = v; changed(); }); s.appendChild(b); refresh.push(() => { b.className = obj[key] === v ? 'on' : ''; b.setAttribute('aria-pressed', obj[key] === v); }); }
    row(box, label, hint, s);
  };
  const presets = (id, obj, P) => { const s = $(id); s.innerHTML = ''; for (const k in P) { const b = btn(k, 'btn small', () => { Object.assign(obj, P[k]); changed(); }); s.appendChild(b); refresh.push(() => b.classList.toggle('on', Object.keys(P[k]).every(q => obj[q] === P[k][q]))); } };
  const fb = $('dFoe'), mb = $('dMe'), rb = $('dRules'); fb.innerHTML = mb.innerHTML = rb.innerHTML = '';
  presets('dPreF', c.foe, DUEL_PRE.foe); presets('dPreM', c.me, DUEL_PRE.me);
  stepper(fb, 'Totems', '', c.foe, 'totems'); stepper(fb, 'Golden apples', '', c.foe, 'gaps'); stepper(fb, 'Restocks', 'Each one refills their totems and apples and repairs their armor. Hit them to stop it.', c.foe, 'boxes');
  seg(fb, 'Weapon', '', c.foe, 'weapon', DUEL_SEG.weapon); seg(fb, 'Skill', '', c.foe, 'skill', DUEL_SEG.skill); seg(fb, 'Cobwebs', '', c.foe, 'webs', DUEL_SEG.webs); seg(fb, 'Damage', '', c.foe, 'dmg', DUEL_SEG.dmg); seg(fb, 'Speed II', '', c.foe, 'speed', DUEL_SEG.onoff);
  seg(mb, 'Mace', '', c.me, 'mace', DUEL_SEG.onoff);
  stepper(mb, 'Totems', '', c.me, 'totems'); stepper(mb, 'Golden apples', '', c.me, 'gaps'); stepper(mb, 'Restocks', 'Refills totems, apples, cobwebs and fireworks, and repairs your armor. Any hit stops it.', c.me, 'boxes');
  stepper(mb, 'Orbital strikes', '', c.me, 'orbitals'); stepper(mb, 'Cobwebs', '', c.me, 'webs'); stepper(mb, 'Fireworks', '', c.me, 'rockets'); seg(mb, 'Speed II', '', c.me, 'speed', DUEL_SEG.onoff);
  seg(rb, 'Armor wears out', 'Yours and theirs. Only a restock repairs it, broken pieces too.', c, 'wear', DUEL_SEG.onoff);
  seg(rb, 'First to', 'Rounds you need to win.', c, 'rounds', DUEL_SEG.rounds); seg(rb, 'A group attacks', '', c, 'turns', DUEL_SEG.turns);
  refresh.push(() => {
    const L = duelList(c), n = L.length; $('dCount').textContent = n + ' of ' + DUEL_MAX;
    $('dSum').textContent = n ? 'You against ' + duelNames(L) : 'Pick at least one enemy'; $('dFight').disabled = !n;
    const g = G.save.duels.group; $('dGroupRec').textContent = n > 1 && g ? 'Group fights: ' + g.w + 'W / ' + g.l + 'L' : '';
  });
  $('dFight').onclick = () => { click(); startDuel(); };
  $('dReset').onclick = () => { G.save.duelCfg = DUEL_DEF(); persist(); click(); buildDuels(); };
  refresh.forEach(f => f());
}
