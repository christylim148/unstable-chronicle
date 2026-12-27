// live site: a phone (touch) opens the room, a PC joins; pictures of each step, a short fight, then rematch and leaving
const { chromium, devices } = require('playwright'); (async () => {
  const BR = await Promise.all([0, 1].map(() => chromium.launch({ args: ['--enable-features=WebRtcHideLocalIpsWithMdns'] }))), errs = [];
  const mk = async (b, n, o) => { const p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(30000); p.on('pageerror', e => errs.push(n + ': ' + e.message)); await p.goto(process.argv[2] || 'https://uustorymode2d.netlify.app/'); await p.waitForSelector('#pick:not([hidden])'); await p.screenshot({ path: '/tmp/t/lp_' + n + '_pick.png' }); await p.click('.pk.s'); await p.waitForFunction(() => window.__G && __G.mode === 'menu'); await p.waitForTimeout(400); await p.screenshot({ path: '/tmp/t/lp_' + n + '_menu.png' }); await p.click('#title [data-act="friend"]'); await p.fill('#mpName', n); return p; };
  const ph = Object.assign({}, devices['iPhone 13 landscape']); delete ph.defaultBrowserType;
  const [A, B] = await Promise.all([mk(BR[0], 'Phone', ph), mk(BR[1], 'PC', { viewport: { width: 1280, height: 720 } })]);
  const btn = (p, t) => p.locator('#mpBox button', { hasText: t }).first().click();
  await A.screenshot({ path: '/tmp/t/lp_Phone_friend.png' });
  await btn(A, 'Open a room'); await A.waitForSelector('.mpcode'); await A.screenshot({ path: '/tmp/t/lp_Phone_code.png' });
  await B.fill('#mpCode', await A.innerText('.mpcode')); const t = Date.now(); await btn(B, 'Join');
  await Promise.all([A, B].map(p => p.waitForSelector('#mpReady'))); console.log('connected after', Date.now() - t, 'ms');
  await A.waitForTimeout(500); await Promise.all([A.screenshot({ path: '/tmp/t/lp_Phone_lobby.png' }), B.screenshot({ path: '/tmp/t/lp_PC_lobby.png' })]);
  await btn(A, 'Ready'); await A.waitForTimeout(400); await btn(B, 'Ready');
  await Promise.all([A, B].map(p => p.waitForFunction(() => __G.mode === 'duel' && __G.match.phase === 'fight')));
  await B.keyboard.down('d'); await B.waitForTimeout(1500); await B.keyboard.up('d'); await Promise.all([A.screenshot({ path: '/tmp/t/lp_Phone_fight.png' }), B.screenshot({ path: '/tmp/t/lp_PC_fight.png' })]);
  await B.evaluate(() => __T.vsLeave()); await A.waitForTimeout(2000); await A.screenshot({ path: '/tmp/t/lp_Phone_left.png' });
  console.log('errors', errs); await Promise.all(BR.map(b => b.close()));
})().catch(e => { console.log('FAIL', e.message.slice(0, 400)); process.exit(1); });
