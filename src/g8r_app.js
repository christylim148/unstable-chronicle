// ===== FULL SCREEN, FROM THE HOME SCREEN =====
// Installed on a Home Screen (app.webmanifest and the tags that build.py puts into the page) the game opens like an app: no address bar, no tabs. Safari has no button for that which a page could press,
// so this page says where to tap. On an iPhone or iPad the app keeps what it saves in a place of its own: so the progress is copied in Safari and pasted in the app (window.__save in template.html).
const APP = { ask: null, seen: false };
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); APP.ask = e; if (overlayOpen('title')) titleTiles(); });
window.addEventListener('appinstalled', () => { APP.ask = null; if (overlayOpen('title')) titleTiles(); });
const appIn = () => navigator.standalone === true || !!window.matchMedia && matchMedia('(display-mode: standalone)').matches, appIos = () => /^(ipad|iphone)$/.test(fpsDevice());
// how can it be installed here? ios: by hand. phone, pc: the browser offers it. in: this is the app, on an iPhone or iPad. Nothing: not at all, or it is done
function appWay() { if (appIn()) return appIos() ? 'in' : ''; if (!/^https?:$/.test(location.protocol) || window.self !== window.top) return ''; return appIos() ? 'ios' : APP.ask ? fpsDevice() === 'android' ? 'phone' : 'pc' : ''; }
const appRow = () => ({ in: ['Progress from Safari', 'The app keeps its own. Played in Safari before? Bring it along.', 'Bring it'], ios: ['Play full screen', 'From the Home Screen, without Safari around it.', 'Show me how'] })[appWay()] || ['Play full screen', 'As an app of its own, without the browser around it.', 'Install'];
// is there anything worth taking along?
const appHas = () => { const S = G.save; return Object.keys(S.done || {}).length > 0 || Object.keys(S.duels || {}).length > 0 || Object.values(S.tower && S.tower.by || {}).some(v => v > 0) || Object.values(S.ranked && S.ranked.kits || {}).some(q => q.r != null || q.test); };
// An icon that was made from this page opens ?app=1. If that comes up in Safari and not as an app, the icon is only a bookmark: then the page says what to do. (Loading the page again does not count.)
function appBook() { if (appWay() !== 'ios' || !/[?&]app=1/.test(location.search)) return false; const n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0]; return !document.referrer && (!n || n.type === 'navigate'); }
// the first time the app is opened: did you play in Safari before?
function appFirst() { if (APP.seen) return; APP.book = appBook(); if (!APP.book && !(window.__fresh && appWay() === 'in')) return; APP.seen = true; setTimeout(() => { if (G.mode === 'menu' && !overlayOpen('app')) openOverlay('app'); }, 500); }
const APPSHARE = '<svg viewBox="0 0 19 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 8H2.5v12.5h14V8H13M9.5 14V1.8M5.8 5.3l3.7-3.7 3.7 3.7"/></svg>';
function appPage(note) {
  const box = document.getElementById('appBox'), way = appWay(), u = navigator.userAgent, say = (t, c) => { const p = kbE('p', c || '', t); box.append(p); return p; }, btn = (t, fn, c) => { const b = kbE('button', 'btn' + (c ? ' ' + c : ''), t); b.type = 'button'; b.onclick = () => { SFX.play('click', { vol: .5 }); fn(b); }; return b; }; box.replaceChildren(); document.getElementById('appH').textContent = way === 'in' ? 'Bring your progress along' : 'Play full screen';
  if (way === 'in') {
    say('Did you play in Safari before? The app keeps its own progress, but you can bring yours along.'); const ol = kbE('ol'); ol.append(kbE('li', '', 'In Safari, open the game, tap Play full screen (it is in the Settings, too) and then Copy my progress.'), kbE('li', '', 'Come back here and tap Paste. If a small “Paste” appears, tap that, too.')); box.append(ol); if (note) say(note, 'bad');
    const r = kbE('p'); r.append(btn('Paste my progress', b => appPaste(b), 'primary')); box.append(r); if (!appHas()) say('New here? Just tap Back and start playing.'); return;
  }
  if (way !== 'ios') { say('The game gets a window and a symbol of its own, without the address bar. Your progress stays.'); box.append(btn('Install', async b => { const a = APP.ask; if (!a) return; b.disabled = true; APP.ask = null; try { a.prompt(); await a.userChoice; } catch (e) { /* closed */ } backOverlay(); }, 'primary')); return; }
  if (!/Safari\//.test(u) || /CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|GSA\/|DuckDuckGo|YaBrowser|Brave/.test(u)) { say('This works in Safari. Open Safari, type in ' + location.host + ' and tap Play full screen there.'); return; }
  // whoever adds the page now gets an icon that says where it comes from
  try { APP.was = APP.was || location.pathname + location.search; history.replaceState(null, '', '/?app=1'); } catch (e) { /* then without */ }
  const v = +(/Version\/(\d+)/.exec(u) || [])[1] || 0, pad = fpsDevice() === 'ipad', old = v < 26;
  if (APP.book) say('This icon only opens Safari. Hold your finger on it, delete it, and add the game again like this:', 'bad'); else  say('From the Home Screen the game opens like an app: no address bar, no tabs, and more room.'); const ol = kbE('ol'), li = (t, s) => { const e = kbE('li', '', t); if (s) e.append(kbE('small', '', s)); ol.append(e); return e; };
  if (appHas()) li('Copy your progress.', 'The app keeps its own, so take yours along.').append(btn('Copy my progress', appCopy));
  if (!APP.book) li('Is there already an Unstable icon on your Home Screen? Delete it.', 'Icons from before open Safari.');
  const s = li('', old ? 'Share is ' + (pad ? 'at the top right.' : 'in the middle of the bar at the bottom. No bar? Tap the address once.') + ' If “Add to Home Screen” is not there, scroll down in the list.' : 'Share can be behind the three dots next to the address. Leave “Open as Web App” switched on.'), t = kbE('span'); t.innerHTML = 'Tap Share ' + APPSHARE + ', then “Add to Home Screen”, then “Add”.'; s.prepend(t);
  li('Close Safari and open Unstable from your Home Screen' + (appHas() ? ', then tap Paste my progress.' : '. That’s it.'), 'The right icon is a big U made of blocks.'); box.append(ol);
}
function appCopy(b) {
  const t = 'Unstable progress ' + window.__save.pack(), ok = () => { b.textContent = 'Copied. Now step 2'; b.disabled = true; setTimeout(() => { b.textContent = 'Copy again'; b.disabled = false; }, 6000); }, no = () => { const a = kbE('textarea'); a.readOnly = true; a.value = t; b.replaceWith(a); a.focus(); a.select(); a.setSelectionRange(0, t.length); let done = false; try { done = document.execCommand('copy'); } catch (e) { /* by hand, then */ } a.after(kbE('small', '', done ? 'Copied.' : 'Copy this text.')); };
  try { navigator.clipboard.writeText(t).then(ok, no); } catch (e) { no(); }
}
async function appPaste(b) {
  let t = ''; b.disabled = true; try { t = await navigator.clipboard.readText(); } catch (e) { const a = kbE('textarea'), g = kbE('button', 'btn primary', 'Use this'); a.placeholder = 'Hold your finger here and choose Paste'; g.type = 'button'; g.onclick = () => appTake(a.value); b.replaceWith(a, g); a.focus(); return; } b.disabled = false; appTake(t);
}
let appSure = 0;
function appTake(t) {
  const d = window.__save && window.__save.open(t); if (!d) { appPage('There is no progress to paste yet. Tap Copy my progress in Safari first.'); return; }
  if (appHas() && Date.now() - appSure > 8000) { appSure = Date.now(); appPage('You have already played in the app. Paste once more to replace that with the progress from Safari.'); return; }
  window.__save.take(d); location.reload();
}
// back from the page: the address is the old one again
function appLeave() { APP.book = false; if (APP.was) { try { history.replaceState(null, '', APP.was.replace(/([?&])app=1&?/, '$1').replace(/[?&]$/, '')); } catch (e) { /* stays */ } APP.was = ''; } }
