// ===== THE REAL BUILDS BEHIND FLAMEFRAGS' WORLDS =====
// Layouts made with tools/facade.py from the pictures of the wiki and of the videos (assets/facades). See mark() in g4z_far.js for the options.
// LAW: the city on its sand hills, the headquarters, the first base, the supply base
mark('isl36 can40 fly16 hil23 lcr32 hq85 law40', 'lawhill', { z: 0.36, c: 110, dn: 2 }); mark('lcy16', 'lawhq', { z: 0.34, c: 130, dn: -5 }); mark('lhq34 wll28 cmp28', 'lawhq', { z: 0.36, c: 120, dn: -3 });
mark('law06', 'lawfirst', { z: 0.36, c: 110 }); mark('laws11', 'lawfirst', { z: 0.36, c: 100, dn: 4 }); mark('law23', 'supplyb', { z: 0.36, c: 120, dn: 2 });
// Merchant City and Capitol City from outside, the colosseum
mark('road01 gar19 mcw31 pla20 town10', 'merchside', { z: 0.36, tile: true, dn: 4 }); mark('arena49', 'coloss', { z: 0.36, tile: true, dn: 2, a: 0.12 }); mark('cpt32', 'caplion', { z: 0.36, c: 130, dn: 4 }); mark('city11', 'capitol', { z: 0.34, c: 116, tile: true, hz: '#6b5a50', a: 0.4 });
// VEN0M, the Abandoned Civilization, the edge of the Farlands
mark('fort04 city04', 'venfort', { z: 0.36, tile: true, dn: 0 }); mark('cave06', 'abciv6', { z: 0.34, tile: true, dn: 4, hz: '#0a0716', a: 0.25 });
// the Nether Festival and the castle of ClownPierce
mark('fest15', 'clownst', { z: 0.4, tile: true, dn: 8, hz: '#2a0605', a: 0.25 }); mark('pass15 neth11', 'clownc', { z: 0.36, c: 130, dn: 2, hz: '#2a0605', a: 0.3 });
// the statue of the battlefield, the Black Market, the megabase
mark('sta34 sta85', 'statuect', { z: 0.36, c: 125, dn: 3 }); mark('mgb27 crt27 flm131', 'megabase', { z: 0.4, tile: true, dn: 6 }); mark('god25', 'caplion', { z: 0.34, c: 150, dn: 6 }); mark('obs25', 'godbase', { z: 0.38, c: 130, dn: 14 }); 
// the Mist, Cindercrest, the blimps
mark('mar29 twr30', 'mistwall', { z: 0.36, tile: true, hz: '#141a2a', a: 0.45 }); mark('mwa29 fog29 spk30 vil30', 'mistwall', { z: 0.26, tile: true, hz: '#141a2a', a: 0.6 }); mark('cin31', 'cinder1', { z: 0.4, tile: true, dn: 10 }); mark('blp31', 'blimps', { z: 0.36, c: 120, y: 40, dn: 0, sky: 1 });
mark('whs31', 'wheatgate', { z: 0.36, c: 90, dn: 6 }); mark('frm32', 'wheatnt', { z: 0.32, c: 130, dn: 8 }); mark('riv32 hwb32 tny28', 'highwater', { z: 0.34, tile: true });
mark('sta19 sno40', 'council', { z: 0.36, c: 128 });
// the home of the Warriors and their island, Canary, Windgrove, the vault, Terminus
mark('war35', 'antagciv', { z: 0.36, c: 125, dn: 14, hz: '#0b1130', a: 0.35 }); mark('cas36', 'antagciv', { z: 0.34, c: 125, dn: 14 }); mark('isl36 can40', 'sandciv', { z: 0.32, c: 160, dn: 24, a: 0.42 }); mark('pit36', 'coloss', { z: 0.36, tile: true, dn: 4 });
mark('can37 exc37', 'canary', { z: 0.34, c: 125, dn: 10 }); mark('win38', 'windgr', { z: 0.4, c: 120, dn: 30 }); mark('ban38 hrt38', 'windgr', { z: 0.24, c: 170, dn: 20 }); mark('vlt38', 'cubevlt', { z: 0.4, c: 125, dn: 2, hz: '#7a5470', a: 0.2 }); mark('ter39', 'termfront', { z: 0.38, c: 125, hz: '#4a1416', a: 0.25 });
mark('bir33', 'windgr', { z: 0.2, c: 200, dn: 14 });
// the End: Polaris, the skull behind it, the Tomb of the Mafia, the fort over the stronghold
mark('pol41', 'polaris', { z: 0.4, c: 125, dn: 6, hz: '#150d24', a: 0.3, sky: 1 }); mark('swb41 mac41 san41 red41', 'polback', { z: 0.36, c: 130, dn: 6, hz: '#150d24', a: 0.4, sky: 1 }); mark('for41', 'fortend', { z: 0.4, tile: true, dn: 6 }); mark('rui41', 'polback', { z: 0.26, c: 140, dn: 2, hz: '#150d24', a: 0.55, sky: 1 });
mark('amp93', 'amplif', { z: 0.4, tile: true, dn: 10 });
// a layout that is not repeated runs out to both sides like a hill, not with a straight edge
for (const id of 'isl36 can40 fly16 hil23 lcr32 hq85 law40 lcy16 lhq34 wll28 cmp28 law06 laws11 law23 cpt32 god25 obs25  whs31 frm32 war35 cas36 can37 exc37 win38 ban38 hrt38 ter39 bir33 pol41 swb41 mac41 san41 red41 rui41 sta34 sta85 pass15 neth11'.split(' ')) if (MARKS[id]) MARKS[id][1].rag = MARKS[id][1].rag || 26;
// the islands of the End are called 'end' + name while they are played
for (const id of ['pol41', 'swb41', 'mac41', 'san41', 'red41', 'rui41']) MARKS['end' + id] = MARKS[id];
// rooms whose far wall is the real one: the plain wall goes, what stands in front of it stays (keep), and the layout stands behind
const hall97 = (id, fac, keep, o) => { const f = WORLDS[id]; if (!f) return; MARKS[id] = [fac, o]; WORLDS[id] = q => { const r = f.call(WORLDS, q); for (let i = 0; i < W.bg.length; i++) if (W.bg[i] && !W.grid[i] && !keep.test(BL[W.bg[i]].name)) W.bg[i] = 0; W.backdrop = g => { g.fillStyle = o.sk || '#0b0a0c'; g.fillRect(0, 0, R.W, R.H); drawMark(g); }; return r; }; };
hall97('mar25', 'blackmk', /log|barrel/, { z: 0.36, tile: true, p: 0.5, dn: 2, hz: '#1a120a', a: 0.3 }); hall97('blk85', 'fountain', /dark_oak_log|wool|_block$|barrel/, { z: 0.34, tile: true, p: 0.5, dn: 8, hz: '#0a0712', a: 0.34 });
hall97('thr35', 'kingbox', /wool|gold|dark_oak/, { z: 0.36, tile: true, p: 0.5, dn: 6, hz: '#1a120a', a: 0.24 }); hall97('lav41', 'witherc', /basalt|bars|obsidian|chain/, { z: 0.4, tile: true, p: 0.4, dn: 12, hz: '#07060c', a: 0.5 });
hall97('d13', 'dist13', /copper|lamp|spruce|piston|polished|smooth|deepslate_tiles/, { z: 0.44, tile: true, p: 0.5, dn: 8, hz: '#0e0c0a', a: 0.3 }); hall97('halls26', 'mstasis', /deepslate_bricks|sandstone/, { z: 0.44, tile: true, p: 0.5, dn: 6, hz: '#120a1c', a: 0.3 });
// the real banners of the kingdoms (build.py: x:ban + key) on the walls of their builds: only where three by six cells of plain wall are free, well apart from each other
const hang97 = (ids, key, n, o) => { o = o || {}; for (const id of ids.split(' ')) { const f = WORLDS[id]; if (!f) continue; WORLDS[id] = q => { const r = f.call(WORLDS, q); if (!R.map['x:ban' + key]) return r; let k = 0, last = -99; const bad = /glass|black_concrete|lamp|lantern|leaves|log|froglight|glowstone/;
  for (let c = 6; c < CFG.COLS - 6 && k < n; c++) { if (c - last < (o.gap || 20)) continue; let t = 1; while (t < CFG.ROWS - 20 && W.grid[idx(c, t)]) t++; for (const up of [5, 7, 9, 4]) { const S = new Set(); let ok = true; for (let x = -1; x <= 1 && ok; x++) for (let y = -1; y <= 4; y++) { const i = idx(c + x, t + up + y), b = W.bg[i]; if (!b || W.grid[i] || W.deco[i] || bad.test(BL[b].name)) { ok = false; break; } S.add(b); } if (!ok || S.size > 3) continue; G.props.push({ tex: 'x:ban' + key, x: XC(c), y: rowY(t + up) - 16, w: 1.7, h: 3.4, flat: true }); last = c; k++; break; } } return r; }; } };
hang97('hq85 law23 wll28 cty114 nco90', 'law', 6); hang97('cin31 ter39 cel39 rec40', 'cin', 6); hang97('mwa29 mar29 twr30', 'mis', 6, { gap: 26 }); hang97('que41 dor41 for41', 'nul', 6); hang97('scu121 cag121', 'scu', 5); hang97('zam13 emp53 empire6', 'zam', 4); hang97('mcw31', 'van', 3); hang97('arn134', 'ara', 4);
