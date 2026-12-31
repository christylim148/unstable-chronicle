// What is printed in the books of the library. Pure 2D canvas, no external requests; see library/SPEC.md, sections A and D.
// Everything is drawn in page units (1400 x 1867) on a transparent ground: the paper itself is the 3D material.
import VIDEOS from './videos.json';
import LEVELS from './levels.json';
import PEOPLE_JSON from './people.json';
let PEOPLE = PEOPLE_JSON;

export { loadLibraryFonts } from './fonts.js';
import { SETS } from './armor.js';
export const PAGE = { W: 1400, H: 1867 };
const { W, H } = PAGE;

// ------------------------------------------------------------------------------------------------------------ type
const TEXT = '"Library Text", Literata, Georgia, serif', DISP = '"Library Display", "Library Text", Literata, Georgia, serif';
const T = s => `400 ${s}px ${TEXT}`, Ti = s => `italic 400 ${s}px ${TEXT}`, Tb = s => `600 ${s}px ${TEXT}`, D = s => `400 ${s}px ${DISP}`, Di = s => `italic 400 ${s}px ${DISP}`;
const INK = '33,25,20';                                                       // a warm near-black
const ink = a => `rgba(${INK},${a})`, BLACK = ink(0.94), SOFT = ink(0.68), PALE = ink(0.47), HAIR = ink(0.26);
const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }, rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;
let MC = null; const mc = () => MC || (MC = (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(8, 8) : Object.assign(document.createElement('canvas'), { width: 8, height: 8 })).getContext('2d'));
const wid = (s, f) => { const g = mc(); if (g.font !== f) g.font = f; return g.measureText(s).width; };
const HANG = /^[\u201c\u2018"']/;
// breaks a paragraph so that its lines come out even; opening quotation marks hang in the margin
function lines(str, f, w, bal) {
  const ws = String(str).split(/\s+/).filter(Boolean), n = ws.length, sp = wid(' ', f), L = ws.map(s => wid(s, f)); if (!n) return [];
  const best = Array(n + 1).fill(Infinity), from = Array(n + 1).fill(0), cnt = Array(n + 1).fill(0); best[0] = 0;
  for (let i = 0; i < n; i++) {
    if (best[i] === Infinity) continue; let x = HANG.test(ws[i]) ? -wid(ws[i][0], f) : 0;
    for (let j = i; j < n; j++) {
      x += L[j] + (j > i ? sp : 0); if (x > w && j > i) break; const last = j === n - 1, gap = Math.max(0, (w - x) / w);
      let c = last ? (bal ? gap * gap : (i > 0 && gap > 0.76 ? 0.12 + (gap - 0.76) : 0)) : gap * gap; if (x > w) c += 4; if (/^(a|an|the|of|to|in|on|at|by|and|or|with|for|is|his|her|my)$/i.test(ws[j]) && !last && bal) c += 0.03;
      const v = best[i] + c + 0.0001 + (bal ? 0.6 : 0.02); if (v < best[j + 1]) { best[j + 1] = v; from[j + 1] = i; cnt[j + 1] = cnt[i] + 1; }
    }
  }
  const out = []; for (let k = n; k > 0; k = from[k]) out.unshift(ws.slice(from[k], k).join(' ')); return out;
}
// the largest size between a and b at which the text fits on one line
const fit = (s, mk, a, b, w) => { let z = a; while (z > b && wid(s, mk(z)) > w) z--; return z; };
const clip = (s, f, w) => { if (wid(s, f) <= w) return s; while (s.length > 1 && wid(s + '\u2026', f) > w) s = s.slice(0, -1).trimEnd(); return s + '\u2026'; };

// ------------------------------------------------------------------------------------------------------------ words and numbers
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
const pd = iso => iso.split('-').map(Number), date = iso => { const [y, m, d] = pd(iso); return d + ' ' + MONTHS[m - 1] + ' ' + y; };
const typo = s => String(s == null ? '' : s).replace(/(^|[\s(\u2014-])"/g, '$1\u201c').replace(/"/g, '\u201d').replace(/(^|[\s(])'/g, '$1\u2018').replace(/'/g, '\u2019').replace(/\.\.\./g, '\u2026').replace(/ - /g, ' \u2013 ');
const ONES = 'no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const word = n => n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '') : String(n), Word = n => { const s = word(n); return s[0].toUpperCase() + s.slice(1); };
const pl = (n, one, many) => n === 1 ? one : many || one + 's';
const group = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const millions = n => n >= 999500 ? (n / 1e6).toFixed(n >= 99.95e6 ? 0 : 1).replace(/\.0$/, '') + ' million' : group(Number(n.toPrecision(3)));
const about = n => group(Number(n.toPrecision(3)));
const length = (s, ap) => { const m = Math.max(1, Math.round(s / 60)), h = Math.floor(m / 60), r = m % 60; return (ap ? 'about ' : '') + (h ? h + ' ' + pl(h, 'hour') + (r ? ' ' + r + ' ' + pl(r, 'minute') : '') : m + ' ' + pl(m, 'minute')); };
const minutes = m => { m = m < 20 ? Math.max(5, Math.round(m / 5) * 5) : Math.round(m / 5) * 5; const h = Math.floor(m / 60), r = m % 60; return !h ? m + ' minutes' : !r ? h + ' ' + pl(h, 'hour') : h === 1 && r === 30 ? 'an hour and a half' : h + ' ' + pl(h, 'hour') + ' ' + r + ' minutes'; };
const listing = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0] || '';
// as many names as fit on two lines
const names = (a, w) => { if (!a.length) return null; for (let n = a.length; n > 1; n--) { const t = n < a.length ? a.slice(0, n).join(', ') + ' and others' : listing(a); if (lines(t, T(37), w).length < 3) return t; } return a[0]; };
const span = (a, b) => { const [y0, m0] = pd(a), [y1, m1] = pd(b); return y0 === y1 ? (m0 === m1 ? MONTHS[m0 - 1] + ' ' + y0 : MONTHS[m0 - 1] + ' to ' + MONTHS[m1 - 1] + ' ' + y0) : MONTHS[m0 - 1] + ' ' + y0 + ' to ' + MONTHS[m1 - 1] + ' ' + y1; };

// ------------------------------------------------------------------------------------------------------------ small engraved marks
// Difficulty as the profile of a climb, the way old route books print it: a swell for Gentle, two sharp peaks for Relentless.
const CLIMB = [
  [[0, 0], [14, 1], [30, 9], [46, 17], [62, 15], [80, 5], [100, 0]],
  [[0, 0], [10, 3], [24, 20], [36, 22], [48, 13], [60, 24], [70, 32], [82, 20], [100, 0]],
  [[0, 0], [12, 8], [24, 24], [34, 30], [44, 46], [55, 60], [66, 44], [78, 24], [90, 8], [100, 0]],
  [[0, 0], [10, 12], [20, 34], [28, 30], [38, 52], [47, 72], [54, 84], [62, 66], [70, 48], [77, 40], [88, 16], [100, 0]],
  [[0, 0], [10, 26], [18, 44], [27, 78], [32, 88], [38, 70], [45, 50], [52, 62], [60, 92], [65, 100], [71, 82], [78, 58], [84, 46], [92, 18], [100, 0]],
];
function climb(g, x, y, w, h, lvl, col, al) {                                // x, y: left end of the base line
  const P = CLIMB[lvl - 1], X = p => x + p / 100 * w, Y = p => y - p / 100 * h; g.save(); g.strokeStyle = g.fillStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha *= al == null ? 1 : al;
  const big = w > 100, u = big ? Math.max(1.6, w / 90) : 2.6;
  const at = q => { for (let i = 1; i < P.length; i++) if (q <= P[i][0]) { const a = P[i - 1], b = P[i], k = (q - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * k; } return 0; };
  // hachures on the slopes that turn away from the light
  g.lineWidth = u * 0.62; g.beginPath(); const step = big ? 3.1 : 9;
  for (let q = 6; q < 97; q += step) { const a = at(q), s = at(q + 2.5) - at(q - 2.5); if (s >= -1 || a < 5) continue; const d = Math.min(a * 0.72, (big ? 9 : 14) + -s * (big ? 2.1 : 1.7)), k = big ? ((Math.round(q * 7) % 5) - 2) * 0.7 : 0; g.moveTo(X(q + 0.6), Y(a - 3)); g.lineTo(X(q + 1.6 + d * 0.06), Y(Math.max(2, a - 3 - d + k))); }
  g.stroke();
  g.lineWidth = u * 1.25; g.beginPath(); g.moveTo(X(0), Y(0)); for (let i = 1; i < P.length - 1; i++) { const p = P[i], q = P[i + 1]; g.quadraticCurveTo(X(p[0]), Y(p[1]), X((p[0] + q[0]) / 2), Y((p[1] + q[1]) / 2)); } g.lineTo(X(100), Y(0)); g.stroke();
  g.lineWidth = u * 0.62; g.beginPath(); g.moveTo(X(-3), Y(0)); g.lineTo(X(103), Y(0)); g.stroke(); g.restore();
}
function tick(g, x, y, s, col) { g.save(); g.strokeStyle = col; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = s * 0.13; g.beginPath(); g.moveTo(x - s * 0.42, y - s * 0.3); g.quadraticCurveTo(x - s * 0.2, y - s * 0.16, x - s * 0.1, y); g.quadraticCurveTo(x + s * 0.08, y - s * 0.5, x + s * 0.5, y - s * 0.86); g.stroke(); g.restore(); }
// how much is done, as a small moon: an empty ring, a part of a disc
function moon(g, x, y, r, f, col) { g.save(); g.strokeStyle = g.fillStyle = col; g.lineWidth = Math.max(2, r * 0.17); g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); if (f > 0) { g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, f)); g.closePath(); g.fill(); } g.restore(); }
function lock(g, x, y, s, col) { g.save(); g.strokeStyle = g.fillStyle = col; g.lineWidth = s * 0.11; g.beginPath(); g.moveTo(x - s * 0.27, y - s * 0.08); g.lineTo(x - s * 0.27, y - s * 0.32); g.arc(x, y - s * 0.32, s * 0.27, Math.PI, 0); g.lineTo(x + s * 0.27, y - s * 0.08); g.stroke(); rr(g, x - s * 0.42, y - s * 0.1, s * 0.84, s * 0.62, s * 0.08); g.fill(); g.restore(); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

// ------------------------------------------------------------------------------------------------------------ one printed page
class Sheet {
  constructor(index, accent) { this.i = index; this.ac = accent; this.left = index % 2 === 1; this.x0 = this.left ? 112 : 152; this.x1 = this.left ? W - 152 : W - 112; this.w = this.x1 - this.x0; this.items = []; this.regions = []; this.said = []; this.cur = -1; }
  add(x, y, w, h, fn) { this.items.push({ x, y, w, h, fn, r: this.cur }); return this; }
  // ul: 'link' = always a hairline under it, 'hover' = only while the pointer is on its region
  text(s, x, y, f, c, o) {
    o = o || {}; s = String(s); this.said.push(s); const w = wid(s, f), z = +/(\d+)px/.exec(f)[1], X = o.al === 'r' ? x - w : o.al === 'c' ? x - w / 2 : x; c = c || BLACK;
    this.add(X - 6, y - z * 1.05, w + 12, z * 1.5, (g, on) => { g.font = f; g.fillStyle = on && o.on || c; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText(s, X, y); if (o.ul && (on || o.ul === 'link')) { const u = Math.round(y + z * 0.2); g.fillStyle = on ? this.ac : rgba(this.ac, 0.42); g.fillRect(X, u, w, on ? 3 : 2); } }); return X + (o.al === 'r' ? 0 : w);
  }
  para(s, x, y, w, f, lh, c, o) { o = o || {}; let L = lines(s, f, w, o.bal); if (o.max && L.length > o.max) { L = L.slice(0, o.max); L[o.max - 1] = clip(L[o.max - 1] + ' \u2026', f, w).replace(/ ?\u2026+$/, '\u2026'); } L.forEach((q, i) => this.text(q, HANG.test(q) ? x - wid(q[0], f) : x, y + i * lh, f, c, o)); return y + (L.length - 1) * lh; }
  rule(x, y, w, t, c) { return this.add(x, y - 2, w, (t || 2) + 4, g => { g.fillStyle = c || HAIR; g.fillRect(x, y, w, t || 2); }); }
  // everything added inside fn belongs to the region
  region(r, fn) { const k = this.regions.length; this.regions.push(Object.assign({ x: 0, y: 0, w: 0, h: 0, act: '', data: {}, label: '', enabled: true, kind: 'row' }, r)); const c = this.cur; this.cur = k; if (fn) fn(this.regions[k]); this.cur = c; return this.regions[k]; }
  // a solid block of the volume's ink with the words left open, so the paper shows through
  button(x, y, w, h, main, sub, r) {
    return this.region(Object.assign({ x, y, w, h, kind: 'button' }, r), () => this.add(x - 2, y - 2, w + 4, h + 4, (g, on, press) => {
      g.save(); g.fillStyle = this.ac; g.globalAlpha = press ? 0.8 : on ? 0.9 : 1; rr(g, x, y, w, h, 7); g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#000';
      if (on) { g.fillRect(x + 44, y + h - 22, w - 88, 2.5); }
      if (sub) { g.font = Tb(40); g.fillText(main, x + 44, y + h / 2 - 9); g.font = Ti(34); g.fillText(sub, x + 44, y + h / 2 + 39); } else { g.font = Tb(42); g.fillText(main, x + 44, y + h / 2 + 14); }
      g.restore();
    }));
  }
  foot(n, run) { const y = H - 84; if (this.left) { const x = this.text(n, this.x0, y, T(32), SOFT); if (run) this.text(run, x + 34, y, Ti(30), SOFT); } else { const w = wid(String(n), T(32)); this.text(n, this.x1, y, T(32), SOFT, { al: 'r' }); if (run) this.text(run, this.x1 - w - 34, y, Ti(30), SOFT, { al: 'r' }); } }
  paint(g, hover, press, box) {
    for (const it of this.items) {
      if (box && (it.x > box.x + box.w || it.x + it.w < box.x || it.y > box.y + box.h || it.y + it.h < box.y)) continue;
      it.fn(g, it.r >= 0 && it.r === hover, press && it.r === hover);
    }
  }
  wash(g, k, press) { const r = this.regions[k]; if (!r || r.kind === 'button' || r.enabled === false) return; g.fillStyle = rgba(this.ac, press ? 0.13 : 0.06); rr(g, r.x, r.y, r.w, r.h, 6); g.fill(); }
}

// ------------------------------------------------------------------------------------------------------------ pictures
// A picture is printed as a plate: smoothed, a little of the paper's warmth in it; pale = for what is still closed
const plateCache = new WeakMap();
function plate(img, w, h, pale) {
  const key = w + 'x' + h + (pale ? 'p' : ''); let m = plateCache.get(img); if (!m) plateCache.set(img, m = {}); if (m[key]) return m[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, k = Math.max(w / iw, h / ih);
  if (!iw || !ih) return null; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(img, (w - iw * k) / 2, (h - ih * k) / 2, iw * k, ih * k);
  g.globalCompositeOperation = 'saturation'; g.fillStyle = `rgba(128,128,128,${pale ? 0.82 : 0.1})`; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'multiply'; g.fillStyle = pale ? '#efe2cc' : '#fbf1e0'; g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'screen'; g.fillStyle = '#1c130d'; g.fillRect(0, 0, w, h); return m[key] = c;
}
const usable = c => c && ((c.naturalWidth || c.width) > 1) ? c : null;
function putPlate(sh, img, x, y, w, h, pale, caption) {
  img = usable(img); sh.add(x - 4, y - 4, w + 8, h + 8, g => {
    if (img) { const p = plate(img, w, h, pale); g.save(); g.globalAlpha = pale ? 0.42 : 1; if (p) g.drawImage(p, x, y); g.restore(); } else { g.fillStyle = ink(0.05); g.fillRect(x, y, w, h); }
    g.strokeStyle = ink(pale ? 0.2 : 0.5); g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2);
  });
  if (caption) sh.text(caption, x, y + h + 42, Ti(30), SOFT);
}
// A figure (pixel art) stands on a mounted plate: whole pixels, toned ground, a line of shadow under the feet
function putFigure(sh, fig, x, y, w, h, tint) {
  fig = usable(fig); sh.add(x - 4, y - 4, w + 8, h + 8, g => {
    g.fillStyle = rgba(tint, 0.1); g.fillRect(x, y, w, h); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, rgba(tint, 0)); gr.addColorStop(1, rgba(tint, 0.13)); g.fillStyle = gr; g.fillRect(x, y, w, h);
    if (fig) {
      const fw = fig.naturalWidth || fig.width, fh = fig.naturalHeight || fig.height, m = (fw === 620 && fh === 1150 ? 0.02 : 0.085) * h; let k = Math.min((w - m * 2) / fw, (h - m * 2.1) / fh); if (k > 2 && fw < 200) k = Math.floor(k); const a = fw * k, b = fh * k, X = Math.round(x + (w - a) / 2), Y = Math.round(y + h - m * 1.15 - b);
      g.save(); const s = g.createRadialGradient(0, 0, 0, 0, 0, a * 0.62); s.addColorStop(0, ink(0.34)); s.addColorStop(0.6, ink(0.14)); s.addColorStop(1, ink(0)); g.translate(X + a / 2, Y + b); g.scale(1, 0.1); g.fillStyle = s; g.fillRect(-a, -a, a * 2, a * 2); g.restore();
      g.save(); g.imageSmoothingEnabled = k < 2 || fw > 200; g.imageSmoothingQuality = 'high'; g.drawImage(fig, X, Y, a, b); g.restore();
    }
    g.strokeStyle = ink(0.5); g.lineWidth = 2; g.strokeRect(x + 1, y + 1, w - 2, h - 2); g.strokeStyle = ink(0.2); g.lineWidth = 1.5; g.strokeRect(x + 12, y + 12, w - 24, h - 24);
  });
}

