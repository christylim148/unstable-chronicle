// ===== RANKED, THE SHOW: particles, the turning emblem, sounds exactly on time =====
// The sounds are real recordings (tools/sounds/mix.py). Where their big moments are, in seconds, the pictures wait for them: RFHIT
const RF = { cv: null, g: null, L: [], raf: 0, last: 0, T: [], snd: [], fast: false, em: null, seen: '', round: null, u: 1, n: 0, log: [] }, RFHIT = { win: [.45, 1.35], up: 1.3, found: .72, lose: 1.24 };
const RFVOL = { rkwin: .62, rklose: .62, rkup: .6, rkdown: .7, rkfound: .6, rkround1: .5, rkround0: .5, rkcheer: .34, rkpop: .8, rkpop2: .8, rkhit: .6, rktick: .24, rkslide: .4, rkwhoosh: .5, rkbells: .35 };
// ---------- sounds: the pitch stays as recorded (SFX.play bends it a little), and they can be told when to start ----------
function rfSnd(name, o) {
  o = o || {}; const c = SFX.ctx, b = SFX.buf[name]; if (RF.fast || !c || !b || SFX.muted || G.settings.mute || c.state !== 'running') return null;
  try { const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime + (o.at || 0); s.buffer = b; s.playbackRate.value = o.rate || 1; g.gain.value = (o.vol == null ? 1 : o.vol) * (RFVOL[name.replace(/\d$/, '')] || RFVOL[name] || .6); let e = g; if (o.pan && c.createStereoPanner) { e = c.createStereoPanner(); e.pan.value = o.pan; g.connect(e); } s.connect(g); e.connect(SFX.master); s.start(t); const q = { s, g, name }; RF.snd.push(q); RF.n++; RF.log.push([name, o.at || 0, performance.now()]); if (RF.log.length > 60) RF.log.shift(); s.onended = () => { RF.snd = RF.snd.filter(z => z !== q); }; return q; } catch (e) { return null; }
}
const rfFade = (t, name) => { const c = SFX.ctx; if (!c) return; for (const q of RF.snd) if (!name || q.name === name) try { const n = c.currentTime, v = q.g.gain.value; q.g.gain.cancelScheduledValues(n); q.g.gain.setValueAtTime(v, n); q.g.gain.linearRampToValueAtTime(0, n + t); q.s.stop(n + t + .02); } catch (e) { /* has ended */ } };
const rfSlide = v => rfSnd('rkslide' + (1 + Math.floor(Math.random() * 3)), { vol: v });
// a scale of bells: up for every point won, down for every point lost
const RFUP = [-2, 0, 2, 5, 7, 10, 12, 14, 17, 19, 22, 24], RFDN = [-5, -7, -9, -10, -14, -17, -19];
// ---------- a timeline that can be skipped: every step knows how to jump to its end ----------
function rfAt(ms, fn) { if (RF.fast) { fn(); return; } const q = { fn, id: 0 }; q.id = setTimeout(() => { RF.T = RF.T.filter(z => z !== q); fn(); }, ms); RF.T.push(q); }
function rfSkip() { if (!RF.T.length && !RF.count) return; const L = RF.T.slice(); RF.T = []; RF.fast = true; for (const q of L) clearTimeout(q.id); if (RF.count) RF.count(); for (const q of L) q.fn(); if (RF.count) RF.count(); RF.fast = false; }
function rfStop(quiet) { for (const q of RF.T) clearTimeout(q.id); RF.T = []; RF.count = null; RF.em = null; clearInterval(RF.sh); rfGlow(); if (quiet !== false) rfFade(.35); for (const p of RF.L) p.life = Math.min(p.life, p.t + .45); }
// numbers that run: `step` hears about every new value
function rfCount(el, a, b, ms, step) { let last = null, id = 0; const t0 = performance.now(), set = v => { if (v !== last) { last = v; el.textContent = String(v); if (step) step(v); } }, end = () => { cancelAnimationFrame(id); if (RF.count === end) RF.count = null; set(b); }; if (RF.fast || kbCalm()) { set(b); return; } RF.count = end; set(a); const f = t => { const z = clamp((t - t0) / ms, 0, 1); set(Math.round(a + (b - a) * (1 - Math.pow(1 - z, 2.4)))); if (z >= 1 || !el.isConnected) end(); else id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); }
function rfTicks(n, ms, up) { const S = up ? RFUP : RFDN; n = Math.min(n, up ? 12 : 6); for (let i = 0; i < n; i++) { const z = n < 2 ? 0 : i / (n - 1); rfSnd('rktick', { at: ms / 1000 * (1 - Math.pow(1 - z, 1 / 2.4)), rate: Math.pow(2, S[Math.min(i, S.length - 1)] / 12), vol: up ? .75 + .4 * z : .8 - .3 * z, pan: (z - .5) * .5 }); } }

