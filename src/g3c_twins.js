// ===== TWINS: bots for the placement test. They carry exactly what you carry; the only difference is skill =====
// A twin presses the same keys as you, and the game treats them alike: same armor, hearts, supplies, reach, speed. No walking backwards with the face to
// the enemy either: who goes back turns around, as you do. What makes one better than another is one number, s: 0 = the lowest tier (LT5), 9 = the highest (HT1),
// up to 11 for somebody without lapses. Below 0, down to -5, are those who are new: they see everything late, swing seldom, and again and again they stop for a breath and leave an opening. It decides how late they see what you do, how well they time it, and how often they think of the right thing at all.
// What a twin likes to do is their style (TWINSTYLES). What s and style are worth in rating points has been measured, see TWINELO at the end.

// ---------- skill ----------
const TWS = 11, TWLO = -5, twLerp = (a, b, q) => a + (b - a) * q;
// a column of values for s = 0, 1, 2 ... : straight lines in between
const twAt = (A, s) => { s = clamp(s, 0, A.length - 1); const i = Math.min(A.length - 2, Math.floor(s)); return A[i] + (A[i + 1] - A[i]) * (s - i); };
// a whole number near a fraction: 2.3 is 2, and in three of ten cases 3. That is how steps of the old tiers become a slope
const twDie = v => Math.floor(v) + (rnd() < v - Math.floor(v) ? 1 : 0);
const twGauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.73;                       // roughly a normal distribution
const TWT = {
  k:     [.12, .2, .3, .4, .5, .61, .74, .88, 1.1, 1.5, 1.7, 1.9],                      // the skill of the mace brain (skillParams)
  focus: [.12, .2, .31, .42, .53, .62, .69, .75, .84, .95, .98, 1],
  see:   [24, 21, 18.5, 16, 14, 12, 10, 8, 6.5, 5, 4, 3],                               // so many steps later they see what you do
  // sword, in ticks of 1/20 s (the levels of SD_LEVELS with straight lines between them, and two more on top)
  reaction:   [7, 6.4, 5.8, 5.2, 4.6, 4, 3.4, 2.7, 1.9, 1, .6, .2],
  cps:        [2.5, 3, 4, 5, 6, 7, 8.5, 10, 11, 12, 13, 14],
  reachJudge: [2.05, 2.2, 2.3, 2.4, 2.47, 2.55, 2.61, 2.66, 2.7, 2.74, 2.75, 2.76],
  early:      [.1, .2, .3, .4, .5, .6, .7, .8, .85, .9, .95, 1],
  wtap:       [0, .05, .15, .3, .45, .6, .72, .82, .9, .96, .98, 1],
  jr:         [0, .02, .05, .1, .16, .25, .35, .48, .62, .8, .88, .95],
  lapse:      [.3, .2, .13, .08, .05, .03, .02, .01, .005, 0, 0, 0],
};
// how much a value changes for every step below 0
const TWZT = { k: -.016, focus: -.014, see: 3.4, reaction: .6, cps: -.2, reachJudge: -.02, early: -.02, wtap: 0, jr: 0, lapse: .045 }, twVal = (k, s) => s >= 0 ? twAt(TWT[k], s) : Math.max(0, TWT[k][0] - TWZT[k] * s);
const TWX = {};   // for tests: values here win over the ones a style has, or make a new one ({from: style, ...})

