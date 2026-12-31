// ===== PRACTICE: one hard move at a time, thirty seconds each =====
// The page lies over the real arena: on the left the moves, on the right somebody shows the chosen one, in the game itself. "Start" and it is you.
// Every move is an entry in PRMOVES: start() sets the scene, pal() is what the partner does, tick()/hurt()/tele() count, auto() is the one who shows it (and proves in the tests that it can be done).
// What is kept: your best of every move, nothing else.
const PRC = 150, PRA = 128, PRB = 172, PRG = 24;                                                   // the middle of the arena, its two ends (columns) and the ground (row)
const PRLV = [['ht5', 'Easy'], ['ht4', 'Medium'], ['ht3', 'Hard'], ['ht2', 'Very hard'], ['ht1', 'Merciless']];
const PR = { kit: '', move: 'smash', from: '', res: null, warm: false, seen: false };
const prSave = () => G.save.practice, prBest = id => prSave().best[id] || 0, prOn = () => !!(G.match && G.match.pr), prDemo = () => !!(G.match && G.match.pr && G.match.pr.demo);
function normPractice(d) { d = d && typeof d === 'object' ? d : {}; const o = { best: {}, lv: PRLV.some(q => q[0] === d.lv) ? d.lv : 'ht4', last: '' }; for (const m of PRMOVES) { const n = d.best && +d.best[m.id]; if (Number.isFinite(n) && n > 0) o.best[m.id] = Math.min(999, Math.round(n)); } o.last = PRMOVES.some(m => m.id === d.last) ? d.last : 'smash'; return o; }

// ---------- small helpers ----------
const prGround = () => rowY(PRG) + T32 / 2, prX = c => XC(clamp(c, PRA + 1, PRB - 1)), prDist = (a, b) => Math.abs(a.x - b.x) / T32, prSide = (a, b) => Math.sign(b.x - a.x) || 1;
const prGo = (p, x, near) => Math.abs(x - p.x) <= (near || 8) ? {} : x > p.x ? { right: true } : { left: true };
// a place so many blocks away from somebody, on the side with more room (or on the wanted one, if there is room)
function prAway(p, lo, hi, side) { const c = (p.x - XC(0)) / T32, n = lo + rnd() * (hi - lo); let s = side || (c > PRC ? -1 : 1); if (c + s * n < PRA + 1 || c + s * n > PRB - 1) s = -s; return prX(c + s * n); }
// how high a pearl is caught when the second press comes d steps after the first: the same flight as in the game
// So many steps between the two presses the light may ask for. The lowest one can be met with 83 to 180 ms, the highest one with 220 to 380 ms. Lower ones would need a double press that no hand is quick enough for,
// and later the pearl comes down again. The next pearl is ready when you have landed: thrown in the air, everything would be higher than the light
const PRCAT = [8, 20];
const prCatchAt = d => { const C = CFG.pearl; let y = 14 + CFG.halfH, v = C.vSpeed, z = y, w = C.wcSpeed; for (let t = 0; t < 120; t++) { y += v; v -= C.vGrav; if (t >= d) { z += w; w -= C.wcGrav; if (z >= y - C.catchDist) return (z + y) / 2; } } return 0; };
function prPoint(P, x, y) {
  P.n++; P.row++; P.top = Math.max(P.top, P.row); P.pop = 12; P.hint = ''; P.ok = G.tick; if (P.demo) return; fxSparkle(x, y, [255, 226, 122], 12);
  rfSnd('rktick', { rate: Math.pow(2, RFUP[Math.min(P.row - 1, RFUP.length - 1)] / 12), vol: 1.35 }); if (P.best && P.n === P.best + 1) { P.gold = G.tick; rfSnd('rkround1', { at: .06, vol: .8 }); }
}
function prMiss(P, text) { P.row = 0; P.bad++; if (text && !(P.hintT > 60 && P.hint === text)) { P.hint = text; P.hintT = 130; } }

