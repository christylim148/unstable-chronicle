// ===================================================================================================
// EPISODE 23: I MASTERED MINECRAFT COMBAT (dialogue condensed from the episode's transcript)
// ===================================================================================================
const N = 'Narrator', W_ = 'Wemmbu', M_ = 'ManePear';
// Wemmbu without the mace: a sword, cobwebs on key 1, pearls, wind charges, apples
function hero23(S, c, o) { return S.hero(c, Object.assign({ noMace: true, webs: 64, totems: 1, gaps: 5, rockets: 4, dir: 1 }, o || {})); }
// the Invisible Mafia: rank = eye trim on the chestplate
const RANKS = {
  none: { key: 'Untrimmed', skin: 'mafia_none', tier: 'ht5', maxH: 8, dmgDealt: 0.7, gaps: 1 },
  copper: { key: 'Copper', skin: 'mafia_copper', tier: 'lt4', maxH: 9, dmgDealt: 0.75, gaps: 1 },
  iron: { key: 'Iron', skin: 'mafia_iron', tier: 'lt3', maxH: 10, dmgDealt: 0.85, gaps: 3 },
  gold: { key: 'Gold', skin: 'mafia_gold', tier: 'ht3', maxH: 10, dmgDealt: 0.95, gaps: 4, boxes: 1, webber: 0.004 },
  diamond: { key: 'Diamond', skin: 'mafia_diamond', tier: 'ht2', maxH: 10, dmgDealt: 1, gaps: 8, totems: 2, boxes: 1, webber: 0.005 },
};
function mafia(rank, c, o) { const r = RANKS[rank]; return spawn(r.key, c, Object.assign({}, r, { ghost: true, noPearl: rank === 'none' || rank === 'copper' }, o || {})); }
function mafiaNpc(rank, c, o) { return mafia(rank, c, Object.assign({ team: 2, npc: true }, o || {})); }
// walk to a place on foot (or fly): the objective with an arrow; done when Wemmbu gets there
function* goTo(S, text, c, tol) {
  const hero = G.hero, s = Math.sign(XC(c) - hero.x) || 1;
  S.hold(false); S.focus(null);
  S.objective(text + (s > 0 ? ' \u2192' : ' \u2190')); G.goalC = c;
  yield S.until(() => (XC(c) - hero.x) * s < (tol || 1.5) * T32 && Math.abs(hero.y - groundTop(c) - CFG.halfH) < 7 * T32);
  S.objective(''); G.goalC = null;
}
// a friendly spar: every "pop" counts, nobody is banned. First to n pops.
function* spar(S, foe, n, o) {
  o = o || {}; const hero = G.hero, sc = [0, 0];
  const show = () => S.objective('Spar: Wemmbu ' + sc[0] + ' - ' + sc[1] + ' ' + foe.name + ' (first to ' + n + ' pops)');
  const pop = p => { if (p.sparT && G.tick - p.sparT < 30) return; p.sparT = G.tick; sc[p === hero ? 1 : 0]++; p.totems++; popTotem(p); p.health = p.maxH * 0.8; p.gaps = Math.max(p.gaps, 3); show(); };
  hero.floorHP = 0.5; hero.onFloor = pop; foe.floorHP = 0.5; foe.onFloor = pop;
  foe.npc = false; foe.team = 1; foe.lookAt = null; foe.always = true; foe.bot.ai = 'fight'; foe.walkTo = null;
  S.hold(false); S.focus(null); show(); MUSIC.play('boss');
  let t = 0;
  yield S.until(() => { t++; if (o.tick) o.tick(t); return sc[0] >= n || sc[1] >= n || t > 60 * 240; });
  foe.npc = true; foe.team = 2; foe.key = {}; hero.floorHP = 0; hero.onFloor = null; foe.onFloor = null;
  hero.health = hero.maxH; hero.gaps = Math.max(hero.gaps, 4); hero.totems = Math.max(hero.totems, 2);
  foe.health = foe.maxH; foe.gaps = 6; foe.lookAt = hero; S.objective(''); MUSIC.play('menu');
  yield S.wait(50);
  return sc[0] > sc[1];
}
function clearWebs(wash) {
  for (const w of G.webs) { w.dead = true; if (wash) for (let i = 0; i < 5; i++) addPart({ x: colX(w.c) + (rnd() - 0.5) * 30, y: rowY(w.r) + rnd() * 30, vx: 2 + rnd() * 2, vy: rnd() * 2, tex: 'b:water', sub: true, size: 5, life: 26, g: 0.2 }); }
}
function calm(...list) { for (const p of list) { p.npc = true; p.team = 2; p.key = {}; p.walkTo = null; p.lookAt = G.hero; } }

