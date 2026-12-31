// ===== THE TOWER, 3: the climb =====
// One run is a climb from floor 1 upward. Health and armor are fresh on every floor, everything you use up is gone. After each floor you take one of three things.
// Every fifth floor belongs to a boss. After floor 20 the tower can be climbed on without an end. The run is kept after every floor, so you can leave and go on later.
const TOPF = 20, BOXMAX9 = 8, isBoss9 = f => f % 5 === 0;
// ---------- the restocks: each kind has its own colour and holds exactly what is written on it ----------
const BOX9 = {
  apple: { name: 'Apple restock', dye: 'orange', has: { gaps: 12 } },
  web: { name: 'Web restock', dye: 'white', has: { webs: 64 } },
  totem: { name: 'Totem restock', dye: 'yellow', has: { totems: 2, gaps: 4 } },
  field: { name: 'Field restock', dye: 'green', has: { totems: 1, gaps: 6, webs: 16 } },
  potion: { name: 'Potion restock', dye: 'pink', has: { gaps: 6 }, pot: 45 },
  flight: { name: 'Flight restock', dye: 'light_blue', has: { rockets: 16, gaps: 6 }, fly: true },
  strike: { name: 'Strike restock', dye: 'red', has: { orbitals: 2, gaps: 4 } },
  grand: { name: 'Grand restock', dye: 'purple', has: { totems: 3, gaps: 16, webs: 64, rockets: 8 } },
};
const SUP9 = { totems: ['i:totem_of_undying', 'totem', 'totems'], gaps: ['i:golden_apple', 'golden apple', 'golden apples'], webs: ['i:cobweb', 'cobweb', 'cobwebs'], rockets: ['i:firework_rocket', 'firework', 'fireworks'], orbitals: ['b:tnt_side', 'orbital strike', 'orbital strikes'] };
const has9 = h => Object.entries(h).map(([k, n]) => n + ' ' + SUP9[k][n === 1 ? 1 : 2]).join(', ');
for (const k in BOX9) { const B = BOX9[k], d = B.dye + '_shulker_box'; if (BID[d] == null) reg(d); B.pic = 'c:sh_' + k; B.tex = 'i:sh_' + B.dye; B.say = has9(B.has) + (B.pot ? ', Speed II and Strength for ' + B.pot + ' seconds' : ''); }
// ---------- what you can be offered ----------
// t: supply, box, gear or boss. can(run): is it of any use now? w: how often it comes up. from: not before this floor
const up9 = (r, k) => r.up[k] || 0, MAT9 = ['iron', 'diamond', 'netherite'];
const CARDS9 = {
  gaps: { t: 'supply', name: '8 golden apples', say: 'For the pocket. No box to open.', pics: ['i:golden_apple'], w: 5, take: r => { r.gaps += 8; } },
  webs: { t: 'supply', name: '32 cobwebs', say: 'Slow them down, break their dives.', pics: ['i:cobweb'], w: 4, take: r => { r.webs += 32; } },
  totem: { t: 'supply', name: 'Totem of Undying', say: 'One more life.', pics: ['i:totem_of_undying'], w: 4, take: r => { r.totems++; } },
  mixed: { t: 'supply', name: 'Traveller\u2019s pack', say: '4 golden apples and 16 cobwebs.', pics: ['i:golden_apple', 'i:cobweb'], w: 4, take: r => { r.gaps += 4; r.webs += 16; } },
  rockets: { t: 'supply', name: '16 fireworks', say: 'Fuel for your wings.', pics: ['i:firework_rocket'], w: 5, can: r => r.k.elytra, take: r => { r.rockets += 16; } },
  wind: { t: 'gear', tool: 1, name: 'Wind charges', say: 'Throw one at your feet and fly up. They come back by themselves.', pics: ['i:wind_charge'], w: 9, can: r => !r.k.wind, take: r => { r.k.wind = true; } },
  pearl: { t: 'gear', tool: 1, name: 'Ender pearls', say: 'Be somewhere else. They come back by themselves.', pics: ['i:ender_pearl'], w: 9, can: r => !r.k.pearl, take: r => { r.k.pearl = true; } },
  spear: { t: 'gear', tool: 1, name: 'Netherite spear', say: 'A long thrust that carries you through them.', pics: ['i:netherite_spear'], w: 9, can: r => !r.k.spear, take: r => { r.k.spear = true; } },
  axe: { t: 'gear', name: 'Netherite axe', say: 'Slow and heavy, and it knocks shields away.', pics: ['i:netherite_axe'], w: 4, can: r => !r.k.axe && !r.k.mace, take: r => { r.k.axe = true; } },
  armor: { t: 'gear', rare: 1, name: '', say: 'Stronger, and it lasts longer.', pics: [], w: 5, from: 3, can: r => r.mat !== 'netherite' && (r.mat === 'iron' || r.f > 8), show: r => { const m = MAT9[MAT9.indexOf(r.mat) + 1]; return { name: m[0].toUpperCase() + m.slice(1) + ' armor', pics: ['i:' + m + '_chestplate'] }; }, take: r => { r.mat = MAT9[MAT9.indexOf(r.mat) + 1]; } },
  sharp: { t: 'gear', max: 5, name: 'Sharpness', say: 'All your hits do 8% more damage.', pics: ['i:enchanted_book', 'i:netherite_sword'], w: 5, up: 'sharp' },
  heart: { t: 'gear', max: 4, name: 'Two more hearts', say: 'For the rest of the climb.', pics: ['p:heart'], w: 5, up: 'heart' },
  unbreak: { t: 'gear', max: 1, name: 'Unbreaking III', say: 'Your armor wears out half as fast.', pics: ['i:enchanted_book', 'i:diamond_chestplate'], w: 3, up: 'unbreak' },
  quick: { t: 'gear', max: 1, name: 'Quick hands', say: 'You open restocks in half the time.', pics: ['c:sh_field', 'i:clock_00'], w: 4, can: r => r.box.length > 0, up: 'quick' },
  speed: { t: 'gear', rare: 1, max: 1, name: 'Speed II', say: 'For the rest of the climb.', pics: ['i:speed_potion'], w: 3, from: 4, up: 'speed' },
  gold: { t: 'gear', max: 2, name: 'Golden start', say: 'You begin every floor with 3 golden hearts.', pics: ['i:enchanted_golden_apple'], w: 3, from: 3, up: 'gold' },
  farm: { t: 'gear', max: 2, name: 'Apple tree', say: '2 more golden apples on every floor.', pics: ['b:oak_sapling', 'i:golden_apple'], w: 4, up: 'farm' },
  spider: { t: 'gear', max: 2, name: 'Pet spider', say: '8 more cobwebs on every floor.', pics: ['i:spider_eye', 'i:cobweb'], w: 3, up: 'spider' },
  blast: { t: 'gear', max: 1, name: 'Blast Protection IV', say: 'Explosions hurt half as much.', pics: ['i:enchanted_book', 'i:tnt_minecart'], w: 3, from: 6, up: 'blast' },
  mace: { t: 'boss', rare: 2, name: 'The mace', say: 'Fall on them. The deeper you fall, the harder it hits.', pics: ['i:mace'], w: 99, can: r => !r.k.mace, take: r => { r.k.mace = true; r.k.axe = false; } },
  wings: { t: 'boss', rare: 2, name: 'Elytra and 24 fireworks', say: 'Fly up, dive down.', pics: ['i:elytra', 'i:firework_rocket'], w: 6, can: r => !r.k.elytra, take: r => { r.k.elytra = true; r.rockets += 24; } },
  plate: { t: 'boss', rare: 2, name: 'Netherite armor', say: 'The best there is.', pics: ['i:netherite_chestplate'], w: 6, can: r => r.mat !== 'netherite', take: r => { r.mat = 'netherite'; } },
  three: { t: 'boss', rare: 2, name: '3 Totems of Undying', say: 'Three more lives.', pics: ['i:totem_of_undying', 'i:totem_of_undying', 'i:totem_of_undying'], w: 5, take: r => { r.totems += 3; } },
  orbital: { t: 'boss', rare: 2, name: '4 orbital strikes', say: 'Straight through the roof of the tower.', pics: ['c:tnt'], w: 4, take: r => { r.orbitals += 4; } },
  fire: { t: 'boss', rare: 2, max: 1, name: 'Fire Aspect II', say: 'Your sword sets them on fire.', pics: ['i:enchanted_book', 'i:blaze_powder'], w: 6, up: 'fire' },
  sweep: { t: 'boss', rare: 2, max: 1, name: 'Sweeping Edge III', say: 'Your sword also hits everybody next to them.', pics: ['i:enchanted_book', 'i:netherite_sword'], w: 6, up: 'sweep' },
  thorns: { t: 'boss', rare: 2, max: 1, name: 'Thorns III', say: 'Whoever hits you gets hurt as well.', pics: ['i:enchanted_book', 'i:netherite_chestplate'], w: 5, up: 'thorns' },
  density: { t: 'boss', rare: 2, max: 2, name: 'Density V', say: 'Mace smashes do 20% more damage.', pics: ['i:enchanted_book', 'i:mace'], w: 6, can: r => r.k.mace, up: 'density' },
  grandbox: { t: 'boss', rare: 2, box: 'grand', w: 6 },
};
for (const k in BOX9) if (k !== 'grand') CARDS9['b_' + k] = { t: 'box', box: k, rare: k === 'strike' ? 1 : 0, w: { apple: 5, web: 4, totem: 4, field: 5, potion: 4, flight: 5, strike: 2 }[k], from: k === 'strike' ? 9 : k === 'potion' ? 2 : 0, can: r => (!BOX9[k].fly || r.k.elytra) };
for (const id in CARDS9) { const C9 = CARDS9[id]; C9.id = id; if (C9.box) { const B = BOX9[C9.box]; C9.name = B.name; C9.say = B.say + '.'; C9.pics = [B.pic]; C9.take = r => { r.box.push(C9.box); }; } if (C9.up) C9.take = r => { r.up[C9.up] = up9(r, C9.up) + 1; }; }
const cardOk = (r, C9) => (!C9.from || r.f >= C9.from) && (!C9.can || C9.can(r)) && (!C9.max || up9(r, C9.up) < C9.max) && (!C9.box || r.box.length < BOXMAX9);
const cardShow = (r, id) => { const C9 = CARDS9[id]; return Object.assign({}, C9, C9.show ? C9.show(r) : null, C9.max > 1 && up9(r, C9.up) ? { name: C9.name + ' ' + ['', 'II', 'III', 'IV', 'V'][up9(r, C9.up)] } : null); };
const roll9 = (r, k) => (mix32(r.seed, r.f * 97 + k) % 100000) / 100000;
function draw9(r, L, k) { L = L.map(i => CARDS9[i]).filter(q => cardOk(r, q)); const s = L.reduce((a, q) => a + q.w, 0); let u = roll9(r, k) * s; for (const q of L) if ((u -= q.w) <= 0) return q.id; return L.length ? L[L.length - 1].id : null; }
// three things to choose from, always the same three for the same run and floor. First floor: a tool. After a floor: something for the pocket, a restock, and gear. After a boss: his things
function offer9(r) {
  const all = Object.keys(CARDS9), of = t => all.filter(k => CARDS9[k].t === t), out = [], add = (L, k) => { const id = draw9(r, L.filter(q => !out.includes(q)), k); if (id) out.push(id); };
  if (r.f === 0) return ['wind', 'pearl', 'spear'];
  if (isBoss9(r.f)) { if (!r.k.mace && r.f >= BRING9[r.diff].take) out.push('mace'); for (let i = 0; out.length < 3 && i < 6; i++) add(of('boss').filter(k => k !== 'mace'), 20 + i); for (let i = 0; out.length < 3 && i < 9; i++) add(of('gear').concat(of('supply')), 30 + i); return out; }
  add(of('supply'), 1); add(of('box'), 2);
  const tools = ['wind', 'pearl', 'spear'].filter(k => !r.k[k]); if (tools.length && roll9(r, 3) < (r.f < 4 ? .75 : .45)) add(tools, 4); else add(of('gear'), 5);
  if (out.length < 3) add(of('gear').concat(of('supply')), 6); for (let i = 0; out.length < 3 && i < 9; i++) add(of('supply'), 40 + i);
  // now and then two pieces of gear instead of supplies
  if (roll9(r, 8) < .25) { const id = draw9(r, of('gear').filter(q => !out.includes(q)), 9); if (id) out[0] = id; }
  return out;
}
// ---------- the run ----------
const WHO9 = { Wemmbu: 'Wemmbu', FlameFrags: 'FlameFrags', You: 'Your skin' }, FOLKS9 = { Wemmbu: '@Wemmbu', FlameFrags: 'FlameFrags', get You() { return VS.me.who; } };
CAST.You = { get name() { return fighterName(shD(VS.me.who)); }, get skin() { return shSkin(); }, color: '#9fd0ff' };
// three ways up. dmg: how hard they hit; shift: how well they fight; more: how many more of them attack at once; hp, tot: for bosses; own: what you start with on top
const DIFF9 = {
  easy: { name: 'Explorer', say: 'They hit softer, think slower and come at you one after another. You start with two totems.', pics: ['i:compass_00'], dmg: .72, shift: -1, more: -1, hp: -2, tot: 0, own: { totems: 1 } },
  normal: { name: 'Warrior', say: 'The climb as it was built. Bring a plan for the bosses.', pics: ['i:iron_sword'], dmg: 1, shift: 0, more: 0, hp: 0, tot: 0, own: {} },
  hard: { name: 'Legend', say: 'They hit harder and fight better, one more attacks at once, and bosses last longer.', pics: ['i:netherite_helmet'], dmg: 1.2, shift: 1, more: 1, hp: 3, tot: 1, own: {} } };