// ---------- the moves ----------
const PRMOVES = [
  { id: 'smash', name: 'Mace smash', pics: ['i:mace', 'i:wind_charge'], kits: ['spear', 'elytra', 'all', 'skyfall'], unit: ['smash', 'smashes'], T: 30, keys: [['wind', 'Jump up'], ['use', 'Smash']],
    say: 'Jump with a wind charge and hit on the way down. Every smash throws you back up, so you never have to land.', first: () => `${prK('wind')} up, then ${prK('use')} on the way down`,
    start(P, h, f) { P.to = f.x; }, pal: (P, f) => prGo(f, P.to),
    tick(P, h) { if (h.grounded && G.tick - P.ok > 20) P.row = 0; },
    hurt(P, o, h, f) { if (o.smash) { prPoint(P, f.x, f.y); P.to = prAway(h, 1.5, 5, rnd() < .5 ? 1 : -1); } else if (!o.crit) prMiss(P, 'Too low. Fall at least two blocks'); },
    auto(P, h, f) { const k = prGo(h, f.x, 14); if (h.grounded) { if (!h.cd.wind) k.wind = true; } else if (h.vy < 0 && h.y - f.y < 96 && Math.abs(h.x - f.x) < 80) k.use = true; return k; } },
  { id: 'catch', name: 'Pearl catch', pics: ['i:ender_pearl', 'i:wind_charge'], kits: ['spear', 'all', 'skyfall'], unit: ['catch', 'catches'], T: 30, keys: [['vpearl', 'Pearl up, again to catch it']],
    say: 'Throw a pearl straight up and press again: a wind charge flies after it, and you appear where the two meet. Later means higher. Meet them inside the light.', first: () => `${prK('vpearl')} once, wait, ${prK('vpearl')} again`,
    start(P, h, f) { f.look = true; placeFighter(f, XC(PRC + 7)); placeFighter(h, XC(PRC)); P.d = 9; P.y = prCatchAt(9); }, pal: () => ({}),
    tick(P, h) { const v = G.proj.find(q => q.k === 'vpearl' && q.o === h); if (!v && !h.grounded && h.cd.pearl < 2) h.cd.pearl = 2; if (v) P.v = true; else if (P.v) { P.v = false; if (G.tick - (P.ct || -99) > 2) prMiss(P, 'Press again while the pearl still flies up'); } },
    caught(P, h, y) { P.ct = G.tick; const d = y - prGround() - P.y; if (Math.abs(d) <= 42) { prPoint(P, h.x, h.y); let n; do n = PRCAT[0] + Math.floor(rnd() * (PRCAT[1] - PRCAT[0] + 1)); while (Math.abs(n - P.d) < 4); P.d = n; P.y = prCatchAt(n); } else prMiss(P, d < 0 ? 'Too low. Press the second time a little later' : 'Too high. Press the second time a little sooner'); },
    draw(P) { const y = prGround() + P.y + CFG.halfH; prLight(XC(PRC - 6), XC(PRC + 6), y - 42, y + 42, P.ok && G.tick - P.ok < 14 ? 1 : 0); },
    auto(P, h) { const k = prGo(h, XC(PRC), 40); if (P.t0 != null && G.tick - P.t0 === P.d) { P.t0 = null; k.vpearl = true; } else if (P.t0 == null && h.grounded && !h.cd.pearl && !G.proj.length) { k.vpearl = true; P.t0 = G.tick; } if (P.t0 != null && G.tick - P.t0 > 40) P.t0 = null; if (k.vpearl) { delete k.left; delete k.right; } return k; } },
  { id: 'lunge', name: 'Spear lunge', pics: ['i:netherite_spear'], kits: ['spear', 'all', 'skyfall'], unit: ['hit', 'hits'], T: 30, keys: [['lunge', 'Lunge'], ['jump', 'From the air it is faster']],
    say: 'The spear hits as hard as you are fast. Lunge when you are almost there: only hits at full speed count.', first: () => `Run in, then ${prK('lunge')} at the last moment`,
    start(P, h, f) { placeFighter(h, XC(PRC - 5)); placeFighter(f, XC(PRC + 2)); }, pal: () => ({}),
    tick(P, h, f) { if (P.go && G.tick >= P.go) { P.go = 0; teleport(f, prAway(h, 6, 10, P.sd = -(P.sd || 1)), prGround()); } },
    hurt(P, o, h, f) { if (o.sound !== 'spearhit') return; if (h.lungeFast) { prPoint(P, f.x, f.y); if (!P.go) P.go = G.tick + 20; } else prMiss(P, 'Too slow. Lunge closer to them'); },
    auto(P, h, f) { const d = Math.abs(h.x - f.x), k = prGo(h, f.x, 4), was = h.prev.lunge; if (P.go) return {}; if (!was && !h.cd.lunge && (d > 290 || d < 104)) k.lunge = true; return k; } },
  { id: 'dive', name: 'Elytra dive', pics: ['i:elytra', 'i:mace'], kits: ['elytra', 'all', 'skyfall'], unit: ['dive', 'dives'], T: 45, keys: [['jump', 'Open the wings'], ['rocket', 'Rocket'], ['use', 'Fold and smash']],
    say: 'Fly up over them, fold the wings and fall on them with the mace. You have to use the wings before every hit.', first: () => `${prK('wind')} up, ${prK('jump')} for the wings, ${prK('rocket')} rocket, ${prK('use')} to fold them`,
    start(P, h, f) { placeFighter(h, XC(PRC - 8)); placeFighter(f, XC(PRC + 4)); }, pal: () => ({}),
    tick(P, h, f) { if (h.glide) P.fly = true; if (P.go && G.tick >= P.go) { P.go = 0; teleport(f, prAway(h, 8, 13, P.sd = -(P.sd || 1)), prGround()); } },
    hurt(P, o, h, f) { if (!o.smash) return; if (P.fly) { P.fly = false; prPoint(P, f.x, f.y); if (!P.go) P.go = G.tick + 18; } else prMiss(P, 'Open the wings first'); },
    auto(P, h, f) { const k = {}, up = h.y - f.y, dx = f.x - h.x; if (h.glide) { const tx = clamp(dx / 200, -1, 1), a = [tx, up < 300 ? 1 : .1], d = Math.hypot(a[0], a[1]); h.flyTo = [a[0] / d, a[1] / d]; if (h.rocketT <= 0 && !h.prev.rocket && up < 270) k.rocket = true; if (Math.abs(dx) < 34 && up > 250) k.use = true; return k; } if (h.grounded) { if (!h.cd.wind) k.wind = true; return k; } if (!P.fly) { if (h.vy < 7 && !h.prev.jump) k.jump = true; } else Object.assign(k, prGo(h, f.x, 10)); return k; } },
  { id: 'dodge', name: 'Dodge the mace', pics: ['i:mace', 'x:arrow_away'], kits: ['spear', 'elytra', 'all', 'skyfall'], unit: ['dodge', 'dodges'], T: 30, keys: [['left', 'Left'], ['right', 'Right']],
    say: 'They come down where you are heading. Watch the mark on the ground and turn around at the last moment. It gets quicker every time.', first: () => 'Get out of the light before they land',
    start(P, h, f) { placeFighter(h, XC(PRC)); placeFighter(f, XC(PRC + 5)); P.st = 'wait'; P.at = G.tick + 26; f.slot = 0; },
    pal(P, f) {
      const h = G.hero, k = {}; if (P.st === 'wait') { if (G.tick >= P.at && f.grounded) { P.st = 'up'; P.mk = null; f.vy = 20.5; f.grounded = false; f.fallH = f.y; SFX.play('windthrow', { x: f.x, vol: .5 }); SFX.play('wind', { x: f.x, vol: .8 }); fxWind(f.x, f.y - CFG.halfH + 4); P.lock = Math.max(30, 50 - P.row * 2); P.up = 0; } return prDist(f, h) < 3 && G.tick < P.at ? prGo(f, prAway(h, 4, 5, prSide(h, f))) : {}; }
      if (P.st === 'up') { P.up++; const left = 74 - P.up; if (P.mk == null) { if (left <= P.lock) { const v = (h.key.right ? 1 : 0) - (h.key.left ? 1 : 0); P.mk = clamp(h.x + v * CFG.moveSpeed * Math.min(26, P.lock - 6), XC(PRA + 1), XC(PRB - 1)); SFX.play('sweep', { x: P.mk, vol: .5 }); } } const x = P.mk == null ? h.x : P.mk; f.x += clamp(x - f.x, P.mk == null ? -4.5 : -9, P.mk == null ? 4.5 : 9); if (f.vy < 0 && P.up > 40) { if (f.y - h.y < 100 || f.grounded) k.use = true; } if (f.grounded && P.up > 20) { P.st = 'wait'; P.at = G.tick + (P.hit ? 46 : 24); if (!P.hit) prPoint(P, h.x, h.y); P.hit = false; P.mk = null; } } return k;
    },
    tick() {}, hurt() {}, own(P) { P.hit = true; prMiss(P, 'Turn around as soon as the light stays in one place'); },
    draw(P) { if (P.st === 'up' && P.mk != null) prLight(P.mk - 96, P.mk + 96, prGround(), prGround() + 74, 0, '#ff9a5c'); },
    auto(P, h) { if (P.mk != null && Math.abs(h.x - P.mk) < 135) { const s = P.sg = P.sg || (h.key.right ? -1 : h.key.left ? 1 : h.x > XC(PRC) ? -1 : 1), k = s > 0 ? { right: true } : { left: true }; if (!h.cd.lunge && !h.prev.lunge && h.dir * s > 0 && !(P.sl > G.tick - 60)) { P.sl = G.tick; k.lunge = true; } return k; } if (P.mk != null) return {}; P.sg = 0; if (h.x > XC(PRC + 6)) P.w = -1; else if (h.x < XC(PRC - 6)) P.w = 1; return (P.w || 1) > 0 ? { right: true } : { left: true }; } },
  { id: 'combo', name: 'Sword combo', pics: ['i:netherite_sword'], kits: ['web', 'sword', 'axe', 'all', 'skyfall'], unit: ['hit', 'hits'], T: 30, sword: true, keys: [['use', 'Hit'], ['right', 'Let go for a moment, press again']],
    say: 'Hit them again before they are back. Let go of forward for a moment after each hit: the next one throws them further. They hit back when they reach you.', first: () => `${prK('use')} as soon as they are in reach`,
    start(P, h, f) { placeFighter(h, XC(PRC - 3)); placeFighter(f, XC(PRC + 3)); f.kit = 'sword'; f.slot = 1; },
    pal(P, f) { const h = G.hero, k = prGo(f, h.x, 50); if (prDist(f, h) < 2.7 && Math.abs(f.y - h.y) < 40 && !f.swAir && G.tick - (P.fs || 0) > 32 && G.tick - P.ok > 40) { k.use = true; P.fs = G.tick; } return k; },
    tick() {}, hurt(P, o, h, f) { if (!o.noIframes) prPoint(P, f.x, f.y); }, own(P) { prMiss(P); },
    auto(P, h, f) { const d = Math.abs(h.x - f.x), k = prGo(h, f.x, 46); if (G.tick - P.ok < 4) { delete k.left; delete k.right; } if (d < 92 && !h.prev.use && G.tick - P.ok >= 30) k.use = true; return k; } },
  { id: 'crit', name: 'Critical hits', pics: ['i:netherite_sword', 'x:crit'], kits: ['web', 'sword', 'axe', 'all', 'skyfall'], unit: ['critical hit', 'critical hits'], T: 30, sword: true, keys: [['jump', 'Jump'], ['use', 'Hit on the way down']],
    say: 'A hit while you fall does half as much again. Jump, wait until you come down, then hit. Hits on the ground or on the way up do not count.', first: () => `${prK('jump')}, then ${prK('use')} as you come down`,
    start(P, h, f) { placeFighter(h, XC(PRC - 3)); placeFighter(f, XC(PRC + 1)); P.to = f.x; f.kbMul = .5; }, pal(P, f) { const h = G.hero; if (prDist(f, h) < 1.7) P.to = prX((f.x - XC(0)) / T32 + prSide(h, f) * 2); if (Math.abs(f.x - XC(PRA + 1)) < 40 || Math.abs(f.x - XC(PRB - 1)) < 40) P.to = XC(PRC); return prGo(f, P.to); },
    tick() {}, hurt(P, o, h, f) { if (o.crit && !o.noIframes) prPoint(P, f.x, f.y); else if (!o.crit) prMiss(P, h.grounded ? 'Jump first' : 'Too early. Hit on the way down'); },
    auto(P, h, f) { const d = Math.abs(h.x - f.x), k = prGo(h, f.x, 52); if (h.grounded && d < 100 && G.tick - P.ok > 18) k.jump = true; if (!h.grounded && h.vy < -1 && d < 96 && !h.prev.use && G.tick - P.ok > 29) k.use = true; return k; } },
  { id: 'web', name: 'Web and hit', pics: ['i:cobweb', 'i:netherite_sword'], kits: ['web', 'all', 'skyfall'], unit: ['hit', 'hits'], T: 30, sword: true, keys: [['web', 'Cobweb'], ['use', 'Hit']],
    say: 'Put a cobweb in their way and hit them while they are stuck. One hit for every web, then they run on.', first: () => `${prK('web')} when they come close, then ${prK('use')}`,
    start(P, h, f) { placeFighter(h, XC(PRC)); placeFighter(f, XC(PRC + 9)); P.w = -1; f.kbMul = .3; }, pal(P, f) { const c = (f.x - XC(0)) / T32; if (c > PRC + 11) P.w = -1; if (c < PRC - 11) P.w = 1; const h = G.hero, near = (h.x - f.x) * P.w > 0 && prDist(f, h) < 1.9; return Object.assign(P.w > 0 ? { right: true } : { left: true }, near && f.grounded ? { jump: true } : {}); },
    tick(P, h, f) { f.noBody = true; if (P.go && G.tick >= P.go) { P.go = 0; const s = h.x > XC(PRC) ? -1 : 1; teleport(f, XC(PRC + 12 * s), prGround()); P.w = -s; } }, hurt(P, o, h, f) { if (f.webT > 0) { prPoint(P, f.x, f.y); G.webs = []; f.invuln = 0; P.go = G.tick + 10; } else prMiss(P, 'First the cobweb, then the hit'); },
    auto(P, h, f) { const d = Math.abs(h.x - f.x), k = {}; if (f.webT > 0) { Object.assign(k, prGo(h, f.x, 50)); if (d < 92 && !h.prev.use) k.use = true; return k; } if (!h.cd.web && !G.webs.length && d < 190) { k.web = true; h.dir = prSide(h, f) * 90; } return d < 64 ? prGo(h, h.x - prSide(h, f) * 99) : G.webs.length ? Object.assign(k, prGo(h, G.webs[0] && colX(G.webs[0].c), 50)) : k; } },
  { id: 'pearl', name: 'Aimed pearl', pics: ['i:ender_pearl'], kits: ['web', 'spear', 'axe', 'all', 'skyfall'], unit: ['throw', 'throws'], T: 30, keys: [['apearl', 'Hold to aim, let go to throw']],
    say: 'Hold the key and the path swings upwards. Let go when it ends in the light, and you are there.', first: () => `Hold ${prK('apearl')}, let go when the path ends in the light`,
    start(P, h, f) { f.look = true; f.x = XC(PRC); placeFighter(h, XC(PRC - 9)); placeFighter(f, XC(PRC - 13)); this.next(P, h, 1); },
    next(P, h, s) { if (P.plat) for (let c = P.plat[0] - 1; c <= P.plat[0] + 1; c++) setB(c, P.plat[1], 0); const c0 = Math.round((h.x - XC(0)) / T32); let c, n = 0; do { c = c0 + (s || (rnd() < .5 ? -1 : 1)) * (6 + Math.floor(rnd() * 13)); s = 0; } while ((c < PRA + 2 || c > PRB - 2) && n++ < 40); c = clamp(c, PRA + 2, PRB - 2); const r = rnd() < .45 ? PRG : PRG + 3 + Math.floor(rnd() * 5); P.plat = r > PRG ? [c, r] : null; if (P.plat) for (let q = c - 1; q <= c + 1; q++) setB(q, r, q === c ? 'bamboo_planks' : 'oak_planks'); P.mx = XC(c); P.my = rowY(r) + T32 / 2; },
    pal: () => ({}), tick() {}, tele(P, h, x) { if (Math.abs(x - P.mx) < 52 && Math.abs(h.y - CFG.halfH - P.my) < 60) { prPoint(P, h.x, h.y); this.next(P, h); } else prMiss(P, Math.abs(x - h.px) < Math.abs(P.mx - h.px) ? 'Too short' : 'Too far'); },
    draw(P) { prLight(P.mx - 46, P.mx + 46, P.my, P.my + 150, P.ok && G.tick - P.ok < 10 ? 1 : 0); }, clean(P) { if (P.plat) for (let c = P.plat[0] - 1; c <= P.plat[0] + 1; c++) setB(c, P.plat[1], 0); },
    auto(P, h) { const s = Math.sign(P.mx - h.x) || 1; if (h.dir * s < 0) return s > 0 ? { right: true } : { left: true }; if (!h.grounded || h.cd.pearl || G.proj.length) return {}; if (!h.aim) return { apearl: !h.prev.apearl || undefined }; const V = CFG.pearl, T0 = a => { let x = h.x, y = h.y + 14, vx = s * Math.cos(a) * V.speed, vy = Math.sin(a) * V.speed; for (let i = 0; i < 160; i++) { x += vx; y += vy; vy -= V.grav; if (solidAt(cellC(x), cellR(y))) return Math.abs(x - P.mx) < 26 && y < P.my + 40 && y > P.my - 40; } return false; }; return T0(h.aim.a) ? {} : { apearl: true }; } },
  { id: 'axe', name: 'Break the shield', pics: ['i:netherite_axe', 'i:shield'], kits: ['axe'], unit: ['shield', 'shields'], T: 30, keys: [['s1', 'Axe'], ['s2', 'Sword'], ['use', 'Hit']],
    say: 'The axe takes the shield down, the sword does the damage. Break it, switch and hit before the shield is up again.', first: () => `${prK('s1')} axe, ${prK('use')} hit, ${prK('s2')} sword, ${prK('use')} hit`,
    start(P, h, f) { placeFighter(h, XC(PRC - 3)); placeFighter(f, XC(PRC + 1)); giveShield(f, 'x:shield'); f.kbMul = .45; P.up = 0; }, pal: (P, f) => prDist(f, G.hero) > 5 ? prGo(f, G.hero.x, 90) : {},
    tick(P, h, f) { const s = f.shield; f.dir = prSide(f, h) * 90; if (s.stun > 0 && !P.open) { P.open = G.tick; } if (P.open && G.tick - P.open > 95) { P.open = 0; if (!P.did) prMiss(P, 'Quicker. The shield is up again'); P.did = false; } if (!P.open) { s.stun = 0; s.up = G.tick >= P.up; } else { s.up = false; s.stun = 90; } if (s.shake > 0) s.shake--; },
    hurt(P, o, h, f) { if (!P.open || o.stun || SLOTS[h.slot] !== 'sword' || P.did) return; prPoint(P, f.x, f.y); P.open = 0; f.shield.stun = 0; P.up = G.tick + 24; },
    auto(P, h, f) { const d = Math.abs(h.x - f.x), k = prGo(h, f.x, 58), tap = !h.prev.use && !h.prev.s1 && !h.prev.s2; if (!P.open) { if (h.slot !== 0) { if (tap) k.s1 = true; } else if (tap && d < 72 && f.shield.up && maceCharge(h) > .95) k.use = true; } else if (h.slot !== 1) { if (tap && G.tick - P.open > 6) k.s2 = true; } else if (tap && d < 92 && f.invuln <= 0) k.use = true; return k; } },
  { id: 'spar', name: 'Free fight', pics: ['i:totem_of_undying'], kits: VSKITS.map(k => k.id), free: true, keys: [],
    say: 'Fight your partner for as long as you like. Totems pop, but nobody goes down and nothing runs out.' }];
