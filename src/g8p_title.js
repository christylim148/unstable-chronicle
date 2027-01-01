// ===== THE SIMPLE MENU =====
// Six ways to play as buttons with a picture in an inventory slot and one line that says how far you have come. The rest is small below. (setTitleLabels in g8_ui.js calls titleTiles.)
function titleSay(id) {
  const S = G.save;
  if (id === 'chapters') return epDone(EP()) + ' of ' + CHAPTERS.length + ' done';
  if (id === 'duels') { const n = DUELS.filter(D => S.duels[D.key] && S.duels[D.key].w > 0).length; return n ? n + ' of ' + DUELS.length + ' beaten' : DUELS.length + ' fighters'; }
  if (id === 'tower') { const n = Math.max(0, ...Object.values(S.tower && S.tower.by || {}).filter(Number.isFinite)); return n ? 'Best: floor ' + n : 'Floor by floor'; }
  if (id === 'friend') { const K = Object.values(rkSave().kits || {}).map(q => q.r).filter(r => r != null); return K.length ? 'Ranked: ' + rkRank(Math.max(...K)).name : 'Friends, ranked'; }
  if (id === 'rush') return S.rush && S.rush.best ? 'Best: ' + brTime(S.rush.best) : BOSSES.length + ' in a row';
  const M = PRMOVES.filter(m => !m.free), B = prSave().best, n = M.filter(m => B[m.id]).length; return n ? n + ' of ' + M.length + ' tried' : M.length + ' moves';
}
// the pictures: real items, and for the ways that are about people their faces
function titlePic(id) {
  const P = { chapters: 'i:writable_book', duels: 'i:netherite_sword', tower: 'i:mace', practice: 'b:target_side' }[id]; if (P) return mcPic(P);
  const c = kbE('canvas'), g = c.getContext('2d'), F = id === 'rush' ? [BOSSES[BOSSES.length - 1].k] : ['Wemmbu', 'FlameFrags'], one = F.length === 1; c.width = c.height = 36; g.imageSmoothingEnabled = false; c.setAttribute('aria-hidden', 'true');
  F.forEach((k, i) => { const sk = R.skins[CAST[k] && CAST[k].skin], n = one ? 32 : 24, x = one ? 2 : i ? 11 : 1; if (!sk) return; g.fillStyle = one ? '#0c0812' : '#efe9f6'; g.fillRect(x - 1, x - 1, n + 2, n + 2); g.drawImage(sk.face, x, x, n, n); }); return c;
}
function titleTiles() {
  document.getElementById('mLow').classList.toggle('odd', !window.__canLib); document.getElementById('ttApp').hidden = !/^(ios|phone)$/.test(appWay()); appFirst();
  for (const b of document.querySelectorAll('#mTiles .mtile')) { const id = b.dataset.act, s = b.firstElementChild; b.querySelector('i').textContent = titleSay(id); if (R.atlas && !s.firstChild) s.append(titlePic(id)); }
}
// The figure behind the menu: whoever the story is about stands in the free part of the picture, big enough to be seen and above the episodes. Where nobody can see them (invisible in the story, or at the
// very edge of the world, where the camera cannot follow) the next one of the scene steps in. Null: nobody at all, or the library is open; then the scene is shown as it was made
function titleHero(bs) {
  if (LIB.on || !(R.W > R.H * 1.15)) return null; const me = EP().ff ? 'FlameFrags' : 'Wemmbu', L = G.players.filter(p => !p.gone && !/^(NULL|Inv)/.test(p.castKey || 'NULL')).sort((a, b) => (b.castKey === me) - (a.castKey === me));
  for (const p of L) { const q = titleCam(p, bs), hw = R.W / 2 / q.s; if (q.x >= X0 + hw && q.x <= -X0 - hw) return q; } return null;
}
function titleCam(p, bs) {
  const k = R.dpr || 1, W = R.W / k, H = R.H / k, s = bs * clamp(H / 560, 1.25, 1.75), left = Math.max(W * .045, 16) + Math.min(620, W * .9), x = (Math.min(left, W - 180) + W) / 2, feet = Math.min(H * .63, H - 320);
  return { s, x: p.x - (x - W / 2) * k / s, y: p.y - CFG.halfH + (Math.max(feet, H * .42) - H / 2) * k / s };
}
