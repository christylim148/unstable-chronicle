// ===== ARMOR TRIMS =====
// The game's own 18 patterns and 11 materials (build.py puts them into __A.trims as eight grey steps; the colors come from Minecraft's palettes).
// A set is four pieces, each "pattern.material" or empty: "ward.gold,silence.gold,,rib.netherite". It is laid over whatever armor a fighter really wears, piece by piece:
// a piece that is broken or not there has no trim, and the trim an episode's armor was born with gives way to yours.
const TRPIECE = ['helmet', 'chestplate', 'leggings', 'boots'], TRNAME = { wayfinder: 'Wayfinder' }, trCap = s => TRNAME[s] || s[0].toUpperCase() + s.slice(1);
const TRC = { img: null, px: null, lay: new Map(), mats: new Map(), item: new Map(), avg: null };
const trData = () => (window.__A && window.__A.trims) || { pat: [], mat: [], pal: {} };
// only patterns and materials that exist; anything else becomes "no trim"
function trimClean(s) { const D = trData(), L = String(s || '').split(',').slice(0, 4).map(q => { const [p, m] = q.split('.'); return D.pat.includes(p) && D.mat.includes(m) ? p + '.' + m : ''; }); while (L.length < 4) L.push(''); return L.some(Boolean) ? L.join() : ''; }
const trimPieces = code => { const L = String(code || '').split(','); return [0, 1, 2, 3].map(i => { const [p, m] = (L[i] || '').split('.'); return p && m ? { p, m } : null; }); };
// on armor of its own metal a trim is painted in darker colors, as in the game: gold on gold would not be seen
const trPal = (mat, armor) => trData().pal[armor === mat && trData().pal[mat + '_darker'] ? mat + '_darker' : mat] || trData().pal.iron;
const trCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = false; return [c, g]; };
// a rectangle of the grey picture in one palette
function trPaint(x, y, w, h, pal) {
  if (!TRC.px) { if (!TRC.img) return null; const [c, g] = trCanvas(TRC.img.width, TRC.img.height); g.drawImage(TRC.img, 0, 0); TRC.px = g.getImageData(0, 0, c.width, c.height); }
  const [c, g] = trCanvas(w, h), o = g.createImageData(w, h), S = TRC.px, C = pal.map(q => [parseInt(q.slice(0, 2), 16), parseInt(q.slice(2, 4), 16), parseInt(q.slice(4, 6), 16)]);
  for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) { const i = ((y + b) * S.width + x + a) * 4, j = (b * w + a) * 4; if (S.data[i + 3] < 128) continue; const q = C[Math.min(7, Math.round(S.data[i] / 32))]; o.data[j] = q[0]; o.data[j + 1] = q[1]; o.data[j + 2] = q[2]; o.data[j + 3] = 255; } g.putImageData(o, 0, 0); return c;
}
// the trim of one pattern in one material: 64 x 32, like the armor's own picture
function trLayer(p, m, armor, legs) { const D = trData(), i = D.pat.indexOf(p), dark = armor === m && !!D.pal[m + '_darker'], k = [p, m, dark, legs].join(); let c = TRC.lay.get(k); if (!c) { c = trPaint(legs ? 64 : 0, i * 32, 64, 32, trPal(m, armor)); if (c) TRC.lay.set(k, c); } return c; }
// ---------- what is he wearing? ----------
// where each piece lies in the armor's picture: helmet, chestplate, boots in the first one, the leggings fill the second
const TRREG = [[0, 0, 64, 16], [16, 16, 40, 16], [0, 0, 64, 32], [0, 16, 16, 16]], TRKNOWN = ['netherite', 'diamond', 'iron', 'gold', 'chainmail', 'leather'];
function trPix(img, r) { const [, g] = trCanvas(r[2], r[3]); g.drawImage(img, r[0], r[1], r[2], r[3], 0, 0, r[2], r[3]); return g.getImageData(0, 0, r[2], r[3]).data; }
// the material of a piece. The sets of the episodes mix netherite, diamond and trims, but every dot without a trim is still exactly the one of the plain armor: the most of them decide
function trMat(img, i) {
  let L = TRC.mats.get(img); if (!L) TRC.mats.set(img, L = []); if (L[i] !== undefined) return L[i]; const E = R.equip, me = trPix(img, TRREG[i]); let best = 'netherite', bs = -1, any = false; for (let j = 3; j < me.length; j += 4) if (me[j] > 128) { any = true; break; } if (!any) return L[i] = null;
  for (const k of TRKNOWN) { const e = E[i === 2 ? k + '_legs' : k]; if (!e) continue; if (e === img) return L[i] = k; const q = trPix(e, TRREG[i]); let same = 0, d = 0; for (let j = 0; j < me.length; j += 4) if (me[j + 3] > 128 && q[j + 3] > 128) { const z = Math.abs(me[j] - q[j]) + Math.abs(me[j + 1] - q[j + 1]) + Math.abs(me[j + 2] - q[j + 2]); if (z < 6) same++; d += z; } const v = same * 1000 - d / 100; if (v > bs || bs < 0 && k === 'netherite') { bs = v; best = k; } } return L[i] = best;
}
// his armor with your trim: the two pictures (outer armor, leggings) for the sprite and for the figure on the trim page
function trArmor(A, code) {
  const T = trimPieces(code), E = R.equip, o = Object.assign({}, A), worn = [A.helmet, A.chest, A.legsOn, A.boots], [c, g] = trCanvas(64, 32), [l, h] = trCanvas(64, 32); if (A.tex) g.drawImage(A.tex, 0, 0, 64, 32); if (A.legs) h.drawImage(A.legs, 0, 0, 64, 32);
  if (A.chestTex) { const r = TRREG[1]; g.clearRect(...r); g.drawImage(A.chestTex, ...r, ...r); o.chestTex = null; }
  T.forEach((t, i) => { const src = i === 2 ? A.legs : i === 1 && A.chestTex || A.tex; if (!t || !worn[i] || !src) return; const m = trMat(src, i), r = TRREG[i], q = i === 2 ? h : g, plain = m && E[i === 2 ? m + '_legs' : m], lay = trLayer(t.p, t.m, m, i === 2); if (!lay) return; if (plain) { q.clearRect(...r); q.drawImage(plain, ...r, ...r); } q.drawImage(lay, ...r, ...r); });
  o.tex = A.tex && c; o.legs = A.legs && l; return o;
}
// a sprite with your trim on it; made once, kept with the sprite it came from
function trimmed(sk, code) {
  if (!code || !sk || !sk.src || !sk.src[2] || sk.src[2].empty || !TRC.img) return sk; if (sk.trK === code) return sk.trV; const M = sk.trM || (sk.trM = new Map()); let v = M.get(code);
  if (!v) { const [img, slim, A] = sk.src; v = buildSprite(img, slim, trArmor(A, code)); v.face = sk.face; if (sk.glow) v.glow = sk.glow; v.of = sk; if (M.size > 12) M.clear(); M.set(code, v); } sk.trK = code; sk.trV = v; return v;
}
// In a few chapters he counts as armored (it is only not drawn, because the picture was the bare skin). With a trim of your own that armor is shown, and what has broken is gone.
// Whoever has nothing on or nothing in his hands there stays as he is
function trShown(p) { if (G.lastKind !== 'story' || !p.human || p.disarm17 || p.armorMat === 'none' || !(p.armor > .3) || !R.raw || !R.raw[p.skin]) return null; return R.skins[dress(p.skin, 'netherite', p.armor > .95 ? 15 : p.armor > .8 ? 7 : p.armor > .6 ? 6 : 2)]; }
// the same under a name, for the pages that ask for a sprite by name
function trimKey(key, code) { const sk = R.skins[key]; if (!code || !sk) return key; const v = trimmed(sk, code); if (v === sk) return key; const k = key + '~' + code; R.skins[k] = v; return k; }
// ---------- whose trim is it? ----------
const TRSETS = ['ward.gold,silence.gold,silence.gold,silence.gold', 'eye.amethyst,spire.quartz,spire.quartz,eye.amethyst', 'snout.redstone,rib.redstone,rib.redstone,vex.redstone'];
function normTrims(d) { d = d && typeof d === 'object' ? d : {}; const S = Array.isArray(d.sets) ? d.sets : TRSETS; return { on: [0, 1, 2, 3].includes(d.on) ? d.on : 0, sets: [0, 1, 2].map(i => trimClean(typeof S[i] === 'string' ? S[i] : TRSETS[i])) }; }
const trimSet = n => n > 0 && G.save && G.save.trims ? shTrim(G.save.trims.sets[n - 1] || '') : '', myTrim = () => G.save && G.save.trims ? trimSet(G.save.trims.on) : '';
// yours for whoever you steer; what a friend wears is told by his game (trim9)
function trimOf(p) { if (p.trim9 != null) return p.trim9; if (p.human && !p.remote) return p.lp ? lpTrim(p.lp - 1) : myTrim(); if (G.mode === 'menu' && (p.castKey === 'Wemmbu' && !EP().ff || p.castKey === 'FlameFrags' && EP().ff)) return myTrim(); return ''; }
// ---------- icons of single pieces: the game lays a small colored trim over the item, the same for every pattern ----------
function trItem(i, m, armor) { const dark = armor === m && !!trData().pal[m + '_darker'], k = i + m + dark; let c = TRC.item.get(k); if (!c) { c = trPaint(16 * i, 32 * trData().pat.length, 16, 16, trPal(m, armor)); if (c) TRC.item.set(k, c); } return c; }
function drawTrimItem(g, i, code, armor, x, y, w) { const t = trimPieces(code)[i]; if (!t || !TRC.img) return; const c = trItem(i, t.m, armor); if (c) { const s = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(c, x, y, w, w); g.imageSmoothingEnabled = s; } }
// ---------- the armor stand in the library: netherite with the set that is worn. pa and pb are the same without trims, mats the material of the trim on each piece ----------
function standArmor() { const E = R.equip, code = myTrim(), T = trimPieces(code), o = trArmor({ tex: E.netherite, legs: E.netherite_legs, helmet: 1, chest: 1, legsOn: 1, boots: 1 }, code); return { code, a: o.tex, b: o.legs, pa: E.netherite, pb: E.netherite_legs, mats: T.map(t => t && t.m) }; }