const prMove = id => PRMOVES.find(m => m.id === id) || PRMOVES[0], prList = () => PRMOVES.filter(m => !PR.kit || m.kits.includes(PR.kit));
// a key in a line of the picture, or the button on a touch screen
const prK = a => G.touch ? ({ use: 'the big button', jump: 'stick up', left: 'left', right: 'right', s1: 'AXE', s2: 'SWORD' }[a] || TOUCH_LABEL[a] || a) : keyMark(keyName(G.keys[a]));

// ---------- the arena ----------
function prScene(id, demo) {
  if (!prOn() || !W.prYard) { resetScene(); WORLDS.treehouse({}); prYard(); } else { const o = G.match.pr; if (o.M.clean) o.M.clean(o); }
  const M = prMove(id), kid = M.kits.includes(PR.kit) ? PR.kit : M.free ? PR.kit || 'spear' : M.kits[0], K = normKit(vsKit(kid).k);
  G.script = null; G.dir = null; G.mode = 'duel'; G.lastKind = 'duel'; G.paused = false; G.players = []; G.proj = []; G.items = []; G.strikes = []; G.bubbles = []; G.webs = []; G.icarts = []; G.floats = []; G.totemPop = null; G.orbitalMsg = ''; G.orbitalCd = 300; G.restockOn = !!M.free && K.boxes > 0; G.orbitalOn = !!M.free && K.orbitals > 0; G.shake = 0; G.flash = 0;
  const h = vsPlayer(VS.me, 0, { a: K, wear: false, dmg: 1 }); h.color = ''; h.nameColor = '#9fd0ff'; G.hero = h; placeFighter(h, XC(PRC - 4)); h.dir = 90; if (M.sword) h.slot = 1;
  let f; if (M.free) { const L = TWINSTYLES[kid]; f = rkTwin(kid, [-2.6, -.8, .7, 2.6, 6][Math.max(0, PRLV.findIndex(q => q[0] === prSave().lv))], L[Math.floor(rnd() * L.length)].id, PRC + 5, 1, Math.floor(rnd() * 1e6)); f.name = 'ManePear'; f.nameColor = CAST.ManePear.color; }
  else { f = spawn('ManePear', PRC + 4, { team: 1, kit: 'mace', always: true, dir: -1, floorHP: 1 }); f.kbMul = .55; h.floorHP = 1; f.dropApples = false; }
  f.dressKey = 'ManePear'; f.noHelm = false; setGear(f, K.mat); f.wearsDown = false; f.dir = -90;
  const P = { id: M.id, M, kid, K, demo: !!demo, f, n: 0, row: 0, top: 0, ok: 0, pop: 0, best: prBest(M.id), left: M.free ? 0 : M.T * 60, hint: '', hintT: 0, t: 0, pops: [0, 0], bad: 0 };
  G.match = { pr: P, cfg: { turns: 0 }, list: [], round: 1, score: [0, 0], need: 1, total: 1, phase: demo ? 'fight' : 'count', t: 0 };
  if (!M.free) { M.start(P, h, f); f.pilot = q => M.pal(P, q); if (demo) h.pilot = q => M.auto(P, q, f); } else if (demo) { h.bot = mkBrain(makeBot('allround', 'ht3')); h.pilot = q => { q.isBot = true; botTick(q); return q.key; }; }
  G.cam.init = false; paintTouchIcons(); MUSIC.play('menu');
}
// the ends of the arena: two rows of posts with a lantern
function prYard() {
  W.prYard = true; for (let c = PRA - 2; c <= PRB + 2; c++) { for (let r = PRG + 1; r <= PRG + 30; r++) if (solidAt(c, r)) setB(c, r, 0); W.tops[c] = PRG; if (W.deco[idx(c, PRG + 1)] && c % 3) setB(c, PRG + 1, 0, 'deco'); setB(c, PRG, c === PRA - 1 || c === PRB + 1 ? 'stripped_jungle_log' : c % 4 === 2 ? 'bamboo_planks' : 'oak_planks'); }
  for (const c of [PRA - 1, PRB + 1]) { for (let r = 1; r <= 3; r++) setB(c, PRG + r, 'jungle_log'); setB(c, PRG + 4, 'lantern', 'deco'); W.lights && W.lights.push({ x: XC(c), y: rowY(PRG + 4), r: 5 }); }
}
// a soft light with two bright edges: here it counts
function prLight(x0, x1, y0, y1, hot, col) {
  const g = R.g, a = SX(x0), b = SX(x1), t = SY(y1), u = SY(y0), w = b - a, c = col || (hot ? '#ffffff' : '#ffe27a'), l = g.createLinearGradient(a, 0, b, 0), z = c.length > 7 ? c : c + '00'; l.addColorStop(0, z); l.addColorStop(.1, c); l.addColorStop(.9, c); l.addColorStop(1, z); g.save(); g.fillStyle = l;
  g.globalAlpha = .36 + .06 * Math.sin(G.tick / 11) + (hot ? .3 : 0); g.fillRect(a, t, w, u - t); g.globalAlpha = .95; const e = Math.max(2, Math.round(2.4 * R.s)); g.fillRect(a, t, w, e); g.fillRect(a, u - e, w, e); g.restore();
}
const prDraw = () => { const P = G.match.pr; if (P.M.draw && G.match.phase !== 'end') P.M.draw(P); };