const newRun9 = t => { const r = ({ v: 1, seed: Math.random() * 1e9 | 0, f: 1, who: t.who, diff: t.diff, k: { mace: false, axe: false, spear: false, wind: false, pearl: false, elytra: false }, mat: 'iron', gaps: 6, totems: 1, webs: 12, rockets: 0, orbitals: 0, box: ['field'], up: {}, offer: null, kills: 0, t: 0, got: [] }), O = DIFF9[r.diff].own; for (const k in O) r[k] += O[k]; return r; };
// what is in the save may be old or broken: only known things come back
function normTower(d) {
  d = d && typeof d === 'object' ? d : {}; const n = num9, t = { best: n(d.best, 0, 999, 0), tops: n(d.tops, 0, 9999, 0), runs: n(d.runs, 0, 99999, 0), duoBest: n(d.duoBest, 0, 999, 0), by: {}, who: WHO9[d.who] ? d.who : 'Wemmbu', diff: DIFF9[d.diff] ? d.diff : 'normal', run: null, duo: null };
  for (const k in DIFF9) t.by[k] = n(d.by && d.by[k], 0, 999, 0); t.run = normRun9(d.run, t); t.duo = coClean(d.duo); return t;
}
const num9 = (v, a, b, e) => Number.isFinite(+v) && v !== null ? clamp(Math.floor(+v), a, b) : e;
// any: also a run whose first thing has been taken already (the climb for two waits for the other one)
function normRun9(q, t, any) {
  if (!q || typeof q !== 'object' || !(q.f > 0 || q.f === 0 && (q.offer || any))) return null; const n = num9, r = newRun9(t); r.seed = n(q.seed, 0, 4294967295, r.seed); r.f = n(q.f, 0, 999, 1); r.who = WHO9[q.who] ? q.who : t.who; r.diff = DIFF9[q.diff] ? q.diff : t.diff; for (const k in r.k) r.k[k] = !!(q.k && q.k[k]); r.mat = MAT9.includes(q.mat) ? q.mat : 'iron';
  for (const k of ['gaps', 'webs', 'rockets']) r[k] = n(q[k], 0, 999, 0); for (const k of ['totems', 'orbitals']) r[k] = n(q[k], 0, 99, 0); r.box = (Array.isArray(q.box) ? q.box : []).filter(k => BOX9[k]).slice(0, BOXMAX9); for (const k in q.up || {}) if (CARDS9[k] && CARDS9[k].max) r.up[k] = n(q.up[k], 0, CARDS9[k].max, 0);
  r.offer = Array.isArray(q.offer) && q.offer.every(k => CARDS9[k]) && q.offer.length ? q.offer.slice(0, 3) : null; r.kills = n(q.kills, 0, 1e6, 0); r.t = n(q.t, 0, 1e9, 0); r.got = (Array.isArray(q.got) ? q.got : []).filter(k => CARDS9[k]).slice(0, 999); return r;
}
const TWR = () => G.save.tower;
// ---------- who waits on which floor ----------
// w: waves, each a list of levels 1 to 5 (or the name of a fighter). t: how many attack at once
const FOES9 = [null,
  { w: [[1]] }, { w: [[1, 1]], t: 1 }, { w: [[1, 1], [1]], t: 1 }, { w: [[2, 1]], t: 1 }, { boss: ['Pangi', 'Spongs', '@Falconu'], hp: 10, tot: 1, help: [1], tier: 'ht5', d: .8 },
  { w: [[2, 2]], t: 1 }, { w: [[1, 2], [2]], t: 2 }, { w: [[3]], one: 1 }, { w: [[2, 2, 2]], t: 2 }, { boss: ['@TheRealSquiddo', 'Sar23', 'Firestar2008'], hp: 12, tot: 1, help: [2], tier: 'lt4', d: .85 },
  { w: [[3, 2]], t: 2 }, { w: [[2, 2], [3]], t: 2 }, { w: [['Iron', 'Iron'], ['Gold']], t: 1 }, { w: [[4]], one: 1 }, { boss: ['ManePear', '@ParrotX2', '@LettuceK'], hp: 14, tot: 2, help: [2], tier: 'ht4', d: .8 },
  { w: [['Pirate', 'Pirate', 'Pirate']], t: 2 }, { w: [[3, 3], [3]], t: 2 }, { w: [['NULL', 'NULL'], ['NULL', 'NULL']], t: 2 }, { w: [[5]], one: 1 }, { boss: ['SpokeIsHere', '@Wemmbu', 'FlameFrags', '@ClownPierce'], hp: 20, tot: 2, help: [3], box: 1, tier: 'lt3' }];
