// ===== PLAY WITH A FRIEND, 1b: games that everybody can find =====
// games: one row for each public game. Only its host can write it. Private games never get one. It holds no code and no address.
// seats: a free place has a random id, which the host publishes. Whoever creates the row with this id has the place: the database takes an id only once, so two can never have the same
// place, however fast they press. The host is the only one who can open a new place, and he does when a player leaves or does not come through.
// The key for the handshake is agreed between host and guest (ECDH). After that everything goes the way it goes with a code.
const NETP = { beat: 15000, stale: 45000, seat: 45000, seatLook: 5000, poll: [20000, 60000], max: 2, list: 50 };
Object.assign(NETMSG, { taken: 'Somebody was faster: this place is taken.', left: 'This game is not open any more.', nodir: 'The list of games does not answer right now. Joining with a code still works.', nolist: 'Your game is open, but it could not be put on the list. Your friend can join with the code.', other: 'Your game on the list now belongs to another tab of this browser. The code still works here.' });
const netRid = () => Array.from(crypto.getRandomValues(new Uint8Array(15)), b => 'abcdefghijklmnopqrstuvwxyz012345'[b % 32]).join(''), netAt = r => Date.parse(r.$updatedAt) || 0;
async function netPair() { const p = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveBits']); return { priv: p.privateKey, pub: b64(new Uint8Array(await crypto.subtle.exportKey('raw', p.publicKey))) }; }
// both sides come to the same secret; the id of the place goes into it, so no key is ever used twice
async function netShare(priv, pub, seat) {
  const E = new TextEncoder(), P = await crypto.subtle.importKey('raw', unb64(pub), { name: 'ECDH', namedCurve: 'P-256' }, false, []), k = await crypto.subtle.importKey('raw', await crypto.subtle.deriveBits({ name: 'ECDH', public: P }, priv, 256), 'HKDF', false, ['deriveBits']);
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: E.encode(seat), info: E.encode('unstable-seat-v1') }, k, 512)); return { hash: Array.from(b.subarray(0, 32), x => x.toString(16).padStart(2, '0')).join(''), key: await crypto.subtle.importKey('raw', b.subarray(32), 'AES-GCM', false, ['encrypt', 'decrypt']) };
}

// ---------- news from the server: one line for everything, and only while somebody needs it ----------
const NETRT = { ws: null, ch: '', fn: null, n: 0, up: false, t: 0, b: 0 };
function netTune(ch, fn) { if (NETRT.ch === ch && NETRT.ws) { NETRT.fn = fn; return; } netUntune(); NETRT.ch = ch; NETRT.fn = fn; NETRT.n = 0; netDial(); }
function netUntune() { clearTimeout(NETRT.t); clearInterval(NETRT.b); const w = NETRT.ws; Object.assign(NETRT, { ws: null, ch: '', fn: null, up: false }); if (w) { w.onopen = w.onmessage = w.onclose = null; try { w.close(); } catch (e) { /* is closed */ } } }
function netDial() {
  const ch = NETRT.ch; if (!ch || typeof WebSocket === 'undefined') return; let w; try { w = new WebSocket((window.__MP_API ? window.__MP_API.replace(/^http/, 'ws') : NETC.url.replace(/^http/, 'ws')) + '/realtime?project=' + NETC.project + '&channels%5B%5D=' + encodeURIComponent(ch)); } catch (e) { return; } NETRT.ws = w;
  const ready = () => { if (NETRT.up) return; NETRT.up = true; NETRT.n = 0; if (NETRT.fn) NETRT.fn('up'); };
  w.onmessage = e => {
    let m; try { m = JSON.parse(e.data); } catch (x) { return; } const d = m.data || {};
    if (m.type === 'connected') { if (d.user) return ready(); let s = ''; try { s = JSON.parse(netSaved.fb || '{}')['a_session_' + NETC.project] || ''; } catch (x) { /* another form */ } if (s || window.__MP_API) w.send(JSON.stringify({ type: 'authentication', data: { session: s || netSaved.fb } })); }   // not signed in on this line: no news, the list is asked for now and then instead
    else if (m.type === 'response' && d.to === 'authentication') { if (d.success) ready(); }
    else if (m.type === 'event' && d.payload && NETRT.fn) NETRT.fn((d.events || []).some(x => /\.delete$/.test(x)) ? 'del' : 'row', d.payload, Date.parse(d.timestamp));
  };
  w.onclose = () => { if (NETRT.ws !== w) return; clearInterval(NETRT.b); const was = NETRT.up; NETRT.up = false; NETRT.ws = null; if (was && NETRT.fn) NETRT.fn('down'); const n = NETRT.n++; NETRT.t = setTimeout(netDial, Math.min(30000, 1000 * 2 ** Math.min(n, 5)) * (0.8 + Math.random() * 0.4)); };
  clearInterval(NETRT.b); NETRT.b = setInterval(() => { if (w.readyState === 1) w.send('{"type":"ping"}'); }, 20000);
}
const netCh = t => 'tablesdb.duels.tables.' + t + '.rows';