// ---------- one step ----------
function prTick() {
  const m = G.match, P = m.pr, M = P.M, h = G.hero, f = P.f; P.t++; SFX.demo = P.demo; if (P.demo) G.shake = 0;
  for (const p of G.players) p.x = clamp(p.x, XC(PRA) + 6, XC(PRB) - 6);
  if (m.phase === 'count') { if (!P.demo && (m.t === 1 || m.t === 31 || m.t === 61)) rfSnd('rktick', { rate: .5 * Math.pow(2, 5 / 12), vol: 1.3 }); if (m.t >= 90) { m.phase = 'fight'; m.t = 0; if (!P.demo) rfSnd('rktick', { rate: .5 * Math.pow(2, 10 / 12), vol: 1.6 }); } }
  if (P.pop > 0) P.pop--; if (P.hintT > 0 && --P.hintT === 0) P.hint = '';
  if (M.free) { for (const [i, q] of [h, f].entries()) { const K = P.K; if (q.totems < 2) q.totems = Math.max(3, K.totems); if (q.gaps < 3) q.gaps = Math.max(12, K.gaps); if (q.webs < 8) q.webs = K.webs; if (q.rockets < 1) q.rockets = K.rockets; q.orbitals = K.orbitals; q.boxes = K.boxes; if (q.stats.pops > P.pops[i]) { P.pops[i] = q.stats.pops; m.score[1 - i] = P.pops[i]; if (q.kitMax) q.kitMax.totems = 3; } q.floorHP = q.totems > 0 ? 0 : 1; } return; }
  h.health = h.maxH; h.abs = 0; h.totems = 0; f.health = f.maxH; f.totems = 0; f.slowFall = 0; h.webs = h.webs ? 64 : 0; h.rockets = h.elytra ? 9 : 0; if (!f.pilot) return; if (P.id !== 'dodge' && P.id !== 'web' && f.grounded) f.dir = prSide(f, h) * 90;
  if (m.phase === 'fight') { M.tick(P, h, f); if (!P.demo) { P.left--; if (P.left <= 180 && P.left > 0 && P.left % 60 === 0) rfSnd('rktick', { rate: .5, vol: 1.1 }); if (P.left <= 0) { m.phase = 'end'; m.t = 0; SFX.play('levelup', { vol: .45, rate: 1.1 }); } } }
  else if (m.phase === 'end' && m.t >= 74) prOver();
}
function prHurt(v, by, hearts, o) { const P = G.match.pr, M = P.M, h = G.hero; if (M.free || G.match.phase !== 'fight') return; if (v === h) { if (M.own) M.own(P, h); } else if (by === h && v === P.f && M.hurt) M.hurt(P, o, h, v, hearts); }
function prTele(p, x) { const P = G.match.pr; if (p === G.hero && P.M.tele && G.match.phase === 'fight') P.M.tele(P, p, x); }
function prCaught(p, y) { const P = G.match.pr; if (p === G.hero && P.M.caught && G.match.phase === 'fight') P.M.caught(P, p, y); }

