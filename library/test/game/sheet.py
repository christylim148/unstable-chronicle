import sys,glob
from PIL import Image
L=sorted(glob.glob(sys.argv[1])); w=int(sys.argv[2]) if len(sys.argv)>2 else 800; h=w*9//16; n=2 if w>=700 else 3
S=Image.new('RGB',(n*(w+5),-(-len(L)//n)*(h+5)))
for i,f in enumerate(L): S.paste(Image.open(f).convert('RGB').resize((w,h)),((i%n)*(w+5),(i//n)*(h+5)))
S.save('/tmp/t/sh.jpg',quality=82)
