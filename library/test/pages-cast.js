const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(), pg = await b.newPage(); await pg.goto('file:///tmp/pagesdata/probe.html'); await pg.waitForFunction(() => window.__G && window.__G.mode === 'menu', null, { timeout: 40000 });
  fs.writeFileSync('/tmp/pagesdata/cast.json', JSON.stringify(await pg.evaluate(() => Object.fromEntries(Object.entries(__P.CAST).map(([k, c]) => [k, { name: c.name, skin: c.skin }]))))); await b.close(); })();
