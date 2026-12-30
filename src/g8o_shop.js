// ===== COINS AND THE SHOP =====
// Whoever beats somebody gets coins, the more the better the other one was. In the shop they buy looks and nothing but looks: skins, the patterns of armor trims and the materials for them. Nobody gets stronger by it, so ranked stays a matter of skill.
// Trying on is free: the figure wears whatever you look at. What is not yours yet is not worn in the game.
// G.save.shop = { c: coins, got: all you ever had, skin, pat, mat: { id: 1 }, last: the last tower floor that has been paid }
const SHSKIN = [0, 90, 160, 280, 480, 800], SHPAT = { sentry: 0, coast: 0, dune: 120, wild: 120, host: 180, raiser: 180, shaper: 180, wayfinder: 180, rib: 240, snout: 240, bolt: 300, flow: 300, tide: 360, vex: 360, eye: 420, ward: 520, spire: 650, silence: 950 }, SHMAT = { iron: 0, copper: 0, quartz: 90, lapis: 90, redstone: 120, resin: 160, amethyst: 200, emerald: 240, gold: 300, diamond: 420, netherite: 560 };
const SHFREE = ['@Wemmbu', 'FlameFrags'], SHQ = { until: 0, sel: '', q: '', doll: null, shown: null, late: 0, tab: 'skins', flash: '' };
const shSave = () => G.save.shop, shNum = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '\u202f'), shCoins = n => shNum(n) + (n === 1 ? ' coin' : ' coins');
// everybody with a skin of their own, once, the best fighters first
let shAll = null; const shList = () => { if (shAll) return shAll; const seen = new Set(['default_steve']), L = []; for (const D of DUELS.slice().sort((a, b) => b.lv - a.lv)) { const k = !D.skin && !/^(NULL|Iron|Gold|Diamond|Bandit|Pirate)$/.test(D.key) && CAST[D.key] && CAST[D.key].skin; if (!k || !window.__A.skins[k] || seen.has(k)) continue; seen.add(k); L.push(D); } return shAll = L; };
const shD = key => DUELS.find(D => D.key === key) || DUELS.find(D => D.key === '@Wemmbu');
const shOwn = (kind, id) => kind === 'skin' ? SHFREE.includes(id) || !!shSave().skin[id] : !(kind === 'pat' ? SHPAT : SHMAT)[id] || !!shSave()[kind][id], shPrice = (kind, id) => kind === 'skin' ? SHSKIN[shD(id).lv] : (kind === 'pat' ? SHPAT : SHMAT)[id] || 0;
// Somebody who has played before the shop existed: what they wear stays theirs, and they get coins for what they have done so far (not for what the cheat has unlocked)
function normShop(d, old) {
  const n = v => Number.isFinite(+v) && +v > 0 ? Math.min(9999999, Math.round(+v)) : 0, o = { c: 0, got: 0, skin: {}, pat: {}, mat: {}, last: '' };
  if (d && typeof d === 'object') { o.c = n(d.c); o.got = Math.max(o.c, n(d.got)); o.last = typeof d.last === 'string' ? d.last.slice(0, 40) : ''; for (const k in d.skin || {}) if (DUELS.some(D => D.key === k)) o.skin[k] = 1; for (const [k, P] of [['pat', SHPAT], ['mat', SHMAT]]) for (const i in d[k] || {}) if (P[i]) o[k][i] = 1; return o; }
  const who = netSaved.chose && netSaved.me && netSaved.me.who; if (who && DUELS.some(D => D.key === who) && !SHFREE.includes(who)) o.skin[who] = 1; const T = normTrims(old.trims); if (T.on) for (const q of trimPieces(T.sets[T.on - 1])) if (q) { if (SHPAT[q.p]) o.pat[q.p] = 1; if (SHMAT[q.m]) o.mat[q.m] = 1; }
  const all = EPISODES.reduce((s, e) => s + e.list.length, 0), done = Object.keys(old.done || {}).length, t = old.tower || {}, rk = Object.values((old.ranked || {}).kits || {}); o.c = o.got = 100 + Math.min(2400, (old.duelAll && done >= all ? 0 : done * 5) + n(t.best) * 12 + n(t.tops) * 60 + rk.reduce((s, q) => s + n(q && q.w) * 25, 0) + Object.values(old.duels || {}).reduce((s, q) => s + Math.min(10, n(q && q.w)) * 4, 0)); return o;
}

