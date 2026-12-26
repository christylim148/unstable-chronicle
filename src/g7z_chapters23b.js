// ---------------------------------------------------------------------------------------------------
// 7: HISTORY IS IN THE PAST
// ---------------------------------------------------------------------------------------------------
function* m7a(S) {
  S.world('cage');
  const hero = hero23(S, 84, { boxes: 4, spd: 1.18, rockets: 6 }); G.restockOn = true; MUSIC.play('menu');
  S.focus({ x: XC(118), y: rowY(46) }, 0.5);
  yield S.card('Chapter 7', 'History Is in the Past', 220);
  yield* goTo(S, 'Look around spawn', 112);
  const spoke = S.spawn('SpokeIsHere', 119, { team: 2, npc: true, lookAt: hero });
  popIn(spoke, 119); S.hold(true); hero.dir = 90; S.focus(spoke, 1.2);
  yield S.say([
    ['SpokeIsHere', 'Woo, hi! Look, I know we have a long history behind us, but the point is that it\u2019s history, and it\u2019s behind us.'],
    [W_, "It's really not worth my time anymore to try and kill you."],
    [N, 'Spoke had infiltrated the mafia. His target was Ash.'],
    ['SpokeIsHere', 'Every diamond player has a mace.'],
    [W_, "I've just been robbing them. Good for you. Gold star, bro."],
    [N, 'Spoke needed elytras. I needed a diamond player. I knew where Zam\u2019s guards had left theirs, because I was the one who gave them to them.'],
  ]);
  S.focus(null); yield S.fade(1, 0.03);
}
function* m7b(S) {
  S.world('zam');
  const hero = hero23(S, 14, { boxes: 4, spd: 1.18, rockets: 5 }); G.restockOn = true;
  const spoke = S.ally('SpokeIsHere', 11, { tier: 'ht1', style: 'allround' }); spoke.kit = 'sword'; spoke.bot.ai = 'fight'; spoke.noPearl = true;
  MUSIC.play('sad'); S.focus(hero, 0.9);
  yield S.say([[W_, "I haven't been here since I blew this place up."]]);
  yield* goTo(S, 'Walk through the ruins of the Zam Empire', 88);
  popIn(spoke, colOf(hero) - 3); S.hold(true); S.focus({ x: XC(90), y: rowY(48) }, 0.62); yield S.wait(60);
  yield S.say([[W_, 'It kind of looks pretty from this angle.']]);
  bubble(hero, 'The castle, the balloon dock, the library...', 200);
  yield* goTo(S, 'Find the way down to the prison', 144);
  popIn(spoke, colOf(hero) - 3); S.hold(true); S.focus(hero, 1.15);
  yield S.say([[W_, 'They put Egg in this? This is so stupid.']]);
  for (const c of [158, 166, 174, 182, 190, 198]) S.spawn('Creeper', c, { team: 1, ai: 'creeper', maxH: 3, armorMat: 'none', always: true, tag: false, dir: -1 });
  spoke.bot.gap = 5; toast('Creepers: hit them back before they hiss, or keep your distance', 4000);
  yield* goTo(S, 'Go through the prison hallway', W.stash);
  for (const f of foes()) vanish(f, false);
  S.hold(true); popIn(spoke, W.stash - 4); hero.dir = 90; S.focus(hero, 1.2); SFX.play('boxopen'); hero.gaps += 8; fxSparkle(hero.x, hero.y, [255, 215, 90], 20);
  yield S.say([[N, 'A stack of god apples. And under them, a chest.']]);
  hero.hold = 'i:elytra'; SFX.play('chest'); fxSparkle(hero.x, hero.y, [200, 200, 255], 24);
  yield S.say([
    ['SpokeIsHere', 'Check under... Dude, yes! This is more than enough.'],
    ['SpokeIsHere', "I know where they live. I don't know where they are. It's kind of a death sentence."],
  ]);
  hero.hold = null; S.focus(null); yield S.fade(1, 0.04);
}
function* m7c(S) {
  S.world('zam');
  const hero = hero23(S, 204, { boxes: 4, spd: 1.18, dir: -1 }); G.restockOn = true;
  const spoke = S.spawn('SpokeIsHere', 210, { team: 2, npc: true, lookAt: hero });
  const inv = mafiaNpc('none', 188, { dir: 1, tier: 'lt3', gaps: 6, maxH: 10, dmgDealt: 0.75 });
  popIn(inv, 188); MUSIC.play('boss'); S.focus(inv, 1.15); inv.lookAt = hero;
  yield S.say([['SpokeIsHere', "I can't be here, they can't see me. Kill him, bro."]]);
  let popped = false; inv.floorHP = 0.5; inv.onFloor = () => { popped = true; }; inv.npc = false; inv.team = 1; inv.always = true; inv.lookAt = null; inv.boxes = 1;
  S.hold(false); S.focus(null); S.objective('Pop the invisible player');
  let t = 0; yield S.until(() => { t++; if (t === 60 * 12) bubble(hero, "He's getting destroyed.", 150); return popped; });
  S.objective(''); const c = colOf(inv); inv.totems = 1; inv.onFloor = null; popTotem(inv); vanish(inv, false);
  const egg = S.spawn('eggchan', c, { team: 2, npc: true, lookAt: hero }); placeFighter(egg, inv.x, groundTop(c)); fxPearl(egg.x, egg.y);
  MUSIC.play('menu'); S.hold(true); popIn(spoke, clamp(colOf(hero) + (hero.x > egg.x ? 3 : -3), 146, 222)); hero.dir = egg.x > hero.x ? 90 : -90; S.focus(egg, 1.25);
  yield S.say([
    ['eggchan', 'Yo!'], [W_, 'This is my boy, bro... Are you serious?'],
    ['eggchan', "They told me to get some elytras. They said I couldn't talk."],
    ['SpokeIsHere', "I don't know where the diamond player is. I know where they live. Thank you, bye-bye."],
  ]);
  vanish(spoke);
  yield S.say([
    [N, 'Egg had been to the mafia\u2019s city. But he only got there by following other players.'],
    ['eggchan', "I don't play with F3 all the time, bro."], [W_, "You're coming with me."],
  ]);
  S.focus(null); yield S.fade(1, 0.03);
}
// ---------------------------------------------------------------------------------------------------
// 8: THE UNTRAINABLE PLAYER
// ---------------------------------------------------------------------------------------------------
function* m8a(S) {
  S.world('treehouse');
  const hero = hero23(S, 168), egg = S.spawn('eggchan', 165, { team: 2, npc: true }), mane = S.spawn(M_, 173, { team: 2, npc: true, lookAt: hero });
  egg.lookAt = mane; MUSIC.play('menu'); S.focus(mane, 1.15);
  yield S.card('Chapter 8', 'The Untrainable Player', 220);
  yield S.say([
    [M_, 'What made you think it was a good idea to bring players here?'],
    [W_, "He's harmless, bro. You could beat him with no arms."],
    [M_, "I believe you have something for me. ...You don't have the diamond trim chestplate."],
    [M_, 'Do you know what happens to people in the invis mafia that run out of invisibility? Their stasis gets pulled, and they get executed.'],
    ['eggchan', "That's what it's for? Oh my God."],
  ]);
  S.hold(true); yield S.walkAll([[hero, 160], [mane, 186], [egg, 178]]);
  hero.dir = 90; mane.armorMat = 'none'; mane.armor = 0;
  chat('ManePear took off his armor', '#ffc24a'); SFX.play('equip');
  // ManePear without armour against eggchan with all of it
  for (const p of [mane, egg]) { p.npc = false; p.lookAt = null; p.gaps = 2; p.bot.ai = 'fight'; p.team = 2; }
  mane.bot = mkBrain(makeBot('allround', 'ht1')); egg.bot = mkBrain(makeBot('allround', 'ht5'));
  mane.dmgTaken = 0.4; mane.dmgDealt = 0.8; mane.floorHP = 3; mane.onFloor = p => { p.regenN = 4; p.regenT = 20; }; mane.webber = 0.02; mane.noPearl = true; egg.noPearl = true;
  egg.floorHP = 0.5; let pops = 0; egg.onFloor = p => { if (p.sparT && G.tick - p.sparT < 30) return; p.sparT = G.tick; pops++; p.totems++; popTotem(p); p.health = p.maxH * 0.6; };
  G.pair = [mane, egg]; S.hold(false); S.objective('Watch ManePear fight eggchan with no armor');
  let t = 0;
  yield S.until(() => { t++; G.cam.focus = { x: (mane.x + egg.x) / 2, y: Math.max(mane.y, egg.y) }; return pops >= 3 || t > 60 * 40; });
  G.pair = null; calm(mane, egg); mane.armorMat = 'netherite'; mane.armor = 1; egg.floorHP = 0; egg.onFloor = null; egg.health = egg.maxH; mane.health = mane.maxH; clearWebs(true);
  S.objective(''); S.hold(true); yield S.walkAll([[hero, clamp(colOf(egg), 162, 200) - 3], [mane, clamp(colOf(egg), 162, 200) + 3]], true); hero.dir = 90; mane.lookAt = hero;
  S.focus(mane, 1.2);
  yield S.say([
    [M_, "There's pre-training-arc bad, and then there's eggchan bad."], [M_, "He's the untrainable player, that's what he is."],
    [M_, "You're not welcome here until you bring one back."],
    [M_, "He has to build farms, and stuff for me that's going to be useful."],
    [N, 'Egg could stay. In the jungle temple. ManePear called it the pet house.'],
  ]);
  S.focus({ x: XC(W.temple), y: rowY(30) }, 0.9); yield S.wait(80);
  S.focus(null); yield S.fade(1, 0.03);
}
function* m8b(S) {
  S.world('ice');
  const hero = hero23(S, 50, { rockets: 5 }), egg = S.ally('eggchan', 47, { gaps: 6 });
  const arcn = S.spawn('Arcn', 118, { team: 2, npc: true, lookAt: hero }), lop = S.spawn('loppezz', 122, { team: 2, npc: true, lookAt: hero }), let_ = S.spawn('LettuceK', 125, { team: 2, npc: true, lookAt: hero });
  MUSIC.play('menu'); S.focus(hero, 1.05);
  yield S.say([
    [N, 'I had a plan. The mafia attacks civilizations. So we live in one, until it gets attacked, and a diamond player comes to us.'],
    [W_, "We're going to live in their civilization until they get attacked."],
  ]);
  yield* goTo(S, 'Go back into the ice mountain', 111);
  S.hold(true); popIn(egg, 109); yield S.walkAll([[arcn, 115], [lop, 117], [let_, 119], [hero, 111.5]], true); hero.dir = 90; egg.bot.ai = 'idle'; egg.lookAt = arcn; S.focus(arcn, 1.2);
  yield S.say([
    ['Arcn', "Everywhere you've gone, you've always brought chaos."], ['loppezz', "Eggchan didn't leave us to die on Skyblock civilization."],
    [W_, "That's not something that happened. That just didn't occur."],
    [W_, 'Are you supposed to be on my side?'],
    [N, 'Three god apples each. And I had to bring them sweet berries.'],
  ]);
  yield* goTo(S, 'Pick the sweet berries', W.berries);
  hero.hold = 'i:sweet_berries'; for (let c = 184; c <= 190; c++) setB(c, 25, 0, 'deco'); SFX.play('equip'); fxSparkle(hero.x, hero.y - 20, [255, 80, 80], 18);
  yield* goTo(S, 'Bring the berries to Arcn', 121);
  S.hold(true); popIn(egg, 124); hero.dir = -90; hero.hold = null; S.focus(hero, 1.2);
  yield S.say([
    [W_, "On eggchan, I won't ditch y'all."],
    [N, 'They let us stay.'],
  ]);
  yield S.walkAll([[hero, W.home], [egg, W.home + 3]], true); S.focus(egg, 1.2);
  popIn(hero, W.home); popIn(egg, W.home + 3); egg.lookAt = hero; hero.dir = 90;
  yield S.say([
    ['eggchan', 'I just feel kind of bad for lying directly to them.'], [W_, "They're going to die anyway."],
    ['eggchan', "You have a stack of god apples and you're powerless?"],
    ['eggchan', "If you beat the diamond player, wouldn't that pretty much save the civilization anyways? Don't the goals align?"],
  ]);
  S.focus(null); yield S.fade(1, 0.03);
}
function* m8c(S) {
  S.world('ice');
  const hero = hero23(S, W.home, { boxes: 5, spd: 1.18, dir: -1 }), egg = S.ally('eggchan', W.home + 3, { gaps: 6 });
  G.restockOn = true; egg.bot.ai = 'idle'; egg.lookAt = hero; egg.npc = true;
  const cit = [S.spawn('Arcn', 140, { team: 2, npc: true }), S.spawn('loppezz', 143, { team: 2, npc: true }), S.spawn('LettuceK', 146, { team: 2, npc: true })];
  const g1 = mafiaNpc('gold', 134, { dir: 1 }), g2 = mafiaNpc('gold', 152, { dir: -1 }), dia = mafiaNpc('diamond', 137, { dir: 1, totems: 2, boxes: 1 });
  MUSIC.play('boss'); S.focus(hero, 1.1);
  yield S.say([
    ['Arcn', 'Wemmbu, help, please!'],
    [N, 'LettuceK had posted where they lived. The mafia found it.'],
    ['eggchan', "I'm bunkering up. I'm staying here. They won't find me in this glacier."],
  ]);
  egg.walkTo = XC(W.glacier); S.focus(null);
  yield* goTo(S, 'Go and find the diamond trim', 158);
  egg.walkTo = null; popIn(egg, W.glacier); S.hold(true); hero.dir = -90; for (const q of [g1, g2, dia]) q.lookAt = hero; S.focus(dia, 1.15);
  yield S.say([
    [N, 'Join, or die. That was the choice they were giving them.'],
    [W_, 'All I want is a fair 1v1 with a diamond trim player. No restocks. If I win, you leave this mountain alone.'],
    [N, 'They agreed. I had twenty-seven restocks in my ender chest.'],
  ]);
  yield S.walkAll([[g1, 128], [g2, 126]], true);
  for (const p of cit) p.kneel = false;
  dia.npc = false; dia.team = 1; dia.always = true; dia.lookAt = null; dia.floorHP = 0; dia.totems = 3; dia.boxes = 0; dia.dmgTaken = 0.95; dia.dmgDealt = 0.75; let pops = 0; dia.onPop = () => { pops++; };
  hero.onRestock = () => { G.flags.cheat = true; };
  S.hold(false); S.focus(null); S.objective('Fair 1v1: the diamond trim'); G.boss = { p: dia, name: 'Diamond trim' };
  let t = 0, told = false;
  yield S.until(() => {
    t++;
    if (t === 60 * 14) bubble(hero, 'I thought diamond players were supposed to be good.', 170);
    if (t === 60 * 20) bubble(hero, "Aren't you supposed to be using maces?", 170);
    if (!told && (pops >= 1 || t > 60 * 40)) { told = true; toast('You said no restocks. But fight without honor: ' + K('orbital') + ' opens an op loot box', 5000); }
    dia.totems = Math.max(dia.totems, 1);
    return pops >= 3 || (G.flags.cheat && t > 60 * 30 && pops >= 1) || t > 60 * 150;
  });
  // he restocked anyway; the diamond calls the golds
  chat('The diamond trim called the gold trims', '#7ef0f0'); hero.onRestock = null;
  for (const g of [g1, g2]) { g.npc = false; g.team = 1; g.lookAt = null; popIn(g, clamp(colOf(hero) + (g === g1 ? -9 : 9), 80, 220)); }
  bubble(hero, 'Egg, time to go, time to go!', 170); egg.npc = false; egg.bot.ai = 'fight'; popIn(egg, colOf(hero) + 3); hero.rockets = 6;
  setTimeout23(100, () => { bubble(egg, 'Drop me rockets, I need rockets!', 170); });
  S.objective('Get out of the mountain \u2190'); G.goalC = W.iceDoor - 10; t = 0; G.boss = null;
  yield S.until(() => {
    t++; dia.totems = Math.max(dia.totems, 1); if (t % 60 === 0 && Math.abs(egg.x - hero.x) > 14 * T32) popIn(egg, colOf(hero) + 3);
    if (t % 420 === 0 && foes().length < dirCap(5)) popIn(mafia(pick(['gold', 'iron']), clamp(colOf(hero) - 12, 78, 200), { boxes: 0 }), clamp(colOf(hero) - 12, 78, 200));
    return hero.x < XC(W.iceDoor - 9);
  });
  G.goalC = null; endAll(); for (const p of cit) p.gone = true; S.objective(''); MUSIC.play('sad'); S.hold(true);
  yield S.fade(1, 0.05);
  placeFighter(hero, XC(26), groundTop(26)); placeFighter(egg, XC(30), groundTop(30)); egg.bot.ai = 'idle'; egg.lookAt = hero; hero.dir = 90; hero.health = hero.maxH; S.focus(egg, 1.2); G.cam.init = false;
  yield S.fade(0, 0.04);
  yield S.say([
    [N, 'Egg walked the whole way back, because running uses up hunger.'],
    ['eggchan', "Your power isn't just you. You have other people to fight alongside you. But if you constantly take on a 1v6, a 1v5, those numbers are constantly just going to grow against you."],
    ['eggchan', "You might be okay now, but one day you're going to slip up, and you're going to die."],
    ['eggchan', "You might get better, but you're never going to be perfect, Wemmbu. And you're only one."],
    [W_, "Who cares? It's just a game."], ['eggchan', 'One of those people is me, dude.'],
  ]);
  S.focus(null); yield S.fade(1, 0.03);
}
// run something n ticks from now, only while this scene is still on
function setTimeout23(n, fn) { (G.flags.later = G.flags.later || []).push({ at: G.tick + n, fn }); }
// ---------------------------------------------------------------------------------------------------
// 9: THE MACE COMES HOME
// ---------------------------------------------------------------------------------------------------
function* m9a(S) {
  S.world('treehouse', { eggHouse: true });
  const hero = hero23(S, 122), egg = S.spawn('eggchan', 119, { team: 2, npc: true, dir: 1 }), mane = S.spawn(M_, 127, { team: 2, npc: true, lookAt: hero });
  egg.lookAt = mane; MUSIC.play('menu'); S.focus(mane, 1.15);
  yield S.card('Chapter 9', 'The Mace Comes Home', 220);
  yield S.say([
    [M_, "I'm really surprised that you guys even survived. The fact that you were able to hold with a diamond player, that's really impressive."],
  ]);
  mane.hold = 'i:mace'; yield S.wait(40);
  yield S.say([[M_, "I think you're ready to learn how to start using this thing here."]]);
  mane.hold = null; hero.noMace = false; hero.slot = 0; paintTouchIcons(); SFX.play('equip', { vol: 1 }); fxSparkle(hero.x, hero.y, [200, 120, 255], 26);
  toast('The mace is back: ' + K('s1') + ' for the mace, ' + K('web') + ' still places cobwebs', 3500);
  yield S.say([
    [W_, 'I thought you scammed me.'], [W_, "Mine wasn't using a mace."], [M_, 'Are you 100% sure? ...We need to go back. Just trust me.'],
  ]);
  S.focus(null); yield S.fade(1, 0.04);
  WORLDS.ice();
  placeFighter(hero, XC(80), groundTop(80)); placeFighter(egg, XC(77), groundTop(77)); placeFighter(mane, XC(83), groundTop(83));
  hero.invis = egg.invis = mane.invis = true; hero.dir = 90; mane.lookAt = null; mane.dir = 90; mane.faceTo = 1; egg.lookAt = hero; G.cam.init = false; MUSIC.play('sad');
  const cit = [S.spawn('Arcn', 140, { team: 2, npc: true, dir: -1 }), S.spawn('loppezz', 143, { team: 2, npc: true, dir: -1 }), S.spawn('LettuceK', 146, { team: 2, npc: true, dir: -1 })];
  mafiaNpc('gold', 136, { dir: 1 }); mafiaNpc('gold', 150, { dir: -1 }); mafiaNpc('iron', 153, { dir: -1 }); mafiaNpc('iron', 133, { dir: 1 }); const dia = mafiaNpc('diamond', 131, { dir: 1 });
  yield S.fade(0, 0.04);
  mane.walkTo = XC(118); egg.walkTo = XC(110);
  toast('Everyone is invisible. Nobody has seen you yet.', 3500);
  yield* goTo(S, 'Sneak closer', 115);
  S.hold(true); S.focus({ x: XC(142), y: rowY(28) }, 1.05); hero.dir = 90; popIn(mane, 118); popIn(egg, 112);
  yield S.say([
    ['Gold', "Welcome to the mafia."], ['Arcn', "You've got a cool diamond trim."],
  ]);
  S.focus(dia, 1.1); dia.walkTo = XC(100); yield S.wait(50); vanish(dia, false); SFX.play('firework', { x: dia.x });
  S.focus(hero, 1.15);
  yield S.say([
    [M_, "They're not worth saving. Come on."], ['eggchan', 'We have to help them, dude, come on!'],
  ]);
  vanish(mane); egg.invis = false; egg.walkTo = XC(126); yield S.wait(40);
  yield S.say([[W_, 'Bro, Egg, I swear to God.']]);
  S.focus(null); yield S.fade(1, 0.05);
}
function* m9b(S) {
  S.world('ice');
  const hero = hero23(S, 122, { noMace: false, boxes: 4, spd: 1.18, gaps: 6 }), egg = S.ally('eggchan', 126, { gaps: 6 }); G.restockOn = true;
  const cit = [['Arcn', 140], ['loppezz', 143], ['LettuceK', 146]].map(([k, c]) => S.spawn(k, c, { team: 2, npc: true, dir: -1, tier: 'lt4' }));
  const gs = [mafia('gold', 136, { always: true }), mafia('iron', 133), mafia('gold', 151), mafia('iron', 154), mafia('copper', 158), mafia('copper', 161)];
  MUSIC.play('boss'); S.objective('Free the snow civilization');
  toast('You have the mace again. ' + K('wind') + ' (wind charge), then smash on the way down.', 5000);
  const free = [false, false, false]; let t = 0, more = 0;
  yield S.until(() => {
    t++;
    cit.forEach((p, i) => { if (!free[i] && foes().every(f => Math.abs(f.x - p.x) > 4 * T32) && Math.abs(hero.x - p.x) < 2.5 * T32) { free[i] = true; p.npc = false; p.team = 0; p.role = 'ally'; p.floorHP = 1.5; p.onFloor = allyFloor; p.gaps = 5; p.kit = 'sword'; p.bot = mkBrain(makeBot('allround', 'lt4')); fxSparkle(p.x, p.y, [140, 255, 160], 18); SFX.play('orb'); chat(p.name + ' is free', p.nameColor); } });
    if (more < 2 && foes().length <= 2 && t > 200) { more++; for (const k of ['gold', 'iron', 'iron']) popIn(mafia(k, edgeCol(1, 18)), clamp(colOf(hero) + (more % 2 ? 16 : -16) + randInt(-2, 2), 84, 220)); chat('More of the mafia came back', '#ffd75e'); }
    if (foes().length === 0 && more >= 2) { G.objective = 'Free the snow civilization: walk up to them'; const l = cit.find((p, i) => !free[i]); G.goalC = l ? colOf(l) : null; }
    return more >= 2 && foes().length === 0 && free.every(Boolean);
  });
  G.goalC = null; S.objective(''); MUSIC.play('menu'); S.hold(true); popIn(cit[0], colOf(hero) + 3); cit[0].bot.ai = 'idle'; cit[0].lookAt = hero; hero.dir = 90; S.focus(cit[0], 1.2);
  yield S.say([['Arcn', 'Spruce Dare was in the mafia? He was like my brother.']]);
  for (const p of cit) { p.bot.ai = 'idle'; p.lookAt = hero; p.bot.hold = p.x; }
  yield* goTo(S, 'Follow ManePear west', 58);
  S.objective('');
  for (let i = 0; i < 7; i++) putWeb(36 + i * 3 + randInt(0, 1), W.tops[36 + i * 3] + 1, null, 0);
  const mane = S.spawn(M_, 30, { team: 2, npc: true, dir: -1 }), dia = mafiaNpc('diamond', 24, { dir: 1 });
  bubble(hero, "There's cobwebs on the ground.", 170);
  yield* goTo(S, 'Follow the cobwebs', 36, 2.5);
  S.hold(true); popIn(egg, colOf(hero) + 3); egg.bot.ai = 'idle'; egg.lookAt = mane; hero.dir = -90; S.focus(dia, 1.15); yield S.wait(40);
  SFX.play('tp', { x: dia.x }); fxPearl(dia.x, dia.y); vanish(dia); chat('The diamond trim was pulled away by a stasis chamber', '#7ef0f0'); yield S.wait(40);
  mane.lookAt = hero; S.focus(mane, 1.2); MUSIC.play('sad');
  yield S.say([
    [M_, 'He left because you guys came. This was my only opportunity.'],
    [M_, "I always try to help you, but what do I get in return? I get nothing. I had to fight six gold players by myself."],
    [M_, 'I give so much to this team.'],
  ]);
  mane.lookAt = null; mane.walkTo = XC(8); yield S.wait(50);
  S.focus(null); yield S.fade(1, 0.03);
}
// ---------------------------------------------------------------------------------------------------
// 10: GAMBIT
// ---------------------------------------------------------------------------------------------------
function* smashDrill(S, egg, text, need, ok, tip) {
  const hero = G.hero; let n = 0, last = hero.stats.smashes, t = 0;
  S.hold(false); S.focus(null); S.objective(text + ' (0/' + need + ')'); G.goalC = colOf(egg); toast(tip, 7500);
  yield S.until(() => {
    t++; egg.health = Math.max(egg.health, egg.maxH * 0.6); egg.totems = 5; if (egg.invuln > 4) egg.invuln = 4; G.goalC = colOf(egg);
    if (Math.abs(egg.x - XC(182)) > 9 * T32 && egg.grounded) popIn(egg, 182);
    if (hero.stats.smashes > last) { last = hero.stats.smashes; if (ok(hero)) { n++; SFX.play('orb', { vol: 0.8 }); popTotem(egg); S.objective(text + ' (' + n + '/' + need + ')'); } else bubble(egg, '', 1); }
    if (t % 1500 === 0) toast(tip, 6000);
    return n >= need || t > 60 * 120;
  });
  S.objective(''); G.goalC = null; yield S.wait(40);
}
function* m10a(S) {
  S.world('treehouse', { eggHouse: true });
  const hero = hero23(S, 172, { noMace: false, rockets: 12, gaps: 4 }), egg = S.spawn('eggchan', 169, { team: 2, npc: true }), mane = S.spawn(M_, 178, { team: 2, npc: true, lookAt: hero });
  egg.lookAt = mane; MUSIC.play('menu'); S.focus(mane, 1.15);
  yield S.card('Chapter 10', 'Gambit', 220);
  yield S.say([
    [M_, "I'm not mad. Whoever is the leader of the situation, you need to just listen to them."],
    [W_, 'You still going to train me?'], [M_, "Bro, you're already a lost cause. Yeah, I'll still train you."],
  ]);
  S.hold(true); yield S.walkAll([[egg, 182], [mane, 192], [hero, 174]], true); hero.dir = 90; egg.lookAt = hero;
  egg.hold = 'i:turtle_potion'; SFX.play('drink', { x: egg.x }); yield S.wait(40); egg.hold = null; fxSparkle(egg.x, egg.y, [140, 130, 230], 24);
  chat('eggchan drank Turtle Master: Resistance IV, Slowness VI', '#8d82e6');
  egg.npc = false; egg.team = 1; egg.actor = true; egg.dmgTaken = 0.12; egg.floorHP = 0.5; egg.boss = true; egg.always = true;
  yield* smashDrill(S, egg, 'Stage 1: swap to the mace at the last second', 3, h => h.swapGlow > 0, 'Hold the sword (' + K('s2') + '), go up with ' + K('wind') + ', and on the way down press ' + K('s1') + ' and swing right away. The swap makes the mace ready at once, with extra reach.');
  yield* smashDrill(S, egg, 'Stage 2: pearl and wind burst', 3, h => h.lastFb >= 4.5, 'Throw a pearl up (' + K('vpearl') + ') and tap again to catch it with a wind charge, or just use ' + K('wind') + '. Smash from 5 blocks or more.');
  yield* smashDrill(S, egg, 'Stage 3: elytra, up and down', 2, h => h.lastFb >= 11, 'Up with ' + K('wind') + ', ' + K('jump') + ' in the air to glide, ' + K('rocket') + ' to climb. Close the wings high above Egg and drop. 12 blocks or more.');
  egg.actor = false; calm(egg); egg.health = egg.maxH; hero.gliding = false;
  S.hold(true); popIn(mane, clamp(colOf(hero) + 3, 160, 205)); popIn(egg, clamp(colOf(hero) + 6, 162, 207)); hero.dir = 90; S.focus(mane, 1.2);
  yield S.say([
    [M_, "It's the blocks that you fell."],
    [N, 'He taught me the umbrella method too. Blocks above your head, and no mace can come down on you.'],
    [W_, 'What if the mace is like my combat style?'],
    [N, 'So I gave it a name. Gambit.'],
    [N, 'ManePear took it to the grindstone. Density V. All it needed now was Wind Burst I, and the mafia had broken the trial chambers it came from.'],
  ]);
  S.focus(null); yield S.fade(1, 0.03);
}
function* m10b(S) {
  S.world('cage');
  const hero = hero23(S, 138, { noMace: false, dir: 1 }); MUSIC.play('menu');
  yield* goTo(S, 'Look for the book at spawn', 156);
  S.hold(true); const spoke = S.spawn('SpokeIsHere', 160, { team: 2, npc: true, lookAt: hero });
  placeFighter(spoke, hero.x + 50, groundTop(158) + 9 * T32); spoke.hold = 'i:mace'; yield S.until(() => spoke.grounded);
  fxSmash(spoke, 6); SFX.play('smash'); shake(6); hero.vy = 7; hero.kvx = -6; yield S.wait(40); spoke.hold = null; S.focus(spoke, 1.2); hero.dir = 90;
  yield S.say([['SpokeIsHere', 'Did I scare you?'], ['SpokeIsHere', "I'm no longer a copper player."], ['SpokeIsHere', "I've lost everyone I know."]]);
  spoke.hold = 'i:enchanted_book'; yield S.wait(40); spoke.hold = null; SFX.play('levelup'); fxSparkle(hero.x, hero.y, [200, 120, 255], 26);
  yield S.say([[N, 'He owed me a diamond player. Instead he gave me a Wind Burst I book, and we called it even.']]);
  // and then he gets maced
  spoke.npc = false; spoke.team = 1; spoke.actor = true; spoke.totems = 1; spoke.always = true; spoke.floorHP = 0; spoke.hold = 'i:totem_of_undying'; spoke.maxH = 10; spoke.dmgTaken = 1.6; let popd = false; spoke.onPop = () => { popd = true; };
  hero.bounce = 12.5; S.hold(false); S.focus(null); S.objective('Mace Spoke'); G.goalC = colOf(spoke) - 1;
  let t = 0; yield S.until(() => { t++; return popd || t > 60 * 60; });
  G.goalC = null; S.objective(''); spoke.hold = null; calm(spoke); spoke.actor = false; spoke.health = spoke.maxH; S.hold(true); S.focus(spoke, 1.2); yield S.wait(40);
  yield S.say([[W_, "I'm in the mafia now."]]);
  yield S.fade(1, 0.05);
  WORLDS.treehouse({ eggHouse: true }); vanish(spoke, false);
  const egg = S.spawn('eggchan', 182, { team: 1, dir: -1 }); egg.actor = true; egg.dmgTaken = 0.12; egg.floorHP = 0.5; egg.always = true; egg.boss = true; egg.lookAt = hero;
  placeFighter(hero, XC(174), groundTop(174)); hero.dir = 90; hero.health = hero.maxH; G.cam.init = false; S.focus(null);
  yield S.fade(0, 0.05);
  yield* smashDrill(S, egg, 'Test Wind Burst I on Egg', 4, h => h.lastFb >= 1.5, 'Wind Burst I bounces you up lower than Wind Burst III did, so you can chain one smash into the next.');
  S.hold(true); calm(egg); popIn(egg, clamp(colOf(hero) + 3, 160, 206)); hero.dir = 90; S.focus(hero, 1.2);
  yield S.say([[W_, 'This is infinitely easier.']]);
  S.focus(null); yield S.fade(1, 0.03);
}
// ---------------------------------------------------------------------------------------------------
// 11: THE DEAL
// ---------------------------------------------------------------------------------------------------
function* m11a(S) {
  S.world('treehouse', { eggHouse: true, time: 'dusk' });
  const hero = hero23(S, 52, { noMace: false, dir: 1 }); hero.bounce = 12.5;
  const mane = S.spawn(M_, 122, { team: 2, npc: true, lookAt: hero }); MUSIC.play('sad'); S.focus({ x: XC(39), y: rowY(30) }, 1);
  yield S.card('Chapter 11', 'The Deal', 220);
  yield S.say([[N, 'Egg had shown me the entrance to his house. But when I came back, it was empty.']]);
  yield* goTo(S, 'Find ManePear', 117);
  S.hold(true); hero.dir = 90; S.focus(mane, 1.25);
  yield S.say([
    [M_, 'Give me the mace. Give me the mace now.'], [W_, 'Why do you need the mace? ...Wait. Where\u2019s Egg?'],
    [M_, 'They want your mace. If you give me the mace, I deal with the diamond player and we get Egg back.'],
    [W_, 'You sold me out? Is this your idea of training? Is this practice, or some weird grudge thing?'],
    [M_, "There's just things I don't want you to know. I'm the leader of our alliance. You should be listening to me."],
    [W_, "I'm going to go clean up your mess."],
    [M_, "If you go in there, you're just going to die. You're not ready, bro. Your training is not complete."],
  ]);
  mane.lookAt = hero; S.hold(false); S.focus(null);
  G.flags.b = false; setTimeout23(80, () => bubble(mane, "You're making a mistake, bro.", 200));
  yield* goTo(S, 'Go and get Egg', 152);
  yield S.fade(1, 0.04);
}
function fieldScene(S, heroC, flameC, o) {
  S.world('field');
  const hero = hero23(S, heroC, Object.assign({ noMace: false, gaps: 6, dir: 1, spd: 1.18 }, o || {})); hero.bounce = 12.5;
  const egg = S.spawn('eggchan', 154, { team: 2, npc: true, lookAt: hero }); egg.health = 0.5; egg.showHP = true;
  const flame = S.spawn('FlameFrags', flameC, { team: 2, npc: true, lookAt: hero, tier: 'ht2', gaps: 8, spd: 1.18 }); flame.noPearl = false;
  return [hero, egg, flame];
}
function* m11b(S) {
  const [hero, egg, flame] = fieldScene(S, 96, 146);
  MUSIC.play('sad'); S.focus(null);
  yield* goTo(S, 'Go to the coordinates', 138);
  S.hold(true); S.focus(flame, 1.15); hero.dir = 90;
  yield S.say([
    [W_, 'Wait, Flame? Bro, why are you in the mafia?'], ['FlameFrags', "Just give me the mace, bro. I'm not asking."], [W_, 'Give me my Egg back.'],
    ['FlameFrags', "I'll kill Egg right now. He's literally in this box."], ['eggchan', "I'm not yours. Burn my own will, bro."],
  ]);
  flame.npc = false; flame.team = 1; flame.always = true; flame.lookAt = null; flame.kit = 'archer'; flame.bot.ai = 'archer'; flame.slowArrows = true; flame.webber = 0.008; flame.totems = 1; flame.bowHold = true; flame.dmgTaken = 1.25;
  let pops = 0; flame.onPop = () => { pops++; };
  S.hold(false); S.focus(null); MUSIC.play('boss'); G.boss = { p: flame, name: 'FlameFrags' }; S.objective('Mace FlameFrags');
  let t = 0;
  yield S.until(() => { t++; if (pops && t > 60) return true; return t > 60 * 60; });
  if (!pops) popTotem(flame);
  hero.bounce = 12.5; bubble(hero, 'I just popped you in like 10 seconds, and you\u2019re trying to be intimidating.', 210); setTimeout23(200, () => bubble(flame, "You won't do it again.", 170));
  // from here he keeps you floating
  flame.dmgTaken = 0.62; flame.totems = 0; flame.health = flame.maxH; flame.floorHP = 1; let done = false; flame.onFloor = p => { if (t > 60 * 24) done = true; else { p.health = p.maxH * 0.6; p.invuln = 60; fxSparkle(p.x, p.y, [255, 220, 120], 12); SFX.play('eat', { x: p.x }); } };
  hero.totems = Math.max(hero.totems, 2); hero.health = Math.max(hero.health, 7);
  S.objective('He has Slow Falling: your mace is useless in the air'); t = 0; let k = 0;
  const L = [[flame, 'Get out the sky, dude.'], [flame, "Why isn't your mace working?"], [flame, "It's so cheap and stupid. It's for bad players."], [hero, "If I didn't have slow falling, I could at least fight back."]];
  hero.onFloor = () => { if (t > 60 * 24) done = true; };   // Wemmbu does not die here, whatever happens
  yield S.until(() => { t++; hero.floorHP = hero.totems > 0 ? 0 : 0.5; if (t % 540 === 420 && k < L.length) { bubble(L[k][0], L[k][1], 190); k++; } return done || (t > 60 * 45 && k >= L.length); });
  G.boss = null; calm(flame); hero.floorHP = 0; hero.onFloor = null; hero.health = Math.max(hero.health, 6); hero.slowFall = 0; S.objective('');
  S.hold(true); yield S.walkAll([[hero, clamp(colOf(flame), 90, 144) - 4]], true); hero.dir = 90; S.focus({ x: (hero.x + flame.x) / 2, y: hero.y }, 1.15);
  yield S.say([
    [W_, "I'll stop using the mace if you stop using slow falling."],
    ['FlameFrags', "One final fight. No mace, and I won't use slow falling. No restocking."],
  ]);
  S.focus(null); yield S.fade(1, 0.04);
}
function* m11c(S) {
  const [hero, egg, flame] = fieldScene(S, 122, 136, { noMace: true, webs: 64, gaps: 6, totems: 1 });
  flame.npc = false; flame.team = 1; flame.always = true; flame.lookAt = null; flame.kit = 'sword'; flame.webber = 0.014; flame.totems = 3; flame.dmgTaken = 0.9; flame.dmgDealt = 0.6; flame.floorHP = 0; hero.speedT = 60 * 45;
  let pops = 0, done = false, t = 0, k = 0; flame.onPop = p => { pops++; if (pops >= 3) { done = true; p.floorHP = 1; } };
  hero.onFloor = () => { done = true; };
  MUSIC.play('boss'); G.boss = { p: flame, name: 'FlameFrags' }; S.objective('The final fight: no mace, no Slow Falling, no restocks');
  toast('No mace: your sword and ' + K('web') + ' for cobwebs. FlameFrags uses them too: pearl out, or cut yourself free.', 5500);
  yield S.until(() => {
    t++; hero.floorHP = hero.totems > 0 ? 0 : 0.5; if (hero.speedT <= 0 && k === 0) { k = 1; toast('Your Speed II ran out', 2500); bubble(flame, 'You tried to rock that Speed 2. What did Mane tell you?', 220); }
    if (t === 60 * 70) bubble(flame, "It's not too late to give up the mace.", 200);
    return (done && t > 60 * 25) || t > 60 * 170;
  });
  // the last try with the mace: he is standing under a roof, next to Egg
  G.boss = null; calm(flame); hero.floorHP = 0; hero.onFloor = null; hero.health = Math.max(hero.health, 5); hero.noMace = false; hero.slot = 0; paintTouchIcons(); S.objective(''); clearWebs();
  S.hold(true); yield S.fade(1, 0.06);
  placeFighter(flame, XC(148), groundTop(148)); placeFighter(hero, XC(143), groundTop(143)); flame.lookAt = hero; hero.dir = 90; G.cam.init = false; S.focus({ x: XC(149), y: rowY(27) }, 1.15);
  for (let c = 146; c < 150; c++) setB(c, 28, 'obsidian'); yield S.fade(0, 0.06);
  hero.vy = 15; hero.grounded = false; SFX.play('wind'); fxWind(hero.x, hero.y - 40); hero.kvx = 5; yield S.until(() => hero.vy < -4); hero.swing = 18; SFX.play('smashair'); fxDust23(147, 28); shake(5); yield S.until(() => hero.grounded); yield S.wait(20);
  popIn(hero, 143); hero.dir = 90;
  yield S.say([
    [N, 'I tried to mace him anyway. He was standing under a block. The umbrella method.'],
    [N, 'And Egg was poisoned, on half a heart.'],
    ['FlameFrags', 'Give me the mace. Five... four...'], ['FlameFrags', '...three... two...'], ['FlameFrags', 'Are you really that bad of a friend?'],
  ]);
  hero.hold = 'i:mace'; S.hold(false); S.objective('Hand over Gambit: press ' + K('use')); t = 0; let was = hero.key.use;
  yield S.until(() => { t++; hero.x = clamp(hero.x, XC(140), XC(145)); const p = hero.key.use && !was; was = hero.key.use; return (p && t > 20) || t > 60 * 12; });
  S.objective(''); S.hold(true); hero.hold = null; hero.noMace = true; hero.slot = 1; paintTouchIcons(); flame.hold = 'i:mace'; SFX.play('equip', { vol: 1 }); MUSIC.play('sad'); S.focus(flame, 1.25);
  yield S.say([
    ['FlameFrags', "It's going to Clown."], ['FlameFrags', "This is nothing really personal. I'm just doing what I need to do."],
    [W_, "You're not even going to use it. You're just going to give it to Clown."], ['FlameFrags', 'Till next time, I guess.'],
  ]);
  flame.vy = 14; flame.grounded = false; SFX.play('firework'); yield S.wait(18); vanish(flame, false); yield S.wait(30);
  for (let c = 152; c <= 156; c++) for (let r = 25; r <= 27; r++) setB(c, r, 0, 'deco');
  egg.health = egg.maxH; popIn(egg, 147); hero.dir = 90; egg.lookAt = hero; S.focus(hero, 1.1); yield S.wait(70);
  S.focus(null); yield S.fade(1, 0.02);
}
// ---------------------------------------------------------------------------------------------------
// 12: LOST CAUSE
// ---------------------------------------------------------------------------------------------------
function* m12a(S) {
  S.world('field');
  const hero = hero23(S, 130), egg = S.ally('eggchan', 133, { gaps: 4 }); MUSIC.play('sad'); S.focus(hero, 1.1);
  yield S.card('Chapter 12', 'Lost Cause', 240);
  G.items.push({ x: XC(138), y: rowY(27), px: XC(138), py: rowY(27), vx: 0, vy: 3, count: 2, age: 0 }, { x: XC(141), y: rowY(27), px: XC(141), py: rowY(27), vx: 0, vy: 3, count: 3, age: 0 }, { x: XC(144), y: rowY(27), px: XC(144), py: rowY(27), vx: 0, vy: 3, count: 1, kind: 'totem', age: 0 });
  yield* goTo(S, "Pick up what FlameFrags left behind", 144);
  egg.armor = 1; SFX.play('equip'); fxSparkle(egg.x, egg.y, [200, 160, 255], 18); chat('eggchan took some of the gear', '#ffe9a8');
  yield S.wait(60); yield S.fade(1, 0.03);
  WORLDS.treehouse({ time: 'night', eggHouse: true }); G.signs = [{ x: XC(186), y: rowY(24) + T32 / 2, text: 'lost cause', w: 2.6 }];
  placeFighter(hero, XC(70), groundTop(70)); placeFighter(egg, XC(66), groundTop(66)); G.cam.init = false; hero.dir = 90;
  yield S.fade(0, 0.03);
  yield* goTo(S, 'Look for ManePear in the basement', W.stash);
  S.hold(true); popIn(egg, W.stash - 3); egg.lookAt = hero; S.focus(egg, 1.15);
  yield S.say([['eggchan', 'You think he\u2019s still here?'], ['eggchan', "Maybe he's mining."]]);
  yield* goTo(S, 'Look by the table', W.table - 2);
  bubble(hero, 'Mane Bear? Mane Pear?', 180); popIn(egg, W.table - 6); yield S.wait(150);
  S.hold(true); S.focus(egg, 1.15); egg.lookAt = hero;
  yield S.say([['eggchan', "Wasn't this where he was last time?"], ['eggchan', 'I think he left.']]);
  egg.bot.hold = XC(W.table);
  yield* goTo(S, 'Look at the arena', 183);
  S.hold(true); hero.dir = 90; S.focus({ x: XC(186), y: rowY(27) }, 1.7); yield S.wait(130);
  S.hold(false); S.focus(null); S.objective('Break the sign: ' + K('use')); let t = 0, was = true;
  yield S.until(() => { t++; const p = hero.key.use && !was; was = !!hero.key.use; return (p && Math.abs(hero.x - XC(186)) < 4 * T32 && t > 20) || t > 60 * 15; });
  S.objective(''); G.signs = []; SFX.play('arrowhit', { vol: 1 }); for (let i = 0; i < 18; i++) addPart({ x: XC(186) + (rnd() - 0.5) * 60, y: rowY(26), vx: (rnd() - 0.5) * 3, vy: 1 + rnd() * 3, tex: 'b:oak_planks', sub: true, size: 5, life: 34, g: 0.2 });
  yield S.wait(80);
  yield* goTo(S, 'Go back to Egg', W.table + 4);
  S.hold(true); popIn(egg, W.table); egg.lookAt = hero; hero.dir = -90; S.focus({ x: XC(W.table + 2), y: rowY(28) }, 1.3);
  yield S.say([
    ['eggchan', 'You think you know where he is?'], [W_, "I don't think he's coming back."],
    ['eggchan', 'You think we say "bro" too much?'], [W_, 'Yeah, I think so.'],
  ]);
  S.focus({ x: XC(112), y: rowY(70) }, 0.62); yield S.wait(200);
  yield S.fade(1, 0.01);
}