// ---------- the host's side ----------
const netPatch = (t, id, data) => netCall('PATCH', NETC.tables + t + '/rows/' + id, { data });
const netMayW = uid => ['read("users")', `update("user:${uid}")`, `delete("user:${uid}")`];
async function netPublish(gen, info) {
  const P = await netPair(), O = { pair: P, info, seat: netRid(), n: 0, beat: 0, id: '', by: null, keys: null, t: 0, bad: {}, st: 'waiting' }; if (NET.gen !== gen) return; NET.pub = O; await netList(O); if (NET.pub !== O) { if (O.id) netDel('games', O.id); return; }
  O.timer = setInterval(() => netBeat(O), NETP.beat); O.look = setInterval(() => netLook(O), NETP.seatLook); netTune(netCh('seats'), (k, r) => { if (NET.pub !== O) return; if (k === 'up') netLook(O); else if (k === 'row') netSeat(O, r); else if (k === 'del' && r.$id === O.seat && O.by) netFree(O); });
}
const netCard = O => ({ hostName: O.info.name, gameMode: O.info.mode, detail: O.info.detail, status: O.st, playerCount: O.st === 'waiting' ? 1 : 2, maxPlayers: NETP.max, version: NETC.ver, seat: O.seat, hostKey: O.pair.pub, beat: ++O.beat });
// one game for each player: a second one takes the place of the first on the list
async function netList(O) { const uid = netSaved.uid, add = id => netCall('POST', NETC.tables + 'games/rows', { rowId: id, data: netCard(O), permissions: netMayW(uid) }); let r; try { r = await add(uid); } catch (e) { if (e.status !== 409) throw e; try { r = await netPatch('games', uid, netCard(O)); } catch (x) { r = await add('unique()'); } } O.id = r.$id; }
async function netBeat(O) {
  if (NET.pub !== O || NET.open || O.busy) return; O.busy = 1;
  try { const r = await netPatch('games', O.id, { beat: ++O.beat }); if (r.hostKey !== O.pair.pub) { netHide(true); if (NET.on_.trouble) NET.on_.trouble(new NetError('other')); } } catch (e) { if (e.status === 404 && NET.pub === O) await netList(O).catch(() => {}); /* else: no line now, next time */ } O.busy = 0;
}
const netTell = O => { if (O.id) return netPatch('games', O.id, netCard(O)).catch(() => {}); };
async function netLook(O) {
  if (NET.pub !== O || NET.open) return; if (O.by && !NET.knock && performance.now() - O.t > NETP.seat) { O.bad[O.by] = (O.bad[O.by] || 0) + 1; netFree(O); return; } if (NETRT.up && O.by === null && O.n++ % 6) return;   // with news on the line, asking is only a precaution
  const s = O.seat; try { const r = (await netRows('seats', [netEq('$id', s)]))[0]; if (NET.pub !== O || O.seat !== s) return; if (r) netSeat(O, r); else if (O.by && !NET.knock) netFree(O); } catch (e) { /* next time */ }
}
// somebody has taken the place. Who it is stands in the permissions: nobody can write another user's name there
async function netSeat(O, r) {
  if (!r || r.$id !== O.seat || O.by || NET.open) return; const w = (r.$permissions || []).map(p => /^update\("user:([^"]+)"\)$/.exec(p)).find(Boolean), uid = w && w[1], s = O.seat; O.by = uid || '?'; O.t = performance.now(); let K = null; if (uid && uid === r.guestId && !((O.bad[uid] || 0) > 1)) { try { K = await netShare(O.pair.priv, r.guestKey, s); } catch (e) { /* not a key */ } }
  if (NET.pub !== O || O.seat !== s) return; if (!K) { netFree(O); return; } O.keys = K; O.st = 'full'; netTell(O);
}
function netFree(O) { O.seat = netRid(); O.by = O.keys = null; O.n = 0; O.st = 'waiting'; netTell(O); }
function netHide(last) { const O = NET.pub; if (!O) return; NET.pub = null; clearInterval(O.timer); clearInterval(O.look); if (NETRT.ch === netCh('seats')) netUntune(); if (O.id && last !== true) netDel('games', O.id, true); }
// the other one has gone: the same game waits for the next player, with the same code
function netReopen() {
  const O = NET.pub, pc = NET.pc; if (!O || NET.role !== 'host') return false; const gen = ++NET.gen; NET.open = false; NET.wait = NET.pc = NET.guest = NET.knock = null; NET.lastSeq = 0; NET.state = 'wait'; NET.keys = NET.codeKeys; if (pc) netShut(pc); netTidy(); netRoom('open'); netFree(O); netListen(gen); return true;
}

