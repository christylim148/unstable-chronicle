# usage: sheet.py out.jpg cols w files...
import sys
from PIL import Image,ImageDraw
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); fs=sys.argv[4:]
T=[]
for f in fs:
    try:
        im=Image.open(f).convert('RGBA'); bg=Image.new('RGBA',im.size,(120,120,130,255)); bg.alpha_composite(im); im=bg.convert('RGB')
    except Exception as e: print(f,e); continue
    h=int(im.height*w/im.width); 
    if h>w: im=im.resize((int(im.width*w/im.height),w)); 
    else: im=im.resize((w,h))
    T.append((f.rsplit('/',1)[-1],im))
rows=[T[i:i+c] for i in range(0,len(T),c)]; H=sum(max(i.height for _,i in r)+16 for r in rows)
S=Image.new('RGB',(c*(w+4),H),(30,30,34)); d=ImageDraw.Draw(S); y=0
for r in rows:
    for k,(n,i) in enumerate(r): S.paste(i,(k*(w+4),y+14)); d.text((k*(w+4)+3,y+1),n,fill=(255,255,120))
    y+=max(i.height for _,i in r)+16
S.save(o,quality=88); print(S.size)