// ---------- styles: what somebody likes to do. The first three fields are for the screen ----------
// tip: how to beat it. hi: what they call out when it starts
// base: habits of the mace brain (STYLES). fly: how much they like the wings, high: how many blocks up, swat: hit divers out of the air with the sword, orb: orbital strikes, web: cobwebs,
// eat: eats earlier (+) or later (-), box: likes to restock. For the sword: go: 'rush' | 'edge' | 'wait' | 'dance', jump: crits, pearl: pearls, axe: the axe
const TWSTY = {
  // sword fighters
  rusher: { name: 'The bulldozer', say: 'Runs at you and never lets go.', tip: 'Step back and hit first when they run in.', hi: 'Nowhere to run!', go: 'rush', eat: -.12, web: .4, pearl: .8, axe: 1.6 },
  spacer: { name: 'The careful one', say: 'Stays just out of reach and hits first.', tip: 'Do not chase them. Step in right after they swing.', hi: 'Come and get me.', go: 'edge', web: .4, pearl: .3, axe: 1.6 },
  jumper: { name: 'The jumper', say: 'Jumps all the time, because hits on the way down hurt more.', tip: 'Hit them on their way up, before they come down.', hi: 'Up we go!', go: 'rush', jump: .6, web: .3, pearl: .5, axe: 1.6 },
  counter: { name: 'The patient one', say: 'Waits until you swing, then hits back.', tip: 'Do not swing first. Step in, step out, hit when they miss.', hi: 'After you.', go: 'wait', web: .3, pearl: .2, axe: 1.6 },
  dancer: { name: 'The dancer', say: 'Steps in and out, so that you hit thin air.', tip: 'Swing when they step in, not when they step out.', hi: 'Try to catch me!', go: 'dance', web: .4, pearl: .4, axe: 1.6 },
  eater: { name: 'The marathon runner', say: 'Eats early, stays healthy and wears you down.', tip: 'Stay close to them. Nobody can eat while being hit.', hi: 'I have all day.', go: 'rush', eat: .1, away: 1, web: .5, pearl: .3, axe: 1.6 },
  spider: { name: 'The spider', say: 'Puts cobwebs under your feet and hits you while you are stuck.', tip: 'Keep moving. Stuck? One swing cuts the web.', hi: 'Mind the webs.', go: 'rush', web: 2, pearl: .3, axe: 1.6 },
  flanker: { name: 'The pearl thrower', say: 'Is suddenly next to you, with an ender pearl.', tip: 'When a pearl flies past you, turn around.', hi: 'Look behind you!', go: 'rush', web: .3, pearl: 3, axe: 1.6 },
  chopper: { name: 'The lumberjack', say: 'Opens every exchange with the axe, then uses the sword.', tip: 'The axe is slow. Hit right after it comes down.', hi: 'Timber!', go: 'rush', jump: .5, pearl: .5, axe: 4 },
  // mace fighters
  allround: { name: 'The all-rounder', say: 'Can do a bit of everything.', tip: 'Stay calm and take every opening they give you.', hi: 'Good luck!', base: 'allround', fly: .6, high: 14, swat: 1, orb: 1, web: .6 },
  diver: { name: 'The jumper', say: 'Jumps up with wind charges and smashes down on you.', tip: 'Look up, step aside at the last moment, then hit.', hi: 'Watch the sky!', base: 'diver', fly: .3, high: 11, swat: 0.8, orb: .7, web: .4 },
  catcher: { name: 'The pearl catcher', say: 'Throws a pearl up, appears in the sky and falls on you.', tip: 'When a pearl goes up, walk away from under it.', hi: 'See you up there.', base: 'sky', fly: .3, high: 12, swat: 0.9, orb: .7, web: .4 },
  lancer: { name: 'The lancer', say: 'Charges at you with the spear, again and again.', tip: 'Jump when they charge. Right after it they are open.', hi: 'Charge!', base: 'lancer', foc: .3, fly: .2, high: 11, swat: 1, orb: .8, web: .5 },
  swapper: { name: 'The switcher', say: 'Hits with the sword and switches to the mace in the same moment.', tip: 'After the first hit, get away. The second one is the mace.', hi: 'One, two!', base: 'swapper', foc: .7, fly: .3, high: 11, swat: 1, orb: .7, web: .5 },
  phantom: { name: 'The ghost', say: 'Hits you, is gone with a pearl, and comes back.', tip: 'When they vanish, do not run after them. Eat and wait.', hi: 'Now you see me...', base: 'phantom', fly: .3, high: 12, swat: 0.8, orb: .7, web: .4 },
  turtle: { name: 'The wall', say: 'Lets you come, dodges and strikes back.', tip: 'They wait for your mistake. Come from above, not from the front.', hi: 'I can wait.', base: 'turtle', fly: .2, high: 11, swat: 1.15, orb: .8, web: .7 },
  falcon: { name: 'The falcon', say: 'Flies high above you and drops like a stone.', tip: 'When they fold their wings, run to the side.', hi: 'Higher!', base: 'diver', fly: 2, high: 22, swat: 0.8, orb: .7, web: .4 },
  swatter: { name: 'The goalkeeper', say: 'Waits below and hits you out of the air.', tip: 'Come from high up. The faster you fall, the later they can hit.', hi: 'Jump, I dare you.', base: 'turtle', fly: .4, high: 12, swat: 1.35, orb: .7, web: .6 },
  bomber: { name: 'The bomber', say: 'Calls down orbital strikes whenever you stand still or stay far away.', tip: 'Keep moving. A red column on the ground means: get away.', hi: 'Incoming!', base: 'allround', fly: .5, high: 14, swat: 1, orb: 3, web: 1 },
  trapper: { name: 'The spider', say: 'Puts cobwebs under your feet and falls on you while you are stuck.', tip: 'Cut the web with one swing, then look up.', hi: 'Stay a while.', base: 'diver', fly: .5, high: 13, swat: 1, orb: 1, web: 2.4 },
};
const TWKIT = { web: ['rusher', 'spider', 'spacer', 'counter', 'flanker', 'eater'], sword: ['rusher', 'spacer', 'jumper', 'counter', 'dancer', 'eater'], axe: ['chopper', 'rusher', 'spacer', 'counter', 'flanker', 'eater'],
  spear: ['lancer', 'diver', 'catcher', 'swapper', 'phantom', 'turtle'], elytra: ['falcon', 'diver', 'swatter', 'allround', 'turtle'], all: ['allround', 'lancer', 'diver', 'falcon', 'trapper', 'phantom', 'bomber'], skyfall: ['allround', 'lancer', 'diver', 'falcon', 'trapper', 'phantom', 'bomber'] };
const TWINSTYLES = Object.fromEntries(Object.entries(TWKIT).map(([k, L]) => [k, L.map(id => ({ id, name: TWSTY[id].name, say: TWSTY[id].say, tip: TWSTY[id].tip, hi: TWSTY[id].hi }))]));

// ---------- the brain ----------
// a brain as the other bots have it (so everything that looks at bot.D goes on working), with values between the tiers. The steps in it are drawn again and again, see twMood
function twinBrain(style, s) {
  s = clamp(+s || 0, TWLO, TWS); const X = TWX[style] || {}, S = Object.assign({}, TWSTY[style] || TWSTY[X.from] || TWSTY.allround, X, TWX.all), k = twVal('k', s), St = STYLES.find(q => q.id === S.base) || STYLES[0];
  const near = DIFFS[clamp(Math.round(s), 0, 9)], base = Object.assign({ id: near.id, name: near.name, focus: twVal('focus', s) * twLerp(S.foc || 1, 1, clamp(s / 9, 0, 1)) }, skillParams(k)), D = Object.assign({}, base, { style: St.id, styleName: S.name });
  for (const q in St.mul || {}) D[q] = (D[q] || 0) * St.mul[q]; for (const q in St.min || {}) D[q] = Math.max(D[q] || 0, St.min[q] * k); for (const q in St.add || {}) D[q] = (D[q] || 0) + St.add[q];
  D.apple = clamp(D.apple + (S.eat || 0), .2, .85) * (1 + Math.min(0, s) * .07); D.airLunge = (St.airLunge || 0) * k; D.hitRun = (St.hitRun || 0) * k; for (const q of HABITS) D[q] = (D[q] || 0) * (STYLE_AGGR[St.id] || 1); for (const q of SKILL_KEYS) D[q] = base[q];
  D.swap = !!St.swap; D.spearOnly = !!St.spearOnly; D.kite = St.kite || 0;
  D.catchDive = Math.max(St.min && St.min.catchDive ? St.min.catchDive * k : 0, .035 * Math.pow(Math.min(k, 1.2), 3) * clamp((s - 1) / 2, 0, 1)) * (STYLE_AGGR[St.id] || 1);
  const P = {}; for (const q of ['reaction', 'cps', 'reachJudge', 'early', 'wtap', 'jr', 'lapse']) P[q] = twVal(q, s);
  const b = mkBrain(D, { tw: { s, z: Math.max(0, -s), rest: 0, work: 40 + randInt(0, 60), q: Math.max(0, s) / 9, S, P, st: St, see: twVal('see', s), hist: [], fw: 0, jump: false, click: false, next: 0, tap: null, lapseT: 0, hits: 0, hp: 0, back: 0, dance: 0, still: 0, fall: null, eatCd: 0, smash: 0, hold: 0, seen: null, strikes: new Map() } }); twMood(b); return b;
}
// what the old tiers have in steps: between two of them it is now this one, now that one
function twMood(br) {
  const t = br.tw, s = Math.max(0, t.s), D = br.D, i = clamp(s / 2, 0, 3); br.moodT = 40; D.stars = [1, 2, 4, 6][Math.min(3, twDie(i))]; D.react = twDie(Math.max(0, 12 * (1 - twAt(TWT.k, s)) + 2 * t.z));
  D.mobility = rnd() < clamp((s - 4) / 3.5, 0, 1) ? 1 + clamp((s - 7) * .25, 0, .75) : 0; D.punish = !!t.st.punish || rnd() < clamp((s - 4) / 3.5, 0, 1);
}
// a fighter with exactly what vsPlayer gives you for this kit, no more and no less
function rkTwin(kit, s, style, col, team, seed) {
  const K = normKit(vsKit(kit).k), L0 = TWKIT[kit] || TWKIT.web, u = k => mix32(seed || 1, 977 + k); if (!TWSTY[style] && !TWX[style]) style = L0[u(2) % L0.length];
  const lv = clamp(1 + Math.round(s / 2.25), 1, 5), own = DUELS.filter(D => D.lv === lv && (K.mace ? /mace|spear/.test(D.ag) : D.ag === 'sword')), L = own.length > 3 ? own : DUELS.filter(D => D.lv === lv), D = L[u(1) % L.length] || DUELS[0], base = CAST[D.key].skin;
  const p = spawn(D.key, col, { team, kit: 'mace', elytra: !!K.elytra, noMace: !K.mace, webs: K.webs || 0, boxes: K.boxes || 0, rockets: K.rockets || 0, dir: col > DUELMID ? -1 : 1, skin: dress(base, K.mat, 14), name: fighterName(D), always: true });
  p.bot = twinBrain(style, s); p.twin = { kit, s: p.bot.tw.s, style }; p.totems = K.totems; p.gaps = K.gaps; p.orbitals = K.orbitals; p.canWeb = p.webs > 0; p.axe = K.axe; p.no = kitNo(K); p.slot = K.mace || K.axe ? 0 : 1; p.boxT = BOX.t;
  p.kitMax = { totems: p.totems, gaps: p.gaps, webs: p.webs, rockets: p.rockets }; p.dmgDealt = 1; if (K.speed) { p.spd = 1.18; p.speedT = 1e6; } p.noHelm = true; p.dressKey = base; setGear(p, K.mat); p.wearRate = DUEL_WEAR; p.dropApples = false; if (!K.pearl) p.noPearls = p.noPearl = true; return p;
}

