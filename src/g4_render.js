// ===== AUDIO =====
function trimLead(ctx, b) {
  const th = 0.004, n = b.length; let first = n;
  for (let c = 0; c < b.numberOfChannels; c++) { const d = b.getChannelData(c); for (let i = 0; i < first; i++) if (d[i] > th || d[i] < -th) { first = i; break; } }
  const start = Math.max(0, first - Math.round(b.sampleRate * 0.002));
  if (start < 64 || start >= n - 64) return b;
  const out = ctx.createBuffer(b.numberOfChannels, n - start, b.sampleRate);
  for (let c = 0; c < b.numberOfChannels; c++) out.getChannelData(c).set(b.getChannelData(c).subarray(start));
  return out;
}
const SFX = {
  ctx: null, master: null, buf: {}, groups: {}, muted: false,
  gain: { rain: 0.3, click: 0.6, eat: 0.8, totem: 0.8, hit: 0.8, crit: 0.8, hurt: 0.7, smash: 0.9, smashheavy: 1, smashair: 0.9, spearhit: 0.9, lunge: 0.7, wind: 0.8, windthrow: 0.6,
    pearlthrow: 0.6, pearlland: 0.7, boom: 0.8, witherdeath: 0.8, thunder: 0.7, elytra: 0.5, growl: 0.5, portal: 0.6 },
  alias: { select: 'click', confirm: 'click', back: 'click', rocket: 'firework', chicken: 'slimejump', itembreak: 'armorbreak', note: 'noteblock', death: 'hurt', potion: 'splash', throw: 'pearlthrow', pop: 'click', smith: 'anvil', ignite: 'crackle', burn: 'fizz', fall: 'dripfall', horn: 'raidhorn', stonebreak: 'dig', sonic: 'sonicboom', beacon: 'beaconoff', break: 'armorbreak', explode: 'boom', fire: 'crackle', ghastdeath: 'scream', ghastwarn: 'scream', lever: 'click', pickup: 'retrieve' },
  // how long a sound may ring (seconds). The samples are longer: the elytra's is ten seconds, the portal's seven
  cap: { elytra: 0.75, portal: 2.2, raidhorn: 2.4, shriek: 2.8, witherspawn: 4, witherdeath: 4, thunder: 4, omen: 2, endportal: 2.6, curse: 2.4, beaconoff: 1.8, logoff: 2.2, compass: 1.6, minecart: 0.5, sculkclick: 0.6, crackle: 1.1, fuse: 1.6, swim: 0.6, bubblecol: 0.8, firework: 1.4, eat: 1.1, riptide: 1.4, maceheavy: 2.6, smashheavy: 2.6, totem: 3, dragonwings: 1.2, soniccharge: 1.7 },
  // a new one replaces the one before: things you do again and again
  one: new Set(['minecart', 'swim', 'bubblecol', 'sculkclick', 'eat', 'drink', 'milk', 'crackle', 'elytra', 'raidhorn', 'fuse', 'portal', 'heartbeat', 'riptide']),
  live: [], holds: {},
  fade(q, t) { if (!q || q.dead) return; q.dead = true; try { const n = this.ctx.currentTime, g = q.g.gain; const v = g.value; g.cancelScheduledValues(n); g.setValueAtTime(v, n); g.linearRampToValueAtTime(0, n + t); q.s.stop(n + t + 0.02); } catch (e) { /* already over */ } },
  // everything of one name (or everything that would ring on) goes quiet
  cut(name, t) { if (VS.sim === 2) return; if (VS.inTick) VS.out.push(['x', name, t]); for (const q of this.live) if (q.n === name) this.fade(q, t || 0.12); },
  hush(t) { if (!this.ctx) return; const n = this.ctx.currentTime; for (const q of this.live) if (q.end - n > 0.35) this.fade(q, t || 0.35); for (const k in this.holds) { this.fade(this.holds[k], 0.15); delete this.holds[k]; } },
  // a sound that lasts exactly as long as the action: call it every tick, it fades by itself when the calls stop
  hold(key, name, vol, rate) {
    if (this.muted || this.demo || !this.ctx || this.ctx.state !== 'running') return; const b = this.buf[name]; if (!b) return; let q = this.holds[key]; const n = this.ctx.currentTime;
    if (!q) { try { const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = b; s.loop = true; s.loopStart = Math.min(0.6, b.duration * 0.2); s.loopEnd = b.duration * 0.92; g.gain.value = 0; s.connect(g); g.connect(this.master); s.start(0, s.loopStart); q = this.holds[key] = { s, g, n: name }; } catch (e) { return; } }
    q.t = performance.now(); q.g.gain.setTargetAtTime(vol, n, 0.06); q.s.playbackRate.setTargetAtTime(rate || 1, n, 0.1);
  },
  update() { const t = performance.now(); for (const k in this.holds) if (t - this.holds[k].t > 110) { this.fade(this.holds[k], 0.16); delete this.holds[k]; } if (this.live.length > 40 && this.ctx) { const n = this.ctx.currentTime; this.live = this.live.filter(q => !q.dead && q.end > n); } },
  init() { try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.ctx = new AC({ latencyHint: 'interactive' }); this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination); this.setVol(G.settings.volume); } catch (e) { this.ctx = null; } },
  setVol(v) { if (this.master) this.master.gain.value = G.settings.mute ? 0 : v; },
  decode(name, b64) {
    return new Promise(res => {
      if (!this.ctx) return res(false);
      let bin; try { bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer; } catch (e) { return res(false); }
      let done = false;
      const ok = b => { if (done) return; done = true; this.buf[name] = trimLead(this.ctx, b); this.groups = {}; res(true); };
      const bad = () => { if (done) return; done = true; res(false); };
      try { const pr = this.ctx.decodeAudioData(bin, ok, bad); if (pr && pr.then) pr.then(ok, bad); } catch (e) { bad(); }
    });
  },
  unlock() { if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => {}); MUSIC.unlock(); },
  play(name, o) {
    if (VS.sim) { if (VS.sim === 2) return null; vsOwe('s' + name); } else if (VS.inTick && !VS.deep) VS.out.push(['s', name, o, VS.by]);
    if (this.muted || this.demo) return null;   // demo: somebody shows a move behind a page
    o = o || {};
    if (this.alias[name]) name = this.alias[name];
    let b = this.buf[name];
    if (!b) {
      let g = this.groups[name];
      if (!g) { g = this.groups[name] = Object.keys(this.buf).filter(k => k.length > name.length && k.startsWith(name) && /^\d+$/.test(k.slice(name.length))); }
      if (g.length) b = this.buf[g[(rnd() * g.length) | 0]];
    }
    if (!b || !this.ctx || this.ctx.state !== 'running') return null;
    try {
      const s = this.ctx.createBufferSource(); s.buffer = b;
      s.playbackRate.value = (o.rate || 1) * (0.95 + rnd() * 0.1);
      const g = this.ctx.createGain(); g.gain.value = (o.vol == null ? 1 : o.vol) * (this.gain[name.replace(/\d+$/, '')] != null ? this.gain[name.replace(/\d+$/, '')] : 1);
      let node = g;
      if (this.ctx.createStereoPanner && o.x != null) { const pn = this.ctx.createStereoPanner(); pn.pan.value = clamp((o.x - G.cam.x) / 600, -0.8, 0.8) * (G.mir ? -1 : 1); g.connect(pn); node = pn; }
      const base = name.replace(/\d+$/, ''), now = this.ctx.currentTime, len = b.duration / s.playbackRate.value, max = o.long ? 99 : this.cap[base] || 99, q = { s, g, n: base, end: now + Math.min(len, max) };
      if (this.one.has(base)) for (const w of this.live) if (w.n === base) this.fade(w, 0.08);
      if (len > max) { const f = Math.min(0.5, max * 0.4), v = g.gain.value; g.gain.setValueAtTime(v, now); g.gain.setValueAtTime(v, now + max - f); g.gain.linearRampToValueAtTime(0, now + max); }
      this.live.push(q); if (this.live.length > 90) this.live = this.live.filter(w => !w.dead && w.end > now);
      s.connect(g); node.connect(this.master); s.start(); if (len > max) s.stop(now + max + 0.03); s.q9 = q; return s;
    } catch (e) { return null; }
  },
};
// music: three tracks from the game's own soundtrack. Normally an <audio> element plays them. iPhones and iPads get them as plain sound data instead (web): there an element only starts straight from a finger,
// cannot be made quieter, and asking it again and again holds up the whole page. That used to happen 60 times a second in the tower and online, where a new track begins without a touch.
const MUSIC = {
  el: {}, cur: null, want: null, vol: 0, unlocked: false, tries: 0, next: 0, web: null, set: -1,
  play(name) { this.want = name || null; },
  unlock() { this.unlocked = true; if (this.tries) { this.tries = 0; this.next = 0; } },   // a finger: now it may work
  ios() { if (this.web === null) { const u = navigator.userAgent; this.web = /iPad|iPhone|iPod/.test(u) || /Macintosh/.test(u) && navigator.maxTouchPoints > 1; } return this.web; },
  // ask an element to play: at once, then later and later, and after a few times only when somebody touches the page again
  ask(a) { const n = performance.now(); if (!this.unlocked || this.tries > 5 || n < this.next) return; this.tries++; this.next = n + 500 * 2 ** this.tries; const p = a.play(); if (p && p.then) p.then(() => { this.tries = 0; this.next = 0; }, () => {}); },
  loud(a, v) { v = Math.round(clamp(v, 0, 1) * 100) / 100; if (v !== this.set) { this.set = v; a.volume = v; } },
  update(k) {   // k: how many pictures' worth of time went by (the simple menu calls less often)
    k = k || 1; const target = G.settings && !G.settings.mute ? G.settings.music * G.settings.volume : 0, A = window.__A && window.__A.music; if (this.ios()) { this.data(k, target, A); return; }
    if (this.cur !== this.want) {
      this.vol = Math.max(0, this.vol - 0.02 * k);
      if (this.cur && this.el[this.cur]) this.loud(this.el[this.cur], this.vol * target);
      if (this.vol <= 0) {
        if (this.cur && this.el[this.cur]) this.el[this.cur].pause();
        this.cur = this.want; this.tries = 0; this.next = 0; this.set = -1;
        if (this.cur && A && A[this.cur]) {
          if (!this.el[this.cur]) { const a = new Audio(A[this.cur]); a.loop = true; this.el[this.cur] = a; }
          const a = this.el[this.cur]; a.currentTime = 0; this.loud(a, 0); this.ask(a);
        }
      }
    } else if (this.cur && this.el[this.cur]) {
      const a = this.el[this.cur];
      if (a.paused) this.ask(a);
      this.vol = Math.min(1, this.vol + 0.01 * k); this.loud(a, this.vol * target);
    }
  },
  // the same with sound data. Only the track that plays is kept: unpacked, one of them is as big as all other sounds together
  data(k, target, A) {
    const c = SFX.ctx; if (!c || !A) return; if (this.cur !== this.want) { this.vol = Math.max(0, this.vol - 0.02 * k); if (this.vol <= 0 || !this.src) { this.end(); this.cur = this.want; this.vol = 0; this.fail = false; } }
    else if (this.cur) {
      if (!this.src && !this.load && !this.fail && A[this.cur] && this.unlocked && target > 0) {
        const name = this.cur, job = this.load = {}; fetch(A[name]).then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => { const p = c.decodeAudioData(b, ok, no); if (p && p.then) p.then(ok, no); })).then(b => { if (this.load !== job) return; this.load = null; if (this.cur !== name) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(c.destination); s.start(); this.src = s; this.g = g; this.set = -1; }, () => { if (this.load === job) { this.load = null; this.fail = true; } });
      }
      if (this.src) this.vol = Math.min(1, this.vol + 0.01 * k);
    }
    if (this.src) { const v = Math.round(clamp(this.vol * target, 0, 1) * 100) / 100; if (v !== this.set) { this.set = v; this.g.gain.setTargetAtTime(v, c.currentTime, .05); } }
  },
  end() { this.load = null; if (this.src) { try { this.src.stop(); this.src.disconnect(); this.g.disconnect(); } catch (e) { /* already over */ } } this.src = this.g = null; },
};

