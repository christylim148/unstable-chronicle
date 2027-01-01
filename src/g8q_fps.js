// ===== HOW MANY PICTURES A SECOND, AND WHAT HOLDS THEM BACK =====
// The game draws one picture whenever the browser asks for one, and never sets a limit of its own: without the browser's brake it runs at over 400 (tools/testkit/uncap.js).
// So whoever is stuck at 60 has a screen, a system or a browser that asks 60 times a second. "Check" in the settings measures that, compares it with what the game needs, and says what to click.
const FPSP = { ms: 0, got: 0, n: 0 };   // while playing: milliseconds a picture takes, and pictures a second (both slowly averaged)
function fpsNote(ms) { FPSP.ms = FPSP.ms ? FPSP.ms * .98 + ms * .02 : ms; }
function fpsGot(v) { if (document.hidden) return; FPSP.n++; FPSP.got = FPSP.n < 4 ? v : FPSP.got * .85 + v * .15; }
const FPSNICE = [24, 30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 170, 180, 200, 240, 280, 300, 360, 480, 500, 540];
// so often does the browser ask? The quick gaps count, single late pictures do not
function fpsAsk(ms) {
  return new Promise(ok => { const L = []; let a = 0, t0 = 0; const f = t => { if (!t0) t0 = t; if (a && t > a) L.push(t - a); a = t; if (t - t0 < ms) requestAnimationFrame(f); else { L.sort((x, y) => x - y); const q = L[Math.floor(L.length * .25)] || 16.7, G9 = L.filter(v => v < q * 1.45), r = 1000 / (G9.reduce((s, v) => s + v, 0) / Math.max(1, G9.length)); let b = FPSNICE[0]; for (const v of FPSNICE) if (Math.abs(v - r) < Math.abs(b - r)) b = v; ok(Math.abs(b - r) < r * .05 ? b : Math.round(r)); } }; requestAnimationFrame(f); });
}
// is the page painted without the graphics card? Then browsers stay at 60, whatever the screen can do
function fpsSoft() { try { const g = document.createElement('canvas').getContext('webgl'), x = g && g.getExtension('WEBGL_debug_renderer_info'), n = g ? String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : ''; const e = g && g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); return !g || /swiftshader|llvmpipe|basic render|software/i.test(n); } catch (e) { return false; } }
function fpsDevice() { const u = navigator.userAgent; return /iPad/.test(u) || /Macintosh/.test(u) && navigator.maxTouchPoints > 1 ? 'ipad' : /iPhone|iPod/.test(u) ? 'iphone' : /Android/.test(u) ? 'android' : /Windows/.test(u) ? 'win' : /Macintosh/.test(u) ? 'mac' : ''; }
// the game's own cost: from playing, or from drawing the picture behind the menu a few times
function fpsCost() { if (FPSP.ms) return FPSP.ms; if (!G.players.length || LIB.on) return 0; const t = performance.now(); for (let i = 0; i < 12; i++) drawWorld(1); return (performance.now() - t) / 12; }
// what to click, the likeliest thing first
function fpsSteps(dev, rate, soft) {
  const u = navigator.userAgent, edge = /Edg\//.test(u), fire = /Firefox/.test(u), L = [];
  if (dev === 'ipad') return ['Most iPads, the iPad A16 too, have a screen that shows 60 pictures a second. No game can show more on it.', 'Only an iPad Pro can show 120. There, open the game in Safari and not from the Home Screen, and turn off “Prefer Page Rendering Updates near 60fps” in Settings, Apps, Safari, Advanced, Feature Flags.', 'Low Power Mode keeps every iPad at 60 or below.'];
  if (dev === 'iphone') return ['Only iPhones with ProMotion have a screen that can show 120.', 'On one of those, open the game in Safari and not from the Home Screen, and turn off “Prefer Page Rendering Updates near 60fps” in Settings, Apps, Safari, Advanced, Feature Flags.', 'Turn off Low Power Mode.'];
  if (dev === 'android') return ['Settings, Display, Smooth display or Refresh rate: choose the highest.', 'Turn off the battery saver.'];
  const gpu = fire ? 'Firefox: Settings, General, Performance. Tick “Use hardware acceleration when available”.' : edge ? 'Edge: Settings, System and performance. Turn on “Use graphics acceleration when available”, and efficiency mode off.' : 'Browser settings, System: turn on “Use graphics acceleration when available”. Under Performance, turn off Energy Saver.';
  if (soft) L.push('Your browser is drawing without the graphics card, and then it stays at 60. ' + gpu);
  if (dev === 'win') L.push('Right-click the desktop, Display settings, Advanced display. Under “Choose a refresh rate” take the highest number, a fixed one and not “Dynamic”. If 60 is the highest, this screen cannot show more.');
  else if (dev === 'mac') L.push('System Settings, Displays, Refresh rate: choose ProMotion or the highest number. If 60 is the highest, this screen cannot show more. Low Power Mode off.');
  else L.push('Choose the highest refresh rate in your system’s display settings. If 60 is the highest, this screen cannot show more.');
  L.push('Two screens? Move the window to the faster one. If it stays at ' + rate + ', switch the slower one off for a moment.'); if (!soft) L.push(gpu); L.push('Laptop: plug it in. Then close the browser completely, open it again and press Check once more.'); return L;
}
async function fpsCheck(b, out) {
  b.disabled = true; b.textContent = 'Checking'; out.hidden = false; out.replaceChildren(kbE('p', '', 'One moment, please.')); const ms = fpsCost(), rate = await fpsAsk(1500), soft = fpsSoft(), dev = fpsDevice(); if (!out.isConnected) return;
  const could = ms > 0 ? Math.min(1000, Math.floor(1000 / Math.max(ms, .5) / 50) * 50) : 0, got = Math.round(FPSP.n > 5 ? FPSP.got : 0), P = [kbE('b', '', rate + ' pictures a second')], ol = L => { const o = kbE('ol'); for (const t of L) o.append(kbE('li', '', t)); P.push(o); }, say = t => P.push(kbE('p', '', t));
  if (rate >= 100 && (!got || got > rate * .85)) say('That is what your screen shows, and the game uses all of them.');
  else if (rate >= 100) { say('Your screen could show ' + rate + ', but while you played it was about ' + got + '. The computer does not get ready in time. What helps:'); ol([G.settings.gfx === 'high' ? 'Set Graphics to Normal, above.' : 'Close other tabs and programs, above all videos and recordings.', 'Make the window smaller.', 'Laptop: plug it in.']); }
  else { say('That is how often your browser asks the game for a picture' + (could > rate * 1.5 ? ', and the game would be ready much sooner. So the limit is the screen or a setting. This is where to look:' : '. This is where to look:')); ol(fpsSteps(dev, rate, soft)); }
  out.replaceChildren(...P); b.disabled = false; b.textContent = 'Check again';
}
