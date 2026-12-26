# build the development page into /tmp/lib/dev
cd /home/user/unstable/library; D=/tmp/lib/dev; mkdir -p $D/a
[ "$1" = a ] && { python3 assets.py light >/dev/null; cp /tmp/lib/out/room.json /tmp/lib/out/room.bin /tmp/lib/out/lm.json $D/a/; python3 -I -c "
import os,json,sys
from PIL import Image
d='$D/a/'; L=[]
for f in sorted(os.listdir(d)):
    if f.endswith('.webp'): im=Image.open(d+f); L.append([f, im.mode=='RGBA'])
json.dump(dict(tex=L),open(d+'manifest.json','w')); print(len(L),'textures',sum(os.path.getsize(d+f) for f in os.listdir(d))//1024,'KB')"; }
NODE_PATH=/tmp/lib/web/node_modules /tmp/lib/web/node_modules/.bin/esbuild web/view.js --bundle --format=iife --outfile=$D/view.js --log-level=warning
echo '<!doctype html><meta charset=utf-8><body style="margin:0;background:#000"><script src="view.js"></script>' > $D/view.html
NODE_PATH=/tmp/lib/web/node_modules /tmp/lib/web/node_modules/.bin/esbuild web/devlib.js --bundle --format=iife --loader:.css=text --outfile=$D/lib.js --log-level=warning
echo '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><body style="margin:0;background:#17110c"><script src="lib.js"></script>' > $D/lib.html
