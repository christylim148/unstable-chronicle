// ============================================================================================================
// SWORD COMBAT, MINECRAFT 1.8 RULES (EntityPlayer.attackTargetEntityWithCurrentItem / EntityLivingBase.knockBack),
// run in Minecraft ticks (20/s) inside a 60/s engine:
//  - no attack charge: every click is a full hit. What limits you is the target's hurt time: 10 ticks (0.5 s) in which
//    only the part of a bigger hit above the last one goes through (no base knockback)
//  - damage = base x (1.5 on a crit) + 1.25 per Sharpness level, times `nerf` (this game hits softer than 1.8 does)
//  - crit: falling and off the ground. Sprinting does not stop it.
//  - knockback: v = v / 2 + 0.4 away and vy = min(0.4, vy / 2 + 0.4), in the air too
//  - sprint hit: 0.5 more and 0.1 up, the attacker keeps 60% speed and stops sprinting on the server until they let go
//    of forward for a moment and press it again (the W-tap)
//  - no sweep, no attack sounds, no knockback resistance
//  - reach `reach` blocks from the eyes to the target's hitbox (1.8 has 3)
// ============================================================================================================
const MCSword = {
  reach: 2.75, nerf: 0.56,
  base: { wood: 5, stone: 6, iron: 7, diamond: 8, netherite: 9 },   // 1 + 4 + material
  sharp: lvl => 1.25 * lvl,
  kbBase: 0.4, kbUp: 0.4, kbSprint: 0.5, kbSprintUp: 0.1, sprintSlow: 0.6, critMul: 1.5,
  damage(base, ench, crit) { return (base * (crit ? this.critMul : 1) + ench) * this.nerf; },
  armor(raw, points, tough, epf) {
    const f = Math.min(20, Math.max(points / 5, points - raw / (2 + tough / 4)));
    return raw * (1 - f / 25) * (1 - Math.min(20, epf || 0) / 25);
  },
};
const SwordAddon = {
  C: null,
  setup(o) {
    this.C = Object.assign({
      tps: 60, blockPx: 32, eye: 28.8, halfW: 16, halfH: 36, yUp: true,
      sword: 'netherite', sharpness: 5,
      armor: { points: 20, tough: 12, epf: 16 },
      kbH: null, kbV: null,
    }, o || {});
    const C = this.C;
    if (C.kbH == null) C.kbH = C.blockPx * 20 / C.tps;
    if (C.kbV == null) C.kbV = C.blockPx * 20 / C.tps;
    C.k = C.tps / 20;                               // engine ticks per game tick
    return C;
  },
  init(p) { p.sw = { atkT: 999, client: false, was: false, sprint: false, lock: 0, slowT: 0, crits: 0, sprintHits: 0, hits: 0, lastHurt: 0, cdT: 0 }; return p.sw; },
  // every engine tick: dir = held direction (-1/0/1), facing = +1/-1 (forward is toward where you face)
  tick(p, dir, canSprint, facing) {
    const s = p.sw || this.init(p);
    s.atkT++; if (s.slowT > 0) s.slowT--; if (s.cdT > 0) s.cdT--;
    const fwd = dir !== 0 && (facing == null || dir === facing) && canSprint !== false;
    if (!s.client && fwd) s.client = true;
    if (s.client && !fwd) s.client = false;
    if (s.client !== s.was) { s.sprint = s.client; s.was = s.client; }      // the server only hears about changes
    s.lock = s.client && !s.sprint ? dir : 0;          // still holding forward after a sprint hit: W-tap to sprint again
    return s.slowT > 0 ? MCSword.sprintSlow : 1;
  },
  ticker(p) { return (p.sw ? p.sw.atkT : 999) / this.C.k; },        // game ticks since the last click
  // game ticks until this target can take a full hit again
  immune(v) { return v.sw ? Math.max(0, (v.sw.cdT - 10 * this.C.k) / this.C.k) : 0; },
  reachTo(a, ax, ay, tx, ty) {
    const C = this.C, ey = ay + (C.yUp ? C.eye : -C.eye);
    const dx = Math.max(tx - C.halfW - ax, 0, ax - tx - C.halfW), dy = Math.max(ty - C.halfH - ey, 0, ey - ty - C.halfH);
    return Math.hypot(dx, dy);
  },
  target(a, list, A) {
    let best = null, bd = MCSword.reach * this.C.blockPx;
    for (const t of list) {
      if (t === a || !A.alive(t) || (A.x(t) - A.x(a)) * A.facing(a) < -this.C.halfW * 0.6) continue;
      const d = this.reachTo(a, A.x(a), A.y(a), A.x(t), A.y(t)) + (A.late ? A.late(a, t) : 0); if (d <= bd) { bd = d; best = t; }
    }
    return best;
  },
  hearts(raw) { const C = this.C; return Math.round(MCSword.armor(raw, C.armor.points, C.armor.tough, C.armor.epf) / 2 * 100) / 100; },
  // attackEntityFrom's hurt time: returns hearts to deal (0 = immune) and whether it is a fresh hit
  cooldown(v, hearts) {
    const s = v.sw || this.init(v);
    if (s.cdT > 10 * this.C.k) { if (hearts <= s.lastHurt || this.immuneTicks && this.immuneTicks()) return { hearts: 0, fresh: false }; const d = hearts - s.lastHurt; s.lastHurt = hearts; return { hearts: d, fresh: false }; }
    s.lastHurt = hearts; s.cdT = this.immuneTicks && this.immuneTicks() ? 10 * this.C.k + this.immuneTicks() : 20 * this.C.k;
    return { hearts, fresh: true };
  },
  // an attack click. A: x y vx vy setV grounded facing alive slow? late? (so much further away does a target count) hurt(v, hearts, a, info)
  attack(a, targets, A) {
    const C = this.C, s = a.sw || this.init(a), sy = C.yUp ? 1 : -1;
    s.atkT = 0;
    const v = this.target(a, targets, A);
    if (!v) return null;
    const crit = !A.grounded(a) && A.vy(a) * sy < 0, sprintKB = s.sprint;
    // the attacker's own client: a sprinting hit keeps 60% speed and drops the sprint
    if (s.client) { s.client = false; s.slowT = Math.max(1, Math.round(C.k * 2)); if (A.slow) A.slow(a); }
    const raw = MCSword.damage(MCSword.base[C.sword] || C.sword, MCSword.sharp(C.sharpness), crit);
    const cd = this.cooldown(v, this.hearts(raw));
    if (cd.hearts <= 0) return { victim: v, hearts: 0, crit: false, sprintKB: false, fresh: false, blocked: true };
    if (!A.hurt(v, cd.hearts, a, { crit, sprintKB, fresh: cd.fresh })) { if (cd.fresh) v.sw.cdT = 0; return { victim: v, hearts: 0, blocked: true }; }
    const dir = Math.sign(A.x(v) - A.x(a)) || A.facing(a);
    let vx = A.vx(v) / C.kbH, vy = A.vy(v) * sy / C.kbV;
    if (cd.fresh) { vx = vx / 2 + dir * MCSword.kbBase; vy = Math.min(MCSword.kbUp, vy / 2 + MCSword.kbUp); }
    if (sprintKB) { vx += A.facing(a) * MCSword.kbSprint; vy += MCSword.kbSprintUp; s.sprint = false; s.sprintHits++; }
    if (cd.fresh || sprintKB) A.setV(v, vx * C.kbH, vy * C.kbV * sy);
    if (crit) s.crits++;
    s.hits++;
    return { victim: v, hearts: cd.hearts, crit, sprintKB, fresh: cd.fresh };
  },
};