// ---------- what they see ----------
// the enemy as he was a moment ago. Nobody knows more than what is on the screen, and that late
function twSee(b, e) {
  const t = b.bot.tw, H = t.hist; if (t.tgt !== e) { t.tgt = e; H.length = 0; t.fall = null; }
  H.push({ x: e.x, y: e.y, px: e.px, vx: e.x - e.px, vy: e.y - e.py, g: e.grounded, fly: e.glide, eat: e.eat >= 0, box: !!e.restock, web: e.webT > 0, sw: e.swing, slot: e.slot }); if (H.length > 32) H.shift();
  return t.seen = H[Math.max(0, H.length - 1 - Math.round(t.see))];
}
// how much room behind him, in blocks, until the wall
const twRoom = (b, s) => s > 0 ? DUELMID + DUELEND - cellC(b.x) : cellC(b.x) - DUELMID + DUELEND;

// ---------- one step ----------
function twinThink(b) {
  const br = b.bot, t = br.tw, e = br.pick, K = b.key = {}; b.faceTo = 0; if (!e || !e.alive || !fightOn()) { t.hist.length = 0; return; }
  if (--br.moodT <= 0) twMood(br); const o = twSee(b, e), mace = !b.noMace; if (t.eatCd > 0) t.eatCd--;
  // what the kit does not have can never be ready: so nobody plans with it
  if (b.no.includes('lunge')) b.cd.lunge = 9; if (b.no.includes('wind')) b.cd.wind = 9; if (b.noPearls) b.cd.pearl = 9;
  if (b.restock) return; if (t.z && twRest(b, e, K, t, o)) { twKeys(b, e); return; }
  if (twDanger(b, e, K, t) || twStuck(b, e, K, t) || mace && twFly(b, e, K, t, o) || twStock(b, e, K, t, o)) { twKeys(b, e); return; }
  if (mace) { if (!(twEvade(b, e, K, t) || twDive(b, e, K, t, o))) { botThink(b); const D = br.D; if (rnd() > D.focus) { b.key.use = false; if (!D.mobility) b.key.lunge = false; } twPoke(b, e, b.key, t); } } else twSword(b, e, K, t, o);
  twWeb(b, e, b.key, t, o); twOrbital(b, e, b.key, t, o); twKeys(b, e);
}
// new to it: a while of fighting, then a breath. In it he looks, strolls or steps back, and does not hit anybody. The newer, the longer
function twRest(b, e, K, t, o) {
  const z = t.z; if (t.rest <= 0) { if (--t.work > 0 || !b.grounded || b.glide || b.webT > 0 || b.bot.dive) return false; t.rest = Math.round(60 * (.16 + .34 * z) * (.7 + .6 * rnd())); t.work = Math.round(60 * (4.2 - .46 * z) * (.7 + .6 * rnd())); t.rw = rnd() < .34 ? 0 : rnd() < .6 ? -1 : 1; b.bot.runT = b.bot.dodgeT = 0; }
  t.rest--; const s = Math.sign(e.x - b.x) || 1, d = Math.abs(e.x - b.x) / T32; if (b.eat < 0 && b.gaps > 0 && b.health / b.maxH < .45 && chance(.03)) K.eat = true;
  const w = t.rw < 0 && twRoom(b, -s) > 3 ? -s : t.rw > 0 && d > 4 ? s : 0; if (w && G.tick % 40 < 28) moveDir(w, K); if (w) navigate(b, K); return true;
}
// mace fighters on the ground: the sword reaches further and hits faster than a mace without a fall
function twPoke(b, e, K, t) {
  const br = b.bot, D = br.D; if (br.dive || br.runT > 0 || br.dodgeT > 0 || K.use || K.wind || K.vpearl || b.eat >= 0 || e.invuln > 12) return; const p = t.hist[Math.max(0, t.hist.length - 1 - Math.round(t.P.reaction * 3))], d = sdDist(b, p);
  if (b.slot === 0) { if (d < 5 && d > .6 && !K.s1 && !(D.swap && b.swapT > 0) && chance(.05 + .2 * t.q)) K.s2 = true; return; }
  if (!D.swap && d > .5) K.s1 = false; if (d <= t.P.reachJudge && swReady(b) && !b.prev.use && chance(.25 + .65 * D.focus)) { K.use = true; b.faceTo = Math.sign(e.x - b.x) || 1; }
  else if (b.sw && b.sw.lock && chance(t.P.wtap)) K.left = K.right = false;
}
// from what he wants to the keys a person would press: nobody can walk one way and look the other
function twKeys(b, e) {
  const K = b.key, t = b.bot.tw, f = b.faceTo, p = b.prev; b.faceTo = 0; for (const a of b.no) if (K[a]) K[a] = false;
  const mv = (K.right ? 1 : 0) - (K.left ? 1 : 0), aim = K.lunge || K.use && !b.glide || K.web || K.orbital || K.fpearl;
  if (aim && f && (mv ? mv !== f : facingS(b) !== f)) moveDir(f, K);                    // turn around for this one step
  else if (!aim && mv && b.sw && b.sw.lock && mv !== b.sw.lock) K.left = K.right = false;   // from forward to back without letting go would not start a new sprint
  // not into a strike that is about to come down
  const Z = t.zone; if (Z && !b.glide) { const m = (K.right ? 1 : 0) - (K.left ? 1 : 0); if (m && Math.abs(b.x - Z) >= TWZ && Math.abs(b.x + m * 12 - Z) < TWZ) K.left = K.right = K.lunge = false; }
  if (K.use && p.use) K.use = false;
}

