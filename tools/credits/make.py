# makes src/g8d_credits.js: the creators whose videos and characters this game retells. Channels: tools/credits/channels.json (from the links on the wiki's player pages)
import json,re,os
R=os.path.dirname(os.path.abspath(__file__))+'/../../'; V=json.load(open(R+'library/web/videos.json')); P=json.load(open(R+'library/web/people.json'))['people']; C=json.load(open(R+'tools/credits/channels.json'))
n=lambda s:re.sub(r'[^a-z0-9]','',s.lower()); PICK={'MinuteTech':'@minutetechmc'}; H={}
for k,L in C.items():
    if ':' in k or k=='Straight': continue            # an episode page; a joke link
    u=[x for x in L if k not in PICK or PICK[k] in x][0]; h=re.search(r'youtube\.com/(@[\w.-]+)',u)
    if h: H[n(k)]=(k,h.group(1))
ALIAS={'dragonmc':'dragonmc__','arachn1d':'arachn1d_','boomie':'boomie_','itsdev':'Its_Dev_','jadenman':'Jaden_MAN','venthatguy':'__venthatguy','blockfacts':'Block_Facts','yeahjaron':'Yeah_Jaron','onlyasquid':'Only_A_Squid','therealsquiddo':'TheRealSquiddo','saparata':'Saparata'}
inG={n(p['name']):p['name'] for p in P}; ch=[];rest=[]
for k,(nm,h) in H.items():
    ch.append([inG.get(k,nm),h])
for k,nm in inG.items():
    if k not in H: rest.append(nm)
# the same person under two names on the wiki
rest=[r for r in rest if n(r) not in ('meta64','underscoretai')]
ch.sort(key=lambda c:n(c[0])); rest.sort(key=n)
eps={}
for key in ('wemmbu','flamefrags'):
    for v in V[key]: eps[v['id']]=[v['yt'],v['people'][:12]]
open(R+'src/g8d_credits.js','w',encoding='utf-8').write('// made by tools/credits/make.py\nconst CREDITS = '+json.dumps(dict(ch=ch,rest=rest,yt=eps),ensure_ascii=False,separators=(',',':')).replace("\u2028",'')+';\n')
print(len(ch),len(rest),len(eps)); print(ch[:4],rest[:80])
open(R+'src/g8d_credits.js','a',encoding='utf-8').write('''const crLink = (t, u) => { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t; return a; }, crTube = h => 'https://www.youtube.com/' + h;
const crMaker = id => id.startsWith('ff') ? ['FlameFrags', '@FlameFragsMC'] : ['Wemmbu', '@wemmbumc'];
function drawCredits() {
  const top = document.getElementById('crTop'); if (!top) return;
  if (!top.firstChild) {
    for (const [n, h, t] of [['Wemmbu', '@wemmbumc', EPISODES.filter(e => !e.id.startsWith('ff')).length + ' episodes here. Watch the originals'], ['FlameFrags', '@FlameFragsMC', EPISODES.filter(e => e.id.startsWith('ff')).length + ' episodes here. Watch the originals']]) { const a = crLink('', crTube(h)), b = document.createElement('b'); b.textContent = n; a.append(b, t); top.append(a); }
    const L = document.getElementById('crList'); for (const [n, h] of CREDITS.ch) { if (n === 'Wemmbu' || n === 'FlameFrags') continue; const li = document.createElement('li'); li.append(crLink(n, crTube(h))); L.append(li); } document.getElementById('crRest').textContent = CREDITS.rest.join(', ') + ', and the hundreds of players who filled the crowds and armies.';
  }
  const E = EP(), v = CREDITS.yt[E.id]; for (const id of ['endCredit', 'chapCredit']) { const p = document.getElementById(id); p.textContent = ''; if (!v) continue; p.append('From ', crLink('\\u201c' + E.title + '\\u201d', 'https://youtu.be/' + v[0]), ' by ', crLink(crMaker(E.id)[0], crTube(crMaker(E.id)[1])), v[1].length ? ', with ' + v[1].filter(x => x !== crMaker(E.id)[0]).join(', ') + '.' : '.'); }
}
''')
