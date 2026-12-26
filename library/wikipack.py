"""wiki pictures -> library/dist/w/<key>_<n>.webp"""
import json, os
from PIL import Image
J = json.load(open('/tmp/wikipics/got.json')); O = '/home/user/unstable/library/dist/w/'; os.makedirs(O, exist_ok=True); [os.remove(O + f) for f in os.listdir(O)]; n = 0
for k, L in J.items():
    for i, x in enumerate(L):
        im = Image.open(x[1]); im = im.convert('RGBA'); clear = im.getextrema()[3][0] < 250; a = im.getchannel('A').getbbox()
        if clear and a: im = im.crop(a)
        if k == 'place:cindercrest': g = im.convert('L').point(lambda v: 255 if v > 14 else 0).getbbox(); im = im.crop((g[0], 0, g[2], im.height))
        im.thumbnail((620, 760) if clear else (900, 900), Image.LANCZOS); (im if clear else im.convert('RGB')).save(O + k.replace(':', '__') + f'_{i}.webp', quality=82 if clear else 70, method=6); n += 1
print(n, sum(os.path.getsize(O + f) for f in os.listdir(O)) // 1024, 'KB')
