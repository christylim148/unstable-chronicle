// ===== CAST: every named character, with their real skin =====
const CAST = {
  Wemmbu: { name: 'Wemmbu', skin: 'Wemmbu', color: '#d58cff' },
  eggchan: { name: 'eggchan', skin: 'eggchan', color: '#ffe9a8', tier: 'lt2', style: 'allround', kit: 'sword' },
  MinuteTech: { name: 'MinuteTech', skin: 'MinuteTech', color: '#ff8f8f', tier: 'ht2', style: 'swapper' },
  SpokeIsHere: { name: 'SpokeIsHere', skin: 'SpokeIsHere', color: '#9ee8ff' },
  Jaden_MAN: { name: 'Jaden_MAN', skin: 'Jaden_MAN', color: '#7fb0ff', tier: 'ht1', style: 'diver' },
  Flowtives: { name: 'Flowtives', skin: 'Flowtives', color: '#f2f2f2' },
  Saparata: { name: 'Saparata', skin: 'saparata', color: '#ffd75e', kit: 'sword' },
  '4CVIT': { name: '4CVIT', skin: '4CVIT', color: '#a8e6ff', kit: 'sword' },
  Firestar2008: { name: 'Firestar2008', skin: 'Firestar2008', color: '#ffb36b', tier: 'ht2', style: 'diver', kit: 'sword' },
  Serpentbound333: { name: 'Serpentbound333', skin: 'Serpentbound333', color: '#5ff2ff', tier: 'ht2', style: 'allround', kit: 'sword' },
  Nitenly: { name: 'Nitenly', skin: 'Nitenly', color: '#ff7a8a', tier: 'ht2', style: 'phantom' },
  CookieBunsquat: { name: 'CookieBunsquat', skin: 'CookieBunsquat', color: '#e8e2d8', kit: 'sword' },
  NULL: { name: '_________', skin: 'null', color: '#b9b9c9', kit: 'sword' },
  Wraith: { name: 'The Wraith', skin: 'null', color: '#c9c9d6' },
  Bandit: { name: 'Bandit', skin: 'bandit_kai', color: '#ff9c9c', kit: 'sword' },
  Codmaster: { name: 'The_CodMaster14', skin: 'TheCodMaster14', color: '#9fd8ff', kit: 'sword' },
  Cinderrest: { name: 'Cinderrest', skin: 'bandit_zuri', color: '#ff8a3d', kit: 'sword' },
  Emma: { name: 'CookieBunsquat', skin: 'CookieBunsquat', color: '#e8e2d8' },
  // episode 23: I Mastered Minecraft Combat
  ManePear: { name: 'ManePear', skin: 'ManePear', color: '#ffc24a', tier: 'ht1', style: 'allround', kit: 'sword' },
  FlameFrags: { name: 'FlameFrags', skin: 'FlameFrags', color: '#ff6a4a', tier: 'ht2', style: 'allround', kit: 'sword' },
  Arcn: { name: 'Arcn', skin: 'Arcn', color: '#ff8c8c', tier: 'lt3', kit: 'sword' },
  loppezz: { name: 'loppezz', skin: 'loppezz', color: '#e3a8ff', tier: 'lt3', kit: 'sword' },
  LettuceK: { name: 'LettuceK', skin: 'LettuceK', color: '#9be86a', tier: 'lt4', kit: 'sword' },
  Mafia: { name: 'Invisible player', skin: 'mafia_none', color: '#e6e6ee', kit: 'sword' },
  Untrimmed: { name: 'Untrimmed player', skin: 'mafia_none', color: '#c9c9d6', kit: 'sword' },
  Copper: { name: 'Copper trim', skin: 'mafia_copper', color: '#e08a5a', kit: 'sword' },
  Iron: { name: 'Iron trim', skin: 'mafia_iron', color: '#d8d8d8', kit: 'sword' },
  Gold: { name: 'Gold trim', skin: 'mafia_gold', color: '#ffd75e', kit: 'sword' },
  Diamond: { name: 'Diamond trim', skin: 'mafia_diamond', color: '#7ef0f0', kit: 'sword' },
  Creeper: { name: 'Creeper', skin: 'creeper', color: '#7ed957', kit: 'none' },
  Narrator: { name: '', skin: null, color: '#ffffff' },
};
// NULL's soldiers have names scrambled from letters and underscores
function nullName() { const L = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz'; let s = ''; const n = 9 + randInt(0, 3); for (let i = 0; i < n; i++) s += rnd() < 0.62 ? '_' : L[randInt(0, L.length - 1)]; return s; }

// ===== HUD =====
function drawHearts(p, x, y, sz) {
  const hp2 = Math.max(0, Math.ceil(p.health * 2 - 0.001)), n = Math.ceil(p.maxH);
  const ab2 = Math.max(0, Math.ceil(p.abs * 2 - 0.001)), na = Math.ceil(ab2 / 2);
  const blink = p.hurtT < 20 && (p.hurtT >> 2) % 2 === 0;
  const hc = 'hardcore_', wi = p.witherT > 0 ? 'withered_' : '', bl = blink ? '_blinking' : '';
  const perRow = 10, step = sz * 0.9;
  const shakeY = p.health <= 2 ? i => (Math.sin(G.tick * 1.3 + i * 2) > 0.6 ? sz * 0.12 : 0) : () => 0;
  for (let i = 0; i < n + na; i++) {
    const row = Math.floor(i / perRow), col = i % perRow;
    const xx = x + col * step, yy = y + row * (sz + 2) + shakeY(i);
    spr('h:container_hardcore' + bl, xx, yy, sz, sz);
    if (i < n) { const v = hp2 - i * 2; if (v >= 2) spr('h:' + (wi || hc) + (wi ? hc : '') + 'full' + bl, xx, yy, sz, sz); else if (v === 1) spr('h:' + (wi || hc) + (wi ? hc : '') + 'half' + bl, xx, yy, sz, sz); }
    else { const v = ab2 - (i - n) * 2; if (v >= 2) spr('h:absorbing_hardcore_full', xx, yy, sz, sz); else if (v === 1) spr('h:absorbing_hardcore_half', xx, yy, sz, sz); }
  }
  return Math.ceil((n + na) / perRow);
}
function drawFood(p, x, y, sz) {
  const f = Math.ceil(p.food), hung = p.food <= 0 || G.starving ? '_hunger' : '';
  for (let i = 0; i < 10; i++) {
    const xx = x + i * sz * 0.9, yy = y + (p.food <= 0 && G.tick % 20 < 10 && i % 2 ? sz * 0.1 : 0);
    spr('g:food_empty' + hung, xx, yy, sz, sz);
    const v = f - i * 2; if (v >= 2) spr('g:food_full' + hung, xx, yy, sz, sz); else if (v === 1) spr('g:food_half' + hung, xx, yy, sz, sz);
  }
}
function drawArmorBar(p, x, y, sz) {
  const pts = Math.round(armorPoints(p));
  for (let i = 0; i < 10; i++) { const xx = x + i * sz * 0.9, v = pts - i * 2; spr(v >= 2 ? 'g:armor_full' : v === 1 ? 'g:armor_half' : 'g:armor_empty', xx, y, sz, sz); }
}
function hudText(t, x, y, col) { if (t.includes && t.includes(KEYM)) return richText(t, x, y, col); const g = R.g, d = R.fpx || 1; x = Math.round(x); y = Math.round(y); g.fillStyle = 'rgba(8,4,10,.72)'; g.fillText(t, x + d, y + d); g.fillStyle = col; g.fillText(t, x, y); }
function drawHUD() {
  const g = R.g, h = R.hs, p = G.hero;
  if (!p || G.mode === 'menu' || G.mode === 'boot') return;
  const sz = Math.round(9 * h), pad = Math.round(7 * h) + (G.touch ? 0 : 0);
  let y = pad + Math.round(4 * R.dpr);
  const x = pad + Math.round(4 * R.dpr);
  g.textBaseline = 'alphabetic';
  // cutscenes: the HUD slides out and two black bars slide in
  if (G.hudA == null) G.hudA = 1; G.hudA += ((G.cine ? 0 : 1) - G.hudA) * 0.14; const bar = (1 - G.hudA) * R.H * 0.07; if (bar > 1) { g.fillStyle = '#000'; hudWide(-R.ht, bar + R.ht); hudWide(R.H - bar, bar + R.hb + 1); }
  g.save(); g.translate(0, -(1 - G.hudA) * 150 * h);
  if (!G.hideHud) {
    const rows = drawHearts(p, x, y, sz); y += rows * (sz + 2) + 2;
    if (p.armorMat !== 'none') { drawArmorBar(p, x, y, sz); y += sz + 3; }
    // effects
    const fx = [];
    if (p.spd > 1 && p.speedT > 0) fx.push(['e:speed', p.speedT < 60 * 60 ? p.speedT : 0]); if (p.invis || p.ghost) fx.push(['e:invisibility', 0]);
    if (p.slowFall > 0) fx.push(['e:slow_falling', p.slowFall]); if (p.witherT > 0) fx.push(['e:wither', p.witherT]);
    for (const [k, e] of [['fatT', 'mining_fatigue'], ['fireT', 'fire_resistance'], ['poisonT', 'poison'], ['slowT', 'slowness'], ['darkT', 'darkness'], ['strT', 'strength']]) if (p[k] > 0) fx.push(['e:' + e, p[k]]);
    if (p.regenN > 0) fx.push(['e:regeneration', 0]); if (p.abs > 0) fx.push(['e:absorption', 0]);
    let ex = x; g.font = hudFont(6 * h);
    for (const [k, t] of fx) { g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(ex, y, 13 * h, 13 * h); spr(k, ex + 1.5 * h, y + 1.5 * h, 10 * h, 10 * h); if (t) { g.textAlign = 'center'; hudText(Math.ceil(t / 60) + 's', ex + 6.5 * h, y + 19 * h, '#fff'); } ex += 15 * h; }
    if (fx.length) y += 22 * h;
    // inventory counts
    g.font = hudFont(7.5 * h); g.textAlign = 'left';
    const tw = Math.round(11 * h);
    const inv = [['i:totem_of_undying', p.totems], ['i:golden_apple', p.gaps]];
    if (p.elytra) inv.push(['i:firework_rocket', p.rockets]);
    if (webOk(p)) inv.push(['i:cobweb', p.webs]);
    if (G.restockOn) inv.push(['i:shulker_box', p.boxes]);
    let cx = x;
    for (const [tex, n] of inv) { g.globalAlpha = n === 0 ? 0.35 : 1; spr(tex, cx, y, tw, tw); g.globalAlpha = 1; const l = 'x' + n; hudText(l, cx + tw + 2 * h, y + tw * 0.78, n === 0 ? '#ff8080' : '#fff'); cx += tw + 2 * h + g.measureText(l).width + 7 * h; }
    y += tw + 5 * h; if (p.gear) y = drawGear(p, x, y, h);
  }
  // (armor durability and XP bottles are drawn with the inventory, above)
  // objective and boss bar (top centre)
  const cxm = R.W / 2; let ty = pad + 6 * h; if (G.touch) { const pl = pauseLow(); if (pauseMid) ty = Math.max(ty + 50 * R.dpr, pl + 4 * R.dpr); }
  if (G.boss && G.boss.p && G.boss.p.alive && !G.boss.p.gone) {
    const b = G.boss.p; ty += bossBar((G.boss.name || b.name) + '', b.health / b.maxH, cxm, ty, h, 'purple') + 7 * h; ty += bossTotems(b, cxm, ty, h);
  }
  if (G.objective && !G.cine) {
    g.font = hudFont(8 * h); g.textAlign = 'center';
    let t = G.objective;
    if (G.objTimer != null) { const sec = Math.max(0, Math.ceil(G.objTimer / 60)); t += '  ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); }
    let w = richWidth(t) + 16 * h; const L = [t]; if (w > R.W * 0.62) { const ws = t.split(' '); let k = 0, a = ''; while (k < ws.length && richWidth(a + ws[k]) < richWidth(t) / 2) a += ws[k++] + ' '; L[0] = a.trim(); L[1] = ws.slice(k).join(' '); w = Math.max(...L.map(q => richWidth(q))) + 16 * h; }
    const lh = R.fpx * 11, bh = L.length * lh + 7 * h; hudBox(cxm - w / 2, ty, w, bh); const bc = G.objBand && BAND[G.objBand]; if (bc) { g.fillStyle = bc; g.fillRect(cxm - w / 2, ty + bh - 2.4 * h, w, 2.4 * h); } L.forEach((q, i) => richText(q, cxm, ty + 3.5 * h + lh * (i + 1) - R.fpx * 3, bc || '#ffe27a'));
    ty += bh + 5 * h;
  }
  ty += drawWatch(cxm, ty, h); toastBelow((ty + R.ht) / R.dpr);
  if (G.compass && !G.cine) {
    // Serpentbound333's compass: the needle points at the Forge
    const d = G.compass.x - p.x, f = d > 0 ? 1 : -1, w = 22 * h;
    const frames = ['00', '04', '08', '12', '16', '20', '24', '28'];
    const fr = Math.abs(d) < 6 * T32 ? frames[(G.tick >> 2) % 8] : f > 0 ? '24' : '08';
    hudBox(cxm - w / 2 - 26 * h, ty, w + 52 * h, w + 13 * h, 0.7);
    spr('i:compass_' + fr, cxm - w / 2, ty + 1 * h, w, w);
    g.font = hudFont(6 * h); g.textAlign = 'center'; hudText(Math.max(0, Math.round(Math.abs(d) / T32)) + ' blocks ' + (f > 0 ? '\u2192' : '\u2190'), cxm, ty + w + 9 * h, '#e8f4ff');
  }
  // party (top right)
  const allies = G.players.filter(q => q.team === 0 && !q.human && q.alive && !q.gone && q.role === 'ally');
  let py = pad + 4 * R.dpr + (G.cine || dlgOpen() ? 46 * R.dpr : 0); const rx = R.W - pad - 4 * R.dpr, bw = 64 * h;
  for (const q of allies) {
    g.font = hudFont(6.5 * h); g.textAlign = 'right';
    hudText(q.name, rx, py + 6 * h, q.nameColor);
    const bx = rx - bw, by = py + 8 * h;
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(bx, by, bw, 4 * h);
    g.fillStyle = '#5aa9ff'; g.fillRect(bx + bw * (1 - Math.max(0, q.health / q.maxH)), by, bw * Math.max(0, q.health / q.maxH), 4 * h);
    py += 15 * h;
  }
  const foes = G.players.filter(q => q.team === 1 && q.alive && !q.gone && !q.captured).length;
  if (foes && !G.cine) { g.font = hudFont(6.5 * h); g.textAlign = 'right'; hudText('Enemies: ' + foes, rx, py + 7 * h, '#ff9c9c'); }
  g.restore();
  if (!G.cine && !G.hideHud) drawHotbar(p); if (G.mode === 'play') drawFunHud(h);
  drawChat();
  if (G.totemPop) {
    const t = G.totemPop.t / 40, w = (40 + 60 * Math.sin(Math.min(1, t * 2) * Math.PI / 2)) * h;
    g.globalAlpha = clamp(1.6 - t * 1.6, 0, 1);
    spr('i:totem_of_undying', R.W / 2 - w / 2, R.H * (0.5 - 0.12 * t) - w / 2, w, w, { rot: Math.sin(t * 12) * 0.25 });
    g.globalAlpha = 1;
  }
}
const ABIL = [['wind', 'i:wind_charge'], ['lunge', 'i:netherite_spear'], ['vpearl', 'i:ender_pearl'], ['fpearl', 'i:ender_pearl'], ['eat', 'i:golden_apple'], ['rocket', 'i:firework_rocket'], ['orbital', 'b:tnt_side'], ['box', 'i:shulker_box'], ['xp', 'i:experience_bottle']];
function drawHotbar(p) {
  const g = R.g, h = R.hs;
  const u = h * (G.touch ? 0.85 : 1.0), slot = 20 * u, gap = 5 * u;
  // T is the orbital strike; without cannons it opens the op loot box. With both, the box has its own key
  const abil = ABIL.filter(([a]) => p.no && p.no.includes(a) ? false : a === 'orbital' ? G.special || G.orbitalOn || (G.orbitalMsg && !G.restockOn) : a === 'box' ? G.restockOn : a === 'xp' ? p.gear && p.xp != null : a === 'rocket' ? p.elytra || !G.old : true), kA = webOk(p) ? 3 : 2;
  const barA = (kA * 20 + 3) * u, barB = (abil.length * 20 + 3) * u, total = barA + gap + barB;
  const x0 = G.touch ? 8 * h : (R.W - total) / 2, y0 = G.touch ? 4 * h + 40 * h : R.H - 26 * u;
  if (G.touch) return; // touch layout shows the same on its buttons
  const m = R.map['g:hotbar'];
  if (m && R.atlas) {
    g.globalAlpha = 0.9;
    g.drawImage(R.atlas, m[0], m[1], kA * 20 + 1, 22, x0, y0, (kA * 20 + 1) * u, 22 * u); g.drawImage(R.atlas, m[0] + 180, m[1], 2, 22, x0 + (kA * 20 + 1) * u, y0, 2 * u, 22 * u);
    const bx = x0 + barA + gap, n = abil.length * 20 + 1;
    g.drawImage(R.atlas, m[0], m[1], n, 22, bx, y0, n * u, 22 * u); g.drawImage(R.atlas, m[0] + 180, m[1], 2, 22, bx + n * u, y0, 2 * u, 22 * u);
    g.globalAlpha = 1;
  }
  const keys = G.keys, iw = slot * 0.66;
  g.font = hudFont(7.2 * u); const lab = (t, sx) => { g.textAlign = 'center'; hudText(t, sx + slot / 2, y0 - 3 * u, '#e9e0f2'); }, num = (t, sx, col) => { g.textAlign = 'right'; const tw = g.measureText(t).width; g.fillStyle = 'rgba(16,8,20,.6)'; g.fillRect(sx + slot - 2 * u - tw, y0 + slot - 0.5 * u - R.fpx * 7.5, tw + 1.5 * u, R.fpx * 8.5); hudText(t, sx + slot - u, y0 + slot - 0.5 * u, col); };
  const cover = (sx, f) => { if (f > 0) { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(sx + 2 * u, y0 + u + slot * (1 - Math.min(1, f)), slot - 4 * u, slot * Math.min(1, f)); } };
  SLOTS.concat(webOk(p) ? ['web'] : []).forEach((n, i) => {
    const sx = x0 + u + i * slot;
    const web = n === 'web';
    if (!(n === 'mace' && p.noMace && !p.axe) && !(p.disarm17 && !web)) spr(web ? 'i:cobweb' : slotTex(n, p), sx + (slot - iw) / 2, y0 + u + (slot - iw) / 2, iw, iw);
    cover(sx, web ? p.cd.web / WEB.cd : n === 'mace' && (p.axe || !p.noMace) ? p.cd.mace / CFG.mace.cd : 0);                 // 1.8 sword: no charge
    if (p.slot === i) spr('g:hotbar_selection', sx - 2 * u, y0 - u, 24 * u, 23 * u);
    if (web) num(String(p.webs), sx, p.webs ? '#fff' : '#ff8080');
    lab(keyLabel(keys[web ? 'web' : 's' + (i + 1)]), sx);
  });
  const bx = x0 + barA + gap + u;
  abil.forEach(([a, tex], i) => {
    const Q = a === 'orbital' && G.special; if (Q) tex = Q.tex; else if (a === 'box' && p.tbox && p.tbox.length) tex = BOX9[p.tbox[p.boxSel]].tex; else if (G.old && (a === 'wind' && !G.wind6 || a === 'lunge' && !G.spear)) tex = 'b:obsidian';
    const sx = bx + i * slot;
    const cdv = a === 'wind' ? p.cd.wind / CFG.wind.cd : a === 'lunge' ? p.cd.lunge / CFG.lunge.cd : a === 'eat' ? (p.eat >= 0 ? 1 - p.eat / CFG.apple.eat : 0) :
      a === 'rocket' ? (p.rocketT > 0 ? p.rocketT / CFG.glide.rocketT : 0) : a === 'box' ? (p.restock ? 1 - p.restock.t / p.restock.need : p.cd.box / BOX.cd) : Q ? Q.t / Q.cd : a === 'orbital' ? (G.orbitalOn ? p.cd.orbital / (G.orbitalCd || 600) : 1) : a === 'xp' ? (p.mendCd || 0) / XP.cd : p.cd.pearl / CFG.pearl.cd;
    const off = (a === 'eat' && p.gaps <= 0) || (a === 'rocket' && p.rockets <= 0) || (a === 'wind' && p.windN === 0) || (Q ? Q.n === 0 : a === 'orbital' && (!G.orbitalOn || p.orbitals === 0)) || (G.old && (a === 'wind' && !G.wind6 || a === 'lunge' && !G.spear) && p.blocks <= 0) || (a === 'box' && p.boxes <= 0) || (a === 'xp' && p.xp <= 0);
    g.globalAlpha = cdv > 0 || off ? 0.45 : 1;
    spr(tex, sx + (slot - iw) / 2, y0 + u + (slot - iw) / 2, iw, iw, a === 'lunge' && !G.old ? { rot: -0.6 } : null);
    if (G.old && !G.spear && a === 'lunge') { g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(sx + slot - 7 * u, y0 + 4 * u, 1.6 * u, 6 * u); g.fillRect(sx + slot - 5 * u, y0 + 4 * u, 1.6 * u, 6 * u); }
    if (G.old && a === 'wind' && !G.wind6) { g.fillStyle = '#fff'; g.beginPath(); const ax = sx + slot - 4 * u, ay = y0 + 6 * u; g.moveTo(ax, ay - 3 * u); g.lineTo(ax - 2.5 * u, ay); g.lineTo(ax + 2.5 * u, ay); g.fill(); num(String(p.blocks), sx, p.blocks ? '#fff' : '#ff8080'); }
    g.globalAlpha = 1;
    if (a === 'vpearl') { g.fillStyle = '#fff'; g.beginPath(); const ax = sx + slot - 4 * u, ay = y0 + 6 * u; g.moveTo(ax, ay - 3 * u); g.lineTo(ax - 2.5 * u, ay); g.lineTo(ax + 2.5 * u, ay); g.fill(); }
    if (a === 'fpearl') { g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, u * 0.8); g.beginPath(); g.arc(sx + slot - 4.5 * u, y0 + 5 * u, 2.2 * u, 0, Math.PI * 2); g.stroke(); }
    if (Q && Q.n > 1 && Q.n < INF) num(String(Q.n), sx, '#fff');
    if (a === 'orbital' && !G.orbitalOn && !Q) { g.strokeStyle = '#ff5a5a'; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(sx + 4 * u, y0 + 4 * u); g.lineTo(sx + slot - 4 * u, y0 + slot - 2 * u); g.stroke(); }
    cover(sx, a === 'orbital' && !G.orbitalOn && !Q ? 0 : cdv);
    if (a === 'box' || (a === 'orbital' && G.orbitalOn && p.orbitals != null)) { const n = a === 'box' ? p.boxes : p.orbitals; num(cnt(n), sx, n ? '#fff' : '#ff8080'); }
    lab(keyLabel(keys[a === 'box' && !G.orbitalOn ? 'orbital' : a]), sx);
    if (a === 'xp') num(cnt(p.xp), sx, p.xp ? '#b9ff7a' : '#ff8080');
    if (a === 'eat') num(String(p.gaps), sx, p.gaps ? '#fff' : '#ff8080');
    if (a === 'rocket') num(String(p.rockets), sx, p.rockets ? '#fff' : '#ff8080');
    if (a === 'wind' && p.windN != null) num(String(p.windN), sx, p.windN ? '#fff' : '#ff8080');
  });
}
// chat: join/leave notices, NULL broadcasts, system lines
function chat(text, color) { G.chat.push({ text, color: color || '#ffffff', t: 0 }); if (G.chat.length > 6) G.chat.shift(); }
function drawChat() {
  const g = R.g, h = R.hs;
  const x = 8 * h + 4 * R.dpr, y0 = R.H - (G.touch ? 150 * R.dpr : 44 * h) ;
  g.font = hudFont(6.8 * h); g.textAlign = 'left';
  const lh = R.fpx * 12, max = R.W * (R.W < R.H * 1.2 ? 0.9 : G.touch ? 0.42 : 0.36);
  let y = y0;
  for (let i = G.chat.length - 1; i >= 0; i--) {
    const c = G.chat[i]; c.t++;
    if (c.t > 600) continue;
    const L = []; let a = ''; for (const w of c.text.split(' ')) { const t = a ? a + ' ' + w : w; if (g.measureText(t).width > max && a) { L.push(a); a = w; } else a = t; } L.push(a);
    g.globalAlpha = clamp((600 - c.t) / 60, 0, 1); const w = Math.max(...L.map(q => g.measureText(q).width)) + 8 * h;
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x - 3 * h, y - L.length * lh + R.fpx * 2, w, L.length * lh);
    L.forEach((q, k) => hudText(q, x, y - (L.length - 1 - k) * lh, c.color)); g.globalAlpha = 1;
    y -= L.length * lh + R.fpx;
  }
}
// big centred title card
function card(title, sub, life) { G.card = { title, sub: sub || '', t: 0, life: life || 200 }; }
function drawCard() {
  const c = G.card; if (!c) return;
  const g = R.g, h = R.hs;
  if (!G.paused) c.t++;
  if (c.t > c.life) { G.card = null; return; }
  const a = clamp(Math.min(c.t / 20, (c.life - c.t) / 30), 0, 1);
  g.globalAlpha = a;
  const [c1, c2] = epCol().col, u = Math.max(1, Math.round(h * 0.8)), y0 = Math.round(R.H * 0.31), bhh = Math.round(R.H * 0.24), sl = 1 - Math.pow(1 - clamp(c.t / 26, 0, 1), 3);
  g.fillStyle = 'rgba(14,6,17,.84)'; g.fillRect(0, y0, R.W, bhh); g.fillStyle = c1; g.fillRect(R.W / 2 * (1 - sl), y0, R.W * sl, u); g.fillStyle = c2; g.fillRect(R.W / 2 * (1 - sl), y0 + bhh - u, R.W * sl, u);
  g.textAlign = 'center';
  // the longer line is the big one: "Chapter 9" small above, the name of the chapter below
  const big = c.sub || c.title, small = c.sub ? c.title : '', k = Math.max(2, Math.floor(Math.min(26 * h, R.W * 0.88 / (big.length * 0.75)) / 8));
  if (small) { g.font = hudFont(9 * h); hudText(small, R.W / 2, y0 + bhh * 0.32, epCol().ac); }
  g.font = `${k * 8}px UPix,ui-monospace,monospace`; R.fpx = k; hudText(big, R.W / 2, Math.round(y0 + bhh * (small ? 0.72 : 0.58)), '#fff');
  g.globalAlpha = 1;
}
let toastT = 0;
function toast(t, ms) { const el = document.getElementById('toast'); el.textContent = ''; { const T = t.split(KEYM); T.forEach((q, i) => { if (!q) return; if (i % 2) { const k = document.createElement('kbd'); k.textContent = q; el.append(k); } else el.append(i || !q ? q : q.charAt(0).toUpperCase() + q.slice(1)); }); } el.style.top = G.touch && window.innerHeight < 560 ? (G.boss ? '39%' : '30%') : ''; el.style.display = 'block'; toastBelow(G.hudY || 0, true); clearTimeout(toastT); toastT = setTimeout(() => { el.style.display = 'none'; }, ms || 2200); }

