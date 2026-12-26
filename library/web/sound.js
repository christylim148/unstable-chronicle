// The sound of the library: a quiet room, weather behind glass, and small wooden, paper and glass noises.
//   const snd = createLibrarySound();        // decodes at once, makes no noise yet
//   snd.unlock()                             // from the first click, tap or key (the module also listens for one itself)
//   snd.ambience(state)                      // the state object of panels.js; cheap to call at every change, does nothing if nothing changed
//   snd.play('pageTurn', { vol: 1, pan: 0, rate: 1, dist: 0, delay: 0 })  -> { stop(fadeSeconds) } or null
//   snd.setMuted(b), snd.suspend(), snd.resume(), snd.outside(0..1) (how far the glass door is open), snd.destroy(), snd.ready (Promise)
// Options: { ctx } to share the game's AudioContext (then suspend() only fades out and never suspends the context), { auto: false } for no own listeners.
import { AUDIO } from './audio.js'; import { createMusic } from './music.js';

// one-shots: [peak in dBFS at the default volumes, share sent to the room's reverb, random pitch +-, shortest gap in seconds]
const SHOT = {
  bookTouch: [-30, .10, .05, .09], bookSlideOut: [-17, .16, .04, .12], bookSlideIn: [-17, .16, .04, .12], bookPutDown: [-15, .20, .05, .1], bookOpen: [-17, .14, .04, .12], bookClose: [-15, .18, .04, .12],
  pageTurn: [-16, .10, .05, .07], pageSettle: [-23, .10, .06, .07], lampOn: [-17, .16, .02, .05], lampOff: [-18.5, .16, .02, .05], doorSlide: [-18, .20, .02, .3], doorClose: [-17, .24, .03, .2],
  ladderRoll: [-18, .20, .04, .3], cup: [-20, .20, .02, .15], chairLeather: [-19, .14, .04, .2], curtain: [-20, .16, .04, .2], footstep: [-22, .16, .06, .18], uiSoft: [-30, .06, .04, .05],
};
export const SOUND_NAMES = Object.keys(SHOT);
// weather -> how much of each bed. Levels of the beds themselves are in BED.
const WEATHER = {
  clear: { leaves: 1, light: 0, steady: 0, hush: 0 }, drizzle: { leaves: .55, light: 1, steady: 0, hush: 0 }, rain: { leaves: .45, light: .5, steady: 1, hush: 0 },
  mist: { leaves: .22, light: 0, steady: 0, hush: .4 }, snow: { leaves: 0, light: 0, steady: 0, hush: 1 },
};
// bed: [gain, which volume slider, behind the glass (muffled), playback rate of the second copy]
const BED = { room: [1, 'room', false], leaves: [1, 'room', true], light: [1, 'rain', false], steady: [1, 'rain', false], hush: [1, 'rain', true], crickets: [1, 'birds', true] };
const BEDS = Object.keys(BED), DEF = { master: .8, rain: .5, birds: .35, room: .4, music: .5 };
const dB = v => Math.pow(10, v / 20), clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a), ramp = (x, a, b) => clamp((x - a) / (b - a), 0, 1);
const vol = (v, d) => typeof v === 'number' && isFinite(v) ? Math.pow(clamp(v, 0, 1) / d, 1.5) : 1;

