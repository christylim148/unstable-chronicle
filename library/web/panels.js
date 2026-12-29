// The quiet layer above the 3D library: a strip of four words in the corner, the sheet for weather and light, help, the loading page,
// and a hidden list that mirrors the open pages for keyboards and screen readers. No panel ever opens by itself. Styles: panels.css (import it as text or link it).
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, copy = o => JSON.parse(JSON.stringify(o));
export const DEFAULT_STATE = { weather: 'drizzle', hour: 17.2, sun: 1, lamps: { table: 1, ceiling: 0.6, corner: 1 }, warmth: 0, vol: { master: 0.8, rain: 0.5, birds: 0.35, room: 0.4, music: 0.5 }, motion: 'full', sound: true };
const WEATHER = [['clear', 'Clear'], ['drizzle', 'Light rain'], ['rain', 'Steady rain'], ['mist', 'Mist'], ['snow', 'Snow']], LAMPS = [['table', 'Lamp on the low table'], ['ceiling', 'Ceiling'], ['corner', 'Table and corner']], VOLS = [['master', 'Everything'], ['rain', 'Rain'], ['birds', 'Birds'], ['room', 'The room'], ['music', 'Music']];
export const HOURS = [5, 23];                                                  // the slider runs from early morning to night
const dayWord = h => h < 7 ? 'Early morning' : h < 10 ? 'Morning' : h < 12 ? 'Late morning' : h < 14 ? 'Midday' : h < 16 ? 'Afternoon' : h < 18.5 ? 'Late afternoon' : h < 20.25 ? 'Dusk' : h < 21.75 ? 'Evening' : 'Night';
const clock = h => { const m = Math.round(h * 12) * 5; return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
// a saved state may be older or broken: keep what this version knows
export function normState(s) {
  const d = copy(DEFAULT_STATE); if (!s || typeof s !== 'object') return d; const n = (v, a, b, f) => typeof v === 'number' && isFinite(v) ? clamp(v, a, b) : f;
  if (WEATHER.some(w => w[0] === s.weather)) d.weather = s.weather; d.hour = n(s.hour, HOURS[0], HOURS[1], d.hour); d.sun = n(s.sun, 0, 1, d.sun); d.warmth = n(s.warmth, -1, 1, 0); if (s.motion === 'reduced') d.motion = 'reduced'; d.sound = s.sound !== false;
  for (const k in d.lamps) d.lamps[k] = n(s.lamps && s.lamps[k], 0, 1, d.lamps[k]); for (const k in d.vol) d.vol[k] = n(s.vol && s.vol[k], 0, 1, d.vol[k]); return d;
}
// The page shown before the 3D is ready. It can stand in the HTML from the start (then createPanels takes it over): put LOADING_HTML first in the body, with panels.css in the head.
export const LOADING_HTML = '<div class="lib-load" id="lib-load" role="status"><h1>Unstable</h1><p>The library is being opened. Sit down for a moment.</p><div class="lib-line" role="progressbar" aria-label="Loading" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div></div>';

// api: { state (saved state, optional), onChange(state), open(id) for the game's own dialogs ('settings' | 'keys' | 'how' | 'credits' | 'duels'), help: [[key, text], ...] (optional), click() (optional soft sound) }
export function createPanels(api) {
  api = api || {}; const root = el('div', 'lib-root'); let state = normState(api.state), cur = null, from = null, hideT = 0, off = []; const memo = Object.assign({}, state.lamps), P = {};
  const on = (t, ev, f, o) => { t.addEventListener(ev, f, o); off.push(() => t.removeEventListener(ev, f, o)); }, soft = () => { if (api.click) api.click(); };
  const self = { root, onChange: null, get state() { return copy(state); } };
  const emit = () => { const s = copy(state); if (self.onChange) self.onChange(s); if (api.onChange) api.onChange(s); };

  // ---------- the strip
  const strip = el('div', 'lib-strip'); strip.setAttribute('role', 'toolbar'); strip.setAttribute('aria-label', 'Library');
  const S = {}; for (const [id, t] of [['sound', ''], ['weather', 'Weather and light'], ['trims', 'Armor trims'], ['settings', 'Settings'], ['help', 'Help']]) { const b = S[id] = el('button', '', t); b.type = 'button'; b.dataset.id = id; b.onclick = () => { soft(); id === 'sound' ? setSound(!state.sound) : id === 'settings' || id === 'trims' ? (close(), api.open && api.open(id)) : cur === id ? close() : open(id); }; strip.append(b); }
  S.weather.setAttribute('aria-expanded', 'false'); S.help.setAttribute('aria-expanded', 'false');
  const paintSound = () => { S.sound.textContent = state.sound ? 'Sound on' : 'Sound off'; S.sound.setAttribute('aria-pressed', state.sound); };
  function setSound(v) { state.sound = v; paintSound(); emit(); }
  function wake() { strip.classList.add('on'); clearTimeout(hideT); hideT = setTimeout(() => { if (!cur && !strip.contains(document.activeElement) && !strip.matches(':hover')) strip.classList.remove('on'); else wake(); }, 4500); }
  for (const ev of ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart']) on(window, ev, wake, { passive: true });

  // ---------- a sheet
  function sheet(id, title, short) {
    const s = el('section', 'lib-sheet' + (short ? ' short' : '')), h = el('div', 'lib-head'), t = el('h2', '', title), x = el('button', 'lib-close'), b = el('div', 'lib-body'); s.setAttribute('role', 'dialog'); t.id = 'lib-t-' + id; t.tabIndex = -1; s.setAttribute('aria-labelledby', t.id); x.type = 'button'; x.append(el('span', '', 'Close')); x.onclick = () => { soft(); close(); }; h.append(t, x); s.append(h, b); s.inert = true; root.append(s); return P[id] = { s, t, b, paint() {} };
  }
  const box = (b, title) => { const g = el('fieldset', 'lib-group'); if (title) { const h = el('h3', '', title); h.id = 'lib-h-' + title.replace(/\W+/g, '').toLowerCase(); g.setAttribute('aria-labelledby', h.id); g.append(h); } b.append(g); return g; };
  function words(g, list, get, set, label) {                                   // one choice out of a few words, a radio group with arrow keys
    const w = el('div', 'lib-words'); w.setAttribute('role', 'radiogroup'); w.setAttribute('aria-label', label); const B = list.map(([v, t], i) => { const b = el('button', '', t); b.type = 'button'; b.setAttribute('role', 'radio'); b.onclick = () => { soft(); set(v); paint(); emit(); }; b.onkeydown = e => { const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!k) return; e.preventDefault(); const j = (i + k + list.length) % list.length; set(list[j][0]); paint(); emit(); B[j].focus(); }; w.append(b); return b; });
    g.append(w); const paint = () => list.forEach(([v], i) => { const s = get() === v; B[i].setAttribute('aria-checked', s); B[i].tabIndex = s ? 0 : -1; }); return paint;
  }
  let uid = 0;
  function slide(g, o) {                                                       // { name, min, max, step, get, set, say(v), mid, bare }
    const r = el('input', 'lib-range' + (o.mid ? ' mid' : '')), id = 'lib-r' + ++uid; r.type = 'range'; r.id = id; r.min = o.min || 0; r.max = o.max == null ? 1 : o.max; r.step = o.step || 0.01; let out = null;
    if (o.bare) { r.setAttribute('aria-label', o.name); g.append(r); } else { const row = el('div', 'lib-row'), l = el('label', '', o.name); l.htmlFor = id; out = el('output'); out.htmlFor = id; row.append(l, out, r); g.append(row); }
    const paint = () => { const v = o.get(), t = o.say ? o.say(v) : Math.round(v * 100) + ' percent'; r.value = v; r.style.setProperty('--f', ((v - r.min) / (r.max - r.min) * 100).toFixed(1) + '%'); if (out) out.textContent = t; r.setAttribute('aria-valuetext', t); };
    r.oninput = () => { let v = +r.value; if (o.mid && Math.abs(v) < 0.05) v = 0; o.set(v); paint(); if (o.after) o.after(); emit(); }; paint.input = r; return paint;
  }
  const level = v => v <= 0.01 ? 'off' : v < 0.3 ? 'very soft' : v < 0.55 ? 'soft' : v < 0.9 ? 'medium' : 'full';

  // ---------- weather and light
  {
    const p = sheet('weather', 'Weather and light'), L = []; let g = box(p.b, 'Weather'); L.push(words(g, WEATHER, () => state.weather, v => { state.weather = v; }, 'Weather'));
    g = box(p.b); L.push(slide(g, { name: 'Time of day', min: HOURS[0], max: HOURS[1], step: 0.05, get: () => state.hour, set: v => { state.hour = Math.round(v * 100) / 100; }, say: v => dayWord(v) + ', ' + clock(v) }));
    { const e = el('div', 'lib-ends'); e.setAttribute('aria-hidden', 'true'); e.append(el('span', '', 'Early morning'), el('span', '', 'Night')); g.append(e); }
    g = box(p.b); L.push(slide(g, { name: 'Sunlight', get: () => state.sun, set: v => { state.sun = v; }, say: level })); L.push(slide(g, { name: 'Warmth', min: -1, max: 1, mid: true, step: 0.02, get: () => state.warmth, set: v => { state.warmth = v; }, say: v => v < -0.55 ? 'cooler' : v < 0 ? 'a little cooler' : v === 0 ? 'as it is' : v > 0.55 ? 'warmer' : 'a little warmer' }));
    g = box(p.b, 'Lamps');
    for (const [k, name] of LAMPS) {                                           // the name switches the lamp, the line sets how bright it is
      const row = el('div', 'lib-lamp'), b = el('button'); b.type = 'button'; b.append(el('i'), document.createTextNode(name)); row.append(b); g.append(row); let sl; const paint = () => { const lit = state.lamps[k] > 0; b.setAttribute('aria-pressed', lit); sl.input.disabled = !lit; sl(); };
      sl = slide(row, { bare: true, name: name + ', brightness', min: 0, max: 1, get: () => state.lamps[k] || memo[k], set: v => { state.lamps[k] = Math.max(0.05, v); memo[k] = state.lamps[k]; }, say: level }); b.onclick = () => { if (api.lamp) api.lamp(k, !(state.lamps[k] > 0)); else soft(); if (state.lamps[k] > 0) { memo[k] = state.lamps[k]; state.lamps[k] = 0; } else state.lamps[k] = memo[k] || DEFAULT_STATE.lamps[k]; paint(); emit(); }; L.push(paint);
    }
    g = box(p.b, 'Sound'); L.push(words(g, [[true, 'On'], [false, 'Off']], () => state.sound, v => { state.sound = v; paintSound(); }, 'Sound')); for (const [k, name] of VOLS) L.push(slide(g, { name, get: () => state.vol[k], set: v => { state.vol[k] = v; }, say: level }));
    g = box(p.b, 'Movement'); L.push(words(g, [['full', 'Full'], ['reduced', 'Reduced']], () => state.motion, v => { state.motion = v; }, 'Movement')); g.append(el('p', '', 'Reduced: no drifting, pages change without turning.'));
    g = box(p.b); const r = el('button', 'lib-link'); r.type = 'button'; r.append(el('span', '', 'Back to late afternoon')); r.onclick = () => { soft(); const d = copy(DEFAULT_STATE); state = Object.assign(d, { sound: state.sound, motion: state.motion, vol: state.vol }); Object.assign(memo, d.lamps); p.paint(); emit(); }; g.append(r);
    p.paint = () => { L.forEach(f => f()); paintSound(); };
  }
  // ---------- help
  {
    const p = sheet('help', 'Help', true); let g = box(p.b); const d = el('dl', 'lib-keys'); for (const [k, t] of api.help || [['Look around', 'Drag with the mouse or a finger'], ['Take a book', 'Click or tap it'], ['Turn pages', 'Click the edge of a page, swipe, or use the arrow keys'], ['Put it back', 'Click beside the book, or press Esc'], ['By keyboard', 'Tab goes through everything that is printed on the open pages']]) d.append(el('dt', '', k), el('dd', '', t)); g.append(d);
    g = box(p.b); for (const [id, t] of [['how', 'How to play'], ['keys', 'Keybinds'], ['credits', 'Credits and about']]) { const b = el('button', 'lib-link'); b.type = 'button'; b.style.display = 'block'; b.append(el('span', '', t)); b.onclick = () => { soft(); close(); if (api.open) api.open(id); }; g.append(b); }
  }

  // ---------- opening and closing. Only a click or a key does it
  function open(id) { const p = P[id]; if (!p) { if (api.open) api.open(id); return; } if (cur && cur !== id) hide(P[cur]); else if (!cur) from = document.activeElement; cur = id; p.paint(); p.s.inert = false; p.s.classList.add('on'); root.classList.add('open'); if (S[id]) S[id].setAttribute('aria-expanded', 'true'); wake(); p.t.focus({ preventScroll: true }); }
  function hide(p) { p.s.classList.remove('on'); p.s.inert = true; root.classList.remove('open'); }
  function close() { if (!cur) return false; hide(P[cur]); if (S[cur]) S[cur].setAttribute('aria-expanded', 'false'); cur = null; if (from && from.isConnected && root.contains(from)) from.focus({ preventScroll: true }); from = null; return true; }
  on(window, 'keydown', e => { if (e.key === 'Escape' && cur) { e.preventDefault(); e.stopImmediatePropagation(); close(); } }, true);

  // ---------- the hint line and the hidden copy of the open pages
  const hint = el('div', 'lib-hint'); hint.setAttribute('aria-hidden', 'true'); let ht = 0; const setHint = t => { clearTimeout(ht); if (t) { hint.textContent = t; hint.classList.add('on'); } else ht = setTimeout(() => hint.classList.remove('on'), 120); };
  const mirror = el('nav', 'lib-mirror'); mirror.setAttribute('aria-label', 'On the open pages'); const live = el('p', 'lib-mirror'); live.setAttribute('aria-live', 'polite');
  // pages: [{ regions, text }] in reading order. cb: { activate(region, pageIndex, regionIndex), focus(region | null, pageIndex, regionIndex) }
  function setRegions(pages, cb) {
    cb = cb || {}; const keep = mirror.contains(document.activeElement) ? document.activeElement.dataset.k : null; mirror.textContent = '';
    (pages || []).forEach((pg, k) => { if (!pg) return; if (pg.text) mirror.append(el('p', '', pg.text)); (pg.regions || []).forEach((r, j) => { if (r.enabled === false) return; const b = el('button', '', r.label); b.type = 'button'; b.dataset.k = k + '.' + j; if (r.kind === 'choice') b.setAttribute('aria-pressed', !!r.pressed); b.onclick = () => cb.activate && cb.activate(r, k, j); b.onfocus = () => { if (cb.focus) cb.focus(r, k, j); setHint(r.label); }; b.onblur = () => { if (cb.focus) cb.focus(null, k, j); setHint(''); }; mirror.append(b); }); });
    if (keep) { const b = mirror.querySelector(`[data-k="${keep}"]`); if (b) b.focus({ preventScroll: true }); }
  }
  const say = t => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 60); };

  // ---------- loading: setBusy(0..1) while things load, setBusy(null) when the room is there
  let load = document.getElementById('lib-load');
  function setBusy(f, ms) { const own = !!window.__lp && load && load.querySelector('b'); if (own) { if (f == null || f === false) window.__lp(4, 1); else if (f < .5) window.__lp(3, .5 + f); else window.__lp(4, (f - .5) * 2, ms); if (f != null && f !== false) return; } if (f == null || f === false) { if (load) { const l = load; load = null; l.querySelector('.lib-line').style.setProperty('--p', 1); l.classList.add('off'); setTimeout(() => l.remove(), 1800); wake(); } return; } if (!load) { const t = el('div'); t.innerHTML = LOADING_HTML; load = t.firstChild; document.body.append(load); } const v = clamp(+f || 0, 0, 1), i = load.querySelector('.lib-line'); i.style.setProperty('--p', v); i.setAttribute('aria-valuenow', Math.round(v * 100)); }

  root.append(mirror, live, hint, strip); paintSound(); for (const k in P) P[k].paint();
  return Object.assign(self, { open, close, setHint, setBusy, setRegions, say, wake, isOpen: () => cur, setState(s) { state = normState(s); Object.assign(memo, state.lamps); for (const k in P) P[k].paint(); paintSound(); }, destroy() { off.forEach(f => f()); clearTimeout(hideT); root.remove(); if (load) load.remove(); } });
}
