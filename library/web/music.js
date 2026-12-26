// Music for the room: a piano somewhere in the house, one piece after another with long pauses. All recordings are CC0 (see CREDITS.md).
// The files lie beside the page (music/*.mp3) and are streamed when their turn comes; if they are missing, the library simply stays without music.
export const PIECES = [['bach-goldberg-aria', 'J. S. Bach, Goldberg Variations: Aria'], ['chopin-prelude-28-13', 'F. Chopin, Prelude op. 28 no. 13'], ['bach-goldberg-13', 'J. S. Bach, Goldberg Variations: Variation 13'], ['bach-goldberg-aria-da-capo', 'J. S. Bach, Goldberg Variations: Aria da capo']];
const LEVEL = Math.pow(10, -10 / 20), PAUSE = [22, 44];                                    // the files are at -23 LUFS: about -33 in the room, a little above rain and birds
// host: { ctx(), node(), send(), audible() }: the graph of sound.js
export function createMusic(host, base = 'music/') {
  let el = null, g = null, i = 0, timer = 0, vol = 1, duck = 1, want = false, broken = 0, first = true, plain = location.protocol === 'file:', raf = 0;
  const level = () => LEVEL * vol * duck, ease = (v, tau) => { const c = host.ctx(); if (g) { const t = c.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v, t, tau); } else if (el) { clearInterval(raf); raf = setInterval(() => { const d = v - el.volume; if (Math.abs(d) < .002) { el.volume = v; clearInterval(raf); } else el.volume = Math.max(0, Math.min(1, el.volume + d * .06)); }, 60); } };
  function make() {
    if (el) return; el = new Audio(); el.preload = 'none'; el.addEventListener('ended', () => { i = (i + 1) % PIECES.length; el.src = base + PIECES[i][0] + '.mp3'; rest(PAUSE[0] + Math.random() * (PAUSE[1] - PAUSE[0])); }); el.addEventListener('error', () => { if (++broken < 4) { i = (i + 1) % PIECES.length; el.src = base + PIECES[i][0] + '.mp3'; rest(8); } }); el.addEventListener('playing', () => { broken = 0; }); el.src = base + PIECES[0][0] + '.mp3';
    if (!plain) try { const c = host.ctx(), s = c.createMediaElementSource(el), w = c.createGain(); g = c.createGain(); g.gain.value = 0; w.gain.value = .22; s.connect(g); g.connect(host.node()); g.connect(w); w.connect(host.send()); } catch (e) { g = null; plain = true; } if (plain) el.volume = 0;
  }
  const rest = s => { clearTimeout(timer); timer = setTimeout(start, s * 1000); };
  function start() { timer = 0; if (!want || broken > 3) return; make(); const p = el.play(); ease(level(), first ? 2.2 : .7); first = false; if (p && p.catch) p.catch(() => { if (want) rest(6); }); }
  function halt() { clearTimeout(timer); timer = 0; if (!el || el.paused) return; ease(0, .35); setTimeout(() => { if (!want && el) el.pause(); }, 1300); }
  return {
    // called at every change of state: may it play, and how loud (1 = default)
    set(on, v) { vol = v; const w = !!on && v > .01; if (w === want) { if (w && el && !el.paused) ease(level(), .4); return; } want = w; if (w) { if (el && !el.paused) ease(level(), .5); else rest(first ? 3.5 : 1.2); } else halt(); },
    duck(d) { if (Math.abs(d - duck) < .02) return; duck = d; if (want && el && !el.paused) ease(level(), .9); },
    destroy() { want = false; halt(); }, get now() { return el && !el.paused ? PIECES[i][1] : null; }, get el() { return el; }
  };
}
