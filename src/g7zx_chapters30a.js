// ===================================================================================================
// EPISODE 30: THE EGGCHAN EMPIRE (dialogue condensed from the episode's transcript, checked against the wiki's plot summary;
// the automatic captions' names are corrected: "maze" = mace, "Arin/Arcane" = Arcn, "horse" = Horace_Altman, "pangy" = Pangi, "Theo Bal" = TheobaldTheBird)
// ===================================================================================================
const E_ = 'eggchan', SP_ = 'Spongs', WA_ = 'Wato1876', PA_ = 'Pangi', LO_ = 'loppezz30', AR_ = 'Arcn30', DI_ = 'Dione4k', JA_ = 'Jaden30';
// Wemmbu in this episode: Gambit (Fire Aspect II, a small Wind Burst), full netherite that wears out, bottles of enchanting. fight: the armor is visible
function hero30(S, c, o) {
  o = o || {}; const h = S.hero(c, Object.assign({ webs: 32, totems: 1, gaps: 5, rockets: 4, dir: 1 }, o));
  h.bounce = 12.5; h.fireAspect = true; h.xp = o.xp != null ? o.xp : null; if (o.fight) h.dressKey = 'Wemmbu';
  if (o.xp != null || o.fight) { h.xp = o.xp || 0; setGear(h, o.mat || 'netherite', o.dur); h.wearRate = o.wearRate || 1; } return h;
}
const later = (n, fn) => setTimeout23(n, fn);
const giveXP = (h, n, quiet) => { h.xp = (h.xp || 0) + n; SFX.play('levelup', { vol: 0.5, rate: 1.4 }); fxOrbs(h, 10); if (!quiet) G.floats.push({ x: h.x, y: h.y + 60, v: 0, label: '+' + n + ' XP bottles', t: 0, col: '#b9ff7a', icon: 'i:experience_bottle' }); };
// walk up, face each other, talk
function* meet(S, who, heroC, lines, z) { const h = G.hero; S.hold(true); if (heroC != null) yield S.walkAll([[h, heroC]]); h.dir = who.x > h.x ? 90 : -90; if (who.npc) who.lookAt = h; S.focus({ x: (h.x + who.x) / 2, y: h.y + 14 }, z || 1.25); yield S.say(lines); }
// open (use, break, place) n of the marked things
function* use30(S, text, need, o) {
  o = o || {}; let last = -1; S.hold(false); if (!o.keepFocus) S.focus(null); if (need == null) need = G.loot.filter(q => !q.open && !q.off).length; const k0 = G.loot.filter(q => q.open).length;
  yield S.until(() => {
    const h = G.hero, k = G.loot.filter(q => q.open).length - k0; if (h.refly && h.grounded && h.rockets < h.refly) h.rockets = h.refly;   // places you can only fly to: never out of rockets
    if (k !== last) { last = k; S.objective(text + (need > 1 ? ' (' + Math.min(k, need) + '/' + need + ')' : '')); }
    let b = null, bd = 1e9; for (const q of G.loot) if (!q.open && !q.off) { const d = Math.abs(q.x - h.x); if (d < bd) { bd = d; b = q; } } G.goalC = b ? b.c : null; return k >= need || (o.stop && o.stop()) || (!o.chain && !G.loot.some(q => !q.open && !q.off));
  });
  S.objective(''); G.goalC = null; yield S.wait(o.after != null ? o.after : 30);
}
const dust = (c, r, tex, n) => { for (let i = 0; i < (n || 6); i++) addPart({ x: colX(c) + (rnd() - 0.5) * 30, y: rowY(r) + (rnd() - 0.5) * 30, vx: (rnd() - 0.5) * 2.5, vy: 1 + rnd() * 2.5, tex: 'b:' + tex, sub: true, size: 4, life: 26, g: 0.22 }); };
const gone30 = q => { q.gone = true; };
// a fighter who is not in the fight any more
function stand(p) { calm(p); p.actor = false; p.shield && (p.shield.up = false); p.burnT = 0; p.health = p.maxH; p.floorHP = 0; }
function fleeUp(p, x) { p.npc = true; p.team = 2; p.vy = 15; p.grounded = false; p.kvx = (x || 1) * 7; SFX.play('wind', { x: p.x }); fxWind(p.x, p.y - 40); later(34, () => vanish(p)); }

