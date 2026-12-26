import json,urllib.request,urllib.parse,sys
B=sys.argv[1]; L=[]; c={}
while True:
    q=dict(action='query',format='json',list='allimages',ailimit='500',aiprop='url|size|timestamp',**c)
    r=urllib.request.Request(B+'?'+urllib.parse.urlencode(q),headers={'User-Agent':'Mozilla/5.0 (compatible; research script)'})
    d=json.load(urllib.request.urlopen(r,timeout=40)); L+=d['query']['allimages']; c=d.get('continue')
    if not c: break
json.dump(L,open('/tmp/b71/images.json','w')); print(len(L)); W=[x for x in L if x['width']>=700 and x['width']>x['height']*1.2]
print(len(W)); print(' | '.join(x['name'] for x in W))
