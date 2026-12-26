// ===================================================================================================
// EPISODE 3: BREAKING INTO MINECRAFT'S MOST ILLEGAL VAULT (dialogue condensed from the episode's transcript, speakers checked against the wiki's plot
// summaries of this episode and of Spoke's own "How to Destroy the Unstable SMP", which shows the same scenes from his side.
// The automatic captions' names are corrected: "jamato / jamano P" = JamatoP, "Ty / tyat" = Tyrad, "Ron" = RealReeon, "sharill / sharles" = Sharkilz_, "squid" = Only_A_Squid, "parot" = ParrotX2)
// ===================================================================================================
const S3 = 'Spoke3', JM = 'Jamato', PX = 'Parrot', TY = 'Tyrad', RE = 'Reeon', SH = 'Sharkilz', SQ = 'Squid';
// Wemmbu in May 2024: netherite, Nightrider, an axe, 64 obsidian. No mace, no spear, no wind charges: they are not in the game yet
// o.r: the floor to stand on; inside the vault he wears the chestplate, so no elytra there
function hero3(S, c, o) {
  o = o || {}; G.old = true; if (/^(sonic3|halls3|deep3|hall3|carts3|exit3)$/.test(W.kind)) o.elytra = false; const h = S.hero(c, Object.assign({ noMace: true, webs: 16, totems: 1, gaps: 8, rockets: 4, dir: 1 }, o)); h.canWeb = h.webs > 0; h.axe = true; h.blocks = o.blocks != null ? o.blocks : 64;
  h.slot = 1; h.shield = { tex: 'x:shield', up: false, stun: 0, t: 0, shake: 0 }; if (o.armor !== false) h.skin = dress('Wemmbu', 'netherite'); if (o.r != null) placeFighter(h, XC(c), rowY(o.r) - T32 / 2); paintTouchIcons(); return h;
}
const geared = (key, mat) => dress(CAST[key].skin, mat);
function spoke3(S, c, mat, o) { const p = S.spawn(S3, c, Object.assign({ team: 2, npc: true, dir: -1, skin: mat ? geared(S3, mat) : undefined }, o || {})); p.mat = mat; return p; }
function guard3(S, key, c, o) { const p = S.spawn(key, c, Object.assign({ team: 2, npc: true, skin: geared(key, 'netherite'), totems: 1, gaps: 5 }, o || {})); if (o && o.r != null) placeFighter(p, XC(c), rowY(o.r) - T32 / 2); return p; }
const at3 = (p, c, r) => placeFighter(p, XC(c), rowY(r) - T32 / 2), pop3 = (p, c, r) => { at3(p, c, r); fxPearl(p.x, p.y); SFX.play('pearlland', { x: p.x, vol: 0.6 }); };
// people who talk while you play: one bubble after the other
function chatter(L, gap) { let t = 0, i = 0; return hold => { if (hold) return i >= L.length; if (++t % (gap || 230) === 1 && i < L.length) { const [w, x] = L[i++]; if (w.alive && !w.gone) bubble(w, x, Math.max(150, Math.min((gap || 230) - 14, 70 + x.length * 2.6))); } return i >= L.length; }; }
// wait until the scene's item has been used
function* useItem(S, text, ok) { S.hold(false); S.focus(null); S.objective(text + ': ' + KS()); yield S.until(ok); S.objective(''); }