// ---------------------------------------------------------------------------------------------------
// 1: FLATTEN THE LAND
// ---------------------------------------------------------------------------------------------------
function* e1a(S) {
  // the cold open: what is left of it
  S.world('egg', { st: 5, time: 'dusk' }); const cam = hero30(S, 70); cam.gone = true; G.hideHud = true; MUSIC.play('sad'); S.focus({ x: XC(112), y: rowY(80) }, 0.42);
  yield S.wait(50); for (const [c, d] of [[78, 10], [100, 60], [152, 90], [170, 130]]) later(d, () => { explode(XC(c), rowY(27), { power: 5, breaks: false, mult: 0 }); });
  yield S.say([[N, 'This is my Minecraft empire.'], [N, 'Or at least it was, until it got blown up. Like most things on our server do.']]);
  yield S.fade(1, 0.05);
  resetSceneKeepScript(); S.world('egg', { st: 0 }); G.fade = 1;
  const hero = hero30(S, 101, { dir: 1 }), egg = S.spawn(E_, 105, { team: 2, npc: true, lookAt: hero }); MUSIC.play('menu'); S.focus({ x: XC(108), y: rowY(56) }, 0.5);
  yield S.fade(0, 0.04);
  yield S.card('Chapter 1', 'Flatten the Land', 220);
  yield S.say([
    [N, 'There have been a few civilizations that managed to stick around for more than a day. My friend Egg and I were nomads. We had never had a real home.'],
    [N, "So we decided to create one of our own, where ManePear's treehouse used to be."],
  ]);
  S.focus(egg, 1.2);
  yield S.say([[E_, 'First we flatten the land. Then a group storage area, and houses for our future citizens.'], [W_, 'What citizens?'], [E_, 'Our future ones.']]);
  // rubble: what fell out of the tree
  const spots = [[92, 2], [98, 3], [111, 4], [118, 3], [124, 2], [129, 2]];
  for (const [c, w] of spots) { for (let k = 0; k < w; k++) for (let r = 25; r <= 25 + (k % 2 ? 0 : 1); r++) setB(c + k, r, sPick(['jungle_log', 'coarse_dirt', 'stripped_dark_oak_log', 'dirt'])); addLoot(c + (w - 1) / 2, null, { label: 'clear', rad: 2.6, h: 2, y: groundTop(c), snd: 'dig', on: q => { gone30(q); for (let k = 0; k < w; k++) for (let r = 25; r <= 27; r++) if (W.grid[idx(c + k, r)]) { dust(c + k, r, BL[W.grid[idx(c + k, r)]].name); setB(c + k, r, 0); } shake(3); } }); }
  toast(G.touch ? 'Push the joystick to move, up to jump' : K('left') + ' / ' + K('right') + ' to move, ' + K('jump') + ' to jump. Stand next to a marker and press ' + K('use'), 5500);
  yield* use30(S, 'Flatten the land: clear the rubble', 6);
  yield S.fade(1, 0.05); WORLDS.egg({ st: 1 }); placeFighter(hero, XC(98), groundTop(98)); placeFighter(egg, XC(102), groundTop(102)); hero.dir = 90; G.cam.init = false; S.focus({ x: XC(100), y: rowY(30) }, 0.95); yield S.fade(0, 0.04);
  S.hold(true);
  yield S.say([[N, 'But just having a bunch of players living in one area would not be strong enough to survive this server. We needed an actual plan.']]);
  S.focus(egg, 1.25);
  yield S.say([
    [E_, "I've studied empires that rise and fall on this server. The most common factor for their success is that the leader provides some sort of resource that everyone really wants."],
    [N, 'Egg was right. If we had an item that every player wanted, we could use it to grow our empire, and therefore survive.'],
    [W_, 'I figured it out.'], [E_, "What's your idea?"],
  ]);
  hero.hold = 'i:experience_bottle'; SFX.play('orb', { vol: 0.8 }); fxOrbs(hero, 12); S.focus(hero, 1.45);
  yield S.say([
    [W_, 'Bottles of enchanting.'], [N, 'It was pure genius.'],
    [N, "In 95% of normal gameplay they're pretty much useless. But in long fights the loser is usually decided by whose armor breaks first. With Mending, you repair it with bottles of enchanting."],
  ]);
  hero.hold = null; S.focus({ x: (hero.x + egg.x) / 2, y: hero.y + 10 }, 1.3); egg.hold = 'i:netherite_sword'; for (let i = 0; i < 3; i++) { egg.swing = 18; hero.hurtT = 0; SFX.play('hurt', { x: hero.x }); yield S.wait(20); } egg.hold = null;
  hero.xp = 96; setGear(hero, 'netherite', [0.22, 0.4, 0.31, 0.14]);
  yield S.say([[E_, 'Okay. Show me.']]);
  S.hold(false); S.focus(null); S.objective('Mend your armor: hold ' + K('xp')); toast('Every hit wears your armor down. ' + K('xp') + ' throws XP bottles that repair the worst piece first. A broken piece is gone for good.', 7000);
  let t = 0; yield S.until(() => { t++; return hero.gear.d.every(d => d > 0.93) || t > 60 * 60; });
  S.objective(''); yield S.wait(30);
  yield* meet(S, egg, null, [
    [W_, 'And all the villagers disappeared. There is no way to make new ones anymore.'], [E_, "So it's a finite resource."],
    [W_, "And most players don't realize that. So we could just... take some."], [E_, 'Okay. We need farms, and we need XP.'],
  ]);
  S.focus(null); yield S.fade(1, 0.03);
}
// ---------------------------------------------------------------------------------------------------
// 2: YOU'RE BEING ROBBED
// ---------------------------------------------------------------------------------------------------
function* e2a(S) {
  S.world('raid'); const hero = hero30(S, 26, { xp: 192 }), egg = S.ally(E_, 23); egg.bot.ai = 'fight';
  const guy = S.spawn('Homeowner', 53, { team: 2, npc: true, dir: -1, skin: dress('eyedunno_ep30', 'iron') }); MUSIC.play('menu'); S.focus(hero, 1);
  yield S.card('Chapter 2', "You're Being Robbed", 200);
  yield S.say([[N, 'So we began searching the server for players to steal from. Not many of them knew the real value of XP bottles.']]);
  for (const c of [45, 59]) addLoot(c, 'x:chest', { off: true, label: 'open' });
  later(200, () => { if (guy.npc) { guy.hold = 'i:experience_bottle'; SFX.play('splash', { x: guy.x }); fxOrbs(guy, 8); } });
  yield* goTo(S, 'There is somebody in that cabin', 49);
  guy.hold = null;
  yield* meet(S, guy, 49, [
    [W_, "Okay, you're being robbed. I just heard you splashing XP. Drop your XP."], ['Homeowner', "I don't have any, though."],
    [W_, 'What? I literally just heard it two seconds ago.'], ['Homeowner', 'Bro, if I had more XP, I would.'],
    [W_, "You have iron armor. I'm going to kill you if you don't."], ['Homeowner', "There's more in this chest! Calm down!"],
  ]);
  G.loot[0].off = G.loot[1].off = false; G.loot[0].on = () => { bubble(hero, 'Dirt. And a boat.', 130); }; G.loot[1].on = () => { giveXP(hero, 42); bubble(guy, 'Okay! Okay, take it!', 140); };
  yield* use30(S, 'Search his chests', 2);
  guy.dir = 90; bubble(guy, "I'm going to remember this!", 160); hero.gaps += 2;
  // the ender chests
  const ec = [95, 99, 103, 107, 111, 115]; let n = 0; const QUIP = ["There's just ender chests.", "There's tons of ender chests.", 'Everyone sees their own stuff in those, dude.'];
  for (const c of ec) addLoot(c, 'x:ender_chest', { label: 'open', keep: true, on: () => { bubble(n % 2 ? hero : egg, QUIP[Math.min(2, n)], 170); n++; } });
  yield* goTo(S, 'Look for the next base', 94);
  yield* use30(S, 'Find something you can actually steal', 2);
  for (const q of G.loot) q.off = true;
  setB(119, 25, 'oak_trapdoor', 'deco'); addLoot(119, null, { label: 'open the trapdoor', y: groundTop(119), snd: 'dig', on: gone30 });
  bubble(egg, "Oh wait, there's an inconspicuous trapdoor here.", 200);
  yield* use30(S, 'Check the trapdoor', 1); setB(119, 25, 0, 'deco');
  addLoot(141, 'b:beacon', { label: 'take the beacon', on: q => { gone30(q); W.beams = []; } }); beams([141], 14);
  toast('Old cobwebs: your sword cuts them', 3000);
  yield* use30(S, 'Go down and look around', 1);
  yield* meet(S, egg, null, [[W_, 'Cobwebs... It looks like there was a fight here. Oh, I think I found what the fight was over. A free beacon!'], [E_, "This is a civilization's beacon."], [W_, "Not anymore. Okay, there's no more civilization here."]]);
  S.hold(false); S.focus(null);
  const sh = [[187, 'b:shulker_box', () => { bubble(egg, 'I found shulkers!', 140); }], [192, 'x:chest', () => { hero.gaps += 3; bubble(hero, 'Okay. Tons of invis pots.', 160); }], [197, 'b:shulker_box', () => { giveXP(hero, 46); bubble(hero, '46 XP. 46 XP!', 150); }], [202, 'x:chest', () => { giveXP(hero, 40); }]];
  for (const [c, tex, on] of sh) addLoot(c, tex, { label: 'open', on });
  yield* goTo(S, 'Oh wait, I see something: a base in that hill', 183);
  yield* use30(S, 'Take everything that helps', 4);
  S.hold(true); S.focus(hero, 1.2); yield S.say([[N, 'However, not every base we raided was completely abandoned.']]);
  S.focus(null); yield S.fade(1, 0.04);
}
function* e2b(S) {
  S.world('spongs'); const hero = hero30(S, 96, { xp: 320, fight: true }), egg = S.spawn(E_, 90, { team: 2, npc: true, lookAt: hero });
  const sp = S.spawn(SP_, 129, { team: 2, npc: true, dir: -1, skin: dress('Spongs_ep30', 'diamond'), tier: 'ht3', gaps: 5, totems: 3, dmgDealt: 0.78, dmgTaken: 0.72 }); MUSIC.play('menu');
  yield* goTo(S, "There's a guy here", 124);
  yield* meet(S, sp, 125, [[W_, "There's a guy here. Okay, you have any XP bottles?"], [SP_, 'No.'], [W_, 'You are broke, bro.'], [SP_, 'Those are mine, so you can leave those alone.']]);
  addLoot(131, null, { label: 'look in the barrel', y: groundTop(131), snd: 'chest', on: q => { gone30(q); giveXP(hero, 64); } });
  yield* use30(S, 'Check the barrel behind him', 1);
  yield* meet(S, sp, null, [[W_, 'Oh, you liar! You do have XP!'], [SP_, "Okay, okay. Don't take my horse armor, it's important."]]);
  sp.hold = 'i:strength_potion'; SFX.play('drink', { x: sp.x }); yield S.wait(36); sp.hold = null; fxSparkle(sp.x, sp.y, [255, 200, 40], 22); chat('Spongs drank a Potion of Strength', '#ffc700');
  yield S.say([[W_, 'Are you... are you trying to kill me?'], [SP_, 'Give me my XP back.'], [N, "The player I had just robbed started attacking me. I wasn't very concerned."]]);
  sp.npc = false; sp.team = 1; sp.always = true; sp.lookAt = null; giveShield(sp, 'x:shield'); let over = false, pops = 0; sp.onPop = () => { pops++; bubble(pops === 1 ? sp : hero, pops === 1 ? 'Um. So you have the mace.' : pops === 2 ? "This is not going to go well for you, bro." : "You don't have any totems left. You're going to die.", 180); if (pops >= 3) sp.floorHP = 2; };
  sp.onFloor = () => { if (pops >= 3) over = true; }; S.hold(false); S.focus(null); MUSIC.play('boss'); G.boss = { p: sp, name: 'Spongs' }; S.objective('Fight Spongs');
  toast('He has a shield: a mace smash from above breaks through it. ' + K('wind') + ' launches you up, ' + K('s1') + ' is the mace.', 6000);
  let t = 0; yield S.until(() => { t++; if (t === 60 * 14) bubble(hero, "What's this junk in my inventory?", 160); return over || !sp.alive || t > 60 * 170; });
  G.boss = null; stand(sp); hero.health = Math.max(hero.health, 6); S.objective(''); MUSIC.play('menu'); yield S.wait(40);
  S.hold(true); popIn(sp, clamp(colOf(hero) + 3, 104, 172));
  yield* meet(S, sp, null, [[W_, 'Oh my God, just give the XP. Give the XP, dude.'], [SP_, 'Okay! Okay.']]);
  giveXP(hero, 256); yield S.wait(40);
  yield S.say([[W_, "Thank you. See, how hard was that? I'm going to need those boots, too."], [SP_, 'You broke my boots.'], [W_, 'Okay, thank you. All right, bye-bye.'], [SP_, 'Sorry, my bad. I seen red, bro. I\u2019m sorry.']]);
  popIn(egg, clamp(colOf(hero) - 3, 90, 170)); egg.lookAt = hero; hero.dir = -90; S.focus(egg, 1.2);
  yield S.say([[E_, "We got to go back to base. I'm almost out of rockets."], [N, 'We had stolen an additional five stacks, putting our reserves up to eight. It takes just over a stack to repair a full set, so that was a pretty good amount of wealth.']]);
  S.focus(null); yield S.fade(1, 0.03);
}
// ---------------------------------------------------------------------------------------------------
// 3: INFESTATION
// ---------------------------------------------------------------------------------------------------
function* e3a(S) {
  S.world('egg', { st: 1 }); const hero = hero30(S, 146, { xp: 512 }), egg = S.spawn(E_, 150, { team: 2, npc: true, lookAt: hero }); MUSIC.play('menu'); S.focus(egg, 1.2);
  yield S.card('Chapter 3', 'Infestation', 200);
  yield S.say([
    [W_, 'What do we even do with this XP?'], [E_, "We hoard it. After that, people are going to want to join us. We're going to need some sort of logistics. Supply management."],
    [W_, 'This is doing too much, bro.'], [N, "I didn't 100% understand what Egg was talking about. But before our first member, we needed fireworks, so we could fly around the server more. That means sugar cane, and gunpowder."],
  ]);
  for (let c = 162; c <= 176; c++) { const w = (c - 162) % 4 === 3; setB(c, 25, 0, 'deco'); if (w) { setB(c, 24, 0); setB(c, 23, 'mud'); setB(c, 24, 'water', 'deco'); } else setB(c, 24, 'sand'); }
  let n = 0; for (const c of [163, 165, 167, 169, 172, 174]) addLoot(c, null, { label: 'plant', y: groundTop(c), snd: 'dig', on: q => { gone30(q); for (const k of [0, c % 2 ? 1 : -1]) if (BL[W.grid[idx(c + k, 24)]].name === 'sand') for (let r = 25; r <= 26; r++) setB(c + k, r, 'sugar_cane', 'deco'); dust(c, 25, 'sand', 5); if (++n === 2) { popIn(egg, 160); bubble(egg, 'Wait, where are you putting it? Put it in, like, an organized manner. So people can actually farm it.', 260); } if (n === 4) bubble(hero, 'Uh... okay.', 120); } });
  yield* use30(S, 'Plant the sugar cane farm', 6);
  popIn(egg, 180); let L = 0; const spot = () => addLoot(187, null, { label: 'build a layer', y: groundTop(187), snd: 'dig', on: q => { gone30(q); L++; creeperFarm(182, L); G.props = G.props.slice(-1); shake(2); for (let i = 0; i < 6; i++) dust(182 + i * 2, 26 + L * 4, 'cobblestone', 3); if (L === 2) bubble(egg, 'Why are you using cobble? The whole thing here is dirt, dude.', 220); if (L === 3) bubble(hero, 'What, am I not supposed to use cobble?', 200); if (L < 4) later(34, spot); } });
  spot(); yield* use30(S, 'Build the gunpowder farm', 4, { chain: true });
  S.hold(true); yield* meet(S, egg, 184, [[W_, "I've honestly not had much experience with gunpowder farms. We'll see how much this produces."], [N, 'What we didn\u2019t realize was that threats to our empire were lurking far closer than we thought.']]);
  const rats = [134, 138, 141, 150, 154].map((c, i) => pirate(c, { team: 2, npc: true, dir: 1, who: ['R4trick', 'lezy', 'Nezoshoki', 'F1nlo', 'Pro4D'][i] })); S.focus({ x: XC(144), y: rowY(28) }, 0.95); yield S.wait(80);
  yield S.say([[E_, 'I think we have an infestation.'], [W_, 'What?']]); S.focus(null); yield S.fade(1, 0.05);
}
function* e3b(S) {
  S.world('egg', { st: 2 }); const hero = hero30(S, 158, { xp: 0, fight: true, dir: -1, gaps: 6 }), egg = S.spawn(E_, 161, { team: 2, npc: true, dir: -1 }); MUSIC.play('menu');
  const boss = S.spawn('Homeowner', 150, { team: 2, npc: true, dir: 1, skin: dress('eyedunno_ep30', 'iron'), tier: 'lt4', gaps: 2, dmgDealt: 0.7, armor: 0.7 });
  const crew = ['R4trick', 'lezy', 'Nezoshoki', 'Pro4D'].map((who, i) => pirate(146 - i * 3, { team: 2, npc: true, dir: 1, who, totems: 1, gaps: 3 })); S.focus({ x: XC(152), y: rowY(28) }, 1);
  yield* meet(S, boss, 153, [
    [W_, "Uh, hello, mate? Oh, there's someone here."], ['Homeowner', "Oh, it's you! You were the XP farm!"], [W_, 'Um... yeah.'], ['Homeowner', "I'm not forgiving you for stealing my XP, by the way."],
    [W_, "Okay, so why are we just going through all my stuff and taking it? What do we expect to happen here?"], ['Homeowner', "Listen, I brought friends. It's a 6v1. Give us all your netherite right now."],
    [W_, "Okay, so there's only five people here."], [N, 'They only had diamond and I had netherite, but I had no XP and no potions on me. The smartest way out of this was to bluff.'],
    [W_, 'This has got to be the most unintimidating sight I\u2019ve ever seen.'], ['Homeowner', "That's not nice."], [W_, 'One chance. Give me everything you stole and get out of here.'], ['Homeowner', '...All right. Kill him.'], [W_, 'We got a problem.'],
  ], 1.05);
  for (const q of [boss, ...crew]) { q.npc = false; q.team = 1; q.lookAt = null; } giveShield(boss); boss.floorHP = 1.5; let ran = false; boss.onFloor = p => { p.regenN = 6; p.regenT = 20; p.invuln = 60; };
  popIn(egg, 176); S.hold(false); S.focus(null); MUSIC.play('boss'); S.objective('Kill the thieves'); toast('Blue shields with a skull. They block your sword from the front: stun them with a smash.', 5500);
  const L = [[boss, "Don't let him mace you!"], [crew[1], 'Watch out for the mace! Oh no.'], [hero, 'Your mic is so cooked. Like, where did you buy this?'], [crew[3], 'He\u2019s low! He\u2019s low!'], [hero, 'I am not low. How do you keep getting this impression?'], [hero, 'Oh, you guys give me pearls. How kind.']];
  let t = 0, k = 0, gave = false;
  yield S.until(() => {
    t++; if (t % 420 === 200 && k < L.length) { const [w, x] = L[k++]; if (w.alive && !w.gone) bubble(w, x, 170); }
    if (!gave && (t > 60 * 22 || Math.min(...hero.gear.d) < 0.42)) { gave = true; hero.xp = 512; SFX.play('levelup', { vol: 0.8 }); bubble(egg, 'Take the reserves! Just... not all of it!', 220); chat('eggchan threw you the XP reserves: 8 stacks', '#b9ff7a'); toast('Hold ' + K('xp') + ' to mend. This is the whole empire\u2019s money: spend as little as you can.', 5000); }
    const left = foes().filter(q => q !== boss).length; if (!left && !ran) { ran = true; bubble(boss, 'Maybe we should run away.', 160); later(70, () => { fleeUp(boss, -1); }); } return ran && boss.gone;
  });
  S.objective(''); MUSIC.play('menu'); yield S.wait(50); const used = hero.xpUsed || 0; S.hold(true); popIn(egg, clamp(colOf(hero) + 3, 70, 200)); egg.lookAt = hero; regear(hero);
  yield* meet(S, egg, null, [
    [N, 'One of the thieves had escaped. But while looting I realized what it had cost: ' + (used < 40 ? 'almost nothing, for once.' : stacks(used) + ' of our XP.')],
    [E_, 'Use your brain, brother. It took us almost eight hours to get that much.'], [W_, "I didn't have strength potions, bro."],
    [E_, "You're one of the best mace players here. You took out Theobald. You're the hero of the great battle against the invis mafia. You got personal training from Lord ManePear himself. And with all this, you still can't beat them?"], [W_, 'I literally did.'],
    [E_, used < 40 ? 'Yeah. Okay. Actually, that was pretty efficient.' : 'Yeah, by using, like, a hundred XP bottles! The whole point was that our city needs XP. That was your idea.'],
    [E_, "So what are we? We're a bunch of idiots with a crappy house and four layers of creeper farm."],
  ]);
  yield* goTo(S, 'Check what they took', W.store);
  S.hold(true); S.focus(hero, 1.2);
  yield S.say([[N, 'I was so focused on killing them that I let everything they had stolen despawn. We had lost a lot of our wealth.'], [N, 'I would have to win battles without XP. And we needed our first citizen. I knew exactly who to ask.']]);
  S.focus(null); yield S.fade(1, 0.03);
}
// ---------------------------------------------------------------------------------------------------
// 4: OUR FIRST CITIZEN
// ---------------------------------------------------------------------------------------------------
function* e4a(S) {
  S.world('wato'); const hero = hero30(S, 8, { xp: 384, rockets: 8 }), egg = S.ally(E_, 5); MUSIC.play('menu'); S.focus(hero, 1.1);
  yield S.card('Chapter 4', 'Our First Citizen', 200);
  yield S.say([[W_, "All right, here you go. It's not too far, this should be enough."], [W_, 'Why are you not flying with me, bro?'], [E_, "I know why you're flying. We need to actually traverse the world, in order to, like..."], [N, 'We were going to recruit possibly the most technically advanced player on our entire server.']]);
  toast('Elytra: ' + K('wind') + ' to go up, ' + K('jump') + ' in the air to open it, ' + K('rocket') + ' for a rocket', 4500);
  yield* goTo(S, 'Find his base', W.gate);
  popIn(egg, W.gate - 2); egg.bot.ai = 'idle'; egg.lookAt = hero; bubble(hero, "Oh, this dude's rich.", 160);
  addLoot(134, 'x:chest', { label: 'just look', on: () => { hero.gaps += 2; } }); yield* use30(S, 'Have a look around', 1);
  const wa = S.spawn(WA_, 142, { team: 2, npc: true, dir: -1, skin: dress('Wato1876_ep30', 'netherite', 14) }); popIn(wa, 142); popIn(egg, 131);
  yield* meet(S, wa, 138, [
    [WA_, 'Uh, hello, bro?'], [E_, "No, wait, we shouldn't rob him if we want him to-"], [WA_, 'Yo, yo, yo! What the hell are you doing?'], [E_, "See, we're not robbing you. That's actually... we're scouting his potential."], [WA_, 'Why are you here?'],
    [W_, 'Would you like to join our great nation?'], [WA_, 'No. Hell no. Why would I ever want to do that?'], [N, "Which is odd, because I've done nothing wrong to him, ever, in the past. We needed a bargaining chip."],
  ]);
  // the offer: a stack at a time
  const R_ = [[WA_, 'No.'], [WA_, 'Why do you need me, out of anyone?'], [W_, "You're good at getting resources. Clearly."], [W_, "Every time your bases get raided you go through tons of XP to mend your armor."], [W_, "And you've got to be running low on that. You need a place where you're not going to get bombed and raided."], [WA_, '...']];
  let n = 0; const offer = () => addLoot(C(wa.x), null, { label: 'offer a stack', y: groundTop(142), rad: 6, snd: 'orb', on: q => { gone30(q); hero.xp -= 64; hero.hold = 'i:experience_bottle'; later(20, () => { hero.hold = null; }); fxOrbs(wa, 6); const [w, x] = R_[n++]; bubble(w === WA_ ? wa : hero, x, 230); if (n < 6) later(70, offer); } });
  wa.lookAt = hero; offer(); yield* use30(S, 'Offer him bottles of enchanting', 6, { after: 110, chain: true });
  yield* meet(S, wa, null, [[WA_, 'All right. That\u2019s slightly more convincing.'], [N, 'Wato wanted six stacks. Literally our entire reserves. But we now officially had the first citizen of our empire.']]);
  S.focus(null); yield S.fade(1, 0.03);
}
function* e4b(S) {
  S.world('egg', { st: 2, tree: true }); const hero = hero30(S, 88, { xp: 0, rockets: 16 }), egg = S.spawn(E_, 92, { team: 2, npc: true, lookAt: hero }), wa = S.spawn(WA_, 97, { team: 2, npc: true, lookAt: hero, dir: -1, skin: dress('Wato1876_ep30', 'netherite', 14) }); MUSIC.play('menu');
  S.focus({ x: XC(94), y: rowY(30) }, 1);
  yield S.say([[W_, 'Welcome to our civilization.'], [WA_, 'This is more depressing than what I could ever expect, bro.']]);
  wa.vy = 6; hero.vy = 0; SFX.play('hurt', { x: wa.x }); wa.hurtT = 0;
  yield S.say([[WA_, 'Okay, I almost just died.'], [E_, 'So you can either take this house, or you can make your own.'], [WA_, "I'm going to make my own."], [W_, "The security is that if anyone shows up, I'll kill them. So we are the security."], [WA_, 'Yeah. That, like, has helped me anytime.'],
    [E_, 'Should we give Wato our first task? Can you take down this tree? I think that\u2019s a good first task.'], [WA_, 'Yeah, sure.']]);
  S.focus({ x: XC(112), y: rowY(70) }, 0.55);
  yield S.say([[W_, 'No, no, no. What? Wait, wait. Dude, this is Mane\u2019s tree, bro.'], [E_, 'Dude, we have to make sacrifices. We have to destroy the old to build the new. It has to be done.']]);
  // the last pieces of the treehouse, high up: elytra and wind charges
  const P = [[104, 50], [119, 57], [98, 68], [126, 78], [112, 88]]; let n = 0;
  for (const [c, r] of P) { for (let k = -2; k <= 2; k++) setB(c + k, r - 1, sPick(['oak_planks', 'bamboo_planks', 'jungle_log'])); addLoot(c, 'b:jungle_log', { r, rad: 3.6, ry: 4.2, label: 'break it', snd: 'dig', on: q => { gone30(q); n++; shake(3); for (let dc = -13; dc <= 13; dc++) for (let dr = -9; dr <= 11; dr++) if (inGrid(c + dc, r + dr) && r + dr > 34) { const b = W.bg[idx(c + dc, r + dr)]; if (b && rnd() < 0.2) dust(c + dc, r + dr, BL[b].name, 1); setB(c + dc, r + dr, 0, 'bg'); setB(c + dc, r + dr, 0, 'deco'); if (Math.abs(dc) < 3 && dr === -1) setB(c + dc, r + dr, 0); } if (n === 3) bubble(wa, "I'm doing all the work down here, just so you know.", 200); } }); }
  wa.bot.hold = XC(112); S.focus(null); toast('Up there: ' + K('wind') + ' to go up, ' + K('jump') + ' in the air to glide, ' + K('rocket') + ' to climb. The platforms hold you.', 7000); hero.refly = 6;
  yield* use30(S, "Take down what is left of ManePear's tree", 5); for (let c = 60; c < 170; c++) for (let r = 36; r < 112; r++) { W.bg[idx(c, r)] = 0; if (r > 40) W.deco[idx(c, r)] = 0; if (r > 44) W.grid[idx(c, r)] = 0; }
  hero.refly = 0; yield S.until(() => hero.grounded); yield S.fade(1, 0.05); for (const [p, c] of [[hero, 98], [egg, 94], [wa, 102]]) placeFighter(p, XC(c), groundTop(c)); hero.dir = 90; G.cam.init = false; S.focus({ x: XC(98), y: rowY(29) }, 1.1); yield S.fade(0, 0.05); S.hold(true);
  yield S.say([[E_, "And you know, since you don't like our house, you can make your own house. And on top of that... do you need strength pots, Wemmbu?"], [W_, 'Yes. Potion brewer as well, please.'], [E_, "You do that, we'll give you XP."], [WA_, 'Fine. I will.']]);
  vanish(wa); yield* meet(S, egg, 96, [[W_, 'Come with me. Where we going?'], [E_, "We don't have XP, bro. We've got to get some."], [W_, "Oh yeah, you're right. We promised a payment."], [E_, "We basically took out a loan."]]);
  S.focus(null); yield S.fade(1, 0.03);
}
// ---------------------------------------------------------------------------------------------------
// 5: MASTER OF STEALTH
// ---------------------------------------------------------------------------------------------------
function* e5a(S) {
  S.world('witherbase'); const hero = hero30(S, 10, { xp: 0, invis: true }), egg = S.ally(E_, 7, { invis: true }); egg.bot.ai = 'fight'; egg.noPearl = true; MUSIC.play('menu'); S.focus(hero, 1);
  yield S.card('Chapter 5', 'Master of Stealth', 200);
  yield S.say([[N, 'We began stealing from bases once again, but with a new strategy. In one of the bases we robbed I had found a bunch of invisibility potions.'], [N, 'We could sneak around and steal without getting into fights, saving whatever XP we ended up getting.'], [E_, 'Dude, like, what is this?']]);
  for (const c of [62, 96, 131, 165, 198]) addWither(c, { home: c, at: 'hero', seeInv: 4.6, see: 13 });
  const J = ["Dude, what the heck is this?", "There's nothing in here.", 'Oh, there\u2019s another shovel, too.', '']; let n = 0;
  for (const c of [48, 83, 116, 150]) addLoot(c, 'x:chest', { label: 'open', on: () => { bubble(n % 2 ? egg : hero, J[n], 150); if (n === 3) { giveXP(hero, 28); bubble(hero, 'Twenty-eight. That\u2019s it?', 150); } n++; } });
  toast('You are invisible: Withers only notice you up close. Hitting something or running right under them gives you away. The low roofs stop skulls.', 7000); let warned = false;
  S.hold(false); const seen = () => { if (!warned && G.withers.some(w => w.tgt)) { warned = true; bubble(egg, 'Why are they all after you?!', 180); MUSIC.play('boss'); } return false; };
  yield* use30(S, 'Loot the abandoned empire', 4, { stop: seen }); G.goalC = 226;
  S.objective('Get out of here \u2192'); yield S.until(() => { seen(); return hero.x > XC(222); }); S.objective(''); G.goalC = null; G.withers = [];
  S.hold(true); popIn(egg, 219); egg.bot.ai = 'idle'; yield* meet(S, egg, null, [[W_, 'What was that?'], [E_, 'Withers. An entire base of Withers.'], [N, 'We kept searching, until we stumbled across a forest that looked... wrong.']]);
  S.focus(null); yield S.fade(1, 0.04);
}
function* e5b(S) {
  S.world('zamwood'); const hero = hero30(S, 30, { xp: 28, invis: true, fight: true, rockets: 6, dir: 1 }), egg = S.spawn(E_, 26, { team: 2, npc: true, lookAt: hero, invis: true }); placeFighter(hero, XC(28), rowY(60)); hero.glide = true; hero.vx = 5; MUSIC.play('menu');
  S.hold(true); yield S.until(() => hero.grounded); S.focus({ x: XC(34), y: rowY(34) }, 0.85); popIn(hero, 34); popIn(egg, 38);
  yield S.say([
    [E_, "They're not natural trees."], [W_, "Exactly. So there's probably a base here, and if they built all this, they're probably rich."], [E_, "I'm trying to land, but you land on the most, like, narrow strip possible."], [W_, "Undetected. Master of stealth. That's my name."],
    [E_, 'Dude, what if we just put, like, one flint and steel to this thing? If they don\u2019t know we did it, where are they going to go?'], [E_, 'To the one and only civilized place left on the server.'], [W_, '...Us. This is genius.'],
  ]);
  S.hold(false); S.focus(null); S.objective('Look for the base \u2192'); G.goalC = 78; yield S.until(() => hero.x > XC(70)); G.goalC = null;
  const pg = S.spawn(PA_, 82, { team: 1, invis: true, skin: dress('Pangi_ep30', 'netherite'), tier: 'ht3', gaps: 5, totems: 1, always: true, dmgDealt: 0.85, floorHP: 0.5 }); pg.noPearl = true; pg.popFirst = true; popIn(pg, clamp(colOf(hero) + 7, 70, 130)); fxPearl(pg.x, pg.y); let reveal = false; pg.onPop = p => { reveal = true; p.invis = false; }; pg.onFloor = p => { p.health = p.maxH * 0.5; p.invuln = 50; };
  hero.invis = false; hero.health = Math.min(hero.health, 6); MUSIC.play('boss'); bubble(hero, 'Yo, yo, there\u2019s someone here!', 170); popIn(egg, clamp(colOf(hero) - 6, 20, 120)); S.objective('Somebody invisible is trying to kill you');
  later(200, () => bubble(hero, 'Is this the last mafia player?!', 170)); later(520, () => bubble(egg, "We don't want you wasting your XP on this fight!", 200));
  let t = 0; yield S.until(() => { t++; if (t > 60 * 80 && !reveal) popTotem(pg); return reveal; });
  G.proj = []; S.hold(true); pg.npc = true; yield* meet(S, pg, null, [[W_, "Wait. It's Pangi!"], [N, "A player I'm friends with. But he couldn't tell it was us, because of my invisibility."], [E_, "Hello, bro! ...Oh, dude, he's deafened. He can't hear us."], [W_, "Dude, I don't want to kill Pangi."], [E_, "Oh, yeah. I'll get a sign."], [W_, 'Yeah! Make a sign, bro!']]);
  // stall him with cobwebs while Egg writes
  pg.npc = false; pg.totems = 0; pg.floorHP = 2; pg.onFloor = p => { p.health = p.maxH * 0.6; p.invuln = 60; }; pg.dmgDealt = 0.7; S.hold(false); S.focus(null); let typed = 0; const need = 60 * 34; hero.webs = Math.max(hero.webs, 24); popIn(egg, clamp(colOf(hero) - 9, 14, 120));
  toast('Do not hurt Pangi. ' + K('web') + ' puts a cobweb on him: while he is stuck, Egg writes twice as fast.', 6000); later(160, () => bubble(egg, "Here, I'm typing it.", 150)); later(900, () => bubble(hero, "Okay, I'm stalling him with cobwebs!", 180));
  yield S.until(() => { typed += pg.webT > 0 ? 2.4 : 1; pg.dmgTaken = 0.12; S.objective('Stall Pangi with cobwebs. Egg is writing the sign: ' + Math.min(99, Math.floor(typed / need * 100)) + '%'); return typed >= need; });
  S.objective(''); clearWebs(); stand(pg); S.hold(true); const sc = clamp(colOf(hero), 24, 128); popIn(egg, sc - 2); popIn(pg, sc + 4); hero.webT = 0; G.signs.push({ x: XC(sc + 1.5), y: groundTop(sc + 1), text: 'its wemmbu\nstop', w: 2.2 }); SFX.play('dig'); MUSIC.play('menu'); S.focus({ x: XC(sc + 1), y: hero.y + 10 }, 1.35); yield S.wait(70);
  yield S.say([[E_, 'I made a sign! I made a sign!'], [PA_, 'Wemmbu? Oh.'], [W_, 'Why are you just sitting deafened in a forest, killing anyone who comes inside?'], [PA_, 'I was... I was doing homework.']]);
  S.focus(null); yield S.fade(1, 0.04);
}
function* e5c(S) {
  S.world('zamwood', { time: 'dusk' }); const hero = hero30(S, 142, { xp: 28 }), egg = S.spawn(E_, 138, { team: 2, npc: true, lookAt: hero }), pg = S.spawn(PA_, 148, { team: 2, npc: true, dir: 1, skin: dress('Pangi_ep30', 'netherite') }); MUSIC.play('menu'); S.focus({ x: XC(166), y: rowY(34) }, 0.75);
  yield S.say([[N, 'Pangi explained that he guarded this area, and took us to a house in the clearing. Everything here was built by a single player: PrinceZam.']]);
  yield S.fade(1, 0.06); const keep = [hero, egg, pg].map(p => colOf(p)); WORLDS.zam(); const zam = S.spawn('PrinceZam', 88, { team: 2, npc: true, dir: 1 }); for (const p of [hero, egg, pg]) p.gone = true; G.hideHud = true; G.cam.init = false; S.focus({ x: XC(88), y: rowY(38) }, 0.62); yield S.fade(0, 0.05);
  yield S.say([[N, 'He used to rule over a massive empire on the server. After it was destroyed, he retired here. And at some point, he left.']]);
  yield S.fade(1, 0.06); WORLDS.zamwood({ time: 'dusk' }); vanish(zam, false); [hero, egg, pg].forEach((p, i) => { p.gone = false; placeFighter(p, XC([162, 159, 168][i]), groundTop(162)); }); G.hideHud = false; G.cam.init = false; S.focus({ x: XC(165), y: rowY(29) }, 1.15); yield S.fade(0, 0.05); pg.lookAt = hero; hero.dir = 90;
  yield S.say([[PA_, "I've just kind of been protecting his base. He was still rich from the old empire, he probably wouldn't mind if you take some supplies."], [E_, "Why don't we take these shulkers?"], [PA_, 'Um, he does need all his shulkers, so don\u2019t take stuff from there.'], [W_, "The biggest thing we're after is bottles of enchanting. Because, I mean... the villager thing."], [PA_, "He does have a few. Um. The secret stash. But it's tricky to get in here."], [W_, "Nothing behind here, bro. Look."], [PA_, "Well, there's a specific way you can get into it. Do you have an elytra on you?"]]);
  addLoot(W.stash, null, { label: 'break the bookshelf', y: groundTop(W.stash), snd: 'dig', on: q => { gone30(q); for (let c = 178; c <= 183; c++) for (let r = 25; r <= 28; r++) { dust(c, r, 'bookshelf', 2); setB(c, r, r < 28 ? (c % 2 ? 'shulker_box' : 'barrel_side') : 'dark_oak_planks', 'bg'); } shake(5); giveXP(hero, 192, true); fxOrbs(hero, 20); } });
  popIn(pg, 175); yield* use30(S, 'Get into the secret stash', 1);
  yield* meet(S, pg, 179, [
    [PA_, 'Oh. Or I guess that works.'], [W_, 'Oh my God! Wait, what? How much of this can we take?'], [PA_, "Take, like, half, I'd say. I don't think he would care if you take all of it, but... what do you need all this XP for, again?"], [E_, 'For Egg Civilization, bro.'], [W_, "What? No. We're doing it for a new empire, bro."], [PA_, 'Oh. An empire. I see.'],
    [N, "Back in the day, Pangi used to be one of Zam's top officers. So he had some advice for us."], [PA_, "Don't make the same mistake as Zam did. He let all the power come to his head."], [W_, "Dude, it's a Minecraft server. Like, chill out."],
  ]);
  popIn(egg, 175); popIn(pg, 184); egg.lookAt = hero; hero.dir = -90; S.focus({ x: XC(178), y: rowY(29) }, 1.25);
  yield S.say([[W_, 'We left all the shulkers back in the jungle. How do we transport this?'], [E_, "Why don't we make Wato get it? See if he's going to cheat us. It'll be the first step to actually establishing trade routes."], [W_, 'Bro, didn\u2019t you just make fun of Pangi for doing too much for Minecraft?'], [E_, "What, I can't be a little bit passionate about a hobby I do on the weekends?"], [W_, 'Bro, it is a Tuesday afternoon.']]);
  hero.dir = 90; S.focus(pg, 1.2); yield S.say([[N, 'Pangi agreed to give the XP to Wato when he came by. I gave him my entire life savings as a token of gratitude.'], [PA_, 'Good luck with whatever you\u2019re doing. You\u2019re welcome anytime to come back.']]);
  S.focus(null); yield S.fade(1, 0.03);
}