// ---------- the list ----------
const NETL = { on: 0, rows: new Map(), state: 'off', skew: 0, t: 0, n: 0, tick: 0, cb: null };
const netFits = r => r && r.version === NETC.ver && r.status === 'waiting' && r.seat && r.playerCount < r.maxPlayers;
// alive? The server's own time says when the host last spoke. A wrong clock on this device cannot fool it for long: whoever is not heard here either disappears
function netAlive(q) { const n = performance.now(); return n - q.seen < NETP.stale + 3000 && (q.heard || Date.now() + NETL.skew - netAt(q.r) < NETP.stale); }
function netPut(r, live) { const o = NETL.rows.get(r.$id), moved = o && netAt(r) > netAt(o.r); if (o && netAt(r) < netAt(o.r)) return; if (!netFits(r)) { if (o && !o.gone) { o.gone = performance.now(); o.r = r; } return; } NETL.rows.set(r.$id, { r, seen: !o || moved || live ? performance.now() : o.seen, heard: live || moved || !!(o && o.heard), gone: 0 }); }
async function netFetch() {
  const my = NETL.on; clearTimeout(NETL.t); let ok = true; try { if (!netSaved.uid || !NETL.signed) { await netSign(); NETL.signed = 1; } const L = await netRows('games', [netEq('status', 'waiting'), netEq('version', NETC.ver), { method: 'orderDesc', attribute: '$updatedAt' }]); if (NETL.on !== my) return; const ids = new Set(L.map(r => r.$id)); L.forEach(r => netPut(r)); for (const [id, q] of NETL.rows) if (!ids.has(id) && !q.gone) NETL.rows.delete(id); NETL.state = 'ok'; NETL.err = null; if (!NETRT.up && NETRT.ch !== netCh('games')) netTune(netCh('games'), netNews); } catch (e) { ok = false; if (NETL.on !== my) return; NETL.err = e.k === 'server' ? new NetError('nodir') : e; if (NETL.state !== 'ok' || !NETL.rows.size) NETL.state = 'err'; }
  NETL.n = ok ? 0 : NETL.n + 1; if (!NETRT.up) NETL.t = setTimeout(netFetch, Math.min(NETP.poll[1], NETP.poll[0] * 2 ** NETL.n)); if (NETL.cb) NETL.cb();
}
function netNews(k, r, at) { if (k === 'up') { netFetch(); return; } if (k === 'down') { NETL.t = setTimeout(netFetch, NETP.poll[0]); return; } if (at) NETL.skew = at - Date.now(); if (k === 'del') { const q = NETL.rows.get(r.$id); if (q) q.gone = performance.now(); } else netPut(r, true); if (NETL.cb) NETL.cb(); }
function netWatch(cb) { netUnwatch(); Object.assign(NETL, { on: Date.now(), state: 'load', cb, n: 0, signed: 0 }); NETL.tick = setInterval(() => { for (const [id, q] of NETL.rows) if (q.gone && performance.now() - q.gone > 3500 || !q.gone && !netAlive(q)) NETL.rows.delete(id); if (NETL.cb) NETL.cb(); }, 1000); netFetch(); }
function netUnwatch() { if (!NETL.on) return; clearInterval(NETL.tick); clearTimeout(NETL.t); NETL.on = 0; NETL.cb = null; NETL.rows.clear(); NETL.state = 'off'; if (NETRT.ch === netCh('games')) netUntune(); }
const netGames = () => [...NETL.rows.values()].filter(q => q.gone || netAlive(q));
for (const ev of ['online', 'visibilitychange']) (ev === 'online' ? window : document).addEventListener(ev, () => { if (NETL.on && !document.hidden) netFetch(); if (NET.pub && !document.hidden) netBeat(NET.pub); });

// ---------- the guest's side ----------
async function netTake(id) {
  netEnd(true); const gen = ++NET.gen; Object.assign(NET, { on: true, role: 'guest', state: 'start', mine: [], seq: Date.now() % 90000, code: '', tries: 0 });
  try {
    await netSign(); netSweep(); let g; try { g = await netCall('GET', NETC.tables + 'games/rows/' + encodeURIComponent(id)); } catch (e) { throw e.status === 404 ? new NetError('left') : e; } if (NET.gen !== gen) return; if (g.version !== NETC.ver) throw new NetError('old'); if (!netFits(g)) throw new NetError('taken');
    const P = await netPair(), K = await netShare(P.priv, g.hostKey, g.seat); if (NET.gen !== gen) return;
    try { await netCall('POST', NETC.tables + 'seats/rows', { rowId: g.seat, data: { gameId: g.$id, guestId: netSaved.uid, guestKey: P.pub, expiresAt: new Date(Date.now() + 10 * 60e3).toISOString() }, permissions: netMayW(netSaved.uid) }); } catch (e) { throw e.status === 409 ? new NetError('taken') : e; }
    if (NET.gen !== gen) { netDel('seats', g.seat); return; } NET.seatRow = g.seat; NET.keys = K; await netReach(gen);
  } catch (e) { if (NET.gen === gen) netEnd(true); throw e; }
}
