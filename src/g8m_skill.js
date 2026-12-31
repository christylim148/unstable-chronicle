// ===== HOW GOOD ARE YOU? What the game knows about your skill from everything you play =====
// It is one estimate that everything adds to: a general skill and six special ones (mace, spear, sword, webs, flying, pearls), each with how sure we are of it.
// Every source is turned into the same kind of statement, "plays like somebody rated y, give or take sd, and it is mostly about the mace", and all of them are weighed against each other the exact way (Bayes, with normal
// distributions: the order does not matter, unsure sources count little, sources that say the same only count once). A kit needs a mix of the special skills, so what you do with the mace tells more about Spear mace than about Sword only.
// Where the numbers come from: bots of known ratings have climbed the tower, run the boss rush and done the practice moves thousands of times (tools/testkit/skcal.js). SKCAL holds what somebody of a certain rating reaches.
const SKDIM = ['all', 'mace', 'spear', 'sword', 'web', 'fly', 'pearl'], SKMIX = { web: { sword: .6, web: .45, pearl: .2 }, spear: { mace: .55, spear: .45, pearl: .2 }, elytra: { mace: .6, fly: .6 }, sword: { sword: 1 }, axe: { sword: .85, pearl: .25 }, all: { mace: .4, spear: .25, sword: .2, web: .25, fly: .2, pearl: .25 }, skyfall: { mace: .45, spear: .3, sword: .15, web: .25, fly: .25, pearl: .3 } };
// Those numbers are on the scale of the first measurement (450: the weakest bot of then). skNow turns them into ratings of today. Real people do better against computers in the Tower than against somebody with the same things, so a little is taken off.
const SKOLD = [[-150, 300], [450, 780], [670, 880], [867, 980], [999, 1070], [1095, 1150], [1191, 1225], [1270, 1295], [1353, 1365], [1446, 1435], [1502, 1500], [1562, 1590], [2400, 1700]], skMove = y => skLine(SKOLD, y), skNow = y => skMove(y) - 70;
const SKPRIOR = { m: 760, sd: 230, part: 105, own: 55, miss: 95 };                                             // before anything is known; `own`: what is special about a kit and shows nowhere else; `miss`: how far off such guesses are beyond that (skval.js)
const SKCAL = {
  // floors a bot climbs in the middle of 14 climbs, for every skill and difficulty (twcal.js); above the roof it is a guess
  tower: { easy: [[0, 330], [5, 370], [9, 420], [12, 470], [14, 620], [16, 720], [18, 800], [19, 870], [20, 960], [25, 1080], [30, 1150]], normal: [[0, 350], [3, 420], [5, 470], [7, 550], [9, 720], [10, 810], [12, 900], [14, 1040], [17, 1180], [19, 1330], [20, 1400], [25, 1500], [30, 1560]], hard: [[0, 440], [1, 500], [2, 580], [4, 690], [6, 800], [8, 930], [10, 1120], [12, 1230], [15, 1350], [20, 1480], [25, 1560]] },
  // climbs from before the mace came late (they are kept as 0 to 2, the ones since then as 3 to 5): it was a lot easier
  towerOld: { easy: [[0, 330], [4, 400], [7, 450], [12, 540], [14, 590], [18, 670], [20, 780], [25, 910], [30, 1000]], normal: [[0, 380], [3, 450], [5, 570], [9, 640], [13, 700], [16, 860], [17, 930], [18, 1040], [19, 1130], [20, 1220], [25, 1400], [30, 1500]], hard: [[0, 480], [1, 600], [2, 730], [4, 900], [8, 980], [12, 1080], [13, 1180], [16, 1290], [20, 1400], [25, 1500]] },
  // seconds for all ten (brsim.js); faster than the best bots: a guess
  rush: [[180, 1480], [220, 1370], [270, 1230], [330, 1060], [400, 930], [500, 720], [900, 600], [2000, 550], [3600, 430]],
  practice: { smash: [[0, 330], [8, 420], [14, 480], [18, 640], [22, 800], [26, 980], [29, 1180], [32, 1420]], catch: [[0, 350], [3, 480], [5, 780], [8, 1000], [12, 1200], [16, 1380], [21, 1500]], lunge: [[0, 330], [12, 430], [20, 520], [24, 760], [27, 1050], [30, 1350], [32, 1480]], dive: [[0, 330], [5, 480], [9, 700], [12, 950], [15, 1250], [17, 1400]],
    dodge: [[0, 330], [6, 480], [11, 680], [15, 950], [18, 1250], [20, 1400]], combo: [[0, 330], [25, 430], [40, 560], [47, 760], [51, 950], [55, 1250], [60, 1480]], crit: [[0, 330], [12, 430], [22, 560], [30, 780], [38, 950], [45, 1180], [52, 1420]], web: [[0, 330], [7, 460], [12, 640], [16, 860], [19, 1100], [21, 1350]], pearl: [[0, 350], [2, 480], [4, 700], [6, 950], [9, 1250], [12, 1450]], axe: [[0, 330], [12, 430], [22, 560], [30, 800], [35, 1000], [39, 1250], [43, 1450]] }, power: 414, tier: [450, 520, 700, 780, 850, 930, 1120, 1190, 1240, 1500] };
