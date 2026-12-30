// ===== THE SKILL TEST: your first rating with a kit =====
// Seven fights against fighters who have exactly what you have: the same things, the same hearts, the same damage. The only difference is how well they play, and how.
// - Who comes next depends on how you did: the test starts where the game thinks you are (g8m_skill.js) and always looks for somebody about as good as you, because a close fight tells the most.
// - Five fights, five ways of fighting. Whoever only beats one kind of fighter does not get far, because in ranked you never know who comes.
// - The last two are return matches against the two ways that gave you the most trouble. Did you find an answer? That is what we call adapting, and in ranked, first to three rounds, it wins matches.
// - Not only won or lost counts, but how clearly: what the winner had left says how far apart the two were (measured with thousands of fights between bots).
const PLN = 5, PLRE = 2, PLSTYLE = 70, PLDAY = 45, PLMOVE = 32, PLKEEP = .24;
// fights, return matches; how much one way of fighting can suit you; how much anybody plays better or worse from one fight to the next; by how much you may really have changed since the fight before (so the later ones count more); how much of what you learned counts
const plOf = k => rkOf(k).test || null, plKits = k => normKit(vsKit(k).k);
function normTest(d, kit) {
  if (!d || typeof d !== 'object' || !TWINSTYLES[kit]) return null; const ids = TWINSTYLES[kit].map(q => q.id), n = (v, a, b, e) => Number.isFinite(+v) ? clamp(+v, a, b) : e, o = { seed: Math.round(n(d.seed, 1, 1e9, 1)), m: n(d.m, 200, 1700, SKPRIOR.m), sd: n(d.sd, 60, 400, 230), order: Array.isArray(d.order) ? d.order.filter(q => ids.includes(q)) : [], L: [], open: !!d.open }; if (o.order.length < Math.min(PLN, ids.length)) return null;
  for (const q of (Array.isArray(d.L) ? d.L : []).slice(0, PLN + PLRE)) { if (!q || !ids.includes(q.st)) return null; o.L.push({ st: q.st, R: Math.round(n(q.R, 100, 2400, 800)), g: n(q.g, -1, 1, 0), won: !!q.won, re: !!q.re }); } o.kit = kit; return o;
}
function plNew(kit) { const K = skKnow(kit), ids = TWINSTYLES[kit].map(q => q.id), seed = 1 + Math.random() * 1e9 | 0; for (let i = ids.length - 1; i > 0; i--) { const j = mix32(seed, i) % (i + 1); [ids[i], ids[j]] = [ids[j], ids[i]]; } return { seed, m: clamp(K.m, 350, 1400), sd: Math.max(240, K.sd * 1.35), order: ids.slice(0, PLN), L: [], open: false, kit }; }
// Everything the fights say, weighed the exact way: for every rating from 0 to 2000 in steps of ten, how well does it explain all of them? (Bayes on a grid.)
// It has to be this exact because of the clear fights: whoever flattens somebody rated 700 is better than that, but it does not say how much. So the next one is a lot stronger, until it gets close.
const PLG = Array.from({ length: 201 }, (_, i) => i * 10), plNorm = p => { const s = p.reduce((a, b) => a + b, 0) || 1; return p.map(v => v / s); }, plMean = p => p.reduce((s, v, i) => s + v * PLG[i], 0);
// what somebody rated d points higher usually makes of a fight, and how much that varies
const plExpect = (E, d) => [E.amp * Math.tanh(d / E.wide), E.sd + (E.far - E.sd) * Math.min(1, Math.abs(d) / (350 * E.scale))];
// how well does "you are rated so much" explain this fight? v: how far you may have been off your usual self in it
const PLV = [[-1.6, .11], [-.8, .24], [0, .3], [.8, .24], [1.6, .11]], plLike = (E, q, v) => PLG.map(r => { let s = .004; for (const [z, w] of PLV) { const [m, sd] = plExpect(E, r + z * v - q.R); s += w / sd * Math.exp(-.5 * ((q.g - m) / sd) ** 2); } return s; });
const plBlur = (p, sd) => { const k = sd / 10, w = Array.from({ length: 9 }, (_, i) => Math.exp(-.5 * ((i - 4) / k) ** 2)); return plNorm(p.map((_, i) => w.reduce((s, a, j) => s + a * (p[i + j - 4] || 0), 0))); };
function plSum(T) {
  const E = TWINELO[T.kit], bell = (m, sd) => plNorm(PLG.map(r => Math.exp(-.5 * ((r - m) / sd) ** 2) + 1e-7)); let p = bell(T.m, T.sd); const learn = [];
  const one = (p, L) => { const m = plMean(p), v = p.reduce((s, a, i) => s + a * (PLG[i] - m) ** 2, 0); let q = bell(m, Math.hypot(Math.sqrt(v), PLSTYLE)); for (const z of L) q = plNorm(q.map((a, i) => a * plLike(E, z, PLDAY)[i])); return q; };
  T.L.forEach((q, n) => { if (q.re) { const b = one(p, T.L.slice(0, n).filter(z => z.st === q.st)), e = b.reduce((s, a, i) => s + a * plExpect(E, PLG[i] - q.R)[0], 0); learn.push(clamp((q.g - e) * 130, -160, 200)); } const l = plLike(E, q, Math.hypot(PLSTYLE, PLDAY)); p = plNorm(plBlur(p, PLMOVE).map((a, i) => a * l[i])); });
  const m = plMean(p), sd = Math.sqrt(p.reduce((s, a, i) => s + a * (PLG[i] - m) ** 2, 0)), by = {}; for (const k of T.order) by[k] = plMean(one(p, T.L.filter(z => z.st === k))); return { m, sd, by, learn: learn.length ? learn.reduce((a, b) => a + b, 0) / learn.length : 0 };
}
// who comes next: { st, R, re }
function plNext(T) {
  const i = T.L.length, n = T.order.length, Q = plSum(T); if (i < n) return { st: T.order[i], R: Q.m + (i === 0 ? -50 : [0, 35, -30, 45, -15][i % 5]), re: false };
  const worst = T.L.filter(q => !q.re).sort((a, b) => Q.by[a.st] - Q.by[b.st]), q = worst[i - n] || worst[0]; return { st: q.st, R: (q.R + Q.m) / 2, re: true };   // as strong as you are by now, or a little less, if you were beaten early on
}
const plStyle = (kit, id) => TWINSTYLES[kit].find(q => q.id === id) || TWINSTYLES[kit][0], plTotal = T => T.order.length + PLRE;

