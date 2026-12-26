import glob
from PIL import Image
F=sorted(glob.glob('/tmp/t/wfe_*.jpg')); w=440;h=250
S=Image.new('RGB',(4*w,-(-len(F)//4)*h))
for i,f in enumerate(F): S.paste(Image.open(f).convert('RGB').resize((w,h)),((i%4)*w,(i//4)*h))
S.save('/tmp/t/sh.jpg',quality=82)
