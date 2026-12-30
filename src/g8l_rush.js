// ===== BOSS RUSH: the big enemies of the episodes, one after another, against one clock =====
// Everybody goes in with the same things and gets them back before every fight. Whoever falls gets up again, and the totems already popped stay gone: it costs time, nothing else, and everybody can get to the end.
// w: the place from the episode, c: the middle of the fight, a/b: how far it goes, ep: the episode, tier/dmg/hp/tot/gaps: how strong. They get better one after another.
const BOSSES = [
  { k: '@ParrotX2', w: 'pyramid3', c: 136, a: 109, b: 164, at: 'The Pyramid of Anubis', ep: 'ep3', tier: 'lt4', dmg: .5, tot: 1, gaps: 3 },
  { k: '@PrinceZam', w: 'empire6', c: 111, a: 90, b: 132, at: 'The Zam Empire', ep: 'ep6', tier: 'lt4', dmg: .55, tot: 1, gaps: 4 },
  { k: 'ManePear', w: 'treehouse', c: 150, a: 122, b: 178, at: 'ManePear\u2019s treehouse', ep: 'ep23', tier: 'ht4', dmg: .58, tot: 2, gaps: 4 },
  { k: '@arachn1d_', w: 'dst121', c: 97, a: 69, b: 126, at: 'The desert', ep: 'ep121', tier: 'lt3', dmg: .6, tot: 2, gaps: 5 },
  { k: '@Swight', w: 'are21', c: 120, a: 92, b: 148, at: 'The arena', ep: 'ff21', tier: 'ht3', dmg: .62, tot: 3, gaps: 5 },
  { k: '@Mistrul', w: 'mwa29', c: 150, a: 122, b: 178, at: 'The civilization in the mist', ep: 'ff29', tier: 'ht3', dmg: .65, tot: 3, gaps: 6 },
  { k: '@antaggg', w: 'thr35', c: 120, a: 92, b: 148, at: 'The hall of antaggg', ep: 'ff35', tier: 'lt2', dmg: .68, tot: 3, gaps: 6 },
  { k: '@ItzRealMe', w: 'gra24', c: 120, a: 92, b: 148, at: 'The training lawn', ep: 'ff24', tier: 'lt2', dmg: .7, tot: 4, gaps: 7 },
  { k: '@ClownPierce', w: 'colony8', c: 100, a: 74, b: 126, at: 'A hill near the colony', ep: 'ep8', tier: 'ht2', dmg: .72, tot: 4, gaps: 8 },
  { k: 'SpokeIsHere', w: 'end', c: 120, a: 92, b: 148, at: 'The End', ep: 'ep154', tier: 'ht1', dmg: .75, tot: 5, gaps: 8 }];
const BRKIT = normKit({ totems: 3, gaps: 12, rockets: 8 }), BR = { sel: 0, res: null, from: '', wait: 0 };
const brSave = () => G.save.rush, brD = q => DUELS.find(D => D.key === q.k), brName = q => fighterName(brD(q)), brOn = () => !!(G.match && G.match.br), brTime = t => { const s = Math.floor(t / 6) / 10, m = Math.floor(s / 60), r = (s - m * 60).toFixed(1); return m + ':' + (r.length < 4 ? '0' : '') + r; };
function normRush(d) { d = d && typeof d === 'object' ? d : {}; const n = v => Number.isFinite(+v) && +v > 0 ? Math.min(1e7, Math.round(+v)) : 0, o = { best: n(d.best), falls: Number.isFinite(+d.falls) ? clamp(Math.round(+d.falls), 0, 999) : 0, split: [], each: {}, runs: n(d.runs) }; if (o.best && Array.isArray(d.split) && d.split.length === BOSSES.length) o.split = d.split.map(n); else o.best = 0; for (const q of BOSSES) { const v = n(d.each && d.each[q.k]); if (v) o.each[q.k] = v; } return o; }
// how far you are ahead of your best run (or behind)
const brDiff = d => (d < 0 ? '\u2212' : '+') + brTime(Math.abs(d)).replace(/^0:0?/, '');