// ===== SKIN SPRITES =====
// Built at load from each player's real 64x64 skin: a front view with the second layer (hat, jacket, sleeves, trousers)
// slightly inflated like in game, slim (3 px) or classic (4 px) arms, and optional armour from the equipment textures.
const SPR = { S: 4, W: 18, H: 34 };
function opaqueBase(img) {
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  try {
    const d = g.getImageData(0, 0, c.width, c.height), px = d.data, tall = c.height === 64;
    let any = false; for (let i = 3; i < px.length; i += 4) if (px[i]) { any = true; break; } if (!any) return img;   // an empty skin: nobody in the armor
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
      const base = (y < 16 && x < 32) || (y >= 16 && y < 32 && x < 56) || (tall && y >= 48 && x >= 16 && x < 48);
      if (!base) continue;
      const i = (y * c.width + x) * 4, a = px[i + 3] / 255;
      if (a < 1) { px[i] = px[i] * a; px[i + 1] = px[i + 1] * a; px[i + 2] = px[i + 2] * a; px[i + 3] = 255; }
    }
    g.putImageData(d, 0, 0);
  } catch (e) { return img; }
  return c;
}
// a mob drawn from a front-view sprite in the atlas, standing on the same baseline as players
function mobSprite(key, hpx) {
  const S = SPR.S, m = R.map[key], mk = () => { const c = document.createElement('canvas'); c.width = SPR.W * S; c.height = SPR.H * S; return c; };
  const c = mk(), g = c.getContext('2d'); g.imageSmoothingEnabled = false; const w = m[2] * hpx / m[3] * 1.15, h = hpx * 1.15;
  g.drawImage(R.atlas, m[0], m[1], m[2], m[3], (SPR.W - w) / 2 * S, (SPR.H - 1 - h) * S, w * S, h * S);
  const u = mk(), ug = u.getContext('2d'); ug.drawImage(c, 0, 0); ug.globalCompositeOperation = 'source-atop'; ug.fillStyle = 'rgba(255,40,40,.5)'; ug.fillRect(0, 0, u.width, u.height);
  return { img: c, hurt: u, face: c, w: SPR.W, h: SPR.H, cx: SPR.W / 2 };
}
function buildSprite(img, slim, armor) {
  const src = [img, slim, armor];
  if (!(armor && armor.empty)) img = opaqueBase(img);
  const S = SPR.S, c = document.createElement('canvas'); c.width = SPR.W * S; c.height = SPR.H * S;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const legacy = img.height === 32;
  const P = (src, sx, sy, sw, sh, dx, dy, dw, dh, flip) => {
    if (!src) return;
    if (flip) { g.save(); g.translate((dx + dw) * S, dy * S); g.scale(-1, 1); g.drawImage(src, sx, sy, sw, sh, 0, 0, dw * S, dh * S); g.restore(); }
    else g.drawImage(src, sx, sy, sw, sh, dx * S, dy * S, dw * S, dh * S);
  };
  const aw = slim ? 3 : 4, ax0 = 5 - aw, ax1 = 13;
  // base layer: head, body, right arm (viewer's left), left arm, right leg, left leg
  P(img, 8, 8, 8, 8, 5, 1, 8, 8);
  P(img, 20, 20, 8, 12, 5, 9, 8, 12);
  P(img, 44, 20, aw, 12, ax0, 9, aw, 12);
  if (legacy) P(img, 44, 20, aw, 12, ax1, 9, aw, 12, true); else P(img, 36, 52, aw, 12, ax1, 9, aw, 12);
  P(img, 4, 20, 4, 12, 5, 21, 4, 12);
  if (legacy) P(img, 4, 20, 4, 12, 9, 21, 4, 12, true); else P(img, 20, 52, 4, 12, 9, 21, 4, 12);
  // second layer
  if (!legacy) {
    P(img, 20, 36, 8, 12, 4.75, 8.75, 8.5, 12.5);
    P(img, 44, 36, aw, 12, ax0 - 0.25, 8.75, aw + 0.5, 12.5);
    P(img, 52, 52, aw, 12, ax1 - 0.25, 8.75, aw + 0.5, 12.5);
    P(img, 4, 36, 4, 12, 4.75, 20.75, 4.5, 12.5);
    P(img, 4, 52, 4, 12, 8.75, 20.75, 4.5, 12.5);
  }
  P(img, 40, 8, 8, 8, 4.5, 0.5, 9, 9);
  if (armor) {
    const A = armor.tex, L = armor.legs;
    if (armor.legsOn && L) { P(L, 20, 20, 8, 12, 4.75, 8.75, 8.5, 12.5); P(L, 4, 20, 4, 12, 4.6, 20.6, 4.6, 12.6); P(L, 4, 20, 4, 12, 8.8, 20.6, 4.6, 12.6, true); }
    const B = armor.chestTex || A;
    if (armor.chest && B) { P(B, 20, 20, 8, 12, 4.5, 8.5, 9, 13); P(B, 44, 20, 4, 12, ax0 - 0.6, 8.5, aw + 1.1, 13); P(B, 44, 20, 4, 12, ax1 - 0.5, 8.5, aw + 1.1, 13, true); }
    if (armor.boots && A) { P(A, 4, 26, 4, 6, 4.4, 26.6, 4.8, 6.8); P(A, 4, 26, 4, 6, 8.8, 26.6, 4.8, 6.8, true); }
    if (armor.helmet && A) P(A, 8, 8, 8, 8, 4, 0, 10, 10);
  }
  // red hurt tint
  const h = document.createElement('canvas'); h.width = c.width; h.height = c.height;
  const hg = h.getContext('2d'); hg.drawImage(c, 0, 0); hg.globalCompositeOperation = 'source-atop'; hg.fillStyle = 'rgba(255,40,40,0.5)'; hg.fillRect(0, 0, h.width, h.height);
  // face for dialogue portraits: the head with its hat layer
  const f = document.createElement('canvas'); f.width = 72; f.height = 72; const fg = f.getContext('2d'); fg.imageSmoothingEnabled = false;
  fg.drawImage(img, 8, 8, 8, 8, 4, 4, 64, 64); fg.drawImage(img, 40, 8, 8, 8, 0, 0, 72, 72);
  if (armor && armor.empty) { fg.fillStyle = '#17131f'; fg.fillRect(0, 0, 72, 72); fg.drawImage(armor.tex, 8, 8, 8, 8, 12, 2, 48, 48); fg.drawImage(armor.chestTex, 20, 20, 8, 6, 8, 44, 56, 42); }
  return { img: c, hurt: h, face: f, w: SPR.W, h: SPR.H, cx: SPR.W / 2, src };
}

