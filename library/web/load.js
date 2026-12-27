import * as THREE from 'three';
// The geometry comes as differences between neighbouring points, low and high bytes apart (library/packgeo.py): put back together, byte for byte
function unpack(b, J) {
  let at = 0, size = 0; const list = m => [[m.p, 4, 2], [m.nm, 4, 1], [m.uv, 2, 2], [m.uv1, 2, 2], [m.t, 4, 1]].filter(q => q[0] != null); for (const m of J.meshes) { for (const [o, c, w] of list(m)) size = Math.max(size, o + m.n * c * w); size = Math.max(size, m.ix + m.i * m.w); } const B = new ArrayBuffer(size + 7 & ~7);
  for (const m of J.meshes) {
    const n = m.n; for (const [o, c, w] of list(m)) { const a = w === 2 ? new Uint16Array(B, o, n * c) : new Uint8Array(B, o, n * c); for (let q = 0; q < c; q++) { let p = 0; if (w === 2) { for (let i = 0, h = at + n; i < n; i++) { const v = b[at + i] | b[h + i] << 8; p += v >> 1 ^ -(v & 1); a[i * c + q] = p; } at += 2 * n; } else { for (let i = 0; i < n; i++) { const v = b[at + i]; p += v >> 1 ^ -(v & 1); a[i * c + q] = p; } at += n; } } }
    const k = m.i, x = m.w === 2 ? new Uint16Array(B, m.ix, k) : new Uint32Array(B, m.ix, k); let hi = 0; for (let i = 0; i < k; i++) { const v = b[at + i] | b[at + k + i] << 8 | b[at + 2 * k + i] << 16, y = hi - (v >> 1 ^ -(v & 1)); x[i] = y; if (y >= hi) hi = y + 1; } at += 3 * k;
  } return B;
}
const gunzip = b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
export async function loadAssets(base, onProgress = () => {}) {
  const get = typeof base === 'function' ? base : f => base + f, man = await (await fetch(get('manifest.json'))).json(), A = { tex: {} }; let done = 0; const total = man.tex.length + 2, tick = () => onProgress(++done / total);
  const element = f => new Promise((ok, no) => { const i = new Image(); i.onload = async () => { try { if (i.decode) await i.decode(); } catch (e) { } ok(i); }; i.onerror = () => no(new Error('image ' + f)); i.src = get(f); });
  // Chrome and Edge unpack a picture a second time, and on the page's own thread, when it goes to the graphics chip. As a bitmap it is unpacked once, in the background, dot for dot the same. (lm_*_2 are also read here, the right way up)
  const inBack = !!navigator.userAgentData && typeof createImageBitmap === 'function', img = async (f, alpha) => {
    let t = null; if (inBack && !/^lm_\w+_2\./.test(f)) { try { const bm = await createImageBitmap(await (await fetch(get(f))).blob(), { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); t = new THREE.Texture(bm); t.flipY = false; t.userData.file = f; } catch (e) { t = null; } }
    if (!t) t = new THREE.Texture(await element(f)); t.userData.alpha = alpha; A.tex[f.replace(/\.webp$/, '')] = t; tick(); };
  // once a bitmap is on the graphics chip it is not needed here any more. Should the chip forget everything, the pictures are fetched again
  A.sent = () => { for (const k in A.tex) { const t = A.tex[k]; if (t.userData.file && !t.userData.closed && t.userData.up) { t.userData.closed = true; t.image.close(); } } };
  A.revive = async t => { if (!t.userData.closed) return; t.userData.closed = false; const f = t.userData.file; t.userData.file = null; t.image = await element(f); t.flipY = true; t.needsUpdate = true; };
  const js = fetch(get('room.json')).then(r => r.json()).then(j => { A.json = j; tick(); return j; }), bin = fetch(get('room.bin')).then(r => r.arrayBuffer()).then(async b => { const h = new Uint8Array(b, 0, 2); if (h[0] === 82 && h[1] === 50) return unpack(new Uint8Array(await gunzip(new Uint8Array(b, 2))), await js); return h[0] === 31 && h[1] === 139 ? gunzip(b) : b; }).then(b => { A.bin = b; tick(); }), lm = fetch(get('lm.json')).then(r => r.json()).then(j => { A.lm = j; }); await Promise.all([js, bin, lm, ...man.tex.map(([f, a]) => img(f, a))]); return A;
}
