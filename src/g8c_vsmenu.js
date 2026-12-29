// ===== PLAY WITH A FRIEND, 3: the menus =====
// Built like the game's own options: a title, one column of buttons, Done at the bottom. A setting changes with a click ("Who can join: Private"); whatever needs room opens a page of its own.
const VSUP = { get name() { return VS.nameFrom === 'rk' ? 'rk' : 'home'; }, how: 'home', new: 'home', find: 'home', join: 'home', kit: 'new', place: 'new', rules: 'new' };
const VSTITLE = { home: 'Multiplayer', name: 'Your name', how: 'How it works', new: 'Create game', kit: 'Kit', place: 'Place', rules: 'Rules', find: 'Find games', join: 'Join with code' };
function vsView(v) {
  if (playing() && !VS.live) pauseGame(); const was = VS.view, top = was !== v || !overlayOpen('mp'); VS.view = v; VS.anim = !top ? '' : VSUP[was] === v ? 'up' : 'in'; if (VSUP[was] === v) VS.focus = { name: 'mpWho', how: 'mpHow', loc: 'mpLoc', rk: 'mpRk', lpk: 'lpBoards', lpb: 'lpKit', lpe0: 'lpc0', lpe1: 'lpc1', new: 'mpNew', find: 'mpFind', join: 'mpJoin', kit: 'mpKit', place: 'mpPlace', rules: 'mpRules' }[was];
  if (v !== 'find') netUnwatch(); vsDraw(); if (!overlayOpen('mp')) openOverlay('mp', VS.live || G.mode === 'result'); if (top) for (const e of document.querySelectorAll('#mp .panel, #mp .mcbody')) e.scrollTop = 0;
}
// Escape goes one page back, not out of the menu. A game that waits or a lobby is only left with its button
function vsEsc() {
  const v = VS.view; if (/^rk./.test(v) && rkEsc(v)) return true; if (v === 'lpp') lpResume(); else if (/^lpe/.test(v) && LPX.bind) { LPX.bind = null; vsDraw(); } else if (v === 'lpl' || v === 'lpo') { /* only with its buttons */ } else if (VSUP[v]) vsView(VSUP[v]); else if (v === 'busy' || v === 'err') { const b = document.getElementById('mpBack'); if (b) b.click(); } else if (v === 'pause') { if (VS.pause !== 'lost') { netSend({ k: 'resume' }); vsPause(false); } } else if (v === 'home') vsOut(); return true;
}
const vsOut = () => { VS.err = ''; if (G.mode === 'duel' || G.mode === 'result') { G.paused = false; toMenu(); } else backOverlay(); };
const vsKeep = () => { VS.rules = vsRules(VS.rules); netSaved.rules = VS.rules; netStore(); };
const vsKitNow = () => VS.rules.b ? null : VSKITS.find(k => kitSame(VS.rules.a, normKit(k.k))) || null;
function mcPic(key, cls) { const c = kbE('canvas', 'mcpic ' + (cls || '')), g = c.getContext('2d'); c.width = c.height = 18; const im = g.createImageData(18, 18); im.data.set(kbPix(key).col); g.putImageData(im, 0, 0); c.setAttribute('aria-hidden', 'true'); return c; }
function mcBtn(text, fn, o = {}) { const b = kbE('button', 'btn ' + (o.cls || '')); b.type = 'button'; if (o.id) b.id = o.id; if (o.dis) b.disabled = true; if (o.pics) b.append(...o.pics.map(k => mcPic(k))); b.append(kbE('span', '', text)); b.onclick = () => { SFX.play('click', { vol: 0.5 }); fn(b); }; return b; }
// a setting: every click takes the next value, Shift or the right button the one before
function mcCycle(label, opts, get, set, o = {}) {
  const b = kbE('button', 'btn'), t = kbE('span'), paint = () => { t.textContent = label + ': ' + (opts.find(q => q[0] === get()) || opts[0])[1]; }, step = n => { const i = opts.findIndex(q => q[0] === get()); set(opts[(i + n + opts.length) % opts.length][0]); paint(); if (o.then) o.then(); SFX.play('click', { vol: 0.5, rate: 1 + 0.06 * n }); };
  b.type = 'button'; if (o.id) b.id = o.id; b.append(t); paint(); b.onclick = e => step(e.shiftKey ? -1 : 1); b.oncontextmenu = e => { e.preventDefault(); if (!G.touch) step(-1); }; return b;
}
const mcCode = (code, id) => { const w = kbE('div', 'mpslots'); for (let i = 0; i < 6; i++) w.append(kbE('i', '', code[i] || '')); return w; };
const mcDots = () => { const p = kbE('div', 'mpload'); p.setAttribute('aria-hidden', 'true'); p.append(kbE('i'), kbE('i'), kbE('i')); return p; };
const VSADDR = 'You two connect directly, so each can see the other\u2019s internet address.';
function vsDraw() {
  const box = document.getElementById('mpBox'), mp = document.getElementById('mp'), v = VS.view; if (!box) return; const lob = v === 'lobby' && VS.mode === 'duel' || v === 'lpb', act = VS.focus || document.activeElement && box.contains(document.activeElement) && document.activeElement.id; VS.focus = '';
  mp.classList.toggle('mcw', !lob); box.closest('.panel').classList.toggle('kbwin', lob); const head = mp.querySelector('h2'); head.textContent = VSTITLE[v] || 'Multiplayer';
  if (lob) { v === 'lpb' ? lpBook(box) : vsLobby(box); return; }
  const body = kbE('div', 'mcbody'), col = kbE('div', 'mccol ' + VS.anim), foot = kbE('div', 'mcfoot'), fr = kbE('div', 'mcrow'), add = (...L) => col.append(...L), end = (...L) => fr.append(...L), say = (t, c) => { const p = kbE('p', 'mcsay ' + (c || ''), t); add(p); return p; }, up = () => vsView(VSUP[v]), title = t => { head.textContent = t; }; VS.anim = ''; body.append(col); foot.append(fr);
  const err = () => { if (VS.err) say(VS.err, 'mperr').setAttribute('role', 'alert'); };
  // the router does not pass the names on: one of the two may show the exact address instead
  const exact = () => {
    if (!navigator.mediaDevices) return; if (NET.exact) { say('The exact address is on. If it still does not work, this Wi-Fi keeps devices apart: use another one, or a phone\u2019s hotspot.'); return; }
    add(mcBtn('Try the exact address', async () => { try { netLetGo(await netExact()); NET.exact = true; VS.err = VS.errK = ''; if (v === 'wait') { VS.note = 'Ready. Your friend\u2019s next try uses it.'; vsDraw(); } else if (VS.again) VS.again(); else vsDraw(); } catch (e) { VS.err = e.message; VS.errK = e.k; vsDraw(); } })); say('For two devices on the same Wi-Fi. The browser will ask for the microphone: only then does it tell a page the address. The game does not listen.');
  };
  if (v === 'lobby') coLobby(add, say, end, title);
  else if (/^rk/.test(v)) rkPage(v, { add, say, end, title, col });
  else if (/^(loc|lp)/.test(v)) lpPage(v, { add, say, end, title, col });
  else if (v === 'home') {
    add(mcBtn('Ranked', () => vsView('rk'), { id: 'mpRk', cls: 'primary', pics: ['i:diamond_sword'] }), mcBtn('Create game', () => vsView('new'), { id: 'mpNew' }), mcBtn('Find games', vsFind, { id: 'mpFind' }), mcBtn('Join with code', () => vsView('join'), { id: 'mpJoin' })); if (!G.touch) add(mcBtn('Two players, this PC', () => vsView('loc'), { id: 'mpLoc' }));
    const two = kbE('div', 'mcrow gap'); two.append(mcBtn(VS.me.name === 'Player' ? 'Set your name' : 'Name: ' + VS.me.name, () => { VS.nameFrom = ''; vsView('name'); }, { id: 'mpWho' }), mcBtn('How it works', () => vsView('how'), { id: 'mpHow' })); add(two); end(mcBtn('Done', vsOut));
  } else if (v === 'name') {
    const w = kbE('label', 'mcfield'), n = kbE('input', 'mcin'); w.append(kbE('span', '', 'Your friend and the list of games show it'), n); Object.assign(n, { id: 'mpName', maxLength: 16, value: VS.me.name === 'Player' ? '' : VS.me.name, autocomplete: 'off', spellcheck: false }); n.oninput = () => { VS.me = vsClean(Object.assign({}, VS.me, { name: n.value })); netSaved.me = VS.me; netStore(); }; n.onkeydown = e => { if (e.key === 'Enter') up(); }; add(w);
    const R0 = netSaved.rec; if (R0) say('Against friends: ' + R0.w + ' won, ' + R0.l + ' lost', 'mid'); end(mcBtn('Done', up)); if (!G.touch) setTimeout(() => { if (VS.view === 'name') n.focus(); }, 40);
  } else if (v === 'how') {
    for (const [h, t] of [['Private', 'Only people with your code can join.'], ['Public', 'Your game is in Find games, with your name on it. Anybody can join with one click.'], ['Connection', VSADDR + ' The same Wi-Fi works best. Some guest and school networks keep devices apart.'], ['Version', 'If the game says you have different versions, both of you reload the page.']]) add(kbE('h3', '', h), kbE('p', 'mcsay left', t)); end(mcBtn('Done', up));
  } else if (v === 'new') {
    const cap = kbE('p', 'mcsay mid'), ff = () => { cap.textContent = netSaved.pub ? 'Everybody sees your game in the list' : 'Only people with your code can join'; }; ff(); add(mcCycle('Who can join', [[false, 'Private'], [true, 'Public']], () => !!netSaved.pub, x => { netSaved.pub = x; netStore(); }, { id: 'mpVis', then: ff }), cap);
    const k = vsKitNow(), f = fieldClean(VS.rules.field); add(mcBtn('Kit: ' + (VS.rules.b ? 'One for each' : k ? k.name : 'Your own'), () => vsView('kit'), { id: 'mpKit', pics: k ? k.icon : ['c:shulker'] }), mcBtn('Place: ' + (f === 'mix' ? 'Random' : fieldName(f)), () => vsView('place'), { id: 'mpPlace', pics: [f === 'mix' ? 'i:compass_00' : 'c:b_' + f] }), mcBtn('Rules\u2026', () => vsView('rules'), { id: 'mpRules' }));
    end(mcBtn('Create game', () => { VS.mode = 'duel'; VS.from = ''; vsOpen(); }, { id: 'mpOpen' }), mcBtn('Back', up)); say(VSADDR, 'low');
  } else if (v === 'kit') {
    const k = vsKitNow(), L = kbE('div', 'mclist'), item = (id, pics, name, text, on, fn) => { const b = kbE('button', 'mcitem' + (on ? ' on' : '')), i = kbE('span', 'mcico'), t = kbE('span', 'mctx'); b.type = 'button'; b.id = id; b.setAttribute('aria-pressed', !!on); i.append(...pics.map(q => mcPic(q))); t.append(kbE('b', '', name), kbE('span', '', text)); b.append(i, t); b.onclick = () => { SFX.play('click', { vol: 0.5 }); fn(); }; L.append(b); };
    if (!k) item('kit_own', ['c:shulker'], VS.rules.b ? 'One for each' : 'Your own', 'As you packed it last time', true, up); for (const q of VSKITS) item('kit_' + q.id, q.icon, q.name, q.say, q === k, () => { VS.rules.a = normKit(q.k); VS.rules.b = null; vsKeep(); up(); }); add(L); say('In the lobby you can change every single item.', 'mid'); end(mcBtn('Done', up));
  } else if (v === 'place') {
    add(mcCycle('Ground', [['hills', 'Hills'], ['flat', 'Flat']], () => landClean(VS.rules.land), x => { VS.rules.land = x; vsKeep(); })); col.classList.add('wide'); const g = kbE('div', 'mcgrid gap'), now = fieldClean(VS.rules.field); for (const f of FIELDS) { const b = mcBtn(f === 'mix' ? 'Random' : fieldName(f), () => { VS.rules.field = f; vsKeep(); up(); }, { pics: [f === 'mix' ? 'i:compass_00' : 'c:b_' + f], cls: 'pic' + (f === now ? ' sel' : '') }); b.setAttribute('aria-pressed', f === now); g.append(b); } add(g); end(mcBtn('Done', up));
  } else if (v === 'rules') {
    const r = () => VS.rules, on = [[true, 'On'], [false, 'Off']]; add(mcCycle('Rounds to win', DUEL_SEG.rounds, () => r().rounds, x => { r().rounds = x; vsKeep(); }), mcCycle('Hit damage', DUEL_SEG.dmg, () => r().dmg, x => { r().dmg = x; vsKeep(); }), mcCycle('Armor wears out', on, () => r().wear, x => { r().wear = x; vsKeep(); }), mcCycle('Same kit for both', on, () => !r().b, x => { r().b = x ? null : normKit(r().a); vsKeep(); })); end(mcBtn('Done', up));
  } else if (v === 'join') {
    const w = kbE('label', 'mcfield'), s = kbE('div', 'mcslotin'), n = kbE('input'), go = mcBtn('Join', () => vsJoin(n.value)); let q = netClean(VS.typed || '').slice(0, 6); w.append(kbE('span', '', 'Type the code your friend sees')); Object.assign(n, { id: 'mpCode', maxLength: 9, autocapitalize: 'characters', autocomplete: 'off', spellcheck: false, value: q }); n.setAttribute('aria-label', 'Code from your friend'); let slots = mcCode(q); s.append(slots, n); w.append(s);
    const paint = () => { slots.childNodes.forEach((e, i) => { if (e.textContent !== (q[i] || '')) { e.textContent = q[i] || ''; if (q[i]) kbMove(e, [{ transform: 'translateY(-14%)' }, { transform: 'none' }], 110); } e.classList.toggle('cur', i === Math.min(q.length, 5) && q.length < 6); }); go.disabled = q.length !== 6; }; n.oninput = () => { const was = q; q = netClean(n.value).slice(0, 6); if (n.value !== q) n.value = q; VS.typed = q; if (q.length > was.length) SFX.play('click', { vol: 0.22, rate: 1.1 + q.length * 0.07 }); paint(); }; n.onkeydown = e => { if (e.key === 'Enter' && q.length === 6) vsJoin(q); }; paint(); add(w); say(VSADDR, 'low'); end(go, mcBtn('Back', up)); setTimeout(() => { if (VS.view === 'join') n.focus(); }, 40);
  } else if (v === 'find') { col.classList.add('wide'); vsList(add, end); say(VSADDR, 'low'); }
  else if (v === 'busy') { title(VS.busyT || 'Connecting\u2026'); add(mcDots()); if (VS.note && VS.note !== VS.busyT) say(VS.note, 'mid'); if (VS.tryN > 1) exact(); end(mcBtn('Cancel', () => { netEnd(true); if (VS.from === 'tower') coHome(); else vsTo(VS.errAt); }, { id: 'mpBack' })); }
  else if (v === 'err') { title(VS.again ? 'Could not connect' : 'Connection closed'); err(); if (VS.errK === 'blocked') exact(); if (VS.again && !['code', 'none', 'taken', 'left'].includes(VS.errK)) add(mcBtn('Try again', () => VS.again())); if (VS.co && VS.co.f) say(VS.mineCo ? 'Your climb is kept. You can go on with floor ' + (VS.co.phase === 'floor' ? VS.co.f : VS.co.f + 1) + ' whenever you like.' : 'The climb is kept on your friend\u2019s device.', 'mid'); end(mcBtn('Back', () => { const a = VS.errAt; VS.err = VS.errK = ''; if (VS.co || VS.from === 'tower') coHome(); else vsTo(a); }, { id: 'mpBack' })); }
  else if (v === 'wait') {
    title(NET.pub ? 'Your game is on the list' : 'Waiting for your friend'); const c = NET.code || '', k = mcCode(c), w = kbE('div', 'mpcode'); w.append(k); w.setAttribute('role', 'text'); w.setAttribute('aria-label', 'Code ' + c.split('').join(' ')); say(NET.pub ? 'Anybody can join now. Friends can also use this code:' : VS.mode === 'tower' ? 'Your friend opens Multiplayer, presses Join with code and types this:' : 'Your friend presses Join with code and types this:', 'mid'); add(w, mcBtn('Copy code', b => { try { navigator.clipboard.writeText(c); b.lastChild.textContent = 'Copied'; setTimeout(() => { b.lastChild.textContent = 'Copy code'; }, 1600); } catch (e) { /* not allowed */ } })); err(); add(mcDots()); say(VS.note || 'Keep this page open', 'mid'); if (VS.tryN > 1 && !VS.errK || VS.errK === 'blocked') exact(); end(mcBtn('Close game', vsLeave));
  } else if (v === 'pause') {
    const w = VS.pause, n = VS.you ? VS.you.name : 'Your friend'; title(w === 'lost' ? 'The connection broke' : w === 'back' ? 'Connected again' : w === 'me' ? 'Paused' : n + ' has paused'); if (w === 'lost') { add(mcDots()); say('Trying to reach ' + n + ' again. This can take up to a minute.', 'mid'); } else add(mcBtn('Back to game', () => { netSend({ k: 'resume' }); vsPause(false); }));
    add(mcCycle('Sound', [[true, 'On'], [false, 'Off']], () => !G.settings.mute, x => soundOn(x))); add(mcBtn(VS.co ? 'Save and leave' : 'Leave the duel', vsLeave, { cls: 'gap' })); if (VS.co && w !== 'lost') say('Next time you two begin this floor again', 'mid'); if (w !== 'lost') say('The fight stands still for both of you', 'mid');
  }
  box.replaceChildren(body); if (fr.childNodes.length) box.append(foot);
  if (act) { const e = document.getElementById(act); if (e && !(G.touch && e.tagName === 'INPUT')) e.focus({ preventScroll: true }); }
}
const vsTo = a => a === 'find' ? vsFind() : vsView(a || 'home');
// the lobby is the kit book: it stays where it is and only repaints, so a stroke is never cut off
function vsLobby(box) {
  if (VS.book && VS.bookFor === NET.gen && VS.book.el.parentNode === box) { vsFoot(); VS.book.paint(); return; } box.replaceChildren();
  if (!VS.book || VS.bookFor !== NET.gen) { VS.bookFor = NET.gen; VS.book = friendBook({
      rules() { VS.rules = vsRules(VS.rules); netSaved.rules = VS.rules; netStore(); VS.ready = [false, false]; netSend({ k: 'rules', r: VS.rules }); vsHello(); vsFoot(); },
      who(D) { VS.me = vsClean(Object.assign({}, VS.me, { who: D.key })); netSaved.me = VS.me; netSaved.chose = 1; netStore(); VS.ready[0] = false; vsHello(); vsFoot(); },
      state: () => ({ big: VS.last ? VS.last.none ? 'This match does not count' : (VS.last.won ? 'You won ' : 'You lost ') + VS.last.score.join(' : ') : '', sub: VS.last && VS.last.none ? 'What arrived did not fit the rules of the game several times, so nobody wins. A very bad connection can cause this too.' : !NET.open ? VS.note || '' : vsHost() ? VS.last ? '' : 'You pack the kit. Your friend sees every change' : VS.you ? VS.you.name + ' packs the kit' : '', err: VS.err || '' }) }); VS.bar = kbE('div', 'kbfoot'); } box.append(VS.book.el, VS.bar); vsFoot(); VS.book.paint();
}
// ---------- finding a game ----------
const vsOpen = () => vsBusy(netSaved.pub ? 'Putting your game on the list\u2026' : 'Creating your game\u2026', async () => { if (await netHost(netSaved.pub ? vsInfo() : null)) { VS.note = ''; vsView('wait'); } }, 'new');
function vsFind() { VS.err = VS.errK = ''; VS.listKey = ''; netWatch(() => { if (VS.view === 'find' && overlayOpen('mp')) vsRows(); else netUnwatch(); }); vsView('find'); }
const vsTake = id => vsBusy('Joining\u2026', () => { VS.co = null; VS.wh = ''; VS.whSet = false; if (VS.from !== 'tower') VS.from = ''; if (!netSaved.chose) VS.me = vsClean(Object.assign({}, VS.me, { who: 'FlameFrags' })); VS.code = ''; return netTake(id); }, 'find');
// the list itself. It is only painted again when something in it has changed, so a finger never meets a button that has just moved away
function vsList(add, end) {
  const b = kbE('div', 'mpgames'); b.id = 'mpGames'; b.setAttribute('aria-live', 'polite'); add(b); end(mcBtn('Refresh', () => { if (NETL.state === 'err') NETL.state = 'load'; netFetch(); vsRows(); }, { id: 'mpRefresh' }), mcBtn('Back', () => { VS.err = ''; vsView('home'); })); VS.listKey = ''; setTimeout(vsRows);
}
function vsRows() {
  const b = document.getElementById('mpGames'); if (!b) return; const L = netGames().filter(q => q.r.gameMode !== 'ranked'), key = NETL.state + '|' + (NETL.err ? NETL.err.k : '') + L.map(q => [q.r.$id, q.r.seat, q.gone ? 1 : 0, q.r.hostName, q.r.detail].join()).join('|'); if (VS.listKey === key) return; VS.listKey = key; const had = document.activeElement && b.contains(document.activeElement) && document.activeElement.dataset.id, out = [], E = kbE;
  if (NETL.state === 'load') out.push(E('p', 'mcbig', 'Looking for games'), mcDots());
  else if (NETL.state === 'err') { const p = E('p', 'mcsay mperr', NETL.err ? NETL.err.message : NETMSG.nodir); p.setAttribute('role', 'alert'); out.push(p, mcBtn('Try again', () => { NETL.state = 'load'; vsRows(); netFetch(); })); }
  else if (!L.length) out.push(E('p', 'mcbig', 'Nobody is waiting right now'), E('p', 'mcsay mid', 'New games appear here by themselves'), mcBtn('Create a public game', () => { netSaved.pub = true; netStore(); vsOpen(); }, { id: 'mpPub' }));
  else for (const q of L) {
    const r = q.r, c = E('div', 'mpgame' + (q.gone ? ' gone' : '')), i = E('span', 'mcico'), t = E('div', 'mctx'), n = vsClean({ name: r.hostName }).name, d = vsText(r.detail, 70), k = VSKITS.find(x => d.startsWith(x.name)), go = () => { SFX.play('click', { vol: 0.5 }); vsTake(r.$id); }, j = E('button', 'btn', q.gone ? 'Taken' : 'Join');
    i.append(...(k ? k.icon : /^The Tower/.test(d) ? ['b:chiseled_stone_bricks'] : ['c:shulker']).map(x => mcPic(x))); t.append(E('b', '', n), E('span', '', q.gone ? 'Not open any more' : d)); j.type = 'button'; j.disabled = !!q.gone; j.dataset.id = r.$id; j.setAttribute('aria-label', 'Join ' + n); j.onclick = e => { e.stopPropagation(); go(); }; if (!q.gone) c.onclick = go; c.append(i, t, E('span', 'mpseats', (r.playerCount | 0) + '/' + (r.maxPlayers | 0)), j); out.push(c);
  }
  b.replaceChildren(...out); if (had) { const e = [...b.querySelectorAll('button')].find(x => x.dataset.id === had); if (e) e.focus(); }
}
// something that takes a moment: a page with moving dots; if it fails, a page with the reason and the way back to where it was started
async function vsBusy(t, fn, from) { const my = VS.busyN = (VS.busyN || 0) + 1; VS.err = VS.errK = ''; VS.note = ''; VS.busyT = t; VS.last = null; VS.tryN = 1; VS.errAt = from || 'home'; VS.again = () => vsBusy(t, fn, from); vsView('busy'); try { await fn(); } catch (e) { if (VS.view === 'busy' && VS.busyN === my) { VS.err = e instanceof NetError ? e.message : NETMSG.server; VS.errK = e.k || ''; netEnd(true); vsView('err'); } } }