// ===== DIALOGUE =====
const DLG = { lines: null, i: 0, shown: 0, done: true, el: null };
const TEXT_SPEED = { slow: 0.6, normal: 1.2, fast: 2.6, instant: 999 };
function sayStart(lines) {
  DLG.lines = lines; DLG.i = 0; DLG.done = false; DLG.shown = 0;
  document.getElementById('dlg').classList.add('show'); document.getElementById('skipBtn').classList.add('show');
  showLine();
}
function showLine() {
  const ln = DLG.lines[DLG.i]; const [who, text] = ln;
  const c = CAST[who] || { name: who, color: '#fff' };
  const narr = who === 'Narrator';
  const el = document.getElementById('dlg'); el.classList.toggle('narr', narr);
  document.getElementById('dlgWho').textContent = narr ? '' : c.name;
  document.getElementById('dlgWho').style.color = c.color;
  const face = document.getElementById('dlgFace'), fg = face.getContext('2d'); fg.imageSmoothingEnabled = false; fg.clearRect(0, 0, 72, 72);
  face.style.display = narr ? 'none' : 'block';
  const sk = c.skin && R.skins[c.skin];
  if (sk && who !== 'Wraith') fg.drawImage(sk.face, 0, 0);
  else if (who === 'Wraith') { fg.fillStyle = '#100d16'; fg.fillRect(0, 0, 72, 72); fg.fillStyle = 'rgba(160,160,190,.35)'; for (let i = 0; i < 9; i++) fg.fillRect(8 + (i * 23) % 56, 8 + (i * 37) % 56, 6, 6); }
  DLG.shown = 0; DLG.text = text;
  document.getElementById('dlgTxt').textContent = '';
  document.getElementById('dlgNx').textContent = (DLG.i < DLG.lines.length - 1 ? '\u25B6' : '\u25A0');
  if (!narr) SFX.play('click', { vol: 0.25, rate: 1.4 });
}
function dlgTick() {
  if (DLG.done || !DLG.lines) return;
  const sp = TEXT_SPEED[G.settings.textSpeed] || 1.2;
  if (DLG.shown < DLG.text.length) { DLG.shown = Math.min(DLG.text.length, DLG.shown + sp); document.getElementById('dlgTxt').textContent = DLG.text.slice(0, Math.floor(DLG.shown)); }
}
function dlgAdvance() {
  if (DLG.done || !DLG.lines) return;
  if (DLG.shown < DLG.text.length) { DLG.shown = DLG.text.length; document.getElementById('dlgTxt').textContent = DLG.text; return; }
  DLG.i++;
  if (DLG.i >= DLG.lines.length) dlgClose(); else showLine();
}
function dlgClose() { DLG.done = true; DLG.lines = null; document.getElementById('dlg').classList.remove('show'); document.getElementById('skipBtn').classList.remove('show'); }
function dlgSkip() { if (!DLG.done) dlgClose(); if (G.script && G.script.op && G.script.op.skippable) G.script.op.skip = true; if (G.card) G.card.t = Math.max(G.card.t, G.card.life - 10); }

