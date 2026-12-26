from PIL import Image
S=Image.new('RGB',(1280*1,7*175))
for i,n in enumerate(range(1,22)): S.paste(Image.open('/tmp/t/cov_ff%d.png'%n).convert('RGB').resize((426,173)),(i%3*426,i//3*175))
S.save('/tmp/t/sh.jpg')
