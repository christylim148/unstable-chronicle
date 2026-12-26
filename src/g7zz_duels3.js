// ===== THE DUEL ROSTER AT WORK: classes by difficulty and gear, what each fighter brings, who is unlocked =====
const LEVEL = { lt5: 1, ht5: 1, lt4: 2, ht4: 2, lt3: 3, ht3: 3, lt2: 4, ht2: 4, lt1: 5, ht1: 5 };
const LEVELS = [null, 'Beginner', 'Easy', 'Medium', 'Hard', 'Master'];
// what they bring by themselves ("Their own"): the better, the more
const OWN_KIT = [null, { totems: 0, gaps: 2, boxes: 0 }, { totems: 1, gaps: 4, boxes: 0 }, { totems: 2, gaps: 8, boxes: 0 }, { totems: 4, gaps: 12, boxes: 1 }, { totems: 6, gaps: 16, boxes: 2 }];
const GEARS = { netherite: 'Netherite', diamond: 'Diamond', iron: 'Iron', none: 'No armor' };
// weapon: how the bot fights, what is in the hand, the words, the group for the filter
const ARMS = {
  sword: { kit: 'sword', t: 'sword', g: 'sword' }, mace: { kit: 'mace', style: 'allround', t: 'mace', g: 'mace' }, dive: { kit: 'mace', style: 'diver', t: 'mace, out of the sky', g: 'mace' }, swap: { kit: 'mace', style: 'swapper', t: 'sword and mace', g: 'mace' },
  spear: { kit: 'mace', style: 'lancer', t: 'spear', g: 'spear', spear: true }, trident: { kit: 'sword', hold: 'i:trident', t: 'trident', g: 'spear' }, bow: { kit: 'archer', t: 'bow', g: 'range' }, cart: { kit: 'cart', t: 'crossbow and TNT minecarts', g: 'range' },
  hoe: { kit: 'sword', hold: 'i:diamond_hoe', t: 'hoe', g: 'sword' }, pick: { kit: 'sword', hold: 'i:iron_pickaxe', t: 'pickaxe', g: 'sword' }, rod: { kit: 'sword', hold: 'i:fishing_rod', t: 'fishing rod', g: 'sword' } };
const ARMG = { sword: 'Sword', mace: 'Mace', spear: 'Spear or trident', range: 'Bow or carts' };
if (!MATS.none) MATS.none = { pts: [1, 3, 2, 1], k: 0.7, wear: 2.2, name: 'leather' };
for (const k in SETS) if (!MATS[k]) MATS[k] = Object.assign({}, MATS[SETS[k]]);
const gearClass = m => !m ? 'netherite' : GEARS[m] ? m : SETS[m] || (/^(mis29|inv70)$/.test(m) ? 'diamond' : 'netherite');
// the fighters that were here before: armor, weapon, who they are
const OLD_META = {
  NULL: ['', 'sword', 'The army that never says a word.'], Bandit: ['iron', 'spear', 'Wants your boots.'], Iron: ['', 'sword', 'The Invisible Mafia: an iron trim is the third rank.'], Gold: ['', 'sword', 'The Invisible Mafia: gold is one step below diamond.'], Diamond: ['', 'sword', 'The Invisible Mafia: the highest trim there is.'],
  eggchan: ['netherite', 'sword'], Flowtives: ['flo39', 'cart'], MinuteTech: ['min47', 'swap'], Wraith: ['', 'dive', 'Hired, invisible, and never alone for long.'], Jaden_MAN: ['our97', 'dive'], Firestar2008: ['fir58', 'dive'], Serpentbound333: ['diamond', 'sword'], CookieBunsquat: ['netherite', 'sword'],
  Nitenly: ['nit58', 'mace'], SpokeIsHere: ['spokeset', 'swap'], ManePear: ['man23', 'sword'], FlameFrags: ['flm49', 'bow', 'The other hero. He would say the only one.'], Spongs: ['diamond', 'sword'], Pirate: ['diamond', 'sword', 'Sails under Jaden\u2019s flag.'], Pangi: ['netherite', 'sword'], Arcn30: ['netherite', 'sword'], loppezz30: ['diamond', 'sword'], Jaden30: ['netherite', 'sword'],
  The01: ['netherite', 'cart'], Leo01: ['netherite', 'cart'], Sar23: ['netherite', 'cart'], God25: ['netherite', 'cart'] };