// ---------- what stands in the picture ----------
const prTime = n => { const s = Math.ceil(n / 60); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }, prMany = (M, n) => n + ' ' + M.unit[n === 1 ? 0 : 1];
function prHud() {
  const m = G.match, P = m.pr, M = P.M, p = G.hero, g = R.g, h = R.hs, q = G.touch ? Math.max(h, 1.35 * R.dpr) : h, cx = R.W / 2, ty = Math.max(Math.round(7 * h) + 4 * R.dpr, pauseLow()); if (P.demo) return;
  if (M.free) { const o = m.phase; m.phase = 'fight'; const t = m.t; m.t = 99; const pr = m.pr; m.pr = null; m.free9 = true; try { drawDuelHUD(); } finally { m.pr = pr; m.phase = o; m.t = t; m.free9 = false; } }
  g.textAlign = 'center';
  if (m.phase === 'count') { const n = 3 - Math.floor(m.t / 30), z = (m.t % 30) / 30; g.save(); g.translate(cx, R.H * .36); g.scale(1.35 - .35 * Math.min(1, z * 3), 1.35 - .35 * Math.min(1, z * 3)); g.font = hudFont(34 * h); hudText(String(Math.max(1, n)), 0, 0, '#fff'); g.restore(); if (M.first) { g.font = hudFont(9 * q); hudText(M.first(), cx, R.H * .36 + 26 * h, '#ffe27a'); } else { g.font = hudFont(9 * q); hudText(vsKit(P.kid).name, cx, R.H * .36 + 26 * h, '#ffe27a'); } }
  if (M.free) return; if (m.phase === 'count') { drawHotbar(p); return; }
  const late = P.left <= 600, over = m.phase === 'end'; g.font = hudFont(9 * q); hudText(prTime(Math.max(0, P.left)), cx, ty + 9 * q, late && !over ? '#ff9a7c' : '#fff');
  const s = 1 + .34 * Math.pow(P.pop / 12, 2), best = P.best && P.n > P.best; g.save(); g.translate(cx, ty + 33 * q); g.scale(s, s); g.font = hudFont(20 * q); hudText(String(P.n), 0, 0, best ? '#ffe27a' : '#fff'); g.restore();
  g.font = hudFont(6.5 * q); hudText(best ? 'New best' : P.best ? 'Best ' + P.best : M.name, cx, ty + 44 * q, best ? '#ffe27a' : '#cbb8e6');
  if (over) { const z = Math.min(1, m.t / 9), k = 1 + .5 * Math.pow(1 - z, 3); g.save(); g.globalAlpha = Math.min(1, m.t / 4); g.translate(cx, R.H * .36); g.scale(k, k); g.font = hudFont(22 * h); hudText('Time', 0, 0, '#fff'); g.font = hudFont(10 * h); hudText(prMany(M, P.n), 0, 16 * h, best ? '#ffe27a' : '#cbb8e6'); g.restore(); }
  else if (m.phase === 'fight') { const t = P.hint || (!P.n && m.t < 420 && M.first ? M.first() : ''); if (t) { g.globalAlpha = P.hint ? Math.min(1, P.hintT / 20) : 1; g.font = hudFont(8 * q); hudText(t, cx, ty + 60 * q, P.hint ? '#ffb09a' : '#ffe27a'); g.globalAlpha = 1; } }
  drawHotbar(p);
}
// who shows a move stands in the part of the picture that the page leaves free
function prCam() {
  const P = G.match.pr, h = G.hero, f = P.f, y0 = Math.min(h.y, f.y), low = prGround(); if (!P.demo) { const a = Math.min(h.x, f.x), b = Math.max(h.x, f.x), far = P.id === 'pearl', x0 = far ? Math.min(h.x, P.mx) : a, x1 = far ? Math.max(h.x, P.mx) : b, top = Math.max(h.y, f.y, P.id === 'catch' ? low + 330 : 0, far ? P.my : 0); return { x: (x0 + x1) / 2, y: (Math.min(y0, low + 40) + top) / 2 + 20, w: x1 - x0 + 460, h: top - Math.min(y0, low) + 360 }; }
  if (P.id === 'catch') return arCam(XC(PRC + 2), low + 175, 640, 500); if (P.id === 'pearl') return arCam(clamp((h.x + P.mx) / 2, XC(PRC - 10), XC(PRC + 10)), low + 165, 820, 470);
  return arCam(XC(PRC) * .35 + (h.x + f.x) / 2 * .65, low + (P.id === 'dive' ? 205 : 150), 640, P.id === 'dive' ? 560 : 430);
}

