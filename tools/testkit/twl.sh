# library only: bundle, put into the built page (much faster than the whole build), pictures
cd /home/user/unstable/library && NODE_PATH=/tmp/lib/web/node_modules /tmp/lib/web/node_modules/.bin/esbuild web/entry.js --bundle --minify --format=iife --loader:.css=text --target=safari16 --outfile=dist/library.js --log-level=warning && ls -la dist/library.js
python3 - <<'P'
import re
p='/home/user/unstable/dist/index.html'; s=open(p,encoding='utf-8').read(); j=open('/home/user/unstable/library/dist/library.js',encoding='utf-8').read().replace('</script','<\\/script')
k=s.find('window.__UL='); assert k>0; a=s.rfind('<script>',0,k)+8; b=s.find('</script',k); print('old',b-a,'new',len(j)); s=s[:a]+j+s[b:]; open('/tmp/q/libtest.html','w',encoding='utf-8').write(s)
P