for (const k in OLD_META) { const m = OLD_META[k][0]; if (m && !MATS[m]) MATS[m] = Object.assign({}, MATS[gearClass(m)]); }
for (const D of DUELS) { const m = OLD_META[D.key]; if (!m) continue; D.gear = m[0] || 'netherite'; if (!D.mat && m[0] && !D.skin && D.key !== 'Bandit') D.mat = m[0]; D.arm = m[1]; if (m[2]) D.about = m[2]; D.k = ['NULL', 'Bandit', 'Iron', 'Gold', 'Diamond', 'Wraith', 'Pirate'].includes(D.key) ? 1 : 0; }
for (const [name, skin, mat, shield, tier, arm, chs, about, o] of ROSTER) {
  const key = '@' + name, A = ARMS[arm], x = o || {}; CAST[key] = { name: x.l || name, skin, color: x.col || '#ffffff', tier, kit: A.kit };
  DUELS.push({ key, ch: chs, tier, style: A.style || 'allround', kit: A.kit, arm, mat: mat || undefined, skin: mat ? undefined : skin, ghost: !mat, gear: mat || 'netherite', shield: shield ? 'x:' + shield : undefined, webber: x.web ? 0.008 : 0, about, wn: x.wn, k: x.k || 0 });
}
for (const D of DUELS) {
  D.lv = LEVEL[D.tier]; D.gc = gearClass(D.gear); const A = ARMS[D.arm]; D.ag = A.g;
  D.tag = (D.gc === 'none' ? 'No armor' : (D.gear && !GEARS[D.gear] ? 'Trimmed ' + D.gc : GEARS[D.gc])) + ', ' + (D.wn || (D.slow && D.arm === 'bow' ? 'bow with Slow Falling' : D.key === 'Flowtives' ? 'crossbow, TNT minecarts, Slow Falling' : A.t)) + (D.shield ? ', shield' : '') + (D.webber ? ', cobwebs' : '') + (D.ghost ? ', invisible' : '');
}
DUELS.sort((a, b) => b.lv - a.lv || Object.keys(GEARS).indexOf(a.gc) - Object.keys(GEARS).indexOf(b.gc) || a.k - b.k || (CAST[a.key] || { name: a.key }).name.toLowerCase().localeCompare((CAST[b.key] || { name: b.key }).name.toLowerCase()));
// where somebody appears: "Wemmbu, episode 14"
function duelWhere(D) { const id = (D.ch || '').split(' ')[0]; for (const e of EPISODES) if (e.list.some(c => c.id === id)) return (e.ff ? 'FlameFrags' : 'Wemmbu') + ', episode ' + (EPISODES.filter(q => !!q.ff === !!e.ff).indexOf(e) + 1); return ''; }
const duelAbout = D => D.about || (duelWhere(D) ? 'Seen in ' + duelWhere(D) + '.' : '');
// the look: armor on, helmet off, so that you can see who it is. Soldiers and the like keep theirs
function duelSkin(D, k) {
  if (D.key === 'Bandit') return BANDIT_SKINS[(k || 0) % BANDIT_SKINS.length]; if (D.key === 'Pirate') return dress(CREW[(k || 0) % CREW.length][1], 'diamond', 14);
  if (D.skin) return D.skin; const base = CAST[D.key].skin, m = D.mat; return m && m !== 'none' && R.equip[m] ? dress(base, m, D.k ? 15 : 14) : base;
}
const duelKit = (F, D) => F.own ? OWN_KIT[D.lv] : F;
// dress and arm a fighter who has just been put on the field
function duelGear(o, D, wear, k) {
  const A = ARMS[D.arm], M = MATS[D.mat || 'netherite'] || MATS.netherite; if (!D.k) o.noHelm = true;
  if (A.hold && o.kit === 'sword') o.hoe = A.hold; else if (o.kit === 'sword' && D.gc !== 'netherite') o.tool = D.gc === 'none' ? 'stone' : D.gc;
  if (A.spear && o.kit === 'mace') o.spearman = true; if (D.gc !== 'netherite') o.dmgDealt *= D.gc === 'diamond' ? 0.94 : D.gc === 'iron' ? 0.84 : 0.76;
  if (D.key === 'Bandit') return; if (!D.skin && D.mat !== 'none') o.dressKey = D.key === 'Pirate' ? CREW[(k || 0) % CREW.length][1] : CAST[D.key].skin;
  setGear(o, D.mat || 'netherite'); o.wearRate = DUEL_WEAR; if (!wear) o.wearsDown = false;
}
// ---------- the list on the screen: levels, filters, search ----------
const DF = { lv: 0, gear: '', arm: '', q: '' };
const duelShown = D => (!DF.lv || D.lv === DF.lv) && (!DF.gear || D.gc === DF.gear) && (!DF.arm || D.ag === DF.arm) && (!DF.q || (fighterName(D) + ' ' + D.tag + ' ' + duelAbout(D) + ' ' + duelWhere(D)).toLowerCase().includes(DF.q));
function duelRandom(L) { L = (L || DUELS).filter(duelOpen); return L.length ? L[Math.floor(Math.random() * L.length)] : null; }
