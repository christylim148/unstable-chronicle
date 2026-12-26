// Test page: ?save=fresh|half|done&vol=wemmbu&i=1&h=520 . Click and hover work as in the library.
import { createLibraryContent, loadLibraryFonts, PAGE } from '../web/pages.js';
import { mockApi } from './pages-mock.js';
const q = new URLSearchParams(location.search), $ = id => document.getElementById(id);
(async () => {
  await loadLibraryFonts(); const api = await mockApi(q.get('save') || 'half'), C = window.C = createLibraryContent(api); let vol = q.get('vol') || 'wemmbu', i = q.has('i') ? +q.get('i') : C.startPage(vol); if (q.get('h')) document.body.style.setProperty('--h', q.get('h') + 'px');
  const mk = tag => Object.assign(document.createElement(tag), {}), cvs = [0, 1].map(k => { const c = mk('canvas'); c.className = 'p'; c.width = PAGE.W; c.height = PAGE.H; $('spread').append(c); return c; });
  const pg = k => i + k, regs = [[], []];
  const show = n => { const N = C.volumes.find(v => v.id === vol).pages(); i = Math.max(-1, Math.min(n, N - 1)); cvs.forEach((c, k) => { const g = c.getContext('2d'); g.clearRect(0, 0, PAGE.W, PAGE.H); regs[k] = pg(k) >= 0 && pg(k) < N ? C.drawPage(g, vol, pg(k)) : []; }); };
  const at = (c, k, e) => { const b = c.getBoundingClientRect(), x = (e.clientX - b.left) * PAGE.W / b.width, y = (e.clientY - b.top) * PAGE.H / b.height; let hit = -1; regs[k].forEach((r, j) => { if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) hit = j; }); return hit; };
  cvs.forEach((c, k) => { c.onmousemove = e => { const j = at(c, k, e); c.style.cursor = j < 0 ? '' : 'pointer'; if (regs[k].length) C.drawPage(c.getContext('2d'), vol, pg(k), { hover: j }); }; c.onclick = e => { const r = regs[k][at(c, k, e)], a = C.act(r); console.log(JSON.stringify(a)); if (!a) return; if (a.goto != null) show(a.goto % 2 ? a.goto : a.goto - 1); else if (a.redraw) show(i); else if (a.open) { vol = a.open; show(1); } else if (a.openEpisode) { const w = C.pageOf(a.openEpisode); vol = w.volume; show(w.index); } }; });
  const B = (t, f) => { const b = mk('button'); b.textContent = t; b.onclick = f; $('bar').append(b); }; B('Back', () => show(i - 2)); B('On', () => show(i + 2)); for (const v of C.volumes) B(v.title, () => { vol = v.id; show(C.startPage(vol)); }); window.show = show; window.setVol = v => { vol = v; }; show(i % 2 === 0 ? i - 1 : i); window.READY = true;
})();
