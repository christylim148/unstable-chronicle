import * as THREE from 'three';
export async function loadAssets(base, onProgress = () => {}) {
  const get = typeof base === 'function' ? base : f => base + f, man = await (await fetch(get('manifest.json'))).json(), A = { tex: {} }; let done = 0; const total = man.tex.length + 2, tick = () => onProgress(++done / total);
  const img = (f, alpha) => new Promise((ok, no) => { const i = new Image(); i.onload = async () => { try { if (i.decode) await i.decode(); } catch (e) { } const t = new THREE.Texture(i); t.userData.alpha = alpha; A.tex[f.replace(/\.webp$/, '')] = t; tick(); ok(); }; i.onerror = () => no(new Error('image ' + f)); i.src = get(f); });
  const js = fetch(get('room.json')).then(r => r.json()).then(j => { A.json = j; tick(); }), bin = fetch(get('room.bin')).then(r => r.arrayBuffer()).then(async b => { const h = new Uint8Array(b, 0, 2); return h[0] === 31 && h[1] === 139 ? new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : b; }).then(b => { A.bin = b; tick(); }), lm = fetch(get('lm.json')).then(r => r.json()).then(j => { A.lm = j; }); await Promise.all([js, bin, lm, ...man.tex.map(([f, a]) => img(f, a))]); return A;
}
