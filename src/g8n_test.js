// ===== THE SKILL TEST: your first rating with a kit =====
// Seven fights against fighters who have exactly what you have: the same things, the same hearts, the same damage. The only difference is how well they play, and how.
// - It is a ladder (plNext). The first one is easy for everybody with some skill. Whoever wins meets somebody better, and a clear win is a big step; whoever loses gets somebody a bit easier.
//   So most fights can be won, a close fight tells the most, and the last one is only for the really good.
// - Five fights, five ways of fighting. Whoever only beats one kind of fighter does not get far, because in ranked you never know who comes.
// - The last two are return matches against the two ways that gave you the most trouble. Did you find an answer? That is what we call adapting, and in ranked, first to three rounds, it wins matches.
// - Not only won or lost counts, but how clearly: what the winner had left says how far apart the two were (measured with thousands of fights between bots).
const PLN = 5, PLRE = 2, PLSTYLE = 70, PLDAY = 45, PLMOVE = 32, PLKEEP = .24;
// fights, return matches; how much one way of fighting can suit you; how much anybody plays better or worse from one fight to the next; by how much you may really have changed since the fight before (so the later ones count more); how much of what you learned counts
const plOf = k => rkOf(k).test || null, plKits = k => normKit(vsKit(k).k);
function normTest(d, kit) {
  if (!d || typeof d !== 'object' || d.v !== 2 || !TWINSTYLES[kit]) return null; const ids = TWINSTYLES[kit].map(q => q.id), n = (v, a, b, e) => Number.isFinite(+v) ? clamp(+v, a, b) : e, o = { v: 2, seed: Math.round(n(d.seed, 1, 1e9, 1)), m: n(d.m, 200, 1700, SKPRIOR.m), sd: n(d.sd, 60, 400, 230), order: Array.isArray(d.order) ? d.order.filter(q => ids.includes(q)) : [], L: [], open: !!d.open }; if (o.order.length < Math.min(PLN, ids.length)) return null;
  for (const q of (Array.isArray(d.L) ? d.L : []).slice(0, PLN + PLRE)) { if (!q || !ids.includes(q.st)) return null; o.L.push({ st: q.st, R: Math.round(n(q.R, 100, 2400, 800)), g: n(q.g, -1, 1, 0), won: !!q.won, re: !!q.re, t: Math.round(n(q.t, 0, 999, 0)), w: CAST[q.w] ? q.w : '' }); } o.kit = kit; return o;
}
function plNew(kit) { const K = skKnow(kit), ids = TWINSTYLES[kit].map(q => q.id), seed = 1 + Math.random() * 1e9 | 0; for (let i = ids.length - 1; i > 0; i--) { const j = mix32(seed, i) % (i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; } { const k = ids.findIndex(q => !/bomber|trapper|lancer|chopper|spider/.test(q)); if (k > 0) [ids[0], ids[k]] = [ids[k], ids[0]]; } return { v: 2, seed, m: clamp(K.m, 350, 1400), sd: Math.max(230, K.sd * 1.35), order: ids.slice(0, PLN), L: [], open: false, kit }; }
// Everything the fights say, weighed the exact way: for every rating from 0 to 2000 in steps of ten, how well does it explain all of them? (Bayes on a grid.)
// It has to be this exact because of the clear fights: whoever flattens somebody rated 700 is better than that, but it does not say how much. So the next one is a lot stronger, until it gets close.
const PLG = Array.from({ length: 201 }, (_, i) => i * 10), plNorm = p => { const s = p.reduce((a, b) => a + b, 0) || 1; return p.map(v => v / s); }, plMean = p => p.reduce((s, v, i) => s + v * PLG[i], 0);
// what somebody who is really d better (in the measured strength, not in the rating shown) usually makes of a fight, and how much that varies
const plExpect = (E, d) => [E.amp * Math.tanh(d / E.wide), E.sd + (E.far - E.sd) * Math.min(1, Math.abs(d) / 350)];
// the strength of every rating with a kit, looked up quickly
const PLT = {}, plReal = (kit, r) => { const T = PLT[kit] || (PLT[kit] = Float64Array.from({ length: 301 }, (_, i) => twReal(kit, i * 10 - 500))), x = clamp((r + 500) / 10, 0, 299.99), i = x | 0; return T[i] + (T[i + 1] - T[i]) * (x - i); };
// how well does "you are rated so much" explain this fight? v: how far you may have been off your usual self in it
const PLV = [[-1.6, .11], [-.8, .24], [0, .3], [.8, .24], [1.6, .11]], plLike = (kit, q, v) => PLG.map(r => { const E = TWINELO[kit], o = plReal(kit, q.R); let s = .004; for (const [z, w] of PLV) { const [m, sd] = plExpect(E, plReal(kit, r + z * v) - o); s += w / sd * Math.exp(-.5 * ((q.g - m) / sd) ** 2); } return s; });
const plBlur = (p, sd) => { const k = sd / 10, w = Array.from({ length: 9 }, (_, i) => Math.exp(-.5 * ((i - 4) / k) ** 2)); return plNorm(p.map((_, i) => w.reduce((s, a, j) => s + a * (p[i + j - 4] || 0), 0))); };
function plSum(T) {
  const E = TWINELO[T.kit], bell = (m, sd) => plNorm(PLG.map(r => Math.exp(-.5 * ((r - m) / sd) ** 2) + 1e-7)); let p = bell(T.m, T.sd); const learn = [];
  const one = (p, L) => { const m = plMean(p), v = p.reduce((s, a, i) => s + a * (PLG[i] - m) ** 2, 0); let q = bell(m, Math.hypot(Math.sqrt(v), PLSTYLE)); for (const z of L) { const l = plLike(T.kit, z, PLDAY); q = plNorm(q.map((a, i) => a * l[i])); } return q; };
  T.L.forEach((q, n) => { if (q.re) { const b = one(p, T.L.slice(0, n).filter(z => z.st === q.st)), e = b.reduce((s, a, i) => s + a * plExpect(E, plReal(T.kit, PLG[i]) - plReal(T.kit, q.R))[0], 0); learn.push(clamp((q.g - e) * 130, -160, 200)); } const l = plLike(T.kit, q, Math.hypot(PLSTYLE, PLDAY)); p = plNorm(plBlur(p, PLMOVE).map((a, i) => a * l[i])); });
  const m = plMean(p), sd = Math.sqrt(p.reduce((s, a, i) => s + a * (PLG[i] - m) ** 2, 0)), by = {}; for (const k of T.order) by[k] = plMean(one(p, T.L.filter(z => z.st === k))); return { m, sd, by, learn: learn.length ? learn.reduce((a, b) => a + b, 0) / learn.length : 0 };
}
// who comes next: { st, R, re }. A ladder: the first one is easy for everybody with some skill, every win brings somebody clearly stronger, and a clear or a quick one somebody a lot stronger.
// After a defeat the next one is a bit easier, so that the fights in between stay close to your level: those tell the most. The last one is strong for everybody, only who is really good beats them.
const PLFIRST = [420, 640], PLBELOW = 260, PLTOP = 1590, PLUP = [160, 220, 300], PLAGAIN = 120, PLDOWN = [80, 160], PLLAST = 1180;   // the first one: so far below the first guess, between these two. How high a step is after a win, a clear one, one that was over in no time; and once you have lost, too. How far down after a defeat, after a clear one or two in a row
function plNext(T) {
  const i = T.L.length, n = T.order.length, all = n + PLRE, Q = plSum(T), q = T.L[i - 1], b = T.L[i - 2]; if (!i) return { st: T.order[0], R: clamp(Q.m - PLBELOW, ...PLFIRST), re: false };
  const clear = q.g > .72, up = clear && q.t > 0 && q.t < 25 ? PLUP[2] : clear ? PLUP[1] : T.L.every(z => z.won) ? PLUP[0] : PLAGAIN; let R = q.won ? q.R + up : Math.min(q.R - PLDOWN[b && !b.won || q.g < -.72 ? 1 : 0], Q.m);
  if (i === all - 1) R = Math.max(R, Q.m + 130, Math.min(PLLAST, Q.m + 330)); R = clamp(R, 300, PLTOP - 55 * (all - 1 - i)); if (i < n) return { st: T.order[i], R, re: false };
  const worst = T.L.filter(z => !z.re).sort((x, y) => Q.by[x.st] - Q.by[y.st]), w = worst[i - n] || worst[0]; return { st: w.st, R, re: true };
}
const plStyle = (kit, id) => TWINSTYLES[kit].find(q => q.id === id) || TWINSTYLES[kit][0], plTotal = T => T.order.length + PLRE;

// ---------- a fight of the test ----------
function plRun(kit) { RK.kit = kit; const q = rkOf(kit); if (!q.test) q.test = plNew(kit); const T = q.test; if (T.open) { T.open = false; const nx = plNext(T); plBook(kit, T, nx, false, -.75); persist(); if (T.L.length >= plTotal(T)) { RK.run = { kit, test: T, seed: T.seed, t: 0 }; plDone(); return; } } RK.run = { kit, test: T, seed: T.seed, t: 0, n: T.L.length + 1 }; rkInto(); plRound(); setTouch(G.touch); paintTouchIcons(); }
function plRound() {
  const R0 = RK.run, T = R0.test, r = rkRules(R0.kit), nx = plNext(T), n = T.L.length + 1; R0.n = n; duelGround({ field: 'mix', land: 'hills', seed: T.seed, round: n }); G.players = []; G.proj = []; G.items = []; G.strikes = []; G.bubbles = []; G.webs = []; G.icarts = []; G.chat = []; G.totemPop = null; G.restockOn = r.a.boxes > 0; G.orbitalOn = r.a.orbitals > 0; G.orbitalCd = 300; G.orbitalMsg = '';
  const h = vsPlayer(VS.me, 0, r); h.color = ''; h.nameColor = '#9fd0ff'; G.hero = h; const s = twinSkill(R0.kit, nx.R, nx.st), b = rkTwin(R0.kit, s, nx.st, 127, 1, mix32(T.seed, n * 7)); nx.R = twinElo(R0.kit, s, nx.st);
  { const old = nx.re ? T.L.find(q => q.st === nx.st) : null; nx.w = rkFace(b, R0.kit, s, mix32(T.seed, n * 13 + 5), old && old.w, T.L.map(q => q.w)); }
  G.match = { rk: true, pl: true, run: R0, bot: b, nx, st: plStyle(R0.kit, nx.st), cfg: { turns: 0 }, list: [], round: n, score: [0, 0], need: 1, phase: 'count', t: 0, total: 1, seed: T.seed, limit: (TWINELO[R0.kit].limit || 120) * 60, fr: 0 }; T.open = true; persist(); G.cam.init = false; paintTouchIcons(); G.match.down = 0; G.match.pops = 0;
}
// how a fight went, -1 to 1: a third of it is who won, the rest how clearly, which says more (gapden.py) (the lives each of you has lost, the last hearts included). With endless restocks that is what counts, too
function plGap(won) { const a = rkLost(G.match.bot), b = rkLost(G.hero), d = clamp((a - b) / Math.max(1.7, (a + b) / 2), -1, 1); return won == null ? d : clamp(.3 * (won ? 1 : -1) + .7 * d, -1, 1); }
const plBook = (kit, T, nx, won, g, t) => { T.L.push({ t: Math.round(t || 0), st: nx.st, R: Math.round(nx.R), g: Math.round(clamp(g, -1, 1) * 100) / 100, won, re: nx.re, w: nx.w || '' }); };
// invented fighters may talk: one line when it starts, one now and then when they lose a totem
const PLOUCH = ['Ouch.', 'Not bad!', 'Hey!', 'Okay, okay.', 'I felt that.', 'Nice one.', 'That was close.'], PLBYE = ['Good fight.', 'You got me.', 'Well played.', 'Too strong!'], PLWIN = ['Good try!', 'That was fun.', 'You had me worried.', 'Again some time?'];
const plPick = (L, k) => L[mix32(RK.run.test.seed, k * 17 + G.match.round) % L.length];
function plTalk(m) {
  const b = m.bot, a = rkLost(b), h = rkLost(G.hero); m.down = Math.max(m.down, h - a); if (m.t === 12) bubble(b, m.st.hi, 110); const n = b.stats.pops || 0; if (n > m.pops) { m.pops = n; if (n < 9 && mix32(RK.run.test.seed, m.round * 40 + n) % 5 < 3) bubble(b, plPick(PLOUCH, n), 80); }
}
// what was special about this one, if anything was
function plWord(m) {
  const L = RK.run.test.L, h = G.hero, b = m.bot; let k = 0; for (let i = L.length - 1; i >= 0 && L[i].won; i--) k++; if (m.won) return !(h.stats.pops > 0) && !m.late ? 'Flawless!' : m.down >= 1.7 ? 'What a comeback!' : !m.late && !m.left && h.health < 7 ? 'By a hair!' : m.nx.re ? 'You found the answer!' : k > 2 ? k + ' in a row!' : ''; return !m.late && !b.totems && b.health < 8 ? 'So close!' : '';
}
function plTick() {
  const m = G.match; if (m.phase === 'fight') { RK.run.t++; plTalk(m); if (m.t >= m.limit) { const w = plGap() > 0; plEnd(w, plGap(w), true); } }
  else if (m.phase === 'end' && m.t >= 250) { if (RK.run.test.L.length >= plTotal(RK.run.test)) plDone(); else plRound(); }
}
function plDeath(p) { const won = !p.human; plEnd(won, plGap(won), false); }
function plEnd(won, g, time) { const m = G.match, T = RK.run.test, sec = m.t / 60; m.phase = 'end'; m.t = 0; m.won = won; m.late = time; m.score[won ? 0 : 1]++; m.left = won ? G.hero.totems : m.bot.totems; T.open = false; plBook(RK.run.kit, T, m.nx, won, g, time ? 0 : sec); m.word = plWord(m); persist(); for (const p of G.players) p.invuln = 400; if (!time) { FUN.slow = 45; shake(6); } if (won ? time : true) bubble(m.bot, plPick(won ? PLBYE : PLWIN, 3), 62); }
function plDone() {
  const R0 = RK.run, T = R0.test, q = rkOf(R0.kit), S = plSum(T), learn = clamp(S.learn, -200, 250), to = clamp(rkClamp(S.m + PLKEEP * learn), 150, 1700); if (G.match) G.match.phase = 'over'; G.mode = 'result'; SFX.hush(.3); updateTouchVis(); q.r = to; q.top = Math.max(q.top, to); q.how = 'test'; q.u = Math.round(S.sd); q.test = null; rkSave().last = R0.kit; persist();
  coins(50); RK.res = { kit: R0.kit, run: true, pl: true, n: T.L.length, row: T.L.map(z => z.won), first: true, best: false, from: 0, to, t: R0.t, won: T.L.filter(z => z.won).length, by: T.order.map(id => ({ id, y: Math.round(S.by[id]), a: T.L.find(z => z.st === id && !z.re), b: T.L.find(z => z.st === id && z.re) })), learn: Math.round(learn) }; vsView('rkr');
}
// ---------- what stands in the picture ----------
const plFit = (t, px) => { const g = R.g; for (let k = px; ; k *= .88) { g.font = hudFont(k); if (g.measureText(t).width < R.W * .94 || k < 5) return; } };   // the largest letters with which it fits into the picture
// a dark band across the picture, like the one of a new chapter, so that the words can be read on snow and sand, too
function plBand(y0, y1, a) { const g = R.g, b = g.globalAlpha, p = Math.max(1, Math.round(R.hs)); g.globalAlpha = a; g.fillStyle = 'rgba(15,9,24,.7)'; g.fillRect(0, y0, R.W, y1 - y0); g.fillStyle = 'rgba(178,128,255,.5)'; g.fillRect(0, y0, R.W, p); g.fillRect(0, y1 - p, R.W, p); g.globalAlpha = b; }
// You are not told how somebody fights, how good they are or what the test makes of a fight. Finding that out is the test: a shout at the start, and what they do. The rank comes at the very end.
const PLSAY = ['You both carry exactly the same', 'Somebody new', 'Watch how they move', 'Halfway there', 'The last new face'];
function plTop(h, q, ty) {
  const g = R.g, m = G.match, T = RK.run.test, cx = R.W / 2, y = R.H * .32, all = plTotal(T), last = m.round >= all; rfMatch(m); g.textAlign = 'center'; g.font = hudFont(10 * q); hudText('Fight ' + m.round + ' of ' + all, cx, ty + 10 * q, '#fff'); g.font = hudFont(6.5 * q); const left = Math.ceil((m.limit - m.t) / 60), late = m.phase === 'fight' && left <= 20; hudText(m.phase === 'fight' ? (late ? left + ' seconds left' : m.bot.name + ', ' + Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')) : m.bot.name, cx, ty + 20 * q, late ? '#ffb09a' : '#cbb8e6');
  if (m.phase === 'end') {
    const z = Math.min(1, m.t / 9), s = 1 + .55 * Math.pow(1 - z, 3), n = m.left; plBand(y - 24 * h, y + 56 * h, Math.min(1, m.t / 7) * clamp((250 - m.t) / 12, 0, 1)); g.save(); g.globalAlpha = Math.min(1, m.t / 4); g.translate(cx, y); g.save(); g.scale(s, s); g.font = hudFont(22 * h); hudText(m.word || (m.won ? 'Won' : 'Lost'), 0, 0, m.won ? '#7dff9a' : m.word ? '#ffcf8a' : '#ff7a7a'); g.restore();
    const say = m.late ? m.won ? 'Time is up, and you had more left' : 'Time is up, and they had more left' : (m.won ? 'You had ' : 'They had ') + (n ? n + (n === 1 ? ' totem left' : ' totems left') : 'no totem left'); plFit(say, 9 * h); hudText(say, 0, 15 * h, '#fff'); plPips(h, 0, 27 * h, T, m.t); if (last && m.t > 60) { g.globalAlpha = clamp((m.t - 60) / 16, 0, 1); g.font = hudFont(8.5 * h); hudText('That was the last one. Now for your rank', 0, 49 * h, '#ffe27a'); } g.restore(); return;
  }
  const t = m.phase === 'count' ? m.t : 190 + m.t; if (t > 235) return; const a = clamp(Math.min((t - 8) / 14, (235 - t) / 26), 0, 1); if (a <= 0) return; plBand(y - 27 * h, y + 40 * h, a); g.save(); g.globalAlpha = a; plFit(m.bot.name, 25 * h); hudText(m.bot.name, cx, y, '#fff'); const say = m.nx.re ? last ? 'The last fight, and you have met before' : 'You two have met before' : PLSAY[m.round - 1] || PLSAY[1]; plFit(say, 9.5 * h); hudText(say, cx, y + 15 * h, m.nx.re ? '#ffe27a' : '#e9dff2'); plPips(h, cx, y + 25 * h, T, 0); g.restore();
}
// the seven fights as a row of squares: green for a win, red for a defeat, an empty one for what is still to come. The newest one drops in
function plPips(h, x, y, T, t) {
  const g = R.g, n = plTotal(T), w = 7 * h, gap = 4 * h, x0 = x - (n * w + (n - 1) * gap) / 2, p = Math.max(1, Math.round(h * .7)), al = g.globalAlpha; for (let i = 0; i < n; i++) {
    const X = x0 + i * (w + gap), q = T.L[i], fresh = t > 0 && i === T.L.length - 1, k = fresh ? clamp((t - 22) / 14, 0, 1) : 1, s = fresh ? 1 + 1.4 * Math.pow(1 - k, 2) : 1; g.globalAlpha = al; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(X - p, y - p, w + 2 * p, w + 2 * p); g.fillStyle = i === G.match.round - 1 && !q ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.14)'; g.fillRect(X, y, w, w);
    if (q && k > 0) { g.globalAlpha = al * k; const W = w * s, o = (W - w) / 2; g.fillStyle = q.won ? '#4fd66e' : '#e0564f'; g.fillRect(X - o, y - o, W, W); g.fillStyle = 'rgba(255,255,255,.38)'; g.fillRect(X - o, y - o, W, Math.max(1, W * .16)); if (fresh && k >= 1 && !G.match.pip) { G.match.pip = 1; rfSnd('rktick', { vol: 1.2, rate: q.won ? 1.12 : .75 }); } }
  } g.globalAlpha = al;
}
// ---------- the pages ----------
// the seven fights once more, under the rank
function plRow(T) { const w = kbE('div', 'plpips'); w.setAttribute('role', 'img'); w.setAttribute('aria-label', T.filter(Boolean).length + ' of ' + T.length + ' fights won'); T.forEach((v, i) => { const e = kbE('i', v ? 'w' : 'l'); e.style.setProperty('--i', i); w.append(e); }); return w; }
const plLearn = n => n > 70 ? 'When somebody came back for a second fight, you had an answer for them.' : n > 15 ? 'When somebody came back for a second fight, you did a little better.' : n > -40 ? 'Whoever came back for a second fight met the same you.' : 'The second fights went worse than the first ones. That can happen.';
// "Start right away": what the game knows about you, and what follows from it
function rkKnowPage(u) {
  const { add, say, end, title, col } = u, kit = RK.kit, K = skKnow(kit), q = rkRank(K.r); title(vsKit(kit).name); col.classList.add('rkend', 'skpage'); const c = kbE('div', 'rkres'), num = kbE('span', 'rknum', String(K.r)), name = kbE('b', 'rkname', 'You would start with'), line = kbE('div', 'rkline'); line.append(num); c.append(rkBadge(K.r, true), name, line, kbE('span', 'rksub', q.name + ', give or take ' + Math.round(K.sd / 5) * 5)); add(c);
  if (K.L.some(e => e.part > .012)) say(skSure(K.sd) + ' from everything you have played so far. ' + (K.sd < 158 ? 'Your first ranked games do the rest.' : 'Your first ranked games will move you quickly.'), 'mid');
  else say('The game does not know you yet: play the Tower, the boss rush, duels or some practice first, or start like this. Your first games move you quickly.', 'mid');
  add(mcBtn('Start with ' + K.r, () => skStart(kit, K), { id: 'rkGo', cls: 'primary gap' })); const w2 = kbE('div', 'mcrow'); w2.append(mcBtn(plOf(kit) ? 'Go on with the test' : 'Take the test', () => plRun(kit), { id: 'rkTest' }), mcBtn('Back', () => vsView('rk'), { id: 'mpBack' })); end(w2);
}
function skStart(kit, K) { const q = rkOf(kit); q.r = K.r; q.top = Math.max(q.top, K.r); q.how = 'know'; q.u = Math.round(K.sd); q.test = null; rkSave().last = kit; persist(); RK.res = { kit, run: true, know: true, first: true, best: false, n: 0, from: 0, to: K.r, t: 0, sd: K.sd }; vsView('rkr'); }