export function createLibrarySound(opt) {
  opt = opt || {}; const shared = !!opt.ctx; let ctx = opt.ctx || null, muted = false, away = false, hidden = false, dead = false, on = true, birdTimer = 0, stopTimer = 0, birdsDue = 0;
  const buf = {}, off = {}, last = {}, hist = {}, bed = {}, cur = { weather: '', hour: -1, master: -1, rain: -1, birds: -1, room: -1, music: -1, sound: true, k: 0, up: false }; let music = null;
  let N = null, songs = [], lastSongs = [], bout = null, dropTimer = 0, open = 0;

  // ---------- decoding: off line, so that it needs no gesture and Safari stays silent
  const bytes = uri => { const s = atob(uri.slice(uri.indexOf(',') + 1)), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
  const ready = (async () => {
    const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!O) return false; const dec = new O(1, 1, 44100), names = Object.keys(AUDIO); let next = 0;
    const work = async () => { while (next < names.length && !dead) { const n = names[next++]; try { const b = await new Promise((ok, no) => { const p = dec.decodeAudioData(bytes(AUDIO[n]), ok, no); if (p && p.catch) p.catch(no); }); take(n, b); } catch (e) { /* a sound that cannot be read stays silent */ } } };
    await Promise.all([work(), work(), work()]); buf.noise = noiseLoop(dec); songs = Object.keys(buf).filter(n => n.startsWith('bird')); if (N && !dead) apply(true); return true;
  })();
  function take(n, b) {
    const d = b.getChannelData(0), sr = b.sampleRate;
    if (n.startsWith('bed')) { buf[n.slice(4)] = loop(b, sr); return; }
    let pk = 0; for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (v > pk) pk = v; }                       // coders put 25 to 50 ms of silence in front: start where the sound starts
    const th = pk * .004; let i = 0; while (i < d.length && Math.abs(d[i]) < th) i++; off[n] = Math.max(0, i / sr - .004); buf[n] = b;
    const g = n.replace(/\d+$/, ''); (hist[g] = hist[g] || { all: [], bag: [] }).all.push(n);
  }
  // A seamless loop whatever the coder added at the ends: skip the margins and lay the tail over the head with equal power.
  function loop(b, sr) {
    const d = b.getChannelData(0), m = Math.round(sr * .08), x = Math.round(sr * 1.6), L = d.length - 2 * m - x, o = new AudioBuffer({ length: L, numberOfChannels: 1, sampleRate: sr }), q = o.getChannelData(0);
    for (let i = 0; i < L; i++) q[i] = d[m + i]; for (let i = 0; i < x; i++) { const t = (i + .5) / x * Math.PI / 2; q[i] = d[m + i] * Math.sin(t) + d[m + L + i] * Math.cos(t); } return o;
  }
  // pink noise for the room tone and the hush of snow: costs no download
  function noiseLoop() {
    const sr = 22050, x = sr, L = sr * 19, d = new Float32Array(L + x), o = new AudioBuffer({ length: L, numberOfChannels: 1, sampleRate: sr }), q = o.getChannelData(0); let a = 0, b = 0, c = 0, s = 0;
    for (let i = -sr; i < L + x; i++) { const w = Math.random() * 2 - 1; a = .99765 * a + w * .099046; b = .963 * b + w * .2965164; c = .57 * c + w * 1.0526913; if (i >= 0) { d[i] = (a + b + c + w * .1848) * .09; s += d[i]; } }
    s /= L + x; for (let i = 0; i < L; i++) q[i] = d[i] - s; for (let i = 0; i < x; i++) { const t = (i + .5) / x * Math.PI / 2; q[i] = (d[i] - s) * Math.sin(t) + (d[L + i] - s) * Math.cos(t); } return o;
  }

  // ---------- the graph
  function build() {
    if (N || dead) return !!N;
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return false; try { ctx = new A({ latencyHint: 'interactive' }); } catch (e) { return false; } }
    const g = v => { const n = ctx.createGain(); n.gain.value = v; return n; }, f = (type, hz, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = hz; if (q) n.Q.value = q; return n; };
    N = { out: g(0), master: g(1), dry: g(1), send: g(1), beds: g(1), glass: f('lowpass', 3000 + 4500 * open, .5) };
    const clip = ctx.createWaveShaper(), c = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1, a = Math.abs(x); c[i] = a <= .5 ? x : Math.sign(x) * (.5 + .25 * Math.tanh((a - .5) / .25)); } clip.curve = c;   // untouched below -6 dBFS, never above -2.5: nothing can startle
    const rev = ctx.createConvolver(); rev.normalize = false; rev.buffer = room(); const warm = f('lowpass', 3600, .5);
    N.send.connect(warm); warm.connect(rev); rev.connect(N.master); N.dry.connect(N.master); N.beds.connect(N.master); N.glass.connect(N.beds); N.master.connect(clip); clip.connect(N.out); N.out.connect(opt.destination || ctx.destination);
    if (!opt.offline && opt.music !== false) music = createMusic({ ctx: () => ctx, node: () => N.dry, send: () => N.send });
    for (const k of BEDS) { const b = bed[k] = { g: g(0), src: null, want: 0, idle: 0 }; b.g.connect(BED[k][2] ? N.glass : N.beds); }
    return true;
  }
  // The room, 8.6 x 7.0 x 3.9 m, books on two sides, glass on one: a few early reflections and a short, dark tail (about half a second)
  function room() {
    const sr = ctx.sampleRate, L = Math.round(sr * .85), b = ctx.createBuffer(2, L, sr), E = [[.0094, .30], [.0131, .22], [.0173, .26], [.0216, .17], [.0268, .15], [.0327, .12], [.0394, .10], [.0461, .08]];
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let y = 0; const s0 = Math.round(sr * .012);
      for (let i = s0; i < L; i++) { const t = i / sr, k = clamp(.55 - t * .7, .10, .55); y += k * ((Math.random() * 2 - 1) - y); d[i] = y * .055 * Math.min(1, (t - .012) / .02) * Math.pow(10, -3 * t / .55) * (44100 / sr) * Math.min(1, (L - i) / (sr * .1)); }
      for (let e = 0; e < E.length; e++) { const p = Math.round(sr * E[e][0] * (ch ? 1 + .06 * Math.sin(e * 2.4 + 1) : 1)), a = E[e][1] * (ch === e % 2 ? .8 : 1); for (let i = -14; i <= 14; i++) d[p + i] += a * (.5 + .5 * Math.cos(i / 15 * Math.PI)) / 15; }   // softened by wood and spines
    } return b;
  }
  const slide = (p, v, tau) => { const t = ctx.currentTime; if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { const x = p.value; p.cancelScheduledValues(t); p.setValueAtTime(x, t); } p.setTargetAtTime(v, t, tau); };

  // ---------- beds: every loop is played twice, half a loop apart and a shade slower, left and right. So it is wide, and the pair repeats only after many minutes
  function startBed(k) {
    const b = bed[k]; if (b.src) return; const B = k === 'room' || k === 'hush' ? buf.noise : buf[k]; if (!B) return; const S = b.src = [];
    for (let s = 0; s < 2; s++) {
      const n = ctx.createBufferSource(); n.buffer = B; n.loop = true; n.playbackRate.value = s ? .9731 : 1; const p = ctx.createStereoPanner(); p.pan.value = s ? .8 : -.8; let x = n; S.push(n, p);
      const add = (type, hz, q) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = hz; f.Q.value = q; x.connect(f); x = f; S.push(f); };
      if (k === 'room') { add('lowpass', 210, .4); add('highpass', 38, .5); } else if (k === 'hush') { add('lowpass', 620, .3); add('highpass', 110, .4); }
      if (k === 'leaves' || k === 'hush') { const g = ctx.createGain(); g.gain.value = .8; for (const [hz, a] of [[s ? .037 : .043, .28], [s ? .091 : .083, .14]]) { const o = ctx.createOscillator(), a2 = ctx.createGain(); o.frequency.value = hz; a2.gain.value = a; o.connect(a2); a2.connect(g.gain); o.start(); S.push(o, a2); } x.connect(g); x = g; S.push(g); }   // slow gusts
      x.connect(p); p.connect(b.g); n.start(0, s ? B.duration * .47 : Math.random() * B.duration * .4);
    }
  }
  function stopBed(k) { const b = bed[k]; if (!b.src) return; for (const n of b.src) { if (n.stop) try { n.stop(); } catch (e) { } n.disconnect(); } b.src = null; }
  const sweep = () => { stopTimer = 0; for (const k of BEDS) if (bed[k].want === 0) stopBed(k); };

  // ---------- state -> levels
  function ambience(s) {
    if (!s) return; const v = s.vol || DEF, c = cur, snd = s.sound !== false;
    if (c.weather === s.weather && c.hour === s.hour && c.master === v.master && c.rain === v.rain && c.birds === v.birds && c.room === v.room && c.music === v.music && c.sound === snd) return;
    const slow = c.weather !== s.weather || Math.abs(c.hour - s.hour) > .01 || c.k === 0; c.weather = s.weather; c.hour = s.hour; c.master = v.master; c.rain = v.rain; c.birds = v.birds; c.room = v.room; c.music = v.music; c.sound = snd; c.k = 1; on = snd; apply(slow);
  }
  const night = h => h > 12 ? ramp(h, 19.9, 21.3) : 1 - ramp(h, 4.2, 5.4);
  function level(k) {
    if (opt.only && !opt.only.includes(k)) return 0;                                                                          // for measuring one bed alone (test/sound-render.js)
    const w = WEATHER[cur.weather] || WEATHER.drizzle, h = cur.hour < 0 ? 17.2 : cur.hour, V = BED[k][1];
    const m = k === 'room' ? 1 : k === 'crickets' ? night(h) * (cur.weather === 'clear' ? 1 : cur.weather === 'mist' ? .35 : 0) : w[k] * (k === 'leaves' ? 1 - .35 * night(h) : 1); return m * vol(cur[V] < 0 ? DEF[V] : cur[V], DEF[V]);
  }
  function apply(slow) {
    if (!N) return; const tau = slow ? 1.3 : .18;                                                                                 // 1.3: a change of weather is there after about four seconds
    for (const k of BEDS) { const b = bed[k], w = level(k) * BED[k][0] * GAIN[k]; if (w > 0) { startBed(k); if (!b.src) continue; } if (w !== b.want || slow) { b.want = w; slide(b.g.gain, w, tau); } }
    slide(N.master.gain, vol(cur.master < 0 ? DEF.master : cur.master, DEF.master), .12); gate(slow ? .5 : .12); if (stopTimer) clearTimeout(stopTimer); stopTimer = setTimeout(sweep, 12000); birds(); drops();
  }
  const audible = () => !muted && on && !away && !hidden && !dead;
  function gate(tau) { if (music) music.set(audible() && cur.up, cur.music < 0 ? 1 : vol(cur.music, DEF.music)); if (N) slide(N.out.gain, audible() ? 1 : 0, tau); }

  // ---------- birds: one blackbird somewhere behind the glass, a few phrases, then a long silence
  const birdLevel = () => { const h = cur.hour, day = ramp(h, 5, 5.8) * (1 - ramp(h, 19.6, 20.6)), w = cur.weather === 'clear' ? 1 : cur.weather === 'drizzle' ? .72 : 0; return h < 0 ? 0 : day * w * vol(cur.birds, DEF.birds); };
  function birds() { if (opt.offline || birdTimer || !N || !songs.length || !audible() || birdLevel() <= 0) return; bout = null; birdTimer = setTimeout(sing, 1000 * Math.max(rnd(7, 16), Math.min(60, birdsDue - ctx.currentTime))); }
  function sing() {
    birdTimer = 0; const l = birdLevel(); if (!audible() || l <= 0 || ctx.state !== 'running') return;
    if (!bout) bout = { left: 2 + Math.floor(Math.random() * 3), pan: rnd(-.85, .35), far: Math.random() };
    song(ctx.currentTime + .05, bout.pan, bout.far, l); const h = cur.hour, busy = h < 9 || (h > 17.5 && h < 20) ? .75 : 1; let wait;
    if (--bout.left > 0) wait = rnd(5, 11); else { bout = null; wait = rnd(38, 105) * busy * (cur.weather === 'drizzle' ? 1.3 : 1); } birdsDue = ctx.currentTime + wait; birdTimer = setTimeout(sing, wait * 1000);
  }
  function song(t, pan, far, l) {
    const free = songs.filter(n => !lastSongs.includes(n)), n = free[Math.floor(Math.random() * free.length)] || songs[0]; lastSongs.push(n); if (lastSongs.length > Math.min(7, songs.length - 2)) lastSongs.shift();
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), p = ctx.createStereoPanner(), w = ctx.createGain(); s.buffer = buf[n]; s.playbackRate.value = rnd(.93, 1.02); f.type = 'lowpass'; f.frequency.value = 5200 - 2400 * far; f.Q.value = .4;
    g.gain.value = GAIN.bird * l * (1 - .55 * far) * rnd(.8, 1); p.pan.value = pan; w.gain.value = .25 + .3 * far; s.connect(f); f.connect(g); g.connect(p); p.connect(N.glass); p.connect(w); w.connect(N.send); s.start(t, off[n]); s.onended = () => { s.disconnect(); f.disconnect(); g.disconnect(); p.disconnect(); w.disconnect(); }; return n;
  }

  // ---------- single drops on the pane, scattered at random over the even rain, so that the patter never repeats
  const dropRate = () => (cur.weather === 'drizzle' ? 1.5 : cur.weather === 'rain' ? 2.6 : 0);
  function drops() { if (opt.offline || dropTimer || !N || !hist.drop || !audible() || !dropRate()) return; dropTimer = setTimeout(rainOn, 1800); }
  function rainOn() {
    dropTimer = 0; const r = dropRate(), l = vol(cur.rain, DEF.rain); if (!audible() || !r || ctx.state !== 'running') return;
    if (l > .01) { const H = hist.drop.all, t0 = ctx.currentTime + .05; let t = 0; while ((t += -Math.log(1 - Math.random()) / r) < 2) drop(t0 + t, H[Math.floor(Math.random() * H.length)], l); } dropTimer = setTimeout(rainOn, 2000);
  }
  function drop(t, n, l) {
    const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = buf[n]; s.playbackRate.value = rnd(.72, 1.15); g.gain.value = GAIN.drop * l * dB(-14 * Math.random()); p.pan.value = rnd(-.8, .8);
    s.connect(g); g.connect(p); p.connect(N.beds); s.start(t, off[n]); s.onended = () => { s.disconnect(); g.disconnect(); p.disconnect(); };
  }

  // ---------- one-shots
  function play(name, o) {
    const S = SHOT[name], H = hist[name]; if (!S || !H || !N || !audible()) return null; if (ctx.state && ctx.state !== 'running' && !opt.offline) return null; o = o || {};
    const t = ctx.currentTime + Math.max(0, o.delay || 0), gap = t - (last[name] === undefined ? -9 : last[name]); if (gap < S[3] && gap >= 0) return null; last[name] = t;
    if (!H.bag.length) { H.bag = H.all.slice(); for (let i = H.bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), x = H.bag[i]; H.bag[i] = H.bag[j]; H.bag[j] = x; } if (H.bag.length > 1 && H.bag[H.bag.length - 1] === H.was) H.bag.unshift(H.bag.pop()); }   // every variant once, never the same twice in a row
    const n = H.was = H.bag.pop(), dist = clamp(o.dist || 0, 0, 1), often = name === 'bookTouch' || name === 'uiSoft' ? clamp(.4 + gap / 1.5, .4, 1) : 1;                                          // sweeping over many spines gets softer, not busier
    const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), w = ctx.createGain(), all = [s, g, p, w]; s.buffer = buf[n]; s.playbackRate.value = clamp(o.rate === undefined ? 1 : o.rate, .5, 2) * rnd(1 - S[2], 1 + S[2]);
    const l = dB(S[0] + 9 + rnd(-2, 0)) * clamp(o.vol === undefined ? 1 : o.vol, 0, 1.5) * often * (1 - .6 * dist); g.gain.value = l; p.pan.value = clamp(o.pan || 0, -1, 1) * .8; w.gain.value = S[1] * (1 + 2.2 * dist);
    let x = s; if (dist > 0) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 9000 - 6000 * dist; f.Q.value = .4; s.connect(f); x = f; all.push(f); }
    x.connect(g); g.connect(p); p.connect(N.dry); p.connect(w); w.connect(N.send); s.start(t, off[n]); s.onended = () => { for (const a of all) a.disconnect(); };
    return { name: n, stop(fade) { const q = ctx.currentTime, f = Math.max(.03, fade === undefined ? .15 : fade); g.gain.cancelScheduledValues(q); g.gain.setValueAtTime(l, q); g.gain.linearRampToValueAtTime(0, q + f); try { s.stop(q + f + .02); } catch (e) { } } };
  }

  // ---------- sleeping and waking
  let sleepTimer = 0;
  function rest() { if (birdTimer) { clearTimeout(birdTimer); birdTimer = 0; } if (dropTimer) { clearTimeout(dropTimer); dropTimer = 0; } if (!N) return; gate(.06); if (sleepTimer) clearTimeout(sleepTimer); sleepTimer = setTimeout(() => { sleepTimer = 0; if (away || hidden) { if (shared) { for (const k of BEDS) stopBed(k); } else if (ctx.state === 'running') ctx.suspend().catch(() => { }); } }, 350); }
  function wake() {
    if (dead || away || hidden) return; if (sleepTimer) { clearTimeout(sleepTimer); sleepTimer = 0; }
    if (!N) return; if (ctx.state === 'running' || opt.offline) { apply(true); return; } const p = ctx.resume && ctx.resume(); if (p && p.then) p.then(() => { if (!away && !hidden) apply(true); }).catch(() => { });      // also gets Safari out of 'interrupted' after a call
  }
  function unlock() { if (dead || !build()) return; if (ctx.state !== 'running' || !cur.up) { cur.up = true; wake(); } }
  const onVis = () => { hidden = document.hidden; if (hidden) rest(); else wake(); }, onHide = () => { hidden = true; rest(); }, onShow = () => { hidden = document.hidden; wake(); }, onTouch = () => { if (!away && (!cur.up || ctx.state !== 'running')) unlock(); };
  const G = ['pointerup', 'touchend', 'mousedown', 'keydown'];
  if (opt.auto !== false) { document.addEventListener('visibilitychange', onVis); window.addEventListener('pagehide', onHide); window.addEventListener('pageshow', onShow); for (const e of G) window.addEventListener(e, onTouch, { passive: true, capture: true }); hidden = document.hidden; }

  return {
    ready, unlock, play, ambience,
    setMuted(b) { muted = !!b; if (muted && birdTimer) { clearTimeout(birdTimer); birdTimer = 0; } gate(.12); birds(); drops(); },
    suspend() { away = true; rest(); }, resume() { away = false; wake(); },
    duck(d) { if (music) music.duck(d); }, get music() { return music; },
    outside(f) { f = clamp(f || 0, 0, 1); if (f === open) return; open = f; if (N) slide(N.glass.frequency, 3000 + 4500 * f, .4); },
    destroy() { away = true; rest(); if (music) music.destroy(); if (stopTimer) clearTimeout(stopTimer); if (opt.auto !== false) { document.removeEventListener('visibilitychange', onVis); window.removeEventListener('pagehide', onHide); window.removeEventListener('pageshow', onShow); for (const e of G) window.removeEventListener(e, onTouch, { capture: true }); } setTimeout(() => { dead = true; if (sleepTimer) clearTimeout(sleepTimer); if (N) for (const k of BEDS) stopBed(k); if (ctx && !shared && ctx.close) ctx.close().catch(() => { }); }, 400); },
    get state() { return ctx ? ctx.state : 'none'; }, get playing() { return N ? BEDS.filter(k => bed[k].src) : []; },
    _test: { song: (t, pan, far) => song(t, pan, far, birdLevel()), drop: (t, n) => drop(t, n, vol(cur.rain, DEF.rain)), variants: hist, buffers: buf, offsets: off },
  };
}
// measured so that the default state gives the levels written in CREDITS.md
const GAIN = { room: .052, leaves: .042, light: .068, steady: .086, hush: .065, crickets: .02, bird: .062, drop: .058 };
