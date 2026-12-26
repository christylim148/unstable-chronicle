import sys
from PIL import Image
o,cols,w,*L=sys.argv[1:]; cols=int(cols); a=[Image.open(f'/tmp/pagesdata/shots/{f}.png').convert('RGB') for f in L]; cw=int(w)//cols; a=[i.resize((cw,int(i.size[1]*cw/i.size[0])),Image.LANCZOS) for i in a]; rows=[a[i:i+cols] for i in range(0,len(a),cols)]
W=Image.new('RGB',(cw*cols,sum(max(i.size[1] for i in r) for r in rows)),(80,80,80)); y=0
for r in rows:
    for k,i in enumerate(r): W.paste(i,(k*cw,y))
    y+=max(i.size[1] for i in r)
W.save(f'/tmp/pagesdata/shots/{o}.png'); print(W.size)