// ---------- particles: one picture over the page, painted only while something flies ----------
const rfPage = () => document.getElementById(overlayOpen('arena') ? 'arena' : 'mp');
function rfPaper() {
  const mp = rfPage(); if (!RF.cv) { RF.cv = kbE('canvas'); RF.cv.id = 'rkfx'; RF.cv.setAttribute('aria-hidden', 'true'); RF.g = RF.cv.getContext('2d'); addEventListener('resize', () => { RF.w = 0; }); } if (RF.cv.parentNode !== mp) mp.append(RF.cv);
  if (!RF.w) { const d = Math.min(1.5, devicePixelRatio || 1); RF.w = innerWidth; RF.h = innerHeight; RF.d = d; RF.cv.width = Math.round(RF.w * d); RF.cv.height = Math.round(RF.h * d); RF.u = clamp(Math.min(RF.w * 1.25, RF.h * 1.7) / 1200, .55, 1.9); }
}
const rfR = (a, b) => a + Math.random() * (b - a), rfPick = L => L[Math.floor(Math.random() * L.length)];
function rfAdd(p) { if (RF.fast || kbCalm()) return; rfPaper(); if (RF.L.length > 520) RF.L.shift(); RF.L.push(Object.assign({ t: 0, life: 5, vx: 0, vy: 0, rot: rfR(0, 6.28), vr: 0, ph: rfR(0, 6.28), vp: 0, drag: 0, gr: 0, a: 1 }, p)); if (!RF.raf) { RF.last = performance.now(); RF.raf = requestAnimationFrame(rfRun); } }
const RFMIX = c => [c, c, '#ffd84a', '#fff', '#ff6f91', '#62c8ff', '#8ff0a4', '#cf86ff'];
// a cannon in a corner. dir 1 = from the left
function rfCannon(dir, n, pow, cols) { const u = (rfPaperU(), RF.u), W = RF.w, H = RF.h; for (let i = 0; i < n; i++) { const a = rfR(.74, 1.3), v = pow * u * rfR(.55, 1.2) * Math.sqrt(H / 720), s = u * rfR(6.5, 13); rfAdd({ k: 'c', x: dir > 0 ? -6 : W + 6, y: H * .86, vx: dir * Math.cos(a) * v * Math.max(1, W / 1500), vy: -Math.sin(a) * v, w: s, h: s * rfPick([1, .55, 1.7]), vr: rfR(-5, 5), vp: rfR(7, 15), drag: rfR(1.25, 2), gr: 820 * u, sway: rfR(14, 46) * u, col: rfPick(cols), life: rfR(3.6, 6), del: i * .0016 }); } }
const rfPaperU = () => { if (!RF.w) rfPaper(); };
function rfRain(n, ms, cols) { rfPaperU(); for (let i = 0; i < n; i++) { const u = RF.u, s = u * rfR(6, 12); rfAdd({ k: 'c', x: rfR(0, RF.w), y: -14, vy: rfR(40, 130) * u, w: s, h: s * rfPick([1, .55, 1.7]), vr: rfR(-4, 4), vp: rfR(6, 12), drag: 1.7, gr: 240 * u, sway: rfR(20, 60) * u, col: rfPick(cols), life: rfR(4.5, 7), del: i / n * ms / 1000 }); } }
// defeat: ash that sinks, and a few embers that go out
function rfAsh(n, ms) { rfPaperU(); for (let i = 0; i < n; i++) { const u = RF.u, e = Math.random() < .22; rfAdd({ k: 'a', x: rfR(-20, RF.w + 20), y: rfR(-.1, .35) * RF.h, vx: rfR(-10, 16) * u, vy: rfR(22, 62) * u, w: u * rfR(3.5, e ? 6.5 : 11), vr: rfR(-1, 1), vp: rfR(1, 2.6), sway: rfR(10, 34) * u, ember: e, col: e ? rfPick(['#ff8a3c', '#ffb45a', '#e4572e']) : rfPick(['#8c8592', '#6d6773', '#a9a2b0', '#544f5b']), life: rfR(3.4, 6.4), del: i / n * ms / 1000, a: e ? .95 : .85 }); } }
// sparks out of a point, and a ring
function rfBurst(x, y, n, col, pow) { rfPaperU(); const u = RF.u; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rfR(-.12, .12), v = (pow || 1) * u * rfR(180, 720); rfAdd({ k: 's', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: u * rfR(3, 8), drag: 3.4, gr: 160 * u, col: Math.random() < .3 ? '#fff' : col, life: rfR(.45, 1.15), rot: 0 }); } rfAdd({ k: 'r', x, y, w: 190 * u * (pow || 1), col, life: .5 }); }
const rfMid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
// quiet motes that rise in a box, as long as it is on the page
function rfMotes(el, col) { RF.em = { el, col, t: 0 }; if (kbCalm()) return; for (let i = 0; i < 9; i++) rfMote(rfR(0, 1)); }
function rfMote(z) { const m = RF.em; if (!m || !m.el.isConnected) return; const r = m.el.getBoundingClientRect(); if (!r.width) return; rfPaperU(); const L = rfR(2.6, 4.6); rfAdd({ k: 'm', x: rfR(r.left + 6, r.right - 6), y: rfR(r.top + r.height * .35, r.bottom - 4), vy: -rfR(7, 19) * RF.u, w: RF.u * rfR(1.6, 3.6), sway: rfR(3, 10) * RF.u, vp: rfR(.6, 1.7), col: m.col, life: L, t: (z || 0) * L, a: rfR(.25, .7), rot: 0, box: r }); }
function rfRun(now) {
  const dt = Math.min(.034, (now - RF.last) / 1000), g = RF.g, d = RF.d; RF.last = now; const open = overlayOpen('mp') || overlayOpen('arena'); if (!open) RF.L = []; if (!RF.w) rfPaper(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, RF.cv.width, RF.cv.height); let n = 0;
  if (RF.em && open) { if (!RF.em.el.isConnected) RF.em = null; else if ((RF.em.t += dt) > .3) { RF.em.t = 0; rfMote(); } }
  const L = RF.L; for (let i = 0; i < L.length; i++) {
    const p = L[i]; if (p.del > 0) { p.del -= dt; L[n++] = p; continue; } p.t += dt; if (p.t >= p.life || p.y > RF.h + 30) continue; const k = Math.exp(-p.drag * dt); p.vx *= k; p.vy = p.vy * k + p.gr * dt; p.ph += p.vp * dt; p.rot += p.vr * dt; p.x += (p.vx + (p.sway ? Math.sin(p.ph * .55) * p.sway : 0)) * dt; p.y += p.vy * dt; L[n++] = p; const left = p.life - p.t;
    if (p.k === 'c') { const c = Math.cos(p.ph), s = Math.sin(p.rot), o = Math.cos(p.rot), q = Math.abs(c) * .92 + .08; g.globalAlpha = Math.min(1, left / .7); g.setTransform(o * d, s * d, -s * q * d, o * q * d, p.x * d, p.y * d); g.fillStyle = p.col; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); if (c < 0) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); } else if (c > .86) { g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); } }
    else if (p.k === 'r') { const z = p.t / p.life; g.setTransform(d, 0, 0, d, p.x * d, p.y * d); g.globalAlpha = .8 * (1 - z); g.strokeStyle = p.col; g.lineWidth = 6 * RF.u * (1 - z) + .5; const R = p.w * (1 - Math.pow(1 - z, 3)); g.strokeRect(-R, -R, 2 * R, 2 * R); }
    else { const z = p.t / p.life, s = p.k === 's' ? p.w * (1 - z) : p.w, c = Math.cos(p.rot), q = Math.sin(p.rot); g.globalAlpha = p.a * (p.k === 's' ? 1 : p.k === 'm' ? Math.sin(Math.PI * z) : Math.min(1, p.t / .5, left / 1.1)) * (p.ember ? .7 + .3 * Math.sin(p.ph * 7) : 1); g.setTransform(c * d, q * d, -q * d, c * d, p.x * d, p.y * d); g.fillStyle = p.col; g.fillRect(-s / 2, -s / 2, s, s); if (p.ember) { g.globalAlpha *= .25; g.fillRect(-s * 1.4, -s * 1.4, s * 2.8, s * 2.8); } }
  }
  L.length = n; g.globalAlpha = 1; RF.raf = n || RF.em && open ? requestAnimationFrame(rfRun) : 0; if (!RF.raf) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, RF.cv.width, RF.cv.height); }
}