const CHAPTERS_23 = [
  { id: 'm1', title: "You Don't Have That Dog in You", desc: 'ManePear, a master of Minecraft combat, his treehouse, two failed attempts to mace him, and a deal: he keeps the mace, you get trained.', parts: [m1a] },
  { id: 'm2', title: 'Pre-Training', desc: 'The base of the untrimmed. Three marshmallows, and the first spar against ManePear.', parts: [m2a, m2b] },
  { id: 'm3', title: 'The Storehouse', desc: 'The five ranks of the Invisible Mafia, dinner, and a heist in the mesa that gets out of hand.', parts: [m3a, m3b, m3c] },
  { id: 'm4', title: 'Op Loot', desc: 'Op loot boxes, a fake attack, Speed II, and a lesson about honor.', parts: [m4a, m4b] },
  { id: 'm5', title: 'The Shulker Farm', desc: 'Alone against three gold trims, one after another. They restock. So do you.', parts: [m5a, m5b] },
  { id: 'm6', title: 'Branch Out Your Wings', desc: 'Three chestplates, a spar high on the branch, and nowhere to go.', parts: [m6a, m6b] },
  { id: 'm7', title: 'History Is in the Past', desc: "Spoke at spawn, the ruins of the Zam Empire, and an invisible player who isn't allowed to talk.", parts: [m7a, m7b, m7c] },
  { id: 'm8', title: 'The Untrainable Player', desc: "ManePear fights Egg with no armor. The snow civilization, a promise on Egg's name, and a not so fair 1v1 with a diamond trim.", parts: [m8a, m8b, m8c] },
  { id: 'm9', title: 'The Mace Comes Home', desc: "ManePear gives the mace back. Egg won't leave the snow civilization behind.", parts: [m9a, m9b] },
  { id: 'm10', title: 'Gambit', desc: 'The three stages of the mace, and a Wind Burst I book from Spoke.', parts: [m10a, m10b] },
  { id: 'm11', title: 'The Deal', desc: 'Egg is gone. FlameFrags wants the mace.', parts: [m11a, m11b, m11c] },
  { id: 'm12', title: 'Lost Cause', desc: 'Back to the treehouse.', parts: [m12a] },
];

// ===== EPISODES =====
const EPISODES = [
  { id: 'ep154', short: 'Episode 49', tab: 'Episode 49', title: 'How I Saved the World\u2019s Largest Minecraft Server', list: CHAPTERS_154 },
  { id: 'ep23', short: 'Episode 9', tab: 'Episode 9', title: 'I Mastered Minecraft Combat', list: CHAPTERS_23,
    menu() {
      WORLDS.treehouse({ time: 'dusk' });
      const w = spawn('Wemmbu', 122, { team: 2, npc: true, dir: -1 }), m = spawn('ManePear', 118, { team: 2, npc: true, dir: 1 }); w.lookAt = m; m.lookAt = w;
      G.menuCam = [120, 140, 27.4]; G.cam.zoom = 1;
    } },
];
let CHAPTERS = CHAPTERS_154;   // set for real when the save is loaded
const EP = () => EPISODES.find(e => e.id === G.save.ep) || EPISODES[0];
const prog = () => G.save.eps[EP().id];