// ===== SCRIPT RUNNER =====
// Each chapter part is a generator. It yields steps (say, wait, until, ...) and the runner resumes it when a step is done.
// a pearl still in the air would teleport its thrower out of the scene when it lands
function dropPearls() { for (let i = G.proj.length - 1; i >= 0; i--) if (G.proj[i].k === 'pearl' || G.proj[i].k === 'vpearl') G.proj.splice(i, 1); for (const p of G.players) p.aim = null; }
const OPS = {
  say(lines, o) { return { kind: 'say', lines, cine: !(o && o.live), start() { if (this.cine) dropPearls(); if (G.fadeTo === 0 && G.fade > 0.35) this.late = true; else sayStart(lines); }, update() { if (this.late && G.fade <= 0.35) { this.late = false; sayStart(lines); } }, done() { return !this.late && DLG.done; } }; }, // a scene fades in first, then people talk
  wait(n) { return { kind: 'wait', n, skippable: true, update() { this.n--; }, done() { return this.n <= 0 || this.skip; } }; },
  until(fn) { return { kind: 'until', done: fn }; },
  card(title, sub, life) { return { kind: 'card', skippable: true, start() { card(title, sub, life); }, done() { return !G.card || this.skip; } }; },
  fade(to, speed) { return { kind: 'fade', start() { G.fadeTo = to; G.fadeSpeed = speed || 0.03; }, done() { const ok = Math.abs(G.fade - G.fadeTo) < 0.01; if (ok && to === 1) dropPearls(); return ok; } }; },
};
function scriptTick() {
  const sc = G.script; if (!sc || sc.done) return;
  for (let guard = 0; guard < 30; guard++) {
    if (sc.op) {
      if (sc.op.update) sc.op.update();
      if (!sc.op.done()) { G.cine = !!sc.op.cine || !!sc.cineHold; return; }
      sc.op = null;
    }
    G.cine = !!sc.cineHold;
    let r;
    try { r = sc.gen.next(); } catch (e) { console.error(e); sc.done = true; return; }
    if (r.done) { sc.done = true; G.cine = false; partComplete(); return; }
    sc.op = r.value || null;
    if (sc.op && sc.op.start) sc.op.start();
  }
}
function fadeTick() { if (G.fade > 0.95 && G.fadeTo === 1 && G.mode === 'play' && !G.cine && G.objective) { if (++G.dark40 > 40) { G.fadeTo = 0; G.fadeSpeed = 0.06; } } else G.dark40 = 0; if (G.fade !== G.fadeTo) { const sp = G.fadeSpeed || 0.03; G.fade = G.fade < G.fadeTo ? Math.min(G.fadeTo, G.fade + sp) : Math.max(G.fadeTo, G.fade - sp); } }

