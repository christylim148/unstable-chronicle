# look.sh out mode seed "[[t,{cam}],...]" [w h cols]
cd /tmp/duel; NODE_PATH=/tmp/lib/web/node_modules /tmp/lib/web/node_modules/.bin/esbuild ${LOOK:-look.js} --bundle --format=iife --outfile=www/look.js --log-level=warning || exit 1
cat > lk.js <<'J'
const { chromium } = require('playwright'), fs = require('fs'); (async () => { const [out, mode, seed, L, w = 760, h = 520, cols = 2] = process.argv.slice(2); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('console', m => console.log('>', m.text().slice(0, 900))); p.on('pageerror', e => console.log('!!', e.message.slice(0, 500))); await p.setContent('<body style="margin:0"></body>'); await p.addScriptTag({ path: '/tmp/duel/www/look.js' }); await p.evaluate(([w, h, m, s]) => window.go(w, h, m, s), [+w, +h, mode, +seed]); const V = eval(L); let i = 0; for (const [t, c] of V) { console.log(t, JSON.stringify(await p.evaluate(([t, c]) => window.shot(t, c || {}), [t, c]))); await p.screenshot({ path: `/tmp/duel/www/s${i++}.png` }); } await b.close(); require('child_process').execFileSync('python3', ['-I', '-c', `
from PIL import Image
n=${V.length};c=${cols};F=[Image.open('/tmp/duel/www/s%d.png'%i).convert('RGB') for i in range(n)];w,h=F[0].size
S=Image.new('RGB',(c*w,-(-n//c)*h))
[S.paste(f,((i%c)*w,(i//c)*h)) for i,f in enumerate(F)]
S.save('${out}',quality=88)`]); })();
J
timeout 170 node lk.js "$@"