// ---------- orbital strikes: out of the way of yours and of their own ----------
const TWZ = 11.4 * T32;   // from the middle to where nothing hits any more: rings up to 8 blocks out, and 3 blocks of blast
function twDanger(b, e, K, t) {
  t.zone = null; if (!G.strikes.length) { if (t.strikes.size) t.strikes.clear(); return false; }
  let Z = null; for (const s of G.strikes) { if (s.t > 16 && !G.proj.some(q => q.k === 'tnt' && q.o === s.by && Math.abs(q.x - s.x) < 9 * T32)) continue;
    let n = t.strikes.get(s); if (n == null) t.strikes.set(s, n = s.by === b ? 0 : rnd() < .3 + .7 * Math.min(1, t.q) ? t.see + 26 * (1 - Math.min(1, t.q)) * rnd() : 999);   // some do not notice at all
    if (s.t >= n && (Z == null || Math.abs(b.x - s.x) < Math.abs(b.x - Z))) Z = s.x; }
  if (Z == null) return false; t.zone = Z; const d = b.x - Z; if (Math.abs(d) >= TWZ) return false;
  let s = Math.sign(d) || -Math.sign(e.x - b.x) || 1; const need = q => TWZ - d * q; if (cellC(Z + s * TWZ) < DUELMID - DUELEND || cellC(Z + s * TWZ) > DUELMID + DUELEND) s = -s; b.faceTo = s; moveDir(s, K);
  if (b.glide) { b.flyTo = [s, .05]; return true; } if (b.webT > 0) { if (t.q > .5 && !b.cd.pearl && chance(.1)) twAway(b, s, .35); else if (G.tick % 20 === 0) K.use = true; return true; }
  const n = need(s); if (n > 3 * T32 && !b.cd.lunge && chance(.05 + .3 * t.q)) K.lunge = true; else if (n > 6 * T32 && !b.cd.pearl && chance(.12 * t.q * t.q)) twAway(b, s, .33);
  navigate(b, K); return true;
}
const twAway = (b, s, a) => throwPearl(b, s * Math.cos(a) * CFG.pearl.speed, Math.sin(a) * CFG.pearl.speed);

// ---------- stuck in a cobweb: cut it, or get out with a pearl ----------
function twStuck(b, e, K, t) {
  if (!(b.webT > 0) || b.webT < 6 + 50 * Math.max(0, 1 - t.q)) return false;
  const dx = e.x - b.x, face = Math.sign(dx) || 1; b.faceTo = face;
  if (!b.cd.pearl && chance(.002 + .05 * t.q * t.q) && b.health < 6) { twAway(b, -face, .5); return true; }
  if (SwordAddon.target(b, [e], SW_A) || Math.abs(dx) < 3 * T32 && Math.abs(e.y - b.y) < 2 * T32) { if (b.slot !== 1 && !b.axe && !b.noMace && maceCharge(b) < .3) K.s2 = true; return false; }   // he is close: every swing at him cuts the web too
  if (b.slot !== 1) K.s2 = true; else if (G.tick - (b.webCutT || 0) >= 20 && !b.prev.use) K.use = true; const w = websOn(b)[0]; if (w) moveDir(Math.sign(b.x - colX(w.c)) || -face, K); return true;
}

// ---------- restocks: far enough away, box down, stand still for a second ----------
function twStock(b, e, K, t, o) {
  const M = b.kitMax; if (b.boxes <= 0 || !G.restockOn || b.cd.box > 0 || b.eat >= 0 || b.glide) return false; const br = b.bot, q = Math.min(1, t.q), dist = Math.abs(e.x - b.x) / T32, hp = b.health / b.maxH, like = t.S.box || 1;
  const gone = M.totems - b.totems, bad = b.gear.d.filter(v => v < .12).length, few = b.boxes < 20;   // a counted supply is kept until it is worth it
  const must = b.totems <= (few ? 0 : 1) && hp < .7 || bad >= 2 || !b.gaps && hp < .6, want = must || !few && (gone > 0 || b.gaps < 6 && hp < .6 || M.rockets && !b.rockets && t.S.fly > .5);
  if (!want) return false;
  // is there time? 66 steps, and he runs 5 blocks in 40 of them. Good ones know it, the others just try
  const slow = o.web ? 5 : o.box || o.eat ? 3 : 0, safe = twLerp(4 + rnd() * 5, 11.5, q) - slow, near = dist < safe || b.webT > 0 || t.fall;
  if (!near && b.grounded && (must || chance((.01 + .08 * q) * like))) { K.box = !b.prev.box; b.faceTo = 0; return true; }
  if (!must || b.totems > 1) return false;
  // it has to be: get away first
  br.fleeT = (br.fleeT || 0) + 1; if (br.fleeT > 420) br.fleeT = 0; if (br.fleeT > 80 + 120 * q) return false; const s = -Math.sign(e.x - b.x) || 1, w = twRoom(b, s) < 6 ? -s : s; b.faceTo = w; moveDir(w, K);
  if (!b.cd.pearl && chance(.02 + .1 * q)) twAway(b, w, .55); else if (!b.cd.lunge && chance(.02 + .12 * q)) K.lunge = true; else if (b.webs > 0 && dist < 5 && !(e.webT > 0) && !b.cd.web && chance(.1 * q)) { K.web = true; b.faceTo = -s; }
  navigate(b, K); return true;
}

