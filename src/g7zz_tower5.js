// ===== THE TOWER: WHAT THEY BRING =====
// Cobwebs and TNT minecarts are not only for the strong ones. From which floor, how many and how eagerly depends on the way up you have chosen.
// A boss changes weapons whenever one of his totems breaks: sword, mace, carts. So the last life is another fight than the first one.
// web, cart: from this floor on. wn, cn: how many a fighter of level 1 to 5 has with him, the last number is the boss. wr: how eagerly they throw webs. cp: how likely one of a wave has carts; two: from here on a second one may.
// soft: how much softer everybody hits, from floor `from` on, as long as you have no mace
// mace, bcart: from this floor on a boss may pull out a mace, or carts. take: from this floor on the boss leaves his mace to you
const BRING9 = {
  easy: { web: 6, wn: [1, 1, 2, 3, 4, 5], wr: .45, cart: 9, cp: .3, cn: [1, 2, 2, 3, 3, 3], two: 99, mace: 15, bcart: 20, take: 15, from: 6, soft: .25 },
  normal: { web: 3, wn: [1, 2, 3, 5, 7, 8], wr: 1, cart: 6, cp: .55, cn: [2, 2, 3, 4, 5, 5], two: 16, mace: 10, bcart: 10, take: 15, from: 6, soft: .2 },
  hard: { web: 2, wn: [2, 3, 4, 7, 9, 12], wr: 1.4, cart: 5, cp: .7, cn: [2, 3, 4, 5, 6, 5], two: 11, mace: 10, bcart: 5, take: 10, from: 3, soft: .24 } };
const sure9 = (r, k) => (mix32(r.seed, r.f * 173 + k) % 1000) / 1000;
// who of every wave has carts with him. Only whoever fights with a sword: the hands are free
function carts9(r, P) {
  const B = BRING9[r.diff]; P.carts = P.waves.map((w, i) => { if (P.boss || r.f < B.cart) return []; const L = w.map((D, j) => [D, j]).filter(q => (q[0].kit || CAST[q[0].key].kit) === 'sword').map(q => q[1]), out = []; for (const [n, p] of [[0, B.cp], [1, r.f >= B.two ? .4 : 0]]) if (L.length > (n ? 1 : 0) && sure9(r, i * 7 + n * 3) < p) out.push(L.splice(mix32(r.seed, r.f * 59 + i * 5 + n) % L.length, 1)[0]); return out; });
  const n = P.carts.reduce((a, q) => a + q.length, 0); P.tell = P.boss ? r.f === Math.min(B.mace, B.bcart) ? 'Every broken totem brings out another weapon' : '' : n ? (n > 1 ? 'Some of them have' : 'One of them has') + ' TNT minecarts' : r.f === B.web ? 'From here on they throw cobwebs' : ''; return P;
}
function bring9(p, D, r, o) {
  const B = BRING9[r.diff], lv = o.boss ? 5 : D.lv - 1; if (r.f < B.web && !o.boss) p.webber = 0; else { p.webber = Math.max((D.webber || 0) * Math.min(1, B.wr), B.wr * (.0028 + .0013 * Math.min(4, lv)) * Math.min(1, (r.f - B.web + 4) / 10)); p.web9 = B.wn[lv] + (D.webber ? 3 : 0) + (r.f > TOPF ? 2 : 0); }
  if (o.cart && p.kit === 'sword') cartKit(p, B.cn[lv]);
  if (o.boss) { const own = p.kit || 'mace', L = [own]; if (own === 'archer') L.push('sword'); if (own !== 'mace' && r.f >= B.mace) L.push('mace'); if (own !== 'cart' && r.f >= B.bcart) L.push('cart'); if (own === 'mace' && L.length < 2 && r.f >= B.mace) L.push('sword'); const T = L.slice(1); if (T.length > 1 && sure9(r, 77) < .5) T.reverse(); p.arms9 = [own].concat(T); p.arm9 = 0; p.pp9 = 0; }
}
const ARMSAY = { mace: ['Now for the heavy one.', 'pulls out a mace'], cart: ['Mind the rails.', 'gets out the TNT minecarts'], sword: ['Back to the sword.', 'draws a sword'], archer: ['Keep your distance.', 'takes the bow'] };
// the next weapon
function rearm9(p, r) {
  const L = p.arms9; if (!L || L.length < 2 || !p.bot) return; p.arm9 = (p.arm9 + 1) % L.length; const k = L[p.arm9], br = p.bot; p.ct = null; br.dive = false; br.ai = 'fight'; p.eat = -1; p.bowDraw = 0;
  if (k === 'cart') cartKit(p, BRING9[r.diff].cn[5]); else { p.kit = k; p.slot = k === 'mace' ? 0 : 1; if (k === 'archer') br.ai = 'archer'; if (k === 'mace') p.noMace = false; }
  bubble(p, ARMSAY[k][0], 110); chat(p.name + ' ' + ARMSAY[k][1], '#ff8a7c'); SFX.play('armorequip', { x: p.x, vol: .8 }); p.swapGlow = 26;
}
const bosses9 = m => { for (const b of m.bosses) if (b.alive && b.arms9 && b.stats.pops > b.pp9) { b.pp9 = b.stats.pops; rearm9(b, m.tower); } };
// ---------- what the enchantments of the first bosses do ----------
function hit9(v, a, hearts, o) {
  if (!a || a === v || o.t9) return; const sword = o.sound === 'none' && !o.cause && !o.noIframes;
  if (a.fire9 && sword && !v.fireRes) v.burnT = Math.max(v.burnT || 0, 241);
  if (a.sweep9 && sword) { let n = 0; for (const t of enemiesOf(a)) if (t !== v && t.alive && !t.gone && !(t.invuln > 0) && Math.abs(t.x - v.x) < T32 * 1.7 && Math.abs(t.y - v.y) < T32 * 1.4) { hurt(t, hearts * .6 / Math.max(.1, a.dmgDealt), a, { dir: Math.sign(t.x - a.x) || facingS(a), sound: 'none', wear: .4, t9: 1 }); n++; } if (n) a.swingSweep = 16; }
  if (v.thorn9 && a.alive && Math.abs(a.x - v.x) < T32 * 3.2 && !o.smash) { hurt(a, .3, v, { sound: 'none', noIframes: true, pierce: true, wear: .2, t9: 1 }); }
}