const skLine = (T, v) => { if (v <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (v <= T[i][0]) { const [a, y] = T[i - 1], [b, z] = T[i]; return y + (z - y) * (v - a) / (b - a); } return T[T.length - 1][1]; };
function normSkill(d) {
  d = d && typeof d === 'object' ? d : {}; const n = (v, a, b) => Number.isFinite(+v) ? clamp(+v, a, b) : 0, c = d.ch || {}, i = (v, b) => Math.round(n(v, 0, b)), o = { ch: { p: i(c.p, 1e5), f: i(c.f, 1e5), d: i(c.d, 1e5), h: n(c.h, -1e5, 1e5), n: i(c.n, 1e5) }, du: [], tw: [], ru: [], pr: {} };
  for (const q of Array.isArray(d.du) ? d.du.slice(-60) : []) if (Array.isArray(q) && q.length === 3 && q[0] > 0 && Number.isFinite(+q[1])) o.du.push([Math.round(n(q[0], 100, 2600)), Math.round(n(q[1], 0, 1) * 100) / 100, SKDIM.includes(q[2]) ? q[2] : 'all']);
  const L = (a, len, max) => (Array.isArray(a) ? a : []).filter(q => Array.isArray(q) && q.length === len && q.every(v => Number.isFinite(+v))).slice(-max).map(q => q.map(v => Math.round(clamp(+v, 0, 1e6)))); o.tw = L(d.tw, 2, 10).filter(q => q[0] < 6); o.ru = L(d.ru, 2, 8).filter(q => q[0] > 0); for (const m of PRMOVES) { const q = L(d.pr && d.pr[m.id], 2, 8); if (q.length) o.pr[m.id] = q; } return o;
}
const skSave = () => G.save.skill;

// ---------- what is written down while you play ----------
// a part of a chapter is done: at the first try, or after how many falls. h: harder or easier than normal
const SKRUN = { k: '', d: 0 };
function skPart(done) { const k = PROGRESS.ch + '.' + PROGRESS.part + '.' + G.save.ep, S = skSave().ch; if (SKRUN.k !== k) { SKRUN.k = k; SKRUN.d = 0; } if (!done) { SKRUN.d++; S.d++; return; } if (!G.hero || !(G.hero.stats.dealt > 3)) return; S.p++; if (!SKRUN.d) S.f++; S.h += G.settings.diff === 'hard' ? 1 : G.settings.diff === 'easy' ? -1 : 0; SKRUN.k = ''; }
// how much stronger or weaker somebody is through what they carry, in rating points: lasting twice as long is worth as much as hitting twice as hard
const skLast = (hp, tot, gaps, box) => hp / 10 * (1 + tot) * (1 + Math.min(box, 4) * .5) + Math.min(gaps, 16) * .3, skPower = (a, b) => SKCAL.power * Math.log(Math.max(.05, a) / Math.max(.05, b));
function skDuel(m, won) {
  const h = G.hero, L = m.list || []; if (!h || !L.length || m.cfg.test) return; const M = m.cfg.me, F = m.cfg.foe; let p = 0, r = 0; for (const D of L) { const Z = duelKit(F, D), t = TIERS.findIndex(q => q.id === (F.skill === 'own' ? D.tier : F.skill)); p += skLast(10, Z.totems, Z.gaps, Z.boxes) * (F.dmg || 1) * (F.speed ? 1.1 : 1); r += SKCAL.tier[Math.max(0, t)]; }
  const mine = skLast(10, M.totems, M.gaps, M.boxes) * (M.speed ? 1.1 : 1), k = L.length, opp = r / k + skPower(p, mine) + (k > 1 ? 90 * Math.log2(k) : 0), hit = Math.max(h.stats.maceHits, 0) * 2 > h.stats.jabs + (h.sw ? h.sw.hits : 0) ? 'mace' : h.stats.jabs > (h.sw ? h.sw.hits : 0) ? 'spear' : 'sword', all = Math.max(1, m.score[0] + m.score[1]); skNote(opp, won ? .5 + .5 * m.score[0] / all : .5 * m.score[0] / all, hit);
}
// one more result of a kind, the oldest ones go
function skKeep(L, v, max) { L.push(v); if (L.length > max) L.splice(0, L.length - max); persist(); }
const SKDIFF = ['easy', 'normal', 'hard'];
function skNote(opp, res, dim) { const S = skSave(); S.du.push([Math.round(clamp(opp, 100, 2600)), Math.round(res * 100) / 100, dim]); if (S.du.length > 60) S.du.shift(); persist(); }

// ---------- the evidence. y: plays like somebody rated y, sd: give or take, on: which special skills it is about, n: how many times ----------
const skWin = d => 1 / (1 + Math.pow(10, -d / 400));
// the rating at which these results against these opponents would be expected, and how sure that is
function skPerform(L) { let a = 100, b = 2400; const W = i => Math.pow(.94, L.length - 1 - i), want = L.reduce((s, q, i) => s + W(i) * q[1], 0) + .5, f = r => L.reduce((s, q, i) => s + W(i) * skWin(r - q[0]), 0) + skWin(r - 620); for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (f(m) < want) a = m; else b = m; } const r = (a + b) / 2, I = L.reduce((s, q, i) => { const e = skWin(r - q[0]); return s + W(i) * e * (1 - e); }, 0); return [r, 173.7 / Math.sqrt(I + .12)]; }
// several results of the same kind, oldest first, already turned into ratings: the last ones count most (each older one three quarters as much), and the wider they are spread the less sure it is.
// So one lucky run changes little, and whoever gets better is soon seen as better. rise: points per result, up or down
function skRecent(Y, sd) {
  let w = 1, W = 0, m = 0, W2 = 0; for (let i = Y.length - 1; i >= 0; i--, w *= .75) { m += w * Y[i]; W += w; W2 += w * w; } m /= W; let v = 0; w = 1; for (let i = Y.length - 1; i >= 0; i--, w *= .75) v += w * (Y[i] - m) ** 2; const n = W * W / W2, spread = Y.length > 1 ? Math.sqrt(v / W * n / Math.max(1, n - .9)) : 0, k = Y.length, x = (k - 1) / 2, rise = k > 2 ? Y.reduce((s, y, i) => s + (i - x) * y, 0) / Y.reduce((s, _, i) => s + (i - x) ** 2, 0) : 0;
  return { y: m, sd: Math.hypot(sd, Math.max(sd * .9, spread) / Math.sqrt(n)), rise: clamp(rise, -80, 80), n: k };
}
function skCheated() { return G.save.duelAll && EPISODES.every(e => e.list.every(c => G.save.done[c.id])); }
function skEvidence(kit) {
  const E = [], add = (id, name, say, y, sd, on, cap, rise) => E.push({ id, name, say, y: clamp(/^(rk|bot|story)/.test(id) ? y : skNow(y), 200, 1700), sd, on: on || {}, cap, rise: rise || 0 }), S = skSave(), t = G.save.tower, one = Object.assign({}, SKMIX.all);
  // ranked results with other kits (and with this one, if it is only looked at)
  for (const k of RKKITS) { const q = rkSave().kits[k]; if (k !== kit && q.r != null) add('rk_' + k, vsKit(k).name + ', ranked', 'Rated ' + q.r, q.r, Math.hypot(SKPRIOR.own, q.w + q.l || q.how === 'test' ? 260 / Math.sqrt(2 + q.w + q.l + (q.how === 'test' ? 8 : 0)) : 260), SKMIX[k], 45); }
  for (const k of RKKITS) { const q = rkSave().kits[k]; if (q.run > 1) add('bot_' + k, vsKit(k).name + ', bots', 'Reached round ' + q.run, rkBotR(k, q.run) - 40, 130, SKMIX[k], 85); }
  if (S.tw.length) { const q = skRecent(S.tw.map(r => skLine((r[0] > 2 ? SKCAL.tower : SKCAL.towerOld)[SKDIFF[r[0] % 3]], r[1])), 90), l = S.tw[S.tw.length - 1]; add('tower', 'The Tower', S.tw.length > 1 ? 'Your last ' + S.tw.length + ' climbs' : 'Floor ' + l[1] + ' as ' + DIFF9[SKDIFF[l[0] % 3]].name, q.y, q.sd, one, 0, q.rise); }
  else { let b = null; for (const d of SKDIFF) if (t.by[d]) { const y = Math.min(skLine(SKCAL.tower[d], t.by[d]), skLine(SKCAL.towerOld[d], t.by[d])); if (!b || y > b.y) b = { y, d, f: t.by[d] }; } const n = Math.max(1, t.runs); if (b) add('tower', 'The Tower', 'Floor ' + b.f + ' as ' + DIFF9[b.d].name, b.y - Math.min(130, 38 * Math.log2(Math.max(1, n / 2))), 140, one); else if (t.runs > 2) add('tower', 'The Tower', 'No floor cleared yet', 260, 190, one); }
  if (S.ru.length) { const q = skRecent(S.ru.map(r => skLine(SKCAL.rush, r[0]) - Math.min(60, r[1] * 3)), 95); add('rush', 'Boss rush', S.ru.length > 1 ? 'Your last ' + S.ru.length + ' runs' : 'All ten in ' + brTime(S.ru[0][0] * 60), q.y, q.sd, one, 0, q.rise); }
  else { const R9 = G.save.rush; if (R9.best) add('rush', 'Boss rush', 'All ten in ' + brTime(R9.best), skLine(SKCAL.rush, R9.best / 60), 140, one); }
  // practice: how many, and how many tries went wrong on the way
  { const P = prSave().best, L = []; for (const m of PRMOVES) { const T = SKCAL.practice[m.id], r = S.pr[m.id]; if (!T) continue; if (r) { const q = skRecent(r.map(z => skLine(T, z[0]) - 90 * Math.max(0, z[1] / Math.max(1, z[0] + z[1]) - .25)), 120); L.push([m, q.y, q.sd, q.rise, r.length > 1 ? 'Practice, the last ' + r.length + ' times' : 'Practice: ' + r[0][0]]); } else if (P[m.id]) L.push([m, skLine(T, P[m.id]) - 30, 165, 0, 'Practice: ' + P[m.id]]); } const n = L.length; for (const [m, y, sd, up, say] of L) add('pr_' + m.id, m.name, say, y, sd * Math.sqrt(Math.max(1, n / 2.2)), SKPR[m.id], 95, up); }
  { const c = S.ch; if (c.p >= 4) { const f = c.f / c.p, h = c.h / c.p; add('story', 'The story', c.p + ' parts, ' + Math.round(f * 100) + '% at the first try', 640 + 300 * f + 80 * h - 40 * (1 - Math.min(1, c.p / 20)), 150 + 130 / Math.sqrt(c.p / 4), one); } else if (!skCheated()) { const n = Object.keys(G.save.done).length; if (n > 2) add('story', 'The story', n + ' chapters finished', 680 + 130 * (1 - Math.exp(-n / 120)), 230, one); } }
  { const N = S.du; if (N.length) for (const d of [...new Set(N.map(q => q[2]))]) { const L = N.filter(q => q[2] === d), [y, sd] = skPerform(L), w = L.filter(q => q[1] > .5).length; add('du_' + d, 'Duels' + (d === 'all' ? '' : ' with the ' + d), w + ' won, ' + (L.length - w) + ' lost', y, Math.hypot(sd, 75), d === 'all' ? one : { [d]: 1 }, 70); }
    // records from before the game wrote down how strong the others were
    const D = G.save.duels; let w = 0, l = 0, L = []; for (const q of DUELS) { const r = D[q.key]; if (!r) continue; const o = SKCAL.tier[Math.max(0, TIERS.findIndex(t => t.id === q.tier))] - 90, n = Math.min(6, r.w + r.l); if (!n) continue; w += r.w; l += r.l; for (let i = 0; i < n; i++) L.push([o, (r.w + .001) / (r.w + r.l + .001)]); } if (L.length > N.length + 2) { const [y, sd] = skPerform(L); add('duold', 'Duels', w + ' won, ' + l + ' lost', y, Math.hypot(sd, 150), one); } }
  // the same thing said ten times is not ten times as sure: every kind of source has a limit (cap) to how much it can know
  const K = {}; for (const e of E) { const g = e.id.split('_')[0]; if (e.cap && e.id.includes('_')) (K[g] = K[g] || []).push(e); } for (const g in K) { const I = K[g].reduce((s, e) => s + 1 / e.sd ** 2, 0), c = 1 / K[g][0].cap ** 2; if (I > c) for (const e of K[g]) e.sd *= Math.sqrt(I / c); } return E;
}
const SKPR = { smash: { mace: 1 }, catch: { pearl: 1 }, lunge: { spear: 1 }, dive: { fly: .9, mace: .4 }, dodge: { mace: .4 }, combo: { sword: 1 }, crit: { sword: .9 }, web: { web: 1, sword: .3 }, pearl: { pearl: .9 }, axe: { sword: .7 } };