// ---------- cobwebs ----------
function twWeb(b, e, K, t, o) {
  if (!b.canWeb || b.webs <= 0 || b.cd.web > 0 || K.use || K.lunge || b.eat >= 0 && t.q < .5) return; const S = t.S, q = Math.min(1.1, t.q), dx = e.x - b.x, d = Math.hypot(dx, e.y - b.y) / T32; if (d > 7.5 || d < 1.6 || o.web) return;
  const to = Math.sign(o.vx) === -Math.sign(dx), away = o.vx && !to, f = t.fall; if (f && f.how === 'web') return;
  const good = o.eat || o.box ? 1 : away && d > 3 ? .7 : to && d > 2.6 ? .5 : .2; if (chance(good * (S.web || 0) * twLerp(.006, .05, q))) { K.web = true; b.faceTo = Math.sign(dx) || 1; }
}

// ---------- orbital strikes of their own: when you are far away, stuck, eating or restocking ----------
function twOrbital(b, e, K, t, o) {
  if (!orbOn(b) || !b.orbitals || b.cd.orbital > 0 || b.glide || K.use || K.lunge || b.eat >= 0) return; const d = Math.abs(e.x - b.x) / T32; if (d < 4 || d > 28) return; const q = Math.min(1.1, t.q), few = b.orbitals < 20;
  const good = o.box ? 1.4 : o.web ? 1 : o.eat ? .8 : d > 10 ? .35 : few ? .03 : .12; if (chance(good * (t.S.orb || 0) * twLerp(.004, .07, q))) { K.orbital = true; b.faceTo = Math.sign(e.x - b.x) || 1; }
}

// is somebody up there who is about to come down on him? Nobody on foot gets away from a mace out of the sky: who falls is as fast as who runs, and reaches five blocks. The answer is to take off as well.
// Beginners hardly ever think of it, good ones nearly always, but late: they see it `see` steps later. Decided once for every time somebody goes up
function twAbove(b, e, t, o, q) {
  const h = o.y - b.y, dx = Math.abs(o.x - b.x), on = !o.g && o.slot === 0 && !e.noMace && h > 3.5 * T32 && dx < (o.fly ? 9 : 6.5) * T32; if (!on) { if (o.g || h < 0) t.abv = null; return false; }
  if (t.abv == null) t.abv = rnd() < clamp((t.s - 1.5) / 6.5, 0, .96); return t.abv && !t.st.brave;
}
const twOut = (b, o) => { const s = Math.sign(b.x - o.x) || (rnd() < .5 ? 1 : -1); return twRoom(b, s) < 7 ? -s : s; };

