// ===== PEOPLE, PLACES AND THINGS: the reference pages of the story as plain HTML (overlay #books). =====
// Texts: window.__BK (library/web/people.json, plus skins and armor), pictures: window.__W. Both come late, through needPart('books') and needPart('wiki').
// The words, the dates and the order are those of the library's slim volumes (library/web/pages.js, personBook and placeBook). A list is built once and kept, an entry once per visit; nothing runs in between.
const BOOKS = (() => {
  const KIND = { people: ['People', 'All people', 'People of the Unstable SMP', 'person:'], places: ['Places', 'All places', 'Places of the Unstable SMP', 'place:'], items: ['Things', 'All things', 'Special things of the Unstable SMP', 'item:'] };
  const SHELF = { ally: 'Allies', rival: 'Rivals', other: 'Others' };
  const PLACE = { city: 'City', base: 'Base', faction: 'Faction', land: 'Land', event: 'Event', prison: 'Prison', building: 'Building', mace: 'Mace', sword: 'Sword', spear: 'Spear', armor: 'Armor', machine: 'Machine', item: 'Keepsake', pet: 'Companion' };
  const FACTION = { wemmbucolony: 'Wemmbu\u2019s colony', mafia: 'The Invisible Mafia', district13: 'District 13', eggempire: 'The Eggchan Empire', pirates: 'The pirates', law: 'The LAW', caves: 'The Kingdom of the Caves', zamempire: 'The Zam Empire', cindercrest: 'Cindercrest', nether: 'The Nether Kingdom', proton: 'Proton', redstone_town: 'Redstone Town', steampunk_city: 'Steampunk City', avengers: 'The Avengers', treasurehunters: 'The Treasure Hunters', skyciv: 'The sky civilization', icemountain: 'The Ice Mountain', lawprison: 'The prison of the LAW', null: 'NULL' };
  const S = { box: null, bar: null, inp: null, body: null, page: null, none: null, num: null, kind: 'people', id: '', group: '', q: '', top: {}, lists: {}, view: 0, wait: {}, want: null, io: null };

  // ---------- words and dates ----------
  const MONTH = 'January February March April May June July August September October November December'.split(' ');
  const typo = s => String(s == null ? '' : s).replace(/(^|[\s(\u2014-])"/g, '$1\u201c').replace(/"/g, '\u201d').replace(/(^|[\s(])'/g, '$1\u2018').replace(/'/g, '\u2019').replace(/\.\.\./g, '\u2026').replace(/ - /g, ' \u2013 ');
  const T = s => typo(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');                 // no straight double quotes are left, so this is safe in attributes too
  const up = s => s.replace(/^./, c => c.toUpperCase());
  const listing = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
  const pd = d => d.split('-').map(Number), date = d => { const [y, m, q] = pd(d); return (q ? q + ' ' : '') + MONTH[m - 1] + ' ' + y; };
  const when = (a, b) => { if (!a) return ''; const [y0, m0] = pd(a), M0 = MONTH[m0 - 1]; if (!b || a.slice(0, 7) === b.slice(0, 7)) return M0 + ' ' + y0; const [y1, m1] = pd(b); return (y0 === y1 ? M0 : M0 + ' ' + y0) + ' to ' + MONTH[m1 - 1] + ' ' + y1; };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[\u2018\u2019]/g, "'");
  const all = k => window.__BK[k] || [], find = (k, id) => all(k).find(p => p.id === id);
  const faction = f => { const p = find('places', f) || find('people', f); return p ? p.name : FACTION[f] || String(f || '').replace(/_/g, ' ').trim().replace(/\b(?!of |the |and )[a-z]/g, c => c.toUpperCase()); };

  // ---------- links ----------
  const link = (k, p) => `<button type="button" class="bklk" data-bk="${k}/${T(p.id)}">${T(p.name)}</button>`;
  // Wemmbu and FlameFrags have no entry of their own (e.volume): their names stay plain
  const nameLink = e => { const k = e.volume || !e.id ? '' : find('people', e.id) ? 'people' : find('places', e.id) ? 'places' : ''; return k ? link(k, { id: e.id, name: e.name || e.id }) : `<b class="bknm">${T(e.name || e.id)}</b>`; };
  let eps = null;
  const ep = id => { if (!eps) { eps = {}; for (const ff of [false, true]) EPISODES.filter(e => !!e.ff === ff).forEach((e, i) => { eps[e.id] = { e, no: (ff ? 'FlameFrags ' : 'episode ') + (i + 1), month: String((EP_INFO[e.id] || {}).date || '').replace(/^\d+ /, '').replace(/^[A-Za-z]{3,}/, m => MONTH.find(q => q.startsWith(m)) || m) }; }); } return eps[id]; };
  const epLink = ids => { const q = (ids || []).map(ep).find(Boolean); if (!q) return ''; return epOpen(q.e) ? `<button type="button" class="bklk" data-bkep="${q.e.id}" title="${T(q.e.title)}">${q.no}</button>` : `<span class="bklock" title="${T(epLockText(q.e))}">${q.no}<span class="bkvh"> (locked)</span></span>`; };

  // ---------- pieces of a page ----------
  const sec = (t, inner) => inner ? `<section><h4>${t}</h4>${inner}</section>` : '';
  const dated = L => L && L.length ? '<ul class="bkdated">' + L.map(e => {
    const d = e.date ? date(e.date) : T(e.when), k = epLink(e.episodes || (e.episode ? [e.episode] : [])) || (e.video ? `<span>${T(e.video)}</span>` : '');
    return `<li>${d || k ? `<div class="bkwhen">${d ? `<span>${d}</span>` : ''}${k}</div>` : ''}<p>${T(e.text || e.what)}</p></li>`;
  }).join('') + '</ul>' : '';
  const episodes = ids => { const L = (ids || []).map(ep).filter(Boolean); return sec('Episodes', L.length ? '<ul class="bkeps">' + L.map(q => { const t = `<span class="n">${up(q.no)}</span><span class="t">${T(q.e.title)}</span><span class="d">${q.month}</span>`; return `<li>${epOpen(q.e) ? `<button type="button" data-bkep="${q.e.id}">${t}</button>` : `<div>${t}<span class="l">${T(epLockText(q.e))}</span></div>`}</li>`; }).join('') + '</ul>' : ''); };
  function sources(L) {
    if (!(L || []).length) return ''; const own = q => /transcript|notes|Fandom|Chronicle/i.test(q);
    let q = [...new Set(L.map(s => { const m = /fandom\.com\/wiki\/([^?#]+)/.exec(s); return m ? decodeURIComponent(m[1]).replace(/_/g, ' ').split('/')[0] : s; }))]; const w = q.filter(s => !own(s)); q = q.filter(own); if (w.length) q.push('Unstable Universe wiki (' + w.join(', ') + ')');
    return `<p class="bksrc">Sources: ${T(up(q.map(s => s.replace(/ \([^)]*\.md\)/, '')).join('; ')))}. The wiki\u2019s text is shared under CC BY-SA; the words here are our own.</p>`;
  }
  // armor and trims in words: one card for every known set
  const PIECE = ['Helmet', 'Chestplate', 'Leggings', 'Boots'], MATN = { turtle_scute: 'turtle shell', chainmail: 'chain mail' };
  function armor(p) {
    const L = ((window.__BK.armor || {})[p.name.toLowerCase().replace(/[^a-z0-9]/g, '')] || []).slice(0, 8); if (!L.length) return '';
    return '<div class="bksets">' + L.map(s => `<div><h5>${T(String(s.t || '').split('|')[0] || 'Known set')}</h5><dl>` + s.p.map((q, i) => `<dt>${PIECE[i]}</dt><dd>${!q ? 'None' : T(up((MATN[q[0]] || q[0]) + (q[1] ? `, ${q[1]}${q[4] ? ' and ' + q[4] : ''} trim in ${q[2]}` : ', no trim'))) + (q[3] ? `<small>called \u201c${T(q[3])}\u201d</small>` : '')}</dd>`).join('') + '</dl>' + (s.o && s.o.length ? `<p>With it: ${T(listing(s.o.map(o => o.toLowerCase())))}</p>` : '') + '</div>').join('') + '</div><p class="bksrc">The sets are listed as on the Unstable Universe wiki (CC BY-SA).</p>';
  }

  // ---------- a person ----------
  function person(p) {
    const he = { he: 'he', she: 'she' }[p.pronouns] || 'they', rows = [], row = (k, v) => rows.push(`<dt>${k}</dt><dd>${v}</dd>`), st = p.status, w = p.wealth, gear = p.gear || [], last = gear[gear.length - 1];
    if ((p.aliases || []).length) row('Also called', T(listing(p.aliases)));
    if (st && st.text) row('Status', T(st.text) + (st.asOf ? `<small>as of ${date(st.asOf)}</small>` : ''));
    for (const [k, o] of [['First seen', p.firstSeen], ['Last seen', p.lastSeen]]) if (o && o.date) row(k, `<div class="bkwhen"><span>${date(o.date)}</span>${epLink(o.episodes) || (o.video ? `<span class="sm">${T(o.video)}</span>` : '')}</div>`);
    if ((p.episodes || []).length) row('Seen in', `${p.episodes.length} of the ${EPISODES.length} episodes`);
    if (w && (w.word || w.text)) row('Wealth', (w.level != null ? `<span class="bkrich" role="img" aria-label="${w.level} of 5">${[1, 2, 3, 4, 5].map(i => `<i${i <= w.level ? ' class="on"' : ''}></i>`).join('')}</span>` : '') + (w.word ? `<b class="bknm">${up(T(w.word))}</b> ` : '') + (w.text ? `<div>${T(w.text)}</div>` : ''));
    if (last) row('Carries', T(last.what) + (last.date ? `<small>last seen with it on ${date(last.date)}</small>` : ''));
    const folk = L => (L || []).length ? '<ul class="bkfolk">' + L.map(e => `<li>${nameLink(e)}${e.why ? `<p>${T(e.why)}</p>` : ''}</li>`).join('') + '</ul>' : '';
    const sides = (p.sides || []).map(s => { const d = when(s.from, s.to), pl = find('places', s.faction), n = faction(s.faction); return `<li><span class="bkd">${d}</span><div>${pl ? link('places', pl) : n ? `<b class="bknm">${T(n)}</b>` : ''}${s.role ? `<p>${T(s.role)}</p>` : ''}</div></li>`; }).join('');
    const quotes = (p.quotes || []).map(q => { const who = [q.who && q.who !== p.name ? T(q.who) : '', q.to ? 'to ' + T(q.to) : '', q.date ? date(q.date) : ''].filter(Boolean).join(', '); return `<li><blockquote>\u201c${T(q.text).replace(/^\u201c|\u201d$/g, '')}\u201d</blockquote><div class="bkwhen"><span>${who}</span>${epLink(q.episodes) || (q.video ? `<span>${T(q.video)}</span>` : '')}</div></li>`; }).join('');
    return sec('At a glance', '<dl class="bkfacts">' + rows.join('') + '</dl>') + sec('Armor and trims', armor(p)) + sec('Allies', folk(p.allies)) + sec('Rivals', folk(p.rivals)) + sec('Sides', sides && `<ul class="bksides">${sides}</ul>`) + sec('History', dated(p.history)) + sec('Riches and losses', dated((w || {}).facts))
      + sec('What ' + he + (he === 'they' ? ' have' : ' has') + ' worn and carried', gear.length > 1 ? dated(gear) : '') + sec('In ' + { he: 'his', she: 'her', they: 'their' }[he] + ' own words', quotes && `<ul class="bkquotes">${quotes}</ul>`) + episodes(p.episodes) + sources(p.sources);
  }
  // ---------- a place or a thing ----------
  function place(k, p) {
    const own = [].concat(p.owner || []).map(o => { const n = o.who || o.name || o, q = all('people').find(z => z.id === o.id || z.name === o.who || z.id === o.who), d = when(o.from, o.to); return `<li>${d ? `<span class="bkd">${d}</span>` : ''}${nameLink(q ? { id: q.id, name: q.name } : { name: n })}</li>`; }).join('');
    const who = k === 'items' ? (p.kind === 'machine' ? 'Who used it' : p.kind === 'pet' ? 'Whose' : 'In whose hands') : p.kind === 'faction' ? 'Who led it' : 'Who held it', folk = (p.people || []).map(id => find('people', id)).filter(Boolean).map(q => `<li>${link('people', q)}</li>`).join('');
    return `<p class="bktext">${T([].concat(p.text || []).join(' '))}</p>` + (p.look ? `<p class="bktext bklook">${T(typeof p.look === 'string' ? p.look : listing(p.look))}</p>` : '') + sec(who, own && `<ul class="bknames">${own}</ul>`) + sec('People', folk && `<ul class="bknames">${folk}</ul>`) + sec('History', dated(p.history)) + episodes(p.episodes) + sources(p.sources);
  }

  // ---------- pictures ----------
  // a skin by its key: the game's own, else the ones only the books have
  function skin(key, fn) {
    const n = !key || !R.raw ? null : R.raw[key] ? key : R.raw[key + '_ep154'] ? key + '_ep154' : null; if (n) { fn(R.raw[n], !!((window.__A.skins || {})[n] || {}).slim); return true; }
    const x = key && (window.__BK.skins || {})[key]; if (!x) return false; const i = new Image(); i.onload = () => fn(i, x[1]); i.src = x[0]; return true;
  }
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; };
  function face(key, host) { const [c, g] = canvas(8, 8); if (skin(key, im => { const s = im.width / 64; g.drawImage(im, 8 * s, 8 * s, 8 * s, 8 * s, 0, 0, 8, 8); g.drawImage(im, 40 * s, 8 * s, 8 * s, 8 * s, 0, 0, 8, 8); })) host.append(c); }
  // the whole figure from the front, 16 x 32 pixels
  function figure(key, host) {
    const [c, g] = canvas(16, 32); return skin(key, (im, slim) => {
      const s = im.width / 64, a = slim ? 3 : 4, L = 4 - a, d = (u, v, w, h, x, y) => g.drawImage(im, u * s, v * s, w * s, h * s, x, y, w, h);
      d(8, 8, 8, 8, 4, 0); d(20, 20, 8, 12, 4, 8); d(44, 20, a, 12, L, 8); d(4, 20, 4, 12, 4, 20);
      if (im.height * 2 === im.width) { d(44, 20, 4, 12, 12, 8); d(4, 20, 4, 12, 8, 20); } else { d(36, 52, a, 12, 12, 8); d(20, 52, 4, 12, 8, 20); d(20, 36, 8, 12, 4, 8); d(44, 36, a, 12, L, 8); d(52, 52, a, 12, 12, 8); d(4, 36, 4, 12, 4, 20); d(4, 52, 4, 12, 8, 20); }
      d(40, 8, 8, 8, 4, 0);
    }) && (host.replaceChildren(c), true);
  }
  const small = matchMedia('(max-width:680px)');
  const part = n => S.wait[n] || (S.wait[n] = Promise.resolve(needPart(n)).catch(() => false).then(ok => { S.wait[n] = null; return ok; }));
  // the column beside the text: the wiki's picture, else the figure in its last skin, and earlier looks below it
  async function pictures(k, p, host) {
    const v = S.view, man = k === 'people', el = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s) e.textContent = s; return e; };
    const fig = el('figure'), fr = el('div', 'bkpic'), cap = el('figcaption', '', 'Opening the picture\u2026'); fig.append(fr, cap); host.append(fig);
    const last = man && (p.skins || []).find(q => q.file === p.skin) || {}, own = () => { if (man && figure(p.skin, fr)) cap.textContent = p.skinIsStandIn ? 'No picture of this player\u2019s own skin is on record. This one stands in for it.' : last.when ? 'As seen on ' + date(last.when) : ''; else if (man) { fr.remove(); cap.textContent = 'No picture of this player is on record.'; } else fig.remove(); };
    if (man) { const L = (p.skins || []).filter(q => q.file && q.file !== p.skin).slice(-3), box = el('div', 'bklooks'); for (const q of L) { const f = el('figure'), c = el('div', 'bkpic'); if (!figure(q.file, c)) continue; f.append(c); if (q.when) f.append(el('figcaption', '', when(q.when))); box.append(f); } if (box.firstChild) host.append(box); }
    if (!window.__W) {
      if (man) figure(p.skin, fr); const ok = await part('wiki'); if (v !== S.view) return;
      if (!ok || !window.__W) { if (man) own(); else fr.remove(); const e = el('p', '', 'The picture could not be loaded. Check the connection and try again.'), b = el('button', 'btn small', 'Try again'); b.type = 'button'; b.onclick = () => { host.replaceChildren(); pictures(k, p, host); }; if (!man) { cap.remove(); host.append(e, b); } else fig.after(e, b); return; }
    }
    const L = window.__W[KIND[k][3] + p.id] || []; if (!L.length) return own();
    L.forEach((u, i) => {
      const f = i ? fig.cloneNode(true) : fig, c = f.firstChild, im = new Image(); im.loading = 'lazy'; im.decoding = 'async'; im.alt = typo(p.name); im.onload = () => { if (im.naturalWidth < 200) c.classList.add('px'); }; im.onerror = () => { if (i) f.remove(); else own(); };
      im.src = u; c.replaceChildren(im); f.lastChild.textContent = 'Picture: Unstable Universe wiki'; if (i) { const t = small.matches && [...S.page.querySelectorAll('.bktext')].pop(); if (t) t.after(f); else host.append(f); }
    });
  }

  // ---------- the lists ----------
  function list(k) {
    if (S.lists[k]) return S.lists[k]; const ul = document.createElement('ul'), L = all(k); ul.className = 'bklist'; ul.setAttribute('role', 'list'); ul.setAttribute('aria-label', KIND[k][0]);
    ul.innerHTML = L.map(p => `<li><button type="button" data-bk="${k}/${T(p.id)}"><span class="bkface"${k !== 'people' && /^#[0-9a-f]{3,8}$/i.test(p.colour) ? ` style="background:${p.colour}"` : ''}></span><span><b>${T(p.name)}</b><span>${T(p.tagline)}</span></span></button></li>`).join('');
    const rows = [...ul.children].map((li, i) => { const p = L[i]; if (k === 'people') { const f = li.querySelector('.bkface'); f._k = p.skin; S.io.observe(f); } return { li, g: p.group, s: norm([p.name, p.name.replace(/_/g, ' '), ...(p.aliases || []), typo(p.tagline)].join(' ')) }; });
    return S.lists[k] = { ul, rows };
  }
  const hits = (k, words) => p => words.every(w => p.s.includes(w)) && (k !== 'people' || !S.group || p.g === S.group);
  function filter() {
    const words = norm(S.q).split(/\s+/).filter(Boolean);
    for (const k in KIND) { const f = hits(k, words), { rows } = list(k); let n = 0; for (const r of rows) { const on = f(r); if (on) n++; if (k === S.kind) r.li.hidden = !on; } const b = S.bar.querySelector(`[data-bktab="${k}"]`); b.lastChild.textContent = n; b.classList.toggle('on', k === S.kind); b.setAttribute('aria-pressed', k === S.kind); if (k === S.kind) { S.num.textContent = n < rows.length ? n + ' of ' + rows.length : ''; S.none.hidden = n > 0; } }
    S.bar.querySelectorAll('[data-bkgrp]').forEach(b => { const on = b.dataset.bkgrp === S.group; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); S.grp.hidden = S.kind !== 'people';
  }
  const keep = () => { if (S.id === '') S.top[S.kind] = S.box.scrollTop; };
  function showList(k, back) {
    const from = S.id; keep(); S.view++; S.id = ''; S.kind = k; if (k !== 'people') S.group = ''; S.page.hidden = true; S.page.replaceChildren(); S.bar.hidden = S.body.hidden = false; const { ul } = list(k); if (S.body.firstChild !== ul) S.body.replaceChildren(ul); filter();
    S.box.scrollTop = S.top[k] || 0; if (back && from) { const b = ul.querySelector(`[data-bk="${k}/${from}"]`); if (b && b.offsetParent) b.focus({ preventScroll: true }); }
  }
  function showPage(k, id) {
    const p = find(k, id); if (!p) return; keep(); S.view++; S.kind = k; S.id = id; S.none.hidden = S.bar.hidden = S.body.hidden = true;
    const [, back, series] = KIND[k], lab = k === 'people' ? SHELF[p.group] || 'Others' : PLACE[p.kind] || up(typo(p.kind || 'place')), all_ = `<button type="button" class="btn small" data-bkall="1">${back}</button>`;
    S.page.innerHTML = `<div class="bkhead">${all_}</div><article class="bk-${k}"><header><p class="bkkind">${series}: ${T(lab)}</p><h3 tabindex="-1">${T(p.name)}</h3><p class="bktag">${T(p.tagline)}</p></header><aside aria-label="Pictures"></aside><div class="bkmain">${k === 'people' ? person(p) : place(k, p)}</div></article><div class="bkfoot">${all_}</div>`;
    S.page.hidden = false; S.box.scrollTop = 0; S.page.querySelector('h3').focus({ preventScroll: true }); pictures(k, p, S.page.querySelector('aside'));
  }

  // ---------- opening ----------
  function frame(box) {
    S.lists = {}; S.top = {}; if (S.io) S.io.disconnect(); S.io = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { S.io.unobserve(e.target); face(e.target._k, e.target); } }, { root: box, rootMargin: '200px' });
    box.innerHTML = `<div class="bkbar"><div class="row" role="group" aria-label="What to look up">${Object.keys(KIND).map(k => `<button type="button" class="btn small" data-bktab="${k}">${KIND[k][0]} <span></span></button>`).join('')}</div><input type="search" placeholder="Search a name" aria-label="Search names, other names and descriptions" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><div class="seg" role="group" aria-label="Which people">${[['', 'All'], ...Object.entries(SHELF)].map(([v, t]) => `<button type="button" data-bkgrp="${v}">${t}</button>`).join('')}</div><span class="bkvh" role="status"></span></div><p class="bkmsg" hidden>Nothing fits. Change the search.</p><div></div><div class="bkpage" hidden></div>`;
    [S.bar, S.none, S.body, S.page] = box.children; S.inp = S.bar.querySelector('input'); S.grp = S.bar.querySelector('.seg'); S.num = S.bar.lastChild;
    S.inp.oninput = () => { S.q = S.inp.value; filter(); S.top = {}; box.scrollTop = 0; };
    S.inp.onkeydown = e => { if (e.key !== 'Escape') e.stopPropagation(); if (e.key === 'Enter' && G.touch) S.inp.blur(); };                       // letters typed here are not game keys
  }
  function click(e) {
    const b = e.target.closest('button'), d = b && b.dataset; if (!b || b.disabled) return; const tap = () => SFX.play('click', { vol: 0.5 });
    if (d.bk) { tap(); const i = d.bk.indexOf('/'); showPage(d.bk.slice(0, i), d.bk.slice(i + 1)); }
    else if (d.bkall) { tap(); showList(S.kind, true); }
    else if (d.bktab) { tap(); showList(d.bktab); }
    else if (d.bkgrp != null) { tap(); S.group = d.bkgrp; filter(); S.top.people = S.box.scrollTop = 0; }
    else if (d.bkep) { const q = ep(d.bkep); if (q && epOpen(q.e)) { tap(); selectEpisode(q.e.id); openOverlay('chapters'); } }
    else if (d.bkagain) { tap(); build(); }
  }
  async function build() {
    const box = document.getElementById('bkBox'), v = ++S.view; if (S.box !== box) { S.box = box; S.bar = null; box.addEventListener('click', click); }
    if (!window.__BK) {
      S.bar = null; box.innerHTML = '<p class="bkmsg" role="status">Opening the books\u2026</p>'; const ok = await part('books'); if (v !== S.view) return;
      if (!ok || !window.__BK) { box.innerHTML = '<p class="bkmsg" role="alert">This could not be loaded. Check the connection and try again.</p><button type="button" class="btn" data-bkagain="1">Try again</button>'; return; }
    }
    if (!S.bar) frame(box); S.id = ''; S.q = S.inp.value = ''; S.group = ''; S.top = {}; const w = S.want; S.want = null; box.scrollTop = 0; showList(w && KIND[w[0]] ? w[0] : S.kind); if (w) showPage(w[0], w[1]); else if (!G.touch) S.inp.focus({ preventScroll: true });
  }
  // a direct link from anywhere: kind 'people', 'places' or 'items'
  function open(k, id) { S.want = [k, id]; if (overlayStack[overlayStack.length - 1] === 'books') build(); else openOverlay('books'); }
  return { build, open };
})();
function buildBooks() { return BOOKS.build(); }
function openBook(kind, id) { BOOKS.open(kind, id); }
