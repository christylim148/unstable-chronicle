// THE DUEL: simulation + two knights + effects, ready to be put into any scene. update(seconds) runs fixed steps and draws in between.
import * as THREE from 'three'; import { Duel, SCRIPT } from './fight.js'; import { STEP } from './sim.js'; import { Knight } from './knight.js'; import { Effects } from './effects.js';
const v = new THREE.Vector3(), w = new THREE.Vector3();
const PACE = 1.35;   // how much quicker than the planned time the fight is shown
export class Stage {
  constructor(o = {}) { this.o = o; this.group = new THREE.Group(); this.sim = new Duel({ script: o.free ? null : SCRIPT, seed: o.seed || 7, dist: o.dist || 2.9, axis: o.axis }); this.A = new Knight('A', this.group, o.envMap); this.B = new Knight('B', this.group, o.envMap); this.fx = new Effects(this.group); this.acc = 0; this.audio = o.audio || null; this.slow = 0; this.shake = 0; this.tip = { A: new THREE.Vector3(), B: new THREE.Vector3() }; this.sp = { A: 0, B: 0 }; this.br = { A: 0, B: 0 }; this.hear = null; this.sim.on = e => this.event(e); this.alpha = 1; }
  event(e) { const a = this.audio; if (e.kind === 'hit') { if (e.type !== 'shove' && e.type !== 'hook') this.fx.spark(e.x, e.y, e.z, e.type === 'bind' || e.type === 'slide' ? e.k * .6 : e.k); this.shake = Math.max(this.shake, e.k); if (a) a.hit(e.type, e.k); if (e.slow && !this.o.free) this.slow = .95; } else if (e.kind === 'step') { if (e.k > .22) this.fx.splash(e.x, e.z, Math.min(1, e.k)); if (a) a.step(Math.min(1, e.k)); } else if (e.kind === 'knee') { const f = this.sim.f(e.f), p = f.knee.L.y < f.knee.R.y ? f.knee.L : f.knee.R; this.fx.splash(p.x, p.z, 1); if (a) a.knee(); this.shake = Math.max(this.shake, .5); } else if (e.kind === 'scrape' && a) a.hit('slide', .15); if (this.hear) this.hear(e); }
  seek(t) { this.sim.seek(t); this.acc = 0; this.A.reset(); this.B.reset(); this.slow = 0; this.pose(1); for (let i = 0; i < 20; i++) this.cloth(1 / 60); this.finish(); }
  cloth(dt) { this.A.cloth(this.sim.A, dt, this.sim.t); this.B.cloth(this.sim.B, dt, this.sim.t); }
  pose(a) { this.group.updateMatrixWorld(true); this.A.pose(this.sim.A, a); this.B.pose(this.sim.B, a); }
  finish() { this.A.draw(this.sim.A); this.B.draw(this.sim.B); }
  // dt: real seconds, k: chosen speed
  update(dt, k = 1) {
    let s = k; if (this.slow > 0) { this.slow -= dt; s *= .28 + .72 * Math.max(0, 1 - this.slow / .22); } const D = this.sim; this.acc += Math.min(dt, .1) * s * PACE; let n = 0; while (this.acc >= STEP && n < 24) { this.acc -= STEP; n++; D.step(); if (D.n % 2 === 0) this.cloth(1 / 60); for (const id of ['A', 'B']) { const f = D[id]; v.set(0, .95, 0).applyQuaternion(f.Q).add(f.P); if (this.tip[id].lengthSq()) this.sp[id] = this.tip[id].distanceTo(v) / STEP; this.tip[id].copy(v); const b = f.vis.breath; if (b < 0 && this.br[id] >= 0) { v.set(0, .02, .02).applyQuaternion(f.quat[5]).add(f.pos[5]); w.set(0, -.1, 1).applyQuaternion(f.quat[5]); this.fx.puff(v, w, .35 + f.tired); } this.br[id] = b; } } if (n >= 24) this.acc = 0;
    this.alpha = this.acc / STEP; this.pose(this.alpha); this.finish(); this.fx.step(dt * s); this.shake *= Math.exp(-dt * 7); if (this.audio) { const grind = D.now.name === 'bind' && D.contacts.some(c => c.kind === 'bind' && D.t > c.t + .1 && D.t < c.t1) ? .5 + .5 * Math.abs(Math.sin(D.t * 5.3)) : 0; this.audio.frame(this.sp.A * s, this.sp.B * s, grind, D.A.vis.breath, D.B.vis.breath, D.A.tired, D.B.tired); }
    if (D.over()) { D.reset(); this.A.reset(); this.B.reset(); this.acc = 0; } return n;
  }
  static get SCRIPT() { return SCRIPT; }
  get center() { return v.addVectors(this.sim.A.pos[0], this.sim.B.pos[0]).multiplyScalar(.5); }
}