// ===== RENDER =====
// What the camera, the clock and the bar at the bottom edge cover on a phone without buttons, in page pixels. The world is painted everywhere, hearts, names and touch buttons keep out of it
const EDGE9 = { t: 0, r: 0, b: 0, l: 0 };
function safeRead() {
  let e = document.getElementById('safeP'); if (!e) { e = document.createElement('div'); e.id = 'safeP'; e.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.appendChild(e); }
  const c = getComputedStyle(e), k = EDGE9.t + ',' + EDGE9.r + ',' + EDGE9.b + ',' + EDGE9.l; EDGE9.t = parseFloat(c.paddingTop) || 0; EDGE9.r = parseFloat(c.paddingRight) || 0; EDGE9.b = parseFloat(c.paddingBottom) || 0; EDGE9.l = parseFloat(c.paddingLeft) || 0; return k !== EDGE9.t + ',' + EDGE9.r + ',' + EDGE9.b + ',' + EDGE9.l;
}
// draws what lies over the picture into the free part: R.W and R.H are that part while f runs. ox, oy keep SX and SY right; hl, ht, hr: how far it is to the real edges
function hudSafe(f) {
  if (!EDGE9.t && !EDGE9.r && !EDGE9.b && !EDGE9.l) { f(); return; } const g = R.g, d = R.dpr, W0 = R.W, H0 = R.H, l = EDGE9.l * d, t = EDGE9.t * d, r = EDGE9.r * d, b = EDGE9.b * d;
  g.save(); g.translate(l, t); Object.assign(R, { W: W0 - l - r, H: H0 - t - b, ox: (r - l) / 2, oy: (b - t) / 2, hl: l, ht: t, hr: r, hb: b }); try { f(); } finally { Object.assign(R, { W: W0, H: H0, ox: 0, oy: 0, hl: 0, ht: 0, hr: 0, hb: 0 }); g.restore(); }
}
const hudWide = (y, h) => R.g.fillRect(-R.hl, y, R.W + R.hl + R.hr, h);   // a band from edge to edge
const R = { cv: null, g: null, dpr: 1, W: 0, H: 0, ox: 0, oy: 0, hl: 0, ht: 0, hr: 0, hb: 0, s: 1, hs: 1, atlas: null, map: {}, skins: {}, clouds: null, endsky: null, equip: {} };
function resize() {
  const cv = R.cv; R.dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = window.innerWidth, h = window.innerHeight;
  cv.width = Math.round(w * R.dpr); cv.height = Math.round(h * R.dpr);
  R.W = cv.width; R.H = cv.height;
  R.hs = Math.min(R.W / 480, R.H / 330);
  R.g.imageSmoothingEnabled = false;
  safeRead(); layoutTouch(); clearTimeout(resize.t); resize.t = setTimeout(() => { if (safeRead()) layoutTouch(); }, 350);   // after turning the phone the new edges come a moment later
}
function baseScale() { return R.dpr * clamp(Math.min((R.vw || window.innerWidth) / 1050, window.innerHeight / 640), 0.5, 1.35); }
function updateCamera(snap) {
  const C = G.cam; if (C.x === C.px && C.y === C.py) { C.x = C.ux; C.y = C.uy; }   // go on from where it really is, not from the whole pixel
  if ((!G.players.length && !C.focus) || !R.W) return;
  let tx, ty;
  const f = C.focus, dc = !f && G.lastKind === 'duel' && G.match ? duelCamera() : null;
  if (f) { tx = f.x; ty = f.y; }
  else if (dc) { tx = dc.x; ty = dc.y; }
  else { const h = G.hero || G.players[0]; tx = smAt(h, 'x') + facingS(h) * 60; ty = smAt(h, 'y') + 40; }
  let ts = baseScale() * (C.zoom || 1);
  const th = G.mode === 'menu' && titleHero(ts / (C.zoom || 1)); if (th) { ts = th.s; tx = th.x; ty = th.y; }
  else if (G.mode === 'menu' && R.W > R.H * 1.15) tx -= R.W * 0.17 / ts;                    // the menu covers the left: keep the scene to the right of it
  if (dc) ts = dc.s || Math.max((G.match.total > 1 ? 0.55 : 0.4) * R.dpr, Math.min(ts, R.W / dc.w, R.H / dc.h));
  const k = snap || !C.init ? 1 : smEase(f ? 0.06 : 0.15);
  C.s += (ts - C.s) * (snap || !C.init ? 1 : smEase(0.05)); if (Math.abs(ts - C.s) < 0.0004) C.s = ts; C.init = true;
  R.s = C.s;
  C.x += (tx - C.x) * k; C.y += (ty - C.y) * k;
  const hw = R.W / 2 / C.s, hh = R.H / 2 / C.s;
  C.x = clamp(C.x, X0 + hw, -X0 - hw);
  C.y = clamp(C.y, Y0 - (dc && dc.s ? 4000 : W.voidBelow ? 420 : R.H > R.W ? 0 : 60) + hh, TOP + 300 - hh);   // dc.s: a page covers what lies below
  // shown on whole pixels: the blocks were rounded to them anyway
  C.ux = C.x; C.uy = C.y; C.x = C.px = X0 + (R.W / 2 - Math.round(R.W / 2 + (X0 - C.x) * C.s)) / C.s; C.y = C.py = Y0 - (R.H / 2 - Math.round(R.H / 2 - (Y0 - C.y) * C.s)) / C.s;
}
const SX = x => R.W / 2 + R.ox + (x - G.cam.x) * R.s;
const SY = y => R.H / 2 + R.oy - (y - G.cam.y) * R.s;
// The mirror. In a duel with a friend each of the two sees himself on the left and the other one on the right. Whoever joined looks at the field from behind, so to speak:
// the whole world is painted the other way round, and his keys, his stick and his mouse are turned back before anything is worked out with them.
// Places, directions and everything on the line stay the real ones. That is why both games, and what they check about each other, never need to know about it.
const mirSet = () => { G.mir = !!(G.match && G.match.mir && G.mode !== 'menu' && G.lastKind === 'duel'); return G.mir; };
const mirX = x => G.mir ? R.W - x : x;                                             // from a place in the world's picture to one on the glass, and back
const upright = (x, f) => { if (!G.mir) return f(); const g = R.g; g.save(); g.translate(2 * x, 0); g.scale(-1, 1); try { return f(); } finally { g.restore(); } };   // writing stays readable
function spr(key, x, y, w, h, o) {
  let m = R.map[key]; if (!m || !R.atlas) return;
  const g = R.g;
  // an animated block: which frame of its strip (one Minecraft tick = three of ours)
  if (m.length > 4) { const f = Math.floor(G.tick / 3 / m[5]); m = [m[0], m[1] + (m[6] ? m[6][f % m[6].length] : f % m[4]) * m[3], m[2], m[3]]; }
  if (o && (o.rot || o.flip)) {
    g.save(); g.translate(x + w / 2, y + h / 2); if (o.rot) g.rotate(o.rot); if (o.flip) g.scale(-1, 1);
    g.drawImage(R.atlas, m[0], m[1], m[2], m[3], -w / 2, -h / 2, w, h); g.restore();
  } else g.drawImage(R.atlas, m[0], m[1], m[2], m[3], x, y, w, h);
}
function cellRect(c, r) { const x = cellX(c), y = cellYb(r + 1); return [x, y, cellX(c + 1) - x, cellYb(r) - y]; }
const SKIES = {
  day: ['#6fb2ff', '#bfe6ff'],  nether: ['#4a1210', '#1c0505'], overcast: ['#6d7f96', '#aab4bf'], dusk: ['#3c3a6e', '#e08a5a'], night: ['#060a1c', '#1d2650'], gold: ['#3a2a64', '#f2c46a'],
  under: ['#1f4a4a', '#4f8f86'],
  end: ['#0b0712', '#1d1330'], storm: ['#1a1424', '#3d3150'], farlands: ['#5a7fc0', '#f0b07a'],
};
function drawSky(g) {
  const sk = SKIES[W.sky] || SKIES.day;
  const gr = g.createLinearGradient(0, 0, 0, R.H); gr.addColorStop(0, sk[0]); gr.addColorStop(1, sk[1]);
  g.fillStyle = gr; g.fillRect(0, 0, R.W, R.H);
  if (W.sky === 'end' && R.endsky) {
    // the End sky texture, tiled and darkened like in game
    const ts = 128 * 2 * R.hs; g.globalAlpha = 0.55;
    const ox = -((G.cam.x * 0.1 * R.s) % ts) - ts, oy = -((-G.cam.y * 0.1 * R.s) % ts) - ts;
    for (let x = ox; x < R.W + ts; x += ts) for (let y = oy; y < R.H + ts; y += ts) g.drawImage(R.endsky, Math.floor(x), Math.floor(y), Math.ceil(ts), Math.ceil(ts));
    g.globalAlpha = 1; g.fillStyle = 'rgba(8,4,18,0.55)'; g.fillRect(0, 0, R.W, R.H);
  }
  if (W.sky === 'night' || W.sky === 'storm' || W.sky === 'end' || W.sky === 'gold' || W.sky === 'dusk') {
    if (!R.stars) { let s = 77; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; R.stars = Array.from({ length: 120 }, () => [r(), r() * 0.75, 0.5 + r() * 1.5, r() * 6]); }
    const tw = Date.now() / 900, sz = Math.max(1, Math.round(R.H / 500)), a0 = W.sky === 'dusk' || W.sky === 'gold' ? 0.35 : 0.9;
    for (const [x, y, b, ph] of R.stars) { g.globalAlpha = a0 * (0.55 + 0.45 * Math.sin(tw + ph)) * Math.min(1, b); g.fillStyle = '#fff'; g.fillRect(Math.round(x * R.W), Math.round(y * R.H), sz * (b > 1.4 ? 2 : 1), sz * (b > 1.4 ? 2 : 1)); }
    g.globalAlpha = 1;
  }
  if (!W.noSun && (W.sky === 'day' || W.sky === 'farlands')) skyBody(g, 'x:sun', R.W * 0.84 - G.cam.x * 0.012 * R.s, R.H * 0.17, 150 * R.hs);
  else if (W.sky === 'dusk' || W.sky === 'gold') skyBody(g, 'x:sun', R.W * 0.74 - G.cam.x * 0.012 * R.s, R.H * 0.44, 170 * R.hs);
  else if (W.sky === 'night' && !W.carved) skyBody(g, 'x:moon', R.W * 0.8 - G.cam.x * 0.012 * R.s, R.H * 0.2, 110 * R.hs);
  if (W.sky === 'gold' && R.clouds) { cloudBank(g, R.H * 0.1, 5 * R.hs, 0.5, 0.05, 40, 14); cloudBank(g, R.H * 0.24, 3.4 * R.hs, 0.3, 0.03, 90, 12); }
  if (W.sky === 'aurora') { // not in use any more
    const t = Date.now() / 2000;
    for (let i = 0; i < 3; i++) { g.globalAlpha = 0.18; g.fillStyle = i % 2 ? '#7dffb0' : '#b77dff'; g.beginPath(); g.moveTo(0, R.H * (0.12 + i * 0.07)); for (let x = 0; x <= R.W; x += R.W / 16) g.lineTo(x, R.H * (0.12 + i * 0.07) + Math.sin(x / R.W * 7 + t + i) * R.H * 0.04); g.lineTo(R.W, 0); g.lineTo(0, 0); g.fill(); }
    g.globalAlpha = 1;
  }
  if (R.clouds && (W.sky === 'day' || W.sky === 'overcast' || W.sky === 'farlands' || W.sky === 'dusk')) {
    const dk = W.sky === 'dusk', yy = clamp((G.cam.y - rowY(34)) * -0.05 * R.s, -R.H * 0.1, R.H * 0.1); cloudBank(g, R.H * 0.05 + yy, 5.2 * R.hs, dk ? 0.3 : 0.8, 0.07, 40, 9, 0.02); cloudBank(g, R.H * 0.24 + yy, 3.2 * R.hs, dk ? 0.2 : 0.5, 0.04, 150, 8, 0.012);
    const s = R.s, cs = 3 * s, cw = 256 * cs, off = (((SM.ft * 0.03 + G.cam.x / 9) % 256) + 256) % 256;
    g.globalAlpha = W.sky === 'overcast' ? 0.6 : 0.7;
    const cy = SY(TOP - 2 * T32);
    for (let x = -off * cs; x < R.W; x += cw) g.drawImage(R.clouds, 0, 120, 256, 10, Math.floor(x), Math.floor(cy), Math.ceil(cw), Math.ceil(10 * cs));
    g.globalAlpha = 1;
  }
}
function drawWorld(alpha) {
  const g = R.g; smSet(alpha);
  updateCamera(false);
  const s = R.s;
  const c0 = Math.max(0, cellC(G.cam.x - R.W / 2 / s) - 1), c1 = Math.min(CFG.COLS - 1, cellC(G.cam.x + R.W / 2 / s) + 1);
  const r0 = Math.max(0, cellR(G.cam.y - R.H / 2 / s) - 1), r1 = Math.min(CFG.ROWS - 1, cellR(G.cam.y + R.H / 2 / s) + 1);
  if (mirSet()) g.setTransform(-1, 0, 0, 1, R.W, 0); else g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  const shk = G.shake > 0 && G.settings.shake !== 'off', cut = shk ? R.H : groundCut(c0, c1, r0, r1); if (cut < R.H) { g.save(); g.beginPath(); g.rect(0, 0, R.W, cut); g.clip(); }
  drawSky(g);
  markDone = false;
  if (W.far3) W.far3();
  if (W.backdrop) W.backdrop(g); else if (!W.far3) openSky(g);
  drawMark(g); if (cut < R.H) g.restore();
  if (shk) { const [shx, shy] = smShake(G.shake * 1.3 * s * (G.settings.shake === 'low' ? 0.35 : 1)); g.translate(Math.round(shx), Math.round(shy)); }
  drawBlocks(g, c0, c1, r0, r1);
  // flying machines (Spoke's End ship, Theseus's Cranium): block structures that move, drawn like the world
  for (const sh of G.ships || []) for (const [dc, dr, tex] of sh.cells) {
    const x0 = Math.round(SX(sh.x + dc * T32)), x1 = Math.round(SX(sh.x + (dc + 1) * T32)), y0 = Math.round(SY(sh.y + (dr + 1) * T32)), y1 = Math.round(SY(sh.y + dr * T32));
    if (x1 < 0 || x0 > R.W || y1 < 0 || y0 > R.H) continue;
    spr('b:' + tex, x0, y0, x1 - x0, y1 - y0);
  }
  for (const sh of G.ships || []) if (sh.wither) {
    // the chamber glows; it flares red when it fires
    const gx = SX(sh.x), gy = SY(sh.y + 2 * T32), w = 5 * T32 * R.s;
    if (!(sh.glow > 0)) continue;
    const a = sh.glow / 28;
    const gr = g.createRadialGradient(gx, gy, 0, gx, gy, w);
    gr.addColorStop(0, `rgba(255,40,30,${a})`); gr.addColorStop(1, 'rgba(255,40,30,0)');
    g.fillStyle = gr; g.fillRect(gx - w, gy - w, w * 2, w * 2);
  }
  drawMarkers(); if (G.match && G.match.pr && G.mode === 'duel') prDraw();
  drawProps();
  if (G.loot.length) drawLoot(); if (G.mode === 'play' && !G.hideHud) drawFun();
  if (G.withers.length) drawWithers();
  draw3Back();
  for (const p of G.players) if (!p.front) drawPlayer(p, alpha);
  for (const p of G.players) if (p.front) drawPlayer(p, alpha);
  drawWebs(); if (G.match && G.match.br && G.mode === 'duel') brBorder();
  drawItems(alpha);
  drawProj(alpha);
  draw3Front();
  drawParts(alpha);
  for (const p of G.players) drawTag(p, alpha);
  if (G.loot.length) drawLootMarks(); drawICarts(); drawEdge();
  drawBubbles(alpha);
  if (W.weather === 'rain') drawRain(g);
  if (W.weather === 'snow') drawSnow(g);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (W.dark) drawDark(g);
  if (W.tint) { g.fillStyle = W.tint; g.fillRect(0, 0, R.W, R.H); }
  if (G.flash > 0) { g.fillStyle = `rgba(235,230,255,${Math.min(0.85, G.flash / 10)})`; g.fillRect(0, 0, R.W, R.H); }
  const me = G.hero;
  if (me && me.hitFlash > 0 && G.mode === 'play') { g.fillStyle = `rgba(200,0,0,${(me.hitFlash / 12) * 0.35})`; g.fillRect(0, 0, R.W, R.H); }
  if (me && G.mode === 'play' && me.alive && me.health <= 3) { const v = g.createRadialGradient(R.W / 2, R.H / 2, R.H * 0.3, R.W / 2, R.H / 2, R.H * 0.8); v.addColorStop(0, 'rgba(120,0,0,0)'); v.addColorStop(1, `rgba(120,0,0,${0.35 + 0.1 * Math.sin(G.tick / 8)})`); g.fillStyle = v; g.fillRect(0, 0, R.W, R.H); }
  if (LPX.part) { /* two on one PC, one camera: what stands around the picture is drawn for each of them */ } else hudSafe(G.lastKind === 'duel' && G.match && G.mode !== 'menu' ? drawDuelHUD : drawHUD);
  if (G.fade > 0) { g.fillStyle = `rgba(0,0,0,${clamp(G.fade, 0, 1)})`; g.fillRect(0, 0, R.W, R.H); }
  drawCard();
}
function lerpPos(p, alpha) { return [p.px + (p.x - p.px) * alpha, p.py + (p.y - p.py) * alpha]; }
function drawApple(p, x, y, u, fs, sy) {
    const g = R.g, s = R.s;
    const w = 10 * u, bite = Math.min(2, Math.floor(p.eat / (CFG.apple.eat / 3))), frac = 1 - bite / 3;
    const m = R.map[p.foodTex || 'i:golden_apple'];
    if (m) {
      const yy = SY(y) - 15 * u + 2 * u * Math.sin(G.tick * 0.4);
      const sx0 = fs > 0 ? m[0] : m[0] + m[2] * (1 - frac), dx0 = fs > 0 ? SX(x) - w / 2 : SX(x) - w / 2 + w * (1 - frac);
      g.drawImage(R.atlas, sx0, m[1], m[2] * frac, m[3], dx0, yy, w * frac, w);
    }
    const pr = p.eat / CFG.apple.eat, rx = SX(x), ry = sy - 12 * s;
    g.lineWidth = 4 * s; g.strokeStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(rx, ry, 8 * s, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#ffd75e'; g.beginPath(); g.arc(rx, ry, 8 * s, -Math.PI / 2, -Math.PI / 2 + pr * Math.PI * 2); g.stroke();
}
function drawItemAt(key, hx, hy, len, ang, fs, sw) {
  const g = R.g, m = R.map[key]; if (!m) return; SM.it = [m, hx, hy, len, ang, fs];
  g.save(); g.translate(hx, hy); if (fs < 0) g.scale(-1, 1); if (sw && hiGfx()) smSwing(m, len, ang, sw);
  g.rotate((-ang + 45) * D2R);
  g.drawImage(R.atlas, m[0], m[1], m[2], m[3], -len * 0.18, -len * 0.82, len, len);
  g.restore();
}
// Sword Duels' swing: a 120 degree turn over 8 frames, with a faint white arc; a sweep shows the sweep particle
function drawSwordAt(p, hx, hy, u, fs, len) {
  const g = R.g, el = 18 - Math.min(18, p.swing + 1 - SM.al);
  let ang = 60, sw = 0;
  if (p.swing > 0) {
    const fr = Math.min(8, el);
    ang = fr < 8 ? 135 - fr * 15 : 15 + Math.min(1, (el - 8) / 10) * 45; sw = fr < 8 ? Math.min(82, fr * 15) : Math.max(0, 82 * (1 - (el - 8) / 3));
    if (fr < 8 && level('pHit') !== 'off') {
      const r = len * 1.25, a0 = -(135) * D2R, a1 = -(135 - Math.max(2, fr) * 15) * D2R;
      g.save(); g.translate(hx - fs * 4 * u, hy); if (fs < 0) g.scale(-1, 1);
      g.globalAlpha = 0.28; g.strokeStyle = '#fff'; g.lineWidth = 2.5 * u; g.beginPath(); g.arc(0, 0, r, a0, a1); g.stroke(); g.restore(); g.globalAlpha = 1;
    }
  }
  drawItemAt(p.hoe || 'i:' + (p.tool || 'netherite') + '_sword', hx, hy, len, ang, fs, sw);
  if (p.swingSweep > 0) {
    const f = clamp(Math.floor((16 - p.swingSweep) / 2), 0, 7);
    g.globalAlpha = 0.85; spr('p:sweep_' + f, hx + fs * 18 * u - 22 * u, hy - 10 * u, 44 * u, 22 * u, { flip: fs < 0 }); g.globalAlpha = 1;
  }
}
// the vanilla bitmap font: only whole multiples of its 8 px grid, so it stays sharp
function hudFont(px) { const k = Math.max(1, Math.round(px / 8 + 0.12)); R.fpx = k; return `${k * 8}px UPix,ui-monospace,Menlo,monospace`; }
const rot0 = (p, fs) => p.aimV && Math.hypot(p.vx, p.vy) > 1 ? Math.atan2(p.vx, p.vy) * 0.8 : fs * 72 * D2R;   // how far a glider leans
function skinOf(p) { const sk = R.skins[p.skin] || R.skins.default_steve, code = trimOf(p); return code ? trimmed(sk.src && !sk.src[2] && trShown(p) || sk, code) : sk; }
function drawPlayer(p, alpha) {
  const g = R.g, s = R.s;
  if (!p.alive || p.gone) return;
  const [x, y] = lerpPos(p, alpha);
  if (p.sprite) { drawMob(p, x, y); return; }
  const u = CFG.spriteH / SPR.H * s;
  const feet = y - CFG.halfH;
  const hurtNow = p.hurtT < 12;
  const sk = skinOf(p);
  const fs = facingS(p);
  const sw = SPR.W * u, sh = CFG.spriteH * s, sx = SX(x) - SPR.W / 2 * u, sy = SY(feet) - sh;
  const hidden = p.invis && !p.revealT;
  if (hidden && !(p.team === 0)) {
    // invisible: only a faint shimmer gives it away
    g.globalAlpha = 0.07 + 0.05 * Math.sin(G.tick / 5 + p.id); if (sk) g.drawImage(sk.img, Math.round(sx), Math.round(sy), Math.round(sw), Math.round(sh)); g.globalAlpha = 1;
    return;
  }
  if (p.regenN > 0) { g.globalAlpha = 0.2 + 0.12 * Math.sin(G.tick / 9); g.fillStyle = '#4dff7a'; g.fillRect(sx - 3 * s, sy - 3 * s, sw + 6 * s, sh + 6 * s); }
  if (p.lungeFx > 0) { g.globalAlpha = p.lungeFx / 20 * 0.4; g.fillStyle = '#cfe8ff'; g.fillRect(sx - 6 * fs * s, sy, sw, sh); }
  if (p.swapGlow > 0) { g.globalAlpha = 0.5 * p.swapGlow / 22; g.strokeStyle = '#ffd75e'; g.lineWidth = 3 * s; g.strokeRect(sx - 4 * s, sy - 4 * s, sw + 8 * s, sh + 8 * s); }
  if (p.witherT > 0) { g.globalAlpha = 0.25; g.fillStyle = '#111'; g.fillRect(sx - 2 * s, sy - 2 * s, sw + 4 * s, sh + 4 * s); }
  g.globalAlpha = (p.invuln > 0 && p.hurtT > 16 && (G.tick >> 2) % 2) ? 0.55 : p.invis ? 0.4 : (p.alpha != null ? p.alpha : 1);
  if (p.glide) {
    // elytra flight: the body tips forward, wings spread behind
    g.save(); g.translate(SX(x), SY(y)); g.rotate(rot0(p, fs));
    const wing = R.equip.elytra, rot = rot0(p, fs), body = () => { if (wing) { g.drawImage(wing, 24, 2, 10, 20, -sw * 0.95, -sh * 0.45, sw * 0.9, sh * 0.62); g.save(); g.scale(-1, 1); g.drawImage(wing, 24, 2, 10, 20, -sw * 0.95, -sh * 0.45, sw * 0.9, sh * 0.62); g.restore(); } g.drawImage(hurtNow ? sk.hurt : sk.img, -sw / 2, -sh / 2, sw, sh); };
    if (hiGfx() && !p.invis) { const t = smTrail(p, 6, 13, 3.4); if (t) { g.rotate(-rot); smBlur(t, .58, 2.8, () => { g.rotate(rot); body(); }); g.rotate(rot); } }
    body();
    g.restore(); g.globalAlpha = 1;
    if (p.aimV && !G.cine) { const [ax, ay] = p.aimV; g.save(); g.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { g.globalAlpha = 0.55 - i * 0.11; const d = (62 + i * 17) * s, z = (4.6 - i * 0.7) * s; g.fillRect(SX(x) + ax * d - z / 2, SY(y) - ay * d - z / 2, z, z); } g.restore(); }
    if (p.eat >= 0) drawApple(p, x, y, u, fs, SY(y) - 34 * s);
    const spk = p.rocketT > 0 && G.tick % 2 === 0 && p.spk9 !== G.tick; if (spk) p.spk9 = G.tick; if (spk && p.aimV) addPart({ x: x - p.vx * 2, y: y - p.vy * 2, vx: -p.vx * 0.2, vy: -p.vy * 0.2 + (rnd() - 0.5), tex: 'p:spark_' + randInt(0, 7), size: 3, life: 14, drag: 0.9 });
    else if (spk) addPart({ x: x - fs * 20, y: y - 6, vx: -fs * 2, vy: (rnd() - 0.5), tex: 'p:spark_' + randInt(0, 7), size: 3, life: 14, drag: 0.9 });
    return;
  }
  if (p.ghost && sk.glow) { const o = Math.max(1, 1.4 * s); g.globalAlpha *= 0.75; for (const [ox, oy] of [[-o, 0], [o, 0], [0, -o], [0, o]]) g.drawImage(sk.glow, Math.round(sx + ox), Math.round(sy + oy), Math.round(sw), Math.round(sh)); g.globalAlpha = p.alpha != null ? p.alpha : 1; }
  if (p.rim && sk.img) {   // a thin light outline for players in black in front of a black sky
    if (!sk.rimC) { const c = document.createElement('canvas'); c.width = sk.img.width; c.height = sk.img.height; const x2 = c.getContext('2d'); x2.drawImage(sk.img, 0, 0); x2.globalCompositeOperation = 'source-in'; x2.fillStyle = p.rim; x2.fillRect(0, 0, c.width, c.height); sk.rimC = c; }
    const o = Math.max(1, 1.3 * s), a0 = g.globalAlpha, ky = p.kneel ? sh * 0.22 : 0; g.globalAlpha = a0 * 0.7; for (const [ox, oy] of [[-o, 0], [o, 0], [0, -o], [0, o]]) g.drawImage(sk.rimC, Math.round(sx + ox), Math.round(sy + oy + ky), Math.round(sw), Math.round(sh - ky)); g.globalAlpha = a0;
  }
  if (hiGfx() && !p.invis && !p.kneel) { const t = smTrail(p, 7, 14, 3.3), I = p.it9; if (t) smBlur(t, .6, 3, () => { g.drawImage(sk.img, Math.round(sx), Math.round(sy), Math.round(sw), Math.round(sh)); if (I) { g.translate(SX(x) + I[1], SY(y) + I[2]); if (I[5] < 0) g.scale(-1, 1); g.rotate((-I[4] + 45) * D2R); g.drawImage(R.atlas, I[0][0], I[0][1], I[0][2], I[0][3], -I[3] * .18, -I[3] * .82, I[3], I[3]); } }); }
  if (p.kneel) { g.drawImage(hurtNow ? sk.hurt : sk.img, Math.round(sx), Math.round(sy + sh * 0.22), Math.round(sw), Math.round(sh * 0.78)); g.globalAlpha = 1; return; }
  g.drawImage(hurtNow ? sk.hurt : sk.img, Math.round(sx), Math.round(sy), Math.round(sw), Math.round(sh));
  g.globalAlpha = 1;
  const hx = SX(x) + fs * 6 * u, hy = SY(y) - 2 * u; SM.it = null;
  if (p.eat >= 0) {
    drawApple(p, x, y, u, fs, sy);
  } else if (p.restock) {
    drawRestock(p, x);
  } else if (p.hold) {
    drawItemAt(p.hold, hx, hy, 14 * u, p.holdAng || 60, fs);
  } else if (p.noItem || p.disarm17) { /* bare hands */ } else if (p.kit === 'sword') {
    drawSwordAt(p, hx, hy, u, fs, 15 * u);
  } else if (p.kit === 'cart' && p.ct && (p.ct.n > 0 || p.ct.own)) {
    drawCartHand(p, hx, hy, u, fs);
  } else if (p.kit === 'cart') {
    drawSwordAt(p, hx, hy, u, fs, 15 * u);
  } else if (p.kit === 'archer') {
    if (p.bowDraw > 0) { const f = p.bowDraw < 10 ? 0 : p.bowDraw < 18 ? 1 : 2; drawItemAt('i:bow_pulling_' + f, hx, SY(y) - 4 * u, 16 * u, 45 + (p.bowAim || 0) / D2R, fs); }
    else drawSwordAt(p, hx, hy, u, fs, 15 * u);
  } else if (p.kit !== 'none') {
    const it = p.spearLunge > 0 || p.spearAnim > 0 || p.spearman ? 'spear' : SLOTS[p.slot];     // C pulls the spear out for the lunge
    if (it === 'sword') drawSwordAt(p, hx, hy, u, fs, 15 * u);
    else if (it === 'mace') {
      let ang = 70, sw = 0;
      if (p.swing > 0) { const t = 1 - Math.min(18, p.swing + 1 - SM.al) / 18; ang = 110 - t * 200; sw = Math.min(p.swingSmash ? 96 : 68, t * 200) * Math.min(1, p.swing / 4); }
      else if (!p.grounded && p.vy < 0) ang = 120 + Math.sin(G.tick * 0.3) * 8;
      drawItemAt(p.axe ? 'i:' + (p.tool || 'netherite') + '_axe' : 'i:mace', hx, hy, 16 * u, ang, fs, sw);
      if (p.swing > 8 && p.swingSmash) { g.globalAlpha = 0.5; spr('p:sweep_' + clamp(Math.floor((18 - p.swing) / 1.3), 0, 7), SX(x) + fs * 14 * u - 14 * u, SY(y) + 6 * u - 7 * u, 28 * u, 14 * u, { flip: fs < 0 }); g.globalAlpha = 1; }
    } else if (it === 'spear') {
      const thrust = p.spearLunge > 0, sa = p.spearAnim > 0 ? Math.min(16, p.spearAnim + 1 - SM.al) : 0, push = sa ? 14 * sa / 16 : thrust ? 8 : 0;
      if (sa > 10 && hiGfx()) smBlur([-fs * 15 * u * (sa - 10) / 6, 0, 1], .55, 2.4, () => drawItemAt('i:netherite_spear', hx + fs * (push - 8) * u, SY(y) - 4 * u, 22 * u, thrust ? 0 : 25, fs));
      drawItemAt('i:netherite_spear', hx + fs * (push - 8) * u, SY(y) - 4 * u, 22 * u, thrust ? 0 : 25, fs);
    }
  }
  p.it9 = SM.it && [SM.it[0], SM.it[1] - SX(x), SM.it[2] - SY(y), SM.it[3], SM.it[4], SM.it[5]];   // what is in his hand, for the blur of the next picture
  if (p.shield) drawShield(p, x, y, u, fs);
  if (p.burnT > 0) drawBurn(p, x, y);
  if (p.aim) {
    const a = p.aim.a, vx = fs * Math.cos(a) * CFG.pearl.speed, vy = Math.sin(a) * CFG.pearl.speed;
    g.save(); g.translate(SX(x), SY(y + 14)); g.rotate(-Math.atan2(vy, vx));
    g.globalAlpha = 0.6; g.fillStyle = '#1f8f78'; g.fillRect(0, -2 * s, 30 * s, 4 * s);
    g.beginPath(); g.moveTo(42 * s, 0); g.lineTo(28 * s, -9 * s); g.lineTo(28 * s, 9 * s); g.closePath(); g.fill(); g.restore(); g.globalAlpha = 1;
    if (G.settings.aimPath && p.human && !p.remote) { g.fillStyle = 'rgba(40,220,180,.85)'; simPearl(p, vx, vy, 120).forEach((q, i) => { if (i % 3 === 0) g.fillRect(SX(q[0]) - 1.5 * s, SY(q[1]) - 1.5 * s, 3 * s, 3 * s); }); }
  }
  if (p.human) upright(SX(x), () => {
    const ch = maceCharge(p), it = SLOTS[p.slot];
    if (it === 'mace' && ch < 1) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(SX(x) - 14 * s, sy - 8 * s, 28 * s, 4 * s); g.fillStyle = ch >= CFG.mace.burstCharge ? '#ffe066' : ch >= CFG.mace.minCharge ? '#bbb' : '#e05a4a'; g.fillRect(SX(x) - 14 * s, sy - 8 * s, 28 * s * ch, 4 * s); }
    if (G.settings.smashPreview && it === 'mace' && !p.axe && !p.grounded && p.vy < 0 && !p.glide) {
      const md = maceDamage(p, ch, null), t = p.slowFall > 0 ? 'SLOW FALLING' : md.smash ? 'SMASH ' + md.hearts.toFixed(1) : '';
      if (t) { g.font = hudFont(12 * s); g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(t, SX(x) + s, sy - 14 * s + s); g.fillStyle = p.slowFall > 0 ? '#f3cfb9' : fmMace(p) >= CFG.fall.maceMax ? '#ff9a3c' : '#ffd23f'; g.fillText(t, SX(x), sy - 14 * s); }
    }
  });
}
// standing props (snow golems, signs with writing)
function drawProps() {
  const g = R.g, s = R.s;
  for (const q of G.props) { const w = q.w * T32 * s, h = q.h * T32 * s, x = SX(q.x) - w / 2, y = SY(q.y) - h; if (x > R.W || x + w < 0) continue; if (q.flip) { g.save(); g.translate(x + w, y); g.scale(-1, 1); spr(q.tex, 0, 0, w, h); g.restore(); } else spr(q.tex, x, y, w, h); }
  for (const q of G.signs) {
    const x = SX(q.x), y = SY(q.y), w = (q.w || 1.5) * T32 * s, h = 0.8 * T32 * s;
    spr('b:stripped_dark_oak_log', x - 2.5 * s, y - 1.1 * T32 * s, 5 * s, 1.1 * T32 * s);
    const n = Math.ceil(w / (T32 * s)); g.save(); g.beginPath(); g.rect(x - w / 2, y - 1.75 * T32 * s, w, h); g.clip();
    for (let i = 0; i <= n; i++) spr('b:oak_planks', x - w / 2 + i * T32 * s, y - 1.75 * T32 * s, T32 * s + 1, T32 * s); g.restore();
    g.strokeStyle = 'rgba(60,38,14,.9)'; g.lineWidth = Math.max(1, 1.5 * s); g.strokeRect(x - w / 2, y - 1.75 * T32 * s, w, h);
    const L = q.text.split('\n'), fz = Math.min(10 * s, w / (Math.max(...L.map(t => t.length)) * 0.66)); g.font = hudFont(fz); g.textAlign = 'center'; g.fillStyle = '#1a0f04';
    L.forEach((t, i) => g.fillText(t, x, y - 1.75 * T32 * s + h / 2 + fz * 0.35 + (i - (L.length - 1) / 2) * fz * 1.1));
  }
}
// Minecraft-style nametags (and a health bar for anyone hurt)
function drawTag(p, alpha) { if (G.mir) upright(SX(lerpPos(p, alpha)[0]), () => tagOf(p, alpha)); else tagOf(p, alpha); }
function tagOf(p, alpha) {
  if (!p.alive || p.gone || !p.tag || (p.invis && !p.revealT) || p.human && !p.remote && !(p.lp && (p !== G.hero || LPX.part)) || p.sprite) return;
  const g = R.g, s = R.s, [x, y] = lerpPos(p, alpha);
  const top = SY(y - CFG.halfH + CFG.spriteH + (p.glide ? -20 : 0)) - 6 * s;
  let label = p.ghost || p.noTag ? '' : p.label || p.name;                        // the mafia's invisible players show no name
  // in a crowd only the leaders and whoever is closest to you keep their name, or the tags become one smear
  if (label && p.team === 1 && !p.npc && !p.boss && !(G.boss && G.boss.p === p) && G.hero && (G.mode === 'play' || G.mode === 'duel')) { if (R.tagT !== G.tick) { R.tagT = G.tick; const F = G.players.filter(q => q.team === 1 && q.alive && !q.gone && !q.npc); R.tagNear = F.length > 3 ? F.sort((a, b) => Math.hypot(a.x - G.hero.x, a.y - G.hero.y) - Math.hypot(b.x - G.hero.x, b.y - G.hero.y))[0] : null; R.tagAll = F.length <= 3; } if (!R.tagAll && R.tagNear !== p) label = ''; }
  g.font = hudFont(10 * s); g.textAlign = 'center';
  const tw = g.measureText(label).width + 6 * s;
  if (label) { g.fillStyle = 'rgba(0,0,0,.32)'; g.fillRect(SX(x) - tw / 2, top - 11 * s, tw, 13 * s); }
  g.fillStyle = p.nameColor; g.fillText(label, SX(x), top - 1.5 * s);
  // how many totems are left: little icons over the bar, for everybody you can fight
  const foe = (p.lp ? p !== G.hero || !!LPX.part : p.team === 1) && !p.npc && !p.captured, tt = foe && p.totems > 0 ? p.totems : 0; if (tt && (label || p.health < p.maxH)) { const n = Math.min(tt, 5), z = 12 * s, yy = top - (label ? 25 : 12) * s, more = tt > 5; g.font = hudFont(8 * s); const l = more ? '+' + (tt - 5) : '', lw = more ? g.measureText(l).width + 2 * s : 0; let x0 = SX(x) - (n * z + lw) / 2; for (let i = 0; i < n; i++) spr('i:totem_of_undying', x0 + i * z, yy, z, z); if (more) { g.textAlign = 'left'; hudText(l, x0 + n * z + 2 * s, yy + 8 * s, '#ffe27a'); g.textAlign = 'center'; } }
  if (p.showHP || (!p.npc && !p.captured && (p.health < p.maxH || p.boss || tt))) {
    const bw = 30 * s, bx = SX(x) - bw / 2, by = top + 3 * s;
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(bx, by, bw, 4 * s);
    g.fillStyle = p.team === 0 && !(p.lp && !LPX.part) ? '#5aa9ff' : '#ff5f5f'; g.fillRect(bx, by, bw * Math.max(0, p.health / p.maxH), 4 * s);
    if (p.abs > 0) { g.fillStyle = '#ffd75e'; g.fillRect(bx, by - 2 * s, bw * Math.min(1, p.abs / CFG.totem.abs), 2 * s); }
  }
}
function bubble(p, text, life) { text = plainKeys(text); G.bubbles = G.bubbles.filter(b => b.p !== p); G.bubbles.push({ p, text, t: 0, life: life || 200 }); }
function drawBubbles(alpha) {
  const placed = [];
  const g = R.g, s = R.s;
  for (const b of G.bubbles) {
    const p = b.p; if (!p.alive || p.gone) continue;
    const [x, y] = lerpPos(p, alpha);
    g.font = `500 ${Math.round(12 * s)}px Rubik,system-ui,sans-serif`; g.textAlign = 'center';
    const words = b.text.split(' '), lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > 170 * s && line) { lines.push(line); line = w; } else line = t; }
    lines.push(line);
    const lh = 14 * s, bw = Math.max(...lines.map(l => g.measureText(l).width)) + 14 * s, bh = lines.length * lh + 8 * s;
    const bx = SX(x) - bw / 2; let by = SY(y - CFG.halfH + CFG.spriteH) - 30 * s - bh;
    for (const q of placed) if (bx < q[0] + q[2] && bx + bw > q[0] && by < q[1] + q[3] && by + bh > q[1]) by = q[1] - bh - 9 * s;
    placed.push([bx, by, bw, bh]);
    upright(SX(x), () => { g.globalAlpha = clamp((b.life - b.t) / 20, 0, 1) * clamp(b.t / 6, 0, 1);
    g.fillStyle = 'rgba(255,255,255,.94)'; g.fillRect(bx, by, bw, bh);
    g.beginPath(); g.moveTo(SX(x) - 5 * s, by + bh); g.lineTo(SX(x) + 5 * s, by + bh); g.lineTo(SX(x), by + bh + 7 * s); g.fill();
    g.fillStyle = '#16121d'; lines.forEach((l, i) => g.fillText(l, SX(x), by + 4 * s + lh * (i + 0.78))); });
    g.globalAlpha = 1;
  }
}
function drawItems(alpha) {
  const g = R.g, s = R.s;
  for (const it of G.items) {
    if (it.age > DROP.life - 120 && (it.age >> 3) % 2) continue;
    const x = SX(it.px + (it.x - it.px) * alpha), y = SY(it.py + (it.y - it.py) * alpha) - 4 * s * (1 + Math.sin((it.age - 1 + alpha) * 0.08)), w = 16 * s;
    spr(it.kind === 'totem' ? 'i:totem_of_undying' : it.kind === 'food' ? 'i:bread' : 'i:golden_apple', x - w / 2, y - w / 2, w, w);
    if (it.count > 1) upright(x, () => { g.font = hudFont(10 * s); g.textAlign = 'center'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText('x' + it.count, x + s, y - w / 2 - s); g.fillStyle = '#ffe680'; g.fillText('x' + it.count, x, y - w / 2 - 2 * s); });
  }
}
// warning markers: where orbital TNT and wither skulls will land
function drawMarkers() {
  const g = R.g, s = R.s;
  for (const st of G.strikes) {
    if (st.t > 120) continue;
    const x = SX(st.x), a = 0.35 + 0.25 * Math.sin(G.tick / 3);
    g.fillStyle = `rgba(255,60,40,${a * 0.5})`; g.fillRect(x - 3 * s, 0, 6 * s, R.H);
    g.fillStyle = `rgba(255,60,40,${a})`; g.fillRect(x - 8.5 * T32 * s, SY(surfaceY(st.x, roof9() || undefined)) - 3 * s, 17 * T32 * s, 3 * s);
  }
  for (const q of G.proj) if (q.k === 'skull') {
    const x = SX(q.tx), y = SY(q.ty) - 2 * s, k = Math.min(1, q.age / 30), r = (10 + 8 * (1 - k)) * s;
    g.strokeStyle = `rgba(255,70,70,${0.5 + 0.4 * Math.sin(G.tick / 2)})`; g.lineWidth = 3 * s;
    g.beginPath(); g.moveTo(x - r, y - r * 0.4); g.lineTo(x + r, y + r * 0.4); g.moveTo(x + r, y - r * 0.4); g.lineTo(x - r, y + r * 0.4); g.stroke();
  }
}
function drawProj(alpha) {
  const g = R.g, s = R.s;
  for (const q of G.proj) {
    const z = VS.live && vsPath(q); if (z === null) continue; const x = SX(z ? z[0] : q.px + (q.x - q.px) * alpha), y = SY(z ? z[1] : q.py + (q.y - q.py) * alpha);
    if (hiGfx()) smProj(q, x, y);
    if (q.k === 'wc') { const w = 18 * s; spr('i:wind_charge', x - w / 2, y - w / 2, w, w, { rot: SM.ft * 0.25 }); }
    else if (q.k === 'arrow') { const w = 18 * s; spr(q.slow ? 'i:slow_arrow' : 'i:arrow', x - w / 2, y - w / 2, w, w, { rot: -Math.atan2(q.vy, q.vx) + Math.PI / 4 }); }
    else if (q.k === 'tnt') { const w = T32 * s, flash = (q.age >> 3) % 2; spr('b:tnt_side', x - w / 2, y - w / 2, w, w); if (flash) { g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(x - w / 2, y - w / 2, w, w); } }
    else if (q.k === 'skull') { const w = 16 * s; spr(q.blue ? 'x:wither_skull_blue' : 'x:wither_skull', x - w / 2, y - w / 2, w, w, { rot: -Math.atan2(q.vy, q.vx) - Math.PI / 2 }); }
    else if (q.k === 'bullet') { const w = 9 * s; g.fillStyle = '#f2f0d8'; g.fillRect(x - w / 2, y - w / 2, w, w); g.fillStyle = '#c9a9e8'; g.fillRect(x - w / 4, y - w / 4, w / 2, w / 2); }
    else {
      g.globalAlpha = 0.35; g.fillStyle = '#1f8f78'; g.fillRect(SX(q.px) - 1.5 * s, SY(q.py) - 1.5 * s, 3 * s, 3 * s); g.globalAlpha = 1;
      const w = 16 * s; spr('i:ender_pearl', x - w / 2, y - w / 2, w, w);
    }
  }
}