// ---------- the sum of it all ----------
const skVec = on => SKDIM.map(d => d === 'all' ? 1 : on[d] || 0);
function skLearn(E) {
  const n = SKDIM.length, x = [SKPRIOR.m, ...Array(n - 1).fill(0)], P = SKDIM.map((_, i) => SKDIM.map((_, j) => i !== j ? 0 : (i ? SKPRIOR.part : SKPRIOR.sd) ** 2));
  for (const e of E) { const h = skVec(e.on), Ph = P.map(r => r.reduce((s, v, j) => s + v * h[j], 0)), S = h.reduce((s, v, i) => s + v * Ph[i], 0) + e.sd ** 2, d = e.y - h.reduce((s, v, i) => s + v * x[i], 0); for (let i = 0; i < n; i++) x[i] += Ph[i] / S * d; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) P[i][j] -= Ph[i] * Ph[j] / S; } return { x, P };
}
const skRead = (Q, kit) => { const h = skVec(SKMIX[kit]), m = h.reduce((s, v, i) => s + v * Q.x[i], 0), v = h.reduce((s, a, i) => s + a * h.reduce((t, b, j) => t + b * Q.P[i][j], 0), 0); return { m, sd: Math.hypot(Math.sqrt(Math.max(0, v)), SKPRIOR.own, SKPRIOR.miss) }; };
// the rating for a kit: { m, sd, r: where you would start, L: what it is made of, each with its share }
function skKnow(kit) {
  const E = skEvidence(kit), all = skRead(skLearn(E), kit), L = E.map(e => { const o = skRead(skLearn(E.filter(q => q !== e)), kit); return Object.assign({ gain: Math.max(0, 1 / all.sd ** 2 - 1 / o.sd ** 2), push: all.m - o.m }, e); }), T = L.reduce((s, e) => s + e.gain, 0) || 1; for (const e of L) e.part = e.gain / T; L.sort((a, b) => b.part - a.part); const rise = clamp(L.reduce((s, e) => s + e.part * e.rise, 0) * 1.2, -25, 60);   // whoever gets better from one time to the next will have gone on by the time it counts
  return { m: all.m + rise, sd: all.sd, rise, r: rkClamp(clamp(all.m + rise - .2 * all.sd, 300, 1480)), L };
}
const skSure = sd => sd < 135 ? 'The game knows you well' : sd < 158 ? 'The game knows you quite well' : sd < 215 ? 'A fair guess' : 'Only a first guess';
