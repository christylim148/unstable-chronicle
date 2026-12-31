// ===== THE KIT BOOK: an open pattern book in which you colour in what you take =====
// Everything you do not have is an ink drawing. Touch it and colour runs into it, and the fighter on the left page holds it, wears it or has it at his feet.
// Supplies are rows of the real thing that you fill with one stroke. Where one of several is chosen in words, it is circled in red ink. No plus, no minus.
// Used for duels (duelBook) and for duels with a friend (friendBook).

// ---------- what a kit is ----------
const KIT0 = { mace: true, axe: false, spear: true, wind: true, pearl: true, elytra: true, mat: 'netherite', totems: 3, gaps: 12, boxes: 0, webs: 0, rockets: 0, orbitals: 0, speed: false };
const KITMATS = [['netherite', 'Netherite', 'i:netherite_chestplate'], ['diamond', 'Diamond', 'i:diamond_chestplate'], ['iron', 'Iron', 'i:iron_chestplate']];
const KITSUP = [['totems', 'i:totem_of_undying', 'Totems'], ['gaps', 'i:golden_apple', 'Golden apples'], ['webs', 'i:cobweb', 'Cobwebs'], ['rockets', 'i:firework_rocket', 'Fireworks'], ['boxes', 'c:shulker', 'Restocks'], ['orbitals', 'c:tnt', 'Orbital strikes']];
function normKit(k, def) {
  const d = Object.assign({}, KIT0, def), o = {}; k = k && typeof k === 'object' ? k : {};
  for (const a in KIT0) { const v = k[a]; o[a] = typeof KIT0[a] === 'boolean' ? (typeof v === 'boolean' ? v : d[a]) : a === 'mat' ? (KITMATS.some(q => q[0] === v) ? v : d.mat) : STEPS[a].includes(v) ? v : d[a]; }
  if (o.axe) o.mace = false; return o;
}
// the keys a kit has no use for
const kitNo = k => [[!k.spear, 'lunge'], [!k.wind, 'wind'], [!k.pearl, 'vpearl'], [!k.pearl, 'apearl'], [!k.pearl, 'fpearl'], [!k.elytra || !k.rockets, 'rocket']].filter(q => q[0]).map(q => q[1]);
const kitSame = (a, b) => Object.keys(KIT0).every(q => a[q] === b[q]);

