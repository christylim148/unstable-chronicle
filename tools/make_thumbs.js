// Renders the pictures of the episode shelf from the game itself. Usage: node tools/make_thumbs.js   (after a build)
const { chromium } = require('playwright'), path = require('path'), ROOT = path.join(__dirname, '..');
const ONLY = process.argv.slice(2);
const V = {
  ep164: { w: 'dor164', o: {}, x: 146, y: 42, z: 0.34, p: [['Wemmbu', 140, 1]] },
  ep150: { w: 'kin134', o: {}, x: 205, y: 60, z: 0.42, p: [['Wemmbu', 198, 1]] },
  ep139: { w: 'mid139', o: {}, x: 122, y: 40, z: 0.27, p: [['Wemmbu', 108, 1]] },
  ep136: { w: 'ste136', o: {}, x: 92, y: 46, z: 0.22, p: [['Wemmbu', 78, 1]] },
  ep134: { w: 'kin134', o: {}, x: 168, y: 58, z: 0.2, p: [['Wemmbu', 150, 1]] },
  ep131: { w: 'wht131', o: {}, x: 150, y: 44, z: 0.27, p: [['Wemmbu', 138, 1]] },
  ep128: { w: 'hig128', o: { time: 'dusk' }, x: 124, y: 46, z: 0.26, p: [['Wemmbu', 110, 1]] },
  ep121: { w: 'scu121', o: {}, x: 178, y: 54, z: 0.22, p: [['Wemmbu', 132, 1]] },
  ep116: { w: 'fes116', o: {}, x: 118, y: 36, z: 0.4, p: [['Wemmbu', 116, 1]] },
  ep114: { w: 'cty114', o: { time: 'dusk' }, x: 128, y: 44, z: 0.25, p: [['Wemmbu', 112, 1]] },
  ep111: { w: 'bas111', o: {}, x: 122, y: 54, z: 0.24, p: [['Wemmbu', 116, 1]] },
  ep108: { w: 'frm108', o: {}, x: 124, y: 44, z: 0.26, p: [['Wemmbu', 110, 1]] },
  ep107: { w: 'rng107', o: {}, x: 128, y: 56, z: 0.34, p: [['Wemmbu', 112, 1]] },
  ep101: { w: 'bea101', o: {}, x: 138, y: 44, z: 0.24, p: [['Wemmbu', 100, 1]] },
  ep97: { w: 'pct97', o: { rain: 0 }, x: 120, y: 58, z: 0.2, p: [['Wemmbu', 96, 1]] },
  ep93: { w: 'red93', o: {}, x: 112, y: 40, z: 0.24, p: [['Wemmbu', 52, 1]] },
  ep92: { w: 'rec92', o: {}, x: 120, y: 35, z: 0.36, p: [['Wemmbu', 104, 1]] },
  ep90: { w: 'nco90', o: {}, x: 120, y: 56, z: 0.19, p: [['Wemmbu', 88, 1]] },
  ep85: { w: 'sta85', o: {}, x: 122, y: 48, z: 0.22, p: [['Wemmbu', 100, 1]] },
  ep81: { w: 'dom81', o: {}, x: 120, y: 46, z: 0.2, p: [['Wemmbu', 116, 1]] },
  ep79: { w: 'mus79', o: {}, x: 118, y: 40, z: 0.3, p: [['Wemmbu', 92, 1]] },
  ep76: { w: 'cas76', o: {}, x: 150, y: 46, z: 0.24, p: [['Wemmbu', 124, 1]] },
  ep74: { w: 'mer74', o: {}, x: 178, y: 45, z: 0.27, p: [['Wemmbu', 186, 1], ['FlameFrags', 196, -1]] },
  ep71: { w: 'rap71', o: {}, x: 88, y: 57, z: 0.25, p: [['Wemmbu', 42, 1], ['Jaden_MAN', 58, -1]] },
  ep70: { w: 'cit70', o: { time: 'dusk' }, x: 62, y: 38, z: 0.42, p: [['Wemmbu', 54, 1], ['FlameFrags', 70, -1]] },
  ep65: { w: 'cap65', o: {}, x: 146, y: 46, z: 0.26, p: [['Wemmbu', 112, 1], ['FlameFrags', 176, -1]] },
  ep60: { w: 'cty60', o: { bridge: 1 }, x: 84, y: 40, z: 0.34, p: [['Wemmbu', 64, 1], ['Nit58', 72, -1]] },
  ep58: { w: 'fra58', o: {}, x: 14, y: 43, z: 0.46, p: [['Wemmbu', 6, 1], ['Nit58', 10, -1]] },
  ep54: { w: 'spk54', o: { st: 1 }, x: 120, y: 38, z: 0.36, p: [['Wemmbu', 113, 1], ['Jad54', 127, -1]] },
  ep53: { w: 'far53', o: {}, x: 64, y: 36, z: 0.42, p: [['Wemmbu', 60, 1], ['eggchan', 67, -1]] },
  ep49: { w: 'arena49', o: {}, x: 120, y: 38, z: 0.4, p: [['Wemmbu', 114, 1], ['FlameFrags', 126, -1]] },
  ep47: { w: 'end3', o: {}, x: 100, y: 38, z: 0.4, p: [['Wemmbu', 102, 1], ['Min47', 109, -1]] },
  ep43: { w: 'ice43', o: {}, x: 92, y: 44, z: 0.22, p: [['Wemmbu', 54, 1], ['Lop43', 60, -1]] },
  ep42: { w: 'city42', o: {}, x: 122, y: 41, z: 0.24, p: [['Wemmbu', 100, 1], ['Wy42', 108, -1]] },
  ep38: { w: 'flame38', o: {}, x: 112, y: 33, z: 0.5, p: [['Wemmbu', 96, 1], ['Fl38', 102, -1]] },
  ep36: { w: 'pal36', o: { out: 1 }, x: 118, y: 38, z: 0.3, p: [['Wemmbu', 90, 1], ['eggchan', 95, 1]] },
  ep33: { w: 'isle33', o: { k: 1 }, x: 104, y: 33, z: 0.62, p: [['Wemmbu', 107, 1], ['eggchan', 113, -1]] },
  ep28: { w: 'pale28', o: { st: 1 }, x: 124, y: 33.5, z: 0.52, p: [['Wemmbu', 139, -1], ['eggchan', 142, -1], ['Theo28', 98, 1]] },
  ep26: { w: 'clown26', o: { time: 'dusk' }, x: 122, y: 33, z: 0.66, p: [['Wemmbu', 117, 1], ['Cl26', 124, -1], ['Fer26', 128, -1]] },
  ep20: { w: 'sky20', o: {}, x: 160, y: 72, z: 0.245, p: [['Wemmbu', 141, 1, 44], ['Pangi20', 136, 1, 44]] },
  ep17: { w: 'climb17', o: {}, x: 121, y: 38, z: 0.62, p: [['Wemmbu', 128, -1, 32], ['Zam17', 124, 1, 32]] },
  ep14: { w: 'proton14', o: { sky: 1, time: 'dusk' }, x: 206, y: 60, z: 0.36, p: [['eggchan', 217, -1], ['Wemmbu', 214, -1]] },
  ep13: { w: 'zam13', o: { st: 1, time: 'dusk' }, x: 94, y: 48, z: 0.27, p: [['eggchan', 56, 1], ['Wemmbu', 62, 1]] },
  ep10: { w: 'spawn10', o: { board: 2, time: 'dusk' }, x: 92, y: 50, z: 0.33, p: [['eggchan', 80, 1], ['Wemmbu', 86, 1]] },
  ep8: { w: 'colony8', o: { st: 4 }, x: 108, y: 47, z: 0.33, p: [['eggchan', 118, -1], ['Wemmbu', 112, 1]] },
  ep6: { w: 'empire6', o: { st: 0 }, x: 104, y: 60, z: 0.27, p: [] },
  ep3: { w: 'worm3', o: {}, x: 170, y: 92, z: 0.115, p: [] },
  ep23: { w: 'treehouse', o: { time: 'dusk' }, x: 121, y: 28.4, z: 1.25, p: [['ManePear', 124.4, -1], ['Wemmbu', 118.4, 1]] },
  ep30: { w: 'egg', o: { st: 4 }, x: 112, y: 103.5, z: 0.72, p: [['eggchan', 110, 1, 97], ['Wemmbu', 115, -1, 97]] },
  ep154: { w: 'end', o: {}, x: 200, y: 29.5, z: 1.1, p: [['SpokeIsHere', 202, -1], ['NULL', 206, -1], ['NULL', 198, -1], ['NULL', 209, -1], ['Wemmbu', 193.5, 1]] },
};
(async () => { const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 640, height: 260 } }); pg.on('pageerror', e => console.log(e.message));
  await pg.goto('file://' + path.join(ROOT, 'dist/index.html')); await pg.waitForFunction(() => window.__G && window.__G.mode === 'menu', null, { timeout: 40000 });
  for (const [id, v] of Object.entries(V)) {
    if (ONLY.length && !ONLY.includes(id)) continue;
    await pg.evaluate(v => { const G = __G, T = __T; document.querySelectorAll('.ov').forEach(q => q.classList.remove('show')); T.resetScene(); G.mode = 'play'; G.script = null; G.fade = G.fadeTo = 0; T.WORLDS[v.w](v.o); for (const [k, x, d, r] of v.p) { const p = T.spawn(k, x, { team: 2, npc: true, dir: d, tag: false, skin: k === 'NULL' ? 'null_armored' : undefined, y: r ? -180 + (r + 1) * 32 : undefined }); } if (!v.p.length) T.spawn('Wemmbu', 3, { team: 2, npc: true }); G.hideHud = true; G.cam.focus = { x: T.XC(v.x), y: -180 + v.y * 32 }; G.cam.zoom = v.z * 1.4; G.cam.init = false; G.paused = true; }, v);
    await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(ROOT, `assets/ui/${id}.jpg`), type: 'jpeg', quality: 84 }); }
  await b.close(); })();