// ===== PART FLOW =====
const PROGRESS = { ch: 0, part: 0 };
function resetScene() {
  G.flyKeys = 0; SFX.hush(0.7);
  G.players = []; G.items = []; G.parts = []; G.floats = []; G.proj = []; G.strikes = []; G.bubbles = []; G.bolts = []; G.chat = []; G.webs = []; cartsClear(); G.props = []; G.signs = []; G.loot = []; G.lootNear = null; G.withers = []; W.fluids = false; crewN = 0; G.restockOn = false; G.goalC = null;
  ep3Reset(); G.objective = ''; G.objTimer = null; G.boss = null; G.compass = null; G.card = null; G.cine = false; G.hero = null; G.orbitalOn = false; G.orbitalMsg = '';
  G.cam.focus = null; G.cam.zoom = 1; G.cam.init = false; G.starving = false; G.hideHud = false; G.flags = {}; G.flash = 0; G.shake = 0; G.totemPop = null;
  W.backdrop = null; W.tint = null; W.protect = null; W.bgShade = null; W.voidBelow = false; W.weather = 'clear'; W.dark = false; W.lights = []; G.ships = []; G.pair = null;
  dlgClose(); funClear(); MUSIC.play(null); boxStrip();   // the tower's restocks belong to the tower: whatever begins now, the bar is gone
}
function startPart(ch, part) { if (LIB.on) libHide();   // whichever way it begins, the library is put away first
 
  closeAllOverlays(); document.getElementById('toast').style.display = 'none';
  PROGRESS.ch = ch; PROGRESS.part = part; G.lastKind = 'story'; G.match = null;
  resetScene(); funStart(ch, part);
  G.mode = 'play'; G.paused = false; tapped.clear(); down.clear(); directorReset();
  G.fade = 1; G.fadeTo = 0; G.fadeSpeed = 0.03;
  const C = CHAPTERS[ch];
  G.script = { gen: C.parts[part](STORY), op: null, done: false };
  setTouch(G.touch); paintTouchIcons();
  scriptTick();
}
function partComplete() {
  const C = CHAPTERS[PROGRESS.ch];
  if (G.hero && !G.hero.alive && G.mode === 'dead') return; skPart(true);
  if (PROGRESS.part + 1 < C.parts.length) { startPart(PROGRESS.ch, PROGRESS.part + 1); return; }
  // chapter done
  const next = PROGRESS.ch + 1;
  coins(G.save.done[C.id] ? 6 : 20); G.save.done[C.id] = true; { const P = prog(); P.unlocked = Math.max(P.unlocked || 1, next + 1); } persist();
  if (next >= CHAPTERS.length) { G.mode = 'ending'; MUSIC.play('sad'); showEpisodeText(); { const e = epAfter(EP()), b = document.getElementById('endNext'); b.style.display = e ? '' : 'none'; if (e) b.textContent = 'Play ' + e.tab; } openOverlay('ending', true); return; }
  startPart(next, 0);
}
function heroDied(p, by, cause) {
  skPart(false);
  G.objective = ''; G.objTimer = null;
  const name = by && by !== p ? (by.label || by.name) : null;
  const msg = cause === 'void' ? p.name + ' fell out of the world' : cause === 'wither' ? p.name + ' was withered away' : cause === 'orbital' || cause === 'explosion' ? p.name + ' was blown up' + (name ? ' by ' + name : '') :
    name ? p.name + ' was slain by ' + name : p.name + ' died';
  chat(msg, '#ffffff');
  setTimeout(() => {
    if (G.mode !== 'play' || (G.hero && G.hero.alive)) return;
    G.mode = 'dead'; setTouch(G.touch);
    document.getElementById('resTitle').textContent = 'You were banned';
    document.getElementById('resTitle').style.color = 'var(--bad)';
    document.getElementById('resSub').textContent = msg + '. On a hardcore server that is a permanent ban. (In this game, you can try the part again.)';
    openOverlay('result', true);
  }, 1400);
}
function retryPart() { startPart(PROGRESS.ch, PROGRESS.part); }