// ---------- drawing ----------
const BK_INK = [43, 26, 18];
const kbCalm = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const kbE = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const kbMove = (el, frames, ms, ease, delay) => el.animate && !kbCalm() ? el.animate(frames, { duration: ms, easing: ease || 'ease-out', delay: delay || 0, fill: delay ? 'backwards' : 'none' }) : null;
// a block as it lies in the inventory: a small cube, seen from a corner
const KBCUBE = { 'c:tnt': ['b:tnt_top', 'b:tnt_side'], 'c:shulker': ['b:shulker_box', 'b:shulker_box'] };
for (const [id, , top, side] of BIOMES) KBCUBE['c:b_' + id] = ['b:' + top, 'b:' + side];
function kbCube(key) {
  const T = KBCUBE[key].map(k => { const c = document.createElement('canvas'); c.width = c.height = 16; iconTo(c, k, 0, 0, 16); const D = c.getContext('2d').getImageData(0, 0, 16, 16).data, m = [0, 0, 0, 0]; for (let i = 0; i < 1024; i += 4) if (D[i + 3] > 128) { m[3]++; for (let q = 0; q < 3; q++) m[q] += D[i + q]; } for (let i = 0; i < 1024; i += 4) if (D[i + 3] <= 128) for (let q = 0; q < 3; q++) D[i + q] = m[q] / (m[3] || 1) * 0.62; return D; }), o = new Uint8ClampedArray(1024);   // the gaps between leaves are dark
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const X = x + 0.5, Y = y + 0.5; let t = 0, u = ((X - 8) / 8 + Y / 4) / 2, v = (Y / 4 - (X - 8) / 8) / 2, k = 1.06; if (!(u >= 0 && u < 1 && v >= 0 && v < 1)) { t = 1; u = X < 8 ? X / 8 : (X - 8) / 8; v = (Y - (X < 8 ? 4 + X / 2 : 8 - (X - 8) / 2)) / 8; k = X < 8 ? 0.84 : 0.62; if (v < 0 || v >= 1) continue; if (key === 'c:shulker' && v > 0.5 && v < 0.64) k *= 0.55; } const j = (Math.floor(v * 16) * 16 + Math.floor(u * 16)) * 4, i = (y * 16 + x) * 4; for (let q = 0; q < 3; q++) o[i + q] = T[t][j + q] * k; o[i + 3] = 255; }
  return o;
}
// a sprite as a drawing and in colour, both 18 x 18 with an outline of ink around it
const BKPIX = {};
function kbPix(key) {
  if (BKPIX[key]) return BKPIX[key]; const c = document.createElement('canvas'); c.width = c.height = 16; iconTo(c, key, 0, 0, 16); const s = KBCUBE[key] ? kbCube(key) : c.getContext('2d').getImageData(0, 0, 16, 16).data, N = 18, col = new Uint8ClampedArray(N * N * 4), ink = new Uint8ClampedArray(N * N * 4);
  const at = (x, y) => x < 0 || y < 0 || x > 15 || y > 15 ? 0 : s[(y * 16 + x) * 4 + 3] > 90 ? 1 : 0, lum = (x, y) => { const i = (y * 16 + x) * 4; return (s[i] * 0.3 + s[i + 1] * 0.59 + s[i + 2] * 0.11) / 255; };
  let lo = 1, hi = 0; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (at(x, y)) { lo = Math.min(lo, lum(x, y)); hi = Math.max(hi, lum(x, y)); } const span = Math.max(0.08, hi - lo), L = (x, y) => (lum(x, y) - lo) / span;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = (y * N + x) * 4, X = x - 1, Y = y - 1, put = (a, v) => { a[i] = BK_INK[0]; a[i + 1] = BK_INK[1]; a[i + 2] = BK_INK[2]; a[i + 3] = v; };
    if (at(X, Y)) {
      const j = (Y * 16 + X) * 4; for (let q = 0; q < 3; q++) col[i + q] = s[j + q]; col[i + 3] = 255;
      // the drawing: a line where light meets dark, hatching in the shade
      const v = L(X, Y), edge = (at(X + 1, Y) && L(X + 1, Y) - v > 0.26) || (at(X, Y + 1) && L(X, Y + 1) - v > 0.26) || (at(X - 1, Y) && L(X - 1, Y) - v > 0.34); put(ink, edge ? 120 : v < 0.4 && (X + Y) % 2 === 0 ? 66 : 12);
    } else if (at(X - 1, Y) || at(X + 1, Y) || at(X, Y - 1) || at(X, Y + 1)) { put(col, 235); put(ink, 150); }
  }
  return BKPIX[key] = { col, ink };
}
// one picture that can be coloured in: el, set(on, animate, fromX 0..1, fromY 0..1)
function kbIcon(key, cls) {
  const c = kbE('canvas', 'kbi ' + (cls || '')), N = 18, g = (c.width = c.height = N, c.getContext('2d')), P = kbPix(key), im = g.createImageData(N, N); c.setAttribute('aria-hidden', 'true'); let on = null, raf = 0;
  const draw = (k, a, b, order) => { for (let i = 0; i < N * N; i++) { const S = order && order[i] > k ? a : b; for (let q = 0; q < 4; q++) im.data[i * 4 + q] = S[i * 4 + q]; } g.putImageData(im, 0, 0); };
  const set = (v, anim, fx, fy) => {
    if (v === on) return; const first = on === null; on = v; cancelAnimationFrame(raf); const to = v ? P.col : P.ink, from = v ? P.ink : P.col; if (first || !anim || kbCalm()) { draw(1, from, to); return; }
    const X = (fx == null ? 0.5 : fx) * N, Y = (fy == null ? 1 : fy) * N, O = new Float32Array(N * N); let m = 0; for (let i = 0; i < N * N; i++) { O[i] = Math.hypot(i % N - X, Math.floor(i / N) - Y) + Math.random() * 3.4; m = Math.max(m, O[i]); } for (let i = 0; i < N * N; i++) O[i] /= m;
    const t0 = performance.now(), ms = v ? 230 : 130, f = t => { const k = Math.min(1, (t - t0) / ms); draw(k, from, to, O); if (k < 1) raf = requestAnimationFrame(f); else draw(1, from, to); }; raf = requestAnimationFrame(f);
  };
  set(false); return { el: c, set, get on() { return on; } };
}
// the fighter on the page: skin and armor, what he holds in each hand, wings behind him. Four picture dots to one of the skin, so everything keeps the same grain
function kbDoll(skin, right, left, wings) {
  const S = 4, W = 46, H = 42, c = kbE('canvas', 'kbdoll'), t = document.createElement('canvas'); c.width = t.width = W * S; c.height = t.height = H * S; const cpu = { willReadFrequently: true }, g = t.getContext('2d', cpu), o = c.getContext('2d', cpu); g.imageSmoothingEnabled = o.imageSmoothingEnabled = false; const X = 15, Y = 8, sk = R.skins[skin];
  const item = (key, x, y, flip) => { const i = document.createElement('canvas'); i.width = i.height = 16; iconTo(i, key, 0, 0, 16); g.save(); if (flip) { g.translate((x + 16) * S, y * S); g.scale(-1, 1); g.drawImage(i, 0, 0, 16 * S, 16 * S); } else g.drawImage(i, x * S, y * S, 16 * S, 16 * S); g.restore(); };
  if (wings && R.map['x:elywing']) { const w = document.createElement('canvas'); w.width = 12; w.height = 20; iconTo(w, 'x:elywing', 0, 0, 12); const m = R.map['x:elywing'], k = Math.min(12 / m[2], 12 / m[3]); w.getContext('2d').clearRect(0, 0, 12, 20); w.getContext('2d').drawImage(R.atlas, m[0], m[1], m[2], m[3], 0, 0, 12, 20); void k; g.drawImage(w, (X + 10) * S, (Y + 8) * S, 12 * S, 20 * S); g.save(); g.translate((X + 6) * S, (Y + 8) * S); g.scale(-1, 1); g.drawImage(w, 0, 0, 12 * S, 20 * S); g.restore(); }
  if (sk) g.drawImage(sk.img, (X - 1) * S, (Y - 1) * S, 18 * S, 34 * S);
  if (right) item(right, X - 13, Y + 6, true); if (left) item(left, X + 13, Y + 6, false);
  // ink around it: the same picture in ink, moved by half a dot in eight directions, under the coloured one
  const k = document.createElement('canvas'); k.width = c.width; k.height = c.height; const q = k.getContext('2d', cpu); q.drawImage(t, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${BK_INK})`; q.fillRect(0, 0, k.width, k.height); for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-2, -2], [2, -2], [-2, 2], [2, 2]]) o.drawImage(k, a, b); o.drawImage(t, 0, 0); return c;
}
const kitHands = k => { const r = k.mace ? 'i:mace' : k.axe ? 'i:netherite_axe' : 'i:netherite_sword'; return [r, k.spear ? 'i:netherite_spear' : k.mace || k.axe ? 'i:netherite_sword' : null]; };
const kitDoll = (skin, k) => kbDoll(skin, ...kitHands(k), k.elytra);
const foeHand = (D, w) => ({ sword: 'i:netherite_sword', mace: 'i:mace', archer: 'i:bow', cart: 'i:crossbow_standby' })[w] || ({ sword: 'i:netherite_sword', mace: 'i:mace', spear: 'i:netherite_spear', range: D.arm === 'cart' ? 'i:crossbow_standby' : 'i:bow' })[D.ag] || 'i:netherite_sword';

// ---------- where the match is fought ----------
// a piece of the ground, cut open: what grows there, the grass, what lies below. All places at once when every round has another one
function kbLand(field, land) {
  const N = 22, H = 7, c = kbE('canvas', 'kbground'), g = (c.width = N * 16, c.height = H * 16, c.getContext('2d')); g.imageSmoothingEnabled = false; const put = (n, x, y) => { const i = document.createElement('canvas'); i.width = i.height = 16; iconTo(i, 'b:' + n, 0, 0, 16); g.drawImage(i, x * 16, (H - 1 - y) * 16); }, L = field === 'mix' ? ['plains', 'cherry', 'snowy', 'desert', 'badlands', 'taiga', 'savanna'] : [field];
  for (let x = 0; x < N; x++) { const b = L[Math.min(L.length - 1, Math.floor(x / N * L.length))], S = SOIL[b], m = Math.min(x, N - 1 - x), h = 3 + (land === 'flat' ? 0 : m < 2 ? 1 : m > 8 ? -1 : 0), k = 40 + BIOMES.findIndex(q => q[0] === b), G9 = GROW[b]; for (let y = 0; y <= h; y++) { const e = h - y; put(e === 0 ? MIXTOP[b] && MIXTOP[b](x, k) || S[0] : b === 'badlands' && e > 1 ? BANDS[(y + 7) % BANDS.length] : e <= 2 + (nz98(x, 1, k) > 0.6 ? 1 : 0) ? S[1] : S[3] || (nz98(x, y, k) > 0.88 ? 'coal_ore' : 'stone'), x, y); }
    if (nz98(x, 2, k) < G9[0]) { const T = Object.entries(G9[2]).filter(q => q[1]), one = Object.entries(G9[1]), all = one.reduce((n, q) => n + q[1], 0); if (T.length && nz98(x, 3, k) < 0.16) { const n = T[Math.floor(nz98(x, 4, k) * T.length)][0]; put(n + '_bottom', x, h + 1); put(n + '_top', x, h + 2); } else { let u = nz98(x, 5, k) * all; for (const q of one) if ((u -= q[1]) <= 0) { put(q[0], x, h + 1); break; } } } else if ((b === 'desert' || b === 'badlands') && nz98(x, 6, k) < 0.1) { put('cactus_side', x, h + 1); if (b === 'desert') put('cactus_side', x, h + 2); } }
  return c;
}
const fieldName = f => f === 'mix' ? 'A new place every round' : BIOMES.find(b => b[0] === f)[1];
const fieldPage = (R9, note) => ({ id: 'place', name: 'Place', page: add => { add.head('Where you fight', note || ''); add.icons([['i:compass', 'Surprise', () => fieldClean(R9().field) === 'mix', () => { R9().field = 'mix'; }]].concat(BIOMES.map(([id, name]) => ['c:b_' + id, name, () => R9().field === id, () => { R9().field = id; }])), 'Where you fight', true, true); add.words('The ground', [['hills', 'Gentle hills'], ['flat', 'Level']], () => landClean(R9().land), v => { R9().land = v; }); add.note('Both halves of the field mirror each other, so nobody stands better.'); } });

// ---------- the book itself ----------
// o: tabs() -> [{ id, name, page(add) }], left() -> what stands on the left page, ro() -> only to look at, changed()
function kitBook(o) {
  const el = kbE('div', 'kbook'), marks = kbE('div', 'kbmarks'), spread = kbE('div', 'kbspread'), P1 = kbE('section', 'kbpg kbleft'), P2 = kbE('section', 'kbpg kbright'), body = kbE('div', 'kbbody'), head = kbE('div', 'kbhead'), stage = kbE('div', 'kbstage'), row = kbE('div', 'kbrow'), piles = kbE('div', 'kbpiles'), land = kbE('div', 'kbland');
  marks.setAttribute('role', 'tablist'); stage.append(row, land, piles); P1.append(head, stage); P2.append(body); spread.append(P1, P2); el.append(marks, spread); let cur = o.tab || o.tabs()[0].id, paints = [], headKey = ''; const figs = new Map(), book = { el, get tab() { return cur; }, go(id) { if (id !== cur) turn(id); } };
  const ro = () => !!(o.ro && o.ro()), touch = () => { if (o.changed) o.changed(); paint(); };

  // ----- things to put on the right page -----
  const add = {
    head(t, note) { const h = kbE('h3', '', t); if (note) h.append(kbE('span', '', note)); body.append(h); return h; },
    note(t) { const p = kbE('p', 'kbnote', t); body.append(p); return p; },
    put(e) { body.append(e); return e; }, paint(f) { paints.push(f); },
    // pictures you colour in. items: [[picture, name, on(), set(v), locked]]; one: exactly one of them
    icons(items, label, one, keep) {   // keep: the pictures stay coloured, and the chosen one is circled
      const g = kbE('div', 'kbicons' + (keep ? ' kbkeep' : '')); g.setAttribute('role', one ? 'radiogroup' : 'group'); g.setAttribute('aria-label', label); body.append(g);
      for (const [pic, name, on, set, locked] of items) {
        const b = kbE('button', 'kbthing'), i = kbIcon(pic); b.type = 'button'; b.append(i.el, kbE('span', '', name)); if (one) b.setAttribute('role', 'radio'); if (locked) b.classList.add('locked'); let ex = 0.5, ey = 1;
        b.onpointerdown = e => { const r = i.el.getBoundingClientRect(); ex = clamp((e.clientX - r.left) / r.width, 0, 1); ey = clamp((e.clientY - r.top) / r.height, 0, 1); };
        b.onclick = () => { if (ro() || locked) { if (locked) kbMove(i.el, [{ transform: 'translateX(-3px)' }, { transform: 'translateX(3px)' }, { transform: 'none' }], 140); return; } const was = on(); if (one && was) return; set(!was); SFX.play(was ? 'click' : 'equip1', { vol: was ? 0.3 : 0.5, rate: was ? 0.75 : 1.1 }); b._p = [ex, ey]; touch(); if (!was) kbMove(i.el, [{ transform: 'scale(.82)' }, { transform: 'scale(1.16)' }, { transform: 'none' }], 260); };
        if (keep) { const w = kbE('span', 'kbic'); i.set(true); b.prepend(w); w.append(i.el, kbRing()); } g.append(b); paints.push(() => { const v = on(); if (!keep) i.set(v, true, ...(b._p || [])); b._p = null; b.classList.toggle('on', v); b.disabled = ro(); b.setAttribute(one ? 'aria-checked' : 'aria-pressed', v); });
      } return g;
    },
    // a row you fill with one stroke, like a brush. The first one again empties it
    rows(list) {
      const g = kbE('div', 'kbrows'); body.append(g);
      for (const [pic, name, V, get, set, off, note] of list) {
        const r = kbE('div', 'kbfill'), l = kbE('div', 'kblab', name), out = kbE('output'), bar = kbE('div', 'kbbar'), zero = V[0] === 0 ? 1 : 0, I = []; for (let i = zero; i < V.length; i++) { const c = kbIcon(pic), h = kbE('i', V[i] >= INF ? 'inf' : ''); h.append(c.el); bar.append(h); I.push(c); } bar.style.setProperty('--n', I.length); l.append(out); r.append(l, bar); g.append(r);
        bar.setAttribute('role', 'slider'); bar.setAttribute('aria-label', name); bar.setAttribute('aria-valuemin', 0); bar.setAttribute('aria-valuemax', V.length - 1); const idx = () => V.indexOf(get()), dead = () => ro() || !!(off && off());
        const put = i => { i = clamp(i, 0, V.length - 1); const was = idx(); if (i === was) return; set(V[i]); SFX.play('click', { vol: 0.42, rate: 0.75 + i / V.length * 0.95 }); touch(); if (i > was) for (let j = was + 1; j <= i; j++) if (I[j - zero]) kbMove(I[j - zero].el, [{ transform: 'translateY(0)' }, { transform: 'translateY(-7px) scale(1.12)' }, { transform: 'none' }], 200, 'ease-out', (j - was - 1) * 26); };
        let from = null; const at = x => { const b = bar.getBoundingClientRect(); return x < b.left - 6 && zero ? 0 : clamp(Math.floor((x - b.left) / b.width * I.length) + zero, zero, V.length - 1); };
        bar.onpointerdown = e => { if (dead()) return; e.preventDefault(); try { bar.setPointerCapture(e.pointerId); } catch (x) { /* */ } bar.focus({ preventScroll: true }); from = { i: at(e.clientX), was: idx(), moved: false }; if (!(zero && from.i === 1 && from.was === 1)) put(from.i); };
        bar.onpointermove = e => { if (!from) return; const i = at(e.clientX); if (i !== from.i) from.moved = true; if (from.moved) put(i); };
        bar.onpointerup = () => { if (from && !from.moved && zero && from.i === 1 && from.was === 1) put(0); from = null; }; bar.onpointercancel = () => { from = null; };
        bar.onkeydown = e => { if (dead()) return; const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) put(idx() + d); else if (e.key === 'Home') put(0); else if (e.key === 'End') put(V.length - 1); else return; e.preventDefault(); e.stopPropagation(); };
        paints.push(() => { const v = idx(), d = !!(off && off()); I.forEach((c, i) => c.set(!d && i + zero <= v, true, 0, 0.5)); r.classList.toggle('off', d); bar.tabIndex = dead() ? -1 : 0; out.textContent = d ? note || '' : get() === 0 ? 'none' : get() >= INF ? 'endless' : cnt(get()); bar.setAttribute('aria-valuenow', v); bar.setAttribute('aria-valuetext', out.textContent); });
      }
    },
    // words, the chosen one circled
    words(name, V, get, set) {
      const r = kbE('div', 'kbsay' + (name ? '' : ' kbquick')), g = kbE('div', 'kbwords'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', name); if (name) r.append(kbE('div', 'kblab', name)); r.append(g); body.append(r);
      for (const [v, t, pics, id] of V) { const b = kbE('button'); b.type = 'button'; if (id) b.id = id; b.setAttribute('role', 'radio'); for (const p of pics || []) { const i = kbIcon(p, 'sm'); i.set(true); b.append(i.el); } b.append(kbE('span', '', t)); b.append(kbRing()); b.onclick = () => { if (ro() || get() === v) return; set(v); SFX.play('click', { vol: 0.4, rate: 1.2 }); touch(); }; g.append(b); paints.push(() => { const on = get() === v; b.classList.toggle('on', on); b.disabled = ro(); b.setAttribute('aria-checked', on); }); }
    },
    kit(K, quick) {
      if (quick) add.words('', quick.map(q => [q.id, q.name, q.pics, q.bid]), () => { const h = quick.find(q => q.on(K())); return h ? h.id : null; }, id => quick.find(q => q.id === id).set(K()));
      const t = (key, pic, name) => [pic, name, () => K()[key], v => { const k = K(); k[key] = v; if (v && key === 'mace') k.axe = false; if (v && key === 'axe') k.mace = false; if (v && key === 'elytra' && !k.rockets) k.rockets = 8; }];
      add.head('Weapons and tricks'); add.icons([['i:netherite_sword', 'Sword', () => true, () => {}, true], t('mace', 'i:mace', 'Mace'), t('axe', 'i:netherite_axe', 'Axe'), t('spear', 'i:netherite_spear', 'Spear'), t('wind', 'i:wind_charge', 'Wind charge'), t('pearl', 'i:ender_pearl', 'Pearls'), t('elytra', 'i:elytra', 'Elytra'), t('speed', 'i:speed_potion', 'Speed II')], 'Weapons and tricks');
      { const w = kbE('div', 'kbline'), h = add.head('Armor'), g = add.icons(KITMATS.map(([m, n, p]) => [p, n, () => K().mat === m, () => { K().mat = m; }]), 'Armor', true); body.insertBefore(w, h); w.append(h, g); }
      add.head('Supplies', ro() ? '' : 'Stroke along a row to fill it'); add.rows(KITSUP.map(([k, p, n]) => [p, n, STEPS[k], () => K()[k], v => { K()[k] = v; }, k === 'rockets' ? () => !K().elytra : null, 'needs the elytra']));
    },
  };

  // ----- the left page: who fights, dressed as chosen, and what lies at his feet -----
  function paintLeft() {
    const L = o.left(cur), hk = [L.title, L.sub, L.big, L.err].join('|'); if (hk !== headKey) { headKey = hk; head.replaceChildren(); if (L.big) head.append(kbE('p', 'mpbig', L.big)); if (L.title) head.append(kbE('h3', '', L.title)); if (L.sub) head.append(kbE('p', '', L.sub)); if (L.err) { const e = kbE('p', 'mperr', L.err); e.setAttribute('role', 'alert'); head.append(e); } }
    row.className = 'kbrow n' + (L.figs.length < 2 ? 1 : L.figs.length < 3 ? 2 : L.figs.length < 5 ? 4 : 12) + (L.figs.length > 6 ? ' two' : ''); const seen = new Set();
    L.figs.forEach((f, i) => {
      seen.add(f.id); let q = figs.get(f.id); if (!q) { q = { box: kbE(f.tap ? 'button' : 'div', 'kbfig'), key: '', pic: kbE('div', 'kbpic'), lab: kbE('div', 'kbtag') }; if (f.tap) { q.box.type = 'button'; q.box.onclick = () => q.tap(); } q.box.append(q.pic, q.lab); figs.set(f.id, q); kbMove(q.box, [{ transform: 'translateY(-60px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1, offset: 0.6 }, { transform: 'scaleY(.93)', offset: 0.75 }, { transform: 'none' }], 330); }
      q.tap = f.tap; if (f.label) { q.box.setAttribute('aria-label', f.label); q.box.title = f.label; } if (q.key !== f.key) { const had = q.key; q.key = f.key; q.pic.replaceChildren(f.draw()); if (had) kbMove(q.pic, [{ transform: 'scale(1.05,.93)' }, { transform: 'scale(.98,1.04)' }, { transform: 'none' }], 240); }
      const lk = (f.name || '') + '|' + (f.sub || '') + '|' + (f.stamp || ''); if (q.lk !== lk) { const st = q.stamp; q.lk = lk; q.lab.replaceChildren(); if (f.name) q.lab.append(kbE('b', '', f.name)); if (f.sub) q.lab.append(kbE('span', '', f.sub)); q.stamp = f.stamp; const old = q.box.querySelector('.kbstamp'); if (old) old.remove(); if (f.stamp) { const s = kbE('div', 'kbstamp', f.stamp); q.box.append(s); if (st !== undefined && !st) { kbMove(s, [{ transform: 'rotate(-13deg) scale(2)', opacity: 0 }, { transform: 'rotate(-13deg) scale(.94)', opacity: 1, offset: 0.7 }, { transform: 'rotate(-13deg) scale(1)' }], 210, 'ease-in'); SFX.play('click', { vol: 0.6, rate: 0.6 }); } } if (q.stamp === undefined) q.stamp = ''; }
      if (row.children[i] !== q.box) row.insertBefore(q.box, row.children[i] || null);
    });
    for (const [id, q] of figs) if (!seen.has(id)) { figs.delete(id); q.box.remove(); }
    const gk = L.ground ? L.ground.join() : ''; if (land.dataset.k !== gk) { const had = land.dataset.k; land.dataset.k = gk; land.replaceChildren(); if (gk) { land.append(kbLand(...L.ground)); if (had != null) kbMove(land.firstChild, [{ transform: 'translateY(16px)', opacity: 0.3 }, { transform: 'none', opacity: 1 }], 220); } } el.classList.toggle('onland', !!gk);
    // the piles: one heap for every kind of thing, as high as the row is full
    const K = L.kit, want = []; if (K) { const one = [K.wind && 'i:wind_charge', K.pearl && 'i:ender_pearl', K.speed && 'i:speed_potion'].filter(Boolean); if (one.length) want.push(['odds', one]); for (const [k, p] of KITSUP) { const v = STEPS[k].indexOf(K[k]); if (v > 0 && !(k === 'rockets' && !K.elytra)) want.push([k, Array(Math.ceil(v / (STEPS[k].length - 1) * 6)).fill(p)]); } }
    const have = new Map([...piles.children].map(e => [e.dataset.k, e])); let after = null; for (const [k, A] of want) { let h = have.get(k); const fresh = !h; if (!h) { h = kbE('div', 'kbheap'); h.dataset.k = k; } have.delete(k); const n9 = after ? after.nextSibling : piles.firstChild; if (n9 !== h) piles.insertBefore(h, n9); after = h; while (h.children.length > A.length) h.lastChild.remove(); A.forEach((p, i) => { let c = h.children[i]; if (c && c.dataset.p === p) return; const ic = kbIcon(p); ic.set(true); ic.el.dataset.p = p; const [x, y] = [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [1, 2]][i]; ic.el.style.cssText = `left:${x * 27}%;bottom:${y * 27}%;z-index:${i}`; if (c) c.replaceWith(ic.el); else h.append(ic.el); if (paintLeft.done) kbMove(ic.el, [{ transform: `translateY(-${130 + y * 10}px) rotate(-30deg)`, opacity: 0 }, { transform: 'translateY(0) rotate(4deg)', opacity: 1, offset: 0.66 }, { transform: 'translateY(-6px)', offset: 0.82 }, { transform: 'none' }], 340, 'ease-in', fresh ? i * 30 : 0); }); }
    for (const h of have.values()) h.remove(); paintLeft.done = true; el.classList.toggle('nokit', !want.length);
  }
  function paint() { const A = o.tabs(); if (!A.some(t => t.id === cur) || marks.dataset.k !== A.map(t => t.id + t.name).join()) { build(); return; } paintLeft(); paints.forEach(f => f()); }
  function build() {
    const A = o.tabs(); if (!A.some(t => t.id === cur)) cur = A[0].id; marks.dataset.k = A.map(t => t.id + t.name).join(); marks.replaceChildren(); A.forEach(t => { const b = kbE('button', t.id === cur ? 'on' : ''); b.append(kbE('span', 'lg', t.name), kbE('span', 'sh', t.short || t.name)); b.setAttribute('aria-label', t.name); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', t.id === cur); b.dataset.tab = t.id; b.onclick = () => { if (t.id !== cur) turn(t.id); }; marks.append(b); });
    paints = []; body.replaceChildren(); body.scrollTop = 0; body.className = 'kbbody kb-' + cur; A.find(t => t.id === cur).page(add); paint();
  }
  // turning the page: the leaf swings over the spine
  function turn(id) { const A = o.tabs().map(t => t.id), back = A.indexOf(id) < A.indexOf(cur); cur = id; SFX.play('click', { vol: 0.35, rate: 1.35 }); build(); kbMove(P2, back ? [{ transform: 'perspective(1500px) rotateY(-62deg)', filter: 'brightness(.8)' }, { transform: 'none', filter: 'none' }] : [{ transform: 'perspective(1500px) rotateY(-38deg)', filter: 'brightness(.86)' }, { transform: 'none', filter: 'none' }], 260, 'cubic-bezier(.2,.7,.3,1)'); if (o.turned) o.turned(cur); }
  book.paint = paint; book.build = build; return book;
}
// the red circle around a chosen word, drawn with a pen: not quite round, and the ends do not meet
const kbRing = () => { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 100 40'); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('class', 'kbring'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', 'M22 5C48 0 88 2 96 15c7 13-18 22-46 22C22 38 2 32 3 19 4 9 24 3 54 4'); p.setAttribute('pathLength', '1'); s.append(p); return s; };

// ---------- the pages with all the fighters ----------
// c: open(D), n(D) how many are chosen, tap(D), extra() below the list
function kbRoster(add, c) {
  const bar = kbE('div', 'kbfind'), list = kbE('div', 'kblist'); list.id = 'duelList'; add.put(bar); add.put(list); let cards = []; if (kbRoster.io) kbRoster.io.disconnect();
  const io = kbRoster.io = new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { io.unobserve(e.target); const s = skinCanvas(duelSkin(e.target._d), 68); s.style.cssText = 'image-rendering:pixelated'; e.target.replaceChildren(s); } }, { rootMargin: '400px' });
  const show = () => {
    list.replaceChildren(); cards = []; const L = DUELS.filter(D => c.open(D) && duelShown(D));
    for (let lv = 5; lv; lv--) { const Q = L.filter(D => D.lv === lv); if (!Q.length) continue; const h = kbE('h4', '', LEVELS[lv]), k = OWN_KIT[lv]; h.append(kbE('span', '', (k.totems ? k.totems + (k.totems > 1 ? ' totems' : ' totem') : 'no totem') + ', ' + k.gaps + ' apples' + (k.boxes ? ', ' + k.boxes + (k.boxes > 1 ? ' restocks' : ' restock') : ''))); const g = kbE('div', 'kbfighters');
      for (const D of Q) { const b = kbE('button', 'fighter'), p = kbE('div', 'fpic'), rec = G.save.duels[D.key], nm = fighterName(D); b.type = 'button'; b.title = D.tag + '. ' + duelAbout(D); p._d = D; const n = kbE('em'); b.append(p, kbE('b', '', nm), n, kbRing()); if (rec) b.append(kbE('span', 'rec', rec.w + ' won, ' + rec.l + ' lost')); io.observe(p); b.onclick = () => c.tap(D, b); g.append(b); cards.push(() => { const v = c.n(D); b.classList.toggle('on', v > 0); n.textContent = v > 1 ? '\u00d7' + v : ''; b.setAttribute('aria-label', nm + ', ' + D.tag + (v ? ', chosen' + (v > 1 ? ' ' + v + ' times' : '') : '')); b.setAttribute('aria-pressed', v > 0); }); } list.append(h, g); }
    if (!L.length) list.append(kbE('p', 'kbnote', 'Nobody fits. Change the search.')); cards.forEach(f => f());
  };
  const inp = kbE('input'); inp.type = 'search'; inp.placeholder = 'Find a name'; inp.setAttribute('aria-label', 'Find a fighter'); inp.value = DF.q; inp.oninput = () => { DF.q = inp.value.trim().toLowerCase(); show(); }; bar.append(inp);
  const sel = (label, key, V) => { const s = kbE('select'); s.setAttribute('aria-label', label); for (const [v, t] of V) { const q = kbE('option', '', t); q.value = v; s.append(q); } s.value = String(DF[key]); s.onchange = () => { DF[key] = key === 'lv' ? +s.value : s.value; show(); }; bar.append(s); };
  sel('Difficulty', 'lv', [['0', 'Level'], ...[5, 4, 3, 2, 1].map(l => [String(l), LEVELS[l]])]); sel('Gear', 'gear', [['', 'Armor'], ...Object.entries(GEARS)]); sel('Weapon', 'arm', [['', 'Weapon'], ...Object.entries(ARMG)]);
  if (c.random) { const b = kbE('button', 'kblink', 'Surprise me'); b.type = 'button'; b.onclick = c.random; bar.append(b); } show(); add.paint(() => cards.forEach(f => f())); if (c.extra) c.extra(add, show);
}

// ---------- the book of a duel: opponents, your kit, their kit, the rules ----------
const FOE_ARMS = [['own', 'i:writable_book', 'Their own'], ['sword', 'i:netherite_sword', 'Sword'], ['mace', 'i:mace', 'Mace'], ['archer', 'i:bow', 'Bow'], ['cart', 'i:tnt_minecart', 'Carts']];
const DUEL_QUICK = { Light: ['i:totem_of_undying'], Geared: ['i:golden_apple'], Stacked: ['c:tnt'] };
function duelBook(changed) {
  const c = () => G.save.duelCfg, me = () => c().me, foe = () => c().foe, foes = () => duelList(c()), quick = (P, pics) => Object.keys(P).map(k => ({ id: k, name: k, pics: pics[k], on: o => Object.keys(P[k]).every(q => o[q] === P[k][q]), set: o => Object.assign(o, P[k]) }));
  const myDoll = () => ({ id: 'me', key: ['me', shSkin(), me().mat, kitHands(me()), me().elytra, myTrim()].join(), draw: () => kitDoll(trimKey(dress(shSkin(), me().mat, 15), myTrim()), me()) });
  const line = () => { const n = {}; return foes().map(D => { const i = n[D.key] = (n[D.key] || 0) + 1; return { id: D.key + '#' + i, key: D.key + foe().weapon, name: '', label: fighterName(D) + ': tap to send away', draw: () => kbDoll(duelSkin(D, i), foeHand(D, foe().weapon)), tap: () => { const v = c().foes[D.key] - 1; if (v > 0) c().foes[D.key] = v; else delete c().foes[D.key]; SFX.play('click', { vol: 0.4, rate: 0.7 }); done(); } }; }); };
  const done = () => { changed(); book.paint(); };
  const book = kitBook({ changed, tab: 'who',
    tabs: () => [{ id: 'who', name: 'Opponents', short: 'Foes', page: add => kbRoster(add, { open: duelOpen, n: D => c().foes[D.key] || 0, random: () => { const D = duelRandom(DUELS.filter(duelShown)); if (!D) return; c().foes = { [D.key]: 1 }; SFX.play('equip1', { vol: 0.5 }); done(); },
      tap: (D, b) => { if (foes().length >= DUEL_MAX) { kbMove(b, [{ transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'none' }], 160); toast(DUEL_MAX + ' at once is the most. Tap one on the left page to send them away', 2600); return; } c().foes[D.key] = (c().foes[D.key] || 0) + 1; SFX.play('click', { vol: 0.5, rate: 1.1 }); done(); },
      extra: (add, show) => { const f = add.note('A real opponent? '), a = kbE('button', 'kblink', 'Multiplayer'); a.type = 'button'; a.dataset.act = 'friend'; f.append(a); const n = DUELS.filter(D => !duelOpen(D)).length; if (!n) return; const p = add.note(n + ' more fighters join as you play the chapters they appear in. '), b = kbE('button', 'kblink', 'Unlock everybody now'); b.type = 'button'; b.onclick = () => { G.save.duelAll = true; persist(); SFX.play('levelup', { vol: 0.5 }); p.remove(); show(); }; p.append(b); } }) },
      { id: 'me', name: 'Your kit', short: 'You', page: add => add.kit(me, quick(DUEL_PRE.me, DUEL_QUICK)) },
      { id: 'foe', name: 'Their kit', short: 'Them', page: add => { const radio = (V, key) => V.map(([v, p, n]) => [p, n, () => foe()[key] === v, () => { foe()[key] = v; }]); add.head('Weapon'); add.icons(radio(FOE_ARMS, 'weapon'), 'Their weapon', true); add.words('How good they are', DUEL_SEG.skill, () => foe().skill, v => { foe().skill = v; }); add.words('Their cobwebs', DUEL_SEG.webs, () => foe().webs, v => { foe().webs = v; }); add.words('How hard they hit', DUEL_SEG.dmg, () => foe().dmg, v => { foe().dmg = v; });
        add.head('Supplies', 'For each of them'); add.icons([['i:writable_book', 'Their own', () => !!foe().own, v => { foe().own = v; }], ['i:speed_potion', 'Speed II', () => foe().speed, v => { foe().speed = v; }]], 'Supplies'); add.rows([KITSUP[0], KITSUP[1], KITSUP[4]].map(([k, p, n]) => [p, n, STEPS[k], () => foe()[k], v => { foe()[k] = v; }, () => foe().own, 'their own'])); } },
      fieldPage(c), { id: 'rules', name: 'Rules', page: add => { add.head('Rules'); add.rows([['i:nether_star', 'Rounds to win', DUEL_SEG.rounds.map(q => q[0]), () => c().rounds, v => { c().rounds = v; }]]); add.icons([['i:netherite_scrap', 'Armor wears', () => c().wear, v => { c().wear = v; }]], 'Armor'); add.words('When there are several', DUEL_SEG.turns, () => c().turns, v => { c().turns = v; });
        const p = add.note(''), b = kbE('button', 'kblink', 'Start the book again from the beginning'); b.type = 'button'; b.id = 'dReset'; b.onclick = () => { G.save.duelCfg = DUEL_DEF(); SFX.play('click', { vol: 0.5, rate: 0.7 }); done(); }; p.append(b); const g = G.save.duels.group; if (g) add.note('Your fights against groups: ' + g.w + ' won, ' + g.l + ' lost'); } }],
    left: tab => { const L = foes(), names = duelNames(L);
      if (tab === 'place') return { title: fieldName(fieldClean(c().field)), sub: c().field === 'mix' ? 'None comes twice before you have seen them all' : 'Every round', ground: [fieldClean(c().field), landClean(c().land)], figs: [myDoll()].concat(line().slice(0, 1).map(f => Object.assign(f, { tap: null, label: '' }))) };
      if (tab === 'me') return { title: 'You', figs: [myDoll()], kit: normKit(me()) };
      if (tab === 'rules') return { title: 'The match', sub: L.length ? 'You against ' + names : 'Nobody chosen yet', figs: [Object.assign(myDoll(), { name: 'You' })].concat(line().slice(0, 1).map(f => Object.assign(f, { tap: null, label: '', name: L.length > 1 ? L.length + ' of them' : fighterName(L[0]) }))) };
      const F = foe(), kit = tab === 'foe' && !F.own ? Object.assign({}, KIT0, { wind: false, pearl: false, elytra: false, speed: F.speed, totems: F.totems, gaps: F.gaps, boxes: F.boxes, webs: F.webs === 'on' ? 32 : 0 }) : null;
      return { title: L.length ? L.length > 1 ? L.length + ' opponents' : fighterName(L[0]) : 'Nobody chosen yet', sub: L.length > 1 ? 'Tap one to send them away' : L.length ? L[0].tag : 'Tap the fighters you want to face', figs: line(), kit }; } });
  book.build(); return book;
}
// the whole screen of a duel
function buildDuels() {
  const $ = id => document.getElementById(id), foot = () => { const L = duelList(G.save.duelCfg); $('dSum').textContent = L.length ? 'You against ' + duelNames(L) : 'Choose at least one opponent'; $('dFight').disabled = !L.length; };
  const keep = buildDuels.book ? buildDuels.book.tab : null, book = buildDuels.book = duelBook(() => { persist(); foot(); }); if (keep) book.go(keep); $('dBook').replaceChildren(book.el); foot(); $('dFight').onclick = () => { SFX.play('click', { vol: 0.5 }); if (LIB.on) { libHide(); LIB.back = 'duels'; } startDuel(); };
}

// ---------- the book of a duel with a friend ----------
// act: rules() after every change of the kit, who(D) when you take another fighter
function friendBook(act) {
  const host = vsHost(), r = () => VS.rules, D9 = c => c && DUELS.find(d => d.key === c.who), who = i => D9(i ? VS.you : VS.me), nm = i => { const c = i ? VS.you : VS.me; return c ? c.name : 'Your friend'; }, kitOf = i => (i === 0) === host ? r().a : r().b || r().a;
  const skin = (D, mat) => D.mat || !D.skin ? dress(D.key === 'Bandit' ? BANDIT_SKINS[0] : D.key === 'Pirate' ? CREW[0][1] : CAST[D.key].skin, mat, D.k ? 15 : 14) : D.skin, quick = VSKITS.map(k => { const K = normKit(k.k); return { id: k.id, name: k.name, pics: k.icon, on: o => kitSame(o, K), set: o => Object.assign(o, K) }; });
  const kitTab = (id, name, K) => ({ id, name, short: /^Your/.test(name) ? 'You' : nm(1), page: add => add.kit(K, quick.map(q => Object.assign({ bid: id === 'a' ? 'kit_' + q.id : '' }, q))) });
  const book = kitBook({ changed: act.rules, tab: 'a', ro: () => !host && book.tab !== 'who',
    tabs: () => (r().b ? [kitTab('a', host ? 'Your kit' : nm(1) + '\u2019s kit', () => r().a), kitTab('b', host ? nm(1) + '\u2019s kit' : 'Your kit', () => r().b)] : [Object.assign(kitTab('a', 'Kit for both', () => r().a), { short: 'Kit' })]).concat({ id: 'who', name: 'Your fighter', short: 'Fighter', page: add => kbRoster(add, { extra: add => add.note('More skins are in the shop, in the main menu.'), open: D => shOwn('skin', D.key) || D.key === VS.me.who, n: D => VS.me.who === D.key ? 1 : 0, tap: D => { if (VS.me.who === D.key) return; act.who(D); SFX.play('equip1', { vol: 0.5 }); book.paint(); } }) }, fieldPage(r, host ? '' : nm(1) + ' decides'),
      { id: 'rules', name: 'Rules', page: add => { add.head('Rules', host ? '' : nm(1) + ' decides'); add.rows([['i:nether_star', 'Rounds to win', DUEL_SEG.rounds.map(q => q[0]), () => r().rounds, v => { r().rounds = v; }]]); add.icons([['c:shulker', 'Same kit', () => !r().b, v => { r().b = v ? null : normKit(r().a); }], ['i:netherite_scrap', 'Armor wears', () => r().wear, v => { r().wear = v; }]], 'Rules'); add.words('How hard hits are', DUEL_SEG.dmg, () => r().dmg, v => { r().dmg = v; }); } }),
    left: tab => { const S = act.state(), F = [0, 1].filter(who).map(i => { const D = who(i), K = kitOf(i); return { id: 'p' + i, key: [D.key, K.mat, kitHands(K), K.elytra, i ? VS.you && VS.you.t : myTrim()].join(), draw: () => kitDoll(trimKey(skin(D, K.mat), i ? VS.you && VS.you.t : myTrim()), K), name: nm(i) + (i ? '' : ' (you)'), sub: fighterName(D), stamp: VS.ready[i] ? 'Ready' : '' }; }); return { big: S.big, title: S.big ? '' : VS.you ? 'You found each other' : 'Waiting for your friend', sub: S.sub, err: S.err, figs: F, ground: tab === 'place' ? [fieldClean(r().field), landClean(r().land)] : null, kit: tab === 'b' ? r().b : tab === 'a' ? r().a : null }; } });
  book.build(); return book;
}