// ---------- wings: up with a wind charge or the throw of a smash, rockets, over the enemy, fold, fall ----------
function twFly(b, e, K, t, o) {
  if (!b.elytra) return false; const br = b.bot, S = t.S, q = Math.min(1.1, t.q), up = (b.y - e.y) / T32; let F = t.fly; const T = twAbove(b, e, t, o, q);
  if (!F) {
    if (T && !b.glide && b.rockets > 0 && b.webT <= 0 && b.eat < 0) { if (b.grounded) K.jump = !b.prev.jump; else if (b.prevAir && !b.prev.jump) { K.jump = true; t.fly = { st: 'climb', t: 0, n: 0, max: 2, hi: Math.max(9, S.high * .8), side: twOut(b, o), esc: 34, ans: true }; b.flyTo = [t.fly.side * .8, .6]; } if (b.slot !== 0) K.s1 = true; return true; }
    if (b.glide) t.fly = F = { st: 'climb', t: 0, n: 0, hi: S.high }; else {
      if (b.rockets <= 0 || b.eat >= 0 || b.webT > 0) return false;
      const thrown = b.stats.smashes > t.smash && b.vy > 5; if (thrown) t.smash = b.stats.smashes;
      const go = thrown ? rnd() < clamp(S.fly * twLerp(.08, .75, q), 0, .97) : b.grounded && !b.cd.wind && Math.abs(e.x - b.x) < 20 * T32 && b.health > 2 && chance(S.fly * twLerp(.0015, .03, q)); if (!go) return false;
      const n = b.rockets > 8 ? 2 : 1; t.fly = F = { st: 'up', t: 0, n: 0, max: n, hi: S.high * (.8 + .4 * rnd()), at: 7 - Math.abs(twGauss()) * 6 * (1.1 - q) }; if (!thrown) K.wind = true;
    }
  }
  F.t++; const s = Math.sign(o.x - b.x) || 1, lead = Math.min(40, t.see + up * 1.6) * Math.min(1, q), tx = o.x + o.vx * lead - b.x; b.faceTo = 0;
  if (F.st === 'up') {
    if (b.slot !== 0) K.s1 = true; if (F.t > 6 && b.grounded || b.hurtT < 2 && F.t > 2 || F.t > 70) { t.fly = null; return false; }
    if (Math.abs(tx) > 10) moveDir(Math.sign(tx), K); if (F.t > 4 && !b.grounded && b.vy < F.at && b.prevAir && !b.prev.jump) { K.jump = true; F.st = 'climb'; F.t = 0; b.flyTo = [s * .3, .95]; } return true;
  }
  if (!b.glide) { if (F.t < 3) return true; t.fly = null; br.dive = !b.grounded; br.diveT = 0; return false; }                     // hit out of the air, or a wall
  if (b.slot !== 0) K.s1 = true;
  // somebody above, about to fall on him: to the side, quicker than he can steer. Only then up and over him
  if (T) { F.side = F.esc > 0 && F.side || twOut(b, o); F.esc = Math.max(F.esc || 0, 16); } if (F.esc > 0) { F.esc--; if (twRoom(b, F.side) < 5) F.side = -F.side; const c = o.y - b.y < 5 * T32 && !T ? .7 : .3; b.flyTo = [F.side * Math.sqrt(1 - c * c), c]; if (b.rocketT <= 0 && b.rockets > 0 && !b.prev.rocket && Math.hypot(b.vx, b.vy) < 10.5) K.rocket = true; return true; }
  const low = F.ans && o.g && up > 7;   // he has missed and stands there: now it is the other way round
  const far = Math.abs(tx) > 3 * T32, done = low || up >= F.hi || b.rocketT <= 0 && (F.n >= F.max || b.rockets <= 0) && (Math.hypot(b.vx, b.vy) < 3.2 || up > F.hi * .8 || b.vy < 0);
  if (!done || far && F.t < 260) { const ax = clamp(tx / 220, -1, 1), ay = done ? (up > 7 ? -.12 : .2) : far ? .8 : 1, h = Math.hypot(ax, ay) || 1; b.flyTo = [ax / h, ay / h]; }
  if (!done && b.rocketT <= 0 && b.rockets > 0 && F.n < F.max && !b.prev.rocket && chance(.15 + .6 * q)) { K.rocket = true; F.n++; }
  if (done && (!far || F.t > 260 || up < 4)) { const slip = twLerp(70, 12, Math.min(1, q)); if (Math.abs(tx) < slip || F.t > 260 || up < 4) { if (!b.prev.jump) { K.jump = true; t.fly = null; br.dive = true; br.diveT = 0; } } }
  return true;
}
// falling on somebody: steer after where he will be, press in time
function twDive(b, e, K, t, o) {
  const br = b.bot, D = br.D; if (!br.dive || b.eat >= 0 || br.catchT > 0 || G.proj.some(q => q.o === b && (q.k === 'vpearl' || q.k === 'wc'))) return false; if (b.grounded || ++br.diveT > 300) return false;
  const q = Math.min(1.1, t.q), up = b.y - e.y, left = b.vy > 0 ? b.vy / CFG.gravity + 18 : Math.max(0, up - 60) / 16, tx = o.x + o.vx * Math.min(t.see * q + left * .35 * q, 26) - b.x; if (b.slot !== 0) K.s1 = true;
  if (Math.abs(tx) > 6 + 12 * (1 - Math.min(1, q))) moveDir(Math.sign(tx), K); b.faceTo = Math.sign(e.x - b.x) || 1;
  if (b.vy < 0 && b.slot === 0 && maceCharge(b) >= .7 && !b.prev.use) {
    if (up > 0 && Math.hypot(e.x - b.x, up) < (CFG.mace.airRange + fmMace(b)) * (.8 + .3 * Math.min(1.2, D.skill)) && rnd() < .25 + .75 * D.focus) K.use = true;
    else if (t.q > .6 && up > 130 && up < 500 && Math.abs(e.x - b.x) < 90 && chance(.06 * q)) K.use = true;     // pressed ahead: it comes down by itself as soon as he is in reach
  }
  if (!b.cd.lunge && b.vy < -2 && up > 60 && Math.abs(tx) > 80 + left * 4 && Math.abs(tx) < 260 && chance(.12 * q)) K.lunge = true;   // too far to the side: the spear brings him over
  if (!b.cd.wind && b.vy < -4 && (up < 40 || Math.abs(tx) > 130) && chance(.05 * q)) { K.wind = true; br.diveT = 0; }              // it will not hit: up again before he lands
  return true;
}
// somebody falls on him: hit them out of the air, a cobweb in their way, a lunge to the side, or simply run. Who comes down from high up is too fast to be hit first (falling momentum): the better they are, the more often they know it and step aside
function twEvade(b, e, K, t) {
  const up = e.y - b.y, dx = e.x - b.x, S = t.S, q = Math.min(1.1, t.q);
  // he is on his way up, or hangs there: not to the spot under him, out from under him (g3d does the same for the other bots)
  if (!e.grounded && !e.glide && e.slot === 0 && !e.noMace && e.vy > -2 && up > AIRUP && Math.abs(dx) < 5 * T32 && b.eat < 0 && !t.fly && !b.bot.dive && b.grounded) {
    if (t.hov == null || e.vy > t.hovV + 6) t.hov = rnd() < .15 + .75 * Math.min(1, q * 2) ? G.tick + Math.round(t.see * .8) : 0; t.hovV = e.vy;
    if (t.hov && G.tick >= t.hov) { if (Math.abs(dx) < 4 * T32) { const s = Math.abs(dx) < 14 ? (twRoom(b, 1) >= twRoom(b, -1) ? 1 : -1) : -Math.sign(dx), o9 = twRoom(b, s) < 3 ? -s : s; moveDir(o9, K); b.faceTo = o9; navigate(b, K); } else b.faceTo = Math.sign(dx) || 1; return true; }
  } else if (e.grounded) t.hov = null; if (e.grounded || e.glide || e.slot !== 0 || e.vy > -2 || up < 66 || Math.abs(dx) > 5 * T32) { if (t.fall && (e.grounded || e.vy > 0 || up < 20)) t.fall = null; return false; }
  if (b.eat >= 0 || t.fly || b.bot.dive && b.vy > 0) return false; let f = t.fall;
  if (!f) { const r = rnd(), v9 = Math.sqrt(e.vy * e.vy + 2 * CFG.gravity * Math.max(0, up - 147)), a = clamp((S.swat || 0) * twLerp(.05, .78, q), 0, .95) * (1 - .8 * clamp((v9 - 7) / 6, 0, 1) * Math.min(1, q * 1.6)), w = b.canWeb && b.webs > 0 && !b.cd.web ? .3 * (S.web || 0) * q : 0, l = b.no.includes('lunge') ? 0 : .5 * q; f = t.fall = { how: r < a ? 'swat' : r < a + w ? 'web' : r < a + w + l ? 'lunge' : rnd() < .5 + .5 * q ? rnd() < .75 * q ? 'juke' : 'run' : '', side: 0, err: twGauss() * twLerp(7, .9, Math.min(1, q)), t0: G.tick + Math.round(t.see * .7), n: 0 }; }
  if (G.tick < f.t0 || !f.how) return false; const T = (up - 60) / Math.max(4, -e.vy), face = Math.sign(dx) || 1; b.faceTo = face;                         // T: so many steps until he is at the height of the head
  if (f.how === 'swat') { if (b.slot !== 1) { K.s2 = true; return true; } if (Math.abs(dx) > 40) moveDir(face, K); if (f.n < 2 && T <= Math.min(5.2, (94 - fmSword(e)) / Math.max(4, -e.vy)) + f.err - f.n * 3 && !b.prev.use) { K.use = true; f.n++; } return true; }
  if (f.how === 'web') { if (T <= 15 + f.err && T > 3) { K.web = true; f.how = 'run'; } return true; }
  if (f.how === 'juke') { if (!f.side) f.side = Math.abs(dx) > 20 || Math.abs(b.vx) < 1 ? -face : Math.sign(b.vx); if (T <= 15 + f.err * 1.5 && !f.turn) { f.turn = 1; f.side = -f.side; } moveDir(f.side, K); b.faceTo = f.side; navigate(b, K); return true; }   // one way, and at the last moment the other: whoever falls sees it too late
  const out = -face, s = twRoom(b, out) < 3 ? face : out; moveDir(s, K); b.faceTo = s;
  if (f.how === 'lunge' && T <= 11 + f.err && !b.cd.lunge) { K.lunge = true; f.how = 'run'; }
  navigate(b, K); return true;
}