// ---------- earning ----------
let shSaveT = 0; const shKeep = () => { if (shSaveT) return; shSaveT = setTimeout(() => { shSaveT = 0; persist(); }, 900); };
// p: somebody who stands there, the coins jump out of them
function coins(n, p) { n = Math.round(n); if (!(n > 0) || !G.save || !G.save.shop) return 0; const S = shSave(); S.c += n; S.got += n; SHQ.until = performance.now() + 2800; shKeep(); if (p) { G.floats.push({ x: p.x, y: p.y + 92, v: 0, label: '+' + n, t: -34, col: '#ffd84a', nug: 1, big: 1 }); SFX.play('orb', { x: p.x, vol: .28, rate: .9 + Math.min(.5, n / 60) }); } return n; }
const SHLVL = [1, 3, 5, 8, 12, 18];
// somebody was beaten by you
function coinKill(p, by) {
  const m = G.match; if (VS.live || !by || by !== G.hero || !by.human || by.lp || p.team !== 1 || p.human || m && (m.pr || m.net || m.loc)) return; const D = DUELS.find(q => q.key === p.castKey), lv = D ? D.lv : 1;
  if (G.mode === 'play') { const big = p.boss || p.maxH > 10 || G.boss && G.boss.p === p; coins((big ? 14 : p.always || p.totems0 > 0 ? 6 : 2) * ({ easy: .8, hard: 1.3 }[G.settings.diff] || 1), p); return; }
  if (!m) return; if (m.br) { coins(12 + 4 * m.br.i, p); return; } if (m.pl) { coins(20 + rkRank(m.nx.R).i * 5, p); return; } if (m.rk) { coins(10 + 4 * Math.min(20, RK.run.n), p); return; }
  if (m.tower) { if (!m.co) coins((m.bosses.includes(p) ? 25 : SHLVL[lv] * .6) * { easy: .6, normal: 1, hard: 1.5 }[m.tower.diff], p); return; }
  // a duel of your own making: whoever gives himself everything and the other one nothing gets little
  if (m.cfg && m.cfg.foe && m.cfg.me && !m.cfg.test) { const F = m.cfg.foe, M = m.cfg.me, Z = duelKit(F, D || DUELS[0]), a = skLast(10, Z.totems, Z.gaps, Z.boxes) * (F.dmg || 1), b = skLast(10, M.totems, M.gaps, M.boxes); coins(SHLVL[lv] * clamp(a / b * 1.4, .25, 1.6), p); }
}
// a floor of the tower, for one or for two. Every floor once
function coinFloor(r, co) { const k = r.seed + '.' + r.f, S = shSave(); if (!(r.f > 0) || S.last === k) return; S.last = k; coins((4 + Math.min(r.f, 30) * (co ? 1.6 : .8) + (isBoss9(r.f) && co ? 25 : 0)) * { easy: .6, normal: 1, hard: 1.5 }[r.diff]); }

// ---------- buying and wearing ----------
const shSkin = () => { const D = shD(VS.me.who); return !D.skin && CAST[D.key] ? CAST[D.key].skin : 'Wemmbu'; };   // what you wear outside the story
function shWear(key) { VS.me = vsClean(Object.assign({}, VS.me, { who: key })); netSaved.me = VS.me; netSaved.chose = 1; netStore(); SFX.play('equip1', { vol: .7 }); }
// L: [kind, id] of everything that is wanted. All of it or nothing
const shSum = L => L.reduce((s, [k, i]) => s + (shOwn(k, i) ? 0 : shPrice(k, i)), 0);
function shBuy(L) { const S = shSave(), n = shSum(L); if (n > S.c) return false; for (const [k, i] of L) if (!shOwn(k, i)) S[k][i] = 1; S.c -= n; persist(); return true; }
// what of a set is really yours: the rest is only to be tried on
const shTrim = code => { if (!code || !G.save || !G.save.shop) return code; const L = trimPieces(code).map(q => q && shOwn('pat', q.p) && shOwn('mat', q.m) ? q.p + '.' + q.m : ''); return L.some(Boolean) ? L.join() : ''; };
const shWant = code => { const L = [], seen = new Set(); for (const q of trimPieces(code)) if (q) for (const [k, i] of [['pat', q.p], ['mat', q.m]]) if (!shOwn(k, i) && !seen.has(k + i)) { seen.add(k + i); L.push([k, i]); } return L; };

