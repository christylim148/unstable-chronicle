// The room: geometry and light maps from Blender, materials, the live sun.
import * as THREE from 'three';
import { COMMON, ROOM_VERT_PARS, ROOM_VERT, ROOM_VERT_END, ROOM_FRAG_PARS, ROOM_LIGHT } from './shaders.js';
import { NICHE, inNiche } from './tower.js';
const v3 = (a, b, c) => new THREE.Vector3(a, b, c);
export const fromB = p => v3(p[0], p[2], -p[1]);                                              // Blender (z up) -> three (y up)
export function createRoom(A, R, Q) {
  const J = A.json, BIN = A.bin, scene = new THREE.Scene(), LM = A.lm, gl = R.capabilities;
  const T = (n, o = {}) => { const t = A.tex[n]; if (!t) return null; const sig = [o.srgb, o.clamp, o.an, o.nomip].join(); if (t.userData.sig === sig) return t; t.userData.sig = sig; if (t.userData.closed) { A.revive(t); } t.onUpdate = () => { t.userData.up = true; }; t.colorSpace = o.srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = Math.min(gl.getMaxAnisotropy(), o.an || Q.aniso); if (o.nomip) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } if (t.image) t.needsUpdate = true; return t; };
  // ---------- uniforms shared by all materials ----------
  const sunDir = fromB(J.sun).negate().normalize();
  const U = { tSun: { value: null }, tSunMM: { value: null }, tLeaf: { value: T('branch', { an: 1 }) }, sunMat: { value: new THREE.Matrix4() }, sunDir: { value: sunDir }, sunCol: { value: v3(7, 5.6, 3.9) }, time: { value: 0 }, sunSoft: { value: .30 }, leafAmt: { value: 1 }, wind: { value: 1 }, uSky: { value: v3(3, 3, 3) }, uBounce: { value: v3(7, 5.6, 3.9) }, uLampA: { value: v3(0, 0, 0) }, uLampB: { value: v3(0, 0, 0) }, uLampC: { value: v3(0, 0, 0) }, envBox: { value: new THREE.Vector4(J.room[0], J.room[2], J.room[1], 0) }, envPos: { value: v3(4.2, 1.45, -3.3) }, bkA: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, bkB: { value: Array.from({ length: 8 }, () => new THREE.Vector4()) } };
  for (const w of ['sky', 'sun', 'lamp']) for (const g of [0, 1, 2]) T(`lm_${w}_${g}`, { clamp: true, an: 4 });
  const lmU = g => ({ tLmSky: { value: A.tex['lm_sky_' + g] }, tLmSun: { value: A.tex['lm_sun_' + g] }, tLmLamp: { value: A.tex['lm_lamp_' + g] }, lmScale: { value: new THREE.Vector4(LM['sky' + g], LM['sun' + g], 0, 0) }, lmLampScale: { value: v3(...(LM['lamp' + g] || [0, 0, 0])) } });
  const LMU = [lmU(0), lmU(1), lmU(2)];
  // light arriving at the places where things move: read from the little cubes in the light map
  const probes = {}; { const read = (n) => { const im = A.tex[n].image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); return (u, v) => x.getImageData(Math.min(c.width - 1, u * c.width | 0), Math.min(c.height - 1, (1 - v) * c.height | 0), 1, 1).data; };
    const s = read('lm_sky_2'), b = read('lm_sun_2'), l = read('lm_lamp_2'), sq = (d, k) => { const q = Array.isArray(k) ? k : [k, k, k]; return v3((d[0] / 255) ** 2 * q[0], (d[1] / 255) ** 2 * q[1], (d[2] / 255) ** 2 * q[2]); };
    for (const k in J.probes) { const p = J.probes[k]; probes[k] = { p: fromB(p.p), sky: p.uv.map(([u, v]) => sq(s(u, v), LM.sky2)), sun: p.uv.map(([u, v]) => sq(b(u, v), LM.sun2)), lamp: p.uv.map(([u, v]) => sq(l(u, v), LM.lamp2)) }; } }
  const probeU = k => ({ cubeSky: { value: probes[k].sky }, cubeSun: { value: probes[k].sun }, cubeLamp: { value: probes[k].lamp }, lmScale: { value: new THREE.Vector4(1, 1, 0, 0) }, lmLampScale: { value: v3(1, 1, 1) } });
  // ---------- materials ----------
  function patch(m, o = {}) {
    const D = {}; if (o.lm >= 0) D.HAS_LM = ''; if (o.tint) D.HAS_TINT = ''; if (o.books) D.BOOKS = ''; if (o.sway) D.SWAY = ''; if (o.inst) D.HAS_INST = ''; if (o.cloth) D.CLOTH_THROUGH = ''; D.SUN_TAPS = Q.sunTaps; m.defines = Object.assign(m.defines || {}, D);
    const own = Object.assign({ gain: { value: v3(...(o.gain || [1, 1, 1])) }, rMul: { value: o.rMul ?? 1 }, rAdd: { value: o.rAdd ?? 0 }, wearAmt: { value: o.wear ?? 0 }, lmBoost: { value: o.boost ?? 1 }, specBoost: { value: o.spec ?? 1.6 } }, o.lm >= 0 ? LMU[o.lm] : probeU(o.probe || 'room'), o.sway ? { plantO: { value: o.sway } } : {}, o.uniforms || {}); m.userData.u = own;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, own);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + ROOM_VERT_PARS + (o.vpars || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + ROOM_VERT + (o.vert || '')).replace('#include <fog_vertex>', '#include <fog_vertex>\n' + ROOM_VERT_END);
      let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + ROOM_FRAG_PARS + (o.fpars || ''));
      f = f.replace('#include <envmap_physical_pars_fragment>', THREE.ShaderChunk.envmap_physical_pars_fragment.replaceAll('envMapRotation * reflectVec', 'envMapRotation * boxed(reflectVec, vWP)').replaceAll('envMapRotation * retroVec', 'envMapRotation * retroVec'));
      f = f.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= vTint * gain;\n float wear = 0.; ' + (o.wear ? 'wear = fbm(vWP.xz*1.7 + vWP.y*2.3)*.6 + fbm(vWP.zy*vec2(3.1,1.3)+4.)*.4; diffuseColor.rgb *= 1. + (wear-.5)*.34*wearAmt;' : '') + (o.map || ''));
      if (m.normalMap && o.nr !== false) f = f.replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replaceAll('vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;', 'vec3 mapN; mapN.xy = texture2D( normalMap, vNormalMapUv ).xy * 2.0 - 1.0; mapN.z = sqrt(max(0., 1. - dot(mapN.xy, mapN.xy)));')).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(texture2D( normalMap, vNormalMapUv ).b * rMul + rAdd + (wear-.5)*.22*wearAmt, .05, 1.);');
      else f = f.replace('#include <roughnessmap_fragment>', o.rough || 'float roughnessFactor = clamp(roughness + (wear-.5)*.25*wearAmt, .04, 1.);');
      if (o.metal) f = f.replace('#include <metalnessmap_fragment>', o.metal);
      f = f.replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n float specOcc = 1.;\n' + ROOM_LIGHT);
      f = f.replace('#include <lights_fragment_maps>', /* glsl */`
        #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
          radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness ) * specOcc;
          #ifdef USE_CLEARCOAT
          clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness ) * specOcc;
          #endif
        #endif`);
      if (o.frag) f = f.replace('#include <opaque_fragment>', o.frag + '\n#include <opaque_fragment>'); s.fragmentShader = f; m.userData.shader = s;
    };
    m.customProgramCacheKey = () => JSON.stringify([D, o.map || '', o.rough || '', o.metal || '', o.frag || '', o.vert || '', !!m.normalMap, o.wear ? 1 : 0, o.nr === false]); return m;
  }
  const std = (p, o) => patch(new THREE.MeshStandardMaterial(p), o), phys = (p, o) => patch(new THREE.MeshPhysicalMaterial(p), o);
  const MAT = {
    oak: lm => std({ map: T('oak_c', { srgb: 1 }), normalMap: T('oak_n'), normalScale: new THREE.Vector2(.85, .85) }, { lm, tint: 1, gain: [1.30, 1.27, 1.22], rMul: .62, rAdd: .05, wear: .8 }),
    floor: lm => std({ map: T('oak_c', { srgb: 1 }), normalMap: T('oak_n'), normalScale: new THREE.Vector2(1, 1) }, { lm, tint: 1, gain: [1.27, 1.27, 1.27], rMul: .50, rAdd: .06, wear: 1.15, spec: 2.2 }),
    walnut: lm => std({ map: T('walnut_c', { srgb: 1 }), normalMap: T('oak_n'), normalScale: new THREE.Vector2(.5, .5) }, { lm, tint: 1, gain: [.78, .68, .60], rMul: .6, rAdd: .06, wear: .4 }),
    plaster: lm => std({ color: 0xf2ebe0, normalMap: T('plaster_n'), normalScale: new THREE.Vector2(.6, .6) }, { lm, gain: [.93, .90, .85], rMul: 1, wear: .16 }),
    linen: lm => std({ map: T('linen_c', { srgb: 1 }), normalMap: T('linen_n') }, { lm, tint: 1, gain: [1.35, 1.42, 1.55], rMul: 1, rAdd: .1, spec: .8 }),
    knit: lm => std({ map: T('knit_c', { srgb: 1 }), normalMap: T('knit_n'), side: THREE.DoubleSide }, { lm, tint: 1, gain: [3.2, 3.0, 2.7], rAdd: .2, spec: .5 }),
    rug: lm => std({ map: T('rug_c', { srgb: 1 }), normalMap: T('rug_n'), normalScale: new THREE.Vector2(1.2, 1.2) }, { lm, tint: 1, gain: [2.55, 2.12, 1.62], rAdd: .3, spec: .4 }),
    curtain: lm => std({ color: 0xffffff, map: T('linen_c', { srgb: 1 }), normalMap: T('linen_n'), side: THREE.DoubleSide }, { lm, tint: 1, gain: [1.7, 1.75, 1.85], rAdd: .3, cloth: 1, spec: .3 }),
    ceramic: lm => std({ color: 0xffffff, roughness: .42 }, { lm, tint: 1, wear: .25, spec: 1.6 }),
    soil: lm => std({ color: 0x1d140d, roughness: 1 }, { lm }),
    brass: lm => std({ color: 0xc89a55, metalness: 1, roughness: .30 }, { lm, wear: .5, spec: 5, rough: 'float roughnessFactor = clamp(.27 + (vn(vWP.xy*vec2(900.,40.)+vWP.z*300.)-.5)*.16 + (wear-.5)*.2, .08, 1.);' }),
    blackmetal: lm => std({ color: 0x15120f, metalness: .6, roughness: .45 }, { lm }),
    leather: lm => std({ map: T('leather_c'), normalMap: T('leather_n') }, { lm }),
    books: lm => std({ map: T('spines_c', { srgb: 1 }), bumpMap: null }, { lm, tint: 1, books: 1, uniforms: { tSpD: { value: T('spines_d') } }, fpars: 'uniform sampler2D tSpD; vec3 spD;', map: 'spD = texture2D(tSpD, vMapUv).rgb; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.86,.62,.30), spD.g*.55);', rough: 'float roughnessFactor = clamp(spD.r, .2, 1.);', metal: 'float metalnessFactor = spD.g*.85;', spec: 2.4 }),
    opal: k => std({ color: 0xf5ead8, roughness: .22 }, { lm: 2, spec: 3, uniforms: { emi: { value: v3(0, 0, 0) } }, fpars: 'uniform vec3 emi;', frag: 'outgoingLight += emi * (.62 + .38*pow(saturate(dot(normal, geometryViewDir)), .7));' })
  };
  const leafMat = (k, probe, o) => std({ map: T(k + '_c', { srgb: 1 }), normalMap: A.tex[k + '_n'] ? T(k + '_n') : null, alphaTest: .45, side: THREE.DoubleSide }, { lm: -1, probe, sway: o, rAdd: .05, rMul: .8, cloth: 1, spec: 1.4, gain: [1.15, 1.15, 1.0] });
  const scanned = (key, lm, probe, sway) => {
    const k = 'm_' + key.slice(2), leaf = /leaves|calathea/.test(k); if (/glass/.test(k)) return new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .08, depthWrite: false }); if (leaf) return leafMat(k, probe, sway);
    const c = A.tex[k + '_c'], n = A.tex[k + '_n'], big = /lounge/.test(k), metal = c && c.userData.alpha; const p = { map: c ? T(k + '_c', { srgb: 1 }) : null, normalMap: n ? T(k + '_n') : null }; if (!c) p.color = new THREE.Color(...(J.models[key].col || [1, 1, 1]));
    return std(p, { lm, probe, sway: sway && /bark/.test(k) ? sway : null, map: metal ? 'float mtl = diffuseColor.a; diffuseColor.a = 1.;' : '', metal: metal ? 'float metalnessFactor = mtl;' : null, rAdd: big ? -.02 : 0, spec: big ? 3 : 1.8 });
  };
  // ---------- meshes ----------
  const M = {}, casters = [], opal = { A: [], B: [], C: [] }, cache = {};
  for (const d of J.meshes) {
    if (d.name === 'probes') continue; const g = new THREE.BufferGeometry(), n = d.n, q = new Uint16Array(BIN, d.p, n * 4), P = new Float32Array(n * 3), lo = d.lo, sz = d.size; let bid = null; if (d.mat === 'books') bid = new Float32Array(n);
    for (let i = 0; i < n; i++) { const x = lo[0] + q[i * 4] / 65535 * sz[0], y = lo[1] + q[i * 4 + 1] / 65535 * sz[1], z = lo[2] + q[i * 4 + 2] / 65535 * sz[2]; P[i * 3] = x; P[i * 3 + 1] = z; P[i * 3 + 2] = -y; if (bid) bid[i] = q[i * 4 + 3]; }
    const nn = new Int8Array(BIN, d.nm, n * 4), N = new Int8Array(n * 4); for (let i = 0; i < n; i++) { N[i * 4] = nn[i * 4]; N[i * 4 + 1] = nn[i * 4 + 2]; N[i * 4 + 2] = -nn[i * 4 + 1]; } const uq = new Uint16Array(BIN, d.uv, n * 2), UV = new Float32Array(n * 2); for (let i = 0; i < n; i++) { UV[i * 2] = d.uvlo[0] + uq[i * 2] / 65535 * d.uvsize[0]; UV[i * 2 + 1] = d.uvlo[1] + uq[i * 2 + 1] / 65535 * d.uvsize[1]; }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N, 4), 3, 0, true)); g.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); if (d.uv1 != null) g.setAttribute('uv1a', new THREE.BufferAttribute(new Uint16Array(BIN, d.uv1, n * 2), 2, true)); if (d.t != null) g.setAttribute('tint', new THREE.BufferAttribute(new Uint8Array(BIN, d.t, n * 4), 4, true)); if (bid) g.setAttribute('bid', new THREE.BufferAttribute(bid, 1));
    let IX = d.w === 2 ? new Uint16Array(BIN, d.ix, d.i) : new Uint32Array(BIN, d.ix, d.i);
    if (d.lo[1] < -.12) { // the room was lit with a small lobby in front of the door; outside is a courtyard now, so what lies beyond the threshold is cut off
      const Z = .12, keep = [], extra = [], z = i => P[i * 3 + 2], cut = (a, b) => { extra.push([a, b, (Z - z(a)) / (z(b) - z(a))]); return n + extra.length - 1; };
      for (let i = 0; i < IX.length; i += 3) { const t = [IX[i], IX[i + 1], IX[i + 2]], out = []; for (let k = 0; k < 3; k++) { const a = t[k], b = t[(k + 1) % 3], ia = z(a) <= Z, ib = z(b) <= Z; if (ia) out.push(a); if (ia !== ib) out.push(cut(a, b)); } for (let k = 1; k + 1 < out.length; k++) keep.push(out[0], out[k], out[k + 1]); }
      if (extra.length) for (const k in g.attributes) { const A0 = g.attributes[k], w = A0.itemSize, st = A0.data ? A0.data.stride : w, src = A0.data ? A0.data.array : A0.array, dst = new src.constructor((n + extra.length) * st); dst.set(src.subarray(0, n * st)); extra.forEach(([a, b, f], q) => { for (let c = 0; c < st; c++) dst[(n + q) * st + c] = src[a * st + c] + (src[b * st + c] - src[a * st + c]) * f; }); g.setAttribute(k, A0.data ? new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(dst, st), w, A0.offset, A0.normalized) : new THREE.BufferAttribute(dst, w, A0.normalized)); }
      IX = new Uint32Array(keep); }
    // room for the tower: one board and the books on two rows of one bay are left out
    if (d.name === 'shelves' || bid) { const o = NICHE, out = bid ? new Set(J.books.map((b, i) => inNiche(b) ? i + 1 : 0).filter(Boolean)) : null, inB = i => P[i * 3] > o.x0 - .003 && P[i * 3] < o.x1 + .003 && P[i * 3 + 1] > o.b0 && P[i * 3 + 1] < o.b1 && -P[i * 3 + 2] > o.y0 - .004 && -P[i * 3 + 2] < o.y1 + .004, keep = []; for (let i = 0; i < IX.length; i += 3) { const a = IX[i], b = IX[i + 1], c = IX[i + 2]; if (bid ? out.has(Math.round(bid[a])) : inB(a) && inB(b) && inB(c)) continue; keep.push(a, b, c); } IX = n > 65535 || IX instanceof Uint32Array ? new Uint32Array(keep) : new Uint16Array(keep); }
    g.setIndex(new THREE.BufferAttribute(IX, 1)); g.computeBoundingSphere(); g.computeBoundingBox();
    let mat, probe = 'room', sway = null; if (d.lm < 0 && d.mat.startsWith('m:')) { probe = /pachira/.test(d.name) ? 'plantA' : /potted_plant_02/.test(d.name) ? 'plantB' : 'plantC'; const b = g.boundingBox; sway = v3((b.min.x + b.max.x) / 2, probe === 'plantA' ? .30 : probe === 'plantB' ? .60 : .22, (b.min.z + b.max.z) / 2); }
    if (d.name === 'subfloor') mat = new THREE.MeshBasicMaterial({ color: 0x0c0806 }); else if (d.mat.startsWith('opal')) { mat = MAT.opal(d.mat[4]); opal[d.mat[4]].push(mat); } else if (d.mat.startsWith('m:')) mat = scanned(d.mat, d.lm, probe, sway); else { const k = d.mat + d.lm; mat = cache[k] || (cache[k] = MAT[d.mat](d.lm)); }
    const m = new THREE.Mesh(g, mat); if (d.name === 'niche') mat.userData.u.lmBoost.value = 3.0; m.name = d.name; m.matrixAutoUpdate = false; m.updateMatrix(); scene.add(m); M[d.name] = m; if (!mat.transparent && !d.mat.startsWith('opal') && d.name !== 'plaster' && d.name !== 'curtain') casters.push(m); if (d.name === 'plaster') casters.push(m);
  }
  // no light may slip in between wall and roof
  { const m = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); for (const [x, y, z, w, h, d] of [[4, 4.02, -3.5, 11, .2, 9.4], [-.06, 3.75, -3.5, .1, .55, 9.4], [-.06, .2, -3.5, .1, .5, 9.4], [-.06, 1.9, .28, .1, 4, .9], [-.06, 1.9, -7.3, .1, 4, .96], [4, 1.9, -7.2, 10, 4.4, .2]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.userData.sunOnly = true; b.visible = false; scene.add(b); casters.push(b); } }
  // ---------- the sun's view of the room ----------
  const sunRT = new THREE.WebGLRenderTarget(Q.sunMap, Q.sunMap, { depthTexture: new THREE.DepthTexture(Q.sunMap, Q.sunMap, THREE.UnsignedIntType), colorSpace: THREE.NoColorSpace }); sunRT.depthTexture.minFilter = sunRT.depthTexture.magFilter = THREE.NearestFilter; sunRT.texture.generateMipmaps = false; U.tSun.value = sunRT.depthTexture;
  const sunCam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 30), flat = new THREE.MeshBasicMaterial({ colorWrite: false, side: THREE.DoubleSide }), leafFlat = new Map(); let sunDirty = true;
  function aimSun() {
    const c = v3(J.room[0] / 2, J.room[2] / 2, -J.room[1] / 2), d = U.sunDir.value; sunCam.position.copy(c).addScaledVector(d, 14); sunCam.up.set(0, 1, 0); sunCam.lookAt(c); sunCam.updateMatrixWorld(); const inv = sunCam.matrixWorldInverse, b = new THREE.Box3(), p = v3(); for (const x of [-.15, J.room[0]]) for (const y of [0, J.room[2]]) for (const z of [.1, -J.room[1]]) b.expandByPoint(p.set(x, y, z).applyMatrix4(inv));
    sunCam.left = b.min.x; sunCam.right = b.max.x; sunCam.bottom = b.min.y; sunCam.top = b.max.y; sunCam.near = Math.max(.1, -b.max.z - 1); sunCam.far = -b.min.z + .5; sunCam.updateProjectionMatrix(); U.sunMat.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse); sunDirty = true;
  }
  const extra = [];
  // ---------- an overview of the sun's picture ----------
  // For every 16 x 16 dots of it: the nearest and the farthest depth, as far around as the shadow samples in the shader ever reach (.0085). Where a point lies in front of
  // all of that or behind all of it, the shader knows the answer and saves its 28 samples; only real edges of shadows still take them. The picture is the same to the last bit
  const mmN = Q.sunMap / 16, mmOpt = { type: THREE.HalfFloatType, format: THREE.RGFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, generateMipmaps: false }, mmA = new THREE.WebGLRenderTarget(mmN * 4, mmN * 4, mmOpt), mmB = new THREE.WebGLRenderTarget(mmN, mmN, mmOpt), mmC = new THREE.WebGLRenderTarget(mmN, mmN, mmOpt); U.tSunMM.value = mmB.texture;
  const tri = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)), null), triS = new THREE.Scene(), triC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); tri.frustumCulled = false; triS.add(tri);
  const mmMat = f => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'precision highp float; precision highp int; uniform highp sampler2D t; uniform vec2 d; out vec4 o; void main(){ ivec2 p = ivec2(gl_FragCoord.xy); float a = 9., b = -9.; ' + f + ' o = vec4(a, b, 0., 1.); }' });
  const mm1 = mmMat('for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { float z = texelFetch(t, p*4 + ivec2(x, y), 0).r; a = min(a, z); b = max(b, z); } a -= .0006; b += .0006;'), mm2 = mmMat('for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++) { vec2 z = texelFetch(t, p*4 + ivec2(x, y), 0).rg; a = min(a, z.x); b = max(b, z.y); }'), mm3 = mmMat(`for (int i = -${Math.ceil((.0085 * Q.sunMap + 1) / 16)}; i <= ${Math.ceil((.0085 * Q.sunMap + 1) / 16)}; i++) { vec2 z = texelFetch(t, clamp(p + i*ivec2(d), ivec2(0), ivec2(${mmN - 1})), 0).rg; a = min(a, z.x); b = max(b, z.y); }`);
  const mmRun = (m, t, rt, x, y) => { m.uniforms.t.value = t; m.uniforms.d.value.set(x || 0, y || 0); tri.material = m; R.setRenderTarget(rt); R.render(triS, triC); };
  const overview = () => { const k = R.autoClear; R.autoClear = false; mmRun(mm1, sunRT.depthTexture, mmA); mmRun(mm2, mmA.texture, mmC); mmRun(mm3, mmC.texture, mmA2 || (mmA2 = new THREE.WebGLRenderTarget(mmN, mmN, mmOpt)), 1, 0); mmRun(mm3, mmA2.texture, mmB, 0, 1); R.autoClear = k; }; let mmA2 = null;
  // What never moves is drawn once and kept while something else does (a book that opens, the ladder): only that is drawn again, over a copy
  let aimed = 0, stay = null; const MOVES = new Set(['ladder', 'ladder brass', 'dark metal']), moves = o => MOVES.has(o.name) || extra.includes(o);
  const castSet = new Set();
  function drawSun(which, clear) {   // which(o): is it drawn this time?
    const keep = [], vis = []; if (castSet.size !== casters.length + extra.length) { castSet.clear(); casters.forEach(o => castSet.add(o)); extra.forEach(o => castSet.add(o)); }
    scene.traverse(o => { if (o.isMesh || o.isPoints) { vis.push([o, o.visible]); if (!castSet.has(o) || !which(o)) o.visible = false; else { if (o.userData.sunOnly) o.visible = true; keep.push([o, o.material]); const m = o.material; if (o.userData.sunMat) o.material = o.userData.sunMat; else if (m.alphaTest > 0) { let f = leafFlat.get(m); if (!f) leafFlat.set(m, f = new THREE.MeshBasicMaterial({ map: m.map, alphaTest: .45, side: THREE.DoubleSide, colorWrite: false })); o.material = f; } else o.material = flat; } } });
    const k = R.autoClear; R.autoClear = false; if (clear) R.clear(); R.render(scene, sunCam); R.autoClear = k; for (const [o, m] of keep) o.material = m; for (const [o, v] of vis) o.visible = v;
  }
  const fbOf = rt => { const f = R.properties.get(rt).__webglFramebuffer; return Array.isArray(f) ? f[0] : f; }, sunTarget = () => { const r = new THREE.WebGLRenderTarget(Q.sunMap, Q.sunMap, { depthTexture: new THREE.DepthTexture(Q.sunMap, Q.sunMap, THREE.UnsignedIntType), colorSpace: THREE.NoColorSpace }); r.depthTexture.minFilter = r.depthTexture.magFilter = THREE.NearestFilter; r.texture.generateMipmaps = false; return r; };
  function renderSun() {
    if (!sunDirty) { if (stay && performance.now() - stay.t > 5000) { stay.rt.depthTexture.dispose(); stay.rt.dispose(); stay = null; } return; }
    const only = sunDirty === 'moved' && aimed > 0, t = R.getRenderTarget(); sunDirty = false;
    if (!only) { aimed++; R.setRenderTarget(sunRT); drawSun(() => true, true); }
    else {
      if (!stay || stay.n !== aimed) { stay = stay || { rt: sunTarget() }; stay.n = aimed; R.setRenderTarget(stay.rt); drawSun(o => !moves(o), true); }
      stay.t = performance.now(); R.setRenderTarget(sunRT); const c = R.getContext(), S = R.state; S.bindFramebuffer(c.READ_FRAMEBUFFER, fbOf(stay.rt)); S.bindFramebuffer(c.DRAW_FRAMEBUFFER, fbOf(sunRT)); S.buffers.depth.setMask(true); c.disable(c.SCISSOR_TEST); c.blitFramebuffer(0, 0, Q.sunMap, Q.sunMap, 0, 0, Q.sunMap, Q.sunMap, c.DEPTH_BUFFER_BIT, c.NEAREST); S.bindFramebuffer(c.READ_FRAMEBUFFER, null); S.bindFramebuffer(c.DRAW_FRAMEBUFFER, fbOf(sunRT)); drawSun(moves, false);
    }
    overview(); R.setRenderTarget(t);
  }
  // ---------- depth first ----------
  // The solid things are laid down without colour before anything is shaded, so nothing is worked out that something else covers later, nor the part of the courtyard behind
  // the wall. Graphics chips in phones, tablets and Macs sort that out by themselves, there it would only be more work
  const byItself = (() => { try { const c = R.getContext(), e = c.getExtension('WEBGL_debug_renderer_info'); return /apple|mali|adreno|powervr|videocore/i.test(String(c.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : c.RENDERER))); } catch (e) { return false; } })();
  const first9 = {}, firstMat = m => { const b = !!(m.defines && 'BOOKS' in m.defines), k = m.side + (b ? 'b' : ''); if (!first9[k]) { const f = first9[k] = new THREE.MeshBasicMaterial({ colorWrite: false, side: m.side }); if (b) f.defines = { BOOKS: '' }; f.onBeforeCompile = s => { Object.assign(s.uniforms, { bkA: U.bkA, bkB: U.bkB }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\ninvariant gl_Position;\n#ifdef BOOKS\nattribute float bid; uniform vec4 bkA[8]; uniform vec4 bkB[8];\n#endif').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + ROOM_VERT); }; f.customProgramCacheKey = () => 'first' + (b ? 'b' : ''); } return first9[k]; };
  const solid = o => { const m = o.material; return !Array.isArray(m) && m.isMeshStandardMaterial && m.userData.u && !m.transparent && !(m.alphaTest > 0) && m.depthWrite && !m.polygonOffset && !(m.defines && 'SWAY' in m.defines); };
  // the shaders of both extra passes, asked for in advance
  function warm(camera) { const keep = []; scene.traverse(o => { if (o.isMesh && solid(o)) { keep.push(o, o.material); if (!byItself) o.material = firstMat(o.material); } }); R.compile(scene, camera); for (let i = 0; i < keep.length; i += 2) keep[i].material = keep[i + 1]; for (const m of [mm1, mm2, mm3]) { tri.material = m; R.compile(triS, triC); } }
  function depthFirst(camera) {
    if (byItself) return; const keep = [], hid = []; scene.traverse(o => { if (!(o.isMesh || o.isPoints || o.isLine) || !o.visible) return; if (o.isMesh && solid(o)) { keep.push(o, o.material); o.material = firstMat(o.material); } else { hid.push(o); o.visible = false; } });
    R.render(scene, camera); for (let i = 0; i < keep.length; i += 2) keep[i].material = keep[i + 1]; for (const o of hid) o.visible = true;
  }
  aimSun();
  return { scene, U, J, M, probes, probeU, patch, std, phys, T, casters, extra, opal, aimSun, renderSun, depthFirst, warm, sunTouched() { sunDirty = sunDirty || 'moved'; }, sunCam, sunRT, MAT };
}