// ---------- a fight of the test ----------
function plRun(kit) { RK.kit = kit; const q = rkOf(kit); if (!q.test) q.test = plNew(kit); const T = q.test; if (T.open) { T.open = false; const nx = plNext(T); plBook(kit, T, nx, false, -.75); persist(); if (T.L.length >= plTotal(T)) { RK.run = { kit, test: T, seed: T.seed, t: 0 }; plDone(); return; } } RK.run = { kit, test: T, seed: T.seed, t: 0, n: T.L.length + 1 }; rkInto(); plRound(); setTouch(G.touch); paintTouchIcons(); }
function plRound() {
  const R0 = RK.run, T = R0.test, r = rkRules(R0.kit), nx = plNext(T), n = T.L.length + 1; R0.n = n; duelGround({ field: 'mix', land: 'hills', seed: T.seed, round: n }); G.players = []; G.proj = []; G.items = []; G.strikes = []; G.bubbles = []; G.webs = []; G.icarts = []; G.chat = []; G.totemPop = null; G.restockOn = r.a.boxes > 0; G.orbitalOn = r.a.orbitals > 0; G.orbitalCd = 300; G.orbitalMsg = '';
  const h = vsPlayer(VS.me, 0, r); h.color = ''; h.nameColor = '#9fd0ff'; G.hero = h; const s = twinSkill(R0.kit, nx.R, nx.st), b = rkTwin(R0.kit, s, nx.st, 127, 1, mix32(T.seed, n * 7)); nx.R = twinElo(R0.kit, s, nx.st);
  rkFace(b, R0.kit, s, mix32(T.seed, n * 13 + 5));
  G.match = { rk: true, pl: true, run: R0, bot: b, nx, st: plStyle(R0.kit, nx.st), cfg: { turns: 0 }, list: [], round: n, score: [0, 0], need: 1, phase: 'count', t: 0, total: 1, seed: T.seed, limit: (TWINELO[R0.kit].limit || 120) * 60, fr: 0 }; T.open = true; persist(); G.cam.init = false; paintTouchIcons();
}
// how a fight went, -1 to 1: half of it is who won, half how clearly (the lives each of you has lost, the last hearts included). With endless restocks that is what counts, too
function plGap(won) { const a = rkLost(G.match.bot), b = rkLost(G.hero), d = clamp((a - b) / Math.max(4, (a + b) / 2), -1, 1); return won == null ? d : clamp(.5 * (won ? 1 : -1) + .5 * d, -1, 1); }
const plBook = (kit, T, nx, won, g) => { T.L.push({ st: nx.st, R: Math.round(nx.R), g: Math.round(clamp(g, -1, 1) * 100) / 100, won, re: nx.re }); };
function plTick() {
  const m = G.match; if (m.phase === 'fight') { RK.run.t++; if (m.t >= m.limit) { const w = plGap() > 0; plEnd(w, plGap(w), true); } }
  else if (m.phase === 'end' && m.t >= 170) { if (RK.run.test.L.length >= plTotal(RK.run.test)) plDone(); else plRound(); }
}
function plDeath(p) { const won = !p.human; plEnd(won, plGap(won), false); }
function plEnd(won, g, time) { const m = G.match, T = RK.run.test; m.phase = 'end'; m.t = 0; m.won = won; m.late = time; m.score[won ? 0 : 1]++; m.left = won ? G.hero.totems : m.bot.totems; T.open = false; plBook(RK.run.kit, T, m.nx, won, g); persist(); for (const p of G.players) p.invuln = 400; }
function plDone() {
  const R0 = RK.run, T = R0.test, q = rkOf(R0.kit), S = plSum(T), learn = clamp(S.learn, -200, 250), to = clamp(rkClamp(S.m + PLKEEP * learn), 150, 1700); if (G.match) G.match.phase = 'over'; G.mode = 'result'; SFX.hush(.3); updateTouchVis(); q.r = to; q.top = Math.max(q.top, to); q.how = 'test'; q.u = Math.round(S.sd); q.test = null; rkSave().last = R0.kit; persist();
  coins(50); RK.res = { kit: R0.kit, run: true, pl: true, n: T.L.length, first: true, best: false, from: 0, to, t: R0.t, won: T.L.filter(z => z.won).length, by: T.order.map(id => ({ id, y: Math.round(S.by[id]), a: T.L.find(z => z.st === id && !z.re), b: T.L.find(z => z.st === id && z.re) })), learn: Math.round(learn) }; vsView('rkr');
}
// ---------- what stands in the picture ----------
const plFit = (t, px) => { const g = R.g; for (let k = px; ; k *= .88) { g.font = hudFont(k); if (g.measureText(t).width < R.W * .94 || k < 5) return; } };   // the largest letters with which it fits into the picture
function plTop(h, q, ty) {
  const g = R.g, m = G.match, T = RK.run.test, cx = R.W / 2, y = R.H * .32, rank = rkRank(m.nx.R); rfMatch(m); g.textAlign = 'center'; g.font = hudFont(10 * q); hudText('Fight ' + m.round + ' of ' + plTotal(T), cx, ty + 10 * q, '#fff'); g.font = hudFont(6.5 * q); const left = Math.ceil((m.limit - m.t) / 60), late = m.phase === 'fight' && left <= 30; hudText(late ? left + ' seconds left' : m.st.name, cx, ty + 20 * q, late ? '#ffb09a' : '#cbb8e6');
  if (m.phase === 'end') { const z = Math.min(1, m.t / 9), s = 1 + .55 * Math.pow(1 - z, 3), n = m.left; g.save(); g.globalAlpha = Math.min(1, m.t / 4); g.translate(cx, y); g.scale(s, s); g.font = hudFont(22 * h); hudText(m.won ? 'Won' : 'Lost', 0, 0, m.won ? '#7dff9a' : '#ff7a7a'); g.font = hudFont(9 * h); hudText(m.late ? m.won ? 'Time is up, and you had more left' : 'Time is up, and they had more left' : (m.won ? 'You had ' : 'They had ') + (n ? n + (n === 1 ? ' totem left' : ' totems left') : 'no totem left'), 0, 15 * h, '#fff'); g.restore(); return; }
  const t = m.phase === 'count' ? m.t : 190 + m.t; if (t > 235) return; const a = clamp(Math.min((t - 8) / 14, (235 - t) / 26), 0, 1); if (a <= 0) return; g.save(); g.globalAlpha = a; if (m.nx.re) { g.font = hudFont(9 * h); hudText('Once more, this one gave you trouble', cx, y - 26 * h, '#ffe27a'); } plFit(m.st.name, 25 * h); hudText(m.st.name, cx, y, '#fff'); plFit(m.st.say, 9.5 * h); hudText(m.st.say, cx, y + 16 * h, '#e9dff2'); const w = 15 * h, tx = rank.name; g.font = hudFont(9.5 * h); const tw = g.measureText(tx).width; spr(rank.pic, Math.round(cx - tw / 2 - w), y + 23 * h, w, w); hudText(tx, cx + w / 2, y + 34 * h, rank.col); g.restore();
}
// ---------- the pages ----------
// what the test found out, one line for every way of fighting
function plTable(r) { const w = kbE('div', 'pltab'), Y = r.by.map(q => q.y), hi = Math.max(...Y), lo = Math.min(...Y) - Math.max(90, (hi - Math.min(...Y)) * .6); r.by.slice().sort((a, b) => b.y - a.y).forEach((q, i) => { const s = plStyle(r.kit, q.id), e = kbE('div', 'plrow'), b = kbE('span', 'plbar'), f = kbE('i'), k = rkRank(q.y); f.style.setProperty('--w', clamp((q.y - lo) / (hi - lo) * 100, 6, 100) + '%'); f.style.setProperty('--rk', k.col); f.style.setProperty('--i', i); b.append(f); const res = kbE('em', '', [q.a, q.b].filter(Boolean).map(z => z.won ? 'won' : 'lost').join(', then ')); e.append(kbE('span', 'plname', s.name), b, kbE('b', '', String(q.y)), res); w.append(e); }); return w; }
const plLearn = n => n > 70 ? 'You found an answer: in the return matches you were clearly better than the first time.' : n > 15 ? 'In the return matches you did a little better than the first time.' : n > -40 ? 'In the return matches you did about as well as the first time.' : 'The return matches went worse than the first time. That can happen.';
// "Start right away": what the game knows about you, and what follows from it
function rkKnowPage(u) {
  const { add, say, end, title, col } = u, kit = RK.kit, K = skKnow(kit), q = rkRank(K.r); title(vsKit(kit).name); col.classList.add('rkend', 'skpage'); const c = kbE('div', 'rkres'), num = kbE('span', 'rknum', String(K.r)), name = kbE('b', 'rkname', 'You would start with'), line = kbE('div', 'rkline'); line.append(num); c.append(rkBadge(K.r, true), name, line, kbE('span', 'rksub', q.name + ', give or take ' + Math.round(K.sd / 5) * 5)); add(c);
  const L = K.L.filter(e => e.part > .012).slice(0, 5); if (L.length) { say(skSure(K.sd) + '. This is what it goes by, the longest bar counts most:', 'mid'); const w = kbE('div', 'pltab sk'), m = L[0].part; L.forEach((e, i) => { const r = kbE('div', 'plrow'), b = kbE('span', 'plbar'), f = kbE('i'), k = rkRank(e.y); f.style.setProperty('--w', clamp(e.part / m * 100, 5, 100) + '%'); f.style.setProperty('--rk', k.col); f.style.setProperty('--i', i); b.append(f); const n = kbE('span', 'plname', e.name); n.append(kbE('small', '', e.say)); const v = kbE('b', '', k.name); v.style.color = k.col; r.append(n, b, v); w.append(r); }); add(w); }
  else say('The game does not know you yet: play the Tower, the boss rush, duels or some practice first, or start like this. Your first games move you quickly.', 'mid');
  add(mcBtn('Start with ' + K.r, () => skStart(kit, K), { id: 'rkGo', cls: 'primary gap' })); const w2 = kbE('div', 'mcrow'); w2.append(mcBtn(plOf(kit) ? 'Go on with the test' : 'Take the test', () => plRun(kit), { id: 'rkTest' }), mcBtn('Back', () => vsView('rk'), { id: 'mpBack' })); end(w2);
}
function skStart(kit, K) { const q = rkOf(kit); q.r = K.r; q.top = Math.max(q.top, K.r); q.how = 'know'; q.u = Math.round(K.sd); q.test = null; rkSave().last = kit; persist(); RK.res = { kit, run: true, know: true, first: true, best: false, n: 0, from: 0, to: K.r, t: 0, sd: K.sd }; vsView('rkr'); }