// ---------- a fight ----------
function brScene(i, demo, B) {
  const q = BOSSES[i], tot = B && B.keep != null ? B.keep : BOSSES[i].tot, D = brD(q), again = brOn() && W.brAt === q.w; if (!again) { resetScene(); WORLDS[q.w]({}); W.brAt = q.w; }
  G.script = null; G.dir = null; G.mode = 'duel'; G.lastKind = 'duel'; G.paused = false; G.players = []; G.proj = []; G.items = []; G.strikes = []; G.bubbles = []; G.webs = []; G.icarts = []; G.floats = []; G.loot = []; G.withers = []; G.totemPop = null; G.restockOn = false; G.orbitalOn = false; G.orbitalMsg = ''; G.shake = 0; G.flash = 0; G.chat = [];
  const h = vsPlayer(VS.me, 0, { a: BRKIT, wear: true, dmg: 1 }); h.color = ''; h.nameColor = '#9fd0ff'; G.hero = h; placeFighter(h, XC(q.c - 8), brFloor(q.c - 8, q)); h.dir = 90;
  const kit = D.kit || CAST[D.key].kit || 'mace', f = spawn(D.key, q.c + 8, { team: 1, tier: q.tier, style: D.style, kit: kit === 'sword' ? 'sword' : 'mace', skin: duelSkin(D, 0), armor: D.armor, name: fighterName(D), always: true, webber: 0, gaps: q.gaps, totems: tot, maxH: 10, boss: true, dir: -1, y: brFloor(q.c + 8, q) }); f.dmgDealt = q.dmg; f.kitMax = { totems: q.tot, gaps: q.gaps }; if (D.shield) giveShield(f, D.shield); duelGear(f, D, true, 0); f.dropApples = false; if (kit === 'sword') f.slot = 1; f.dir = -90;
  if (demo) { h.pilot = f.pilot = () => ({}); }
  G.match = { br: B || { demo: true, i, t: 0, split: [], falls: 0 }, boss: f, q, cfg: { turns: 0 }, list: [], round: 1, score: [0, 0], need: 1, total: 1, phase: demo ? 'idle' : 'count', t: 0 }; G.match.br.i = i;
  G.cam.init = false; paintTouchIcons(); MUSIC.play(demo ? 'menu' : 'boss');
}
// the ground they fight on (some places have more than one floor above each other)
const BRROW = { empire6: 34, are21: 24, thr35: 24, colony8: 34, pyramid3: 22 };
function brFloor(c, q) { const r0 = BRROW[q.w]; if (r0 == null) return groundTop(c); for (let k = 0; k < 9; k++) for (const r of [r0 + k, r0 - k]) if (solidAt(c, r) && !solidAt(c, r + 1) && !solidAt(c, r + 2) && !solidAt(c, r + 3)) return rowY(r) + T32 / 2; return groundTop(c); }
function brTick() {
  const m = G.match, B = m.br, q = m.q, h = G.hero, f = m.boss; SFX.demo = !!B.demo; if (B.demo) { G.shake = 0; return; }
  for (const p of G.players) if (p.alive) p.x = clamp(p.x, XC(q.a) + 4, XC(q.b) - 4);
  if (m.phase === 'count') { if (m.t >= 100) { m.phase = 'fight'; m.t = 0; SFX.play('levelup', { vol: .4, rate: 1.4 }); } }
  else if (m.phase === 'fight') { B.t++; B.own++; }
  else if (m.phase === 'lost') { B.t++; B.own++; if (m.t >= 80) { B.keep = m.boss.totems; brScene(B.i, false, B); } }
  else if (m.phase === 'end' && m.t >= (B.one || B.i === BOSSES.length - 1 ? 100 : 118)) { if (B.one || B.i === BOSSES.length - 1) brOver(); else { B.own = 0; B.keep = null; G.fade = 1; G.fadeTo = 0; G.fadeSpeed = .05; brScene(B.i + 1, false, B); } }
}
function brDeath(p) {
  const m = G.match, B = m.br; if (B.demo) return; m.t = 0;
  if (p.human) { m.phase = 'lost'; B.falls++; rfSnd('rkround0'); return; }
  m.phase = 'end'; B.split[B.i] = B.one ? B.own : B.t; const S = brSave(), k = m.q.k; B.was = S.each[k] || 0; if (!B.was || B.own < B.was) { S.each[k] = B.own; persist(); } B.last = B.own; G.hero.invuln = 400; rfSnd(B.one || B.i < BOSSES.length - 1 ? 'rkround1' : 'rkbells');
}
function brStart(one) { const i = one ? BR.sel : 0; BR.res = null; closeAllOverlays(); tapped.clear(); down.clear(); if (!one) { brSave().runs++; persist(); } brScene(i, false, { i, t: 0, own: 0, split: [], falls: 0, one: !!one }); updateTouchVis(true); }
function brOver() {
  const B = G.match.br, S = brSave(); if (B.one) { BR.res = { one: true, i: B.i, t: B.last, was: B.was, best: !B.was || B.last < B.was, falls: B.falls, fresh: true }; }
  else { const was = S.best, best = !was || B.t < was; BR.res = { t: B.t, was, best, split: B.split.slice(), old: S.split.slice(), falls: B.falls, fresh: true }; if (best) { S.best = B.t; S.split = B.split.slice(); S.falls = B.falls; } skKeep(skSave().ru, [Math.round(B.t / 60), B.falls], 8); coins(best && was ? 100 : 60); }
  BR.sel = B.i; brScene(B.i, true); brDraw(true); arOpen(); arFocus('brGo');
}

