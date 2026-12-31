// ===== SOMEBODY IS UP THERE WITH A MACE: what the enemies do about it (everywhere but the story) =====
// They used to run to the spot under you, because that is where you were. Now they look up, sooner or later, depending on how good they are, and choose one of these for every jump of yours:
// step (get out from under you), juke (one way, and at the last moment the other), lunge (the spear takes them away), web (a cobweb where you come down), swat (wait and hit first: only good against a slow fall),
// up (jump up themselves and meet you). Beginners often see nothing at all and walk right under you, and even good ones miss it now and then: a smash has to be possible.
const AIRUP = 44;   // so high above somebody is "up there"
// how many blocks are free beside him, up to six
function airRoom(b, s) { const r = cellR(b.y); for (let i = 1; i < 7; i++) { const c = cellC(b.x + s * i * T32); if (solidAt(c, r) && solidAt(c, r + 1)) return i - 1; } return 6; }
function airPlan(b, e, k) {
  if (rnd() > clamp(.1 + 1.02 * k, 0, .94)) return ''; const no = b.no || [], sword = b.kit === 'sword' || !b.noMace, high = Math.sqrt(Math.max(0, e.vy) ** 2 + 2 * CFG.gravity * Math.max(0, e.y - b.y - 147)) > 9, L = [['step', 1.1]];
  if (k > .34) L.push(['juke', 1.5 * k]); if (k > .45 && !no.includes('lunge') && b.kit === 'mace') L.push(['lunge', 1.1 * k]); if (k > .15 && b.webber > 0) L.push(['web', 1.3]); if (k > .3 && sword) L.push(['swat', high ? .5 * (1 - Math.min(1, k)) : .8 * k]); if (k > .55 && b.kit === 'mace' && !b.noMace && !no.includes('wind') && b.windN !== 0) L.push(['up', .7 * k]);
  let u = rnd() * L.reduce((s, q) => s + q[1], 0); for (const [n, w] of L) if ((u -= w) <= 0) return n; return 'step';
}
// true: he is busy with it, nothing else is thought about in this step
function airEvade(b, e) {
  const br = b.bot, up = e.y - b.y, dx = e.x - b.x, ad = Math.abs(dx), k = br.D.skill; if (e.grounded || e.slot !== 0 || e.noMace || e.axe || up < AIRUP || ad > 7.5 * T32) { br.air = null; return false; }
  if (b.eat >= 0 || b.webT > 0 || b.glide || b.restock || br.dive && !b.grounded || br.catchT > 0 || !b.grounded && b.vy > 5 || b.ct && b.ct.own) return false;
  let f = br.air; if (!f || e.vy > f.vy + 6) f = br.air = { how: airPlan(b, e, k), t0: G.tick + Math.round(23 - 16 * Math.min(1, k) + rnd() * 8), err: (rnd() + rnd() - 1) * (9 - 6 * Math.min(1, k)), side: 0, see: 0, n: 0 }; f.vy = e.vy; if (!f.how || G.tick < f.t0) return false; br.dive = false;   // an attack that is not finished would lead him right under you
  const K = {}, face = Math.sign(dx) || 1, T = (up - 60) / Math.max(4, -e.vy); b.key = K; b.faceTo = face; if (br.appleCd > 0) br.appleCd--;
  // away from him, and when he has flown over: the other way. How soon that is noticed is a matter of skill
  const away = () => { if (!f.side) f.side = ad < 14 ? (airRoom(b, 1) >= airRoom(b, -1) ? 1 : -1) : -face; else if (ad > 18 && f.side === face) { if (++f.see > 16 - 12 * Math.min(1, k)) { f.side = -face; f.see = 0; } } else f.see = 0; if (airRoom(b, f.side) < 1) f.side = -f.side; return f.side; }, run = s => { moveDir(s, K); b.faceTo = s; navigate(b, K); };
  // still on the way up, or hanging there: keep out from under him, and use the time
  if (e.vy > -3) {
    if (f.how === 'up' && !b.cd.wind && b.grounded && ad < 5 * T32) { if (b.slot !== 0) K.s1 = true; K.wind = true; br.dive = true; br.diveT = 0; br.air = null; return true; }
    if (b.health < b.maxH * .55 && b.gaps > 0 && k > .4 && ad > 3.2 * T32 && !b.prev.eat && br.appleCd <= 0) { K.eat = true; br.appleCd = br.D.appleCd; return true; }
    if (ad < (3.2 + 1.6 * Math.min(1, k)) * T32) { run(away()); return true; } if (f.how === 'swat' && b.slot !== 1) K.s2 = true; return true;
  }
  if (f.how === 'web') { if (T < 17 + f.err && ad < 3 * T32 && !f.n && !b.cd.web) { f.n = 1; f.how = 'step'; placeWeb(b); b.cd.web = 150 + randInt(0, 90); return true; } if (ad < 40) run(away()); return true; }
  if (f.how === 'swat') { if (b.slot !== 1) { K.s2 = true; return true; } if (f.n < 2 && T <= Math.min(5.2, (94 - fmSword(e)) / Math.max(4, -e.vy)) + f.err * .5 - f.n * 3 && !b.prev.use) { K.use = true; f.n++; } return true; }
  if (f.how === 'juke') { if (!f.turn) away(); if (!f.turn && T < 13 + f.err) { f.turn = 1; if (airRoom(b, -f.side) > 1) f.side = -f.side; } run(f.side); return true; }
  if (f.how === 'lunge' && T < 13 + f.err && !b.cd.lunge && !f.n) { f.n = 1; b.faceTo = away(); K.lunge = true; navigate(b, K); return true; }
  run(away()); if (k > .6 && b.grounded && chance(.03)) K.jump = true; return true;
}
