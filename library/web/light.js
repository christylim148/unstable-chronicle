// Weather, hour and lamps -> light. All changes are slow: the room breathes from one state to the next.
import * as THREE from 'three';
export const DEFAULT_STATE = { weather: 'drizzle', hour: 17.2, sun: 1, lamps: { table: 1, ceiling: .6, corner: 1 }, warmth: 0, vol: { master: .8, rain: .5, birds: .35, room: .4, music: .5 }, motion: 'full', sound: true };
const mix = (a, b, t) => a + (b - a) * t, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
// hour: [sun strength, sun colour, sky strength, sky colour, elevation shift, outside brightness, outside colour, saturation]
const DAY = [
  [0, 0, [.5, .6, 1], .010, [.42, .55, 1.0], 0, .014, [.40, .54, 1.0], .45],
  [5, 0, [.5, .6, 1], .016, [.42, .55, 1.0], 0, .020, [.42, .56, 1.0], .45],
  [6.2, .10, [1, .62, .42], .50, [.80, .84, 1.06], -.20, .34, [.86, .84, 1.0], .75],
  [7.6, .62, [1, .76, .52], 1.7, [1.0, .97, .96], -.12, .62, [1.02, .98, .92], .95],
  [10, .85, [1, .90, .76], 3.0, [.97, 1.0, 1.04], .10, .78, [.98, 1.0, 1.02], 1.0],
  [13, .90, [1, .93, .82], 3.4, [.97, 1.0, 1.05], .20, .82, [.98, 1.0, 1.03], 1.0],
  [15.5, .96, [1, .87, .68], 3.3, [1.0, 1.0, 1.0], .08, .78, [1.0, 1.0, .98], 1.03],
  [17.2, 1.0, [1, .78, .52], 3.0, [1.03, 1.0, .95], 0, .70, [1.05, 1.0, .91], 1.08],
  [18.4, .72, [1, .60, .31], 1.9, [1.05, .95, .93], -.13, .46, [1.12, .93, .84], 1.05],
  [19.3, .16, [1, .42, .20], .75, [.92, .86, 1.06], -.22, .20, [.98, .78, .95], .92],
  [20.3, 0, [1, .4, .2], .16, [.58, .68, 1.12], -.24, .060, [.50, .62, 1.1], .7],
  [21.6, 0, [.5, .6, 1], .022, [.42, .55, 1.05], 0, .022, [.40, .54, 1.05], .5],
  [24, 0, [.5, .6, 1], .010, [.42, .55, 1.0], 0, .014, [.40, .54, 1.0], .45]];
const WX = { // sun, sky, out, saturation, grey (towards), fog, rain, wet, snow, sun softness, wind, clip, shafts
  clear: { sun: 1, sky: 1, out: 1, sat: 1, grey: 0, fog: .0, rain: 0, wet: 0, snow: 0, soft: .26, wind: 1, clip: 8, shaft: 1, leaf: .85 },
  drizzle: { sun: .86, sky: .97, out: .94, sat: .95, grey: .10, fog: .03, rain: .22, wet: .30, snow: 0, soft: .34, wind: .8, clip: 7, shaft: 1.2, leaf: .80 },
  rain: { sun: .0, sky: .78, out: .62, sat: .66, grey: .62, fog: .38, rain: 1, wet: 1, snow: 0, soft: 1, wind: 1.5, clip: 1.9, shaft: 0, leaf: .8 },
  mist: { sun: .20, sky: .95, out: .80, sat: .58, grey: .50, fog: .80, rain: 0, wet: .12, snow: 0, soft: 1.1, wind: .35, clip: 2.2, shaft: 2.6, leaf: .8 },
  snow: { sun: .16, sky: 1.12, out: .86, sat: .42, grey: .66, fog: .52, rain: 0, wet: .06, snow: 1, soft: 1, wind: .5, clip: 2.4, shaft: .8, leaf: .5 } };