// ---------- the purse: how many coins there are, on every page, in the corner ----------
// the nugget without the empty rim of its picture
function shNug() { const c = kbE('canvas', 'nug'), g = c.getContext('2d'), m = R.map['i:gold_nugget']; c.width = 6; c.height = 8; if (m) g.drawImage(R.atlas, m[0] + 5 * m[2] / 16, m[1] + 4 * m[3] / 16, 6 * m[2] / 16, 8 * m[3] / 16, 0, 0, 6, 8); c.setAttribute('aria-hidden', 'true'); return c; }
const shPill = n => { const e = kbE('span', 'shpr'); e.append(shNug(), kbE('b', '', shNum(n))); return e; };
function shPurse() {
  let e = document.getElementById('purse'); const top = overlayStack[overlayStack.length - 1], live = !!(G.save && G.save.shop && !top && !LIB.on && !VS.live && G.mode !== 'menu' && performance.now() < SHQ.until), on = live || !!(G.save && G.save.shop && top && !playing() && /^(title|mp|tower|trims|shop|arena|result|ending)$/.test(top) && !(top === 'mp' && document.querySelector('#mp .kbwin'))); if (!e) { if (!on) return; e = kbE('button'); e.id = 'purse'; e.type = 'button'; e.append(shNug(), kbE('b'), kbE('i')); e.onclick = () => { if (overlayStack[overlayStack.length - 1] === 'shop') return; SFX.play('click', { vol: .5 }); if (G.mode === 'menu') shopView(); }; document.body.append(e); }
  if (e.hidden === on) { e.hidden = !on; e.classList.toggle('play', live); } if (!on) return; if (live !== e.classList.contains('play')) e.classList.toggle('play', live); e.classList.toggle('out', live && performance.now() > SHQ.until - 420); const S = shSave(), b = e.children[1]; if (SHQ.shown == null) { SHQ.shown = S.c; b.textContent = shNum(S.c); } e.disabled = G.mode !== 'menu'; e.setAttribute('aria-label', shCoins(S.c) + (G.mode === 'menu' ? '. Open the shop' : ''));
  if (SHQ.shown === S.c || SHQ.run) return; const from = SHQ.shown, to = S.c, t0 = performance.now(), calm = kbCalm(), ms = calm ? 1 : Math.min(1100, 420 + Math.abs(to - from) * 4); SHQ.run = true; if (to > from) { const p = e.lastChild; p.textContent = '+' + shNum(to - from); p.classList.remove('go'); void p.offsetWidth; p.classList.add('go'); if (!calm) SFX.play('orb', { vol: .35 }); } e.classList.toggle('up', to > from);
  const f = t => { const z = clamp((t - t0) / ms, 0, 1); SHQ.shown = Math.round(from + (to - from) * (1 - Math.pow(1 - z, 3))); b.textContent = shNum(SHQ.shown); if (z < 1) requestAnimationFrame(f); else { SHQ.shown = to; SHQ.run = false; e.classList.remove('up'); } }; requestAnimationFrame(f);
}
setInterval(shPurse, 140);

