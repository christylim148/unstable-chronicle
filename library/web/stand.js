// The armor stand in the corner between the door and the window: Minecraft's own model with its own picture, and on it netherite armor with the trims of the set you wear.
// Walk up to it or click it: that is the way to the armor trims. It is as tall as a player: 1.80 m to the top of the helmet, and you look at it from 1.60 m
import * as THREE from 'three'; import { TEX } from './armor.js';
export const STAND = { x: 1.52, z: -.66, a: .73 };   // a: which way it looks, into the room (0 is straight away from the wall)
export async function createArmorStand(room, api) {
  const U = 1.80 / 33, G = new THREE.Group(), near = c => { const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; }, can = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; return [c, x]; };
  const pic = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = TEX.stand; });
  // ---------- boxes with Minecraft's way of folding a picture around them, collected into one mesh for each picture ----------
  const parts = { wood: [], a: [], b: [] }, M4 = (px, py, rx, rz) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx * Math.PI / 180, 0, rz * Math.PI / 180)).setPosition(px, py, 0);
  const bones = { head: M4(0, 24, 0, 0), body: M4(0, 24, 0, 0), ra: M4(-5, 22, 12, -6), la: M4(5, 22, 8, 6), rl: M4(-1.9, 12, -1, -1), ll: M4(1.9, 12, 1, 1), all: M4(0, 0, 0, 0) };
  function box(to, bone, w, h, d, u, v, TH, grow, x, y, z, mirror) {
    const g = new THREE.BoxGeometry(w + grow, h + grow, d + grow), a = g.attributes.uv, F = [[u + d + w, v + d, d, h], [u, v + d, d, h], [u + d, v, w, d], [u + d + w, v, w, d], [u + d, v + d, w, h], [u + 2 * d + w, v + d, w, h]], e = .02; if (mirror) [F[0], F[1]] = [F[1], F[0]];
    F.forEach(([X, Y, fw, fh], i) => { let x0 = X + e, x1 = X + fw - e; if (mirror) [x0, x1] = [x1, x0]; const y0 = 1 - (Y + e) / TH, y1 = 1 - (Y + fh - e) / TH, k = i * 4, yt = i === 3 ? y1 : y0, yb = i === 3 ? y0 : y1; a.setXY(k, x0 / 64, yt); a.setXY(k + 1, x1 / 64, yt); a.setXY(k + 2, x0 / 64, yb); a.setXY(k + 3, x1 / 64, yb); });
    g.translate(x, y, z); g.applyMatrix4(bones[bone]); parts[to].push(g);
  }
  const W = (b, w, h, d, u, v, x, y, mir) => box('wood', b, w, h, d, u, v, 64, 0, x, y, 0, mir), A = (to, b, w, h, d, u, v, g, x, y, mir) => box(to, b, w, h, d, u, v, 32, g, x, y, 0, mir);
  W('head', 2, 7, 2, 0, 0, 0, 3.5); W('body', 12, 3, 3, 0, 26, 0, -1.5); W('body', 2, 7, 2, 16, 0, -2, -6.5); W('body', 2, 7, 2, 48, 16, 2, -6.5); W('body', 8, 2, 2, 0, 48, 0, -11); W('rl', 2, 11, 2, 8, 0, 0, -5.5); W('ll', 2, 11, 2, 40, 16, 0, -5.5, true); W('all', 12, 1, 12, 0, 32, 0, .5);
  A('a', 'head', 8, 8, 8, 0, 0, 2, 0, 4); A('a', 'body', 8, 12, 4, 16, 16, 2.02, 0, -6); A('a', 'ra', 4, 12, 4, 40, 16, 2, -1, -4); A('a', 'la', 4, 12, 4, 40, 16, 2, 1, -4, true); A('a', 'rl', 4, 12, 4, 0, 16, 2, 0, -6); A('a', 'll', 4, 12, 4, 0, 16, 2, 0, -6, true);
  A('b', 'body', 8, 12, 4, 16, 16, 1, 0, -6); A('b', 'rl', 4, 12, 4, 0, 16, 1, 0, -6); A('b', 'll', 4, 12, 4, 0, 16, 1, 0, -6, true);
  const join = L => { const P = [], N = [], T = [], I = []; let n = 0; for (const g of L) { P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); T.push(...g.attributes.uv.array); for (const i of g.index.array) I.push(i + n); n += g.attributes.position.count; g.dispose(); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); o.setIndex(I); return o; };
  // ---------- light: this corner was never measured, but it is the mirror of the one with the big plant on the other side of the window, so front and back change places ----------
  const amt = { value: 1 }, swap = m => { const u = m.userData.u; for (const k of ['cubeSky', 'cubeSun', 'cubeLamp']) { const v = u[k].value; u[k] = { value: [v[0], v[1], v[3], v[2], v[4], v[5]] }; } return m; }, hot = { fpars: 'uniform float amtS;', frag: 'outgoingLight *= amtS;' };
  const [wc, wx] = can(64, 64); if (pic) wx.drawImage(pic, 0, 0, 64, 64); const wood = swap(room.std({ map: near(wc), roughness: .72 }, { lm: -1, probe: 'plantA', boost: 1.5, spec: 1.2, uniforms: { amtS: amt }, fpars: hot.fpars, frag: hot.frag, map: 'diffuseColor.rgb *= .90 + .20*vn(vWP.xz*vec2(260.,260.) + vWP.y*34.);' }));
  // armor: the second picture says for every dot how rough and how metallic it is, so that gold shines like gold and quartz like stone
  const L = {}, skin = k => { const [c, x] = can(64, 32), [r, y] = can(64, 32), t = near(c), q = near(r); q.colorSpace = THREE.NoColorSpace; const m = swap(room.std({ map: t, alphaTest: .5, side: THREE.DoubleSide }, { lm: -1, probe: 'plantA', boost: 2.15, spec: 2.6, uniforms: { tMR: { value: q }, amtS: amt }, fpars: 'uniform sampler2D tMR; ' + hot.fpars + ' vec3 mrS;', map: 'mrS = texture2D(tMR, vMapUv).rgb;', rough: 'float roughnessFactor = clamp(mrS.r + (vn(vWP.xy*vec2(420.,420.) + vWP.z*300.) - .5)*.10, .06, 1.);', metal: 'float metalnessFactor = mrS.g;', frag: hot.frag })); L[k] = { c, x, r, y, t, q }; return m; };
  const add = (k, m) => { const o = new THREE.Mesh(join(parts[k]), m); o.name = 'armor stand ' + k; G.add(o); return o; }, meshes = [add('wood', wood), add('a', skin('a')), add('b', skin('b'))];
  G.scale.setScalar(U); G.position.set(STAND.x, .001, STAND.z); G.rotation.y = Math.PI - STAND.a; room.scene.add(G); G.updateMatrixWorld(true); for (const m of meshes) { m.frustumCulled = true; room.extra.push(m); }
  // where it touches the floor the light does not get in
  { const [c, x] = can(128, 128), g = x.createRadialGradient(64, 64, 20, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.42, 'rgba(0,0,0,.40)'); g.addColorStop(.72, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c), o = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.25), new THREE.MeshBasicMaterial({ map: t, color: 0, transparent: true, depthWrite: false, toneMapped: false })); o.rotation.set(-Math.PI / 2, 0, Math.PI - STAND.a); o.position.set(STAND.x, .004, STAND.z); o.renderOrder = 2; room.scene.add(o); G.userData.shade = o; }
  const boxW = new THREE.Box3().setFromObject(G);
  // ---------- what it wears ----------
  // metal or stone? [roughness, metal] of the materials of the trims
  const KIND = { gold: [.24, .92], iron: [.30, .85], copper: [.30, .88], netherite: [.42, .55], diamond: [.10, .05], emerald: [.12, .04], amethyst: [.13, .04], lapis: [.34, .02], quartz: [.30, .02], redstone: [.36, .02], resin: [.20, .02] }, REG = [[0, 0, 64, 16], [16, 16, 40, 16], null, [0, 16, 16, 16]]; let worn = null;
  function dress(force) {
    const w = api.armor ? api.armor() : null; if (!w || !force && w.code === worn) return false; const was = worn; worn = w.code;
    for (const [k, src, plain] of [['a', w.a, w.pa], ['b', w.b, w.pb]]) {
      const l = L[k]; l.x.clearRect(0, 0, 64, 32); if (src) l.x.drawImage(src, 0, 0, 64, 32); const [, z] = can(64, 32); if (plain) z.drawImage(plain, 0, 0, 64, 32); const S = l.x.getImageData(0, 0, 64, 32).data, P = z.getImageData(0, 0, 64, 32).data, O = l.y.createImageData(64, 32), D = O.data;
      for (let j = 0; j < 32; j++) for (let i = 0; i < 64; i++) { const n = (j * 64 + i) * 4, own = S[n] !== P[n] || S[n + 1] !== P[n + 1] || S[n + 2] !== P[n + 2], pc = k === 'b' ? 2 : REG.findIndex(r => r && i >= r[0] && i < r[0] + r[2] && j >= r[1] && j < r[1] + r[3]), q = own && w.mats[pc] && KIND[w.mats[pc]] || [.40, .42]; D[n] = q[0] * 255; D[n + 1] = q[1] * 255; D[n + 3] = 255; } l.y.putImageData(O, 0, 0); l.t.needsUpdate = l.q.needsUpdate = true;
    }
    room.sunTouched(); return was !== null;
  }
  dress(true); let pop = 0, seen = 0;
  // a new set: the armor settles on the stand
  function update(dt, still) { if ((seen += dt) > .4) { seen = 0; if (dress() && !still) pop = 1; } if (pop > 0) { pop = Math.max(0, pop - dt * 1.9); const s = 1 + .055 * Math.sin(pop * Math.PI * 3) * pop; for (const m of meshes.slice(1)) { m.scale.set(s, 1 + (s - 1) * .4, s); m.updateMatrixWorld(true); } } }
  return { group: G, box: boxW, amt, dress, update, get code() { return worn; } };
}
