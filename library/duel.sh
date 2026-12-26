# the duel as one page: site/duel/index.html (three.js comes from a CDN)
cd /home/user/unstable/library/web/duel && ES=/tmp/lib/web/node_modules/.bin/esbuild; mkdir -p ../../../site/duel
NODE_PATH=/tmp/lib/web/node_modules $ES app.js --bundle --format=esm --external:three --external:three/addons/* --charset=utf8 --outfile=/tmp/duel/app.bundle.js --log-level=warning || exit 1
python3 -I - <<'P'
h=open('/home/user/unstable/library/web/duel/page.html',encoding='utf8').read(); a=open('/tmp/duel/app.bundle.js',encoding='utf8').read().replace('</script','<\\/script'); open('/home/user/unstable/site/duel/index.html','w',encoding='utf8').write(h.replace('/*APP*/',lambda m:a) if False else h.split('/*APP*/')[0]+'\n'+a+h.split('/*APP*/')[1]); print('duel page',len(a)//1024,'KB')
P
