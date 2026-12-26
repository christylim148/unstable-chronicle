// node sound-render.js OUTDIR : renders scenes of web/sound.js through an OfflineAudioContext in Chromium and writes 32-bit float wav files to measure
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'); const ROOT = path.join(__dirname, '..'), OUT = process.argv[2] || '/tmp/lib/snd/work/render', pick = process.argv[3]; fs.mkdirSync(OUT, { recursive: true });
const D = { weather: 'drizzle', hour: 17.2, sun: 1, lamps: {}, vol: { master: .8, rain: .5, birds: .35, room: .4 }, sound: true }, st = o => ({ ...D, ...o });
const S = {}; for (const [k, w, h] of [['room', 'snow', 12], ['leaves', 'clear', 17.2], ['light', 'drizzle', 17.2], ['steady', 'rain', 17.2], ['hush', 'snow', 12], ['crickets', 'clear', 22.5]]) S['bed_' + k] = { len: 40, only: [k], state: st({ weather: w, hour: h }) };
for (const [n, w, h] of [['clear', 'clear', 17.2], ['drizzle', 'drizzle', 17.2], ['rain', 'rain', 17.2], ['mist', 'mist', 9], ['snow', 'snow', 13], ['night', 'clear', 22.5]]) S['scene_' + n] = { len: 40, state: st({ weather: w, hour: h }), drops: w === 'drizzle' ? 1.5 : w === 'rain' ? 2.6 : 0, birds: w === 'clear' && h < 20 ? 1 : w === 'drizzle' ? 1 : 0 };
S.shots = { len: 0, only: [], state: st({}), shots: true }; S.birds = { len: 62, only: [], state: st({ weather: 'clear' }), allbirds: true }; S.dropsonly = { len: 20, only: [], state: st({}), drops: 1.5 };
S.max = { len: 20, state: st({ weather: 'rain', vol: { master: 1, rain: 1, birds: 1, room: 1 } }), shots2: true };
S.evening = { len: 45, state: st({ weather: 'drizzle' }), drops: 1.5, birds: 1, story: true };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(q.url === '/' ? 200 : 404, { 'content-type': 'text/html' }); return r.end('<!doctype html>'); } r.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(fs.readFileSync(f)); }).listen(0);
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage(); const err = []; p.on('pageerror', e => err.push(String(e))); p.on('console', m => { if (m.type() === 'error') err.push(m.text()); }); await p.goto('http://localhost:' + srv.address().port + '/');
  for (const [n, c] of Object.entries(S)) {
    if (pick && !new RegExp(pick).test(n)) continue;
    const r = await p.evaluate(async ({ c }) => {
      const M = await import('/web/sound.js'), names = M.SOUND_NAMES, sr = 44100; let marks = [], len = c.len;
      if (c.shots) { const V = 6; len = names.length * V * 2 + 1; }
      const ctx = new OfflineAudioContext(2, Math.round(len * sr), sr), s = M.createLibrarySound({ ctx, offline: true, auto: false, only: c.only }); await s.ready; s.unlock(); s.ambience(c.state); let t = .5;
      if (c.shots) for (const k of names) for (let i = 0; i < 6; i++, t += 2) { const h = s.play(k, { delay: t }); marks.push([h && h.name, t]); }
      if (c.shots2) for (let i = 0; i < 30; i++) s.play(names[i % names.length], { delay: 2 + i * .5, vol: 1.5 });
      if (c.allbirds) for (let i = 0; i < 14; i++) { marks.push([s._test.song(1 + i * 4.3, (i % 5 - 2) * .4, i / 14), 1 + i * 4.3]); }
      if (c.drops) { const H = s._test.variants.drop.all; let q = 1; while ((q += -Math.log(1 - Math.random()) / c.drops) < len - 1) s._test.drop(q, H[Math.floor(Math.random() * H.length)]); }
      if (c.birds) for (const q of [9, 16, 23]) s._test.song(q, -.5, .5);
      if (c.story) [['bookTouch', 11], ['bookSlideOut', 12], ['bookPutDown', 14.5], ['bookOpen', 15.6], ['pageTurn', 18], ['pageSettle', 18.7], ['pageTurn', 21], ['pageTurn', 24], ['bookClose', 27], ['bookSlideIn', 29], ['lampOn', 32], ['doorSlide', 35], ['doorClose', 36.5], ['footstep', 39], ['footstep', 39.8], ['footstep', 40.6]].forEach(([k, q]) => { s.play(k, { delay: q }); marks.push([k, q]); });
      const o = await ctx.startRendering(), a = o.getChannelData(0), b2 = o.getChannelData(1), f = new Float32Array(a.length * 2); for (let i = 0; i < a.length; i++) { f[2 * i] = a[i]; f[2 * i + 1] = b2[i]; }
      const u = new Uint8Array(f.buffer); let z = ''; for (let i = 0; i < u.length; i += 32768) z += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return { z: btoa(z), marks, playing: s.playing };
    }, { c });
    const d = Buffer.from(r.z, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(44100 * 8, 28); h.writeUInt16LE(8, 32); h.writeUInt16LE(32, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
    fs.writeFileSync(path.join(OUT, n + '.wav'), Buffer.concat([h, d])); fs.writeFileSync(path.join(OUT, n + '.json'), JSON.stringify(r.marks)); console.log(n, r.playing.join(' '));
  }
  await b.close(); srv.close(); console.log('page errors:', err.length, err.slice(0, 5));
})();
