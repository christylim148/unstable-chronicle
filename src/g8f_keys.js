// ===== MENUS WITHOUT A MOUSE =====
// Tab goes to the next button, Shift+Tab to the one before, the arrow keys to the one that lies in that direction, Enter or Space presses it. It never leaves the page that is open.
// In the 3D library the arrows walk, so there only Tab moves through the buttons.
const KM = { on: false, last: new Map(), sel: 'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea,[tabindex="0"]' };
function kmScope() {
  if (playing() || G.mode === 'boot' && !document.querySelector('#pick:not([hidden])')) return null; const pk = document.getElementById('pick'); if (pk && !pk.hidden) return pk;
  if (overlayStack.length) return document.getElementById(overlayStack[overlayStack.length - 1]); return LIB.on ? document.querySelector('.lib-root') : null;
}
const kmSeen = e => { const r = e.getClientRects(); if (!r.length || e.tabIndex < 0 && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(e.tagName) || e.closest('[hidden],[inert],[aria-hidden="true"]')) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.pointerEvents !== 'none' && +s.opacity > 0.02; };
const kmList = S => [...S.querySelectorAll(KM.sel)].filter(kmSeen);
function kmGo(e) { if (!e) return; KM.on = true; document.body.classList.add('kbd'); e.focus(); e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); SFX.play('click', { vol: .22, rate: 1.25 }); }
// where to begin on a page: its main button, else the first one
const kmFirst = (S, L) => L.find(e => e.classList.contains('primary') || e.closest('.lib-start')) || L[0];
// the nearest one in a direction. What lies in the same row or column counts more than what is only near
function kmToward(L, from, dx, dy) {
  const a = from.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = null, bs = 1e9; for (const e of L) { if (e === from) continue; const b = e.getBoundingClientRect(), x = clamp(ax, b.left, b.right), y = clamp(ay, b.top, b.bottom), along = dx ? dx > 0 ? b.left - a.right : a.left - b.right : dy > 0 ? b.top - a.bottom : a.top - b.bottom; if (along < -4) continue; const off = dx ? Math.abs(y - ay) - a.height / 2 : Math.abs(x - ax) - a.width / 2, s = Math.max(0, along) + Math.max(0, off) * 3 + (dx ? Math.abs(b.top + b.height / 2 - ay) : Math.abs(b.left + b.width / 2 - ax)) * .12; if (s < bs) { bs = s; best = e; } } return best;
}
window.addEventListener('keydown', e => {
  if (rebinding || e.ctrlKey || e.metaKey || e.altKey) return; const tab = e.key === 'Tab', ar = /^Arrow/.test(e.key); if (!tab && !ar && !['Enter', ' ', 'Escape'].includes(e.key)) return; const S = kmScope(); if (!S) return; const act = document.activeElement, inside = act && act !== document.body && S.contains(act);
  if (!tab && !ar && e.key !== 'Escape' && inside && act.tagName === 'BUTTON' && !/^(Done|Back|Close|Cancel|Got it|Main menu)$/.test(act.textContent.trim())) KM.last.set(kmPage(S), kmName(act));
  if (!tab && !ar) { if (KM.on && !e.repeat) for (const ms of [70, 420]) setTimeout(kmAfter, ms); return; }   // a new page may have opened: go on from its first button
  if (ar) { if (S.classList.contains('lib-root')) return; if (inside && (act.tagName === 'SELECT' || act.tagName === 'TEXTAREA' || act.getAttribute('role') === 'slider' || act.type === 'range' && /Left|Right/.test(e.key) || act.tagName === 'INPUT' && act.type !== 'range' && act.type !== 'checkbox' && /Left|Right/.test(e.key))) return; }
  const L = kmList(S); if (!L.length) return; e.preventDefault(); e.stopImmediatePropagation(); const i = inside ? L.indexOf(act) : -1;
  if (i < 0) { kmGo(e.shiftKey && tab ? L[L.length - 1] : kmFirst(S, L)); return; } if (tab) { kmGo(L[(i + (e.shiftKey ? L.length - 1 : 1)) % L.length]); return; }
  const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) kmGo(kmToward(L, act, d[0], d[1]));
}, true);
// what a page and a button are called: pages are painted anew, so only the name stays the same
const kmPage = S => S.id + '|' + ((S.querySelector('h2') || {}).textContent || ''), kmName = e => (e.id || e.textContent || '').trim();
function kmAfter() {
  const S = KM.on && kmScope(), a = document.activeElement; if (!S || S.classList.contains('lib-root')) return; const L = kmList(S), k = kmPage(S), w = KM.last.get(k), first = kmFirst(S, L), on = a && a !== document.body && S.contains(a) && kmSeen(a); if (on && !(w && a === first)) return;
  const e = w && L.find(q => kmName(q) === w) || first; if (w && a !== e) KM.last.delete(k);   // back again: on the button you left from
  if (e) { document.body.classList.add('kbd'); e.focus({ preventScroll: !w }); }
}
// as soon as the mouse or a finger is used the frame goes away again
for (const ev of ['pointerdown', 'pointermove']) window.addEventListener(ev, e => { if (!KM.on || ev === 'pointermove' && Math.abs(e.movementX) + Math.abs(e.movementY) < 3) return; KM.on = false; document.body.classList.remove('kbd'); }, { passive: true, capture: true });
