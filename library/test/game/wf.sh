#!/bin/bash
# usage: wf.sh "[['id',{opts},col,row,zoom],...]" : pictures of worlds → /tmp/t/sh.jpg
cd /tmp/t; rm -f wfe_*.jpg; python3 - "$1" <<'P'
import re,sys
s=open('/tmp/t/wf7.js').read(); s=re.sub(r'(?m)^const V = .*$',lambda m:'const V = '+sys.argv[1]+';',s).replace('wf7_','wfe_'); open('/tmp/t/wfe.js','w').write(s)
P
timeout 59 node wfe.js; python3 sheet.py '/tmp/t/wfe_*.jpg' 760