// ---------- the emblem: the real item with a body, as thick as one of its pixels, like in Minecraft's hand ----------
function rfGem(q) {
  const w = kbE('div', 'rkgem'), s = kbE('div', 'spin'), N = 7, face = rkPic(q ? q.pic : 'i:barrier'), dark = kbE('canvas'), W = face.width; dark.width = dark.height = W; const g = dark.getContext('2d'); g.drawImage(face, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(8,4,14,.5)'; g.fillRect(0, 0, W, W);
  for (let i = 0; i < N; i++) { const c = i === 0 || i === N - 1 ? face : dark, k = kbE('canvas'); k.width = k.height = W; k.getContext('2d').drawImage(c, 0, 0); k.style.setProperty('--z', (i / (N - 1) - .5).toFixed(3)); s.append(k); } w.append(s); return w;
}
const rfSpin = (b, cls) => { const s = b && b.querySelector('.rkgem'); if (!s || kbCalm()) return; s.classList.remove('whirl', 'flip'); void s.offsetWidth; s.classList.add(cls); s.onanimationend = e => { if (/rkwhirl|rkflip/.test(e.animationName)) s.classList.remove('whirl', 'flip'); }; };
const rfQuake = (e, big) => { if (!e || RF.fast || kbCalm()) return; e.classList.remove('quake', 'quake2'); void e.offsetWidth; e.classList.add(big ? 'quake2' : 'quake'); };
const rfFlash = col => { if (RF.fast || kbCalm()) return; const mp = rfPage(), f = kbE('div', 'rkflash'); f.style.setProperty('--rk', col); mp.append(f); setTimeout(() => f.remove(), 620); };
// a light from below that stays as long as the page
function rfGlow(col, lost) { for (const e of document.querySelectorAll('.rkglow')) e.remove(); if (col == null) return; const f = kbE('div', 'rkglow' + (lost ? ' lost' : '')); f.style.setProperty('--rk', col || '#fff'); rfPage().prepend(f); }
// a word that lands letter by letter
function rfWord(t, cls) { const w = kbE('p', 'rkword ' + (cls || '')); w.setAttribute('aria-label', t); w.setAttribute('role', 'status'); [...t].forEach((c, i) => { const s = kbE('span', '', c === ' ' ? '\u00a0' : c); s.style.setProperty('--i', i); s.setAttribute('aria-hidden', 'true'); w.append(s); }); return w; }
// the rounds as little lights
function rfPips(a, b) { const w = kbE('div', 'rkpips'); w.setAttribute('aria-label', a + ' to ' + b); for (const [n, c] of [[a, 'w'], [b, 'l']]) { const r = kbE('span', c); for (let i = 0; i < RKPLAY; i++) { const e = kbE('i', i < n ? 'on' : ''); e.style.setProperty('--i', i); r.append(e); } w.append(r); if (c === 'w') w.append(kbE('b', '', a + ' : ' + b)); } return w; }
const rfStreak = g => { let n = 0; for (let i = g.length - 1; i >= 0 && g[i] > 0; i--) n++; return n; };
function rfFlame(n, short) { const e = kbE('span', 'rkstreak'); e.append(rkPic('i:blaze_powder'), kbE('b', '', (n > 9 ? '10+' : n)), document.createTextNode(short ? 'in a row' : 'wins in a row')); e.title = 'Won ' + (n > 9 ? 'ten or more' : n) + ' times in a row'; return e; }

// ---------- the scenes ----------
// won, lost, or the end of a run. `p` are the pieces of the page, which already shows how it ends; from there the scene goes back to the beginning
function rfResult(r, p) {
  const calm = kbCalm(), q = rkRank(r.to), q0 = r.run ? null : rkRank(r.from), up = !r.run && q0.i < q.i, dn = !r.run && q0.i > q.i, won = r.run ? r.first || r.best : r.won, cols = RFMIX(q.col), col = p.col, bar = z => { p.bar.firstChild.style.width = z; }, w1 = rkBar(r.to).firstChild.style.width;
  if (calm) { rfSnd(r.run ? r.first ? 'rkup' : 'rkround0' : r.won ? 'rkwin' : 'rklose'); return; }
  const swap = (k, how) => { const n = rkBadge(k, true); p.badge.replaceWith(n); p.badge = n; p.name.textContent = rkRank(k).name; p.name.style.color = rkRank(k).col; if (how) rfSpin(n, how); }, late = L => { for (const e of L) if (e) { e.style.visibility = 'hidden'; } }, show = (e, c) => { if (!e) return; e.style.visibility = ''; if (c) e.classList.add(c); };
  const pop = pw => { rfSnd(Math.random() < .5 ? 'rkpop' : 'rkpop2', { pan: -.6 }); rfSnd('rkpop2', { pan: .6, at: .05 }); rfCannon(1, 80 * pw, 1950, cols); rfCannon(-1, 80 * pw, 1950, cols); };
  if (r.run && r.first) {   // the first rating is found: the number climbs through the ranks until it stops
    late([p.word, p.more, p.go]); swap(0); p.num.textContent = '0'; bar('0%'); const T = 700 + 1500 * Math.min(1, r.to / 1400), A = 500, end = A + T; let rk = 0; rfSnd('rkwhoosh1'); rfSnd('rkup', { at: Math.max(0, end / 1000 - RFHIT.up + .02) });
    rfAt(A, () => { rfTicks(12, T, true); rfCount(p.num, 0, r.to, T, v => { const k = rkRank(v); if (k.i !== rk) { rk = k.i; swap(v, 'flip'); if (!RF.fast) { rfSnd('rkhit', { vol: .35 + .07 * k.i }); const c = rfMid(p.badge); rfBurst(c[0], c[1], 16, k.col, .55); } } const n = rkNext(v); p.bar.style.setProperty('--rk', k.col); p.bar.firstChild.style.transition = 'none'; bar(rkBar(v).firstChild.style.width); }); });
    rfAt(end, () => { swap(r.to, 'whirl'); p.name.textContent = 'Your rating'; show(p.word, 'land'); p.badge.classList.add('rays'); const c = rfMid(p.badge); if (!RF.fast) { rfFlash(q.col); rfBurst(c[0], c[1], 46, q.col, 1.1); } rfGlow(q.col); rfQuake(col, true); pop(.8); }); rfAt(end + 380, () => { show(p.more, 'rise'); show(p.go, 'rise'); }); return;
  }
  if (r.run) { late([p.word]); rfSnd(r.best ? 'rkround1' : 'rkround0'); rfAt(120, () => { show(p.word, 'land'); if (r.best) pop(.5); else rfAsh(26, 900); }); return; }
  if (r.won) {
    late([p.word, p.diff, p.pips, p.note, p.up]); p.num.textContent = String(r.from); if (up) swap(r.from); p.bar.style.setProperty('--rk', q0.col); p.bar.firstChild.style.transition = 'none'; bar(rkBar(r.from).firstChild.style.width); const h1 = RFHIT.win[0] * 1000, h2 = RFHIT.win[1] * 1000; rfSnd('rkwin'); rfSpin(p.badge, 'flip');
    rfAt(h1, () => { show(p.word, 'land'); rfQuake(col); pop(.7); rfSnd('rkcheer'); }); rfAt(h1 + 260, () => { show(p.pips, 'on'); });
    rfAt(h2, () => { rfGlow('#ffd84a'); show(p.diff, 'fly'); show(p.note, 'rise'); pop(1); rfRain(60, 1800, cols); p.badge.classList.add('rays'); }); const T = 900, c0 = h2 + 160;
    rfAt(c0, () => { rfTicks(r.to - r.from, T, true); p.bar.firstChild.style.transition = 'width ' + T + 'ms cubic-bezier(.2,.7,.2,1)'; bar(up ? '100%' : w1); rfCount(p.num, r.from, r.to, T); });
    if (up) { const s = c0 + T - 60, h = s + RFHIT.up * 1000; rfAt(s, () => { rfFade(.9, 'rkwin'); rfSnd('rkup'); p.badge.classList.remove('rays'); p.badge.classList.add('charge'); p.bar.classList.add('full'); });
      rfAt(h, () => { swap(r.to, 'whirl'); p.badge.classList.add('rays'); p.bar.classList.remove('full'); p.bar.style.setProperty('--rk', q.col); p.bar.firstChild.style.transition = 'none'; bar('0%'); void p.bar.offsetWidth; p.bar.firstChild.style.transition = 'width .9s cubic-bezier(.2,.7,.2,1)'; bar(w1); show(p.up, 'land'); const c = rfMid(p.badge); if (!RF.fast) { rfFlash(q.col); rfBurst(c[0], c[1], 64, q.col, 1.35); } rfGlow(q.col); rfQuake(col, true); pop(1.15); rfRain(70, 2200, RFMIX(q.col)); }); }
    return;
  }
  // lost: ash, and the number goes down with the last chord
  late([p.diff, p.up]); p.num.textContent = String(r.from); if (dn) swap(r.from); p.badge.classList.add('dim'); p.bar.style.setProperty('--rk', q0.col); p.bar.firstChild.style.transition = 'none'; bar(rkBar(r.from).firstChild.style.width); p.word.classList.add('sink'); if (p.pips) p.pips.classList.add('on'); rfSnd('rklose'); rfAsh(150, 3000); rfGlow('', true); const h = RFHIT.lose * 1000;
  rfAt(h, () => { show(p.diff, 'fly'); rfTicks(5, 800, false); p.bar.firstChild.style.transition = 'width .8s ease-out'; bar(dn ? '0%' : w1); rfCount(p.num, r.from, r.to, 800); });
  if (dn) { rfAt(h + 1050, () => { rfSnd('rkdown'); const g = p.badge.querySelector('.rkgem'); if (g && !RF.fast) { const c = rfGem(q0); c.classList.add('half'); g.after(c); p.badge.classList.add('broken'); rfQuake(col); const z = rfMid(p.badge); rfBurst(z[0], z[1], 22, q0.col, .5); } }); rfAt(h + 1750, () => { swap(r.to, 'flip'); p.badge.classList.add('dim'); p.bar.style.setProperty('--rk', q.col); p.bar.firstChild.style.transition = 'none'; bar('100%'); void p.bar.offsetWidth; p.bar.firstChild.style.transition = 'width .7s ease-out'; bar(w1); show(p.up, 'rise'); }); }
}
// two have found each other: the cards rush at each other and clash on the beat
function rfFound(p) {
  rfSnd('rkfound'); if (kbCalm()) { p.row.classList.add('clash'); p.meter.classList.add('on'); return; } p.row.classList.add('clash'); rfSnd('rkwhoosh2', { vol: .6 }); rfSnd('rkwhoosh1', { at: RFHIT.found - .24, vol: .9 }); const h = RFHIT.found * 1000;
  rfAt(h, () => { const c = rfMid(p.mid); if (!RF.fast) { rfFlash('#fff'); rfBurst(c[0], c[1], 54, '#ffe27a', 1.25); } rfQuake(p.col, true); }); rfAt(h + 330, () => { p.meter.classList.add('on'); rfSlide(.7); }); for (let i = 0; i < 3; i++) rfAt(1250 + i * 950, () => { if (RF.fast) return; p.cd.textContent = String(3 - i); p.cd.classList.remove('beat'); void p.cd.offsetWidth; p.cd.classList.add('beat'); rfSnd('rktick', { rate: Math.pow(2, (i === 2 ? 10 : 5) / 12) / 2, vol: 1.6 }); });
}
// looking: faces run through the empty card
function rfShuffle(cv) { clearInterval(RF.sh); const L = DUELS.filter(d => CAST[d.key] && R.skins[CAST[d.key].skin]), g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const one = () => { if (!cv.isConnected) { clearInterval(RF.sh); return; } const Q = R.skins[CAST[rfPick(L).key].skin].img, s = Q.width / 16; g.clearRect(0, 0, 8, 8); g.drawImage(Q, 4 * s, 0, 8 * s, 8 * s, 0, 0, 8, 8); }; if (!L.length) return; one(); if (!kbCalm()) RF.sh = setInterval(one, 130); }
// the page with the kits: the first time everything slides in, another kit turns the emblem over and lets the number run
function rfKits(p, r, col) {
  const k = RK.kit, was = RF.seen; RF.seen = k; if (p.top && r != null) rfMotes(p.top, rkRank(r).col); if (kbCalm()) return; if (!was) { p.page.classList.add('enter'); rfSnd('rkwhoosh2', { vol: .7 }); if (r != null) { rfSpin(p.badge, 'flip'); rfCount(p.num, Math.max(0, r - 120), r, 520); } return; }
  if (was === k) return; rfSlide(1); p.main.classList.add('turn'); rfSpin(p.badge, 'flip'); const o = rkOf(was).r; if (r != null) { const i = p.bar.firstChild, w = i.style.width; i.style.transition = 'none'; i.style.width = o == null ? '0%' : rkBar(o).firstChild.style.width; void i.offsetWidth; i.style.transition = ''; i.style.width = w; rfCount(p.num, o == null ? 0 : o, r, 420); }
}
// during a match: who took the round, heard once, on both sides from their own point of view. Called while painting, never from the steps of the game, which both sides have to agree on
function rfMatch(m, own, need) { const s = m.rk ? (m.phase === 'end' ? 'e' + RK.run.n + m.won : '') : m.score[0] + ':' + m.score[1], w = RF.round; if (!w || w.m !== m) { RF.round = { m, s, a: m.score[0], b: m.score[1] }; return; } if (s === w.s) return; const won = m.rk ? m.won : m.score[0] > w.a; Object.assign(w, { s, a: m.score[0], b: m.score[1] }); if (!s || !m.rk && Math.max(...m.score) >= need) return; rfSnd(won ? 'rkround1' : 'rkround0'); if (m.rk && won && RK.run.n % 5 === 0) rfSnd('rkbells', { at: .25 }); }
document.addEventListener('pointerdown', e => { if (VS.view === 'rkr' && overlayOpen('mp') && !e.target.closest('button,a')) rfSkip(); });