// ---------- sword and axe: the fight itself, thought through 20 times a second as in 1.8 ----------
function twSword(b, e, K, t, o) {
  const S = t.S, P = t.P, sw = b.sw || SwordAddon.init(b), dx = e.x - b.x, face = Math.sign(dx) || 1, q = Math.min(1.1, t.q), MT = Math.floor(G.tick / 3); b.faceTo = face;
  const p = t.hist[Math.max(0, t.hist.length - 1 - Math.round(P.reaction * 3))], d = sdDist(b, p), wide = Math.abs(dx) / T32, hp = b.health / b.maxH, back = twRoom(b, -face);
  if (b.eat >= 0) { if (back > 3) moveDir(-face, K); navigate(b, K); return; }
  // apples: with some distance, and going backwards while he chews. After a hit that throws the other one back there is just enough time
  const hungry = b.gaps > 0 && t.eatCd <= 0 && (hp < .34 + .3 * q + (S.eat || 0) || q > .7 && hp < .8 && !b.abs && wide > 7), room = twLerp(1.6, 3.7, Math.min(1, q)) + (S.away ? .3 : 0);
  if (hungry && (d > room || o.web && d > 2.9) && chance(.04 + .3 * q)) { K.eat = !b.prev.eat; t.eatCd = Math.round(twLerp(260, 70, Math.min(1, q))); return; }
  const flee = hungry && hp < .2 + .2 * q + (S.away ? .15 : 0) && back > 5;
  if (flee && !b.cd.pearl && chance(.04 * q)) { twAway(b, -face, .5); return; }
  // pearls: after somebody who eats or runs, or as a way of coming close
  if (!b.cd.pearl && wide > 5.5 && !flee && !(e.webT > 0 && wide < 8) && chance((o.eat ? .1 : wide > 9 ? .03 : .008) * (S.pearl || 0) * (.15 + q))) autoPearl(b, twGauss() * .16 * (1.15 - q));
  if (G.tick % 3 === 0) twStep(b, e, t, p, d, MT, flee, back, sw);
  if (t.fw > 0) moveDir(face, K); else if (t.fw < 0) moveDir(-face, K);
  if (t.jump) K.jump = true;
  if (b.axe) twAxe(b, e, K, t, q, d);
  if (t.click && !b.prev.use) { K.use = true; t.click = false; }
  if (K.left || K.right) navigate(b, K);
}
const d0 = t => t.d0 == null ? 9 : t.d0;
const twWebAt = (b, s) => G.webs.some(w => { const x = colX(w.c) - b.x; return x * s > 0 && Math.abs(x) < 54 && Math.abs(rowY(w.r) - (b.y - 18)) < 40; });
function twStep(b, e, t, p, d, T, flee, back, sw) {
  const S = t.S, P = t.P, q = Math.min(1.1, t.q); t.jump = false; const im = SwordAddon.immune(e), stuck = p.web || e.webT > 6;
  if (sw.hits !== t.hits) { t.hits = sw.hits; t.whiff = 0; t.lead = T; if (rnd() < P.wtap) t.tap = { start: T + 1, end: T + 2 + (rnd() < .35 ? 1 : 0) }; if (S.go === 'edge') t.back = S.bk || 0; }
  if (b.health < t.hp - .01) { if (b.grounded && rnd() < P.jr) t.jump = true; if (t.wait) t.wait = 0; } t.hp = b.health;       // a jump in the moment of the hit takes away most of the throw
  if (p.sw >= 17 && d > 2.9) t.whiff = T;                                                                     // he has hit thin air
  if (t.lapseT > 0) { t.lapseT--; t.fw = t.lapseT % 6 < 3 ? 0 : 1; t.click = false; return; } if (rnd() < P.lapse / 20) t.lapseT = 6 + randInt(0, 11);
  const closing = (p.x - p.px) * -Math.sign(e.x - b.x) > 1.5, now = d - (closing ? P.reaction * .35 : 0); let fw = 1;      // now: where he must be by now, if he went on
  if (stuck) { fw = im > 1 ? now < 3.05 ? -1 : 0 : d > P.reachJudge - .08 ? 1 : d < 1.6 ? -1 : 0; }                 // in for the hit and out again: a cobweb holds him, and it also holds him against every throw
  else if (b.canWeb && now > 2 && G.webs.length && twWebAt(b, Math.sign(e.x - b.x)) && t.hold < 14) { t.hold++; fw = 0; }          // a web lies between them: let him walk into it
  else if (S.go === 'edge') { if (im > 1 && now < (S.ed || 1.9) && back > 3) fw = -1; else if (t.back > 0) { t.back--; if (now < 2.6) fw = -1; } }
  else if (S.go === 'wait') { const go = T - (t.whiff || -99) < 9 || T - (t.lead || 0) < 12 || closing && now < 3.9 || im > 0 && d < 3.4 || now < 2.9; if (!go) { fw = now < 3.3 && back > 3 ? -1 : d > 4.2 ? 1 : 0; if (d < 5) t.still++; if (t.still > 45) { t.still = 0; t.lead = T; } } else t.still = 0; }
  else if (S.go === 'dance') { if (--t.dance <= 0) { t.step = t.step === -1 || back < 4 ? 1 : -1; t.dance = t.step > 0 ? 7 + randInt(0, 6) : 3 + randInt(0, 3); } if (now > 2.9 && now < 3.9 && im < 1 && t.step < 0) fw = -1; }
  if (!G.webs.length) t.hold = 0; else if (t.hold && T % 40 === 0) t.hold = 0; if (flee) fw = -1; if (t.tap) { if (T >= t.tap.start && T < t.tap.end) fw = fw < 0 ? -1 : 0; else if (T >= t.tap.end) t.tap = null; } if (d < .9 && fw > 0) fw = 0;
  if (sw.lock && !t.tap && rnd() < .15 + P.wtap / 2) fw = 0; t.fw = fw;
  // the jump for a critical hit: so that he comes down when the other one can be hit again
  const rel = Math.max(1, (d0(t) - d) * 32 / 3), Tc = (d - 2.7) * 32 / rel; t.d0 = d;
  if (b.grounded && !stuck && !flee && im <= 5 && (S.jump ? Tc > 9 && Tc < 17 && d < 7 || d < 3.2 && d > 1 && im > 1 : d < 3.6 && d > 1) && rnd() < (S.jump || .04 + .06 * q) * (.12 + .5 * q)) t.jump = true;
  if (T >= t.next) {
    const inR = d <= P.reachJudge + (rnd() - .5) * .15, falling = b.grounded || b.vy < 0 || !S.hold || rnd() > q; let click = inR || (d < 3.6 || now < 2.9) && rnd() < P.early; if (click && !falling && im < 1) click = false;
    if (click || d < 3.6 || now < 2.9) t.next = T + Math.max(1, Math.round(20 / P.cps * (.6 + rnd() * .8))); if (click) t.click = true;
  }
}
// the axe hits a little harder and wears armor down faster, but it is shorter, slower and does not throw as far. A switch to it makes it ready at once, so: axe in, sword out
function twAxe(b, e, K, t, q, d) {
  const S = t.S, dx = e.x - b.x, c = Math.hypot(dx, e.y - b.y), ready = maceCharge(b), can = b.cd.mace <= 0 || b.swapResetT <= 0; if (G.tick % 6 === 0) t.chop = can && c < 104 && SwordAddon.immune(e) < 2 && rnd() < clamp((S.axe || 0) * twLerp(.08, .5, q), 0, .95);
  if (b.slot === 0) { if (t.click) { if (c > AXE.reach || ready < .9 || e.invuln > 0) t.click = false; } if (!t.chop && b.swapT < 24 || ready < .5) K.s2 = true; else if (c <= AXE.reach - 4 && ready > .95 && e.invuln <= 0 && !b.prev.use && rnd() < .3 + .7 * q) { K.use = true; t.chop = false; } } else if (t.chop) { K.s1 = true; t.click = false; }
}