// ---------------------------------------------------------------------------------------------------
// 1: DOES ANYONE ELSE KNOW?
// ---------------------------------------------------------------------------------------------------
function* v1a(S) {
  // the cold open: inside the trap
  S.world('carts3'); const h0 = hero3(S, 52); h0.jam = true; G.hideHud = true; cartRoom(40, 66, 21, 28); MUSIC.play('sad'); S.focus({ x: XC(52), y: rowY(23) }, 1.7); for (let i = 0; i < 30; i++) cartTick();
  yield S.say([[N, "I'm currently surrounded by 5,046 chest minecarts."], [N, "Now, this makes absolutely no sense, until you realize that this makes it so I can't break blocks, place blocks, eat food, use elytra, or do pretty much anything."], [N, 'These chest minecarts are here to protect hundreds of thousands of exploited items. Or at least, that\u2019s what I thought.']]);
  S.focus({ x: XC(52), y: rowY(25) }, 0.55); yield S.wait(60); yield S.fade(1, 0.05);
  resetSceneKeepScript(); S.world('jbase3'); G.fade = 1; const hero = hero3(S, 60, { rockets: 8 }); const sp = spoke3(S, 92, 'diamond', { dir: 1 }), ja = S.spawn(JM, 140, { team: 2, npc: true, dir: -1, skin: geared(JM, 'netherite') }); MUSIC.play('menu');
  hero.y += 9 * T32; hero.py = hero.y; hero.glide = true; hero.grounded = false; S.focus(hero, 0.8); yield S.fade(0, 0.04); yield S.card('Chapter 1', 'Does Anyone Else Know?', 210);
  yield S.say([[N, 'It started when I was just flying back to my base at spawn, when I spotted a new player on the server. Spoke. He was heading to another person\u2019s base.']]);
  sp.walkTo = XC(134); sp.walkCb = () => { sp.dir = 90; sp.lookAt = ja; }; yield* goTo(S, 'Fly after him', 96); hero.glide = false;
  yield S.say([[N, 'And I was bored. So I decided to just pot invis and eavesdrop.']]); specInvis(1); yield* useItem(S, 'Drink the potion of invisibility', () => hero.invis); hero.invT = 0; hero.invis = true; G.special = null; paintTouchIcons();
  // close enough to hear, not close enough to be heard
  if (sp.walkTo != null) { sp.walkTo = null; at3(sp, 134, 25); } sp.lookAt = ja; ja.lookAt = sp; ja.dir = -90; sp.dir = 90; let k = 0, prog = 0, warn = 0, far_ = 0;
  const L = [[ja, "It's been years. This is an exploit that was patched years ago. How is this possible?"], [sp, 'The server is completely... But my armor? This is something that was patched. See this?'], [sp, 'Yeah, take a look at it.'], [ja, 'What? Wait a minute, wait a minute. Does... does anyone else know about this?'], [sp, "Not yet. You're the only one who knows."], [ja, 'Okay. It should stay that way.']];
  G.goalC = 126; toast('Get close enough to hear them, but do not walk into them', 4500); let gap = 0;
  yield S.until(() => {
    const d = Math.min(Math.abs(hero.x - sp.x), Math.abs(hero.x - ja.x)) / T32; G.goalC = d > 11 ? 126 : null; S.objective(d > 11 ? 'Get within earshot \u2192' : d < 2.6 ? 'Too close! Back off' : 'Eavesdrop (' + Math.min(k, L.length) + '/' + L.length + ')');
    if (d < 2.6) { if (++warn === 40) { bubble(ja, 'Did you hear something?', 140); SFX.play('bell', { vol: 0.3 }); } if (warn > 130) { warn = 0; k = Math.max(0, k - 1); hero.kvx = Math.sign(hero.x - 137) * 9; toast('They nearly bumped into you', 1600); } return false; } warn = Math.max(0, warn - 1);
    if (d > 11) return false; if (gap > 0) { gap--; return k >= L.length && gap === 0; } if (k < L.length) { const [w, x] = L[k++]; bubble(w, x, 60 + x.length * 2.5); gap = 70 + Math.round(x.length * 2.1); return false; } return true;
  });
  S.objective(''); G.goalC = null; yield S.say([[N, 'After hearing that, I figured that the longer I stayed here, the riskier it would get.']]); yield* goTo(S, 'Get out, into the cave nearby', W.cave);
  hero.invis = false; hero.dir = -90; yield S.say([[N, 'I knew I had to figure out what exploits JamatoP and Spoke had discovered. The last time Spoke got his hands on exploits, he got creative mode and ended the server he was on.'], [N, 'And I knew that it all started with the armor.']]); yield S.fade(1, 0.05);
}
function* v1b(S) {
  S.world('end3'); const hero = hero3(S, 26, { rockets: 4 }), sp = spoke3(S, 78, 'godset'); MUSIC.play('sad'); S.focus({ x: XC(56), y: rowY(34) }, 0.6);
  yield S.say([[N, 'So I trailed Spoke for the next few days, until I was able to track him down to the stronghold and find him in the End. And of course, he was wearing the same armor.']]);
  yield* goTo(S, 'Catch up with Spoke', 72); sp.lookAt = hero;
  yield* meet(S, sp, 75, [[W_, "Random question. What's that armor that you're wearing? Where'd you get that?"], [S3, 'Oh, um... I got it today. Did some netherite grinding. I\u2019m pretty proud of it. I did some enchanting at the zombie farm.'], [S3, 'Yeah, what about it? Does it look nice? I think it looks awesome.'], [W_, "No, it's ugly. You should feel bad."], [S3, 'Oh. Okay. Well, I\u2019m just here to grab, like, a shulker. Maybe an elytra.']]);
  // he has the elytras. All of them
  hero.dir = 90; let shown = false; addLoot(73, 'b:purple_shulker_box', { label: 'show him what you have', rad: 3, snd: 'boxopen', on: () => { shown = true; for (let i = 0; i < 9; i++) later(i * 5, () => { addPart({ x: XC(73) + (rnd() - 0.5) * 20, y: groundTop(73) + 30, vx: (rnd() - 0.5) * 3, vy: 3 + rnd() * 2, tex: 'i:elytra', size: 13, life: 60, g: 0.12 }); SFX.play('elytra', { vol: 0.25 }); }); } }); yield* use30(S, 'Show him your shulker box', 1, { after: 50 });
  yield S.say([[W_, 'Um, have fun trying to find an elytra, little bro.'], [S3, '...'], [N, 'It was clear Spoke was just going to lie to me, since he obviously had not acquired the armor today. So I needed a new plan.']]); S.focus(null); yield S.fade(1, 0.05);
}
// ---------------------------------------------------------------------------------------------------
// 2: ONE SKILL
// ---------------------------------------------------------------------------------------------------
function* v2a(S) {
  S.world('wonder3'); const hero = hero3(S, 66, { rockets: 0 }), sp = spoke3(S, 100, 'diamond'); MUSIC.play('menu'); S.focus({ x: XC(156), y: rowY(56) }, 0.42); yield S.card('Chapter 2', 'One Skill', 200);
  yield S.say([[N, 'Until, suspiciously, Spoke put out a server-wide recruitment for a project: guarding specific builds called the Wonders.'], [N, "Spoke isn't one to care about builds. This had to somehow be connected to the exploits. So I applied to be a Guardian."], [N, 'But if Spoke caught on to the fact that I was on to him, things could end very badly for me.']]);
  yield* goTo(S, 'Go to the interview', 94);
  yield* meet(S, sp, 97, [[S3, "Hey, it's been a minute. Are you here to get interviewed?"], [W_, 'Like, to be interviewed. Yes.'], [S3, "I've asked every single player on the server this. If you want this position, you're going to have to show me one skill, one talent, that will set you apart from the rest. Why should you be the one protecting the Wonders?"], [S3, 'Do you have a skill in mind?'], [W_, 'Yeah, I do. But we should go somewhere else.'], [S3, 'Oh... I do not have any elytra.'], [W_, "Okay. We'll walk, then."]]);
  S.hold(false); S.focus(null); S.objective('Take him somewhere far away \u2190'); G.goalC = 10; const talk = chatter([[sp, 'Where are we going?'], [sp, "We've been walking for, like, 15 minutes."], [sp, "There better be... There's nothing here, by the way."]], 260); let t = 0;
  yield S.until(() => { t++; talk(); const d = sp.x - hero.x; if (sp.walkTo == null && d > 3.4 * T32) { sp.walkTo = hero.x + 2.6 * T32; sp.walkFast = d > 7 * T32; sp.lookAt = null; } return hero.x < XC(16); });
  S.objective(''); G.goalC = null; yield S.fade(1, 0.05);
}
function* v2b(S) {
  S.world('field3'); const hero = hero3(S, 92, { rockets: 0 }), sp = spoke3(S, 88, 'diamond', { dir: 1 }); MUSIC.play('sad'); sp.lookAt = hero; S.focus({ x: XC(100), y: rowY(30) }, 0.9);
  yield S.say([[W_, "Let me know when you're ready, Spoke."], [S3, "What are you... Ready? There's nothing here."]]);
  let asked = 0, cast = false; special('i:fishing_rod', 'ROD', -1, 70, p => { p.hold = 'i:fishing_rod_cast'; SFX.play('cast', { x: p.x, vol: 0.9 }); later(46, () => { p.hold = null; }); asked++; if (asked === 1) { bubble(hero, 'You ready?', 120); later(70, () => bubble(sp, 'Okay... Yeah, I\u2019m ready. I\u2019m ready.', 170)); } else cast = true; });
  S.hold(false); S.focus(null); hero.dir = 90; S.objective('Take out the fishing rod: ' + KS()); yield S.until(() => asked >= 1); S.objective(''); yield S.wait(190); G.special.t = 0; S.objective('Cast it: ' + KS()); yield S.until(() => cast); G.special = null; paintTouchIcons(); S.objective('');
  later(24, () => { SFX.play('retrieve', { vol: 0.8 }); }); S.hold(true); S.focus({ x: XC(100), y: rowY(30) }, 0.9);
  yield S.say([[S3, "What's it going to be? Oh. You're the fisherman. That's really cool, man."], [S3, 'Oh, and you pulled it. What the... yo, why is it taking forever to... yo, what did you do?']]);
  G.lagT = 330; bubble(sp, "What... is happening?", 150); later(150, () => bubble(hero, 'Oh, just give it a minute, Spoke.', 150)); yield S.wait(170); bubble(sp, "I don't know if maybe the server is dying, or...", 150); S.focus({ x: XC(128), y: rowY(40) }, 0.55); yield S.wait(160);
  // the orbital strike: rings of TNT, one after the other
  for (const [x, dl] of [[132, 0], [122, 50], [142, 50], [132, 100], [114, 130], [150, 130], [126, 170], [138, 170], [158, 200], [132, 230]]) later(dl, () => { G.strikes.push({ x: XC(x), t: 0, n: 0, total: 9, by: null }); }); G.lagT = 0; later(40, () => bubble(hero, 'Okay, there we go.', 120)); later(150, () => bubble(sp, 'What... WHAT? WHAT?!', 200)); yield S.wait(400); shake(10); yield S.wait(90); sp.lookAt = hero;
  S.focus({ x: (hero.x + sp.x) / 2, y: hero.y + 14 }, 1.2);
  yield S.say([[S3, 'What just happened? Oh my God. What...'], [W_, 'That is my skill, Spokey. Do you like my skill?'], [S3, 'Is that what you built on Lifesteal?'], [W_, "Yeah. Except it's not destroyed this time."], [S3, 'Bro, why did you build another one?'], [W_, "I mean, kind of for fun. I'm, like, actually kind of good at building them now. Am I going to use it? I mean, spawn's already gone, if I wanted to use it on the server."], [W_, "So look at what I bring to the table. You'll never know what I'll bring to it."]]);
  yield S.say([[N, 'After seeing the power, that I could destroy the Wonders in a second if I really wanted to, Spoke hired me as a Guardian.'], [S3, "If I catch you inside any of these structures, even the one you're going to be assigned to, you will be kicked off the Guardian team, and further action will be taken."]]); yield S.fade(1, 0.05);
}
// ---------------------------------------------------------------------------------------------------
// 3: GUARDIAN
// ---------------------------------------------------------------------------------------------------
function* v3a(S) {
  S.world('wonder3', { time: 'dusk' }); const hero = hero3(S, 118, { rockets: 0 }), sp = spoke3(S, 200, 'diamond'); sp.gone = true; MUSIC.play('menu'); S.focus({ x: XC(150), y: rowY(50) }, 0.45); yield S.card('Chapter 3', 'Guardian', 200);
  yield S.say([[N, "I didn't want to get on the bad side of someone who could have exploited weapons. Not without a plan, at least. So for the time being, I guarded my Wonder."]]);
  // three doors, one Spoke
  const D = W.doors; let n = 0; const spots = D.map(c => addLoot(c, null, { label: 'sneak inside', rad: 1.6, h: 2, snd: 'dooropen', on: q => { gone30(q); n++; sp.gone = false; pop3(sp, clamp(colOf(hero) + (n % 2 ? 3 : -3), 112, 224), 25); sp.lookAt = hero; hero.kvx = Math.sign(hero.x - sp.x) * 6; const L = ['What are you doing? Not inside. Not even your own.', 'I told you: nobody goes inside the Wonders.', 'You will be kicked off the Guardian team!']; bubble(sp, L[n - 1], 170); later(150, () => { if (n < 3) vanish(sp); }); } }));
  yield* use30(S, 'Try to get inside your Wonder', 3, { after: 150 }); yield S.say([[N, 'Every time I tried to enter, Spoke somehow knew, and would interrupt me. But what I noticed was that, every time Spoke visited a Wonder, he would travel to the End.'], [N, 'Clearly, something was significant about it.']]);
  // follow him: he looks back
  sp.gone = false; pop3(sp, clamp(colOf(hero) - 9, 100, 190), 25); hero.dir = -90; S.hold(false); S.focus(null); G.goalC = 14; let turn = 0, wait = 210, al = 0, far_ = 0; toast('Stay on him. When he turns around, stand still', 5000); sp.lookAt = null;
  yield S.until(() => {
    const d = (hero.x - sp.x) / T32; S.objective('Follow Spoke to the stronghold: ' + Math.max(0, Math.round(d)) + ' blocks' + (al > 0.05 ? '  (he looks suspicious)' : ''));
    if (turn > 0) { turn--; sp.walkTo = null; sp.dir = 90; const moving = Math.abs(hero.vx) > 0.6 || !hero.grounded; if (moving && d < 15 && turn < 62) al += 0.034; if (turn === 70) bubble(sp, pick(['Hm?', 'Is somebody there?', '...']), 80); if (turn === 0) { wait = 170 + randInt(0, 110); sp.lookAt = null; } }
    else { al = Math.max(0, al - 0.002); if (sp.walkTo == null) { sp.walkTo = XC(8); sp.walkFast = false; sp.spdZ = 0.82; } if (--wait <= 0) turn = 80; }
    if (d < 2.5) al += 0.02; far_ = d > 24 ? far_ + 1 : 0; if (far_ > 240) { far_ = 0; pop3(sp, clamp(colOf(hero) - 12, 10, 200), 25); sp.walkTo = null; }
    if (al >= 1) { al = 0; bubble(sp, "Wemmbu? Aren't you supposed to be guarding something?", 170); popIn(hero, Math.min(200, colOf(hero) + 10)); toast('He saw you. Give him some space', 1800); turn = 0; wait = 260; }
    return sp.x < XC(12) && hero.x < XC(26);
  });
  S.objective(''); G.goalC = null; vanish(sp); yield S.say([[N, 'So I held a stakeout in the End, to see if I could figure out what exactly Spoke was doing.']]); yield S.fade(1, 0.05);
}
// ---------------------------------------------------------------------------------------------------
// 4: WHAT YOU BUILDING DOWN THERE, BUDDY?
// ---------------------------------------------------------------------------------------------------
const PIL = c => W.pillars.find(q => q[0] === c);
function* v4a(S) {
  S.world('end3'); const hero = hero3(S, 22, { rockets: 0 }), [hc, hr] = W.hollow, sp = spoke3(S, 118, 'diamond'); at3(sp, 118, hr + 1); sp.dir = 90; for (const [c, n] of W.pillars) if (c !== hc) crystal(XC(c), rowY(25 + n) + 16); MUSIC.play('sad'); S.focus({ x: XC(74), y: rowY(40) }, 0.42); yield S.card('Chapter 4', 'What You Building Down There, Buddy?', 210);
  for (const c of [116, 119, 126]) setB(c, hr + 1, 'purple_shulker_box', 'bg'); setB(128, hr + 1, 'redstone_block', 'bg'); setB(127, hr + 1, 'observer_front', 'bg');
  S.hold(false); S.focus(null); S.objective('Somebody is talking to himself. Find him'); const mut = chatter([[sp, 'All right. Luckily, I can use the building plans that JamatoP gave me...'], [sp, 'So I can just take, I guess, one of these shulkers out at a time.'], [sp, '...and the redstone goes here.'], [sp, 'All right, luckily I can use the building plans...'], [sp, 'One of these shulkers out at a time.']], 250); let t = 0;
  // the voice carries: the closer, the clearer
  yield S.until(() => { t++; const d = Math.abs(hero.x - XC(hc)) / T32; if (d < 26) mut(); else if (t % 200 === 100) G.floats.push({ x: hero.x + 60, y: hero.y + 60, v: 0, label: d < 60 ? '...shulkers...' : '...', t: 0, col: '#9ee8ff' }); G.goalC = t > 60 * 25 ? hc : null; if (sp.walkTo == null && t % 170 === 0) { sp.walkTo = XC(sp.x > XC(122) ? 117 : 127); sp.spdZ = 0.4; sp.walkFast = false; } return d < 2.6; });
  S.objective(''); G.goalC = null; S.hold(true); sp.walkTo = null; yield S.walkAll([[hero, hc - 1]]); hero.dir = 90; at3(sp, hc + 3, hr + 1); sp.dir = -90; S.focus({ x: XC(hc), y: rowY(20) }, 1);
  yield S.say([[W_, "Yo, who's down there? Yo, Spoke! What's up? You doing a little monologue to yourself?"], [S3, 'Where are you?'], [W_, 'What you building down there, buddy?'], [N, "That's when I realized what Spoke had been doing. He had hollowed out the End pillars, and was working inside of them."], [S3, "How long have you been... I don't think you should come down. I can... I can meet you up there."], [W_, "You don't think I should come down there? Why not?"], [S3, "I'm working on an End project."], [W_, 'Project? Wow. I wonder what it is.'], [S3, "Okay, don't. Bro, don't. I've been paying you to protect a Wonder. Aren't you supposed to be there?"], [W_, "Yeah, but, you know, I've noticed a couple of things you've been up to, Spoke."], [S3, "There's nothing even to know about. All you should know is that you need to be protecting a Wonder at the moment."], [W_, "All right, all right. I need to be protecting the Wonder. Let's see if your opinion changes in a sec."]]);
  // four end crystals on the exit portal: the dragon comes back, and with it every pillar as it was
  const P = [89, 91, 93, 95]; let n = 0; for (const c of P) addLoot(c, null, { label: 'place an end crystal', y: rowY(25) + 16, rad: 1.5, h: 1, snd: 'eyeplace', on: q => { gone30(q); n++; crystal(XC(c), rowY(25) + 16, { ex: true }); bubble(sp, [`I'm just here to get shulkers, Woo. I don't know why you're here.`, 'I can easily... Your shulkers, huh? Yeah, cuz, um...', "Woo, I'm actually just going to meet you up there. All right?", 'You don\u2019t have to come to me. I don\u2019t know where you are!'][n - 1], 190); } });
  yield* use30(S, 'Put end crystals on the portal', 4, { after: 20 }); S.hold(true); S.focus({ x: XC(100), y: rowY(40) }, 0.42);
  bubble(hero, 'Yeah, say goodbye to your shulkers, buddy.', 170); const ex = G.crystals.filter(q => q.ex), top = { x: XC(92), y: rowY(62) }; for (const q of ex) q.to = top; SFX.play('endportal', { vol: 0.8 }); yield S.wait(110);
  for (const q of G.crystals) if (!q.ex) q.to = top; yield S.wait(60); let i = 0; for (const [c, h] of W.pillars) later(20 * i++, () => { explode(XC(c), rowY(25 + h), { power: 3, breaks: false, mult: 0, vol: 0.5 }); });
  later(96, () => { const [a, b] = W.room; for (let c = a; c <= b; c++) for (let r = hr + 1; r <= hr + 6; r++) { if (rnd() < 0.2) dust(c, r, 'obsidian', 2); setB(c, r, 'obsidian'); } for (let r = hr + 7; r <= 24; r++) for (const c of [hc, hc + 1]) setB(c, r, r > 23 ? 'end_stone' : 'obsidian'); sp.gone = true; crystal(XC(hc), rowY(25 + PIL(hc)[1]) + 16); SFX.play('boom', { vol: 0.8 }); shake(8); });
  bubble(sp, 'What are you talking about? What is happening? WHAT DID YOU DO?', 150); yield S.wait(130); for (const q of ex) { q.dead = true; } G.crystals = G.crystals.filter(q => !q.ex); explode(top.x, top.y, { power: 6, breaks: false, mult: 0 }); G.flash = 10; dragonStart(XC(92), rowY(52)); SFX.play('dragongrowl', { vol: 1 }); G.boss = { p: G.dragon.bar, name: 'Ender Dragon' }; for (const q of G.crystals) q.to = null; yield S.wait(120);
  sp.gone = false; pop3(sp, hc + 3, 25); sp.lookAt = hero; hero.walkTo = null; at3(hero, hc - 4, 25); hero.dir = 90; S.focus({ x: XC(hc), y: rowY(28) }, 1.1);
  yield S.say([[S3, 'You respawned the dragon?! What is...'], [W_, "So, you want to tell me what you've been up to? Those shulkers in there look kind of valuable. Are they all gone?"], [S3, 'Oh my... Did that actually delete my shulkers? Oh my God. What is wrong with this... What is wrong with YOU?'], [N, 'As Spoke came to the surface, I noticed a distinct lack of his netherite armor. Yet he was still working on something. Meaning it had to go deeper than just some armor.']]); S.focus(null); yield S.fade(1, 0.06);
}
function* v4b(S) {
  S.world('end3'); const [hc, hr] = W.hollow; const [a, b] = W.room; for (let c = a; c <= b; c++) for (let r = hr + 1; r <= hr + 6; r++) setB(c, r, 'obsidian'); for (let r = hr + 7; r <= 24; r++) for (const c of [hc, hc + 1]) setB(c, r, r > 23 ? 'end_stone' : 'obsidian');
  const hero = hero3(S, hc - 5, { rockets: 6 }), sp = spoke3(S, hc, 'diamond', { totems: 1, tier: 'lt5', dmgDealt: 0.14, gaps: 2 }); for (const [c, n] of W.pillars) crystal(XC(c), rowY(25 + n) + 16); dragonStart(XC(96), rowY(54)); G.boss = { p: G.dragon.bar, name: 'Ender Dragon' }; MUSIC.play('sad');
  yield* meet(S, sp, hc - 4, [[W_, "Why don't you give me an answer now?"], [S3, 'Like I said, I came here for shulkers. I was under the impression...'], [W_, "Shulkers filled with redstone? Oh, they're not there anymore. All your hard work, Spoke."], [S3, "Why are you here?! You took all the shulkers from this place, you took all the elytras, you built another orbital cannon on this server! What is wrong with you?"], [S3, 'Look, I came here because Jamato had a little package for me that I was going to pick up.'], [W_, "Not anymore. I'm not even mad. You don't just have shulkers full of redstone, that you spend hours getting, hidden inside of an End pillar, for no reason. I may as well just ask Jamato at this point."], [S3, 'JamatoP needs me. He sent me to the End so I can fight.'], [W_, "I should be talking to Jamato right now. Why am I even here? I actually don't care about you anymore."]]);
  // he hits like a wet towel
  S.hold(false); S.focus(null); MUSIC.play('boss'); sp.npc = false; sp.team = 1; sp.always = true; sp.lookAt = null; sp.noPearl = true; sp.floorHP = 3; sp.onFloor = p => { p.health = p.maxH; }; hero.health = 7; let bites = hero.stats.gaps, t = 0; const tk = chatter([[hero, "Oh, okay. You're trying to kill me now?"], [sp, 'JamatoP sent me here to kill you.'], [hero, 'This is really sad, Spoke.'], [sp, "I mean, yeah, I'm going to kill you. You don't understand."], [hero, 'Are you talking? This is kind of sad.']], 190);
  yield S.until(() => { t++; tk(); S.objective('He is trying to kill you. Eat a golden apple in front of him: ' + K('eat')); if (t % 50 === 0 && hero.health > 8.5) hero.health = 8.5; return hero.stats.gaps > bites && t > 60 * 9 || t > 60 * 45; });
  bubble(hero, "Oh, I have to eat a gapple now. It's really scary.", 170); let popped = false; sp.onPop = () => { popped = true; }; sp.onFloor = null; sp.floorHP = 0; sp.health = sp.maxH; sp.maxH = 10; G.dragon.swoop = 560; S.objective('Now pop his totem'); const tk2 = chatter([[sp, "Woo, I don't think you understand the power I actually have!"], [hero, "And now it's annoying again. All right, you're done."], [sp, "I don't think you understand..."]], 240); t = 0;
  yield S.until(() => { t++; tk2(); if (t > 60 * 60 && !popped) hurt(sp, 9, hero, { pierce: true }); return popped; });
  // he runs: through the gateway, over the outer islands
  sp.invuln = 200; sp.floorHP = 2; sp.onFloor = p => { p.health = 4; p.invuln = 40; }; sp.npc = true; sp.team = 2; S.objective(''); bubble(hero, 'Was that your only totem? Here, heal up. Heal up. Come on, come again!', 200); yield S.wait(90); bubble(sp, 'The power that I have... I don\u2019t think you understand. The moment I...', 170);
  let step = 0; const path = [150, 186, 200, 212, 226]; const flee = () => { sp.walkTo = null; const c = path[step++]; SFX.play('pearlthrow', { x: sp.x, vol: 0.6 }); vanish(sp); later(26, () => { sp.gone = false; pop3(sp, c, 25); sp.y = groundTop(c) + CFG.halfH; sp.lookAt = hero; }); }; flee(); G.dragon.swoop = 0; t = 0; let hold = 0; toast('He is running for the outer islands. The gateway takes you there', 4500);
  yield S.until(() => {
    t++; if (hold > 0) hold--; const d = Math.abs(hero.x - sp.x) / T32, out = hero.x > XC(165); S.objective(!out ? 'Through the end gateway \u2192' : 'Chase Spoke \u2192'); G.goalC = !out ? W.gate : colOf(sp);
    if (!out && Math.abs(hero.x - XC(W.gate)) < 34 && Math.abs(hero.y - rowY(29)) < 4.6 * T32) { SFX.play('endportal', { vol: 0.4, rate: 1.6 }); popIn(hero, 172); hero.dir = 90; G.flash = 6; if (step === 1) flee(); return false; }
    if (out && !sp.gone && d < 2.6 && hold === 0 && step < path.length) { hold = 60; fxHit(sp, true); SFX.play('hurt', { x: sp.x }); bubble(sp, ['Okay, yeah, I\u2019m going to...', 'My God, what? Holy...', 'Me? Oh wait, what?'][step % 3], 120); flee(); return false; }
    return step >= path.length && !sp.gone && d < 11 && hold === 0;
  });
  S.objective(''); G.goalC = null; S.hold(true); S.focus({ x: XC(228), y: rowY(28) }, 0.9); bubble(hero, 'Go scurry away, buddy! You lost your chance to have an actual... conversation.', 190); yield S.wait(120);
  hero.dir = 90; SFX.play('pearlthrow', { vol: 0.8 }); addPart({ x: hero.x, y: hero.y + 14, vx: 7, vy: 6, g: 0.22, tex: 'i:ender_pearl', size: 9, life: 80 }); yield S.wait(40); vanish(sp); yield S.wait(40);
  yield S.say([[W_, 'Oh, I missed that pearl. Oh wait, what? No...'], [W_, "Yo, wait. What? No way. This is not a makeable pearl. There's no way."], [N, 'Okay, so I may have bricked, and I had lost Spoke. But at this point, I realized it didn\u2019t really matter. I could just talk to JamatoP, the other person who clearly knew something about the exploits.']]); G.dragon = null; G.boss = null; yield S.fade(1, 0.05);
}
// ---------------------------------------------------------------------------------------------------
// 5: JUST CHEST STORAGE
// ---------------------------------------------------------------------------------------------------
function* v5a(S) {
  S.world('jbase3', { time: 'overcast', gone: true }); const hero = hero3(S, 92, { rockets: 3 }); MUSIC.play('sad'); S.focus({ x: XC(120), y: rowY(31) }, 0.7); yield S.card('Chapter 5', 'Just Chest Storage', 200);
  const L = [[124, 'x:chest', 'look inside', 'Empty.'], [143, null, 'look at the shelves', 'All of it. Gone.'], [156, 'x:chest', 'look inside', 'Not even a stick.']]; let n = 0; for (const [c, tex, label, x] of L) addLoot(c, tex, { label, on: () => { n++; bubble(hero, x, 130); } });
  yield* use30(S, "Search JamatoP's base", 3, { after: 60 }); yield S.say([[N, 'So I headed back to his base. But when I got there, it was completely abandoned. I searched Spoke\u2019s base as well.'], [N, 'And I quickly realized that both JamatoP and Spoke had completely vanished. But there was one place I hadn\u2019t checked yet.'], [N, 'The Wonders.']]); yield S.fade(1, 0.05);
}
// Spoke's glitched armor: every hit wears it, only the helmet (Ctrl) and the boots (Escape) give in
function* v5b(S) {
  S.world('under3'); const hero = hero3(S, 63, { rockets: 0, gaps: 10, totems: 2 }), sp = spoke3(S, 110, 'diamond', { totems: 1, tier: 'lt3', gaps: 5, dmgDealt: 0.8 }); MUSIC.play('sad'); sp.dir = 90; addLoot(W.stand, 'i:netherite_chestplate', { off: true, h: 1.5, w: 1.5 }); S.focus({ x: XC(112), y: rowY(30) }, 0.95);
  yield S.say([[S3, "Oh my God. Oh my God, it's actually still here. The items are okay. Jesus Christ, bro. I actually thought I... Oh, I got to block this up."]]); yield* goTo(S, 'Go in', 98);
  yield* meet(S, sp, 104, [[W_, "What's still here, Spoke?"], [S3, 'Woo! What are you doing inside of the Wonder?! I told you not to come in here!'], [W_, 'I think I see...'], [S3, "There's literally nothing here for you. This is just a storage room. There's just... there's just chest storage."], [W_, 'Cool-looking armor. Cool-looking armor. Hm. Arrows...'], [S3, "It's just storage. That's it. You're kind of just wasting your time here. I think it's just better you start digging out of here. I can help you out! Just, yeah, dig through the wall."], [W_, 'Why would I do that, Spoke?'], [S3, "Um. I think I'm going to go for a while, Woo. I think I'm going to take a little trip. I'm just here to pack things up. You know. Packing things up."], [S3, 'Are you going to keep watching, or are you going to start leaving now?'], [W_, "I'm going to be leaving."]]);
  S.hold(false); S.focus(null); MUSIC.play('boss'); sp.npc = false; sp.team = 1; sp.always = true; sp.lookAt = null; giveShield(sp, 'x:shield'); G.boss = { p: sp, name: 'SpokeIsHere' }; let popped = 0; sp.popFirst = true; sp.onPop = () => { popped++; }; sp.floorHP = 1.5; sp.onFloor = p => { p.regenN = 5; p.regenT = 15; p.invuln = 60; }; toast('Slot ' + K('s1') + ' is the axe: it knocks shields down. ' + K('lunge') + ' blocks a way off, ' + K('wind') + ' towers up', 6500);
  const c1 = chatter([[sp, 'Jesus! Wait, how did you... Yo, chill! Chill!'], [hero, "You're dead."], [sp, "No, that's insane. That's insane!"], [sp, "Woo, you'll never find out what's actually truly... Remember, this is not worth it!"]], 300); let t = 0; S.objective('Beat Spoke to it');
  yield S.until(() => { t++; c1(); return popped >= 1 && t > 60 * 14 || t > 60 * 80; });
  // he gets to the stand
  S.objective(''); sp.npc = true; sp.team = 2; if (sp.shield) sp.shield.up = false; S.hold(true); pop3(sp, W.stand - 1, 25); sp.dir = 90; S.focus(sp, 1.3); yield S.wait(30); G.loot = []; SFX.play('equip', { vol: 1 }); sp.skin = geared(S3, 'godset'); fxSparkle(sp.x, sp.y, [255, 60, 60], 30); yield S.wait(50);
  yield S.say([[W_, 'How did you get that...'], [S3, 'You get nothing out of this. I hope you realize that. You get absolutely nothing out of this.']]);
  // break Ctrl and Escape
  const G2 = { helmet: 1, boots: 1 }; sp.dmgTaken = 0.5; sp.dmgDealt = 0.95; sp.floorHP = 2; sp.totems = 1; sp.health = sp.maxH; let last = sp.stats, hp0 = 0, mask = 15; hp0 = hero.stats.dealt; sp.armorMat = null; let h0 = hero.stats.dealt; sp.npc = false; sp.team = 1; S.hold(false); S.focus(null); t = 0;
  const c2 = chatter([[hero, 'What is this pickaxe? So weak. Hey, buddy!'], [sp, 'Oh my God, you are so annoying!'], [hero, 'And now you trapped yourself. Hey, buddy.'], [sp, "Dude, just... why would you just give it to me, dude?"]], 320);
  const brk = k => { G2[k] = 0; mask &= k === 'helmet' ? ~1 : ~8; sp.skin = dress(CAST[S3].skin, 'godset', mask); SFX.play('armorbreak', { vol: 1 }); shake(7); fxSparkle(sp.x, sp.y + (k === 'helmet' ? 26 : -26), [255, 70, 70], 26); for (let i = 0; i < 16; i++) addPart({ x: sp.x + (rnd() - 0.5) * 24, y: sp.y + (k === 'helmet' ? 26 : -26), vx: (rnd() - 0.5) * 5, vy: 2 + rnd() * 3, tex: 'b:netherite_block', sub: true, size: 4, life: 34, g: 0.25 }); if (k === 'helmet') { bubble(hero, 'Wait, did your helmet pop? You popped the glitched helmet!', 190); chat('Ctrl, the glitched helmet, is broken', '#ff8a8a'); } else { bubble(hero, "Oh my God, the boots! There's only two...", 190); chat('Escape, the glitched boots, are broken', '#ff8a8a'); } };
  yield S.until(() => {
    t++; c2(); const d = hero.stats.dealt - h0; if (d > 0) { h0 = hero.stats.dealt; if (G2.helmet > 0) { G2.helmet = Math.max(0, G2.helmet - d * 0.052); if (G2.helmet <= 0) brk('helmet'); } else if (G2.boots > 0) { G2.boots = Math.max(0, G2.boots - d * 0.06); if (G2.boots <= 0) brk('boots'); } }
    S.objective(G2.helmet > 0 ? 'Break the glitched helmet, Ctrl: ' + Math.ceil(G2.helmet * 100) + '%' : 'Break the glitched boots, Escape: ' + Math.ceil(G2.boots * 100) + '%'); if (sp.totems < 1) sp.totems = 1; if (t > 60 * 150) { if (G2.helmet > 0) brk('helmet'); brk('boots'); } return G2.boots <= 0;
  });
  // bedrock between you and him
  S.objective(''); G.boss = null; sp.npc = true; sp.team = 2; yield S.wait(70); S.hold(true); const s = sp.x > hero.x ? 1 : -1, bc = clamp(colOf(hero) + s * 4, 74, 156); pop3(sp, clamp(bc + s * 3, 72, 158), 25); sp.lookAt = hero; for (let r = 25; r <= 38; r++) { setB(bc, r, 'bedrock'); } SFX.play('stoneplace', { vol: 1 }); hero.dir = s * 90; S.focus({ x: XC(bc), y: rowY(28) }, 1.1); yield S.wait(30);
  yield S.say([[S3, "You know, whatever. Just... screw you, man. I'm just going to kill you!"], [W_, "Wait, no way I brick out like this!"], [S3, 'You might want to get a new keyboard, buddy.']]); vanish(sp); yield S.wait(50); for (let r = 25; r <= 38; r++) setB(bc, r, 0);
  S.focus(hero, 1.1); bubble(hero, '...I can hear him. Through the wall.', 130); yield S.wait(110);
  yield S.say([[S3, 'My armor... which is an absolute miracle. Obviously, I had to use the barrier. I had to use the bedrock. I don\u2019t think that should be my worry at the moment.'], [S3, 'My worry should now be to destroy the rest of the machines. Because the last thing I want is for that dude to learn how to abuse these.']]);
  let k = 0; for (const c of [132, 136, 141]) addLoot(c, 'x:chest', { label: 'open', on: () => { k++; if (k === 3) bubble(hero, 'He took everything. During the fight.', 150); } }); yield* use30(S, 'Look into his chests', 3, { after: 80 }); yield S.say([[N, 'I had once again lost Spoke. And even worse, when I doubled back inside, he had managed to grab everything out of the chests during our fight.'], [N, "Clearly, there were more exploited items, that would have to be stashed somewhere. But I didn't even know where to begin looking."]]); yield S.fade(1, 0.05);
}
// ---------------------------------------------------------------------------------------------------
// 6: MILLIONS OF BLOCKS OUT
// ---------------------------------------------------------------------------------------------------
function* v6a(S) {
  S.world('pyramid3'); const hero = hero3(S, 56, { rockets: 3 }), pa = S.spawn(PX, 84, { team: 2, npc: true, dir: 1, skin: geared(PX, 'netherite') }); MUSIC.play('sad'); S.focus({ x: XC(126), y: rowY(40) }, 0.4); yield S.card('Chapter 6', 'Millions of Blocks Out', 200);
  yield S.say([[N, 'Until the Wonders started being destroyed. Presumably in order to cover up what was underneath them from the rest of the server.'], [N, 'But luckily for me, this angered another player on the server, who wanted to preserve the Wonders without knowing their true purpose. ParrotX2.']]);
  yield* goTo(S, 'Go to Parrot', 78); yield* meet(S, pa, 81, [[PX, 'The Pyramid is gone too. Do you have any idea who would do this?'], [W_, "It's an orbital cannon. And it's not mine."], [PX, "There's something in the rubble. Look around, tell me what you find."]]);
  let n = 0; for (const [c, tex, label, x] of [[108, 'b:observer_front', 'what is this?', 'Redstone. Observers, pistons...'], [131, 'b:redstone_block', 'what is this?', 'That was a machine. Under a pyramid.'], [152, 'b:slime_block', 'what is this?', '(I know exactly what this is.)']]) addLoot(c, tex, { label, on: () => { n++; bubble(hero, x, 170); } }); yield* use30(S, 'Look at what the crater uncovered', 3, { after: 60 });
  popIn(pa, clamp(colOf(hero) + 4, 96, 170)); yield* meet(S, pa, null, [[W_, 'Probably just a cobblestone duper. Useless.'], [PX, "Cobble dupers don't look like that."], [W_, 'Do you want to save the rest of the Wonders, or not? Then we need to find his cannon.'], [PX, 'We can use the lag. The server lags when he fires. With the speed of the TNT and the time it takes, we can work out how far away it is.'], [N, 'And after a little bit of manipulation, Parrot gave me Spoke\u2019s location.']]); yield S.fade(1, 0.05);
}
function* v6b(S) {
  S.world('worm3'); const hero = hero3(S, 6, { rockets: 9 }); MUSIC.play('menu'); S.focus({ x: XC(40), y: rowY(34) }, 0.6); yield S.say([[N, 'Directly after, I flew millions of blocks out, until I found it.']]); hero.y += 13 * T32; hero.py = hero.y; hero.glide = true; hero.grounded = false; hero.dir = 90;
  S.hold(false); S.focus(null); G.goalC = 114; S.objective('Fly \u2192  (' + K('rocket') + ' for a rocket)'); let z = 1, t = 0, said = false;
  yield S.until(() => { t++; const f = clamp((hero.x - XC(30)) / (XC(100) - XC(30)), 0, 1); z += ((1 - 0.55 * f) - z) * 0.03; G.cam.zoom = z; if (t % 60 === 0 && hero.rockets < 2) hero.rockets = 3; if (!said && f > 0.5) { said = true; bubble(hero, "It's... It's crazy.", 170); } if (hero.y < rowY(22)) { hero.vy = 13; hero.grounded = false; SFX.play('splash', { x: hero.x, vol: 0.4 }); } return hero.x > XC(104) && hero.grounded || hero.x > XC(118); });
  S.objective(''); G.goalC = null; S.hold(true); hero.glide = false; popIn(hero, 112); hero.dir = 90; S.focus({ x: XC(165), y: rowY(74) }, 0.2); yield S.wait(150); yield S.say([[N, 'If Spoke had stashed the items anywhere, this would be it.']]); S.focus({ x: XC(118), y: rowY(30) }, 0.9); yield S.wait(50); yield S.fade(1, 0.05);
}
// ---------------------------------------------------------------------------------------------------
// 7: THE FIRST DEFENSE
// ---------------------------------------------------------------------------------------------------
function* v7a(S) {
  S.world('worm3'); const hero = hero3(S, 112, { rockets: 0, totems: 2, gaps: 9 }), ty = guard3(S, TY, 186, { dir: -1, totems: 2, gaps: 6 }); MUSIC.play('sad'); S.focus({ x: XC(122), y: rowY(30) }, 0.9); yield S.card('Chapter 7', 'The Wormhole', 200);
  fill3(126, 129, 25, 27, 0); digWall(126, 25, 27, 'purple_concrete'); digWall(127, 25, 27, 'blue_concrete'); digWall(128, 25, 27, 'crying_obsidian', { w: 2, soft: 0.5 });
  S.hold(false); S.focus(null); S.objective('Dig in at the bottom: ' + K('use')); G.goalC = 126; yield S.until(() => { G.goalC = G.walls.every(w => w.gone) ? null : G.walls.find(w => !w.gone).c; return G.walls.every(w => w.gone); }); toast('Soul sand, then lava. Jump from block to block', 4000); let t = 0; S.objective('Get past the lava \u2192'); G.goalC = 158;
  const tick = () => { t++; const c = colOf(hero); hero.soul = c >= 130 && c <= 142 && hero.y < rowY(26) + 20; }; yield S.until(() => { tick(); if (t % 260 === 130 && hero.x > XC(136)) G.floats.push({ x: hero.x + 200, y: hero.y + 40, v: 0, label: 'hello?', t: 0, col: CAST[TY].color }); return hero.x > XC(157); });
  S.objective(''); G.goalC = null; ty.walkTo = XC(166); ty.walkFast = true; ty.lookAt = hero; yield S.wait(70);
  yield* meet(S, ty, null, [[TY, 'Hello? ...Oh, hi.'], [W_, 'Tyrad! Uh, yo. What are you doing here, bro?'], [W_, "That lava... Are you stuck in your own prison?"], [TY, "Yo, what's up. Oh. You got in. Well, the prison's kind of working as intended."], [N, 'Tyrad was one of the guards. And he was wearing full netherite.']]);
  S.hold(false); S.focus(null); MUSIC.play('boss'); enlist([ty]); ty.always = true; ty.popFirst = true; ty.floorHP = 2; ty.onFloor = p => { p.regenN = 7; p.regenT = 15; p.invuln = 60; }; giveShield(ty, 'x:shield'); G.boss = { p: ty, name: 'Tyrad, guard of the vault' }; t = 0; const c1 = chatter([[ty, 'Oh my gosh. He\u2019s actually, like, crazy.'], [hero, 'What the... oh my God. Okay, go!'], [ty, "Okay, that's doing damage."], [hero, 'Oh my gosh. Okay, okay...']], 280); S.objective('Hold your own against Tyrad'); const t0 = hero.totems;
  yield S.until(() => { t++; c1(); return t > 60 * 42 || (hero.totems < t0 && t > 60 * 14); });
  // out with a chorus fruit
  specChorus(-1); G.special.use = p => { SFX.play('eat', { vol: 0.6 }); popIn(p, 110); hero.dir = 90; G.flags.out = true; }; toast('This is not going anywhere. Eat a chorus fruit', 3200); yield* useItem(S, 'Get out: eat a chorus fruit', () => G.flags.out);
  G.special = null; paintTouchIcons(); G.boss = null; ty.npc = true; ty.team = 2; yield S.wait(40); bubble(hero, 'Oh, there you go. Oh... bye, Tyrad.', 170); yield S.wait(130); yield S.fade(1, 0.06);
}
function* v7b(S) {
  S.world('worm3'); fill3(126, 129, 25, 27, 0); fill3(126, 129, 25, 27, 'obsidian', 'bg'); const hero = hero3(S, 120, { rockets: 0, totems: 2, gaps: 8 }), ty = guard3(S, TY, 164, { dir: -1, totems: 2, gaps: 6 }); MUSIC.play('boss'); let hits = 0, t = 0; ty.lookAt = hero; S.focus({ x: XC(140), y: rowY(30) }, 0.8); yield S.say([[N, 'So I healed up, and went right back in. This time, with TNT minecarts.']]);
  enlist([ty]); ty.always = true; ty.popFirst = true; ty.floorHP = 2; ty.onFloor = p => { p.regenN = 7; p.regenT = 15; p.invuln = 60; }; giveShield(ty, 'x:shield'); G.boss = { p: ty, name: 'Tyrad, guard of the vault' }; specCart(-1); S.hold(false); S.focus(null); const c1 = chatter([[ty, "You're chilling, you're chilling..."], [hero, 'Oh, there you go!'], [ty, 'Okay, that\u2019s doing damage!'], [ty, 'Oh shoot. Where you at?']], 300);
  let hp = ty.health + ty.totems * 10; toast('Roll a TNT minecart at him: ' + KS(), 4500); let seen = new Set();
  yield S.until(() => { t++; c1(); for (const f of G.flasks) if (f.k === 'cart' && f.fuse <= 1 && !seen.has(f)) { seen.add(f); if (Math.hypot(f.x - ty.x, f.y - ty.y) < 100) { hits++; SFX.play('orb', { vol: 0.8 }); } } S.objective('Cart Tyrad (' + Math.min(hits, 4) + '/4)'); return hits >= 4 && t > 60 * 24 || t > 60 * 110; });
  specInvis(1); toast('Now get away from him: ' + KS(), 3500); yield* useItem(S, 'Drink an invisibility potion', () => hero.invis); G.special = null; paintTouchIcons(); G.boss = null; ty.npc = true; ty.team = 2; ty.walkTo = null; patrol(ty, 134, 172, { see: 7, slow: 0.7 }); bubble(ty, 'Reveal yourself and die!', 170); G.goalC = 214; S.objective('Slip past him, deeper into the vault \u2192'); t = 0; if (hero.x < XC(150)) toast('Keep away from where he looks', 3000);
  yield S.until(() => { t++; const s = stealthTick(); if (t % 300 === 150) bubble(ty, pick(['Where you at?', 'Oh shoot, where you at?', 'I know you\u2019re in here.']), 130); if (s) { s.pt.al = 0; bubble(ty, 'There you are!', 100); hurt(hero, 1.4, ty, { dir: Math.sign(hero.x - ty.x) || 1, kb: 1.4 }); hero.kvx = Math.sign(hero.x - ty.x || 1) * 12; } return hero.x > XC(208); });
  patrolOff(ty); S.objective(''); G.goalC = null; yield S.say([[N, 'And just like that, I was past the first defense.']]); yield S.fade(1, 0.05);
}
