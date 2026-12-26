import os,urllib.request,time
V={16:'_cyb2yKhKt4',17:'rDMwg4wtbjs',18:'YCxuX6G7FcA',19:'zCqJWe1dczo',20:'IfLcuflwJVc',21:'_486dPklBLU',22:'GbOiO6aNz5A',23:'Wcgk8gEV334',24:'D7hmj_cT-Qk',25:'AjhaNdGsoFE'}
for n,v in V.items():
    d=f'/home/user/unstable/flame/ref/{n}'; os.makedirs(d,exist_ok=True)
    for k,f in (('thumb','maxresdefault'),('25','maxres1'),('50','maxres2'),('75','maxres3')):
        p=f'{d}/frame_{k}.jpg'
        if os.path.exists(p): continue
        for g in (f,{'maxresdefault':'hqdefault','maxres1':'hq1','maxres2':'hq2','maxres3':'hq3'}[f]):
            try:
                b=urllib.request.urlopen(urllib.request.Request(f'https://i.ytimg.com/vi/{v}/{g}.jpg',headers={'User-Agent':'Mozilla/5.0 (compatible; research script)'}),timeout=20).read()
                open(p,'wb').write(b); print(n,k,g,len(b)); break
            except Exception as e: print(n,k,g,e)
        time.sleep(.2)