// ------------------------------------------------------------------------------------------------------------ the volumes
const VOL = {
  wemmbu: { title: 'Wemmbu', ink: '#4c2045', cloth: '#3a1b36', foil: '#d8bd84' },
  flamefrags: { title: 'FlameFrags', ink: '#8c3a16', cloth: '#74301a', foil: '#e0c08a' },
  spoke: { title: 'Spoke', ink: '#1d3f66', cloth: '#1c3450', foil: '#cfc6a4' },
  parrot: { title: 'Parrot', ink: '#6d5310', cloth: '#6a5a22', foil: '#efe0a6' },
  duels: { title: 'Duels', ink: '#1f4c3b', cloth: '#1d3a2f', foil: '#d2bf8c' },
};
const WHO = {
  wemmbu: ['Wemmbu is the player these fifty episodes follow: from a stranger\u2019s vault in May 2024 to a sealed door below the Nether in December 2026. eggchan, mostly just called Egg, is there for a good part of the way.',
    'A mace, a netherite sword, golden apples and a totem of undying. Ender pearls and wind charges to get around, an elytra when there is one, and from December 2025 on a spear.'],
  flamefrags: ['FlameFrags fought a team, a clan and a whole civilization alone, and won the great tournament of June 2025 with Wemmbu in the final. This volume tells the same years from the other side. It is still being written: a new episode opens as soon as it can be played.', 'It changes from video to video. The mace appears only where FlameFrags really has it.'],
};
const LATER = { spoke: 'spokeishere', parrot: 'parrotx2' };   // volumes without episodes: the player whose pages they borrow
const DIFFS = [['easy', 'Easy', 'Enemies hit softer and play like lower tiers. More golden apples.'], ['normal', 'Normal', 'The intended challenge.'], ['hard', 'Hard', 'Enemies hit harder and play a tier higher. Fewer apples.']];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
// LEVEL of a character. Every finished chapter counts one, every finished episode three more; five of them make a level. Wemmbu's volume: 345 chapters + 50 episodes = 495 = level 100.
export function characterLevel(chapters, episodes) { const p = chapters + 3 * episodes; return { level: 1 + Math.floor(p / 5), into: p % 5, need: 5, points: p }; }