// ===== FX / PARTICLES =====
function level(k) { return G.settings[k] || 'full'; }
function addPart(o) { if (G.parts.length < 1100) G.parts.push(Object.assign({ vx: 0, vy: 0, g: 0, drag: 1, life: 30, t: 0, size: 4 }, o)); }
function fxSparkle(x, y, col, n) {
  if (level('pHit') === 'off') return;
  for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, v = 0.6 + rnd() * 2; addPart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1, tex: 'p:glitter_' + randInt(0, 7), tint: col, size: 3.5, life: 18 + randInt(0, 10), drag: 0.92 }); }
}
function fxTotem(p) {
  const lv = level('pTotem'); if (lv === 'off') return;
  const n = lv === 'min' ? 14 : 70;
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, v = 2 + rnd() * (lv === 'min' ? 3 : 6);
    const col = rnd() < 0.5 ? [255, 230, 60] : rnd() < 0.5 ? [110, 230, 70] : [200, 255, 90];
    addPart({ x: p.x, y: p.y + 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 2, tex: 'p:glitter_' + randInt(0, 7), tint: col, size: 4 + rnd() * 3, life: 30 + randInt(0, 25), drag: 0.9, g: 0.12 });
  }
  if (p.human && !p.remote && lv === 'full') G.totemPop = { t: 0, id: p.id };
}
function fxHit(p, crit) {
  const lv = level('pHit'); if (lv === 'off') return;
  const n = crit ? (lv === 'min' ? 4 : 14) : (lv === 'min' ? 2 : 6);
  for (let i = 0; i < n; i++) {
    const a = rnd() * Math.PI * 2, v = 1 + rnd() * 3;
    addPart({ x: p.x, y: p.y + 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1, tex: crit ? 'p:critical_hit' : 'p:damage', tint: null, size: crit ? 5 : 3.5, life: 14 + randInt(0, 8), drag: 0.88, g: 0.1 });
  }
}
function fxSmash(v, blocks) {
  fxHit(v, true);
  const lv = level('pBreak'); if (lv === 'off') return;
  let tex = 'b:stone';
  const fr = footRow(v); for (let r = fr; r >= Math.max(0, fr - 8); r--) { const id = blockAt(cellC(v.x), r); if (id) { tex = BL[id].tex; break; } }
  const n = (lv === 'min' ? 6 : 18) + Math.min(14, Math.round(blocks * 2));
  for (let i = 0; i < n; i++) addPart({ x: v.x + (rnd() - 0.5) * 30, y: v.y - CFG.halfH + 2, vx: (rnd() - 0.5) * 6, vy: 2 + rnd() * 5, tex, sub: true, size: 3 + rnd() * 2.5, life: 20 + randInt(0, 12), g: 0.4 });
  addPart({ x: v.x, y: v.y - 6, tex: 'p:flash', size: 30 + blocks * 4, life: 4, fade: true });
}
function fxWind(x, y) {
  const lv = level('pWind'); if (lv === 'off') return;
  addPart({ x, y: y + 4, anim: 'gust', frames: 12, size: 60, life: 14 });
  if (lv === 'full') for (let i = 0; i < 6; i++) { const a = rnd() * Math.PI * 2, v = 1 + rnd() * 2; addPart({ x: x + Math.cos(a) * 10, y: y + Math.sin(a) * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.6, anim: 'small_gust', frames: 7, size: 18, life: 14, drag: 0.9 }); }
}
function fxPearl(x, y) {
  if (level('pHit') === 'off') return;
  for (let i = 0; i < 16; i++) addPart({ x: x + (rnd() - 0.5) * 20, y: y + (rnd() - 0.5) * 50, vx: (rnd() - 0.5) * 1.5, vy: (rnd() - 0.5) * 1.5, tex: 'p:generic_' + randInt(0, 7), tint: [180, 60, 255], size: 3, life: 20, drag: 0.9 });
}
function fxDeath(p) {
  if (level('pHit') === 'off') return;
  for (let i = 0; i < 24; i++) addPart({ x: p.x + (rnd() - 0.5) * 14, y: p.y + (rnd() - 0.5) * 34, vx: (rnd() - 0.5) * 1.2, vy: rnd() * 1.5, tex: 'p:big_smoke_' + randInt(0, 6), size: 7, life: 30, drag: 0.95, g: -0.02, fade: true });
}
function fxExplosion(x, y, power) {
  const n = level('pBreak') === 'off' ? 1 : level('pBreak') === 'min' ? 3 : 4 + Math.round(power * 1.5);
  for (let i = 0; i < n; i++) addPart({ x: x + (rnd() - 0.5) * power * 24, y: y + (rnd() - 0.5) * power * 20, anim: 'explosion', frames: 16, size: 30 + power * 8, life: 16, t: -randInt(0, 6) });
  if (level('pHit') !== 'off') for (let i = 0; i < 10; i++) addPart({ x, y, vx: (rnd() - 0.5) * 5, vy: rnd() * 4, tex: 'p:big_smoke_' + randInt(0, 11), size: 8, life: 34, drag: 0.94, g: -0.03, fade: true });
}
function fxLightning(x) {
  G.flash = 10; SFX.play('thunder', { x, vol: 0.8 });
  const pts = []; let px = x, py = TOP;
  const gy = surfaceY(x);
  while (py > gy) { pts.push([px, py]); px += (rnd() - 0.5) * 50; py -= 40 + rnd() * 40; }
  pts.push([x, gy]);
  G.bolts.push({ pts, t: 0 });
}
function addFloat(x, y, hearts, crit) { if (hearts < 0.05 || VS.sim === 2) return; const q = { x: x + (rnd() - 0.5) * 10, y, v: hearts, crit, t: 0 }; if (VS.sim) vsOwe('f'); else if (VS.by) q.by = 1; G.floats.push(q); }
function shake(n) { if (VS.sim === 2) return; G.shake = Math.max(G.shake, n); }
const tintCache = {};
function tinted(key, col) {
  const k = key + col.join(','); if (tintCache[k]) return tintCache[k];
  const m = R.map[key]; const c = document.createElement('canvas'); c.width = m[2]; c.height = m[3];
  const x = c.getContext('2d'); x.drawImage(R.atlas, m[0], m[1], m[2], m[3], 0, 0, m[2], m[3]);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`; x.fillRect(0, 0, m[2], m[3]);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(R.atlas, m[0], m[1], m[2], m[3], 0, 0, m[2], m[3]);
  return (tintCache[k] = c);
}
function updateParts() {
  for (const q of G.parts) { q.t++; if (q.t < 0) continue; q.ox = q.x; q.oy = q.y; q.x += q.vx; q.y += q.vy; q.vx *= q.drag; q.vy *= q.drag; q.vy -= q.g; }
  G.parts = G.parts.filter(q => q.t < q.life);
  for (const f of G.floats) { f.t++; f.oy = f.y; f.y += 0.6; }
  G.floats = G.floats.filter(f => f.t < 36);
  for (const b of G.bubbles) b.t++;
  G.bubbles = G.bubbles.filter(b => b.t < b.life);
  for (const b of G.bolts) b.t++;
  G.bolts = G.bolts.filter(b => b.t < 8);
  if (G.shake > 0) G.shake = Math.max(0, G.shake - 0.8);
  if (G.flash > 0) G.flash--;
  if (G.totemPop) { G.totemPop.t++; if (G.totemPop.t > 40) G.totemPop = null; }
}
function drawParts(alpha) {
  const g = R.g, s = R.s;
  for (const b of G.bolts) {
    g.strokeStyle = `rgba(230,235,255,${1 - b.t / 8})`; g.lineWidth = 4 * s; g.beginPath();
    b.pts.forEach((p, i) => i ? g.lineTo(SX(p[0]), SY(p[1])) : g.moveTo(SX(p[0]), SY(p[1]))); g.stroke();
  }
  const hi = hiGfx();
  for (const q of G.parts) {
    if (q.t < 0) continue;
    const pa = q.ox == null ? 1 : SM.pa, x = SX(q.ox == null ? q.x : q.ox + (q.x - q.ox) * pa), y = SY(q.ox == null ? q.y : q.oy + (q.y - q.oy) * pa), w = q.size * 1.35 * s;
    g.globalAlpha = q.fade ? clamp(1 - (q.t - 1 + pa) / q.life, 0, 1) : 1; if (hi && !q.anim && q.ox != null && Math.abs(q.x - q.ox) + Math.abs(q.y - q.oy) > 5) smBit(q, x, y, w);
    if (q.anim) { const f = Math.min(q.frames - 1, Math.floor(q.t / q.life * q.frames)); spr('p:' + q.anim + '_' + f, x - w / 2, y - w / 2, w, w); }
    else if (q.sub) { const m = R.map[q.tex]; if (m) g.drawImage(R.atlas, m[0] + 4, m[1] + 4, 4, 4, x - w / 2, y - w / 2, w, w); }
    else if (q.tint) { if (R.map[q.tex]) g.drawImage(tinted(q.tex, q.tint), x - w / 2, y - w / 2, w, w); }
    else spr(q.tex, x - w / 2, y - w / 2, w, w);
  }
  g.globalAlpha = 1;
  if (G.settings.dmgNumbers) {
    g.textAlign = 'center';
    for (const f of G.floats) upright(SX(f.x), () => { const fy = SY(f.oy == null ? f.y : f.oy + (f.y - f.oy) * SM.pa);
      g.globalAlpha = clamp(1 - f.t / 36, 0, 1);
      g.font = hudFont((f.big ? 15 : f.crit ? 14 : 11) * s);
      const t = f.label || '-' + f.v.toFixed(1);
      g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(t, SX(f.x) + s, fy + s);
      g.fillStyle = f.col || f.label ? f.col || '#ffe680' : f.crit ? '#ffd23f' : '#ff5a5a'; g.fillText(t, SX(f.x), fy);
      const w = 10 * s, tw = g.measureText(t).width; if (f.nug) spr('i:gold_nugget', SX(f.x) + tw / 2 - 3.6 * s, fy - 15.6 * s, 22 * s, 22 * s); else spr(f.icon || (f.label ? 'i:golden_apple' : 'h:full'), SX(f.x) + tw / 2 + s, fy - w * 0.85, w, w);
    });
    g.globalAlpha = 1;
  }
}
// rain in screen space
const SNOW = [];
function drawSnow(g) {
  if (R.snowTex) { fallTex(g, R.snowTex, 0.8, 1.6, 0.5); return; }
  if (!SNOW.length) for (let i = 0; i < 130; i++) SNOW.push([rnd(), rnd(), 0.4 + rnd() * 0.9, rnd() * 6.3]);
  g.fillStyle = 'rgba(255,255,255,.8)'; const t = SM.ft / 60, z = Math.max(2, 2.4 * R.hs);
  for (const [x, y, k, ph] of SNOW) { const px = ((x * R.W * 1.2 - G.cam.x * R.s * 0.25 * k + Math.sin(t + ph) * 18 * k) % R.W + R.W) % R.W, py = (y * R.H + t * 70 * k * R.hs + G.cam.y * R.s * 0.25 * k) % R.H; g.fillRect(px, (py + R.H) % R.H, z * k, z * k); }
}
const RAIN = [];
// rain and snow: the game's own textures, falling past in two layers
function fallTex(g, img, al, sp, par) { const z0 = 3 * R.hs; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; for (let k = 0; k < 2; k++) { const z = z0 * (k ? 1 : 0.62), w = 64 * z, h = 256 * z, oy = (SM.ft * sp * (k ? 1 : 0.7) * R.hs) % h, ox = ((G.cam.x * par * R.s * (k ? 1 : 0.5) + k * 90) % w + w) % w; g.globalAlpha = al * (k ? 1 : 0.6); for (let x = -ox, i = Math.floor((G.cam.x * par * R.s * (k ? 1 : 0.5) + k * 90) / w); x < R.W; x += w, i++) for (let y = (oy + (((i * 97) % 256) + 256) % 256 * z) % h - h; y < R.H; y += h) g.drawImage(img, Math.floor(x), Math.floor(y), Math.ceil(w), Math.ceil(h) + 1); } g.globalAlpha = 1; }
function drawRain(g) {
  const lv = level('pRain'); if (lv === 'off') return;
  const n = lv === 'min' ? 60 : 180;
  while (RAIN.length < n) RAIN.push({ x: rnd(), y: rnd(), v: 0.022 + rnd() * 0.01 });
  RAIN.length = n;
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (R.rainTex) { fallTex(g, R.rainTex, lv === 'min' ? 0.5 : 0.85, 17, 0.9); return; }
  g.fillStyle = 'rgba(170,195,235,.45)';
  for (const d of RAIN) { if (!G.paused) { d.y += d.v; d.x -= 0.0012; if (d.y > 1.02) { d.y = -0.05; d.x = rnd(); } if (d.x < 0) d.x += 1; } g.fillRect(d.x * R.W, d.y * R.H, Math.max(1, R.hs * 0.7), 9 * R.hs); }
}

// a biome so dark you can barely see: only torches (NULL's search parties) and armour glint give light
function drawDark(g) {
  if (!R.dk) R.dk = document.createElement('canvas');
  const c = R.dk; if (c.width !== R.W || c.height !== R.H) { c.width = R.W; c.height = R.H; }
  const x = c.getContext('2d');
  x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, R.W, R.H);
  x.fillStyle = 'rgba(2,2,6,0.94)'; x.fillRect(0, 0, R.W, R.H);
  x.globalCompositeOperation = 'destination-out';
  const light = (wx, wy, r) => { const sx = SX(wx), sy = SY(wy), rr = r * R.s; const gr = x.createRadialGradient(sx, sy, 0, sx, sy, rr); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.6, 'rgba(0,0,0,0.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.beginPath(); x.arc(sx, sy, rr, 0, Math.PI * 2); x.fill(); };
  for (const p of G.players) if (p.alive && !p.gone) { if (p.torch) light(p.x, p.y + 10, 200 + Math.sin(G.tick / 6 + p.id) * 8); else if (p.team === 0) light(p.x, p.y, p.human ? 70 : 45); }
  for (const t of W.lights || []) light(t[0], t[1], 150);
  g.drawImage(c, 0, 0);
}
