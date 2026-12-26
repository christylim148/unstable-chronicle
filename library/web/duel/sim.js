// THE DUEL, simulation only: nothing here draws. Two fighters, fixed step 1/120 s, deterministic (same seed, same fight).
// Order of every step: swords (keys) -> contact of the blades -> feet -> pelvis -> spine -> arms (IK to the grip) -> legs (IK to locked feet) -> head.
// Fighter space: x = the fighter's right, y = up, z = forward (that is left-handed, so world X = -x before the turn; see out()).
import { Vector3 as V3, Quaternion as Q4, Matrix4 as M4 } from 'three';
export const STEP = 1 / 120, BLADE = .95, SW = { right: -.058, left: -.172, pommel: -.235, tip: .95, th: .011 };
export const BODY = { hipY: .93, hipX: .096, thigh: .445, shin: .435, ankleUp: .082, ankleBack: .125, spine: [.10, .115, .13], neck: .235, head: .085, shX: .186, shY: .20, uarm: .295, farm: .262, wrist: .072 };
const v = (x = 0, y = 0, z = 0) => new V3(x, y, z), cl = (x, a, b) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, s5 = x => { x = cl(x, 0, 1); return x * x * x * (x * (6 * x - 15) + 10); };
export const BONES = ['pelvis', 'spine1', 'spine2', 'chest', 'neck', 'head', 'clavR', 'uarmR', 'farmR', 'handR', 'fingR', 'clavL', 'uarmL', 'farmL', 'handL', 'fingL', 'thighR', 'shinR', 'footR', 'toeR', 'thighL', 'shinL', 'footL', 'toeL', 'sword'], BI = Object.fromEntries(BONES.map((b, i) => [b, i]));
const UP = v(0, 1, 0), t1 = v(), t2 = v(), t3 = v(), t4 = v(), t5 = v(), q1 = new Q4(), q2 = new Q4(), q3 = new Q4(), m1 = new M4();
export const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// orientation of a sword: +Y along the blade, +X towards the true edge, +Z the flat
export function qBlade(d, e, o = new Q4()) { const y = t1.copy(d).normalize(), x = t2.copy(e).addScaledVector(y, -e.dot(y)); if (x.lengthSq() < 1e-6) x.set(1, 0, 0).addScaledVector(y, -y.x); x.normalize(); t3.crossVectors(x, y); return o.setFromRotationMatrix(m1.makeBasis(x, y, t3)); }
const basisQ = (x, y, z, o) => o.setFromRotationMatrix(m1.makeBasis(x, y, z));
// ---------- guards and stations of the sword, in fighter space: [hand x, y, z], blade, edge ----------
const G = (p, d, e) => ({ p, d, e });
export const GUARD = {
  tag: G([.17, 1.36, .20], [.16, .90, -.40], [-.05, .40, .91]), pflug: G([.13, 1.00, .27], [-.14, .44, .89], [0, -.89, .44]), alber: G([.03, .90, .33], [-.02, -.46, .89], [0, -.89, -.46]), ochs: G([.21, 1.55, .20], [-.17, -.13, .98], [.45, .87, .2]),
  tagL: G([-.12, 1.36, .20], [-.20, .88, -.42], [.05, .42, .90]), ochsL: G([-.17, 1.53, .22], [.18, -.13, .97], [-.45, .87, .2]), pflugL: G([-.11, 1.00, .28], [.15, .44, .89], [0, -.89, .44]), high: G([.05, 1.70, .10], [.03, .62, -.78], [0, .78, .62]), rest: G([.10, .96, .30], [-.10, .20, .97], [0, -.97, .2]), tail: G([.24, .95, .02], [.35, -.45, -.82], [.2, -.86, .4])
};
export const GUARD_NAME = { tag: 'Vom Tag', tagL: 'Vom Tag, left', pflug: 'Pflug', pflugL: 'Pflug, left', alber: 'Alber', ochs: 'Ochs', ochsL: 'Ochs, left', high: 'Vom Tag, over the head', rest: 'Langort, low', tail: 'Nebenhut' };
// ---------- cuts: how the attacker's sword travels before it meets something ----------
export const CUT = {
  diagR: { wind: [G([.24, 1.52, .04], [.24, .55, -.80], [0, .8, .6])], mid: G([.14, 1.44, .36], [.34, .90, .10], [-.6, -.1, .8]), hand: [.02, .50], w: .34, s: .23 },
  diagL: { wind: [G([-.10, 1.56, .08], [-.34, .52, -.78], [0, .8, .6])], mid: G([-.07, 1.45, .36], [-.42, .88, .12], [.6, -.1, .8]), hand: [.0, .49], w: .34, s: .23 },
  over: { wind: [G([.04, 1.74, .02], [.06, .30, -.95], [0, .95, .3])], mid: G([.03, 1.66, .34], [.05, .96, .02], [0, -.02, 1]), hand: [.01, .50], w: .40, s: .24 },
  low: { wind: [G([.27, 1.30, .06], [.62, .52, -.58], [-.3, .7, .6])], mid: G([.20, 1.12, .34], [.92, .05, .34], [-.4, 0, .9]), hand: [.04, .48], w: .32, s: .22 },
  lowL: { wind: [G([-.12, 1.32, .10], [-.66, .50, -.55], [.3, .7, .6])], mid: G([-.09, 1.14, .35], [-.92, .05, .36], [.4, 0, .9]), hand: [.0, .48], w: .32, s: .22 },
  thrust: { wind: [G([.17, 1.04, .13], [-.10, .24, .97], [0, -.97, .24])], mid: G([.11, 1.12, .30], [-.08, .16, .98], [0, -.98, .16]), hand: [.03, .53], w: .30, s: .24 }
};
// ---------- where blades meet, in the DEFENDER's space: his hand, his blade, where on it (m from the guard), the attacker's blade direction and where on that ----------
export const PARRY = {
  left: { h: [-.10, 1.10, 0.39], d: [-.26, .92, .28], e: [-.75, -.1, .6], sd: .27, da: [.20, .20, -.96], ea: [.8, -.6, 0], sa: 0.74 },
  right: { h: [.14, 1.10, 0.39], d: [.24, .92, .29], e: [.75, -.1, .6], sd: .27, da: [-.20, .20, -.96], ea: [-.8, -.6, 0], sa: 0.74 },
  crown: { h: [.21, 1.52, 0.36], d: [-.88, .27, .38], e: [.1, .8, .5], sd: .33, da: [.02, .10, -.99], ea: [0, -1, -.1], sa: 0.70 },
  hang: { h: [.17, 1.60, 0.37], d: [-.52, -.60, .60], e: [-.3, .2, .9], sd: .30, da: [.20, .06, -.97], ea: [.7, -.7, 0], sa: 0.72 },
  lowL: { h: [-.09, .97, 0.39], d: [-.34, -.78, .52], e: [-.8, .1, .5], sd: .33, da: [.22, -.26, -.94], ea: [.95, -.2, 0], sa: 0.74 },
  lowR: { h: [.16, .97, 0.39], d: [.34, -.78, .52], e: [.8, .1, .5], sd: .33, da: [-.22, -.26, -.94], ea: [-.95, -.2, 0], sa: 0.74 },
  aside: { h: [.13, 1.00, 0.40], d: [.30, .80, .52], e: [.8, -.2, .5], sd: .33, da: [.06, .06, -.99], ea: [0, -1, 0], sa: 0.68 },
  asideL: { h: [-.10, 1.00, 0.40], d: [-.30, .80, .52], e: [-.8, -.2, .5], sd: .33, da: [-.02, .06, -.99], ea: [0, -1, 0], sa: 0.68 }
};
export const ANSWERS = { diagR: ['left', 'hang'], diagL: ['right'], over: ['crown', 'left'], low: ['lowL'], lowL: ['lowR'], thrust: ['aside', 'asideL'] };
// ================================================================================================ tracks
// keys {t, p, q, hit, out}: smooth everywhere, except that a hit ends one movement and begins another
class SwordTrack {
  constructor() { this.k = []; this.i = 0; }
  add(t, p, q, o) { const k = this.k; let went = false; while (k.length > 1 && k[k.length - 1].t >= t - .02) { k.pop(); went = true; } const n = Object.assign({ t, p: p.clone(), q: q.clone() }, o); if (k.length && k[k.length - 1].q.dot(n.q) < 0) n.q.set(-n.q.x, -n.q.y, -n.q.z, -n.q.w); if (!went && k.length) { const l = k[k.length - 1]; if (l.p.distanceToSquared(n.p) < 1e-7 && Math.abs(l.q.dot(n.q)) > .999999) { l.still = 1; n.still = 1; } } k.push(n); return n; }
  vel(i, side, vp, w) { const k = this.k, a = k[i - 1], b = k[i], c = k[i + 1]; const df = (m, n, vp_, w_, g) => { const h = Math.max(1e-3, n.t - m.t); vp_.subVectors(n.p, m.p).multiplyScalar(g / h); q1.copy(m.q).invert().premultiply(n.q); if (q1.w < 0) q1.set(-q1.x, -q1.y, -q1.z, -q1.w); const s = Math.hypot(q1.x, q1.y, q1.z), an = s < 1e-6 ? 0 : 2 * Math.atan2(s, q1.w) / s; w_.set(q1.x, q1.y, q1.z).multiplyScalar(an * g / h); };
    if (b.still || !a && !c) { vp.set(0, 0, 0); w.set(0, 0, 0); return; } if (b.hit) { if (side < 0 && a) return df(a, b, vp, w, b.gin || 1.45); if (c) return df(b, c, vp, w, b.gout || 1.5); vp.set(0, 0, 0); w.set(0, 0, 0); return; }
    if (!a || !c) { vp.set(0, 0, 0); w.set(0, 0, 0); return; } const h0 = b.t - a.t, h1 = c.t - b.t; df(a, b, vp, w, h1 / (h0 + h1)); const x = vp.x, y = vp.y, z = vp.z, X = w.x, Y = w.y, Z = w.z; df(b, c, vp, w, h0 / (h0 + h1)); vp.x += x; vp.y += y; vp.z += z; w.x += X; w.y += Y; w.z += Z; }
  at(t, p, q) { const k = this.k; let i = 0; if (!k.length) return; if (t <= k[0].t) { p.copy(k[0].p); q.copy(k[0].q); return; } const n = k.length - 1; if (t >= k[n].t) { p.copy(k[n].p); q.copy(k[n].q); return; } for (i = n - 1; i > 0 && k[i].t > t; i--); const a = k[i], b = k[i + 1], h = b.t - a.t, u = (t - a.t) / h; this.vel(i, 1, va, wa); this.vel(i + 1, -1, vb, wb);
    const u2 = u * u, u3 = u2 * u; p.set(0, 0, 0).addScaledVector(a.p, 2 * u3 - 3 * u2 + 1).addScaledVector(va, (u3 - 2 * u2 + u) * h).addScaledVector(b.p, 3 * u2 - 2 * u3).addScaledVector(vb, (u3 - u2) * h);
    ex(wa, h / 3, c1).multiply(a.q); ex(wb, -h / 3, c2).multiply(b.q); c0.copy(a.q); c3.copy(b.q); for (const c of [c1, c2, c3]) if (c.dot(c0) < 0) c.set(-c.x, -c.y, -c.z, -c.w); d0.slerpQuaternions(c0, c1, u); d1.slerpQuaternions(c1, c2, u); d2.slerpQuaternions(c2, c3, u); d0.slerp(d1, u); d1.slerp(d2, u); q.slerpQuaternions(d0, d1, u).normalize(); }
  trim(t) { while (this.k.length > 4 && this.k[2].t < t) this.k.shift(); }
}
const va = v(), vb = v(), wa = v(), wb = v(), c0 = new Q4(), c1 = new Q4(), c2 = new Q4(), c3 = new Q4(), d0 = new Q4(), d1 = new Q4(), d2 = new Q4();
function ex(w, h, o) { const x = w.x * h, y = w.y * h, z = w.z * h; let a = Math.hypot(x, y, z); const m = 2.6; const f = a > m ? m / a : 1; a *= f; const s = a < 1e-6 ? .5 * f : Math.sin(a / 2) / a * f; return o.set(x * s, y * s, z * s, Math.cos(a / 2)); }
// numbers over time: root (x, z, yaw) and the body's own accents. Minimum-jerk from key to key
class NumTrack {
  constructor(n, first) { this.n = n; this.k = [{ t: -9, v: first }]; }
  add(t, val) { const k = this.k; while (k.length > 1 && k[k.length - 1].t >= t - 1e-4) k.pop(); k.push({ t, v: val.slice() }); }
  hold(t) { this.add(t, this.at(t, [])); }
  at(t, o) { const k = this.k; let i = k.length - 1; while (i > 0 && k[i].t > t) i--; const a = k[i], b = k[i + 1]; if (!b || t <= a.t) { for (let j = 0; j < this.n; j++) o[j] = a.v[j]; return o; } const u = s5((t - a.t) / (b.t - a.t)); for (let j = 0; j < this.n; j++) o[j] = a.v[j] + (b.v[j] - a.v[j]) * u; return o; }
  get last() { return this.k[this.k.length - 1]; }
  trim(t) { while (this.k.length > 3 && this.k[1].t < t) this.k.shift(); }
}
// the path of a fighter: every step adds its own smooth piece, so steps may overlap without a jolt
class RootTrack { constructor(first) { this.b = first.slice(); this.m = []; } add(t, dur, d) { this.m.push([t, dur, d]); } at(t, o) { o[0] = this.b[0]; o[1] = this.b[1]; o[2] = this.b[2]; for (const [a, h, d] of this.m) { if (t <= a) continue; const u = s5((t - a) / h); o[0] += d[0] * u; o[1] += d[1] * u; o[2] += d[2] * u; } return o; } trim(t) { this.m = this.m.filter(([a, h, d]) => { if (a + h > t) return true; for (let i = 0; i < 3; i++) this.b[i] += d[i]; return false; }); } }
// a damped spring; w = how quick, z = how damped
class Spr { constructor(x = 0, w = 14, z = 1) { this.x = x; this.v = 0; this.w = w; this.z = z; } to(t, dt) { this.v += (this.w * this.w * (t - this.x) - 2 * this.z * this.w * this.v) * dt; this.x += this.v * dt; return this.x; } }
const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
// fighter space -> world
export function out(x, y, z, r, o) { const s = Math.sin(r[2]), c = Math.cos(r[2]); return o.set(r[0] - x * c + z * s, y, r[1] + x * s + z * c); }
const dir = (x, y, z, yaw, o) => { const s = Math.sin(yaw), c = Math.cos(yaw); return o.set(-x * c + z * s, y, x * s + z * c); };
const inn = (p, r, o) => { const s = Math.sin(r[2]), c = Math.cos(r[2]), X = p.x - r[0], Z = p.z - r[1]; return o.set(-X * c + Z * s, p.y, X * s + Z * c); }, innD = (d, yaw, o) => { const s = Math.sin(yaw), c = Math.cos(yaw); return o.set(-d.x * c + d.z * s, d.y, d.x * s + d.z * c); };
// the tracks keep swords in a right-handed copy of the fighter's space: X = -x
const LP = g => v(-g.p[0], g.p[1], g.p[2]), LQ = g => qBlade(v(-g.d[0], g.d[1], g.d[2]), v(-g.e[0], g.e[1], g.e[2]));
// nearest points of two segments a0+da*s (s in [s0,s1]) and b0+db*u
export function near(a0, da, s0, s1, b0, db, u0, u1, R) { const rx = a0.x - b0.x, ry = a0.y - b0.y, rz = a0.z - b0.z, b = da.x * db.x + da.y * db.y + da.z * db.z, d = da.x * rx + da.y * ry + da.z * rz, e = db.x * rx + db.y * ry + db.z * rz, D = 1 - b * b; let s = D < 1e-7 ? s0 : cl((b * e - d) / D, s0, s1), u = b * s + e; if (u < u0) { u = u0; s = cl(b * u - d, s0, s1); } else if (u > u1) { u = u1; s = cl(b * u - d, s0, s1); } R.s = s; R.u = u; R.x = rx + da.x * s - db.x * u; R.y = ry + da.y * s - db.y * u; R.z = rz + da.z * s - db.z * u; R.d = Math.hypot(R.x, R.y, R.z); R.D = D; return R; }
// ================================================================================================ one fighter
class Fighter {
  constructor(id, o) {
    this.id = id; this.o = o; const r = o.root; this.root = new RootTrack(r); this.sword = new SwordTrack(); this.body = new NumTrack(5, [.46, 0, 0, 0, 0]);   // weight on the front foot, drop, lean, turn, side
    this.left = new NumTrack(1, [0]); this.kneel = new NumTrack(1, [0]);   // left hand: 0 on the grip, 1 on the blade (half-sword)
    this.plan = { r: r.slice(), lead: 'L', guard: o.guard || 'tag', busy: 0 }; const g = GUARD[this.plan.guard]; this.sword.add(-5, LP(g), LQ(g)); this.sword.add(0, LP(g), LQ(g));
    this.steps = []; this.foot = {}; for (const s of ['R', 'L']) { const h = this.home(r, 'L', s); this.foot[s] = { p: v(h.x, 0, h.z), yaw: h.yaw, pitch: 0, toe: 0, y: 0, sw: null, planted: true, lock: v(h.x, 0, h.z) }; }
    this.P = v(); this.Q = new Q4(); this.off = v(); this.offP = v(); this.S = { px: new Spr(r[0], 15), pz: new Spr(r[1], 15), py: new Spr(.86, 15, .9), hy: new Spr(0, 13, .85), cy: new Spr(0, 12, .72), cp: new Spr(0, 11, .74), cr: new Spr(0, 11, .72), sy: new Spr(0, 16, .8), hdY: new Spr(0, 11, .8), hdP: new Spr(0, 11, .62), hdR: new Spr(0, 12, .55), plate: new Spr(0, 34, .22), shR: new Spr(0, 15, .7), shL: new Spr(0, 15, .7), ld: new Spr(1, 6), mv: new Spr(0, 14), idle: new Spr(1, 5), wx: new Spr(0, 26, .5), wy: new Spr(0, 26, .5) };
    this.breath = o.phase || 0; this.tired = 0; this.pos = BONES.map(() => v()); this.quat = BONES.map(() => new Q4()); this.pos0 = BONES.map(() => v()); this.quat0 = BONES.map(() => new Q4()); this.caps = []; this.metric = {}; this.r = r.slice(); this.vis = { breath: 0 }; this.bent = { R: 1, L: 1 }; this.knee = { R: v(), L: v() }; this.elbow = { R: v(), L: v() }; this.name = '';
  }
  home(r, lead, side) { const f = lead === side, sx = side === 'R' ? 1 : -1, p = out(sx * (f ? .095 : .135), 0, f ? .38 : -.24, r, v()); return { x: p.x, z: p.z, yaw: r[2] - sx * (f ? .10 : .78) }; }
  // ---------- planning ----------
  key(t, g, o) { return this.sword.add(t, LP(g), LQ(g), o); }
  step(side, t, dur, r, lead, o) { const h = this.home(r, lead, side); this.steps = this.steps.filter(q => !(q.side === side && q.t + q.dur > t + .02)); // a newer plan replaces what it overlaps
    this.steps.push(Object.assign({ side, t, dur, x: h.x, z: h.z, yaw: h.yaw }, o)); }
  // kind: pass (the rear foot goes through), gather (one foot, then the other), adv/ret, side
  move(t, dur, r, kind, exact) {
    { const p = this.plan, dx = r[0] - p.r[0], dz = r[1] - p.r[1], d = Math.hypot(dx, dz); if (kind !== 'pass' && !exact && d > .48) { const n = Math.ceil(d / .46), a = p.r.slice(), da = wrap(r[2] - a[2]); for (let i = 1; i <= n; i++) { const k = i / n; this.move(Math.max(t, (p.footT || 0) - .03), dur / n, [a[0] + dx * k, a[1] + dz * k, a[2] + da * k], kind, false, 1); } return d; } }
    const p = this.plan, dx = r[0] - p.r[0], dz = r[1] - p.r[1], d = Math.hypot(dx, dz); if (!exact) t = Math.max(t, (p.footT || 0) - .03); if (!exact) dur = Math.max(dur, kind === 'pass' ? .32 + .24 * d : .40 + .55 * d); p.footT = t + dur; r[2] = p.r[2] + wrap(r[2] - p.r[2]); this.root.add(t, dur, [dx, dz, r[2] - p.r[2]]); p.r = r.slice(); const fwd = dx * Math.sin(r[2]) + dz * Math.cos(r[2]), other = s => s === 'R' ? 'L' : 'R';
    if (kind === 'pass') { const back = fwd >= 0 ? other(p.lead) : p.lead; p.lead = fwd >= 0 ? back : other(back); this.step(back, t, dur, r, p.lead, { h: .075, fwd: Math.sign(fwd) || 1 }); const st = other(back); this.step(st, t + dur + .03, Math.max(.20, dur * .55), r, p.lead, { h: .035, fix: 1, fwd: Math.sign(fwd) || 1 }); }
    else { const right = -dx * Math.cos(r[2]) + dz * Math.sin(r[2]); let first = Math.abs(fwd) > Math.abs(right) ? (fwd >= 0 ? p.lead : other(p.lead)) : (right >= 0 ? 'R' : 'L'); this.step(first, t + dur * .04, dur * .56, r, p.lead, { h: .05, fwd: Math.sign(fwd) || 1 }); this.step(other(first), t + dur * .54, dur * .50, r, p.lead, { h: .045, fwd: Math.sign(fwd) || 1 }); }
    return d;
  }
  // ---------- feet: a planted foot stays where it is until its step begins ----------
  feet(t, dt) {
    for (const s of ['R', 'L']) { const f = this.foot[s], o = this.foot[s === 'R' ? 'L' : 'R']; if (!f.sw) { const i = this.steps.findIndex(q => q.side === s && q.t <= t); if (i >= 0 && !(o.sw && o.sw.t + o.sw.dur - t > .045)) { const q = this.steps[i]; this.steps.splice(i, 1); if (q.fix && this.steps.some(z => !z.fix && z.t < t + .30)) continue; const d = Math.hypot(q.x - f.p.x, q.z - f.p.z), a = Math.abs(wrap(q.yaw - f.yaw)); if (d > (q.fix ? .055 : .02) || a > .30) f.sw = { t: t, dur: Math.max(.17 + .24 * d, Math.min(q.dur, q.t + q.dur - t)), x0: f.p.x, z0: f.p.z, y0: f.yaw, x: q.x, z: q.z, yaw: f.yaw + wrap(q.yaw - f.yaw), h: q.h * cl(.45 + d * .8, .45, 1.35), fwd: q.fwd || 1, d }; } }
      if (f.sw) { const w = f.sw, u = cl((t - w.t) / w.dur, 0, 1), e = s5(u) * .75 + ss(0, 1, u) * .25; f.p.x = mix(w.x0, w.x, e); f.p.z = mix(w.z0, w.z, e); f.yaw = mix(w.y0, w.yaw, ss(.1, .95, u)); f.p.y = w.h * Math.pow(Math.sin(Math.PI * Math.pow(u, .85)), 1.5); const big = cl(w.d / .5, .2, 1); f.pitch = w.fwd > 0 ? .62 * big * Math.sin(Math.PI * cl(u / .55, 0, 1)) * (1 - u) - .30 * big * Math.sin(Math.PI * cl((u - .45) / .55, 0, 1)) : .30 * big * Math.sin(Math.PI * cl(u / .5, 0, 1)) + .26 * big * Math.sin(Math.PI * cl((u - .4) / .6, 0, 1)); f.planted = false; if (u >= 1) { f.sw = null; f.p.y = 0; f.pitch = 0; f.planted = true; f.lock.copy(f.p); this.landed(s, w); } } }
  }
  landed(s, w) { const k = cl(w.d / .7, .1, 1) * this.o.mass; this.S.py.v -= .16 * k; this.S.cp.v += .22 * k; this.S.plate.v += 1.4 * k; if (this.sim) this.sim.event({ kind: 'step', f: this.id, x: w.x, z: w.z, k }); }
  // is a foot badly out of place while nothing is planned? then put it right with a real step
  tidy(t) { if (this.steps.length || this.foot.R.sw || this.foot.L.sw || t < this.plan.busy) return; const r = this.root.at(t, []); let w = null, b = .11; for (const s of ['R', 'L']) { const h = this.home(r, this.plan.lead, s), d = Math.hypot(h.x - this.foot[s].p.x, h.z - this.foot[s].p.z) + .16 * Math.abs(wrap(h.yaw - this.foot[s].yaw)); if (d > b) { b = d; w = s; } } if (w) this.step(w, t, .26, r, this.plan.lead, { h: .04, fwd: 1 }); }
  raw(t, P, Q, dt = 0) { this.root.at(t, this.r); this.sword.at(t, P, Q); { const k = this.sword.k; let i = k.length - 1; while (i > 0 && k[i].t > t) i--; const nx = k[i + 1], calm = !nx && k[i].still || nx && nx.still && k[i].still ? 1 : 0; if (dt) this.S.idle.to(calm, dt); const a = cl(this.S.idle.x, 0, 1); if (a > .002) { const n = (s, f) => Math.sin(t * f + s) * .6 + Math.sin(t * f * 1.71 + s * 2.3) * .4, b = this.vis.breath, ph = this.o.phase || 0; P.y += a * (.006 + .012 * this.tired) * b; P.x += a * .009 * n(ph, 1.3); P.z += a * .010 * n(ph + 4, 1.05); q2.setFromAxisAngle(t2.set(1, 0, 0), a * (.022 * n(ph + 2, 1.2) + .012 * b)); Q.premultiply(q2); q2.setFromAxisAngle(t2.set(0, 1, 0), a * .026 * n(ph + 7, .9)); Q.premultiply(q2); } } const y = this.r[2]; q3.setFromAxisAngle(UP, y); P.applyQuaternion(q3); P.x += this.r[0]; P.z += this.r[1]; Q.premultiply(q3); }
  // ---------- the whole body from sword and feet ----------
  solve(t, dt, foe) {
    const S = this.S, B = BODY, W = this.o.wide, r = this.r, p = this.pos, q = this.quat, b = this.body.at(t, [0, 0, 0, 0, 0]), kn = this.kneel.at(t, [0])[0], F = this.foot, lead = this.plan.lead; this.root.at(t, r); const yaw = r[2];
    // what the hands are about to do: hips know it first, then the chest
    const ahead = (dt_, o) => { this.sword.at(t + dt_, t4, q2); o.copy(t4).addScaledVector(t5.set(0, 1, 0).applyQuaternion(q2), -.115); return o; }, H8 = ahead(.105, v()), H4 = ahead(.045, v()), az = h => Math.atan2(h.x, Math.max(.22, h.z + .10));
    S.ld.to(F.R.p.z * Math.cos(yaw) + F.R.p.x * Math.sin(yaw) > F.L.p.z * Math.cos(yaw) + F.L.p.x * Math.sin(yaw) ? -1 : 1, dt);   // +1: left foot in front, right hip back
    this.breath += dt * (.24 + .42 * this.tired) * 2 * Math.PI; const bd = Math.sin(this.breath), br = (bd + .25 * Math.sin(2 * this.breath)) * (.010 + .030 * this.tired); this.vis.breath = bd;
    S.hy.to(-S.ld.x * .42 + az(H8) * .42 + b[3] * .7, dt); S.cy.to(-S.ld.x * .16 + az(H4) * .74 + b[3], dt); S.sy.to((S.hy.x + S.cy.x) / 2, dt);
    const reach = Math.hypot(H4.x, H4.z); S.cp.to(cl(.05 + (reach - .30) * .46 + (1.30 - H4.y) * .10, -.10, .42) + b[2] - br * .8, dt); S.cr.to(cl(-H4.x * .22, -.12, .12) + b[4], dt);
    // pelvis: over the feet
const sn = Math.sin(yaw), cs = Math.cos(yaw), fwR = F.R.p.x * sn + F.R.p.z * cs, fwL = F.L.p.x * sn + F.L.p.z * cs, k0 = Math.tanh((fwR - fwL) * 5), fr = fwR >= fwL ? F.R : F.L, bk = fr === F.R ? F.L : F.R; let w = .5 + (b[0] - .5) * k0; const sw = f => f.sw ? Math.sin(Math.PI * cl((t - f.sw.t) / f.sw.dur, 0, 1)) * cl(f.sw.d / .35, .2, 1) : 0; w += (sw(F.L) - sw(F.R)) * .15;   // w: how much of the weight is on the right foot
    const kx = f => f.p.x - Math.sin(f.yaw) * .05, kz = f => f.p.z - Math.cos(f.yaw) * .05, fx_ = mix(kx(F.L), kx(F.R), w), fz_ = mix(kz(F.L), kz(F.R), w), mv = F.R.sw || F.L.sw ? 1 : 0; S.mv.to(mv, dt); const m_ = .62 * cl(S.mv.x, 0, 1), f1 = (b[0] - .46) * .55 + .02, tx = mix(fx_, r[0] + sn * f1, m_), tz = mix(fz_, r[1] + cs * f1, m_); S.px.to(tx, dt); S.pz.to(tz, dt); for (const f of [F.R, F.L]) { const ax = kx(f) - S.px.x, az_ = kz(f) - S.pz.x, l = Math.hypot(ax, az_), o = l - .545; if (o > 0) { const g = Math.min(o, .030 + o * .10) / l; S.px.x += ax * g; S.pz.x += az_ * g; S.px.v += ax / l * o * 14 * dt * 10; S.pz.v += az_ / l * o * 14 * dt * 10; } } const gap = Math.hypot(fr.p.x - bk.p.x, fr.p.z - bk.p.z);
    const want = mix(B.hipY - .055 - .06 * cl((gap - .5) / .5, 0, 1) - b[1] + br * .12, .475, kn); S.py.to(want, dt); let py = S.py.x; const hyaw = yaw + S.hy.x, pel = p[0]; const hq = q[0]; hq.setFromAxisAngle(UP, hyaw); q2.setFromAxisAngle(t2.set(1, 0, 0), cl(S.cp.x * .30 + .04, -.1, .25)); hq.multiply(q2); q2.setFromAxisAngle(t2.set(0, 0, 1), S.cr.x * .3 + (F.R.p.y - F.L.p.y) * .5); hq.multiply(q2);
    // legs must reach: rear heel comes up first, then the pelvis sinks
    const LEG = B.thigh + B.shin; const ank = {}; for (const s of ['R', 'L']) { const f = F[s], sx = s === 'R' ? -1 : 1; let pit = f.pitch; const isK = kn > .001 && f === bk; if (isK) pit = mix(pit, 1.18, kn); for (let i = 0; i < 15; i++) { const cp = Math.cos(pit), sp = Math.sin(pit), bx = B.ankleBack * cp - B.ankleUp * sp, by = B.ankleUp * cp + B.ankleBack * sp, a = ank[s] || (ank[s] = { p: v(), pit: 0 }); a.p.set(f.p.x - Math.sin(f.yaw) * bx, f.p.y + Math.max(.03, by), f.p.z - Math.cos(f.yaw) * bx); a.pit = pit; const hx = S.px.x + sx * B.hipX * W * Math.cos(hyaw), hz = S.pz.x - sx * B.hipX * W * Math.sin(hyaw), hd = Math.hypot(hx - a.p.x, hz - a.p.z), top = a.p.y + Math.sqrt(Math.max(.01, (LEG * .982) ** 2 - hd * hd)) + .012; if (isK || top >= py) break; if (pit < (f.sw ? .85 : f === bk ? .70 : .30)) { pit += .05; continue; } py = Math.min(py, top); break; } }
    if (py < S.py.x) { S.py.v = Math.max(-1.2, Math.min(S.py.v, (py - S.py.x) / dt * .25)); S.py.x = py; } pel.set(S.px.x, py, S.pz.x);
    // spine
    const cp0 = S.cp.x, cq = q[3], seg = B.spine; const aim = (k, o) => { o.setFromAxisAngle(UP, yaw + mix(S.hy.x, S.cy.x, k)); q2.setFromAxisAngle(t2.set(1, 0, 0), cp0 * (.35 + .75 * k)); o.multiply(q2); q2.setFromAxisAngle(t2.set(0, 0, 1), S.cr.x * (.4 + .6 * k)); return o.multiply(q2); }; const pull = this.pull || (this.pull = v()); pull.multiplyScalar(Math.exp(-dt * 7));
    const spine = () => { aim(.30, q[1]); aim(.66, q[2]); aim(1, cq); p[1].copy(pel).addScaledVector(t2.set(0, 1, 0).applyQuaternion(hq), seg[0]); p[2].copy(p[1]).addScaledVector(t2.set(0, 1, 0).applyQuaternion(q[1]), seg[1]).addScaledVector(pull, .35); p[3].copy(p[2]).addScaledVector(t2.set(0, 1, 0).applyQuaternion(q[2]), seg[2]).addScaledVector(pull, .65); };
    const half = this.left.at(t, [0])[0]; const sd = t3.set(0, 1, 0).applyQuaternion(this.Q).clone(), grip = { R: v().copy(this.P).addScaledVector(sd, SW.right), L: v().copy(this.P).addScaledVector(sd, mix(SW.left, .46, half)) }; if (half > 0 && half < 1) grip.L.addScaledVector(t2.set(0, 0, 1).applyQuaternion(this.Q), .10 * Math.sin(Math.PI * half));
    const sh = { R: v(), L: v() }, wr = { R: v(), L: v() }, AR = B.uarm + B.farm; const shoulders = () => { for (const s of ['R', 'L']) { const sx = s === 'R' ? -1 : 1; sh[s].set(sx * B.shX * W, B.shY + br * .35 + S['sh' + s].x, -.012).applyQuaternion(cq).add(p[3]); } };
    const wrists = () => { for (const s of ['R', 'L']) { const to = t4.copy(sh[s]).lerp(p[3], .12).sub(grip[s]); to.y -= .10; to.addScaledVector(sd, -to.dot(sd)); if (to.lengthSq() < 1e-6) to.set(0, -1, 0); to.normalize(); const e = t5.set(-1, 0, 0).applyQuaternion(this.Q); const pr = (this.wd || (this.wd = { R: v(), L: v() }))[s]; to.addScaledVector(e, .55).normalize(); if (pr.lengthSq() > .1) { pr.addScaledVector(sd, -pr.dot(sd)).normalize(); to.lerp(pr, Math.exp(-dt * 30)); to.addScaledVector(sd, -to.dot(sd)).normalize(); } pr.copy(to); wr[s].copy(grip[s]).addScaledVector(to, B.wrist).addScaledVector(sd, -.018); } };
    for (let i = 0; i < 4; i++) { spine(); shoulders(); wrists(); let bad = 0; t1.set(0, 0, 0); for (const s of ['R', 'L']) { const d = t4.subVectors(wr[s], sh[s]).length(), over = d - AR * .955; if (over > 0) { t1.addScaledVector(t4, over / d); bad = Math.max(bad, over); } } if (bad < 1e-4) break; pull.addScaledVector(t1, .8); const l = pull.length(); if (l > .17) pull.multiplyScalar(.17 / l); } spine(); shoulders(); wrists();
    // neck and head: always on the other man
    p[4].set(0, B.neck, .005).applyQuaternion(cq).add(p[3]); q[4].copy(cq).slerp(q[5], .5); const e = foe.pos[5]; p[5].set(0, B.head, .012).applyQuaternion(q[4]).add(p[4]); const hy = wrap(Math.atan2(e.x - p[5].x, e.z - p[5].z) - yaw), hp = -Math.atan2(e.y - p[5].y + .02, Math.hypot(e.x - p[5].x, e.z - p[5].z)); const cyr = S.cy.x; S.hdY.to(cl(hy, cyr - 1.05, cyr + 1.05), dt); S.hdP.to(cl(hp + .06 + b[2] * .25, -.5, .6), dt); S.hdR.to(S.cr.x * .35, dt); q[5].setFromAxisAngle(UP, yaw + S.hdY.x); q2.setFromAxisAngle(t2.set(1, 0, 0), S.hdP.x); q[5].multiply(q2); q2.setFromAxisAngle(t2.set(0, 0, 1), S.hdR.x); q[5].multiply(q2);
    // arms
    let gripErr = 0; for (const s of ['R', 'L']) { const sx = s === 'R' ? -1 : 1, i0 = BI['clav' + s]; p[i0].set(sx * .035, B.shY - .005, .035).applyQuaternion(cq).add(p[3]); const to = t4.subVectors(wr[s], sh[s]), d0_ = to.length(), max = AR * .994; if (d0_ > AR * .955) { const g = Math.min(.035, d0_ - AR * .955); sh[s].addScaledVector(to, g / d0_); } to.subVectors(wr[s], sh[s]); let d = to.length(); if (d > max) { gripErr = Math.max(gripErr, d - max); wr[s].copy(sh[s]).addScaledVector(to, max / d); d = max; } this.bent[s] = d / AR;
      const hi = ss(.10, -.25, sh[s].y - wr[s].y), pole = t1.set(sx * mix(.55, .95, hi), mix(-.85, -.42, hi), mix(-.30, .10, hi)); pole.applyQuaternion(cq); { const ax = t5.subVectors(wr[s], sh[s]).normalize(), pr = (this.pe || (this.pe = { R: v(), L: v() }))[s]; pole.normalize(); pole.addScaledVector(ax, -pole.dot(ax)); if (pr.lengthSq() > .1) { pr.addScaledVector(ax, -pr.dot(ax)).normalize(); pole.lerp(pr, Math.exp(-dt * 16)); } pole.normalize(); pr.copy(pole); } two(sh[s], wr[s], B.uarm, B.farm, pole, this.elbow[s]); limb(p, q, i0 + 1, sh[s], this.elbow[s], t2.set(0, 0, 1).applyQuaternion(cq), pole); 
      const wd = this.wd[s]; q[i0 + 3].setFromRotationMatrix(m1.makeBasis(t1.copy(wd).negate(), sd, t2.crossVectors(t1, sd))); p[i0 + 3].copy(grip[s]); limb(p, q, i0 + 2, this.elbow[s], wr[s], t2.set(0, 0, 1).applyQuaternion(q[i0 + 1]), pole, q[i0 + 3]); p[i0 + 4].copy(grip[s]); q[i0 + 4].copy(q[i0 + 3]); basisClav(q[i0], p[i0], sh[s], cq, sx); }
    // legs
    for (const s of ['R', 'L']) { const sx = s === 'R' ? -1 : 1, i0 = BI['thigh' + s], f = F[s], hip = v(sx * B.hipX * W, -.015, 0).applyQuaternion(hq).add(pel), a = ank[s]; const isK = f === bk ? kn : 0, dx = Math.sin(f.yaw), dz = Math.cos(f.yaw), out_ = sx * .16; const pole = t1.set(dx * .9 + Math.sin(hyaw) * .35 + out_ * Math.cos(hyaw), mix(.10, -.62, isK), dz * .9 + Math.cos(hyaw) * .35 - out_ * Math.sin(hyaw)); two(hip, a.p, B.thigh, B.shin, pole, this.knee[s]); limb(p, q, i0, hip, this.knee[s], t2.set(dx, 0, dz), pole); limb(p, q, i0 + 1, this.knee[s], a.p, t2.set(dx, 0, dz), pole);
      p[i0 + 2].copy(a.p); q[i0 + 2].setFromAxisAngle(UP, f.yaw); q2.setFromAxisAngle(t2.set(1, 0, 0), a.pit); q[i0 + 2].multiply(q2); p[i0 + 3].set(f.p.x, f.p.y + .012, f.p.z); q[i0 + 3].setFromAxisAngle(UP, f.yaw); q2.setFromAxisAngle(t2.set(1, 0, 0), a.pit > 0 ? a.pit * (f.sw ? .55 : .05) : a.pit); q[i0 + 3].multiply(q2); }
    p[24].copy(this.P); q[24].copy(this.Q); S.plate.to(0, dt); S.shR.to(b[5] || 0, dt); S.shL.to(0, dt); this.metric.grip = gripErr; this.metric.gap = gap; this.metric.w = w;
    // colliders for the other man's blade
    const C = this.caps, cap = (i, a, b_, rad, n) => { const c = C[i] || (C[i] = { a: v(), b: v(), r: 0, n }); c.a.copy(a); c.b.copy(b_); c.r = rad; }; cap(0, t1.copy(p[0]).addScaledVector(UP, -.03), t2.set(0, .12, 0).applyQuaternion(cq).add(p[3]), .150 * W, 'torso'); cap(1, t1.set(0, .02, .005).applyQuaternion(q[5]).add(p[5]), t2.set(0, .125, .01).applyQuaternion(q[5]).add(p[5]), .118, 'head'); let k = 2; for (const s of ['R', 'L']) { cap(k++, sh[s], this.elbow[s], .062, 'upper arm'); cap(k++, this.elbow[s], wr[s], .046, 'forearm'); cap(k++, p[BI['thigh' + s]], this.knee[s], .088, 'thigh'); cap(k++, this.knee[s], ank[s].p, .060, 'shin'); }
  }
}
// two bones: finds the joint between a and b on the side of the pole
function two(a, b, l1, l2, pole, o) { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z; let d = Math.hypot(x, y, z) || 1e-5; const c = cl(d, Math.abs(l1 - l2) + .005, (l1 + l2) * .9995), k = (l1 * l1 - l2 * l2 + c * c) / (2 * c), h = Math.sqrt(Math.max(0, l1 * l1 - k * k)), nx = x / d, ny = y / d, nz = z / d, pd = pole.x * nx + pole.y * ny + pole.z * nz; let px = pole.x - nx * pd, py = pole.y - ny * pd, pz = pole.z - nz * pd; const pl = Math.hypot(px, py, pz) || 1; return o.set(a.x + nx * k + px / pl * h, a.y + ny * k + py / pl * h, a.z + nz * k + pz / pl * h); }
// a limb hangs along -Y from its joint; +Z looks away from the bend (front of the leg, outside of the arm)
function limb(p, q, i, a, b, front, pole, hand) { p[i].copy(a); const y = v().subVectors(a, b).normalize(); let z = hand ? v(-1, 0, 0).applyQuaternion(hand).negate() : front.clone(); if (hand) { z = v().copy(pole).negate(); } z.addScaledVector(y, -z.dot(y)); if (z.lengthSq() < 1e-4) z.copy(pole).addScaledVector(y, -pole.dot(y)); z.normalize(); const x = v().crossVectors(y, z); q[i].setFromRotationMatrix(m1.makeBasis(x, y, z)); }
function basisClav(o, a, b, cq, sx) { const x = v().subVectors(b, a).multiplyScalar(sx).normalize(), z = v(0, 0, 1).applyQuaternion(cq); z.addScaledVector(x, -z.dot(x)).normalize(); o.setFromRotationMatrix(m1.makeBasis(x, v().crossVectors(z, x), z)); }
// ================================================================================================ the fight
export class Duel {
  constructor(o = {}) { this.o = Object.assign({ seed: 7, script: null, radius: 1.5 }, o); this.reset(); }
  reset() {
    const o = this.o, dist = o.dist || 2.9; this.t = 0; this.n = 0; this.rand = rng(o.seed); this.events = []; this.log = []; this.contacts = []; this.side = 0; this.R = {}; this.A = new Fighter('A', { root: [-dist / 2, 0, Math.PI / 2], guard: 'pflug', wide: .97, mass: .85, phase: 1, speed: 1 }); this.B = new Fighter('B', { root: [dist / 2, 0, -Math.PI / 2], guard: 'tag', wide: 1.13, mass: 1.15, phase: 3, speed: .97 }); this.A.foe = this.B; this.B.foe = this.A; for (const f of [this.A, this.B]) { f.sim = this; f.pos[5].set(f.r[0], 1.6, f.r[1]); }
    this.cursor = .4; this.si = 0; this.mood = { last: null, n: 0 }; this.fade = 1; this.done = false; this.now = { name: '', by: '' };
    for (let i = 0; i < 240; i++) { for (const f of [this.A, this.B]) { f.raw(0, f.P, f.Q); f.feet(-1, STEP); f.solve(0, STEP, f.foe); } } for (const f of [this.A, this.B]) this.keep(f); this.events.length = 0;
  }
  keep(f) { for (let i = 0; i < BONES.length; i++) { f.pos0[i].copy(f.pos[i]); f.quat0[i].copy(f.quat[i]); } }
  event(e) { e.t = this.t; this.events.push(e); if (this.events.length > 400) this.events.splice(0, 200); if (this.on) this.on(e); }
  f(id) { return id === 'A' ? this.A : this.B; }
  yawTo(a, b) { return Math.atan2(b[0] - a[0], b[1] - a[1]); }
  // where must the attacker stand, and how do both hold their swords, so that the blades touch at one point at one time?
  meet(a, d, cut, par, o = {}) {
    const P = PARRY[par], rd = d.plan.r, C = v(P.h[0] + P.d[0] * 0, P.h[1], P.h[2]), nd = Math.hypot(...P.d), na = Math.hypot(...P.da), D = P.d.map(x => x / nd), DA = P.da.map(x => x / na); C.x += D[0] * P.sd; C.y += D[1] * P.sd; C.z += D[2] * P.sd; const wC = out(C.x, C.y, C.z, rd, v()), wd = dir(...D, rd[2], v()), wa = dir(...DA, rd[2], v()), n = v().crossVectors(wa, wd).normalize(); // touching, not crossing: half a blade's thickness to each side
    const from = v().copy(dir(...(o.from || (CUT[cut].mid.d[0] > .2 ? [-1, .4, 0] : CUT[cut].mid.d[0] < -.2 ? [1, .4, 0] : cut === 'thrust' ? [par === 'aside' ? -1 : 1, 0, 0] : [0, 1, 0])), rd[2], t1)); const sg = Math.sign(n.dot(from)) || 1; n.multiplyScalar(sg);
    const hA = v().copy(wC).addScaledVector(wa, -P.sa).addScaledVector(n, SW.th), h = CUT[cut].hand; let yaw = rd[2] + Math.PI, ra = [0, 0, yaw]; for (let i = 0; i < 4; i++) { ra = [hA.x, hA.z, yaw]; const w = dir(h[0], 0, h[1], yaw, t2); ra[0] -= w.x; ra[1] -= w.z; yaw = this.yawTo(ra, rd); } ra[2] = yaw;
    const ka = { p: inn(hA, ra, v()), d: innD(wa, yaw, v()), e: innD(dir(...P.ea, rd[2], t3), yaw, v()) }; return { ra, C: wC, n, sg, P, A: G([ka.p.x, ka.p.y, ka.p.z], [ka.d.x, ka.d.y, ka.d.z], [ka.e.x, ka.e.y, ka.e.z]), D: G(P.h, P.d, P.e), dist: Math.hypot(ra[0] - rd[0], ra[1] - rd[1]) };
  }
  moveTo(f, t, dur, r, kind, exact) { f.move(t, dur, r, kind, exact); f.plan.busy = Math.max(f.plan.busy, t + dur + .25); }
  // step straight towards (+) or away from (-) the other, keeping the eyes on him
  walk(f, t, dur, fwd, side = 0, kind = 'gather', foeR) { const r = f.plan.r, e = foeR || f.foe.plan.r, y = this.yawTo(r, e), n = [r[0] + Math.sin(y) * fwd - Math.cos(y) * side, r[1] + Math.cos(y) * fwd + Math.sin(y) * side, 0]; n[2] = this.yawTo(n, e); this.moveTo(f, t, dur, n, kind); return n; }
  dist() { const a = this.A.plan.r, b = this.B.plan.r; return Math.hypot(a[0] - b[0], a[1] - b[1]); }
  guard(f, t, dur, g) { const p = f.plan; f.sword.add(t, ...this.cur(f, t)); f.key(t + dur, GUARD[g], { still: 1 }); p.guard = g; f.name = GUARD_NAME[g]; return t + dur; }
  cur(f, t) { const P = v(), Q = new Q4(); f.sword.at(t, P, Q); return [P, Q]; }
  say(t, name, by, extra) { this.log.push(Object.assign({ t, name, by }, extra)); if (this.log.length > 300) this.log.splice(0, 100); }
}
