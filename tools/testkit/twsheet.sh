# twsheet.sh "1,2,.." out.png : builds nothing, takes the halls and glues them
cd /tmp/t; timeout 110 node twfloors.js /tmp/q/tw "$1" ${3:-} ; python3 - "$1" "$2" <<'P'
import sys
from PIL import Image
L=['/tmp/q/tw/f%02d_%s.png'%(int(i),k) for i in sys.argv[1].split(',') for k in ['hall']]
ims=[Image.open(p).convert('RGB') for p in L]; w,h=ims[0].size
S=Image.new('RGB',(w*2,h*((len(ims)+1)//2)))
for i,m in enumerate(ims): S.paste(m,((i%2)*w,(i//2)*h))
S.resize((S.width*3//4,S.height*3//4),Image.LANCZOS).save(sys.argv[2])
P
