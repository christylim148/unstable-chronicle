// Reads the real episode list out of the built game (EPISODES, EP_INFO, thumbnails) for the test page's mock api. Reads only.
const { chromium } = require('playwright'); const fs = require('fs');
const menu = fs.readFileSync('/home/user/unstable/src/g7zzz_menu.js', 'utf8'), EP_INFO = eval('(' + /const EP_INFO = (\{[\s\S]*?\n\});/.exec(menu)[1] + ')');
(async () => {
  const b = await chromium.launch(), p = await b.newPage();
  await p.goto('file:///home/user/unstable/Unstable-Chronicle.html', { waitUntil: 'load', timeout: 50000 });
  const d = await p.evaluate(async EP_INFO => {
    const T = window.__T, css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules]; } catch (e) { return []; } }), pic = {};
    for (const r of css) { const m = /^\.ep\[data-ep="(\w+)"\]$/.exec(r.selectorText || ''); if (m) pic[m[1]] = r.style.getPropertyValue('--pic').trim().replace(/^url\(["']?|["']?\)$/g, ''); }
    return { eps: T.EPISODES.map(e => ({ id: e.id, tab: e.tab, title: e.title, date: EP_INFO[e.id].date, what: EP_INFO[e.id].what, col: EP_INFO[e.id].col, list: e.list.map(c => ({ id: c.id, title: c.title, desc: c.desc, parts: c.parts.length })) })), pic,
      duels: T.DUELS.map(D => ({ key: D.key, name: D.label || (T.CAST && T.CAST[D.key] || {}).name || D.key, tier: D.tier, tag: D.tag, ch: D.ch || null })) };
  }, EP_INFO);
  const dir = '/tmp/pagesdata/thumb'; fs.mkdirSync(dir, { recursive: true });
  for (const k in d.pic) { const m = /^data:image\/(\w+);base64,(.*)$/.exec(d.pic[k]); if (m) fs.writeFileSync(dir + '/' + k + '.' + (m[1] === 'jpeg' ? 'jpg' : m[1]), Buffer.from(m[2], 'base64')); }
  d.pic = Object.keys(d.pic); fs.writeFileSync('/tmp/pagesdata/game.json', JSON.stringify(d)); console.log(d.eps.length, d.pic.length, d.duels.length, d.eps.reduce((a, e) => a + e.list.length, 0));
  await b.close();
})();