export function createLibraryContent(api) {
  const A = Object.assign({ episodes: () => [], isDone: () => false, unlocked: () => 1, difficulty: () => 'normal', setDifficulty() {}, thumb: () => null, portrait: () => null, duels: () => [], lockText: () => '', stats: () => ({}), figure: () => null, picture: () => null, duelCfg: null, setDuelCfg() {} }, api || {});
  if (A.peopleData) PEOPLE = A.peopleData;                                     // tests, or data loaded later
  const get = (f, d) => { try { const v = f(); return v == null ? d : v; } catch (e) { return d; } };

  // ---------- the episodes of a character, the game's list and the videos put together
  function episodes(id) {
    const G = get(() => A.episodes(id), []), V = VIDEOS[id] || [];
    const made = G.map((e, i) => {
      const n = e.n || i + 1, v = V.find(q => q.id === e.id) || V.find(q => q.n === n) || {}, L = LEVELS.episodes[e.id] || {}, list = e.list || [], done = e.done != null ? e.done : list.filter(c => A.isDone(c.id)).length;
      return { id: e.id, n, title: typo(e.title || v.title), v, L, list, done, open: e.open !== false, full: !!e.full || done >= list.length && list.length > 0, what: typo(e.what || ''), made: true, date: v.date || null, dateText: e.date };
    });
    if (V.length > made.length) for (const v of V) if (!made.some(e => e.v === v)) made.push({ id: v.id, n: v.n, title: typo(v.title), v, L: {}, list: [], done: 0, open: false, full: false, what: '', made: false, date: v.date });
    return made.sort((a, b) => a.n - b.n);
  }
  const nextCh = e => { if (e.full) return 0; const n = e.list.length, u = clamp(get(() => A.unlocked(e.id), 1) || 1, 1, n) - 1; return A.isDone(e.list[u].id) ? Math.max(0, e.list.findIndex(c => !A.isDone(c.id))) : u; };
  const chOpen = (e, i) => e.open && (i === 0 || i < (get(() => A.unlocked(e.id), 1) || 1) || A.isDone(e.list[i].id) || A.isDone(e.list[i - 1].id));

  // ---------- which page is what. Built anew on every full drawing, so it always follows the save
  let books = {};
  function book(id) {
    if (books[id]) return books[id]; const V = VOL[id], P = [], eps = episodes(id), made = eps.filter(e => e.made), at = {}; let b;
    if (id === 'duels') { b = duelBook(V); b.id = id; return books[id] = b; }
    if (LATER[id]) { const p = (PEOPLE.people || []).find(q => q.id === LATER[id]); if (!p) return books[id] = { id, V, P: [null], kind: 'person', eps: [], made: [], at: {} }; b = personBook('person:' + p.id, p); b.id = id; b.sealed = true; b.V = Object.assign(b.V, { ink: V.ink }); b.P.splice(0, 1, sh => laterTitle(sh, V)); b.P.splice(2, 0, sh => laterPage(sh, V)); return books[id] = b; }
    if (id.startsWith('person:')) { const p = (PEOPLE.people || []).find(q => 'person:' + q.id === id); return books[id] = p ? personBook(id, p) : { id, V: { title: '', ink: '#4a3a30' }, P: [null], kind: 'person', eps: [], made: [], at: {} }; }
    if (id.startsWith('place:')) { const p = (PEOPLE.places || []).find(q => 'place:' + q.id === id); return books[id] = p ? placeBook(id, p) : { id, V: { title: '', ink: '#4a3a30' }, P: [null], kind: 'place', eps: [], made: [], at: {} }; }
    if (id.startsWith('item:')) { const p = (PEOPLE.items || []).find(q => 'item:' + q.id === id); return books[id] = p ? placeBook(id, p) : { id, V: { title: '', ink: '#4a3a30' }, P: [null], kind: 'place', eps: [], made: [], at: {} }; }
    b = { id, V, P, eps, made, at, sealed: !made.length };
    P.push(sh => titlePage(sh, b)); P.push(sh => whoPage(sh, b)); P.push(sh => b.sealed ? soonPage(sh, b) : levelPage(sh, b));
    const C = contentsPages(b); if (C.length % 2) C.push(null); C.forEach((c, k) => P.push(c ? sh => contentsPage(sh, b, c, k) : null));
    for (const e of made) { at[e.id] = P.length; P.push(sh => platePage(sh, b, e)); P.push(sh => playPage(sh, b, e)); }
    const Q = armorPages(b, V.title); if (Q.length) { if (P.length % 2 === 0) P.push(null); b.armor = P.length; if (Q.length % 2) Q.push(null); P.push(...Q); }
    P.push(sh => numbersPage(sh, b)); P.push(sh => colophonPage(sh, b)); return books[id] = b;
  }
  const folio = i => i + 1;
  // ---------- armor: every known set on a wooden stand; a click turns it
  const turns = {}, PIECE = ['Helmet', 'Chestplate', 'Leggings', 'Boots'], MATN = { turtle_scute: 'turtle shell', chainmail: 'chain mail', gold: 'gold' };
  function armorPages(b, name) {
    const L = (SETS[String(name).toLowerCase().replace(/[^a-z0-9]/g, '')] || []).slice(0, 8), out = []; if (!L.length || !A.stand) return out;
    for (let i = 0; i < L.length; i += 2) out.push(sh => {
      const x = sh.x0; sh.text(i ? 'Armor, continued' : 'Armor and trims', x, 206, D(76), b.V.ink); sh.rule(x, 246, sh.w, 2);
      L.slice(i, i + 2).forEach((s, j) => { const y = 292 + j * 712, pw = 470, ph = 650, k = b.id + '/' + (i + j), tx = x + pw + 52, tw = sh.w - pw - 52; const im = usable(get(() => A.stand(s.p, turns[k] || 0), null));
        sh.region({ x, y, w: pw, h: ph, act: 'turn', data: { k }, label: 'Turn the armor stand' }, () => putFigure(sh, im, x, y, pw, ph, b.V.ink)); let q = y + 52; const t = typo(s.t || 'Known set'); q = sh.para(t, tx, q, tw, D(50), 58, b.V.ink) + 66;
        s.p.forEach((p, n) => { const ic = p && get(() => A.icon(p, n), null), tx = x + pw + 52 + 92, tw = sh.w - pw - 52 - 92; if (ic) { const Y = q - 26; sh.add(tx - 92, Y, 72, 72, g => { g.save(); g.imageSmoothingEnabled = false; g.drawImage(ic, tx - 92, Y, 72, 72); g.restore(); }); } sh.text(PIECE[n], tx, q, Ti(33), SOFT); const d = !p ? 'none' : (MATN[p[0]] || p[0]) + (p[1] ? `, ${p[1]}${p[4] ? ' and ' + p[4] : ''} trim in ${p[2]}` : ', no trim'); q = sh.para(typo(d.replace(/^./, c => c.toUpperCase())) , tx, q + 46, tw, T(36), 46, p ? BLACK : SOFT); if (p && p[3]) q = sh.para('called \u201c' + typo(p[3]) + '\u201d', tx, q + 42, tw, Ti(31), 42, SOFT); q += 58; });
        if (s.o.length && q < y + ph - 30) { const o = 'With it: ' + listing(s.o.map(e => e.toLowerCase())), n = Math.floor((y + ph + 14 - q) / 42); if (lines(o, Ti(31), tw).length <= n) sh.para(o, tx, q, tw, Ti(31), 42, SOFT); } });
      if (i + 2 >= L.length) sh.para('The sets are listed as on the Unstable Universe wiki (CC BY-SA).', x, 1716, sh.w - 180, Ti(29), 38, SOFT); sh.foot(folio(sh.i));
    }); return out;
  }

  // ---------- title page
  function titlePage(sh, b) {
    const first = b.eps[0], last = b.eps[b.eps.length - 1], x = sh.x0, z = fit(b.V.title, D, 230, 120, sh.w);
    sh.text(b.V.title, x - z * 0.03, 640, D(z), b.V.ink);
    const s = b.id === 'wemmbu' ? `The story of ${word(b.eps.length)} episodes of the Unstable SMP` : `${Word(b.eps.length)} episodes of the Unstable SMP, seen from the other side`;
    let y = sh.para(s, x, 768, 900, Di(62), 78, BLACK, { bal: true });
    if (first && first.date) sh.text(date(first.date) + ' to ' + date(last.date), x, y + 104, T(38), SOFT);
    sh.rule(x, 1560, 150, 3, b.V.ink); sh.text('Unstable: the story mode fan game', x, 1640, T(38), BLACK);
    sh.para('Made by a fan. Not affiliated with the creators of the series or with Mojang.', x, 1696, 900, T(32), 46, SOFT);
  }

  // ---------- the character: who, and how far
  function facts(sh, rows, y, lh, nc) { const x = sh.x0, m = x + nc; for (const [k, v, o] of rows) { if (v == null || v === '') continue; sh.text(k, x, y, Ti(35), SOFT); y = (o && o.draw ? o.draw(m, y) : sh.para(v, m, y, sh.w - nc, T(37), 50, BLACK)) + lh; } return y; }
  function whoPage(sh, b) {
    const x = sh.x0, pw = 430, ph = 640, tx = x + pw + 54, tw = sh.w - pw - 54, z = fit(b.V.title, D, 108, 70, tw);
    putFigure(sh, get(() => A.portrait(b.id), null), x, 132, pw, ph, b.V.ink);
    sh.text(b.V.title, tx, 132 + z * 0.74, D(z), b.V.ink); sh.para(WHO[b.id][0], tx, 316, tw, T(37), 53, BLACK, { bal: false });
    const eps = b.eps, first = eps[0], last = eps[eps.length - 1], cnt = {}; for (const e of eps) for (const p of e.v.people || []) cnt[p] = (cnt[p] || 0) + 1;
    const top = Object.entries(cnt).sort((p, q) => q[1] - p[1]).slice(0, 4), sec = eps.reduce((a, e) => a + (e.v.seconds || 0), 0), known = eps.filter(e => e.v.seconds).length, views = eps.reduce((a, e) => a + (e.v.views || 0), 0);
    sh.rule(x, 866, sh.w, 2); let y = 940;
    y = facts(sh, [
      ['Videos', `${Word(eps.length)}, from ${date(first.date)} to ${date(last.date)}`],
      ['Watched', views ? `${millions(views)} times, all ${word(eps.length)} together` : null],
      ['Runs for', known === eps.length ? length(sec) : null],
      ['Carries', WHO[b.id][1]],
      ['Meets', top.length ? listing(top.map(([n, c], i) => i ? `${n} in ${c}` : `${n} in ${c} episodes`)) : null],
    ], y, 78, 200);
    if (b.armor != null) { const t = `${b.V.title}\u2019s armor and trims, on the stand`; sh.region({ x: x - 14, y: 1590, w: wid(t, T(37)) + 28, h: 84, act: 'goto', data: { index: b.armor }, label: t }, () => sh.text(t, x, 1642, T(37), b.V.ink, { ul: true })); }
    if (views) sh.para(`Views as listed on ${date(VIDEOS.asOf)}.`, x + 200, y - 18, sh.w - 200, Ti(32), 44, SOFT);
    sh.foot(folio(sh.i), b.V.title);
  }
  function difficulty(sh, y) {
    const cur = get(() => A.difficulty(), 'normal'), x = sh.x0; sh.text('Enemies', x, y, Ti(35), SOFT); let cx = x + 178;
    for (const [k, name] of DIFFS) { const X = cx, w = Math.ceil(wid(name, cur === k ? Tb(40) : T(40))) + 56, on = cur === k; sh.region({ x: X, y: y - 56, w, h: 86, act: 'difficulty', data: { k }, label: `${name} difficulty${on ? ', chosen' : ''}`, kind: 'choice', pressed: on }, () => { if (on) sh.add(X, y - 56, w, 86, g => { g.strokeStyle = sh.ac; g.lineWidth = 3; rr(g, X + 2, y - 47, w - 4, 68, 7); g.stroke(); }); sh.text(name, X + 28, y, on ? Tb(40) : T(40), on ? sh.ac : BLACK, { ul: 'hover' }); }); cx += w + 14; }
    sh.para((DIFFS.find(d => d[0] === cur) || DIFFS[1])[2], x + 206, y + 66, sh.w - 206, Ti(33), 44, SOFT); return y + 66;
  }
  // a line with one mark per step, thick as far as you have come
  function ruler(sh, x, y, w, f, n) { sh.add(x - 4, y - 14, w + 8, 28, g => { g.fillStyle = ink(0.42); g.fillRect(x, y - 1, w, 2); if (n > 1 && n < 60) for (let i = 0; i <= n; i++) g.fillRect(Math.round(x + w * i / n) - 1, y - 9, 2, 18); if (f > 0) { g.fillStyle = sh.ac; g.fillRect(x, y - 5, Math.max(6, w * Math.min(1, f)), 10); } }); }
  function levelPage(sh, b) {
    const x = sh.x0, ch = b.made.reduce((a, e) => a + e.list.length, 0), done = b.made.reduce((a, e) => a + e.done, 0), full = b.made.filter(e => e.full).length, L = characterLevel(done, full), S = get(() => A.stats(), {}) || {};
    const lw = sh.text('Level', x, 262, D(78), BLACK); sh.text(L.level, lw + 30, 262, D(190), b.V.ink);
    ruler(sh, x, 352, sh.w, L.into / 5, 5);
    const all = done >= ch, left = 5 - L.into; sh.para(all ? 'Every chapter of this volume is finished. There is no higher level to reach here.' : `${Word(left)} more ${pl(left, 'chapter')} to level ${L.level + 1}. Finishing a whole episode counts three extra.`, x, 420, sh.w, T(37), 52, SOFT);
    const e = b.made.find(q => q.open && !q.full) || b.made[b.made.length - 1], k = nextCh(e), started = e.done > 0 || k > 0, fresh = !done && k === 0 && e === b.made[0];
    sh.button(x, 520, sh.w, 150, all ? 'Play the story again' : fresh ? 'Begin with episode 1' : started ? `Continue with episode ${e.n}, chapter ${k + 1}` : `Go on with episode ${e.n}`, clip(all ? b.made[0].title : fresh ? e.title : e.list[k].title, Ti(34), sh.w - 88), { act: 'play', data: { episode: all ? b.made[0].id : e.id, chapter: all ? 0 : k, part: 0 }, label: all ? 'Play the story again from episode 1' : `${fresh ? 'Begin' : 'Continue'} with episode ${e.n}, ${e.title}, chapter ${k + 1}: ${e.list[k].title}` });
    sh.rule(x, 866, sh.w, 2); const rows = [['Chapters', `${group(done)} of ${group(ch)} finished`], ['Episodes', `${full} of ${b.made.length} finished`]];
    const played = S.played || S.seconds || 0; if (played > 60) rows.push(['Played', length(played)]);
    const w = S.wins, l = S.losses; if (w || l) rows.push(['Duels', `${w || 0} won, ${l || 0} lost`]);
    const hard = b.made.filter(q => q.full && q.L.difficulty).sort((p, q) => q.L.score - p.L.score)[0]; if (hard) rows.push(['Hardest', `${hard.title}, episode ${hard.n}`]);
    facts(sh, rows, 940, 78, 200); difficulty(sh, 1560); sh.foot(folio(sh.i));
  }
  function soonPage(sh, b) {
    const x = sh.x0; sh.text('In preparation', x, 206, D(96), b.V.ink); let y = sh.para(`The ${word(b.eps.length)} episodes on the next pages are being written. Each will open here as soon as it can be played, in the order the videos came out.`, x, 316, sh.w, T(40), 58, BLACK);
    y = sh.para('Until then, FlameFrags already stands in your way in Wemmbu\u2019s volume, and waits among the opponents in the book of duels.', x, y + 92, sh.w, T(40), 58, BLACK); const by = k => b.eps.slice().sort((p, q) => (q.v[k] || 0) - (p.v[k] || 0))[0], lo = by('seconds'), mo = by('views'); sh.rule(x, 866, sh.w, 2); facts(sh, [['First', `${b.eps[0].title}, ${date(b.eps[0].date)}`], ['Longest', `${lo.title}, ${length(lo.v.seconds, lo.v.approx)}`], ['Most seen', `${mo.title}, ${millions(mo.v.views)} times`]], 940, 78, 200); sh.foot(folio(sh.i));
  }

  // a volume that lies ready on the table but has no episodes yet
  function laterTitle(sh, V) { const x = sh.x0, z = fit(V.title, D, 230, 120, sh.w); sh.text(V.title, x - z * 0.03, 640, D(z), V.ink); sh.para('The volume that comes next on this table', x, 768, 900, Di(62), 78, BLACK, { bal: true }); sh.rule(x, 1560, 150, 3, V.ink); sh.text('Unstable: the story mode fan game', x, 1640, T(38), BLACK); sh.para('Made by a fan. Not affiliated with the creators of the series or with Mojang.', x, 1696, 900, T(32), 46, SOFT); }
  function laterPage(sh, V) {
    const x = sh.x0; sh.text('In preparation', x, 206, D(96), V.ink); let y = sh.para(`The story as ${V.title} lived it cannot be played yet. Its episodes will be listed here, one after the other, once they are ready.`, x, 316, sh.w, T(40), 58, BLACK);
    y = sh.para(`Until then ${V.title} turns up in the volumes of Wemmbu and FlameFrags. The pages that follow tell what is known: friends, rivals, sides and the history so far.`, x, y + 92, sh.w, T(40), 58, BLACK); sh.rule(x, 866, sh.w, 2); y = 960;
    for (const [t, id] of [['Wemmbu\u2019s volume', 'wemmbu'], ['FlameFrags\u2019s volume', 'flamefrags']]) { const Y = y; sh.region({ x: x - 14, y: Y - 56, w: wid(t, T(44)) + 28, h: 84, act: 'open', data: { volume: id }, label: 'Open ' + t }, () => sh.text(t, x, Y, T(44), V.ink, { ul: true })); y += 104; } sh.foot(folio(sh.i));
  }

  // ---------- contents: the episodes in the arcs the series itself uses
  const ROW = 92, HEAD = 128, TOP0 = 300, TOP = 150, END = 1700;
  function contentsPages(b) {
    const G = []; for (const e of b.eps) { const k = b.id === 'flamefrags' ? e.date.slice(0, 4) : e.v.arc || ''; const g = G[G.length - 1]; if (g && (g.k === k || !k)) g.list.push(e); else G.push({ k, name: b.id === 'flamefrags' ? 'The videos of ' + k : k ? 'The ' + k : 'Episodes', list: [e] }); }
    const pages = [[]]; let y = TOP0; const brk = () => { pages.push([]); y = TOP; };
    for (const g of G) { if (y + HEAD + ROW * Math.min(3, g.list.length) > END) brk(); pages[pages.length - 1].push({ g, y: y + (y > TOP + 4 && y !== TOP0 ? 26 : 0) }); y += HEAD - (y === TOP || y === TOP0 ? 26 : 0); g.list.forEach((e, i) => { if (y + ROW > END + 20) brk(); pages[pages.length - 1].push({ e, y }); y += ROW; }); }
    return pages;
  }
  function contentsPage(sh, b, C, k) {
    const x = sh.x0, r = sh.x1, soon = b.sealed; if (k === 0) sh.text('Contents', x, 206, D(96), b.V.ink);
    for (const q of C) {
      if (q.g) { sh.text(q.g.name, x, q.y + 52, D(50), b.V.ink); sh.text(span(q.g.list[0].date, q.g.list[q.g.list.length - 1].date), r, q.y + 50, Ti(33), SOFT, { al: 'r' }); sh.rule(x, q.y + 76, sh.w, 2); continue; }
      const e = q.e, y = q.y, col = e.open || soon ? BLACK : PALE, sub = e.open || soon ? SOFT : PALE, pg = b.at[e.id], tw = sh.w - 88 - (soon ? 190 : 206), z = fit(e.title, T, 38, 33, tw);
      const body = () => {
        sh.text(e.n, x, y + 42, T(38), e.open ? b.V.ink : col); sh.text(clip(e.title, T(z), tw), x + 88, y + 42, T(z), col, { ul: 'hover' });
        const st = !e.made || soon ? '' : e.full ? '' : !e.open ? '' : e.done ? `, ${e.done} of ${e.list.length} chapters finished` : ''; sh.text(date(e.date) + st, x + 88, y + 79, Ti(30), sub);
        if (soon) { sh.text(e.v.seconds ? length(e.v.seconds, false).replace(/ hours?/, ' h').replace(/ minutes?/, ' min') : '', r, y + 42, T(34), SOFT, { al: 'r' }); return; }
        if (e.L.difficulty) sh.add(r - 200, y, 100, 60, g => climb(g, r - 192, y + 44, 76, 34, e.L.difficulty, e.open ? BLACK : PALE));
        sh.add(r - 110, y, 50, 60, g => e.full ? tick(g, r - 87, y + 43, 32, b.V.ink) : !e.open ? lock(g, r - 87, y + 29, 30, PALE) : moon(g, r - 87, y + 30, 12, e.done / Math.max(1, e.list.length), b.V.ink));
        if (pg != null) sh.text(folio(pg), r, y + 42, T(38), col, { al: 'r' });
      };
      if (soon || pg == null) body(); else sh.region({ x: x - 14, y: y - 2, w: sh.w + 28, h: ROW - 2, act: 'goto', data: { index: pg }, label: `Episode ${e.n}: ${e.title}, ${e.full ? 'finished' : !e.open ? 'locked' : e.done ? `${e.done} of ${e.list.length} chapters finished` : 'not begun'}, page ${folio(pg)}` }, body);
    }
    sh.foot(folio(sh.i), 'Contents');
  }

  // ---------- one episode, left: the plate and the video
  function platePage(sh, b, e) {
    const x = sh.x0, col = e.open ? BLACK : PALE, sub = e.open ? SOFT : PALE, nc = 200, v = e.v; putPlate(sh, get(() => A.thumb(e.id), null), x, 132, sh.w, Math.round(sh.w * 260 / 640), !e.open);
    const f = D(76), L = lines(e.title, f, sh.w - nc, true); let y = 720; sh.text(e.n, x, y, D(L.length > 2 ? 100 : 116), e.open ? b.V.ink : PALE); L.forEach((q, i) => sh.text(q, x + nc, y + i * 84, f, col)); y += (L.length - 1) * 84;
    if (e.what) y = sh.para(e.what, x + nc, y + 86, sh.w - nc, T(39), 56, col); y += 74; sh.rule(x, y, sh.w, 2); y += 72;
    const saw = v.views ? `${millions(v.views)} times` + (v.likes ? `, and ${about(v.likes)} people liked it` : '') : null, room = 1690 - y, lab = (k, t, o) => { if (!t) return; sh.text(k, x, y, Ti(35), sub); y = sh.para(t, x + nc, y, sh.w - nc, T(37), 50, col, o) + 64; };
    lab('Released', date(e.date) || e.dateText); lab('Length', v.seconds ? length(v.seconds, v.approx) : null); lab('Watched', saw); if (saw) y = sh.para(`as listed on ${date(v.asOf || VIDEOS.asOf)}`, x + nc, y - 17, sh.w - nc, Ti(31), 44, sub) + 60; lab('With', names(v.people || [], sh.w - nc), { max: 2 }); if (v.now && !v.now.toLowerCase().includes(v.title.toLowerCase().slice(4)) && y < 1560) lab('Today', `The video is now called \u201c${typo(v.now)}\u201d.`, { max: 2 });
    if (v.yt && y < 1650) sh.region({ x: x + nc - 14, y: y - 44, w: Math.ceil(wid('Watch the video on YouTube', T(37))) + 28, h: 66, act: 'link', data: { url: 'https://youtu.be/' + v.yt }, label: `Watch ${e.title} on YouTube`, kind: 'link' }, () => sh.text('Watch the video on YouTube', x + nc, y, T(37), sh.ac, { ul: 'link' }));
    sh.foot(folio(sh.i), b.V.title);
  }

  // ---------- one episode, right: play
  function playPage(sh, b, e) {
    const x = sh.x0, r = sh.x1, L = e.L, n = e.list.length, k = nextCh(e), C = e.list[k], begun = e.done > 0 || k > 0, col = e.open ? BLACK : PALE, sub = e.open ? SOFT : PALE, lv = L.level || e.n;
    sh.text('Level ' + lv, x, 206, D(88), e.open ? b.V.ink : PALE);
    if (L.difficulty) { const w = wid(L.word, Di(50)); sh.text(L.word, r, 206, Di(50), col, { al: 'r' }); sh.add(r - w - 210, 110, 190, 110, g => climb(g, r - w - 196, 205, 160, 78, L.difficulty, col)); }
    sh.rule(x, 246, sh.w, 2); const mins = L.minutes || n * 6; sh.text(`${Word(n)} ${pl(n, 'chapter')}, about ${minutes(mins)}`, x, 306, T(37), col);
    if (e.open) sh.text(e.done >= n ? 'All finished' : e.done ? `${e.done} of ${n} finished` : 'Not begun', r, 306, Ti(35), sub, { al: 'r' });
    let y = 366;
    if (e.open) {
      const main = e.full ? 'Play again' : begun ? `Continue with chapter ${k + 1}` : 'Begin', subT = e.full ? null : clip(typo(C.title), Ti(34), sh.w - 88);
      sh.button(x, y, sh.w, 150, main, e.full ? 'From the first chapter' : subT, { act: 'play', data: { episode: e.id, chapter: k, part: 0 }, label: `${main}${e.full ? '' : ': ' + typo(C.title)}` }); y += 150;
      ruler(sh, x, y + 46, sh.w, e.done / n, n); y += 46;
    } else {
      const p = b.made[b.made.indexOf(e) - 1], t = p ? `Finish episode ${p.n} first:` : typo(get(() => A.lockText(e.id), '')); const ly = y; sh.add(x, y, 60, 90, g => lock(g, x + 24, ly + 40, 52, BLACK)); sh.text(t, x + 78, y + 38, T(38), BLACK);
      if (p) sh.region({ x: x + 64, y: y + 48, w: Math.min(sh.w - 64, wid(p.title, T(38)) + 28), h: 72, act: 'goto', data: { index: b.at[p.id] }, label: `Go to episode ${p.n}: ${p.title}`, kind: 'link' }, () => sh.text(clip(p.title, T(38), sh.w - 90), x + 78, y + 94, T(38), sh.ac, { ul: 'link' })); y += 196;
    }
    // the chapters. Few: with their description. Many: one line each
    const y0 = y + 54, y1 = e.open ? 1490 : 1660, room = y1 - y0, pit = room / n, full = pit >= 132 && e.open, h = Math.min(full ? 206 : 92, pit), z0 = full ? 41 : pit < 62 ? 35 : 38;
    const wp = e.list.findIndex((c, i) => (c.parts || 1) > 1 && chOpen(e, i)); if (wp >= 0) sh.text('parts', r - 66 - 8, y0 + (full ? 2 : -4) + (full ? wp * h - 20 : 0), Ti(28), SOFT, { al: 'r' });
    e.list.forEach((c, i) => {
      const Y = y0 + i * h, dn = A.isDone(c.id), op = chOpen(e, i), cc = op ? BLACK : PALE, P = c.parts || 1, bl = full ? 44 : h / 2 + z0 * 0.34, pw = op && P > 1 ? P * 66 + 16 : 0, tw = sh.w - 84 - 66 - pw, t = typo(c.title), z = fit(t, T, z0, 32, tw);
      const body = () => {
        sh.text(i + 1, x, Y + bl, T(z0), op ? b.V.ink : PALE); sh.text(clip(t, T(z), tw), x + 84, Y + bl, T(z), cc, { ul: 'hover' });
        if (full && op) sh.para(typo(c.desc), x + 84, Y + bl + 47, sh.w - 84 - 200, Ti(32), 42, SOFT, { max: h > 180 ? 3 : 2 });
        sh.add(r - 50, Y + bl - 40, 54, 50, g => dn ? tick(g, r - 22, Y + bl, 32, b.V.ink) : op ? moon(g, r - 22, Y + bl - 12, 12, 0, b.V.ink) : lock(g, r - 22, Y + bl - 13, 30, PALE));
      };
      if (!op) return body();
      sh.region({ x: x - 14, y: Y, w: sh.w + 28 - 66 - pw, h: h - 2, act: 'play', data: { episode: e.id, chapter: i, part: 0 }, label: `Chapter ${i + 1}: ${t}${dn ? ', finished' : ''}` }, body);
      if (P > 1) for (let j = 0; j < P; j++) { const X = r - 66 - pw + 8 + j * 66; sh.region({ x: X, y: Y + (full ? 2 : 0), w: 64, h: full ? 66 : h - 2, act: 'play', data: { episode: e.id, chapter: i, part: j }, label: `Chapter ${i + 1}, start at part ${j + 1} of ${P}`, kind: 'part' }, () => sh.text(j + 1, X + 32, Y + bl, Ti(z0 - 2), SOFT, { al: 'c', ul: 'hover' })); }
    });
    if (e.open) difficulty(sh, 1580);
    sh.foot(folio(sh.i), e.v.arc ? 'The ' + e.v.arc : '');
  }

  // ---------- the last spread
  function numbersPage(sh, b) {
    const x = sh.x0; sh.text('Notes on the numbers', x, 206, D(76), b.V.ink); let y = 320; const P = (h, t) => { sh.text(h, x, y, Tb(38), BLACK); y = sh.para(t, x, y + 56, sh.w, T(36), 52, BLACK) + 88; };
    P('Level', 'Every finished chapter counts one, every finished episode three more. Five of them make a level. Nothing else counts, so the number only says how far you have read.');
    P('Difficulty', 'Counted, not guessed: how many enemies stand on the field in each part, how skilled they are, how hard they hit and how many lives they have, set against the totems and golden apples you carry; then goals, guards, flights and clocks. The harder half of an episode decides its word: gentle, steady, demanding, hard or relentless.');
    P('Play time', 'The time it takes to read the dialogue, to watch the scenes and to reach the goals, once, without looking around for long. The first try is often slower.');
    P('Views and likes', `As listed by Return YouTube Dislike on ${date(VIDEOS.asOf)}. Lengths come from SponsorBlock; where it says about, from notes or the transcript. What is not known is left out.`);
    sh.foot(folio(sh.i));
  }
  function colophonPage(sh, b) {
    const x = sh.x0; let y = sh.para('This book is set in Literata, a typeface for long reading by TypeTogether, published under the SIL Open Font License.', x, 980, sh.w, T(36), 52, BLACK);
    y = sh.para('The names of the arcs follow the Unstable Universe wiki, whose text is shared under CC BY-SA. The plates are views from the game.', x, y + 84, sh.w, T(36), 52, BLACK);
    y = sh.para('The series belongs to the people who make it. Watch it on their channels.', x, y + 84, sh.w, T(36), 52, BLACK); sh.rule(x, 1560, 150, 3, b.V.ink); sh.text('Unstable: the story mode fan game', x, 1640, T(38), BLACK);
  }

  // ------------------------------------------------------------------------------------------------------------ the book of duels
  const NF = 999, STEPS = { totems: [0, 1, 2, 3, 4, 5, 6, 8, 10, 15, 20], gaps: [0, 2, 4, 6, 8, 12, 16, 24, 32, 64], boxes: [0, 1, 2, 3, 4, 5, 6, 8, 10, NF], webs: [0, 8, 16, 32, 64], rockets: [0, 2, 4, 8, 16, 32], orbitals: [0, 1, 2, 3, 5, 10, NF] };
  const SEG = { weapon: [['own', 'Their own'], ['sword', 'Sword'], ['mace', 'Mace'], ['archer', 'Bow'], ['cart', 'Carts']], skill: [['own', 'Their own'], ['lt4', 'Easy'], ['ht3', 'Medium'], ['ht2', 'Hard'], ['ht1', 'Best']], cobwebs: [['own', 'Their own'], ['on', 'All'], ['off', 'None']], dmg: [[0.5, 'Half'], [0.75, 'Three quarters'], [1, 'Full'], [1.25, 'A quarter more']], onoff: [[true, 'Yes'], [false, 'No']], turns: [[0, 'All at once'], [3, 'Three'], [2, 'Two'], [1, 'One by one']], rounds: [[1, 'One'], [2, 'Two'], [3, 'Three'], [5, 'Five']] };
  const PRE = { foe: { 'Their own': { own: true }, Light: { own: false, totems: 1, gaps: 4, boxes: 0 }, Geared: { own: false, totems: 3, gaps: 8, boxes: 1 }, Stacked: { own: false, totems: 5, gaps: 16, boxes: 3 } }, me: { Light: { totems: 1, gaps: 4, boxes: 0, webs: 0, rockets: 2, orbitals: 0 }, Geared: { totems: 3, gaps: 12, boxes: 2, webs: 32, rockets: 8, orbitals: 0 }, Stacked: { totems: 6, gaps: 24, boxes: 5, webs: 64, rockets: 16, orbitals: 3 } } };
  const DMAX = 12, TIER = { lt5: 1, ht5: 1, lt4: 1, ht4: 2, lt3: 2, ht3: 3, lt2: 4, ht2: 4, lt1: 4, ht1: 5 };
  let own = null; const duelCfg = () => (A.duelCfg && get(() => A.duelCfg(), null)) || own || (own = { foes: { NULL: 1 }, foe: Object.assign({ weapon: 'own', skill: 'own', webs: 'own', dmg: 1, speed: false }, PRE.foe.Geared, { own: true }), me: Object.assign({ mace: true, speed: false }, PRE.me.Geared), wear: true, turns: 0, rounds: 2 });
  const fighters = () => get(() => A.duels(), []).map(d => Object.assign({}, d, { name: typo(d.name || d.label || d.key), open: d.open !== false }));
  const chosen = () => { const c = duelCfg(), L = []; for (const d of fighters()) if (d.open && c.foes[d.key]) L.push([d, c.foes[d.key]]); return L; };
  const chosenN = () => chosen().reduce((a, q) => a + q[1], 0);
  const against = () => { const a = chosen().map(([d, n]) => (n > 1 ? word(n) + ' \u00d7 ' : d.k ? (/^[AEIOU]/.test(d.name) ? 'an ' : 'a ') : '') + d.name); return listing(a); };
  // the fighters by class: five levels, inside each by armor. A level begins on a left page and fills as many as it needs
  const CLASSES = [null, ['Beginners', 'No totem and two golden apples'], ['Easy', 'One totem, four golden apples'], ['Medium', 'Two totems, eight golden apples'], ['Hard', 'Four totems, twelve golden apples, a restock'], ['Masters', 'Six totems, sixteen golden apples, two restocks']], GEARH = { netherite: 'In netherite', diamond: 'In diamond', iron: 'In iron', none: 'Without real armor' }, DROW = 100, DHEAD = 84;
  function duelBook(V) {
    const b = { V, eps: [], made: [], at: {}, P: [duelTitle] }, F = fighters(); b.P.push(sh => tonightPage(sh, b), sh => posterPage(sh, b), sh => duelIndex(sh, b), sh => recordPage(sh, b));
    for (let lv = 5; lv; lv--) {   // four in a row; four rows on a left page, three on a right one, where the button is
      const L = F.filter(q => q.lv === lv).sort((p, q) => (q.open ? 1 : 0) - (p.open ? 1 : 0)), pages = []; for (let i = 0, k = 0, half = 0; i < L.length || k % 2; k++) { const rest = L.length - i; if (k % 2 === 0) half = rest < 28 ? Math.min(16, Math.ceil(rest / 8) * 4) : 16; const n = k % 2 ? 12 : half; pages.push(L.slice(i, i + n).map(d => d.key)); i += n; }
      b.at['lv' + lv] = b.P.length; pages.forEach((K, k) => b.P.push(sh => { foesPage(sh, b, lv, K, k); ahead([].concat(...pages.slice(k + 1 + (k + 1) % 2 - 1, k + 4)).map(q => F.find(z => z.key === q))); }));
    }
    b.at.gear = b.P.length; b.P.push(sh => gearPage(sh, 'me'), sh => gearPage(sh, 'foe'), rulesPage, matchPage); return b;
  }
  // ---------- pictures of fighters ----------
  const art = new Map(), artOf = (k, fn) => { let v = art.get(k); if (art.has(k)) art.delete(k); else { v = usable(get(fn, null)); if (art.size > 150) art.delete(art.keys().next().value); } art.set(k, v); return v; }, body9 = c => { if (!usable(c) || c.width < 100) return c; const o = document.createElement('canvas'); o.width = 64; o.height = 128; o.getContext('2d', { willReadFrequently: true }).drawImage(c, 60, 32, 64, 128, 0, 0, 64, 128); return o; };   // out of the doll of the kit book: 46 x 42 dots of 4, the body at 15, 8
  const trim9 = c => { if (!usable(c)) return c; const g = c.getContext('2d'), D9 = g.getImageData(0, 0, c.width, c.height).data; let l = c.width, r = 0, t = c.height, b = 0; for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (D9[(y * c.width + x) * 4 + 3] > 20) { if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y; } if (r <= l) return c; const o = document.createElement('canvas'); o.width = r - l + 2; o.height = b - t + 2; o.getContext('2d', { willReadFrequently: true }).drawImage(c, -l, -t); o.mid = (c.width > 100 ? 23 * 4 : c.width / 2) - l; return o; };
  const faceOf = d => artOf('f' + (d.fig || d.key), () => d.fig ? (A.face || A.figure)(d.fig) : body9(A.duelArt(d.key))), fullOf = d => artOf('d' + d.key + duelCfg().foe.weapon, () => trim9(A.duelArt ? A.duelArt(d.key) : A.figure(d.fig))), meOf = () => trim9(usable(get(() => A.duelMe(), null)) || usable(get(() => A.portrait('wemmbu'), null)));
  // the faces of the pages that come next, one at a time while there is nothing else to do
  let line9 = [], busy9 = false; const later9 = fn => window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 160), ahead = K => { line9 = K.filter(d => d && !art.has('f' + (d.fig || d.key))).slice(0, 90); if (!busy9 && line9.length) { busy9 = true; later9(step9); } }; const step9 = () => { const d = line9.shift(); if (d) faceOf(d); if (line9.length) later9(step9); else busy9 = false; };
  const dark9 = new WeakMap(), shade = c => { let o = dark9.get(c); if (!o) { o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#2a1f18'; g.fillRect(0, 0, o.width, o.height); dark9.set(c, o); } return o; };
  // somebody on a ground of their own colour. cut: from the hips up, flip: looking to the left, dim: nobody has met them yet
  function putFighter(sh, fig, x, y, w, h, o) {
    o = o || {}; sh.add(x - 3, y - 3, w + 6, h + 6, (g, on) => {
      const t = o.tint || sh.ac; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, rgba(t, o.dim ? .05 : .08)); gr.addColorStop(1, rgba(t, o.dim ? .12 : .3)); g.fillStyle = gr; g.fillRect(x, y, w, h);
      if (!o.dim && o.rays) { g.fillStyle = rgba(t, .07); const cx = x + w * (o.flip ? .4 : .6), cy = y + h * .42, R = Math.hypot(w, h); for (let a = 0; a < 16; a += 2) { g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, (a - .5) * Math.PI / 8, (a + .5) * Math.PI / 8); g.fill(); } }
      if (fig) {
        const fw = fig.width, fh = fig.height * (o.cut || 1), m = (o.cut ? .06 : .07) * h, px = fig.height > 64 ? 4 : 1; let k = Math.min((w - m * 1.2) / fw * (o.big || 1), (h - m * 1.6) / fh); if (k * px > 2) k = Math.floor(k * px) / px; const a = fw * k, c = fh * k, X = Math.round(o.big && fig.mid ? x + w / 2 - fig.mid * k : x + (w - a) / 2), Y = Math.round(y + h - c - (o.cut ? 0 : m * .8));
        if (!o.cut) { g.save(); const s = g.createRadialGradient(0, 0, 0, 0, 0, a * .5); s.addColorStop(0, ink(.42)); s.addColorStop(1, ink(0)); g.translate(x + w / 2, Y + c); g.scale(1, .11); g.fillStyle = s; g.fillRect(-a, -a, a * 2, a * 2); g.restore(); }
        g.imageSmoothingEnabled = false; if (o.dim) { g.globalAlpha = .4; fig = shade(fig); } g.translate(o.flip ? 2 * x + w : 0, 0); g.scale(o.flip ? -1 : 1, 1); g.drawImage(fig, 0, 0, fig.width, fh, X, Y, a, c);
      } g.restore(); g.strokeStyle = o.on ? sh.ac : ink(on ? .7 : .38); g.lineWidth = o.on ? 7 : 2; const q = o.on ? 3.5 : 1; g.strokeRect(x + q, y + q, w - 2 * q, h - 2 * q);
    });
  }
  // a seal of red wax, pressed on whoever has been beaten: the crossed blades, and how often
  function seal(sh, x, y, r, n) {
    sh.add(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6, g => {
      g.save(); g.translate(x, y); g.rotate(-.18); g.fillStyle = 'rgba(40,8,6,.28)'; g.beginPath(); g.arc(2, 4, r * 1.06, 0, 7); g.fill(); g.fillStyle = '#8e1f1b'; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, q = r * (1.02 + .05 * Math.sin(a * 5 + x) + .035 * Math.sin(a * 9 + y)); i ? g.lineTo(Math.cos(a) * q, Math.sin(a) * q) : g.moveTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill();
      const s = g.createRadialGradient(-r * .3, -r * .35, r * .1, 0, 0, r); s.addColorStop(0, 'rgba(255,170,150,.5)'); s.addColorStop(.5, 'rgba(255,120,100,.06)'); s.addColorStop(1, 'rgba(50,0,0,.3)'); g.fillStyle = s; g.fill(); g.strokeStyle = 'rgba(60,4,4,.55)'; g.lineWidth = r * .07; g.beginPath(); g.arc(0, 0, r * .74, 0, 7); g.stroke();
      g.strokeStyle = '#f3cdbd'; g.lineCap = 'round'; g.lineWidth = r * .13; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(-q * r * .42, r * .42); g.lineTo(q * r * .42, -r * .42); g.stroke(); g.beginPath(); g.moveTo(-q * r * .5, r * .12); g.lineTo(-q * r * .12, r * .5); g.stroke(); } g.restore();
    }); if (n > 1) { const z = Math.max(30, r * .8), t = '\u00d7' + n, f = Tb(z), w = wid(t, f); sh.add(x - r * 1.2 - w - 10, y - z, w + 20, z * 2.2, g => { g.save(); g.font = f; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.lineWidth = z * .26; g.strokeStyle = '#fbf1e0'; g.strokeText(t, x - r * 1.2 - w, y + r * .55); g.fillStyle = '#7a1512'; g.fillText(t, x - r * 1.2 - w, y + r * .55); g.restore(); }); }
  }
  const LVC = ['', '#35521c', '#123f50', '#6b3d06', '#751d06', '#3f0f4e'], armsOf = d => typo(d.wn || String(d.tag || '').split(', ')[1] || String(d.tag || '')).replace(/^crossbow and TNT minecarts$/, 'TNT carts'), Cap = s => s ? s[0].toUpperCase() + s.slice(1) : '';
  // who is it tonight? The same one all day long, about as strong as those you have beaten; and whoever has beaten you most often
  const dayNo = () => { const n = new Date(); return Math.floor((n.getTime() - n.getTimezoneOffset() * 6e4) / 864e5); };
  function tonight() {
    const F = fighters().filter(d => d.open), won = F.filter(d => d.w), top = Math.min(5, Math.max(1, ...won.map(d => d.lv)) + (won.length > 2 ? 1 : 0)), L = F.filter(d => d.lv === top || d.lv === top - 1).sort((p, q) => p.key < q.key ? -1 : 1), d0 = dayNo(), star = L.length ? L[(d0 * 7919) % L.length] : F[0];
    const rival = F.filter(d => (d.l || 0) > (d.w || 0) && d !== star).sort((p, q) => (q.l - (q.w || 0)) - (p.l - (p.w || 0)))[0], rest = F.filter(d => !d.w && d !== star && d !== rival && d.lv <= top), next = rest.length ? rest[(d0 * 31 + 7) % rest.length] : F.filter(d => d !== star && d !== rival)[0]; return { star, rival, next };
  }
  function tonightPage(sh, b) {
    const x = sh.x0, r = sh.x1, { star, rival, next } = tonight(), pick = (d, X, Y, w, h, fn) => sh.region({ x: X, y: Y, w, h, act: 'duel', data: { only: d.key }, label: `Fight ${d.name}. ${typo(d.about || '')}` }, fn); sh.text('Tonight', x, 206, D(96), sh.ac); sh.text(WEEK[new Date().getDay()], r, 206, Di(48), SOFT, { al: 'r' }); sh.rule(x, 246, sh.w, 2); if (!star) { sh.para('Nobody is here yet. Play the first chapters.', x, 340, sh.w, T(40), 56, SOFT); return; }
    pick(star, x, 290, sh.w, 690, () => { putFighter(sh, fullOf(star), x, 290, 520, 690, { rays: 1, tint: LVC[star.lv] }); const X = x + 572, w = sh.w - 572; sh.text('The challenger of the day', X, 346, Ti(37), SOFT); let y = sh.para(star.name, X, 432, w, D(wid(star.name, D(84)) < w ? 84 : wid(star.name, D(62)) < w ? 62 : 46), 78, LVC[star.lv]) + 66; sh.text(`${CLASSES[star.lv][0]}, ${armsOf(star)}`, X, y, T(37), BLACK); y = sh.para(typo(star.about || ''), X, y + 74, w, T(36), 50, SOFT, { max: 5 }) + 78; sh.text(star.w || star.l ? `${star.w || 0} won, ${star.l || 0} lost` : 'You have never fought', X, y, Ti(36), BLACK); sh.text('Accept the challenge', X, 930, Tb(42), LVC[star.lv], { ul: 'link' }); if (star.w) seal(sh, x + 452, 916, 42, star.w); });
    const small = (d, X, head, line) => { if (!d) return; const w = (sh.w - 40) / 2; pick(d, X, 1030, w, 560, () => { putFighter(sh, fullOf(d), X, 1030, w, 340, { rays: 1, tint: LVC[d.lv] }); sh.text(head, X, 1424, Ti(34), SOFT); sh.text(clip(d.name, D(52), w), X, 1486, D(52), LVC[d.lv], { ul: 'hover' }); sh.para(line, X, 1540, w, T(34), 44, BLACK, { max: 2 }); if (d.w) seal(sh, X + w - 52, 1318, 34, d.w); }); };
    small(rival || next, x, rival ? 'Your rival' : 'Not beaten yet', rival ? `Has beaten you ${rival.l === 1 ? 'once' : word(rival.l) + ' times'}. Time to change that.` : `${CLASSES[next.lv][0]}, ${armsOf(next)}`); if (rival && next) small(next, x + (sh.w + 40) / 2, 'Not beaten yet', `${CLASSES[next.lv][0]}, ${armsOf(next)}`); else sh.para('Lose a few times against the same one, and they become your rival. They will be waiting here.', x + (sh.w + 40) / 2, 1130, (sh.w - 40) / 2, Ti(38), 54, SOFT);
    linkTo(sh, 'Surprise me', x, 1690, { random: true, go: 1 }, 'duel'); linkTo(sh, 'All opponents', r - Math.ceil(wid('All opponents', T(37))), 1690, { index: 3 }); sh.foot(folio(sh.i), 'Duels');
  }
  const WEEK = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
  // the poster: you on one side, them on the other
  function posterPage(sh, b) {
    const x = sh.x0, r = sh.x1, L = chosen(), n = chosenN(), me = typo(get(() => A.duelMeName(), 'You') || 'You'); if (!n) { sh.text('The poster', x, 206, D(96), sh.ac); sh.rule(x, 246, sh.w, 2); sh.para('Choose somebody on the left or among all opponents, and the fight is announced here.', x, 350, sh.w - 100, T(40), 56, SOFT); putFighter(sh, meOf(), x, 520, 520, 760, { rays: 1 }); sh.foot(folio(sh.i)); return; }
    const one = L.length === 1, d = L[0][0], t = LVC[d.lv], H9 = 640, w2 = (sh.w - 24) / 2, X2 = x + w2 + 24, mc = '#1d2c56'; sh.text(one ? 'You against' : 'You against ' + word(n), x + sh.w / 2, 176, Di(50), SOFT, { al: 'c' }); const nm = one ? d.name + (L[0][1] > 1 ? ' \u00d7 ' + L[0][1] : '') : clip(L.map(q => q[0].name).join(', '), D(60), sh.w), z = one ? [120, 100, 84, 66, 52].find(k => wid(nm, D(k)) < sh.w) || 48 : 60; sh.text(nm, x + sh.w / 2, 290, D(z), t, { al: 'c' }); sh.rule(x, 330, sh.w, 3, t);
    putFighter(sh, meOf(), x, 366, w2, H9, { rays: 1, tint: mc, big: 1.25 });
    if (one) { putFighter(sh, fullOf(d), X2, 366, w2, H9, { rays: 1, flip: 1, tint: t, big: 1.25 }); if (d.w) seal(sh, r - 70, 366 + H9 - 70, 50, d.w); }
    else { const k = Math.min(L.length, 6), cols = k > 2 ? 2 : 1, rows = Math.ceil(k / cols), cw = (w2 - (cols - 1) * 14) / cols, ch = (H9 - (rows - 1) * 14) / rows; L.slice(0, 6).forEach(([q, m], i) => { const X = X2 + (i % cols) * (cw + 14), Y = 366 + Math.floor(i / cols) * (ch + 14); sh.region({ x: X, y: Y, w: cw, h: ch, act: 'duel', data: { foe: q.key, step: -1 }, label: `Send ${q.name} away` }, () => { putFighter(sh, fullOf(q), X, Y, cw, ch, { flip: 1, tint: LVC[q.lv] }); if (m > 1) sh.text('\u00d7' + m, X + 18, Y + 52, Tb(40), LVC[q.lv]); }); }); }
    sh.add(x + sh.w / 2 - 80, 366 + H9 / 2 - 80, 160, 160, g => { const X = x + sh.w / 2, Y = 366 + H9 / 2; g.save(); g.translate(X, Y); g.fillStyle = '#fbf5e8'; g.beginPath(); g.arc(0, 0, 66, 0, 7); g.fill(); g.strokeStyle = t; g.lineWidth = 5; g.stroke(); g.lineCap = 'round'; for (const q of [-1, 1]) { g.lineWidth = 9; g.beginPath(); g.moveTo(-q * 30, 30); g.lineTo(q * 34, -34); g.stroke(); g.lineWidth = 7; g.beginPath(); g.moveTo(-q * 38, 8); g.lineTo(-q * 8, 38); g.stroke(); } g.restore(); });
    // measured against each other, line by line
    const c = duelCfg(), f = c.foe, m = c.me, own9 = f.own, LV9 = L.map(q => q[0].lv), rng = a => { const v = LV9.map(l => a[l]), p = Math.min(...v), q = Math.max(...v); return p === q ? String(p) : `${p} to ${q}`; }, val = v => v >= NF ? 'Endless' : v ? String(v) : 'None', cx = x + sh.w / 2; let y = 366 + H9 + 64;
    sh.text(clip(me, D(48), w2 - 20), x, y, D(48), mc); { const q = one ? CLASSES[d.lv][0] : `${Word(n)} of them`; sh.text(q, r, y, D(48), t, { al: 'r' }); } y += 22;
    const tape = (a, l, b9) => { sh.rule(x, y, sh.w, 1.5, ink(.16)); y += 54; sh.text(clip(a, Tb(40), 420), x, y, Tb(40), BLACK); sh.text(l, cx, y, Ti(35), SOFT, { al: 'c' }); sh.text(clip(b9, Tb(40), 420), r, y, Tb(40), BLACK, { al: 'r' }); y += 18; };
    tape(m.mace ? 'Mace' : m.axe ? 'Axe' : 'Sword', 'Weapon', one ? Cap(f.weapon === 'own' ? armsOf(d) : (SEG.weapon.find(q => q[0] === f.weapon) || ['', ''])[1]) : f.weapon === 'own' ? 'Their own' : (SEG.weapon.find(q => q[0] === f.weapon) || ['', ''])[1]); tape(val(m.totems), 'Totems', own9 ? rng([0, 0, 1, 2, 4, 6]).replace(/^0$/, 'None') : val(f.totems)); tape(val(m.gaps), 'Golden apples', own9 ? rng([0, 2, 4, 8, 12, 16]) : val(f.gaps)); if (one) tape(String(d.w || 0), 'Fights won', String(d.l || 0));
    sh.text(c.rounds === 1 ? 'One round decides.' : `First to ${word(c.rounds)} wins.`, x, 1504, Ti(36), SOFT); { let X = r; for (const [t9, k] of [['Terms', 2], ['Their kit', 1], ['Your kit', 0]]) { const w9 = Math.ceil(wid(t9, T(37))); X -= w9; linkTo(sh, t9, X, 1504, { index: b.at.gear + k }); X -= 44; } if (one && n < DMAX) { const t9 = 'One more', w9 = Math.ceil(wid(t9, T(37))); linkTo(sh, t9, X - w9, 1504, { foe: d.key, step: 1 }, 'duel'); } } beginButton(sh, 1562); sh.foot(folio(sh.i));
  }
  const linkTo = (sh, t, x, y, d, act) => sh.region({ x: x - 14, y: y - 50, w: Math.ceil(wid(t, T(37))) + 28, h: 76, act: act || 'goto', data: d, label: t, kind: 'link' }, () => sh.text(t, x, y, T(37), sh.ac, { ul: 'link' }));
  function duelIndex(sh, b) {
    const x = sh.x0, r = sh.x1, F = fighters(), seen = new Set(); sh.text('Opponents', x, 206, D(96), sh.ac); sh.rule(x, 246, sh.w, 2); let y = 284;
    for (let lv = 5; lv; lv--) {
      const L = F.filter(d => d.lv === lv), o = L.filter(d => d.open).length, won = L.filter(d => d.w).length, Y = y, S = L.filter(d => d.open).concat(L).slice(0, 40), P = []; for (let k = 0; k < S.length * 2 && P.length < 3; k++) { const d = S[(dayNo() + (k < S.length ? k * 5 : k)) % S.length]; if (!seen.has(d.fig || d.key)) { P.push(d); seen.add(d.fig || d.key); } }
      sh.region({ x: x - 14, y: Y, w: sh.w + 28, h: 232, act: 'goto', data: { index: b.at['lv' + lv] }, label: `${CLASSES[lv][0]}, ${won} of ${L.length} beaten` }, () => {
        P.forEach((d, k) => putFighter(sh, faceOf(d), x + k * 113, Y + 14, 106, 190, { cut: .5, big: 1.72, tint: LVC[lv], dim: !d.open })); const X = x + 366; sh.text(CLASSES[lv][0], X, Y + 66, D(58), LVC[lv], { ul: 'hover' }); sh.text(CLASSES[lv][1], X, Y + 114, Ti(32), SOFT);
        sh.add(X - 2, Y + 142, r - X + 4, 22, g => { g.fillStyle = ink(.12); rr(g, X, Y + 146, r - X, 12, 6); g.fill(); if (won) { g.fillStyle = LVC[lv]; rr(g, X, Y + 146, Math.max(12, (r - X) * won / L.length), 12, 6); g.fill(); } }); sh.text(won ? `${won} of ${L.length} beaten` : `${o} waiting`, X, Y + 198, T(34), BLACK); if (o < L.length) sh.text(`${L.length - o} still locked`, r, Y + 198, Ti(32), SOFT, { al: 'r' });
      }); y += 250; }
    y += 30; linkTo(sh, 'Fight a friend', x, y + 30, {}, 'friend'); linkTo(sh, 'Pack in the kit book', x + 330, y + 30, {}, 'kitbook'); const n = F.filter(d => !d.open).length; if (n && A.duelUnlock) linkTo(sh, 'Unlock everybody', r - Math.ceil(wid('Unlock everybody', T(37))), y + 30, { unlock: true }, 'duel'); ahead([].concat(...[5, 4, 3, 2, 1].map(lv => F.filter(d => d.lv === lv).sort((p, q) => (q.open ? 1 : 0) - (p.open ? 1 : 0)).slice(0, 18)))); if (n) sh.text(`${Word(n)} more join as you play the chapters they appear in.`, x, y + 100, Ti(35), SOFT); sh.foot(folio(sh.i), 'Duels');
  }
  // what you have done so far: the wall of seals
  function recordPage(sh, b) {
    const x = sh.x0, r = sh.x1, F = fighters(), W9 = F.filter(d => d.w).sort((p, q) => q.lv - p.lv || q.w - p.w), won = F.reduce((s, d) => s + (d.w || 0), 0), lost = F.reduce((s, d) => s + (d.l || 0), 0); sh.text('Your seals', x, 206, D(96), sh.ac); sh.text(`${W9.length} of ${F.length}`, r, 206, D(56), BLACK, { al: 'r' }); sh.rule(x, 246, sh.w, 2);
    const cw = (sh.w - 4 * 20) / 5, slot = i => { const X = x + (i % 5) * (cw + 20), Y = 366 + Math.floor(i / 5) * 292; sh.add(X, Y, cw, 210, g => { g.save(); g.fillStyle = ink(.035); g.fillRect(X, Y, cw, 210); g.strokeStyle = ink(.2); g.lineWidth = 2.5; g.setLineDash([10, 10]); g.beginPath(); g.arc(X + cw / 2, Y + 105, 44, 0, 7); g.stroke(); g.restore(); }); };
    if (!W9.length) { sh.para('Whoever you beat leaves a seal of red wax here. The first one is waiting on the page called Tonight.', x, 312, sh.w - 60, T(38), 52, SOFT); for (let i = 5; i < 20; i++) slot(i); }
    else { sh.text(`${group(won)} ${pl(won, 'fight')} won, ${group(lost)} lost`, x, 316, T(38), BLACK); for (let i = W9.length; i < 20; i++) slot(i); W9.slice(0, 20).forEach((d, i) => { const X = x + (i % 5) * (cw + 20), Y = 366 + Math.floor(i / 5) * 292; sh.region({ x: X, y: Y, w: cw, h: 278, act: 'duel', data: { only: d.key }, label: `Fight ${d.name} again. ${d.w} won, ${d.l || 0} lost` }, () => { putFighter(sh, faceOf(d), X, Y, cw, 210, { cut: .62, tint: LVC[d.lv] }); seal(sh, X + cw - 38, Y + 174, 27, d.w); sh.text(clip(d.name, T(31), cw), X, Y + 252, T(31), BLACK, { ul: 'hover' }); }); }); if (W9.length > 20) sh.text(`and ${group(W9.length - 20)} more`, r, 1570, Ti(36), SOFT, { al: 'r' }); }
    sh.foot(folio(sh.i));
  }
  // one fighter in the catalogue: the picture is the button
  const CW = 266, CH = 322;
  function foeCard(sh, d, X, Y) {
    const c = duelCfg(), q = c.foes[d.key] || 0, w = (sh.w - 72) / 4, h = 226, t = LVC[d.lv]; if (!d.open) { putFighter(sh, faceOf(d), X, Y, w, h, { cut: .62, dim: 1 }); sh.add(X + w / 2 - 40, Y + 70, 80, 90, g => lock(g, X + w / 2, Y + 118, 52, ink(.42))); sh.text(clip(d.name, T(37), w + 4), X, Y + h + 43, T(37), PALE); sh.text(clip(typo(d.lock || 'Later in the story').replace('Unlocks with ', '').replace('episode ', 'ep. '), Ti(31), w + 10), X, Y + h + 80, Ti(31), PALE); return; }
    sh.region({ x: X - 4, y: Y - 4, w: w + 8, h: h + 86, act: 'duel', data: { foe: d.key, toggle: true }, label: `${d.name}${q ? `, ${q} chosen` : ''}. ${typo(d.about || '')}` }, () => { putFighter(sh, faceOf(d), X, Y, w, h, { cut: .62, tint: t, on: q > 0 }); if (d.w) seal(sh, X + w - 40, Y + h - 40, 27, d.w); if (q) sh.add(X, Y, 90, 70, g => { g.fillStyle = sh.ac; g.fillRect(X, Y, q > 1 ? 78 : 58, 56); g.fillStyle = '#fbf5e8'; g.font = Tb(38); g.textAlign = 'left'; g.fillText(q > 1 ? '\u00d7' + q : '\u2713', X + 12, Y + 42); }); const f = q ? Tb(37) : T(37); sh.text(clip(d.name, f, w + 4), X, Y + h + 43, f, q ? sh.ac : BLACK, { ul: 'hover' }); sh.text(clip(Cap(armsOf(d)), Ti(31), w + 10), X, Y + h + 80, Ti(31), SOFT); });
  }
  function beginButton(sh, y) { if (chosenN()) sh.button(sh.x0, y, sh.w, 128, 'Begin the duel', clip('You against ' + against(), Ti(34), sh.w - 88), { act: 'fight', label: 'Begin the duel against ' + against() }); }
  function foesPage(sh, b, lv, K, k) {
    const x = sh.x0, F = fighters(), left = k % 2 === 0, n = chosenN(); if (left) { sh.text(CLASSES[lv][0], x, 206, D(k ? 60 : 88), LVC[lv]); linkTo(sh, 'All classes', sh.x1 - Math.ceil(wid('All classes', T(37))), 200, { index: 3 }); } else { sh.text(n ? `${Word(n)} chosen` : CLASSES[lv][1], x, 206, n ? D(52) : Ti(37), n ? BLACK : SOFT); if (n) linkTo(sh, 'To the poster', sh.x1 - Math.ceil(wid('To the poster', T(37))), 200, { index: 2 }); } sh.rule(x, 246, sh.w, 2);
    const w = (sh.w - 72) / 4; K.forEach((key, i) => { const d = F.find(z => z.key === key); if (d) foeCard(sh, d, x + (i % 4) * (w + 24), 284 + Math.floor(i / 4) * 340); }); if (!left) beginButton(sh, 1562); sh.foot(folio(sh.i), left ? 'Duels' : '');
  }
  function duelTitle(sh) {
    const x = sh.x0, { star } = tonight(), F = fighters(), won = F.filter(d => d.w).length; sh.text('Duels', x - 7, 420, D(230), sh.ac); sh.para('Three hundred fighters, and every one of them wants to see what you can do.', x, 530, 1000, Di(56), 70, BLACK, { bal: true });
    const w = (sh.w - 24) / 2; putFighter(sh, meOf(), x, 720, w, 760, { rays: 1, tint: '#3d4c70' }); if (star) putFighter(sh, fullOf(star), x + w + 24, 720, w, 760, { rays: 1, flip: 1, tint: LVC[star.lv] }); sh.rule(x, 1560, 150, 3, sh.ac); sh.text(won ? `You have beaten ${won} of ${F.length}` : 'Unstable: the story mode fan game', x, 1640, T(38), BLACK);
  }
  const cross = (g, x, y, r, plus, col) => { g.strokeStyle = col; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x - r * 0.42, y); g.lineTo(x + r * 0.42, y); if (plus) { g.moveTo(x, y - r * 0.42); g.lineTo(x, y + r * 0.42); } g.stroke(); };
  function stepper(sh, y, val, less, more, name, d) {                         // right-aligned: circle, number, circle
    const r = sh.x1, B = (X, plus, on) => { const dr = () => sh.add(X - 30, y - 42, 60, 60, g => cross(g, X, y - 12, 25, plus, on ? sh.ac : PALE)); if (on) sh.region({ x: X - 42, y: y - 54, w: 84, h: 84, act: 'duel', data: Object.assign({ step: plus ? 1 : -1 }, d), label: (plus ? 'One more: ' : 'One less: ') + name, kind: 'step' }, dr); else dr(); };
    B(r - 172, false, less); sh.text(val >= NF ? '\u221e' : val, r - 100, y, val === 'own' ? Ti(36) : T(42), val ? BLACK : SOFT, { al: 'c' }); B(r - 28, true, more);
  }
  function choice(sh, y, label, opts, cur, d) {                                // a row of words, the chosen one framed
    const x = sh.x0; sh.text(label, x, y, T(38), BLACK); const f = v => cur === v ? Tb(36) : T(36), ws = opts.map(o => Math.ceil(wid(o[1], f(o[0]))) + 44), tot = ws.reduce((a, b) => a + b + 6, -6), one = tot < sh.w - wid(label, T(38)) - 40; let cx = one ? sh.x1 - tot + 8 : x - 20; const Y = one ? y : y + 78;
    opts.forEach(([v, t], i) => { const on = cur === v, X = cx; sh.region({ x: X, y: Y - 52, w: ws[i], h: 78, act: 'duel', data: Object.assign({ v }, d), label: `${label}: ${t}${on ? ', chosen' : ''}`, kind: 'choice', pressed: on }, () => { if (on) sh.add(X, Y - 52, ws[i], 78, g => { g.strokeStyle = sh.ac; g.lineWidth = 3; rr(g, X + 2, Y - 45, ws[i] - 4, 64, 7); g.stroke(); }); sh.text(t, X + 22, Y, f(v), on ? sh.ac : BLACK, { ul: 'hover' }); }); cx += ws[i] + 6; }); return one ? y : Y;
  }
  function gearPage(sh, who) {
    const c = duelCfg(), o = c[who], me = who === 'me', x = sh.x0; sh.text(me ? 'What you carry' : 'What they carry', x, 206, D(76), sh.ac); sh.rule(x, 246, sh.w, 2); linkTo(sh, 'Kit book', sh.x1 - Math.ceil(wid('Kit book', T(37))), 200, {}, 'kitbook');
    let y = choice(sh, 324, 'In short', Object.keys(PRE[who]).map(k => [k, k]), Object.keys(PRE[who]).find(k => Object.keys(PRE[who][k]).every(q => o[q] === PRE[who][k][q])), { who, preset: true }) + 104;
    const st = (k, l) => { const V = STEPS[k], i = V.indexOf(o[k]); sh.text(l, x, y, T(38), BLACK); stepper(sh, y, !me && o.own ? 'own' : o[k], i > 0, i < V.length - 1, l, { who, key: k }); y += 96; };
    st('totems', 'Totems of undying'); st('gaps', 'Golden apples'); st('boxes', 'Restocks'); y = sh.para(me ? 'A restock refills everything and repairs your armor. Any hit stops it.' : 'A restock refills their totems and apples and repairs their armor. Hit them to stop it.', x, y - 38, sh.w - 220, Ti(32), 42, SOFT) + 92;
    if (me) { st('orbitals', 'Orbital strikes'); st('webs', 'Cobwebs'); st('rockets', 'Fireworks'); y = choice(sh, y, 'Mace', SEG.onoff, o.mace, { who, key: 'mace' }) + 96; choice(sh, y, 'Speed II', SEG.onoff, !!o.speed, { who, key: 'speed' }); }
    else { y = choice(sh, y, 'Weapon', SEG.weapon, o.weapon, { who, key: 'weapon' }) + 96; y = choice(sh, y, 'Skill', SEG.skill, o.skill, { who, key: 'skill' }) + 96; y = choice(sh, y, 'Cobwebs', SEG.cobwebs, o.webs, { who, key: 'webs' }) + 96; y = choice(sh, y, 'Damage', SEG.dmg, o.dmg, { who, key: 'dmg' }) + 96; choice(sh, y, 'Speed II', SEG.onoff, !!o.speed, { who, key: 'speed' }); }
    sh.foot(folio(sh.i), me ? 'Duels' : '');
  }
  function rulesPage(sh) {
    const c = duelCfg(), x = sh.x0; sh.text('The terms', x, 206, D(76), sh.ac); sh.rule(x, 246, sh.w, 2); let y = 330; const note = t => { y = sh.para(t, x, y + 60, sh.w - 120, Ti(33), 44, SOFT) + 120; };
    y = choice(sh, y, 'Rounds to win', SEG.rounds, c.rounds, { key: 'rounds' }); note('Whoever wins that many rounds first has won the duel.');
    y = choice(sh, y, 'Armor wears out', SEG.onoff, c.wear, { key: 'wear' }); note('Yours and theirs. Only a restock repairs it, broken pieces too.');
    y = choice(sh, y, 'A group attacks', SEG.turns, c.turns, { key: 'turns' }); note('With more than one opponent: how many may come at you at the same time.');
    sh.region({ x: x - 14, y: y - 48, w: Math.ceil(wid('Set everything back', T(37))) + 28, h: 72, act: 'duel', data: { reset: true }, label: 'Set everything back', kind: 'link' }, () => sh.text('Set everything back', x, y, T(37), sh.ac, { ul: 'link' })); sh.foot(folio(sh.i), 'Duels');
  }
  function matchPage(sh) {
    const c = duelCfg(), x = sh.x0, n = chosenN(), S = get(() => A.stats(), {}) || {}; sh.text('The match', x, 206, D(76), sh.ac); sh.rule(x, 246, sh.w, 2);
    let y = sh.para(n ? 'You against ' + against() : 'Nobody chosen yet', x, 350, sh.w, D(56), 70, n ? BLACK : SOFT, { bal: true, max: 5 });
    if (n) { const f = c.foe, m = c.me, k = (o, me) => listing([`${o.totems >= NF ? 'endless' : o.totems || 'no'} ${pl(o.totems, 'totem')}`, `${o.gaps || 'no'} golden ${pl(o.gaps, 'apple')}`, `${o.boxes >= NF ? 'endless' : o.boxes || 'no'} ${pl(o.boxes, 'restock')}`].concat(me && m.orbitals ? [`${m.orbitals >= NF ? 'endless' : m.orbitals} orbital ${pl(m.orbitals, 'strike')}`] : [])); y = facts(sh, [['You', k(m, true) + (m.mace ? ', with the mace' : ', without the mace')], [n > 1 ? 'Each of them' : 'They', f.own ? 'whatever they usually bring' : k(f)], ['Rounds', c.rounds === 1 ? 'One round decides' : `First to ${word(c.rounds)}`]], y + 110, 78, 240) - 78 + 80; sh.button(x, y, sh.w, 150, 'Begin the duel', null, { act: 'fight', label: 'Begin the duel against ' + against() }); y += 150; }
    else sh.region({ x: x - 14, y: y + 40, w: 460, h: 80, act: 'goto', data: { index: 3 }, label: 'Choose an opponent', kind: 'link' }, () => sh.text('Choose an opponent', x, y + 96, T(38), sh.ac, { ul: 'link' }));
    const G = fighters().filter(d => (d.w || 0) + (d.l || 0) > 0).sort((p, q) => q.w + q.l - p.w - p.l).slice(0, 7); y = Math.max(y + 130, 1040);
    if (G.length && y < 1500) { sh.text('Your record', x, y, D(50), sh.ac); sh.rule(x, y + 26, sh.w, 2); y += 92; for (const d of G) { if (y > 1680) break; sh.text(d.name, x, y, T(37), BLACK); sh.text(`${d.w || 0} won, ${d.l || 0} lost`, sh.x1, y, T(37), SOFT, { al: 'r' }); y += 66; } if (S.group && y < 1690) { sh.text('Against groups', x, y, T(37), BLACK); sh.text(`${S.group.w} won, ${S.group.l} lost`, sh.x1, y, T(37), SOFT, { al: 'r' }); } }
    sh.foot(folio(sh.i));
  }
  const all9 = () => Array.from({ length: 120 }, (_, i) => i);   // whatever is kept of the other pages may show who is chosen
  function duelAct(d, page) {
    const c = duelCfg(); if (d.reset) { own = null; const f = { foes: { NULL: 1 }, foe: Object.assign({ weapon: 'own', skill: 'own', webs: 'own', dmg: 1, speed: false }, PRE.foe.Geared, { own: true }), me: Object.assign({ mace: true, speed: false }, PRE.me.Geared), wear: true, turns: 0, rounds: 2 }; Object.assign(c, f); }
    else if (d.unlock) { if (A.duelUnlock) A.duelUnlock(); return { redraw: Array.from({ length: 90 }, (_, i) => i) }; } else if (d.random) { const L = fighters().filter(q => q.open), q = L[Math.floor(Math.random() * L.length)]; if (q) c.foes = { [q.key]: 1 }; if (A.setDuelCfg) A.setDuelCfg(c); return { redraw: all9(), goto: page > 2 ? 1 : null, poster: true }; }
    else if (d.only) { c.foes = { [d.only]: 1 }; if (A.setDuelCfg) A.setDuelCfg(c); return { redraw: all9(), goto: page > 2 ? 1 : null, poster: true }; }
    else if (d.foe) { const q = c.foes[d.foe] || 0, v = d.toggle ? (q ? 0 : 1) : q + d.step; if (v > q && chosenN() >= DMAX) return null; if (v > 0) c.foes[d.foe] = v; else delete c.foes[d.foe]; }
    else { const o = d.who ? c[d.who] : c; if (d.preset) Object.assign(o, PRE[d.who][d.v]); else if (d.step) { const V = STEPS[d.key], i = clamp(V.indexOf(o[d.key]) + d.step, 0, V.length - 1); o[d.key] = V[i]; if (d.who === 'foe') o.own = false; } else { o[d.key] = d.v; if (d.key === 'mace' && d.v) o.axe = false; } }
    if (A.setDuelCfg) A.setDuelCfg(c); return { redraw: all9() };
  }

  // ------------------------------------------------------------------------------------------------------------ people and places: slim volumes in one matching binding
  // text flows from page to page in blocks; every block knows its height
  class Flow {
    constructor() { this.pages = [[]]; this.y = 170; this.first = true; }
    get empty() { return !this.pages[this.pages.length - 1].length; }
    brk() { if (!this.empty) this.pages.push([]); this.y = 170; return this; }
    // gap: air above, dropped at the top of a page and under a heading; keep: this much must still fit below
    block(h, fn, gap, keep) { gap = this.empty || this.first ? 0 : gap || 0; if (this.y + gap + h + (keep || 0) > 1696 && !this.empty) { this.brk(); gap = 0; } const y = this.y + gap; this.pages[this.pages.length - 1].push(sh => fn(sh, y)); this.y = y + h; this.first = false; return this; }
    room() { return 1696 - this.y; }
    head(t, keep) { if (!this.empty && this.y + 78 + 116 + (keep || 260) > 1696) this.brk(); const top = this.empty; this.first = false; this.block(top ? 106 : 104, (sh, y) => { sh.text(t, sh.x0, y + (top ? 36 : 44), D(top ? 76 : 58), sh.ac); sh.rule(sh.x0, y + 76, sh.w, 2); }, 74); this.first = true; return this; }
  }
  const PW = W - 264;                                                          // the text is equally wide on left and right pages
  const FACTION = { wemmbucolony: 'Wemmbu\u2019s colony', mafia: 'The Invisible Mafia', district13: 'District 13', eggempire: 'The Eggchan Empire', pirates: 'The pirates', law: 'The LAW', caves: 'The Kingdom of the Caves', zamempire: 'The Zam Empire', cindercrest: 'Cindercrest', nether: 'The Nether Kingdom', proton: 'Proton', redstone_town: 'Redstone Town', steampunk_city: 'Steampunk City', avengers: 'The Avengers', treasurehunters: 'The Treasure Hunters', skyciv: 'The sky civilization', icemountain: 'The Ice Mountain', lawprison: 'The prison of the LAW' };
  const personOf = id => (PEOPLE.people || []).find(p => p.id === id), placeOf = id => (PEOPLE.places || []).find(p => p.id === id);
  const factionName = f => { const p = placeOf(f); return p ? typo(p.name) : FACTION[f] || typo(String(f || '').replace(/_/g, ' ').replace(/\b(?!of |the |and )[a-z]/g, c => c.toUpperCase())); };
  const lum = h => { const c = hex(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const inkSafe = h => { let c = hex(/^#[0-9a-f]{6}$/i.test(h || '') ? h : '#4a3a30'), f = 1, o; do { o = '#' + c.map(v => Math.round(v * f).toString(16).padStart(2, '0')).join(''); f -= 0.06; } while (lum(o) > 0.085 && f > 0.1); return o; };   // dark enough to be printed on paper
  const epNo = id => { const v = VIDEOS.wemmbu.find(q => q.id === id) || VIDEOS.flamefrags.find(q => q.id === id); return v ? v.n : null; };
  const canRead = id => /^ep/.test(id) && !!get(() => A.episodes('wemmbu'), []).find(e => e.id === id);
  const when = (a, b) => { const y = d => pd(d); if (!a) return ''; if (!b || a.slice(0, 7) === b.slice(0, 7)) return MONTHS[y(a)[1] - 1] + ' ' + y(a)[0]; return span(a, b); };
  // "episode 3" as a link that opens the episode's spread
  function epLink(sh, x, y, ids, al) { const id = (ids || []).find(epNo); if (!id) return; const t = (/^ff/.test(id) ? 'FlameFrags ' : 'episode ') + epNo(id), f = Ti(33), w = wid(t, f), X = al === 'r' ? x - w : x; if (!canRead(id)) return sh.text(t, X, y, f, SOFT); sh.region({ x: X - 16, y: y - 46, w: w + 32, h: 68, act: 'openEpisode', data: { id }, label: 'Open ' + t, kind: 'link' }, () => sh.text(t, X, y, f, sh.ac, { ul: 'link' })); }
  function nameLink(sh, x, y, e, f) { const vol = e.volume || (e.id && personOf(e.id) ? 'person:' + e.id : e.id && placeOf(e.id) ? 'place:' + e.id : null), n = typo(e.name || e.id); if (!vol) return sh.text(n, x, y, f, BLACK); sh.region({ x: x - 14, y: y - 56, w: wid(n, f) + 28, h: 80, act: 'open', data: { volume: vol }, label: 'Open the volume about ' + n, kind: 'link' }, () => sh.text(n, x, y, f, sh.ac, { ul: 'link' })); }
  // wealth: a printed scale with five steps
  function scale(sh, x, y, w, lvl, wd) {
    sh.add(x - 20, y - 50, w + 40, 70, g => { g.fillStyle = ink(0.42); g.fillRect(x, y - 1, w, 2); for (let i = 0; i <= 5; i++) g.fillRect(Math.round(x + w * i / 5) - 1, y - 9, 2, 18); g.fillStyle = sh.ac; g.fillRect(x, y - 4, w * lvl / 5, 8); g.beginPath(); g.arc(x + w * lvl / 5, y, 13, 0, 7); g.fill(); });
  }
  const at = (x, w) => (s, f, lh, max) => { const L = lines(s, f, w); if (max && L.length > max) L.length = max; return { L, h: L.length * lh }; };
  function para(F, s, f, lh, c, o) { o = o || {}; const x = o.x || 0, w = PW - x - (o.r || 0), n = lines(s, f, w).length; F.block(n * lh, (sh, y) => { if (o.draw) o.draw(sh, y); sh.para(s, sh.x0 + x, y + lh * 0.74, w, f, lh, c); }, o.gap, o.keep); }
  // one dated entry: when and where it happened above, what happened below
  function dated(F, e, o) {
    const t = typo(e.text || e.what), lh = 50, n = lines(t, T(36), PW).length, D0 = o && o.month ? when(e.date) : e.date ? date(e.date) : typo(e.when || ''); const ids = e.episodes || (e.episode ? [e.episode] : []), ttl = !ids.some(epNo) && e.video ? typo(e.video) : '';
    F.block(50 + n * lh, (sh, y) => { sh.text(D0, sh.x0, y + 34, Ti(34), SOFT); epLink(sh, sh.x1, y + 34, ids, 'r'); if (ttl) { const w = sh.w - wid(D0, Ti(34)) - 36, z = fit(ttl, Ti, 33, 27, w); sh.text(clip(ttl, Ti(z), w), sh.x1, y + 34, Ti(z), SOFT, { al: 'r' }); } sh.para(t, sh.x0, y + 50 + lh * 0.72, sh.w, T(36), lh, BLACK); }, 28);
  }
  const SHELF = { ally: 'Allies', rival: 'Rivals', other: 'Others' };
  function slimTitle(sh, b, title, tag, series, kind, group, label) {
    const x = sh.x0, z = fit(title, D, 190, 40, sh.w); sh.text(title, x - z * 0.03, 640, D(z), sh.ac); if (tag) sh.para(tag, x, 760, 1000, Di(54), 70, BLACK, { bal: true });
    sh.rule(x, 1560, 150, 3, sh.ac); sh.text(series, x, 1640, T(38), BLACK); sh.add(x, 1666, 60, 60, g => mark(g, x + 22, 1696, 20, kind, group, ink(0.68), 3.2)); sh.text(label, x + 62, 1708, T(34), SOFT);
  }
  function personBook(id, p) {
    const V = { title: typo(p.name), ink: inkSafe(p.colour) }, F = new Flow(), P = [], he = { he: 'he', she: 'she' }[p.pronouns] || 'they', b = { id, V, P, kind: 'person', eps: [], made: [], at: {} };
    P.push(sh => slimTitle(sh, b, V.title, typo(p.tagline), 'People of the Unstable SMP', 'person', p.group, SHELF[p.group] || 'Others'));
    // the plate, with earlier looks beside it
    P.push(sh => {
      const looks = (p.skins || []).filter(k => k.file && k.file !== p.skin).slice(-3), x = sh.x0, h = 1090, w = looks.length ? 790 : sh.w, last = (p.skins || []).find(k => k.file === p.skin) || {}; const wk = usable(get(() => A.wiki(id)[0], null)), fig = wk || usable(p.skin ? get(() => A.figure(p.skin), null) : null); if (!fig) { sh.text(V.title, x, 206, D(fit(V.title, D, 88, 40, sh.w)), V.ink); sh.para('No picture of this player is on record.', x, 290, sh.w, T(38), 54, SOFT); return sh.foot(folio(sh.i), V.title); } putFigure(sh, fig, x, 132, w, h, V.ink);
      const cap = wk ? 'Picture: Unstable Universe wiki' : p.skinIsStandIn ? 'No picture of this player\u2019s own skin is on record. This one stands in for it.' : last.when ? `As seen on ${date(last.when)}` : ''; let y = 132 + h + 50; if (cap) y = sh.para(cap, x, y, w, Ti(33), 44, SOFT) + 0;
      looks.forEach((k, i) => { const X = x + w + 56, lw = sh.w - w - 56, lh = 296, Y = 132 + i * (lh + 101); putFigure(sh, get(() => A.figure(k.file), null), X, Y, lw, lh, V.ink); if (k.when) sh.text(when(k.when), X, Y + lh + 44, Ti(31), SOFT); });
      if ((p.aliases || []).length) { sh.rule(x, y + 74, sh.w, 2); sh.text('Also called', x, y + 146, Ti(35), SOFT); sh.para(listing(p.aliases.map(typo)), x + 230, y + 146, sh.w - 230, T(37), 50, BLACK); } sh.foot(folio(sh.i), V.title);
    });
    // at a glance
    P.push(sh => {
      const x = sh.x0, nc = 200, m = x + nc, mw = sh.w - nc; sh.text('At a glance', x, 206, D(76), V.ink); sh.rule(x, 246, sh.w, 2); let y = 322; const row = (k, f) => { sh.text(k, x, y, Ti(35), SOFT); y = f() + 80; }, small = (t, y0) => sh.para(t, m, y0, mw, Ti(32), 44, SOFT);
      const S = p.status; if (S && S.text) row('Status', () => { const q = sh.para(typo(S.text), m, y, mw, T(37), 52, BLACK); return S.asOf ? small('as of ' + date(S.asOf), q + 48) : q; });
      const seen = (o, k) => o && o.date && row(k, () => { sh.text(date(o.date), m, y, T(37), BLACK); epLink(sh, sh.x1, y, o.episodes, 'r'); return y; }); seen(p.firstSeen, 'First seen'); seen(p.lastSeen, 'Last seen');
      if ((p.episodes || []).length) row('Seen in', () => { sh.text(`${p.episodes.length} of the ${VIDEOS.wemmbu.length + VIDEOS.flamefrags.length} episodes`, m, y, T(37), BLACK); return y; });
      const G = p.wealth; if (G && (G.word || G.text)) row('Wealth', () => { if (G.level != null) { scale(sh, m + 6, y - 11, mw - 20, G.level); y += 58; } if (G.word) { sh.text(typo(G.word).replace(/^./, c => c.toUpperCase()), m, y, D(46), V.ink); y += 56; } return G.text ? sh.para(typo(G.text), m, y, mw, T(37), 52, BLACK) : y - 56; });
      const C = (p.gear || [])[(p.gear || []).length - 1]; if (C) row('Carries', () => { const q = sh.para(typo(C.what), m, y, mw, T(37), 52, BLACK); return C.date ? small('last seen with it on ' + date(C.date), q + 48) : q; }); sources(sh, p.sources, y - 80); sh.foot(folio(sh.i));
    });
    P.push(...armorPages(b, p.name));
    // friends and foes, sides, history, belongings, words, episodes
    const folk = L => L.map(e => { const t = typo(e.why || ''), n = t ? lines(t, T(36), PW).length : 0; return [58 + n * 49, (sh, y) => { nameLink(sh, sh.x0, y + 40, e, D(46)); if (t) sh.para(t, sh.x0, y + 58 + 35, sh.w, T(36), 49, BLACK); }]; }), al = folk(p.allies || []), ri = folk(p.rivals || []), sum = L => L.reduce((q, e) => q + e[0] + 30, 0), both = 106 + sum(al) + 178 + sum(ri) <= 1546;
    if (al.length) { F.head('Allies'); al.forEach(e => F.block(e[0], e[1], 30)); if (!both) F.brk(); } if (ri.length) { F.head('Rivals'); ri.forEach(e => F.block(e[0], e[1], 30)); }
    if ((p.sides || []).length) { const sh_ = p.sides.reduce((q, e) => q + 100 + 38 + (e.role && e.role.length > 40 ? 52 : 0), 180); if (F.room() < sh_) F.brk(); F.head('Sides'); for (const s of p.sides) { const t = typo(s.role || ''), n = t ? lines(t, T(37), PW - 330).length : 0; F.block(Math.max(60, 54 + n * 52), (sh, y) => { sh.para(when(s.from, s.to), sh.x0, y + 40, 300, Ti(33), 44, SOFT); const pl_ = placeOf(s.faction); if (pl_) nameLink(sh, sh.x0 + 330, y + 40, { id: pl_.id, name: pl_.name }, D(44)); else sh.text(factionName(s.faction), sh.x0 + 330, y + 40, D(44), V.ink); if (t) sh.para(t, sh.x0 + 330, y + 54 + 38, sh.w - 330, T(37), 52, BLACK); }, 40); } }
    if ((p.history || []).length) { F.brk().head('History'); for (const e of p.history) dated(F, e); }
    const G = (p.wealth || {}).facts || []; if (G.length) { F.head('Riches and losses', 320); for (const e of G) dated(F, e); }
    if ((p.gear || []).length > 1) { F.head('What ' + he + (he === 'they' ? ' have' : ' has') + ' worn and carried', 320); for (const e of p.gear) dated(F, e); }
    if ((p.quotes || []).length) { F.head('In ' + ({ he: 'his', she: 'her' }[he] || 'their') + ' own words', 300); for (const q of p.quotes) { const t = '\u201c' + typo(q.text).replace(/^\u201c|\u201d$/g, '') + '\u201d', n = lines(t, Di(50), PW - 40).length, who = (q.who && q.who !== p.name ? typo(q.who) + ', ' : '') + (q.to ? 'to ' + typo(q.to) : q.date ? date(q.date) : ''); F.block(n * 64 + 58, (sh, y) => { sh.para(t, sh.x0, y + 46, sh.w - 40, Di(50), 64, BLACK, { bal: true }); const Y = y + n * 64 + 36; sh.text(clip(who, Ti(33), sh.w - 260), sh.x0, Y, Ti(33), SOFT); epLink(sh, sh.x1, Y, q.episodes, 'r'); }, 46); } }
    epList(F, p.episodes); return finish(b, F);
  }
  function epList(F, ids) {
    const L = (ids || []).filter(epNo); if (!L.length) return; F.head('Episodes', 260);
    for (const id of L) { const v = VIDEOS.wemmbu.find(q => q.id === id) || VIDEOS.flamefrags.find(q => q.id === id); F.block(64, (sh, y) => { const tw = sh.w - 80 - 262, z = fit(typo(v.title), T, 36, 30, tw), go = () => { sh.text(v.n, sh.x0, y + 43, T(36), sh.ac); sh.text(clip(typo(v.title), T(z), tw), sh.x0 + 80, y + 43, T(z), BLACK, { ul: 'hover' }); sh.text(when(v.date), sh.x1, y + 43, Ti(31), SOFT, { al: 'r' }); }; if (canRead(id)) sh.region({ x: sh.x0 - 14, y, w: sh.w + 28, h: 63, act: 'openEpisode', data: { id }, label: `Open episode ${v.n}: ${typo(v.title)}` }, go); else go(); }); }
  }
  // where the facts come from, at the foot of the page; left out where the page is full (y: where its text ends)
  function sources(sh, S, y) { if (!(S || []).length) return; S = [...new Set(S.map(q => { const m = /fandom\.com\/wiki\/([^?#]+)/.exec(q); return m ? decodeURIComponent(m[1]).replace(/_/g, ' ').split('/')[0] : q; }))]; if (S.length > 1 || /^[A-Z0-9]/.test(S[0]) && !/\s/.test(S[0]) || true) { const w = S.filter(q => !/transcript|notes|Fandom|Chronicle/i.test(q)), o = S.filter(q => /transcript|notes|Fandom|Chronicle/i.test(q)); S = w.length ? o.concat('Unstable Universe wiki (' + w.slice(0, 5).join(', ') + ')') : o; } const t = 'Sources: ' + S.map((q, i) => { q = typo(q).replace(/ \([^)]*\.md\)/, ''); return i ? q : q.replace(/^./, c => c.toUpperCase()); }).join('; ') + '. The wiki\u2019s text is shared under CC BY-SA; the words here are our own.', n = lines(t, Ti(30), sh.w).length, Y = 1690 - (n - 1) * 41; if (Y > y + 60) sh.para(t, sh.x0, Y, sh.w, Ti(30), 41, SOFT); }
  // the flowed pages behind the fixed ones; the last page is always a right-hand page
  function finish(b, F) { F.pages.forEach(L => b.P.push(sh => { L.forEach(f => f(sh)); sh.foot(folio(sh.i), sh.left ? b.V.title : ''); })); if (b.P.length % 2 === 0) b.P.push(null); return b; }
  const KIND = { city: 'City', base: 'Base', faction: 'Faction', land: 'Land', event: 'Event', prison: 'Prison', building: 'Building', mace: 'Mace', sword: 'Sword', spear: 'Spear', armor: 'Armor', machine: 'Machine', item: 'Keepsake', pet: 'Companion' };
  function placeBook(id, p) {
    const V = { title: typo(p.name), ink: inkSafe(p.colour || '#5a3a20') }, F = new Flow(), P = [], b = { id, V, P, kind: 'place', eps: [], made: [], at: {} }, kd = typo(p.kind || 'place').replace(/^./, c => c.toUpperCase());
    P.push(sh => slimTitle(sh, b, V.title, typo(p.tagline), id.startsWith('item:') ? 'Special things of the Unstable SMP' : 'Places of the Unstable SMP', 'place', p.kind, KIND[p.kind] || kd));
    const text = Array.isArray(p.text) ? p.text.join(' ') : p.text;
    P.push(sh => { const x = sh.x0, pic = usable(get(() => A.wiki(id)[0], null)); let y = 206; if (pic) { (pic.width / pic.height < 1.05 ? putFigure : putPlate)(sh, pic, x, 132, sh.w, 700, pic.width / pic.height < 1.05 ? V.ink : false); sh.text('Picture: Unstable Universe wiki', sh.x1, 132 + 700 + 40, Ti(28), SOFT, { al: 'r' }); y = 132 + 700 + 128; } sh.text(V.title, x, y, D(fit(V.title, D, 88, 50, sh.w)), V.ink); y = sh.para(typo(text), x, y + 86, sh.w, T(39), 57, BLACK) + 84; if (p.look) { const t = typo(typeof p.look === 'string' ? p.look : listing(p.look)); if (y + lines(t, Ti(35), sh.w).length * 48 < 1720) y = sh.para(t, x, y, sh.w, Ti(35), 48, SOFT) + 84; } sources(sh, p.sources, y - 84); sh.foot(folio(sh.i), V.title); });
    { const q = usable(get(() => A.wiki(id)[1], null)); if (q) F.block(720, (sh, y) => { putPlate(sh, q, sh.x0, y, sh.w, 640); sh.text('Picture: Unstable Universe wiki', sh.x1, y + 680, Ti(28), SOFT, { al: 'r' }); }); }
    const O = Array.isArray(p.owner) ? p.owner : p.owner ? [p.owner] : []; if (O.length) { F.head(id.startsWith('item:') ? (p.kind === 'machine' ? 'Who used it' : p.kind === 'pet' ? 'Whose' : 'In whose hands') : p.kind === 'faction' ? 'Who led it' : 'Who held it'); for (const o of O) { const n = typo(o.who || o.name || o), q = (PEOPLE.people || []).find(z => z.id === o.id || z.name === o.who || z.id === o.who); const wt = when(o.from, o.to); const nx = wt ? 370 : 0; F.block(Math.max(1, wt ? lines(wt, Ti(33), 330).length : 1) * 44 + 26, (sh, y) => { if (wt) sh.para(wt, sh.x0, y + 40, 330, Ti(33), 44, SOFT); nameLink(sh, sh.x0 + nx, y + 40, { id: q && q.id, name: q ? q.name : n, volume: /^wemmbu$/i.test(n) ? 'wemmbu' : /^flamefrags$/i.test(n) ? 'flamefrags' : null }, D(44)); }, 14); } }
    const N = (p.people || []).map(personOf).filter(Boolean); if (N.length) { F.head('People', 200); const f = T(38); let L = [[]], x = 0; for (const q of N) { const w = wid(typo(q.name), f) + 44; if (x + w > PW && L[L.length - 1].length) { L.push([]); x = 0; } L[L.length - 1].push([q, x]); x += w; } for (const l of L) F.block(76, (sh, y) => { for (const [q, X] of l) nameLink(sh, sh.x0 + X, y + 48, { id: q.id, name: q.name }, f); }); }
    if ((p.history || []).length) { F.head('History', 320); for (const e of p.history) dated(F, e); } epList(F, p.episodes); return finish(b, F);
  }

  // ------------------------------------------------------------------------------------------------------------ drawing, regions, actions
  const last = new WeakMap(), ids = Object.keys(VOL);
  function layout(id, index) { const b = book(id), sh = new Sheet(index, b.V.ink), fn = b.P[index]; if (fn) fn(sh); sh.regions.forEach(r => { r.page = index; r.volume = id; }); sh.regions.text = sh.said.join(' ').replace(/\u2026 /g, ' '); return sh; }
  // Draws one page and returns its regions. opt: { hover: region index (or -1), press: bool, paper: colour under everything (default: transparent) }.
  // Without `hover` the page is laid out anew from the save. With `hover` on a canvas that already shows this page, only the changed part is repainted; regions.dirty tells which ({x, y, w, h} or null).
  function drawPage(g, id, index, opt) {
    opt = opt || {}; const key = id + '/' + index, cv = g.canvas, hv = opt.hover == null ? -1 : opt.hover; let st = last.get(cv), box = null;
    if (!st || st.key !== key || !('hover' in opt)) { delete books[id]; st = { key, sh: layout(id, index), hover: -1, press: false }; last.set(cv, st); box = { x: 0, y: 0, w: W, h: H }; }
    else if (st.hover === hv && st.press === !!opt.press) { const R = st.sh.regions; R.dirty = null; return R; }
    else for (const k of [st.hover, hv]) { const r = st.sh.regions[k]; if (!r) continue; const q = { x: r.x - 6, y: r.y - 6, w: r.w + 12, h: r.h + 12 }; box = !box ? q : { x: Math.min(box.x, q.x), y: Math.min(box.y, q.y), w: Math.max(box.x + box.w, q.x + q.w) - Math.min(box.x, q.x), h: Math.max(box.y + box.h, q.y + q.h) - Math.min(box.y, q.y) }; }
    st.hover = hv; st.press = !!opt.press; const R = st.sh.regions; R.dirty = box; if (!box) return R;
    g.save(); g.beginPath(); g.rect(box.x, box.y, box.w, box.h); g.clip(); g.clearRect(box.x, box.y, box.w, box.h); st.sh.wash(g, hv, opt.press); st.sh.paint(g, hv, !!opt.press, box);
    if (opt.paper) { g.globalCompositeOperation = 'destination-over'; g.fillStyle = opt.paper; g.fillRect(box.x, box.y, box.w, box.h); } g.restore(); return R;
  }
  function act(r) {
    if (!r || r.enabled === false) return null; const d = r.data || {};
    if (r.act === 'goto') return { goto: d.index }; if (r.act === 'play') return { play: { episode: d.episode, chapter: d.chapter, part: d.part || 0 } }; if (r.act === 'link') return { link: d.url };
    if (r.act === 'difficulty') { A.setDifficulty(d.k); return { redraw: [r.page] }; } if (r.act === 'duel') return duelAct(d, r.page); if (r.act === 'friend') return { dialog: 'mp' }; if (r.act === 'kitbook') return { dialog: 'duels' }; if (r.act === 'fight') return { duel: JSON.parse(JSON.stringify(duelCfg())) };
    if (r.act === 'turn') { turns[d.k] = ((turns[d.k] || 0) + 1) % 8; return { redraw: [r.page] }; }
    if (r.act === 'open') return { open: d.volume }; if (r.act === 'openEpisode') return { openEpisode: d.id }; return null;
  }
  // the left page of the spread to open: the episode you are in, or the page that says how to begin
  function startPage(id) { const b = book(id); if (id === 'duels') return 1; if (b.kind) return 1; if (b.sealed) return 1; const any = b.made.some(e => e.done > 0), e = b.made.find(q => q.open && !q.full); return !any || !e ? 1 : b.at[e.id]; }
  const pageOf = epId => { for (const id of ['wemmbu', 'flamefrags']) { const b = book(id); if (b.at[epId] != null) return { volume: id, index: b.at[epId] }; } return null; };

  // ------------------------------------------------------------------------------------------------------------ bindings
  // layer: 'color' (cloth with the gilding painted in), 'foil' (white where gilt, on black), 'height' (grey 128 = flat, darker = pressed in, lighter = raised)
  const SERIES = { person: { cloth: '#33434a', foil: '#d9c490' }, place: { cloth: '#6a4a2e', foil: '#e2cb98' }, item: { cloth: '#1f3a4a', foil: '#d9bd84' } };
  function skin(id) { const V = VOL[id]; if (V) return { cloth: V.cloth, foil: V.foil, title: V.title, main: true }; const [k, q] = id.split(':'), e = (PEOPLE[k === 'person' ? 'people' : k === 'item' ? 'items' : 'places'] || []).find(p => p.id === q) || { name: q }; return Object.assign({ title: typo(e.name), kind: k, group: e.group || e.kind, e }, SERIES[k]); }
  const inkOf = (layer, S, depth) => layer === 'foil' ? '#fff' : layer === 'height' ? `rgb(${depth},${depth},${depth})` : S.foil;
  function groundOf(g, w, h, layer, S) { g.save(); g.globalCompositeOperation = 'source-over'; g.fillStyle = layer === 'foil' ? '#000' : layer === 'height' ? '#808080' : S.cloth; g.fillRect(0, 0, w, h); g.restore(); }
  // the mark of a group: allies two rings linked, rivals two strokes crossed, others one ring; places a gate
  function mark(g, x, y, r, kind, group, col, lw) {
    g.save(); g.strokeStyle = g.fillStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath();
    if (kind === 'item') { g.moveTo(x, y - r); g.lineTo(x + r * .7, y); g.lineTo(x, y + r); g.lineTo(x - r * .7, y); g.closePath(); } else if (kind === 'place') { if (group === 'faction') { g.moveTo(x - r * 0.7, y - r); g.lineTo(x - r * 0.7, y + r); g.moveTo(x - r * 0.7, y - r * 0.95); g.lineTo(x + r * 0.8, y - r * 0.5); g.lineTo(x - r * 0.7, y - r * 0.02); } else { g.moveTo(x - r * 0.8, y + r); g.lineTo(x - r * 0.8, y - r * 0.15); g.arc(x, y - r * 0.15, r * 0.8, Math.PI, 0); g.lineTo(x + r * 0.8, y + r); g.closePath(); } }
    else if (group === 'ally') { g.arc(x - r * 0.42, y, r * 0.7, 0, 7); g.moveTo(x + r * 1.12, y); g.arc(x + r * 0.42, y, r * 0.7, 0, 7); }
    else if (group === 'rival') { g.moveTo(x - r * 0.75, y - r * 0.75); g.lineTo(x + r * 0.75, y + r * 0.75); g.moveTo(x + r * 0.75, y - r * 0.75); g.lineTo(x - r * 0.75, y + r * 0.75); }
    else g.arc(x, y, r * 0.75, 0, 7); g.stroke(); g.restore();
  }
  function drawCover(g, id, w, h, layer) {
    const S = skin(id), u = w / 1000, c = inkOf(layer, S, 104); layer = layer || 'color'; groundOf(g, w, h, layer, S); g.save(); g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    if (layer === 'height') {                                                  // the joint beside the spine, the blind frame, and for the main volumes a large blind initial
      const j = g.createLinearGradient(0, 0, 74 * u, 0); j.addColorStop(0, '#808080'); j.addColorStop(0.35, '#5c5c5c'); j.addColorStop(0.62, '#565656'); j.addColorStop(1, '#808080'); g.fillStyle = j; g.fillRect(0, 0, 74 * u, h);
      g.strokeStyle = '#626262'; g.lineWidth = 5 * u; g.strokeRect(112 * u, 40 * u, w - 152 * u, h - 80 * u); if (S.main) { g.lineWidth = 2.4 * u; g.strokeRect(126 * u, 54 * u, w - 180 * u, h - 108 * u); }
      if (S.main) { g.save(); g.beginPath(); g.rect(128 * u, 56 * u, w - 184 * u, h - 112 * u); g.clip(); g.fillStyle = '#6a6a6a'; g.font = Di(Math.min(1000, 760000 / wid(S.title[0], Di(1000))) * u); const m = g.measureText(S.title[0]).width; g.fillText(S.title[0], w - m - 96 * u, h - 150 * u); g.restore(); }
    } else if (layer === 'color' && S.main) { g.save(); g.beginPath(); g.rect(128 * u, 56 * u, w - 184 * u, h - 112 * u); g.clip(); g.fillStyle = 'rgba(0,0,0,.10)'; g.font = Di(Math.min(1000, 760000 / wid(S.title[0], Di(1000))) * u); const m = g.measureText(S.title[0]).width; g.fillText(S.title[0], w - m - 96 * u, h - 150 * u); g.restore(); }
    g.fillStyle = c; const x = 186 * u;
    if (S.main) { const z = fit(S.title, D, 148 * u, 60 * u, w - 300 * u); g.font = D(z); g.fillText(S.title, x - z * 0.03, 300 * u); g.fillRect(x, 352 * u, 96 * u, 4.5 * u); g.font = D(40 * u); g.fillText(id === 'duels' ? 'The book of duels' : 'Unstable SMP', x, 424 * u); }
    else { const z = fit(S.title, D, 92 * u, 44 * u, w - 330 * u); g.font = D(z); g.fillText(S.title, x, 236 * u); g.fillRect(x, 276 * u, 72 * u, 4 * u); mark(g, x + 30 * u, h - 128 * u, 28 * u, S.kind, S.group, c, 5 * u); }
    g.restore();
  }
  function drawSpine(g, id, w, h, layer) {
    layer = layer || 'color'; const S = skin(id), c = inkOf(layer, S, 100), rule = (y, t) => g.fillRect(w * 0.07, y, w * 0.86, t); groundOf(g, w, h, layer, S); g.save(); g.fillStyle = c; g.textBaseline = 'middle';
    const t = Math.max(1.5, h * 0.0024);
    if (S.main) {                                                              // raised bands, the name between the first two
      const B = [0.14, 0.27, 0.73, 0.86].map(q => q * h), bh = h * 0.013; for (const y of B) { if (layer === 'height') { const gr = g.createLinearGradient(0, y - bh, 0, y + bh); gr.addColorStop(0, '#808080'); gr.addColorStop(0.5, '#d8d8d8'); gr.addColorStop(1, '#808080'); g.fillStyle = gr; g.fillRect(0, y - bh, w, bh * 2); g.fillStyle = c; } rule(y - bh * 2, t); rule(y + bh * 2 - t, t); }
      rule(h * 0.022, t * 2); rule(h * 0.978, t * 2); const room = B[2] - B[1] - bh * 8; g.translate(w / 2, (B[1] + B[2]) / 2); g.textAlign = 'center'; const flat = wid(S.title, D(w * 0.3)) < w * 0.84; if (!flat) g.rotate(Math.PI / 2); g.font = D(flat ? w * 0.3 : fit(S.title, D, w * 0.58, 8, room)); g.fillText(S.title, 0, w * 0.02);
    } else {                                                                   // the series: rules at head and tail, the name from top to bottom, always starting at the same height, the mark of the group at the foot
      rule(h * 0.034, t * 1.6); rule(h * 0.043, t * 0.8); rule(h * 0.957, t * 0.8); rule(h * 0.966 - t * 0.6, t * 1.6); rule(h * 0.885, t * 0.8); mark(g, w / 2, h * 0.921, Math.min(w * 0.2, h * 0.017), S.kind, S.group, c, Math.max(1.4, w * 0.032));
      const L = h * 0.76, z = fit(S.title, D, Math.min(w * 0.56, h * 0.075), 6, L); g.translate(w / 2, h * 0.082); g.rotate(Math.PI / 2); g.textAlign = 'left'; g.font = D(z); g.fillText(S.title, 0, w * 0.02);
    }
    g.restore();
  }

  const vol = (id, title, subtitle, state, extra) => { const S = skin(id); return Object.assign({ id, title, subtitle, get state() { return typeof state === 'function' ? state() : state; }, spine: { cloth: S.cloth, foil: S.foil, ink: S.main ? VOL[id].ink : null, series: S.kind || null, group: S.group || null }, pages: () => book(id).P.length }, extra); };
  const volumes = [
    vol('wemmbu', 'Wemmbu', 'Fifty episodes of the Unstable SMP', 'open'),
    vol('flamefrags', 'FlameFrags', 'The same years from the other side', () => get(() => A.episodes('flamefrags'), []).length ? 'open' : 'sealed'),
    vol('spoke', 'Spoke', 'In preparation', 'sealed'), vol('parrot', 'Parrot', 'In preparation', 'sealed'),
    vol('duels', 'Duels', 'Choose an opponent', 'open'),
    ...(PEOPLE.people || []).map(p => vol('person:' + p.id, typo(p.name), typo(p.tagline), 'open', { kind: 'person', group: p.group })),
    ...(PEOPLE.items || []).map(p => vol('item:' + p.id, typo(p.name), typo(p.tagline), 'open', { kind: 'place', group: p.kind })),
    ...(PEOPLE.places || []).map(p => vol('place:' + p.id, typo(p.name), typo(p.tagline), 'open', { kind: 'place', group: p.kind })),
  ];
  return { volumes, drawPage, drawCover, drawSpine, startPage, act, pageOf, refresh() { books = {}; } };
}
