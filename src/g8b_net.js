// ===== PLAY WITH A FRIEND, 1: finding each other and staying connected =====
// Appwrite only passes the handshake on; the game itself runs directly between the two devices (WebRTC). The code of a room never leaves the device: the server sees a
// fingerprint of it, and the handshake, which holds IP addresses, is encrypted with a key made from the code. Everybody signs in as an anonymous guest.
const NETC = { url: 'https://sgp.cloud.appwrite.io/v1', project: '6b2fabfb0026421a5fc0', tables: '/tablesdb/duels/tables/', ice: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], ver: '/*__VER__*/'.slice(0, 32) || 'dev', life: 3 * 3600e3 };
const NET = { on: false, role: '', open: false, pc: null, u: null, r: null, rtt: 0, seen: 0, state: 'off', gen: 0, on_: {} };
const NET_KEY = 'unstable_friend_v1', netSaved = (() => { try { return JSON.parse(localStorage.getItem(NET_KEY) || '{}') || {}; } catch (e) { return {}; } })();
const netStore = () => { try { localStorage.setItem(NET_KEY, JSON.stringify(netSaved)); } catch (e) { /* storage blocked */ } };
class NetError extends Error { constructor(k) { super(NETMSG[k] || k); this.k = k; } }
const NETMSG = {
  offline: 'No connection to the internet. Check your Wi-Fi and try again.', busy: 'Too many tries in a short time. Wait a minute, then try again.', server: 'The meeting point does not answer. Try again in a moment.',
  code: 'A code has six letters or numbers.', none: 'There is no game with this code. Check it, or ask your friend for a new one.', full: 'Somebody is already playing in this game.', old: 'You have two different versions of the game. Open the same address on both devices, then reload the page.',
  blocked: 'You found each other, but the two devices could not reach each other. Use the same Wi-Fi (not a guest network). If the browser asks whether this page may look for devices on your network, allow it. A VPN on one of the devices can also be in the way.', nomic: 'Without this permission the browser keeps the address to itself. You can allow it in the address bar and try again.', silent: 'Your friend does not answer. Is the game still open on the other device?', nortc: 'This browser cannot connect to other players. Try Safari or Chrome.', gone: 'The connection is gone.' };