const LAMP = new THREE.Vector3(1, .70, .40);                                                      // about 2700 K
export function lightOf(st) {
  const h = cl(st.hour, 0, 24); let i = 0; while (i < DAY.length - 2 && DAY[i + 1][0] < h) i++; const a = DAY[i], b = DAY[i + 1], t = ss(0, 1, (h - a[0]) / (b[0] - a[0])), L = k => mix(a[k], b[k], t), C = k => a[k].map((v, j) => mix(v, b[k][j], t)), w = WX[st.weather] || WX.clear, g = w.grey, day = ss(.02, 1.6, L(3));
  const grey = c => c.map((v, j) => mix(v, [.93, .98, 1.05][j] * (c[0] + c[1] + c[2]) / 3, g)), sunK = 10.5 * L(1) * w.sun * st.sun, sunC = C(2).map(v => v * sunK), sky = grey(C(4)).map(v => v * L(3) * w.sky), out = grey(C(7)).map(v => v * L(6) * w.out * .95), fogL = L(6) * w.out * .8;
  const mood = st.warmth || 0, lampK = 1, W = [.965 + .09 * mood, 1, 1.13 - .17 * mood], lam = k => [LAMP.x, LAMP.y - .03 * mood, LAMP.z - .05 * mood].map(v => v * k * lampK);
  const total = (sky[0] + sky[1] + sky[2]) / 3 * .021 + sunK * .0085 + (st.lamps.ceiling * .011 + st.lamps.table * .006 + st.lamps.corner * .009), exp = cl(1.80 * Math.pow(.088 / Math.max(total, .006), .62), .9, 3.7);
  return { sun: sunC, sky, out, sat: L(8) * w.sat, clip: w.clip, fog: [...grey(C(7)).map(v => v * fogL), w.fog], rain: w.rain, wet: w.wet, snow: w.snow, soft: w.soft, wind: w.wind, leaf: w.leaf, glow: C(2).map(v => v * L(1) * w.sun * st.sun * (1 - g) * 1.6), shaft: (.0030) * w.shaft, A: lam(7.5 * st.lamps.table), B: lam(5.2 * st.lamps.ceiling), C: lam(6.4 * st.lamps.corner), bal: W, exp, elev: L(5), day, morning: h < 11.5 ? 1 : 0 };
}
export function createLight(room, out, post) {
  const U = room.U, X = out.X, base = U.sunDir.value.clone(), cur = {}, flat = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.isArray(v) ? v.slice() : v])); let tgt = null, moved = 9, settled = false, clicks = { A: 1, B: 1, C: 1 };
  function put() {
    const c = cur; U.sunCol.value.set(...c.sun); U.uBounce.value.set(...c.sun); U.uSky.value.set(...c.sky); X.uOut.value.set(...c.out); X.uOutSat.value = c.sat; X.uClip.value = c.clip; X.uFog.value.set(...c.fog); X.uRain.value = c.rain; X.uWet.value = c.wet; X.uSnow.value = c.snow; U.sunSoft.value = c.soft; U.wind.value = c.wind; U.leafAmt.value = c.leaf; X.uGlow.value.set(...c.glow, 60); U.uLampA.value.set(...c.A); U.uLampB.value.set(...c.B); U.uLampC.value.set(...c.C); post.shaft.fogAmt.value = c.shaft; post.out.shaftCol.value.set(...c.sun); post.out.balance.value.set(...c.bal); post.out.toneMappingExposure.value = c.exp;
    for (const [k, v, g] of [['A', c.A, 9], ['B', c.B, 5], ['C', c.C, 3.4]]) for (const m of room.opal[k]) m.userData.u.emi.value.set(v[0] * g / 7, v[1] * g / 7, v[2] * g / 7);
    const e = c.elev, y = base.y * (1 + e * 1.1), z = base.z * mix(1, -.9, c.morning); const d = new THREE.Vector3(base.x, y, z).normalize(); if (d.distanceToSquared(U.sunDir.value) > 2e-6) { U.sunDir.value.copy(d); room.aimSun(); }
  }
  return {
    set(st, now) { tgt = lightOf(st); if (now || !Object.keys(cur).length) { Object.assign(cur, flat(tgt)); put(); moved = 9; } settled = false; }, cur, get target() { return tgt; },
    step(dt) { if (!tgt || settled) return false; const k = 1 - Math.exp(-dt / 1.15), kl = 1 - Math.exp(-dt / .16); let d = 0; for (const n in tgt) { const q = /^[ABC]$/.test(n) ? kl : k; if (Array.isArray(tgt[n])) tgt[n].forEach((v, i) => { const e = v - cur[n][i]; cur[n][i] += e * q; d = Math.max(d, Math.abs(e) / (.02 + Math.abs(v))); }); else { const e = tgt[n] - cur[n]; cur[n] += e * q; d = Math.max(d, Math.abs(e) / (.02 + Math.abs(tgt[n]))); } } if (d < .004) { Object.assign(cur, flat(tgt)); settled = true; } put(); moved += d * dt; return true; },
    get settled() { return settled; }
  };
}