// ---------- what stands in the picture ----------
const brHud = () => !!G.match.br.demo;
function brTop(h, q, ty) {
  const g = R.g, m = G.match, B = m.br, cx = R.W / 2, N = BOSSES.length, y = R.H * .34; g.textAlign = 'center'; g.font = hudFont(13 * q); hudText(brTime(B.one ? B.own : B.t), cx, ty + 12 * q, m.phase === 'lost' ? '#ff9a7c' : '#fff'); g.font = hudFont(6.5 * q); hudText((B.one ? '' : B.i + 1 + ' of ' + N + '   ') + m.q.at, cx, ty + 22 * q, '#cbb8e6');
  const show = (a, k, L) => { g.save(); g.globalAlpha = a; g.translate(cx, y); g.scale(k, k); for (const [t, s, dy, col] of L) { g.font = hudFont(s * h); hudText(t, 0, dy * h, col); } g.restore(); };
  if (m.phase === 'count' || m.phase === 'fight' && m.t < 30) { const t = m.phase === 'fight' ? 100 + m.t : m.t, a = clamp(Math.min((t - 6) / 14, (130 - t) / 24), 0, 1); if (a > 0) show(a, 1, [[brName(m.q), 26, 0, m.boss.nameColor || '#ff9d8a'], [m.q.at, 9, 15, '#fff']]); }
  else if (m.phase === 'lost') show(Math.min(1, m.t / 5), 1 + .5 * Math.pow(1 - Math.min(1, m.t / 9), 3), [['You fell', 22, 0, '#ff7a7a'], [m.boss.totems < m.q.tot ? 'Get up. The totems you popped stay gone' : 'Get up. The clock runs on', 9, 15, '#cbb8e6']]);
  else if (m.phase === 'end') { const old = !B.one && brSave().best ? brSave().split[B.i] : 0, d = old ? B.t - old : 0, L = [[brName(m.q) + ' is beaten', 20, 0, '#7dff9a'], [brTime(B.last), 12, 17, '#fff']]; if (old) L.push([brDiff(d) + (d < 0 ? ' ahead of your best' : ' behind your best'), 8, 29, d < 0 ? '#7dff9a' : '#ffb09a']); else if (!B.was || B.last < B.was) L.push([B.was ? 'Your fastest against them' : 'Your first win', 8, 29, '#ffe27a']); show(Math.min(1, m.t / 4), 1 + .5 * Math.pow(1 - Math.min(1, m.t / 9), 3), L); }
}
function brCam() { const m = G.match; if (!m.br.demo) return null; const y = Math.min(G.hero.y, m.boss.y); return arCam((G.hero.x + m.boss.x) / 2 + 60, y + 96, 700, 400); }
// Minecraft's world border, seen when you come close to the end of the place
function brBorder() {
  const m = G.match, q = m.q, h = G.hero, g = R.g; if (m.br.demo || !h) return; for (const [c, s] of [[q.a, 1], [q.b, -1]]) { const x = XC(c) - s * 14, d = Math.abs(h.x - x) / T32, a = clamp((9 - d) / 6, 0, .75); if (a <= 0) continue; const w = T32 * R.s, X = SX(x) - (s > 0 ? w : 0), off = (G.tick * .35 * R.s) % w; g.globalAlpha = a; for (let y = -w + off; y < R.H; y += w) spr('x:border', Math.floor(X), Math.floor(y), Math.ceil(w), Math.ceil(w)); g.globalAlpha = 1; }
}