// ---------- the server ----------
async function netCall(method, path, body, o) {
  const h = { 'X-Appwrite-Project': NETC.project, 'Content-Type': 'application/json' }; if (netSaved.fb) h['X-Fallback-Cookies'] = netSaved.fb; let r;
  try { r = await fetch((window.__MP_API || NETC.url) + path, { method, headers: h, credentials: 'include', body: body ? JSON.stringify(body) : undefined, keepalive: !!(o && o.last) }); } catch (e) { throw new NetError('offline'); }
  const fb = r.headers.get('X-Fallback-Cookies'); if (fb) { netSaved.fb = fb; netStore(); } if (r.status === 429) throw new NetError('busy'); let j = null; try { j = r.status === 204 ? {} : await r.json(); } catch (e) { /* not JSON */ }
  if (!r.ok) { const e = new NetError('server'); e.status = r.status; throw e; } return j;
}
async function netSign() { try { const a = await netCall('GET', '/account'); netSaved.uid = a.$id; } catch (e) { if (e.status !== 401 && e.status !== 404) throw e; delete netSaved.fb; const s = await netCall('POST', '/account/sessions/anonymous', {}); netSaved.uid = s.userId; } netStore(); return netSaved.uid; }
const netQ = L => '?' + L.map((x, i) => 'queries%5B' + i + '%5D=' + encodeURIComponent(JSON.stringify(x))).join('&'), netEq = (a, v) => ({ method: 'equal', attribute: a, values: [v] });
const netRows = async (t, L) => (await netCall('GET', NETC.tables + t + '/rows' + netQ(L.concat({ method: 'limit', values: [50] })))).rows || [];
const netAdd = (t, data) => netCall('POST', NETC.tables + t + '/rows', { rowId: 'unique()', data, permissions: ['read("users")', `update("user:${netSaved.uid}")`, `delete("user:${netSaved.uid}")`] });
const netDel = (t, id, last) => netCall('DELETE', NETC.tables + t + '/rows/' + id, null, { last }).catch(() => {});
// rows of mine that are past their time (a device that lost power cannot tidy up). Never younger ones: they can belong to another tab of this browser
async function netSweep() { try { for (const [t, a] of [['rooms', 'hostId'], ['signals', 'senderId'], ['seats', 'guestId']]) for (const r of await netRows(t, [{ method: 'lessThan', attribute: 'expiresAt', values: [new Date().toISOString()] }, netEq(a, netSaved.uid)])) await netDel(t, r.$id); } catch (e) { /* next time */ } }
// ---------- the code ----------
const NET_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', netCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => NET_ABC[b % 32]).join(''), netClean = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const b64 = a => { let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode.apply(null, a.subarray(i, i + 8192)); return btoa(s); }, unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function netKeys(code) {
  const E = new TextEncoder(), k = await crypto.subtle.importKey('raw', E.encode(code), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: E.encode('unstable-duels-v1'), iterations: 250000 }, k, 512));
  return { hash: Array.from(b.subarray(0, 32), x => x.toString(16).padStart(2, '0')).join(''), key: await crypto.subtle.importKey('raw', b.subarray(32), 'AES-GCM', false, ['encrypt', 'decrypt']) };
}
async function netSeal(o, K = NET.keys) { const iv = crypto.getRandomValues(new Uint8Array(12)), d = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, K.key, new TextEncoder().encode(JSON.stringify(o)))); return b64(iv) + '.' + b64(d); }
async function netUnseal(s, K = NET.keys) { try { const [a, b] = s.split('.'); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(a) }, K.key, unb64(b)))); } catch (e) { return null; } }
const netSay = async (kind, seq, o, K = NET.keys) => { const r = await netAdd('signals', { roomHash: K.hash, senderId: netSaved.uid, kind, seq, data: await netSeal(o, K), expiresAt: new Date(Date.now() + 10 * 60e3).toISOString() }); NET.mine.push(r.$id); };
const netTidy = last => { for (const id of NET.mine.splice(0)) netDel('signals', id, last); };
// ---------- the direct line ----------
const napN = ms => new Promise(r => setTimeout(r, ms));
function netPeer() {
  if (!window.RTCPeerConnection) throw new NetError('nortc'); const pc = new RTCPeerConnection({ iceServers: window.__MP_ICE || NETC.ice }); if (NET.pc) netShut(NET.pc); NET.pc = pc; NET.u = NET.r = null;
  pc.onconnectionstatechange = () => { if (NET.pc === pc && (pc.connectionState === 'failed' || pc.connectionState === 'closed')) { if (NET.open) netLost(); else if (NET.wait) NET.wait(false); } }; pc.ondatachannel = e => netChannel(pc, e.channel); return pc;
}
function netShut(pc) { pc.onconnectionstatechange = pc.ondatachannel = null; try { pc.close(); } catch (e) { /* is closed */ } }
function netChannel(pc, ch) {
  NET[ch.label] = ch; ch.onmessage = e => { if (NET.pc !== pc) return; NET.seen = performance.now(); let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (window.__MP_LAG) { if (ch.label === 'u' && Math.random() < window.__MP_LAG[1]) return; const g = NET.gen; setTimeout(() => { if (NET.gen === g) netGot(m); }, window.__MP_LAG[0] * (ch.label === 'u' ? 0.6 + Math.random() * 0.8 : 1)); } else netGot(m); };
  ch.onclose = () => { if (NET.pc === pc) netLost(); }; ch.onopen = () => { if (NET.pc === pc && NET.u && NET.r && NET.u.readyState === 'open' && NET.r.readyState === 'open') netOpen(); }; if (ch.readyState === 'open') ch.onopen();
}
// Browsers hide a device's own address behind a random name that only its neighbours on the same network can look up. Two different browsers on ONE computer often cannot:
// for them the same door is also tried on this very computer (127.0.0.1). At once when the other side looks like the same machine, else after three seconds without a line
const netWho = () => [screen.width, screen.height, navigator.hardwareConcurrency || 0, navigator.platform || ''].join();
const netHere = (pc, sdp, ms) => setTimeout(() => { if (NET.pc !== pc || NET.open) return; for (const [, f, p, port] of String(sdp).matchAll(/^a=candidate:(\d+) 1 udp (\d+) \S+\.local (\d+) typ host/gim)) pc.addIceCandidate({ candidate: 'candidate:' + (+f % 1e8 + 7) + ' 1 udp ' + (p - 1000) + ' 127.0.0.1 ' + port + ' typ host', sdpMid: '0', sdpMLineIndex: 0 }).catch(() => {}); }, ms);
// Where the router does not pass those names on: a page that may use the microphone is told the real address. Only on request; nothing is recorded, the microphone is let go as soon as the address is known
async function netExact() { try { return await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { throw new NetError('nomic'); } }
const netLetGo = s => { if (s) s.getTracks().forEach(t => t.stop()); };
// the handshake goes in one piece, with all addresses in it
const netGather = pc => new Promise(r => { let q = 0; const end = () => { clearTimeout(t); clearTimeout(q); r(); }, t = setTimeout(end, 3000), soon = ms => { clearTimeout(q); q = setTimeout(end, ms); }; if (pc.iceGatheringState === 'complete') return end();   // the outside address is in and nothing new came for a moment: enough. Not sooner: a second address (IPv6) comes a little later and is often the one that works
  pc.addEventListener('icecandidate', e => { if (!e.candidate) end(); else if (q || e.candidate.type === 'srflx') soon(700); }); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') end(); }); });
const netSend = m => { if (NET.open && NET.r && NET.r.readyState === 'open') { try { NET.r.send(JSON.stringify(m)); return true; } catch (e) { /* full or closing */ } } return false; };
const netFast = m => { const u = NET.u; if (NET.open && u && u.readyState === 'open' && u.bufferedAmount < 60000) { try { u.send(JSON.stringify(m)); } catch (e) { /* closing */ } } };
function netOpen() { if (NET.open) return; NET.open = true; NET.state = 'open'; NET.seen = performance.now(); NET.tries = 0; netTidy(); if (NET.wait) NET.wait(true); if (NET.on_.open) NET.on_.open(); }
const netUntilOpen = ms => NET.open ? Promise.resolve(true) : new Promise(r => { const end = ok => { clearTimeout(t); if (NET.wait === end) NET.wait = null; r(!!ok); }, t = setTimeout(end, ms, false); if (NET.wait) NET.wait(false); NET.wait = end; });
function netLost() { if (!NET.open) return; NET.open = false; NET.state = 'lost'; const pc = NET.pc; NET.pc = null; if (pc) netShut(pc); if (NET.on_.lost) NET.on_.lost(); if (NET.on) netAgain(); }
// a line that is up but silent counts as lost
setInterval(() => { if (!NET.on || !NET.open) return; netSend({ k: 'ping', t: Math.round(performance.now()) }); if (performance.now() - NET.seen > 6000) netLost(); }, 1000);
function netGot(m) { if (m.k === 'ping') { netSend({ k: 'pong', t: m.t }); return; } if (m.k === 'pong') { NET.rtt += (performance.now() - m.t - NET.rtt) * (NET.rtt ? 0.2 : 1); return; } if (NET.on_.msg) NET.on_.msg(m); }
// ---------- a room ----------
async function netHost(pub) {
  netEnd(true); const gen = ++NET.gen; Object.assign(NET, { on: true, role: 'host', state: 'start', mine: [], guest: null, knock: null, lastSeq: 0 }); await netSign(); netSweep(); const code = netCode(); NET.keys = await netKeys(code); if (NET.gen !== gen) return null;
  const r = await netAdd('rooms', { roomHash: NET.keys.hash, hostId: netSaved.uid, status: 'open', version: NETC.ver, expiresAt: new Date(Date.now() + NETC.life).toISOString() }); if (NET.gen !== gen) { netDel('rooms', r.$id); return null; } NET.room = r.$id; NET.code = code; NET.codeKeys = NET.keys; NET.state = 'wait'; netListen(gen); if (pub) { try { await netPublish(gen, pub); } catch (e) { netHide(); if (NET.gen === gen && NET.on_.trouble) setTimeout(() => NET.on_.trouble(new NetError('nolist'))); } if (NET.gen !== gen) return null; } return code;
}
const netRoom = status => NET.room && netCall('PATCH', NETC.tables + 'rooms/rows/' + NET.room, { data: { status } }).catch(() => {});
// the host looks for a knock: often at first, then every few seconds
async function netListen(gen) {
  if (NET.listening === gen) return; NET.listening = gen; const t0 = Date.now(), bad = new Set();
  while (NET.gen === gen && !NET.open) {
    try {
      const O = NET.pub, KS = !NET.guest && O && O.keys ? [O.keys] : [NET.keys], L = (await netRows('signals', [netEq('roomHash', KS[0].hash), netEq('kind', 'offer')])).filter(q => (NET.guest || !O || !O.keys || q.senderId === O.by) && !bad.has(q.$id) && (!NET.knock || q.senderId === NET.knock) && (!NET.guest || q.senderId === NET.guest && q.seq > NET.lastSeq)).sort((a, b) => b.seq - a.seq);
      for (const q of L) { const o = await netUnseal(q.data, KS[0]); bad.add(q.$id); if (!o || !o.sdp || NET.gen !== gen) continue; await netAnswer(q, o, KS[0]); break; }
      NET.trouble = null;
    } catch (e) { NET.trouble = e; if (NET.on_.trouble) NET.on_.trouble(e); }
    await napN(Date.now() - t0 < 180e3 || NET.pub && NET.pub.by ? 1300 : 3500);
  } if (NET.listening === gen) NET.listening = 0;
}
async function netAnswer(q, o, K) {
  const mic = NET.exact ? await netExact().catch(() => null) : null, pc = netPeer(), first = !NET.guest, near = o.near || o.w === netWho(), ms = Math.min(25000, Math.max(5000, +o.ms || 0)); NET.state = 'link'; NET.knock = q.senderId; if (NET.on_.link) NET.on_.link(true, !!o.near);
  try { await pc.setRemoteDescription({ type: 'offer', sdp: o.sdp }); netHere(pc, o.sdp, near ? 0 : 3000); await pc.setLocalDescription(await pc.createAnswer()); await netGather(pc); netLetGo(mic); await netSay('answer', q.seq, { to: q.senderId, sdp: pc.localDescription.sdp, w: netWho() }, K); } catch (e) { NET.knock = null; throw e; }
  netUntilOpen(ms + 1500).then(ok => {   // not awaited: the host keeps looking for a fresh try of the same player meanwhile
    if (NET.pc !== pc) return; NET.knock = null; if (NET.pub) NET.pub.t = performance.now(); if (ok) { NET.keys = K; if (NET.pub && NET.pub.st !== 'full') { NET.pub.st = 'full'; netTell(NET.pub); } NET.guest = q.senderId; NET.lastSeq = q.seq; if (first) netRoom('full'); return; }
    netTidy(); netShut(pc); NET.pc = null; NET.state = 'wait'; if (NET.on_.link) NET.on_.link(false); if (o.last && NET.on_.trouble) NET.on_.trouble(new NetError('blocked'));
  });
}
// a slow router or a sleeping phone can need its time: three tries, each with fresh addresses
const NETT = [12000, 15000, 15000];
async function netJoin(raw) {
  const code = netClean(raw); if (code.length !== 6) throw new NetError('code'); netEnd(true); const gen = ++NET.gen; Object.assign(NET, { on: true, role: 'guest', state: 'start', mine: [], seq: Date.now() % 90000, code, tries: 0 });
  try {
    await netSign(); netSweep(); NET.keys = await netKeys(code); const R0 = (await netRows('rooms', [netEq('roomHash', NET.keys.hash)])).filter(r => new Date(r.expiresAt) > Date.now())[0]; if (NET.gen !== gen) return; if (!R0) throw new NetError('none'); if (R0.version !== NETC.ver) throw new NetError('old'); if (R0.status === 'full') throw new NetError('full');
    await netReach(gen); } catch (e) { if (NET.gen === gen) netEnd(true); throw e; }
}
async function netReach(gen) { for (let n = 0; ; n++) { try { await netKnock(gen, n > 0, NETT[n], n === NETT.length - 1); break; } catch (e) { if (e.k !== 'blocked' || NET.gen !== gen || n === NETT.length - 1) throw e; if (NET.on_.again) NET.on_.again(n + 2); } } }
async function netKnock(gen, near, ms, last) {
  const mic = NET.exact ? await netExact() : null, pc = netPeer(), seq = ++NET.seq; netChannel(pc, pc.createDataChannel('u', { ordered: false, maxRetransmits: 0 })); netChannel(pc, pc.createDataChannel('r')); await pc.setLocalDescription(await pc.createOffer()); await netGather(pc); netLetGo(mic); await netSay('offer', seq, { sdp: pc.localDescription.sdp, w: netWho(), near: !!near, ms, last: !!last }); NET.state = 'knock';
  const t0 = Date.now(); let got = false; while (NET.gen === gen && !got && Date.now() - t0 < 25000) { await napN(900); for (const q of await netRows('signals', [netEq('roomHash', NET.keys.hash), netEq('kind', 'answer')])) { if (q.seq !== seq) continue; const o = await netUnseal(q.data); if (o && o.to === netSaved.uid && pc.signalingState === 'have-local-offer') { got = true; NET.state = 'link'; if (NET.on_.link) NET.on_.link(); await pc.setRemoteDescription({ type: 'answer', sdp: o.sdp }); netHere(pc, o.sdp, near || o.w === netWho() ? 0 : 3000); break; } } }
  if (NET.gen !== gen) return; if (!got) throw new NetError('silent'); if (!await netUntilOpen(ms)) throw new NetError('blocked');
}
// the line broke in the middle of a game: try again for a minute
async function netAgain() {
  const gen = NET.gen, t0 = Date.now(); if (NET.role === 'host') { netListen(gen); while (NET.gen === gen && !NET.open && Date.now() - t0 < 60000) await napN(500); }
  else while (NET.gen === gen && !NET.open && Date.now() - t0 < 60000) { try { await netKnock(gen, true, 10000); } catch (e) { netTidy(); await napN(1500); } }
  if (NET.gen === gen && !NET.open) { if (NET.pub && NET.on_.free) { NET.on_.free(); return; } netEnd(); if (NET.on_.over) NET.on_.over(new NetError('gone')); }
}
function netEnd(quiet) {
  if (NET.open && !quiet) netSend({ k: 'bye' }); const pc = NET.pc, room = NET.room; NET.gen++; NET.on = NET.open = false; NET.state = 'off'; NET.role = ''; NET.wait = null; if (NET.mine) netTidy(true); netHide(); if (NET.seatRow) { netDel('seats', NET.seatRow, true); NET.seatRow = null; } if (room) netDel('rooms', room, true); NET.room = NET.guest = NET.pc = null; if (pc) setTimeout(() => netShut(pc), quiet ? 0 : 250);
}
window.addEventListener('pagehide', () => { if (NET.on) netEnd(); });
