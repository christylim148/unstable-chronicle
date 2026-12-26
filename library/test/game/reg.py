# reg.py : registers an episode. reads a json: n, date, what, col, ac, icons, big, logo, acc, t1,t2, light, credits(list), ending, pic, crop
import json,sys
from PIL import Image
d=json.load(open(sys.argv[1])); i='ff%d'%d['n']; R='/home/user/unstable/'
p=R+'src/g7zzz_menu.js'; s=open(p).read(); assert "  %s: { date"%i not in s
s=s.replace("const EP_INFO = {\n","const EP_INFO = {\n  %s: { date: %s, what: %s, col: %s, ac: '%s' },\n"%(i,json.dumps(d['date']),json.dumps(d['what']),json.dumps(d['col']),d['ac']),1)
s=s.replace("const CH_ICON = {\n","const CH_ICON = {\n  "+', '.join("%s: '%s'"%kv for kv in d['icons'].items())+",\n",1)
s=s.replace("const CH_BIG = {","const CH_BIG = { "+' '.join("%s: 1,"%k for k in d['big']),1)
s=s.replace("const LOGO_B = {\n","const LOGO_B = {\n  %s: %s,\n"%(i,d['logo']),1); open(p,'w').write(s)
p=R+'build.py'; s=open(p).read(); s=s.replace("ACC = {","ACC = {'%s': (%s), "%(i,d['acc']),1); open(p,'w').write(s)
p=R+'src/template.html'; s=open(p).read(); o='ff%d'%(d['n']-1)
s=s.replace('html[data-ep="%s"]{'%o,'html[data-ep="%s"]{--ac:%s;--t1:%s;--t2:%s}\nhtml[data-ep="%s"]{'%(i,d['ac'],d['t1'],d['t2'],o),1)
s=s.replace('html[data-theme="light"][data-ep="%s"]{'%o,'html[data-theme="light"][data-ep="%s"]{--ac:%s}html[data-theme="light"][data-ep="%s"]{'%(i,d['light'],o),1)
k='  <div data-ep="%s">'%o; j=s.index(k); s=s[:j]+'  <div data-ep="%s">\n'%i+''.join('  <p>%s</p>\n'%c for c in d['credits'])+'  </div>\n'+s[j:]
s=s.replace("  <p>The next FlameFrags episodes are being written.</p>\n","",1)
j=s.rindex(k); s=s[:j]+'  <div data-ep="%s">\n  <p>%s</p>\n  <p>The next FlameFrags episodes are being written.</p>\n  </div>\n'%(i,d['ending'])+s[j:]; open(p,'w').write(s)
Image.open(d['pic']).convert('RGB').crop(tuple(d['crop'])).resize((640,260),Image.LANCZOS).save(R+'assets/ui/%s.jpg'%i,quality=84)