// ---------- what they are worth ----------
// Two scales. TWLAB is the rating that people see: the same for every kit, evenly spread over how well somebody plays (s = -5 ... 11). About 780 is where somebody who plays now and then goes even.
// TWINELO holds how much that really is in a fight, measured with thousands of fights between twins with the same things (tools/testkit/measure.js, twfit.py), in the usual counting (400 more: ten of eleven won).
// e: for s = -5 ... 11. style: how much more or less a way of fighting is worth. wide, amp, sd, far: how clear a fight usually is (plBook in g8n_test.js): somebody who is `wide` better gets a score of .76 of `amp`,
// give or take sd between equals and far against somebody much stronger. limit: seconds until the time is up, med: how long a fight usually takes
const TWLAB = [300, 400, 500, 595, 690, 780, 880, 980, 1070, 1150, 1225, 1295, 1365, 1435, 1500, 1550, 1590];
const TWINELO = {
  web: { e: [-200, -160, -120, -80, -40, 0, 100, 335, 621, 918, 1181, 1490, 1807, 2015, 2173, 2285, 2361], style: { counter: -36, eater: 55, flanker: 36, rusher: -51, spacer: -4, spider: -1 }, wide: 580, amp: 1.0, sd: 0.4, far: 0.31, limit: 75, med: 75 },
  spear: { e: [-711, -617, -498, -349, -210, 0, 323, 561, 726, 856, 936, 998, 1038, 1078, 1118, 1158, 1198], style: { catcher: 52, diver: 37, lancer: -147, phantom: -13, swapper: -6, turtle: 76 }, wide: 400, amp: 1.0, sd: 0.79, far: 0.37, limit: 75, med: 32 },
  elytra: { e: [-745, -673, -546, -385, -231, 0, 322, 647, 914, 1104, 1261, 1430, 1600, 1736, 1802, 1842, 1882], style: { allround: -17, diver: -19, falcon: 158, swatter: -53, turtle: -68 }, wide: 400, amp: 1.0, sd: 0.82, far: 0.39, limit: 75, med: 33 },
  sword: { e: [-211, -163, -120, -80, -40, 0, 218, 470, 737, 1037, 1356, 1718, 2060, 2282, 2384, 2425, 2465], style: { counter: -16, dancer: 7, eater: 87, jumper: -5, rusher: -85, spacer: 12 }, wide: 580, amp: 1.0, sd: 0.37, far: 0.31, limit: 75, med: 75 },
  axe: { e: [-1041, -918, -716, -516, -318, 0, 422, 845, 1214, 1546, 1853, 2121, 2386, 2581, 2693, 2766, 2806], style: { chopper: 407, counter: -138, eater: -54, flanker: -61, rusher: -92, spacer: -61 }, wide: 440, amp: 1.0, sd: 0.61, far: 0.31, limit: 75, med: 55 },
  all: { e: [-677, -555, -455, -351, -198, 0, 305, 604, 870, 1074, 1226, 1349, 1433, 1489, 1549, 1589, 1629], style: { allround: -39, bomber: 0, diver: -27, falcon: 100, lancer: -95, phantom: -63, trapper: 123 }, wide: 400, amp: 1.0, sd: 0.7, far: 0.32, limit: 75, med: 75 },
  skyfall: { e: [-645, -502, -396, -295, -183, 0, 312, 616, 845, 1008, 1083, 1162, 1260, 1319, 1359, 1399, 1439], style: { allround: -1, bomber: 5, diver: -16, falcon: 119, lancer: -113, phantom: -64, trapper: 70 }, wide: 400, amp: 1.0, sd: 0.75, far: 0.31, limit: 75, med: 75 } };
// straight lines through both, and straight on beyond the ends
const twLine = (X, Y, x) => { let i = 1; while (i < X.length - 1 && x > X[i]) i++; return Y[i - 1] + (Y[i] - Y[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1]); };
const twReal = (kit, lab) => twLine(TWLAB, TWINELO[kit].e, lab), twShown = (kit, real) => clamp(twLine(TWINELO[kit].e, TWLAB, real), 150, 1700);   // rating -> strength with this kit, and back
const twinElo = (kit, s, style) => twShown(kit, twAt(TWINELO[kit].e, s - TWLO) + (TWINELO[kit].style[style] || 0));
// the other way round: how good must somebody be to be worth so much?
function twinSkill(kit, lab, style) { let a = TWLO, b = TWS; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (twinElo(kit, m, style) < lab) a = m; else b = m; } return (a + b) / 2; }
