// ===== THE LIBRARY: the main menu as a 3D room (library/web, bundled into window.__UL). If the device cannot show it, the old menu stays. =====
const LIB = { on: false, ok: false, st: 0, lib: null };
const LIB_KEY = 'unstable_library_v1';
function libCan() { try { if (!window.__UL || !window.__L || typeof DecompressionStream === 'undefined' || /[?&]menu=old/.test(location.search)) return false; const c = document.createElement('canvas'), g = c.getContext('webgl2'); if (!g) return false; const ok = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float')); const x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return ok; } catch (e) { return false; } }
function libFigure(k) { const im = R.raw && (R.raw[k] || R.raw[k + '_ep154']); if (!im) return null; const c = document.createElement('canvas'); c.width = 16; c.height = 32; const g = c.getContext('2d'), s = im.width / 64, old = im.height === im.width / 2, sl = !!(window.__A.skins[k] && window.__A.skins[k].slim), a = sl ? 3 : 4, d = (u, v, w, h, x, y) => g.drawImage(im, u * s, v * s, w * s, h * s, x, y, w, h); g.imageSmoothingEnabled = false; const L = 4 - a; d(8, 8, 8, 8, 4, 0); d(20, 20, 8, 12, 4, 8); d(44, 20, a, 12, L, 8); d(4, 20, 4, 12, 4, 20); if (old) { d(44, 20, 4, 12, 12, 8); d(4, 20, 4, 12, 8, 20); } else { d(36, 52, a, 12, 12, 8); d(20, 52, 4, 12, 8, 20); d(20, 36, 8, 12, 4, 8); d(44, 36, a, 12, L, 8); d(52, 52, a, 12, 12, 8); d(4, 36, 4, 12, 4, 20); d(4, 52, 4, 12, 8, 20); } d(40, 8, 8, 8, 4, 0); return c; }
async function libStart() {
  LIB.st = 1; const U = window.__UL, first = !LIB.on; LIB.on = true; document.body.classList.add('lib');
  try {
    let saved = null; try { saved = JSON.parse(localStorage.getItem(LIB_KEY) || 'null'); } catch (e) { /* none */ }
    const pics = {}, probe = document.createElement('i'); probe.className = 'ep'; probe.style.display = 'none'; document.body.append(probe); const list = EPISODES.map(e => { probe.dataset.ep = e.id; const m = /url\((["']?)([^)"']+)\1\)/.exec(getComputedStyle(probe).getPropertyValue('--pic')); return [e.id, m && m[2]]; }); probe.remove(); await Promise.all(list.map(([id, u]) => u && loadImage(u).then(i => { pics[id] = i; })));
    const sum = k => Object.values(G.save.duels || {}).reduce((a, r) => a + (r && r[k] || 0), 0);
    const api = {
      episodes: v => EPISODES.filter(e => v === 'wemmbu' ? !e.ff : v === 'flamefrags' && e.ff).map((e, i) => ({ id: e.id, n: i + 1, title: e.title, date: e.date, what: (EP_INFO[e.id] || {}).what || '', list: e.list.map(c => ({ id: c.id, title: c.title, desc: c.desc, parts: c.parts.length })), open: epOpen(e), full: epFull(e), done: epDone(e) })),
      isDone: id => !!G.save.done[id], unlocked: id => (G.save.eps[id] || {}).unlocked || 1, difficulty: () => G.settings.diff, setDifficulty: k => { G.settings.diff = k; persist(); }, thumb: id => pics[id] || null, portrait: v => libFigure(v === 'wemmbu' ? 'Wemmbu' : 'FlameFrags'), figure: libFigure, skinRaw: k => { const n = R.raw[k] ? k : R.raw[k + '_ep154'] ? k + '_ep154' : null; return n && { img: R.raw[n], slim: !!(window.__A.skins[n] && window.__A.skins[n].slim) }; }, picture: () => null,
      duels: () => DUELS.map(D => Object.assign({}, D, { name: fighterName(D), open: duelOpen(D) }, G.save.duels[D.key] || {})), duelCfg: () => G.save.duelCfg, setDuelCfg: c => { G.save.duelCfg = normDuel(c); persist(); }, lockText: id => epLockText(EPISODES.find(e => e.id === id)), stats: () => ({ wins: sum('w'), losses: sum('l'), group: G.save.duels.group || {} }), peopleData: U.people,
      play: p => { libHide(); selectEpisode(p.episode); LIB.back = p.episode; startPart(p.chapter, p.part || 0); }, startDuel: c => { libHide(); LIB.back = 'duels'; startDuel(c); }, openDialog: id => openOverlay(id), dialogOpen: () => overlayStack.length > 0, saveState: s => { try { localStorage.setItem(LIB_KEY, JSON.stringify(s)); } catch (e) { /* storage blocked */ } }
    };
    const coarse = matchMedia('(pointer: coarse)').matches, small = Math.min(screen.width, screen.height) < 600; let snd = null; try { snd = U.createLibrarySound(); } catch (e) { snd = null; }
    LIB.lib = await U.createLibrary(api, Object.assign({ state: saved, tier: small ? 'low' : coarse ? 'mid' : 'high', sound: snd, onSlow: libOff, assets: f => window.__L[f] }, window.__libOpts || {})); LIB.ok = true; LIB.st = 2; G.lib = LIB.lib; document.getElementById('boot').style.display = 'none'; await LIB.lib.enter(true);
  } catch (e) {
    console.warn('The library could not be shown, using the plain menu.', e); LIB.st = 3; LIB.on = false; document.body.classList.remove('lib'); document.documentElement.classList.remove('lib0'); document.querySelectorAll('.lib-view,.lib-root,.lib-load').forEach(x => x.remove()); if (first) { openOverlay('title', true); MUSIC.play('menu'); }
  }
}
function libOff() { if (!LIB.on) return; libHide(); LIB.ok = false; enterMenu(); openOverlay('title', true); }   // too slow for this device: the plain menu
function libHide() { LIB.on = false; document.body.classList.remove('lib'); closeAllOverlays(); LIB.lib.hide(); }
function libShow(at) { closeAllOverlays(); dlgClose(); LIB.on = true; document.body.classList.add('lib'); enterMenu(); LIB.lib.show(at); }
// is this a place where the library stands in for an old menu page?
function libTakes(id) {
  if (LIB.on) { if (id === 'title') { closeAllOverlays(); if (LIB.ok) LIB.lib.refresh(); return true; } return false; }
  if (!LIB.ok || !['title', 'chapters', 'duels'].includes(id)) return false; const at = id === 'duels' ? 'duels' : id === 'chapters' ? EP().id : LIB.back === 'duels' ? 'duels' : null; LIB.back = null; libShow(at); return true;
}
if (window.__UL) { const s = document.createElement('style'); s.textContent = window.__UL.css + '\nbody.lib #game,body.lib #touch,body.lib #fps{display:none!important}body.lib .lib-view{z-index:0}'; document.head.append(s); }