// ===== THE PAGE OVER THE ARENA (practice and boss rush share it) =====
const AR = { mode: '', el: null, box: null, caps: [], shown: null };
// the free part of the picture, in the picture's own pixels
function arFree() { const v = AR.el && AR.el.querySelector('.arview'), r = v && v.getBoundingClientRect(); return r && r.width > 40 && r.height > 40 ? [r.left * R.dpr, r.top * R.dpr, r.width * R.dpr, r.height * R.dpr] : [0, 0, R.W, R.H]; }
function arCam(x, y, w, h) { const [l, t, W0, H0] = arFree(), s = clamp(Math.min(W0 / w, H0 / h), .3 * R.dpr, 1.6 * R.dpr); return { x: x - (l + W0 / 2 - R.W / 2) / s, y: y + (t + H0 / 2 - R.H / 2) / s, w: R.W / s, h: R.H / s, s }; }
const arShows = () => overlayOpen('arena');
const arHost = () => { if (!AR.el) { AR.el = kbE('div', 'ov mcw arena'); AR.el.id = 'arena'; document.body.insertBefore(AR.el, document.getElementById('touch')); } return AR.el; };
function arOpen() { arHost(); closeAllOverlays(); openOverlay('arena', true); updateTouchVis(); }
// title, list on the left, card on the right. o: { title, top, list: [[button, ...]], card, foot }
function arPage(o) {
  const el = arHost(), old = el.querySelector('.arlist'), at = old ? old.scrollTop : 0, side = kbE('div', 'arside'), list = kbE('div', 'arlist'), foot = kbE('div', 'arfoot'), view = kbE('div', 'arview'), card = kbE('div', 'arcard'), fresh = AR.mode !== o.mode || !overlayOpen('arena'); AR.mode = o.mode;
  side.append(kbE('h2', '', o.title)); if (o.top) side.append(o.top); list.append(...o.list); side.append(list); foot.append(...o.foot); side.append(foot); card.append(...o.card); view.setAttribute('aria-hidden', 'true'); el.replaceChildren(side, view, card); el.classList.toggle('enter', fresh && !kbCalm()); list.scrollTop = at; const on = list.querySelector('.on'); if (on && (fresh || o.show)) on.scrollIntoView({ block: 'nearest' });
}
// a row of the list
function arRow(o) { const b = kbE('button', 'rkkit arrow' + (o.on ? ' on' : '')), i = kbE('span', 'mcico'), t = kbE('span', 'mctx'); b.type = 'button'; b.id = o.id; b.setAttribute('aria-pressed', !!o.on); i.append(...o.pics); const s = kbE('span', '', o.sub); if (o.gold) s.style.color = '#ffe27a'; t.append(kbE('b', '', o.name), s); b.append(i, t); b.onclick = o.go; return b; }
const arFocus = id => { if (!G.touch) setTimeout(() => { const e = document.getElementById(id); if (e && overlayOpen('arena')) e.focus({ preventScroll: true }); }, 30); };

