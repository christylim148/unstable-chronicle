import sys,urllib.request
# fr.py NN prefix videoid
d=f'/home/user/unstable/flame/ref/{sys.argv[1]}/{sys.argv[2]}'
for k,f in (('thumb','maxresdefault'),('25','maxres1'),('50','maxres2'),('75','maxres3')):
    b=urllib.request.urlopen(urllib.request.Request(f'https://i.ytimg.com/vi/{sys.argv[3]}/{f}.jpg',headers={'User-Agent':'Mozilla/5.0 (compatible; research script)'}),timeout=20).read(); open(f'{d}_{k}.jpg','wb').write(b)