// ---------------------------------------------------------------------------------------------------
// 1: YOU DON'T HAVE THAT DOG IN YOU
// ---------------------------------------------------------------------------------------------------
function* m1a(S) {
  S.world('treehouse');
  const hero = hero23(S, 122, { noMace: false, webs: 16, dir: -1 });
  const mane = S.spawn(M_, 116, { team: 2, npc: true, lookAt: hero });
  MUSIC.play('menu');
  S.focus({ x: XC(112), y: rowY(84) }, 0.62);
  yield S.card('Chapter 1', "You Don't Have That Dog in You", 220);
  yield S.say([
    [N, 'Deep within the jungle of our server resides a master of Minecraft combat. A player able to win any fight, no matter how many enemies are against him.'],
    [N, 'A player so skilled that entire civilizations, armies of players and the deadliest assassins all fear him.'],
  ]);
  S.focus(mane, 1.15);
  yield S.say([
    [M_, 'Buddy!'], [W_, 'Oh, hello.'],
    [N, "His name is ManePear. And I want to be just like him."],
    [M_, "Did you see my place? Can I show you around? There's this basement area, which I think is my favorite part."],
  ]);
  mane.walkTo = XC(90);
  yield* goTo(S, 'Follow ManePear to the basement', 93);
  toast(G.touch ? 'Push the joystick to move, up to jump' : K('left') + ' / ' + K('right') + ' to move, ' + K('jump') + ' to jump', 3500);
  S.hold(true);
  yield S.walkAll([[mane, 87], [hero, 91]]); hero.dir = -90;
  S.focus(mane, 1.2);
  yield S.say([
    [W_, 'Bro, can you teach me how to fight?'],
    [M_, 'Everybody wants to know how to PvP, but nobody wants to learn. I could teach anybody how to PvP. What makes you special?'],
    [W_, 'Nothing.'],
    [M_, "You just don't have the dog in you, bro."],
    [W_, "I've been in more wars than most people on the server."],
    [M_, 'Have you won them?'], [W_, 'I tied.'],
    [M_, "I'm not helping you, bro. Are you really going to go back to AFKing on your toilet?"],
  ]);
  yield S.walkAll([[mane, 100], [hero, 95]]); hero.dir = 90;
  // two attempts to mace him: he is never where the mace lands
  mane.npc = false; mane.team = 1; mane.actor = true; mane.lookAt = hero;
  let tries = 0, last = 0, swingAt = 0;
  S.hold(false); S.focus(null);
  S.objective('Prove yourself: mace ManePear (0/2)'); G.goalC = colOf(mane) - 2;
  toast('Mace: ' + K('use') + ' to swing. Go up with ' + K('wind') + ' (wind charge) and hit on the way down to smash.', 5000);
  yield S.until(() => {
    mane.invuln = 20; G.goalC = colOf(mane) - 2;
    if (hero.cd.mace > last && G.tick - swingAt > 60 && Math.hypot(hero.x - mane.x, hero.y - mane.y) < 4.5 * T32) {
      swingAt = G.tick; tries++;
      const to = clamp(colOf(hero) + (mane.x > hero.x ? -5 : 5), 80, 126); popIn(mane, to); SFX.play('pearlthrow', { x: mane.x });
      bubble(mane, tries === 1 ? 'You thought that was going to work?' : 'That was an impressive attempt.', 150);
      S.objective('Prove yourself: mace ManePear (' + tries + '/2)');
    }
    last = hero.cd.mace; return tries >= 2 && G.tick - swingAt > 70;
  });
  S.objective(''); G.goalC = null; calm(mane); S.hold(true);
  yield S.walkAll([[mane, clamp(colOf(hero) + 3, 82, 128)]]);
  hero.dir = mane.x > hero.x ? 90 : -90; S.focus(mane, 1.25);
  yield S.say([
    [M_, 'That was an impressive attempt. Is that a real mace?'],
    [N, 'ManePear was interested in my mace. One of the last ones left on the server, and an essential part of his combat style.'],
    [M_, 'Wait, wait, come back. We can talk.'], [W_, 'Oh, now you want to talk.'],
    [M_, "You hand me that little mace, and I'll teach you the ins and outs of PvP. I don't want the invis players to kill you and drop you."],
    [W_, "That's kind of a massive throw. How can I trust you?"],
    [M_, "You've trusted me before. I never did you dirty."],
  ]);
  mane.hold = 'i:invis_potion'; yield S.wait(20); mane.hold = null; SFX.play('splash', { x: hero.x }); fxSparkle(hero.x, hero.y, [230, 230, 240], 26);
  yield S.say([[W_, 'Why did you splash me with that?'], [M_, 'I needed an inventory slot.'], [W_, 'All right, bet.']]);
  mane.hold = 'i:mace'; hero.noMace = true; hero.slot = 1; paintTouchIcons(); SFX.play('equip', { vol: 0.9 });
  yield S.say([[M_, 'This has the wrong enchants.']]);
  mane.hold = null;
  // the cobweb: catch him with it twice as he runs past
  mane.npc = false; mane.team = 1; mane.actor = false; mane.always = true; mane.maxH = 10;
  let caught = 0, was = 0, dirM = 1, tt = 0;
  hero.webs = 64; hero.canWeb = true; S.hold(false); S.focus(null); mane.bot.ai = 'actor23';
  mane.brain23 = () => { mane.invuln = 20; const K_ = {}; if (mane.x > XC(124)) dirM = -1; if (mane.x < XC(80)) dirM = 1; if (Math.abs(mane.x - hero.x) > 9 * T32) dirM = Math.sign(hero.x - mane.x); moveDir(dirM, K_); if (rnd() < 0.012 && mane.grounded) K_.jump = true; mane.key = K_; };
  S.objective('Catch ManePear in a cobweb: press ' + K('web') + ' (0/3)');
  toast(K('web') + ' puts a cobweb where your enemy is about to be. It never changes your slot.', 6500);
  yield S.until(() => {
    tt++;
    if (mane.webT > 0 && was === 0) { caught++; SFX.play('orb', { vol: 0.7 }); S.objective('Catch ManePear in a cobweb: press ' + K('web') + ' (' + caught + '/3)'); }
    was = mane.webT; if (mane.webT > 50) { cutWebs(mane); }
    return caught >= 3 || tt > 60 * 90;
  });
  mane.brain23 = null; calm(mane); S.objective(''); yield S.wait(40); clearWebs();
  S.hold(true); yield S.walkAll([[mane, clamp(colOf(hero) + 3, 82, 128)]]);
  S.focus(mane, 1.2);
  yield S.say([
    [M_, 'I have a mission for you. This is pre-training.'],
    [W_, "If I die, you're going to step in, right?"],
    [M_, "What if you die in that situation? Then you're beyond training. Just don't die. Carry a totem."],
    [M_, 'You have full Prot 4 netherite, infinite pearls, golden apples.'],
  ]);
  S.focus(null); yield S.fade(1, 0.03);
}
// ---------------------------------------------------------------------------------------------------
// 2: PRE-TRAINING
// ---------------------------------------------------------------------------------------------------
function* m2a(S) {
  S.world('outpost');
  const hero = hero23(S, 92);
  const mane = S.spawn(M_, 95, { team: 2, npc: true, lookAt: hero, dir: 1 });
  const tough = { maxH: 10, gaps: 3, totems: 1, boxes: 1, dmgDealt: 0.52 }; // the first real fight: they last, but do not hit hard
  const g1 = mafiaNpc('none', 128, Object.assign({ dir: -1 }, tough)), g2 = mafiaNpc('none', 141, Object.assign({ dir: 1 }, tough));
  MUSIC.play('menu'); S.focus(hero, 1.1);
  yield S.card('Chapter 2', 'Pre-Training', 200);
  S.focus({ x: XC(134), y: rowY(30) }, 0.95);
  yield S.say([
    [M_, "You see those two people in front of the building? You're going to be fighting those two, and I'm going into the building."],
    [W_, "Why don't we just fight the two outside together?"],
    [M_, 'What practice are you going to get from that?'],
  ]);
  S.focus(null); S.hold(true);
  popIn(mane, W.door); yield S.wait(35); vanish(mane, false);
  for (const g of [g1, g2]) { g.npc = false; g.team = 1; g.always = true; }
  chat('They can only be seen by their armour. The trim on the chestplate is their rank: these two have none.', '#c9c9d6');
  S.hold(false); MUSIC.play('boss'); S.objective('Fight the two outside');
  toast(K('web') + ' cobweb, ' + K('use') + ' sword. No cooldown: click fast. Let go of the direction for a moment after a hit (W-tap) to knock them back further.', 6000);
  bubble(hero, "You guys don't talk? Okay.", 150);
  g1.onRestock = null; let third = null, warned = false, t = 0;
  yield S.until(() => {
    t++;
    if (!warned && (g1.restock || g2.restock)) { warned = true; bubble(hero, "They're trying to restock, dog!", 150); toast('A shulker box: hit them or web them to interrupt the restock', 3500); }
    if (!third && ([g1, g2].filter(g => g.alive).length === 1 || t > 60 * 50)) { third = mafia('none', W.door, Object.assign({ always: true }, tough, { tier: 'lt4' })); popIn(third, W.door); chat('Another one came out of the building', '#c9c9d6'); S.objective('Fight all three'); }
    return third && foes().length === 0;
  });
  S.objective(''); MUSIC.play('menu'); yield S.wait(50);
  popIn(mane, W.door); mane.gone = false; mane.lookAt = hero; 
  yield* goTo(S, 'Loot the base', W.vault);
  S.hold(true); popIn(mane, W.vault + 4); hero.dir = 90; S.focus({ x: XC(W.vault), y: rowY(28) }, 1.25);
  SFX.play('boxopen', { vol: 1 }); fxSparkle(hero.x, hero.y + 20, [255, 240, 160], 26); hero.gaps += 4;
  yield S.say([
    [W_, "I just have the entire world's net worth of nether stars."],
    [W_, "A stack of netherite blocks... I'm rich now."],
    [M_, "Don't ask too many questions before you really make me mad."],
  ]);
  S.focus(null); yield S.fade(1, 0.03);
}
function* m2b(S) {
  S.world('treehouse');
  const hero = hero23(S, 172), mane = S.spawn(M_, 188, { team: 2, npc: true, tier: 'ht1', webber: 0.01, gaps: 6, dmgDealt: 0.75, dmgTaken: 1.3, lookAt: hero });
  mane.noPearl = true; MUSIC.play('menu');
  S.focus(mane, 1.1);
  yield S.say([[N, 'Back at the treehouse, ManePear wanted to see for himself how good I was.']]);
  yield* spar(S, mane, 3);
  S.hold(true); yield S.walkAll([[hero, clamp(colOf(hero), 170, 190)], [mane, clamp(colOf(hero), 170, 190) + 3]]); hero.dir = 90;
  S.focus(mane, 1.2);
  yield S.say([
    [M_, "You're the worst player I've fought."], [W_, 'Bottom 25%?'], [M_, 'A bottom... well.'],
    [W_, "I just 1v3'd them!"],
    [M_, "They were invis people, bro. They were chungus. It's like you were eating marshmallows. You ate three marshmallows."],
  ]);
  for (let i = 0; i < 10; i++) putWeb(162 + i * 4 + randInt(0, 2), 25 + (i % 3 === 0 ? 1 : 0), mane, 0);
  S.focus({ x: XC(181), y: rowY(28) }, 1); yield S.wait(50);
  SFX.play('splash', { vol: 1 }); clearWebs(true); yield S.wait(50);
  yield S.say([[M_, "Isn't this cool? We clear all the cobwebs."], [M_, 'Making you good is going to be a lot harder than I expected.']]);
  S.focus(null); yield S.fade(1, 0.03);
}
// ---------------------------------------------------------------------------------------------------
// 3: THE STOREHOUSE
// ---------------------------------------------------------------------------------------------------
function* m3a(S) {
  S.world('treehouse', { time: 'dusk' });
  const hero = hero23(S, 90, { dir: -1 }), mane = S.spawn(M_, 85, { team: 2, npc: true, lookAt: hero });
  MUSIC.play('menu'); S.focus(mane, 1.15);
  yield S.card('Chapter 3', 'The Storehouse', 200);
  yield S.say([[N, 'ManePear told me to make the ideal PvP inventory.'], [M_, 'You need to drink these.'], [W_, 'Why?'], [M_, 'It will make sense.']]);
  for (let i = 0; i < 3; i++) { hero.hold = ['i:strength_potion', 'i:speed_potion', 'i:turtle_potion'][i]; SFX.play('drink', { x: hero.x }); yield S.wait(28); }
  hero.hold = null; fxSparkle(hero.x, hero.y, [140, 220, 255], 18);
  yield S.say([[N, 'It never made sense. He just wanted to get rid of them.']]);
  // the five classes, one by one
  S.hold(true); yield S.walkAll([[hero, 97], [mane, 94]]); hero.dir = 90; mane.lookAt = null; mane.dir = 90; mane.faceTo = 1;
  const row = [], line = [
    ['none', 'Class one, the trimless players. Not a fight, just a kill.'], ['copper', 'Copper trims.'],
    ['iron', 'Iron trims. This is where it gets a little serious.'],
    ['gold', 'Gold trim, second to last rank. I have to sit up in my chair a little bit.'],
    ['diamond', 'And diamond trim. The maximum prestige of the mafia.']];
  S.focus({ x: XC(105), y: rowY(27) }, 1.1);
  for (let i = 0; i < 5; i++) { const q = mafiaNpc(line[i][0], 100 + i * 3, { dir: -1 }); popIn(q, 100 + i * 3); q.alpha = 0.85; row.push(q); yield S.say([[M_, line[i][1]]]); }
  for (const q of row) vanish(q);
  mane.lookAt = hero; mane.faceTo = -1; mane.dir = -90; S.focus(hero, 1.2);
  hero.dir = -90; hero.hold = 'i:netherite_chestplate';
  yield S.say([[W_, "This is espresso armor. It's like, sentimental."], [M_, 'Instead of fighting gear? He thinks it\u2019s a Disney movie.']]);
  hero.hold = null;
  yield* goTo(S, "Dinner at ManePear's table", W.table - 3);
  S.hold(true); popIn(mane, W.table + 3); mane.lookAt = hero; hero.dir = 90;
  S.focus({ x: XC(W.table), y: rowY(28) }, 1.25);
  yield S.say([
    [M_, "You have to eat at the guest's house, bro. Please be polite."],
    [W_, "Where do I get items from? The place we raided didn't have god apples."],
    [M_, 'That was the base of the defaults. There is a base out there that has gold-level gear. Higher risk, higher reward.'],
  ]);
  S.focus(null); yield S.fade(1, 0.03);
}
function* m3b(S) {
  S.world('mesa');
  const hero = hero23(S, 84);
  const mane = S.ally(M_, 81, { tier: 'ht1', style: 'diver', kit: null, dmgDealt: 1.3 }); mane.kit = null;
  mane.bot.ai = 'idle'; mane.lookAt = hero;
  const iron = mafiaNpc('iron', 116, { dir: -1, dmgTaken: 0.75, totems: 1, gaps: 4 });
  MUSIC.play('menu'); S.focus(hero, 1);
  yield S.say([[N, 'A storehouse in the mesa. Whatever was in the middle of it was op loot, and an iron trim was guarding it.'], [M_, "You're going to 1v1 the iron trim, and I'm going to get the restocks."]]);
  yield* goTo(S, 'Go into the storehouse', 108);
  vanish(mane); mane.gone = true;
  S.hold(true); S.focus(iron, 1.2); hero.dir = 90; iron.lookAt = hero;
  yield S.say([[W_, 'Hey buddy. So, you got a lot of loot in here.']]);
  S.hold(false); S.focus(null); iron.npc = false; iron.team = 1; iron.always = true; MUSIC.play('boss');
  S.objective('1v1 the iron trim');
  yield S.until(() => !iron.alive);
  S.objective(''); yield S.wait(40);
  mane.gone = false; popIn(mane, clamp(colOf(hero) + 3, 106, 132)); mane.lookAt = hero;
  S.hold(true); S.focus(mane, 1.15);
  yield S.say([[M_, "Life isn't about being easy. Life is about challenges."]]);
  SFX.play('firework', { vol: 1 }); yield S.wait(30);
  yield S.say([[W_, 'I just heard a firework.']]);
  hero.totems = Math.max(hero.totems, 3); hero.gaps = Math.max(hero.gaps, 10); hero.health = hero.maxH; chat('ManePear threw you the restocks', '#ffb347');   // that is what they went to get
  // the rest of the garrison: two golds go for ManePear, the lower ranks for Wemmbu
  const g = [mafia('gold', 150, { gaps: 2, boxes: 0 }), mafia('gold', 153, { gaps: 2, boxes: 0 })], rest = [mafia('none', 147), mafia('copper', 156), mafia('none', 158)]; for (const q of [...g, ...rest]) q.dmgDealt *= 0.72;
  for (const q of g) popIn(q, colOf(q)); let sent = false, t = 0;
  mane.bot.ai = 'fight'; mane.lookAt = null; S.hold(false); S.focus(null); S.objective('Two golds and their squad: help ManePear');
  bubble(hero, "Two golds! This dude's in webs, Mane!", 170); putWeb(colOf(g[0]), 25, hero);
  yield S.until(() => {
    t++;
    if (!sent && (foes().length <= 3 || t > 60 * 40)) { sent = true; for (const c of [160, 161, 162]) { const q = mafia(c === 161 ? 'iron' : 'copper', c); q.dmgDealt *= 0.72; popIn(q, c); } chat('More of them came out from the back', '#c9c9d6'); }
    return sent && foes().length === 0;
  });
  S.objective(''); MUSIC.play('menu'); yield S.wait(50);
  popIn(mane, clamp(colOf(hero) + 3, 106, 160)); mane.bot.ai = 'idle'; mane.lookAt = hero;
  S.hold(true); S.focus(mane, 1.15);
  yield S.say([[W_, 'We just went in guns blazing and killed everyone.']]);
  S.focus(null); yield S.fade(1, 0.04);
}
function openSecret() { for (let r = 25; r <= 29; r++) for (let k = 0; k < 2; k++) { setB(W.secret + k, r, 0); fxDust23(W.secret + k, r); } SFX.play('boxopen', { vol: 1, rate: 0.6 }); }
function fxDust23(c, r) { for (let i = 0; i < 4; i++) addPart({ x: colX(c) + (rnd() - 0.5) * 30, y: rowY(r) + (rnd() - 0.5) * 30, vx: (rnd() - 0.5) * 2, vy: rnd() * 2, tex: 'b:chiseled_deepslate', sub: true, size: 4, life: 24, g: 0.2 }); }
function* m3c(S) {
  S.world('mesa');
  const hero = hero23(S, 156, { gaps: 5 }); hero.wearsDown = true; hero.wearRate = 0.55;
  const mane = S.ally(M_, 153, { tier: 'ht1', style: 'diver', dmgDealt: 1.2 }); mane.kit = null; mane.bot.ai = 'idle'; mane.lookAt = hero;
  MUSIC.play('menu');
  yield* goTo(S, 'Offer a totem at the strange wall', W.secret - 1);
  S.hold(true); popIn(mane, W.secret - 5); hero.dir = 90; hero.hold = 'i:totem_of_undying'; S.focus({ x: XC(W.secret), y: rowY(28) }, 1.2); yield S.wait(40);
  openSecret(); shake(5); yield S.wait(30); hero.hold = null;
  yield* goTo(S, 'Loot the secret room', 176);
  S.hold(true); popIn(mane, 172); hero.dir = -90; SFX.play('boxopen'); fxSparkle(hero.x, hero.y + 20, [190, 160, 255], 26); hero.gaps += 6; hero.totems++;
  S.focus(hero, 1.2);
  yield S.say([[W_, 'Stacks of netherite in here! We should have just looted this first.'], [W_, 'We are rich beyond life, bro.'], [M_, 'Oh my God, there\u2019s so many... There\u2019s a diamond player here.']]);
  // they come in through the front: one diamond, golds and iron. They go out over them.
  const dia = mafia('diamond', 128, { always: true, floorHP: 3, onFloor: p => { p.regenN = 6; p.regenT = 20; }, totems: 0 });
  const crowd = (k, c) => { const q = mafia(k, c, { boxes: 0 }); q.dmgDealt *= 0.32; q.webber *= 0.3; popIn(q, c); return q; };   // many of them at once: each hits softer
  for (const [k, c] of [['gold', 131], ['iron', 134], ['gold', 126], ['copper', 123]]) crowd(k, c);
  popIn(dia, 128); S.focus(dia, 1.1); MUSIC.play('boss');
  yield S.say([[M_, 'Let me fight the diamond player, then you hold them.']]);
  mane.bot.ai = 'fight'; mane.lookAt = null; S.hold(false); S.focus(null);
  S.objective('Hold them while ManePear fights the diamond');
  let t = 0, said = 0;
  yield S.until(() => {
    t++; hero.cd.pearl = Math.max(hero.cd.pearl, 30);
    if (t === 60 * 9) bubble(hero, "I'm out of pearls! I'm literally just bubbling!", 170);
    if (hero.armor < 0.99 && !said) { said = 1; bubble(hero, 'My helmet broke!', 150); }
    if (t % 420 === 0 && foes().length < dirCap(6)) { crowd(pick(['iron', 'gold', 'copper']), 122); }
    return t > 60 * 45;
  });
  if (said) hero.wearRate = 0.2; hero.totems = Math.max(hero.totems, 1); hero.health = Math.max(hero.health, 6);
  bubble(mane, 'Run, run, run!', 200); bubble(hero, "Half my inventory is shulkers, bro, I can't do this!", 200);
  S.objective('Run! Get out of the mesa \u2190'); G.goalC = 56;
  mane.bot.leash = [XC(100), XC(150)];
  t = 0;
  yield S.until(() => {
    t++; if (Math.abs(mane.x - hero.x) > 16 * T32 && t % 60 === 0) { mane.bot.leash = null; popIn(mane, colOf(hero) + 4); }
    if (t % 300 === 0 && foes().length < dirCap(5)) crowd(pick(['gold', 'iron']), Math.min(180, colOf(hero) + 14));
    return hero.x < XC(57);
  });
  endAll(); S.objective(''); G.goalC = null; MUSIC.play('menu');
  S.hold(true); popIn(mane, colOf(hero) + 3); mane.bot.ai = 'idle'; mane.lookAt = hero; hero.dir = 90; regear(hero); S.focus(mane, 1.15);
  yield S.say([
    [M_, 'I just spent 20 minutes tunneling all the way out of the mesa biome.'], [M_, 'I was clapping up that diamond trim.'],
    [M_, 'You may be buns at the game, you may be horrible, you may have no rizz, but after that heist we are rich beyond belief.'],
    [M_, 'Now I can actually train you without worrying about expenses.'],
  ]);
  S.focus(null); yield S.fade(1, 0.03);
}
// ---------------------------------------------------------------------------------------------------
// 4: OP LOOT
// ---------------------------------------------------------------------------------------------------
function* m4a(S) {
  S.world('treehouse');
  const hero = hero23(S, 90, { boxes: 5, dir: -1 }), mane = S.spawn(M_, 86, { team: 2, npc: true, lookAt: hero });
  G.restockOn = true; MUSIC.play('menu'); S.focus(hero, 1.2);
  yield S.card('Chapter 4', 'Op Loot', 200);
  hero.hold = 'i:shulker_box'; SFX.play('boxopen', { x: hero.x });
  yield S.say([
    [N, 'With the loot from the storehouse I made op loot box V1: Strength, Speed, XP bottles, pearls and breeze rods. Twenty-seven of them.'],
    [M_, 'Sentimental box? Are you serious, bro?'],
  ]);
  hero.hold = null;
  yield S.say([[M_, "Dude, we're under attack! I got to run!"]]);
  vanish(mane); yield S.wait(30);
  const atk = mafia('none', 108, { tier: 'ht2', maxH: 10, always: true, gaps: 4, dmgDealt: 0.7, floorHP: 4.5, onFloor: () => { G.flags.known = true; }, webber: 0.01 });
  popIn(atk, 108); MUSIC.play('boss'); S.hold(false); S.focus(null);
  S.objective('An invisible attacker!');
  toast('Op loot box: ' + K('orbital') + ' places a shulker box and restocks totems, apples, cobwebs and Speed. Do it with some space, a hit interrupts it.', 7000);
  let t = 0; yield S.until(() => ++t > 60 * 90 || G.flags.known);
  S.objective(''); MUSIC.play('menu'); const c0 = colOf(atk); vanish(atk); mane.gone = false; popIn(mane, clamp(c0, 60, 205)); mane.lookAt = hero;
  S.hold(true); hero.dir = mane.x > hero.x ? 90 : -90; S.focus(mane, 1.2); hero.health = hero.maxH;
  yield S.say([
    [W_, "I knew it's you, bro. No one else does that axe thing."],
    [M_, 'Fight without honor.'],
    [M_, "If you're stuck in the web, you probably just want to pearl out. You have infinite."],
    [M_, "Your play style sucks. You're not good, and we got a lot of work to do."],
  ]);
  hero.hold = 'i:speed_potion'; SFX.play('drink'); yield S.wait(35); hero.hold = null; hero.spd = 1.18; hero.speedT = 60 * 480; fxSparkle(hero.x, hero.y, [90, 220, 255], 22);
  yield S.say([[W_, "I can move faster. It's easier for me to dodge webs."], [M_, "And inventory space isn't an issue anymore."]]);
  toast('Speed II: you move faster while it lasts. An op loot box refreshes it.', 4000);
  S.focus(null); yield S.fade(1, 0.03);
}
function* m4b(S) {
  S.world('treehouse');
  const hero = hero23(S, 174, { boxes: 5, spd: 1.18 }), mane = S.spawn(M_, 184, { team: 2, npc: true, tier: 'ht1', webber: 0.012, gaps: 6, dmgDealt: 0.8, dmgTaken: 1.3, spd: 1.18, lookAt: hero });
  G.restockOn = true; mane.noPearl = true; MUSIC.play('menu');
  // "fight without honor": he is still talking when the fight starts
  mane.npc = false; mane.team = 1; mane.actor = true; mane.maxH = 10; let hitAt = 0;
  S.objective('Fight without honor: hit ManePear while he is still talking'); G.goalC = 182;
  const talk = ['Honor does not matter.', 'The winner of the fight is whoever wins the fight...', '...not whoever fought with honor.']; let t = 0;
  mane.floorHP = 0.5;
  yield S.until(() => { if (t % 170 === 0) bubble(mane, talk[Math.min(2, t / 170)], 160); t++; if (mane.health < mane.maxH - 0.1) hitAt = 1; return hitAt || t > 60 * 60; });
  G.goalC = null; mane.actor = false; mane.health = mane.maxH;
  yield* spar(S, mane, 3);
  S.hold(true); yield S.walkAll([[hero, clamp(colOf(hero), 170, 190)], [mane, clamp(colOf(hero), 170, 190) + 3]]); hero.dir = 90; clearWebs(true); S.focus(mane, 1.2);
  yield S.say([[M_, 'The second you got the advantage, you played super aggressive. But you were nervous.']]);
  yield S.fade(1, 0.04);
  WORLDS.treehouse({ time: 'dusk' }); clearWebs();
  placeFighter(hero, XC(W.table - 3), groundTop(W.table - 3)); placeFighter(mane, XC(W.table + 3), groundTop(W.table + 3)); hero.dir = 90; mane.lookAt = hero;
  S.focus({ x: XC(W.table), y: rowY(28) }, 1.25); G.cam.init = false;
  yield S.fade(0, 0.04);
  yield S.say([
    [M_, 'Me and Flame played a lot together. I used to be a lot worse than him. He\u2019s associated with the mafia. I don\u2019t really care enough to go into it.'],
    [M_, 'Fight gold trims. Gold players don\u2019t travel alone.'],
    [M_, 'Iron can carry wind charges and god apples. Gold carries restocks. Diamond carries maces.'],
    [W_, 'If they carry restocks, they need shulker boxes. So what if I camp a shulker farm?'],
    [W_, 'Do you think I\u2019m the level of a gold player?'],
    [M_, "You know what, you're going to find out today."],
  ]);
  S.focus(null); yield S.fade(1, 0.03);
}
// ---------------------------------------------------------------------------------------------------
// 5: THE SHULKER FARM (alone)
// ---------------------------------------------------------------------------------------------------
function goldDuel(S, g, name) {
  g.always = true; g.npc = false; g.team = 1; g.lookAt = null; G.boss = { p: g, name }; MUSIC.play('boss');
  return S.until(() => !g.alive);
}
function* m5a(S) {
  S.world('shulkerfarm');
  const hero = hero23(S, 90, { boxes: 5, spd: 1.18, gaps: 5 }); G.restockOn = true; MUSIC.play('menu');
  S.focus({ x: XC(124), y: rowY(36) }, 0.8);
  yield S.card('Chapter 5', 'The Shulker Farm', 200);
  yield S.say([[N, 'Gold players restock from shulker boxes, and shulker boxes come from shulker farms. So I found one, and I waited.']]);
  yield* goTo(S, 'Hide in the shulker farm', 112);
  hero.invis = true; yield S.wait(90);
  const g1 = mafiaNpc('gold', 160, { dir: -1, boxes: 2, dmgTaken: 1, totems: 1 }); popIn(g1, 160);
  S.hold(true); S.focus(g1, 1.1); yield S.walkAll([[g1, 130]]); hero.invis = false; hero.dir = 90;
  yield S.say([[W_, "Let's take this to a different location, my friend."]]);
  S.hold(false); S.focus(null); S.objective('Beat the gold trim');
  toast('Golds restock from shulker boxes when they are low. Web them or hit them before the box closes.', 5000);
  yield goldDuel(S, g1, 'Gold trim I');
  G.boss = null; S.objective(''); yield S.wait(60);
  S.hold(true); S.focus(hero, 1.2);
  yield S.say([[N, 'He was slightly better than me. The only reason I won was the op loot boxes.']]);
  hero.health = hero.maxH; hero.boxes = Math.max(hero.boxes, 4); hero.gaps = Math.max(hero.gaps, 10); hero.totems = Math.max(hero.totems, 3);
  S.hold(false); S.focus(null); S.objective('Wait for the next one', 8); yield S.wait(60 * 5); S.objective('');
  const s = hero.x > XC(124) ? 1 : -1, g2 = mafiaNpc('gold', clamp(colOf(hero) + s * 17, 84, 164), { boxes: 2, dmgTaken: 1, totems: 1, webber: 0.008 }); popIn(g2, colOf(g2)); g2.lookAt = hero;
  bubble(hero, 'Bro, we can share. 50/50, come on.', 170); S.objective('Beat the second gold trim');
  yield goldDuel(S, g2, 'Gold trim II');
  G.boss = null; S.objective(''); yield S.wait(50);
  S.hold(true); S.focus(hero, 1.2);
  yield S.say([[W_, 'You guys always look so funny when your helmets pop. Like little gremlins without the helmet.']]);
  S.focus(null); yield S.fade(1, 0.04);
}
function* m5b(S) {
  S.world('shulkerfarm');
  const hero = hero23(S, 118, { boxes: 5, spd: 1.18, gaps: 5 }); G.restockOn = true; MUSIC.play('menu');
  yield S.say([[W_, 'That was two and a half hours of Minecraft gameplay.']]);
  S.objective('Wait for the third'); yield S.wait(60 * 3);
  const g3 = mafiaNpc('gold', 142, { boxes: 3, tier: 'lt2', dmgTaken: 1, totems: 1, webber: 0.01, gaps: 5 }); popIn(g3, 142); g3.lookAt = hero;
  S.objective('Beat the third gold trim');
  yield goldDuel(S, g3, 'Gold trim III');
  G.boss = null; S.objective(''); MUSIC.play('menu'); yield S.wait(60);
  yield* goTo(S, 'Take the diamond blocks', W.dia);
  S.hold(true); S.focus(hero, 1.25); hero.hold = 'i:netherite_chestplate'; SFX.play('orb', { vol: 1 }); fxSparkle(hero.x, hero.y, [120, 240, 240], 30);
  yield S.say([[N, 'Thirty-nine diamond blocks. And three gold-trimmed chestplates to bring back to ManePear.']]);
  hero.hold = null; S.focus(null); yield S.fade(1, 0.03);
}
// ---------------------------------------------------------------------------------------------------
// 6: BRANCH OUT YOUR WINGS
// ---------------------------------------------------------------------------------------------------
function* m6a(S) {
  S.world('treehouse', { branch: true });
  const b = W.branch, hero = hero23(S, 126, { boxes: 4, spd: 1.18 }), mane = S.spawn(M_, 130, { team: 2, npc: true, tier: 'ht1', webber: 0.012, gaps: 6, dmgDealt: 0.8, dmgTaken: 1.3, spd: 1.18, lookAt: hero });
  mane.noPearl = true; G.restockOn = true; MUSIC.play('menu'); S.focus(mane, 1.15);
  yield S.card('Chapter 6', 'Branch Out Your Wings', 200);
  yield S.say([
    [M_, 'Yo, these are real. This is impressive, bro. Only a few players could come back with three gold chestplates and not have died.'],
    [M_, "So I'm proud of you, bro."],
    [W_, "You think I'm able to take a diamond player?"], [M_, 'Are you joking? No.'],
    [M_, 'They use god apples as regular gaps. The worst diamond player will break all of your armor, then beat you to death with XP.'],
    [M_, "My play style is super aggressive. Flame plays to survive. ClownPierce adapts. There's nothing unique about you."],
    [M_, "It's okay to lose physically. It's never okay to lose mentally."],
  ]);
  S.hold(true); yield S.walkAll([[mane, 150], [hero, 144]]); hero.dir = 90;
  const back = p => { if (p.alive && p.grounded && p.y < rowY(b.r - 8)) popIn(p, clamp(colOf(p), b.c0 + 4, b.c1 - 6)); };
  yield* spar(S, mane, 3, { tick: () => { back(hero); back(mane); mane.x = clamp(mane.x, XC(b.c0 - 16), XC(b.c1 - 1)); } });
  S.hold(true); if (hero.y < rowY(b.r - 4)) popIn(hero, 146); popIn(mane, clamp(colOf(hero) + 3, b.c0, b.c1 - 2)); hero.dir = 90; S.focus(mane, 1.2);
  yield S.say([
    [M_, 'Oh, you have improved, bro.'],
    [M_, "You want to know why I took you to the branch? It's time for you to branch out your wings and fly to a diamond player."],
    [M_, 'I need you to offhand your totem.'], [W_, "You're going to mace me."], [M_, 'No.'],
  ]);
  // the first dive misses, the second one doesn't
  mane.hold = 'i:mace'; hero.totems = Math.max(2, hero.totems); hero.hold = 'i:totem_of_undying';
  for (const miss of [true, false]) {
    placeFighter(mane, hero.x + (miss ? 58 : 4), hero.y - CFG.halfH + 9 * T32); SFX.play('wind', { x: mane.x }); fxWind(mane.x, mane.y - 40);
    yield S.until(() => mane.grounded || mane.y - hero.y < 1.2 * T32);
    if (miss) { SFX.play('sweep', { vol: 0.8 }); fxDust23(colOf(mane), 72); yield S.wait(50); }
    else { fxSmash(hero, 9); SFX.play('smashheavy', { vol: 1 }); shake(10); popTotem(hero); mane.vy = 9; yield S.wait(70); }
  }
  mane.hold = null; hero.hold = null; popIn(mane, clamp(colOf(hero) + 3, b.c0, b.c1 - 1)); mane.lookAt = hero;
  yield S.say([[M_, 'There you go. I believe in you.']]);
  S.focus(null); toast(K('wind') + ' throws you up, ' + K('jump') + ' in the air opens your elytra, ' + K('rocket') + ' for a firework', 4500);
  yield* goTo(S, 'Fly off the branch', b.c1 + 12, 2);
  yield S.fade(1, 0.04);
}
function* m6b(S) {
  S.world('ice');
  const hero = hero23(S, 14, { rockets: 6 });
  const arcn = S.spawn('Arcn', 106, { team: 2, npc: true, lookAt: hero }), lop = S.spawn('loppezz', 110, { team: 2, npc: true, lookAt: hero }), let_ = S.spawn('LettuceK', 103, { team: 2, npc: true, lookAt: hero });
  MUSIC.play('sad'); S.focus(hero, 0.95);
  yield S.say([
    [W_, "I'm now realizing that I have no idea where I'm going."],
    [W_, "No one's at spawn, because why would anyone ever be at spawn?"],
    [N, 'I flew for hours. And then I found an ice mountain, with lights inside it.'],
  ]);
  yield* goTo(S, 'Look inside the ice mountain', 96);
  S.hold(true); yield S.walkAll([[arcn, 101], [lop, 103], [let_, 105], [hero, 97]], true); hero.dir = 90;
  S.focus(arcn, 1.2);
  yield S.say([
    ['Arcn', "No, no, no, you're out. Get out!"], ['loppezz', 'You seriously have the gall to come in here after what you did?'],
    [W_, 'Do you know where the invis mafia people are?'],
    ['Arcn', 'Do you remember? You left us to die. Get out of here.'],
    [W_, 'Okay, I get the message. There\u2019s a big misinterpretation of events here.'],
  ]);
  arcn.walkTo = XC(98); yield* goTo(S, 'Leave the mountain', 60);
  yield S.fade(1, 0.03);
}