// ---------- the practice page ----------
function prView(kit, from) { PR.kit = kit || ''; PR.from = from || ''; PR.warm = from === 'rk'; PR.res = null; if (!PR.seen || !prList().some(m => m.id === PR.move)) PR.move = prList().some(m => m.id === prSave().last) ? prSave().last : prList()[0].id; PR.seen = true; prEnter(); prShow(PR.move, true); }
// out of the library, or out of whatever was there, into the arena
function prEnter() { if (LIB.on) libHide(); if (LIB.ok) LIB.back = null; closeAllOverlays(); dlgClose(); document.getElementById('toast').style.display = 'none'; tapped.clear(); down.clear(); setTouch(G.touch); }
function prShow(id, again) { if (id !== PR.move) PR.res = null; const same = !again && id === PR.move && prDemo(); PR.move = id; prSave().last = id; persist(); if (!same) prScene(id, true); AR.show = true; prDraw9(); if (!overlayOpen('arena')) arOpen(); arFocus('prGo'); }
function prStart() { const id = PR.move; PR.res = null; closeAllOverlays(); tapped.clear(); down.clear(); prScene(id, false); updateTouchVis(true); }
function prOver() {
  const P = G.match.pr, S = prSave(), was = prBest(P.id), best = P.n > was; if (best) { S.best[P.id] = P.n; coins(was ? 10 : 6); } { const K = skSave().pr; skKeep(K[P.id] = K[P.id] || [], [P.n, P.bad], 8); } PR.res = { id: P.id, n: P.n, was, best, row: P.top, fresh: true }; G.players.forEach(p => { p.pilot = null; }); prShow(P.id, true);
}
// a key cap on the page: it lights up while the one in the picture presses it
function prCap([a, t]) { const w = kbE('span', 'arkey'); if (G.touch && TOUCH_TEX[a]) w.append(mcPic(TOUCH_TEX[a])); const c = kbE('kbd', '', G.touch ? { use: 'Big button', jump: 'Stick up', left: 'Stick left', right: 'Stick right', s1: 'Axe', s2: 'Sword' }[a] || TOUCH_LABEL[a] || a : keyName(G.keys[a])); w.append(c, kbE('span', '', t)); AR.caps.push([a, c]); return w; }
function arCaps() { if (!prDemo() || !overlayOpen('arena')) return; const k = G.hero.key || {}; for (const c of AR.caps) { const on = !!(k[c[0]] || c[0] === 'right' && k.left || c[0] === 'left' && k.left); if (on) c[2] = 7; else if (c[2] > 0) c[2]--; const v = c[2] > 0; if (c[3] !== v) { c[3] = v; c[1].classList.toggle('down', v); } } }
function prDraw9() {
  const M = prMove(PR.move), r = PR.res && PR.res.id === M.id ? PR.res : null, L = prList(), b = prBest(M.id), kits = [['', 'Every move'], ...VSKITS.map(k => [k.id, k.name])]; AR.caps = [];
  const top = PR.warm ? kbE('p', 'mcsay mid', 'Exactly what you carry in a ranked game') : mcCycle('Moves', kits, () => PR.kit, v => { PR.kit = v; PR.res = null; if (!prList().some(m => m.id === PR.move)) PR.move = prList()[0].id; prShow(PR.move, true); }, { id: 'prKit' });
  const list = L.map(m => arRow({ id: 'pr_' + m.id, on: m.id === M.id, name: m.name, pics: m.pics.filter(k => !k.startsWith('x:')).map(k => mcPic(k)), sub: m.free ? 'No time limit' : prBest(m.id) ? 'Best: ' + prBest(m.id) : 'Not tried yet', gold: r && r.best && r.id === m.id, go: () => { if (m.id === PR.move) return; SFX.play('click', { vol: .5 }); prShow(m.id); } })), card = [];
  let word = null; const i = L.indexOf(M), nx = L[(i + 1) % L.length], hd = kbE('div', 'arhead'); hd.append(kbE('b', '', M.name)); if (!M.free) hd.append(kbE('span', '', b ? 'Best: ' + b : M.T + ' seconds')); 
  if (r) { word = kbE('div', 'arres' + (r.best ? ' best' : '')); const n = kbE('b', '', String(r.n)), t = kbE('span', '', ''); t.append(kbE('strong', '', M.unit[r.n === 1 ? 0 : 1] + ' in ' + M.T + ' seconds'), kbE('em', '', r.best ? r.was ? 'Your new best. Before: ' + r.was : 'Your first best' : r.was - r.n > 0 ? (r.was - r.n) + (r.was - r.n === 1 ? ' short of your best' : ' short of your best') : r.n ? 'As good as your best' : 'Watch it once more, then try again')); word.append(n, t); card.push(hd, word); } else card.push(hd, kbE('p', 'mcsay', M.say));
  if (M.keys.length) { const k = kbE('div', 'arkeys'); k.append(...M.keys.map(prCap)); card.push(k); } if (M.free) card.push(mcCycle('Your partner', PRLV, () => prSave().lv, v => { prSave().lv = v; persist(); }, { id: 'prLv' }));
  const row = kbE('div', 'mcrow'); row.append(mcBtn(r ? 'Again' : M.free ? 'Start the fight' : 'Start', prStart, { id: 'prGo', cls: 'primary' })); if (r) row.append(mcBtn('Next move', () => { PR.res = null; prShow(nx.id); }, { id: 'prNext' })); card.push(row);
  const foot = PR.warm ? [mcBtn('Back to ranked', prLeave, { id: 'prBack' })] : [mcBtn('Main menu', prLeave, { id: 'prBack' })];
  arPage({ mode: 'practice', title: PR.warm ? 'Warm up: ' + vsKit(PR.kit).name : 'Practice', top, list, card, foot, show: AR.show }); AR.show = false;
  if (r && r.fresh) { r.fresh = false; prCheer(r, word); }
}
function prCheer(r, w) { const n = w.firstChild; if (!r.best) { rfSnd('rkround0', { vol: .7 }); rfCount(n, 0, r.n, 420); return; } rfSnd('rkup', { vol: .75 }); rfCount(n, r.was, r.n, 900); rfTicks(Math.min(10, r.n - r.was), 900, true); setTimeout(() => { if (!w.isConnected) return; w.classList.add('land'); const c = rfMid(n); rfBurst(c[0], c[1], 34, '#ffd84a', .8); rfCannon(1, 46, 1700, RFMIX('#ffd84a')); rfCannon(-1, 46, 1700, RFMIX('#ffd84a')); }, kbCalm() ? 0 : 940); }
function prLeave() { const rk = PR.from === 'rk'; rfStop(); G.paused = false; SFX.demo = false; G.match = null; AR.mode = ''; toMenu(); if (rk) vsView('rk'); }
function arEsc() { if (AR.mode === 'practice') prLeave(); else brLeave(); }