// above the top: the same floors in another order, and everything one step harder
function plan9(r) {
  const f = r.f; if (f <= TOPF) return Object.assign({ map: f }, FOES9[f]); const g = f - TOPF, u = k => mix32(r.seed, f * 131 + k), sect = Math.floor(g / 10);
  if (isBoss9(f)) return { map: [5, 10, 15, 20][u(1) % 4], boss: ['SpokeIsHere', 'Jaden_MAN', '@ClownPierce', '@antaggg', 'ManePear', '@Mistrul', '@Swight', '@TheM0RTIS', '@ItzRealMe', 'Jaden30'], hp: 20 + sect * 2, tot: 3 + sect, help: [3, 4], box: 1 };
  const N9 = [...Array(TOPF)].map((_, i) => i + 1).filter(i => !isBoss9(i)), m = N9[(u(2) + g) % N9.length]; const L = [[[3, 3, 3]], [[4, 3]], [[3, 3], [4]], [[4, 4]], [[5]], [[3, 4], [3, 3]], [[5, 3]]], w = L[Math.min(L.length - 1, (u(3) % 5) + Math.min(2, sect))]; return { map: m, w, t: 2, one: w.length === 1 && w[0].length === 1 };
}
const GEN9 = ['NULL', 'Iron', 'Gold', 'Diamond', 'Wraith', 'Pirate', 'Bandit'];
function foe9(r, lv, used, k, who) {
  if (typeof lv === 'string') return DUELS.find(D => D.key === lv); const L = DUELS.filter(D => D.lv === lv && !GEN9.includes(D.key) && !used.has(D.key) && !(lv < 3 && D.ag === 'mace') && !(r.f < 9 && D.ag === 'range') && !(r.f < 6 && D.ag === 'spear') && !who.includes(D.key));
  const D = L[mix32(r.seed, r.f * 211 + k) % L.length] || DUELS[0]; used.add(D.key); return D;
}
// co: two are climbing. Then everybody comes twice, bosses too, and twice as many attack at once
function towerPlan(r, co) {
  const P = plan9(r), X = DIFF9[r.diff], used = new Set(), who = (co ? co.runs : [r]).map(q => FOLKS9[q.who]), two = L => co ? L.concat(L) : L; let k = 0; if (P.t) P.t = Math.max(1, P.t + X.more); P.waves = P.boss ? [[]] : P.w.map(w => two(w).map(lv => foe9(r, lv, used, k++, who)));
  if (P.boss) { const L = P.boss.filter(q => DUELS.some(D => D.key === q) && !who.includes(q)), i0 = mix32(r.seed, r.f * 7); P.leads = two([0]).map((_, i) => DUELS.find(D => D.key === L[(i0 + i) % L.length])); for (const D of P.leads) used.add(D.key); P.waves = [P.leads]; P.helpers = two(P.help).map(lv => foe9(r, lv, used, k++, who)); P.hp += X.hp; P.tot += X.tot; } P.floor = FLOORS9[P.map]; return carts9(r, P);
}
// ---------- a floor begins ----------
const rank9 = f => f <= TOPF ? .68 + f * .011 - (isBoss9(f) ? .04 : 0) : .9 + (f - TOPF) * .02;
function towerFoe(r, D, c, o) {
  o = o || {}; const m = G.match, k = ++m.nth, lv = D.lv, one = m.plan.one, kit = D.kit || CAST[D.key].kit || 'mace';
  const name = D.key === 'NULL' ? nullName() : D.key === 'Pirate' ? CREW[k % CREW.length][0] : fighterName(D) + (GEN9.includes(D.key) ? ' ' + k : ''), X = DIFF9[r.diff], tot = o.boss ? m.plan.tot : (lv >= 5 ? 2 : lv >= 4 || one && r.f > 7 ? 1 : 0) + (r.f > 30 ? 1 : 0);
  const p = spawn(D.key, c, { team: 1, tier: tierFor(o.boss && m.plan.tier || D.tier, X.shift), style: D.style, kit, skin: duelSkin(D, k), armor: D.armor, ghost: D.ghost, name, always: true, boxes: o.boss && m.plan.box ? 1 : 0, gaps: o.boss ? 5 + r.f / 5 | 0 : [0, 1, 1, 2, 3, 4][lv], totems: tot, slowArrows: D.slow, maxH: o.boss ? m.plan.hp : 10, boss: !!o.boss, dir: c > G.hero.x / T32 + 120 ? -1 : 1 });
  p.dmgDealt = (rank9(r.f) - (!r.k.mace && r.f >= BRING9[r.diff].from ? BRING9[r.diff].soft : 0)) * X.dmg * (o.boss && m.plan.d || 1); p.kitMax = { totems: Math.min(1, tot), gaps: 4 }; if (D.shield) giveShield(p, D.shield); duelGear(p, D, true, k); if (kit === 'archer') p.bot.ai = 'archer'; if (kit === 'sword') p.slot = 1; if (lv < 2 && !o.boss) { p.windN = 0; p.noPearl = true; } bring9(p, D, r, o); p.dropApples = o.boss || lv > 1 || k % 2 === 0; if (m.co) coBorn(p, D, c, k, !!o.boss); return p;
}
function towerStart(fresh) { const t = TWR(); if (fresh || !t.run) { t.run = newRun9(t); t.runs++; t.run.offer = null; persist(); } towerFloor(); }
function towerFloor() {
  const r = TWR().run; if (!r) return; floor9(r, null); const m = G.match; climber9(r, T9.a + 8);
  G.orbitalOn = r.orbitals > 0; towerWave(true); m.phase = 'count'; m.t = 0; floorOn9(); return m;
}
// the hall is built and empty. co: the climb for two
function floor9(r, co) {
  if (LIB.on) libHide(); if (LIB.ok) LIB.back = 'tower'; closeAllOverlays(); dlgClose(); document.getElementById('toast').style.display = 'none'; resetScene(); G.script = null; G.dir = null; G.mode = 'duel'; G.lastKind = 'duel'; G.paused = false; tapped.clear(); down.clear();
  const plan = towerPlan(r, co); G.match = { tower: r, plan, cfg: { turns: co ? 1 : plan.t || 0 }, list: plan.waves[0], round: 1, score: [0, 0], need: 1, phase: 'count', t: 0, total: 1, wave: 0, nth: 0, down: 0, all: plan.waves.reduce((n, w) => n + w.length, 0), seed: r.seed, bosses: [] }; if (co) Object.assign(G.match, { net: true, co });
  T9.n = r.f; plan.floor.build(); G.players = []; G.proj = []; G.items = []; G.strikes = []; G.bubbles = []; G.webs = []; G.totemPop = null; G.restockOn = true; G.orbitalCd = 300; G.orbitalMsg = '';
}
function floorOn9() { G.cam.init = false; G.fade = 1; G.fadeTo = 0; G.fadeSpeed = .05; MUSIC.play('boss'); setTouch(G.touch); paintTouchIcons(); boxStrip(); }
// a climber with everything that is in his pack
function climber9(r, c, name) {
  const h = spawnHero(c, { dir: 1, noMace: !r.k.mace, webs: r.webs, boxes: r.box.length, rockets: r.rockets, spd: 1.18 }); Object.assign(h, { totems: r.totems, gaps: r.gaps + 2 * up9(r, 'farm'), webs: r.webs + 8 * up9(r, 'spider'), orbitals: r.orbitals, orb9: r.orbitals > 0, axe: r.k.axe, slot: r.k.mace || r.k.axe ? 0 : 1, elytra: r.k.elytra, canWeb: true, tbox: r.box.slice(), boxSel: 0 });
  h.speedT = up9(r, 'speed') ? 1e9 : 0; h.maxH = 10 + 2 * up9(r, 'heart'); h.health = h.maxH; h.abs = 3 * up9(r, 'gold'); h.dmg0 = h.dmgDealt = 1 + .08 * up9(r, 'sharp'); h.smashMul = 1 + .2 * up9(r, 'density'); h.fire9 = up9(r, 'fire') > 0; h.sweep9 = up9(r, 'sweep') > 0; h.thorn9 = up9(r, 'thorns') > 0; if (up9(r, 'blast')) h.blast = 8; h.boxT = up9(r, 'quick') ? 34 : 66; towerKeys(h, r);
  h.name = name || CAST[r.who].name; const sk = CAST[r.who].skin; h.skin = sk; h.dressKey = r.who === 'Wemmbu' ? 'Wemmbu' : sk; h.noHelm = r.who !== 'Wemmbu'; setGear(h, r.mat); h.wearRate = DUEL_WEAR * (up9(r, 'unbreak') ? .5 : 1); return h;
}
const towerKeys = (h, r) => { h.no = [[!r.k.spear, 'lunge'], [!r.k.wind, 'wind'], [!r.k.pearl, 'vpearl'], [!r.k.pearl, 'apearl'], [!r.k.pearl, 'fpearl'], [!r.k.elytra, 'rocket']].filter(q => q[0]).map(q => q[1]); };
// the next ones come in: the first wave stands there already, later ones step out of the door that is farther away from you
function towerWave(first) {
  const m = G.match, r = m.tower, L = m.plan.waves[m.wave], U = up9s(), hx = U.reduce((a, q) => a + q.x, 0) / U.length, mid = T9.b - 14, gap = Math.min(3, 11 / Math.max(1, L.length - 1)); L.forEach((D, i) => { const right = first || (hx < XC(119.5)), c = first ? mid + Math.round(i * gap) : right ? T9.b - 3 - i * 2 : T9.a + 3 + i * 2, p = towerFoe(r, D, c, { boss: !!m.plan.boss, cart: (m.plan.carts[m.wave] || []).includes(i) }); if (m.plan.boss) boss9(p); if (!first) { p.dir = right ? -90 : 90; fxSparkle(p.x, p.y, [220, 200, 160], 10); } }); if (!first) { SFX.play('dooropen', { vol: .9 }); chat(L.length > 1 ? 'More of them!' : L.length ? fighterName(L[0]) + ' steps in' : '', '#ffd27a'); } m.total = L.length;
}
function boss9(p) { const m = G.match; m.bosses.push(p); m.boss = m.bosses[0]; p.nameColor = '#ff8a7c'; }
// the ones who climb: you, or the two of you
const up9s = () => { const L = G.match && G.match.co ? VS.P.slice(0, 2) : [G.hero], A = L.filter(p => p.alive); return A.length ? A : L; };
// ---------- while it is played ----------
// the walls are where they are, also for whoever was thrown or has thrown a pearl over them
function wall9(p) {
  if (!W.t9) return; const lo = XC(T9.a) - T32 / 2 + CFG.halfW, hi = XC(T9.b) + T32 / 2 - CFG.halfW, roof = rowY(T9.H) + T32, bot = rowY(T9.F - 6), o = p.x < lo || p.x > hi; if (o) { p.x = clamp(p.x, lo, hi); p.kvx = 0; }
  if (p.y < bot || !T9.open && p.y > roof) { if (p.at9 != null) { p.y = p.at9; p.vy = 0; p.fallH = p.y; } } else if (!o) p.at9 = p.y;
  if (p.padN > 0) p.padN--; if (W.pads && p.alive && p.grounded && !(p.padN > 0)) for (const [c, v] of W.pads) if (Math.abs(p.x - XC(c)) < T32 * .62) { p.vy = v; p.grounded = false; p.fallH = p.y; p.padN = 24; SFX.play('piston', { x: p.x, vol: .7 }); SFX.play('slimejump', { x: p.x, vol: .8 }); break; }
}
function pot9(h, r) { if (!(h.potT > 0)) return; h.potT--; h.dmgDealt = h.dmg0 * 1.25; if (h.potT === 0) { h.dmgDealt = h.dmg0; if (!up9(r, 'speed')) h.speedT = 0; toastFor(h, 'The potions wear off', 1200); } else if (h.potT % 9 === 0) addPart({ x: h.x + (rnd() - .5) * 20, y: h.y - 10 + rnd() * 30, vx: 0, vy: .5, tex: 'p:effect_' + (rnd() * 7 | 0), size: 3, life: 30, g: 0 }); }
function climbTick() {
  const m = G.match, r = m.tower, co = m.co; if (m.phase === 'over') return; if (m.phase === 'fight') { r.t++; if (co) co.t++; }
  for (const p of G.players) if (!(co && p.vs === 1)) wall9(p); if (co) { co.runs.forEach((q, i) => pot9(VS.P[i], q)); coRaise(); } else pot9(G.hero, r);
  if (m.phase === 'fight') {
    if (!VS.live || vsHost()) bosses9(m); const b = m.bosses.find(q => q.alive && (q.health < q.maxH * .5 || q.stats.pops)); if (b && !m.called) { m.called = true; const U = up9s(), hx = U.reduce((a, q) => a + q.x, 0) / U.length; m.plan.helpers.forEach((D, i) => { const right = hx < b.x, p = towerFoe(r, D, right ? T9.b - 3 - i * 2 : T9.a + 3 + i * 2); p.dir = right ? -90 : 90; fxSparkle(p.x, p.y, [220, 200, 160], 10); }); m.total = m.plan.leads.length + m.plan.helpers.length; if (!co) m.cfg.turns = Math.max(1, 2 + DIFF9[r.diff].more); SFX.play('raidhorn', { vol: .55 }); chat(b.name + ' calls for help', '#ff8a7c'); }
    if (m.next && G.tick >= m.next) { m.next = 0; m.wave++; towerWave(); }
  }
  if (m.phase === 'end' && m.t >= (m.won ? 95 : 110)) co ? m.won ? coCleared() : coOver() : m.won ? towerCleared() : towerOver();
  if (G.tick % 6 === 0) boxStrip();
}
function towerDeath(p) {
  const m = G.match, r = m.tower, h = G.hero, co = m.co; if (p.human) { if (co && coFell(p)) return; m.phase = 'end'; m.t = 0; m.won = false; m.score[1] = 1; SFX.play('lose', { vol: .6 }); return; }
  if (co) coKill(p); else r.kills++; m.down++; m.cheer = G.tick + 150; const rest = foes().filter(f => f !== p), lead = m.bosses.includes(p), left = m.bosses.some(b => b.alive && b !== p);
  if (lead && !left) for (const f of rest) { f.gone = true; f.alive = false; fxSparkle(f.x, f.y, [200, 200, 200], 14); } else if (rest.length || left) { chat(p.name + ' is down', p.nameColor); return; }
  if (m.wave < m.plan.waves.length - 1) { m.next = G.tick + 70; chat(p.name + ' is down', p.nameColor); return; }
  m.phase = 'end'; m.t = 0; m.won = true; m.score[0] = 1; for (const q of co ? VS.P.slice(0, 2) : [h]) { q.invuln = 600; q.restock = null; } SFX.play('win', { vol: .6 }); if (isBoss9(r.f)) { SFX.play('levelup', { vol: .7 }); for (const q of up9s()) fxTotem(q); }
}
// ---------- a restock is opened: what is written on it is added to what you have ----------
function towerOpen(p) {
  const k = p.tbox.splice(clamp(p.boxSel, 0, p.tbox.length - 1), 1)[0], B = BOX9[k]; p.boxes = p.tbox.length; p.boxSel = clamp(p.boxSel, 0, Math.max(0, p.tbox.length - 1)); if (!B) return; for (const s in B.has) p[s] += B.has[s]; if (B.has.orbitals) { p.orb9 = true; if (p === G.hero) G.orbitalOn = true; } if (B.pot) { p.potT = B.pot * 60; p.speedT = Math.max(p.speedT, p.potT); }
  repairAll(p); toastFor(p, B.name + ': ' + B.say + '. Armor repaired', 2200); paintTouchIcons(); boxStrip();
}
// the arrow keys walk along the boxes
function boxPick(d, to) { const p = G.hero; if (!p || !p.tbox || !p.tbox.length || p.restock) return; const n = p.tbox.length, was = p.boxSel; p.boxSel = to != null ? to : (p.boxSel + d + n) % n; if (p.boxSel !== was) SFX.play('click', { vol: .4, rate: 1.1 + p.boxSel * .05 }); boxStrip(true); }
// ---------- a floor is won, or the climb is over ----------
function towerCleared() {
  const m = G.match, r = m.tower, h = G.hero, t = TWR(); for (const k in SUP9) r[k] = h[k]; r.box = h.tbox.slice(); t.best = Math.max(t.best, r.f); t.by[r.diff] = Math.max(t.by[r.diff], r.f); if (r.f === TOPF) t.tops++; r.offer = offer9(r); m.phase = 'over'; G.paused = true; persist(); boxStrip(); towerView(r.f === TOPF ? 'top' : 'pick');
}
function towerTake(id) { const r = TWR().run; if (!r || !r.offer || !r.offer.includes(id)) return; CARDS9[id].take(r); r.got.push(id); r.offer = null; r.f++; persist(); towerFloor(); }
function towerOver() { const m = G.match, t = TWR(), r = m.tower; m.phase = 'over'; G.mode = 'result'; t.last = { f: r.f, kills: r.kills, t: r.t, got: r.got.slice(), by: G.hero.lastHitBy && G.hero.lastHitBy.name || '', who: r.who }; t.run = null; skKeep(skSave().tw, [SKDIFF.indexOf(r.diff) + 3, Math.max(0, r.f - 1)], 10); updateTouchVis(); boxStrip(); towerView('over'); }
const time9 = t => { const s = Math.floor(t / 60); return s < 60 ? s + ' s' : Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') + ' s'; };
// ---------- what is written on the picture ----------
function towerTop(h, q, ty, alive) {
  const g = R.g, m = G.match, r = m.tower, cx = R.W / 2; g.textAlign = 'center'; g.font = hudFont(9 * q); hudText('Floor ' + r.f, cx, ty + 9 * q, '#fff'); g.font = hudFont(6.5 * q); const left = m.all - m.down;
  if (m.bosses.length) { let yy = ty + 13 * q; const k = m.bosses.length > 1 ? .8 : .92; for (const b of m.bosses) { if (!b.alive && m.bosses.length > 1) continue; const y = bossBar(b.name, b.alive ? b.health / b.maxH : 0, cx, yy, q * k, 'red'), t = b.alive ? bossTotems(b, cx, yy + y + 6 * q, q * .8) : 0; yy += y + (t ? 11 * q : 3 * q); }
} else hudText(m.plan.waves.length > 1 ? 'Wave ' + (m.wave + 1) + ' of ' + m.plan.waves.length : left > 1 ? 'Enemies ' + left : FLOORS9[m.plan.map].name, cx, ty + 18.5 * q, '#cbb8e6');
}
function towerTitle(h) {
  const g = R.g, m = G.match, r = m.tower, cx = R.W / 2, y = R.H * .34, t = m.phase === 'count' ? m.t : 100 + m.t; if (m.phase === 'end') { g.textAlign = 'center'; g.font = hudFont(20 * h); hudText(m.won ? m.bosses.length ? m.bosses.map(b => b.name).join(' and ') + (m.bosses.length > 1 ? ' are' : ' is') + ' beaten' : 'Floor cleared' : m.co ? 'You both fell' : 'You fell', cx, y, m.won ? '#7dff9a' : '#ff7a7a'); return; }
  if (t > 128) return; const a = clamp(Math.min((t - 14) / 16, (128 - t) / 22), 0, 1); if (a <= 0) return; g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.font = hudFont(28 * h); hudText('Floor ' + r.f, cx, y, '#fff'); g.font = hudFont(11 * h); hudText(FLOORS9[m.plan.map].name, cx, y + 17 * h, '#e6dcc2'); if (m.bosses.length) { g.font = hudFont(9 * h); hudText(m.bosses.map(b => b.name).join(' and ') + (m.bosses.length > 1 ? ' hold this floor' : ' holds this floor'), cx, y + 32 * h, '#ff8a7c'); } else if (m.plan.one) { g.font = hudFont(9 * h); hudText(m.co ? 'Two fighters, strong ones' : 'One fighter, a strong one', cx, y + 32 * h, '#ffd27a'); } else if (m.plan.waves.length > 1) { g.font = hudFont(9 * h); hudText('They come in ' + m.plan.waves.length + ' waves', cx, y + 32 * h, '#ffd27a'); } if (m.plan.tell) { g.font = hudFont(8 * h); hudText(m.plan.tell, cx, y + (m.bosses.length || m.plan.one || m.plan.waves.length > 1 ? 44 : 32) * h, '#ffb27a'); } g.restore();
}