// ---------- the page ----------
// skins and trims are two pages of the same shop
function shTabs(at) { const w = kbE('div', 'shtabs'); w.setAttribute('role', 'tablist'); for (const [id, t, go] of [['skins', 'Skins', () => shopView()], ['trims', 'Armor trims', () => { SHQ.tab = 'trims'; trimView(); }]]) { const b = kbE('button', 'btn' + (at === id ? ' on' : '')); b.type = 'button'; b.id = 'shT_' + at + '_' + id; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', at === id); b.append(kbE('span', '', t)); b.onclick = () => { if (at === id) return; SFX.play('click', { vol: .5 }); const o = overlayStack.pop(); if (o) document.getElementById(o).classList.remove('show'); go(); const e = document.getElementById('shT_' + id + '_' + id); if (e && KM.on) e.focus({ preventScroll: true }); }; w.append(b); } return w; }
function shopView() { SHQ.tab = 'skins'; if (!SHQ.sel) SHQ.sel = VS.me.who; SHQ.flash = ''; shDraw(true); if (!overlayOpen('shop')) openOverlay('shop'); }
function shDoll() { if (!SHQ.doll || !SHQ.doll.ok) return; const D = shD(SHQ.sel), k = !D.skin && CAST[D.key] ? CAST[D.key].skin : 'Wemmbu', E = R.equip, code = SHQ.bare ? '' : myTrim(); if (!R.raw[k]) return; SHQ.doll.set({ skin: R.raw[k], slim: window.__A.skins[k].slim, armor: SHQ.bare ? null : trArmor({ tex: E.netherite, legs: E.netherite_legs, helmet: false, chest: true, legsOn: true, boots: true }, code) }); }
function shFace(D) { const k = kbE('canvas', 'shface'), s = R.skins[CAST[D.key].skin], raw = R.raw[CAST[D.key].skin]; k.width = k.height = 72; const g = k.getContext('2d'); g.imageSmoothingEnabled = false; if (s && s.face) g.drawImage(s.face, 0, 0); else if (raw) { g.drawImage(raw, 8, 8, 8, 8, 4, 4, 64, 64); g.drawImage(raw, 40, 8, 8, 8, 0, 0, 72, 72); } return k; }
function shDraw(fresh) {
  const box = document.getElementById('shBox'), el = document.getElementById('shop'); if (!box) return; el.classList.add('mcw'); const S = shSave(), D = shD(SHQ.sel), own = shOwn('skin', D.key), on = VS.me.who === D.key, price = shPrice('skin', D.key), body = kbE('div', 'mcbody shbody'), left = kbE('div', 'shleft'), right = kbE('div', 'shright'), old = box.querySelector('.shgrid'), at = old && !fresh ? old.scrollTop : 0, act = document.activeElement && box.contains(document.activeElement) && document.activeElement.id;
  if (!SHQ.doll) { SHQ.doll = doll3(); if (SHQ.doll.ok) SHQ.doll.el.setAttribute('aria-label', 'The skin. Drag to turn it'); } if (SHQ.doll.ok) left.append(SHQ.doll.el); else { const s = skinCanvas(CAST[D.key].skin, 300); s.className = 'trdoll flat'; left.append(s); }
  const info = kbE('div', 'shinfo'), nm = kbE('b', 'shname', fighterName(D)); info.append(nm, kbE('span', 'shabout', D.key === '@Wemmbu' ? 'The hero of 50 episodes.' : D.key === 'FlameFrags' ? 'The hero of 41 episodes.' : duelAbout(D)));
  let main; if (on) main = mcBtn('You wear this', () => {}, { id: 'shGo', dis: true }); else if (own) main = mcBtn('Wear it', () => { shWear(D.key); shDraw(); }, { id: 'shGo', cls: 'primary' });
  else { main = mcBtn('Buy for', () => { if (!shBuy([['skin', D.key]])) return; shWear(D.key); shDraw(); shCheer(); }, { id: 'shGo', cls: 'primary', dis: price > S.c }); main.append(shPill(price)); } info.append(main);
  if (!own && price > S.c) info.append(kbE('span', 'shshort', shCoins(price - S.c) + ' short. Beat somebody!')); const armor = mcBtn(SHQ.bare ? 'With armor' : 'Without armor', () => { SHQ.bare = !SHQ.bare; shDraw(); }, { id: 'shBare' }); info.append(armor); left.append(info);
  const bar = kbE('div', 'shbar'), inp = kbE('input', 'mcin'); inp.type = 'search'; inp.id = 'shFind'; inp.placeholder = 'Find a name'; inp.setAttribute('aria-label', 'Find a skin'); inp.value = SHQ.q; inp.oninput = () => { SHQ.q = inp.value.trim().toLowerCase(); fill(); }; bar.append(inp, kbE('span', 'shhow', 'Coins come from beating enemies: in the story, duels, the Tower, the boss rush, ranked games, and from new bests in practice.')); right.append(bar);
  const grid = kbE('div', 'shgrid'); right.append(grid); const card = q => { const b = kbE('button', 'shcard' + (q === D ? ' on' : '') + (shOwn('skin', q.key) ? ' own' : '') + (VS.me.who === q.key ? ' worn' : '')), n = fighterName(q); b.type = 'button'; b.id = 'shc_' + q.key; b.append(shFace(q), kbE('span', '', n)); b.setAttribute('aria-pressed', q === D); b.setAttribute('aria-label', n + (VS.me.who === q.key ? ', you wear this' : shOwn('skin', q.key) ? ', yours' : ', ' + shCoins(shPrice('skin', q.key)))); b.onclick = () => { if (SHQ.sel === q.key) return; SHQ.sel = q.key; SFX.play('click', { vol: .4, rate: 1.1 }); shDraw(); }; return b; };
  const fill = () => { const L = shList().filter(q => !SHQ.q || fighterName(q).toLowerCase().includes(SHQ.q)), mine = L.filter(q => shOwn('skin', q.key)), G9 = [['Yours', mine, 0]]; for (let lv = 5; lv; lv--) G9.push([['', 'Beginners', 'Fighters', 'Veterans', 'Champions', 'Legends'][lv], L.filter(q => q.lv === lv && !shOwn('skin', q.key)), SHSKIN[lv]]); grid.replaceChildren(); for (const [t, Q, n] of G9) { if (!Q.length) continue; const h = kbE('h3', 'shhead', t); if (n) h.append(shPill(n)); const w = kbE('div', 'shcards'); w.append(...Q.map(card)); grid.append(h, w); } if (!L.length) grid.append(kbE('p', 'mcsay mid', 'Nobody is called that.')); }; fill();
  body.append(left, right); const foot = kbE('div', 'mcfoot'), fr = kbE('div', 'mcrow'); fr.append(mcBtn('Done', () => backOverlay(), { id: 'shDone' })); foot.append(fr); box.replaceChildren(shTabs('skins'), body, foot); grid.scrollTop = at; if (fresh) { const c = grid.querySelector('.shcard.on'); if (c && c.offsetTop > grid.clientHeight * .8) c.scrollIntoView({ block: 'center' }); } shDoll(); if (SHQ.doll.ok) SHQ.doll.go(); if (act) { const e = document.getElementById(act); if (e && !e.disabled) e.focus({ preventScroll: true }); }
}
// something new is yours
function shCheer() { rfSnd('rkround1', { vol: .9 }); const e = document.querySelector('.ov.show .trdoll'); if (!e || kbCalm()) return; const c = rfMid(e); rfBurst(c[0], c[1], 40, '#ffd84a', .9); rfCannon(1, 26, 1500, RFMIX('#ffd84a')); rfCannon(-1, 26, 1500, RFMIX('#ffd84a')); e.classList.remove('shnew'); void e.offsetWidth; e.classList.add('shnew'); }
// the line under a set of trims: what of it is not yours yet
function shTrimBar(code) {
  const W = shWant(code), S = shSave(); if (!W.length) return null; const n = shSum(W), w = kbE('div', 'shwant'), t = kbE('span', '', 'Trying on: ' + W.map(([k, i]) => trCap(i)).join(', ') + '. Not yours yet, so it is not worn in the game.'), b = mcBtn('Buy for', () => { if (!shBuy(W)) return; trimDraw(); shCheer(); }, { id: 'trBuy', cls: 'primary', dis: n > S.c }); b.append(shPill(n)); w.append(t, b); if (n > S.c) w.append(kbE('span', 'shshort', shCoins(n - S.c) + ' short')); return w;
}