// ---------- the page ----------
function brView(from) { BR.from = from || ''; BR.res = null; prEnter(); brScene(BR.sel, true); AR.show = true; brDraw(); arOpen(); arFocus('brGo'); }
function brPick(i) { if (i === BR.sel && brOn()) return; clearTimeout(BR.wait); BR.sel = i; if (BR.res && BR.res.one) BR.res = null; brScene(i, true); brDraw(); arFocus('br_' + i); }
function brFace(q) { const k = kbE('canvas', 'brface'), sk = R.skins[CAST[q.k].skin]; k.width = k.height = 72; if (sk) { const x = k.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(sk.face, 0, 0); } return k; }
function brDraw(show) {
  const S = brSave(), r = BR.res, run = r && !r.one ? r : null, q = BOSSES[BR.sel], top = kbE('p', 'mcsay mid', run ? 'Your splits' : S.best ? 'Best time: ' + brTime(S.best) : 'Ten fights, one clock');
  const list = BOSSES.map((z, i) => { let sub = S.each[z.k] ? 'Fastest: ' + brTime(S.each[z.k]) : z.at, col = ''; if (run) { const t = run.split[i], old = run.old[i], d = t - old; sub = brTime(t) + (old ? '  ' + brDiff(d) : ''); col = old ? d < 0 ? '#7dff9a' : '#ffb09a' : ''; } const b = arRow({ id: 'br_' + i, on: i === BR.sel, name: brName(z), pics: [brFace(z)], sub, go: () => { SFX.play('click', { vol: .5 }); brPick(i); } }); if (col) b.querySelector('.mctx span').style.color = col; return b; }), card = [], row = kbE('div', 'mcrow'); let word = null;
  if (run) { word = kbE('div', 'arres big' + (run.best ? ' best' : '')); const t = kbE('span'); t.append(kbE('strong', '', run.best ? run.was ? 'A new best time' : 'Your first time' : 'Your best is ' + brTime(run.was)), kbE('em', '', (run.was ? run.best ? brDiff(run.t - run.was).slice(1) + ' faster than before. ' : brDiff(run.t - run.was).slice(1) + ' away from it. ' : '') + (run.falls ? 'You fell ' + (run.falls === 1 ? 'once.' : run.falls + ' times.') : 'You did not fall once.'))); word.append(kbE('b', '', brTime(run.t)), t); card.push(word); }
  else { const hd = kbE('div', 'arhead'), ep = EPISODES.find(e => e.id === q.ep); hd.append(kbE('b', '', brName(q)), kbE('span', '', q.at)); card.push(hd); if (r) { word = kbE('div', 'arres' + (r.best ? ' best' : '')); const t = kbE('span'); t.append(kbE('strong', '', r.best ? r.was ? 'Your fastest so far' : 'Beaten for the first time' : 'Your fastest is ' + brTime(r.was)), kbE('em', '', r.falls ? 'You fell ' + (r.falls === 1 ? 'once.' : r.falls + ' times.') : 'You did not fall once.')); word.append(kbE('b', '', brTime(r.t)), t); card.push(word); } else card.push(kbE('p', 'mcsay', (ep ? 'From \u201c' + ep.title + '\u201d. ' : '') + 'All ten follow one another, and you get your things back before each of them. If you fall you get up again and the fight goes on: the totems you have popped stay gone, but the clock does not wait.')); }
  row.append(mcBtn(run ? 'Run again' : 'Fight all ten', () => brStart(false), { id: 'brGo', cls: 'primary' }), mcBtn(r && r.one ? 'This one again' : 'Only this one', () => brStart(true), { id: 'brOne' })); card.push(row);
  arPage({ mode: 'rush', title: 'Boss rush', top, list, card, foot: [mcBtn('Main menu', brLeave, { id: 'brBack' })], show: show || AR.show }); AR.show = false;
  if (r && r.fresh) { r.fresh = false; brCheer(r, word); }
}
function brCheer(r, w) { if (r.one) { rfSnd(r.best ? 'rkup' : 'rkround0', { vol: .7 }); if (r.best) setTimeout(() => { if (w.isConnected) { w.classList.add('land'); const c = rfMid(w.firstChild); rfBurst(c[0], c[1], 30, '#ffd84a', .8); } }, kbCalm() ? 0 : 900); return; } rfSnd('rkwin'); const go = () => { if (!w.isConnected) return; w.classList.add('land'); rfCannon(1, 80, 1950, RFMIX('#ffd84a')); rfCannon(-1, 80, 1950, RFMIX('#ffd84a')); if (r.best) { rfGlow('#ffd84a'); rfRain(60, 1800, RFMIX('#ffd84a')); rfSnd('rkcheer'); } }; setTimeout(go, kbCalm() ? 0 : RFHIT.win[0] * 1000); }
function brLeave() { rfStop(); G.paused = false; SFX.demo = false; G.match = null; AR.mode = ''; toMenu(); }
