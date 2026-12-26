"""armor sets (facts from the item tables of the Unstable Universe wiki) and the textures for the armor stands -> web/armor.js"""
import json, re, base64, io, os
from PIL import Image
T = '/tmp/mc_tex/textures/'; P = json.load(open('/tmp/people/wiki/pages.json')); M = dict(rs='redstone', re='redstone', r='redstone', d='diamond', g='gold', c='copper', l='lapis', a='amethyst', q='quartz', i='iron', e='emerald', n='netherite', rn='resin')
PAT = 'bolt coast dune eye flow host raiser rib sentry shaper silence snout spire tide vex ward wayfinder wild'.split(); PAL = 'amethyst copper copper_darker diamond diamond_darker emerald gold gold_darker iron iron_darker lapis netherite netherite_darker quartz redstone resin'.split()
MAT = dict(netherite='netherite', diamond='diamond', iron='iron', golden='gold', gold='gold', chainmail='chainmail', leather='leather', copper='copper', turtle='turtle_scute'); KIND = ['helmet', 'chestplate', 'leggings', 'boots']; key = lambda s: re.sub(r'[^a-z0-9]', '', s.lower()); sets = {}; bad = set()
for name, v in P.items():
    who, _, sub = name.partition('/')
    if sub not in ('', 'Items'): continue
    t = v['text'] if isinstance(v, dict) else v
    for g in re.split(r'\{\{\s*(?:GUI|gui|Gui)', t)[1:]:
        g = re.split(r'\n\s*\}\}|\}\}\s*\}\}', g + '\n}}')[0] + '}}'
        ti = re.search(r'\|title\s*=\s*(.*)', g); S = {}; other = []
        for m in re.finditer(r'\|\s*[a-z]\d+\s*=\s*\{\{ii\|(.*?)\}\}', g):
            f = dict(x.split('=', 1) for x in m.group(1).split('|') if '=' in x); f = {a.strip(): b.strip() for a, b in f.items()}; it = f.get('item', ''); w = it.lower().split()
            if w and w[-1] in KIND and w[0] in MAT:
                tr = re.findall('|'.join(PAT), f.get('trim', '').lower()); mm = (f.get('m') or f.get('material') or '').lower(); mm = M.get(mm, mm); k = KIND.index(w[-1])
                if tr and mm not in PAL: bad.add((name, f.get('trim'), mm)); tr = []
                n = re.sub(r"<.*?>|\[\[|\]\]|'''?|\(×\d\)", '', f.get('1', '')).strip()
                if k not in S: S[k] = [MAT[w[0]], tr[0] if tr else None, mm if tr else None, n if n and n.lower() != it.lower() else None] + ([tr[1]] if len(tr) > 1 else [])
            elif it: other.append(it)
        if not S or not any(S[k][0] for k in S): continue
        ti = re.sub(r"\[\[(?:[^\]|]*\|)?([^\]]*)\]\]|'''?|<.*?>|\{\{.*?\}\}", r'\1', ti.group(1)).strip() if ti else ''; ti = ti.replace('}', '').strip(); e = dict(t=ti, p=[S.get(k) for k in range(4)], o=list(dict.fromkeys(other))[:6]); L = sets.setdefault(key(who), [])
        if not any(q['p'] == e['p'] for q in L): L.append(e)
for k in sets: sets[k].sort(key=lambda e: -sum(1 for x in e['p'] if x and x[1]) if False else 0)
sets = {k: [e for e in L if any(x and x[1] for x in e['p'])] + [e for e in L if not any(x and x[1] for x in e['p'])] for k, L in sets.items()}
def uri(f):
    im = Image.open(T + f + '.png').convert('RGBA'); b = io.BytesIO(); im.save(b, 'PNG', optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
tex = {'stand': uri('entity/armorstand/armorstand')}
for m in sorted(set(MAT.values())):
    for a, d in (('a', 'humanoid'), ('b', 'humanoid_leggings')):
        try: tex[m + '_' + a] = uri(f'entity/equipment/{d}/{m}')
        except FileNotFoundError: pass
for p in PAT: tex['t_' + p + '_a'] = uri('trims/entity/humanoid/' + p); tex['t_' + p + '_b'] = uri('trims/entity/humanoid_leggings/' + p)
used = {(p[0], n) for L in sets.values() for e in L for n, p in enumerate(e['p']) if p}
for m, n in sorted(used):
    f = 'item/' + dict(gold='golden', turtle_scute='turtle').get(m, m) + '_' + KIND[n]
    if os.path.exists(T + f + '.png'): tex[f'i_{m}_{n}'] = uri(f)
for n, k in enumerate(KIND): tex[f'it_{n}'] = uri(f'trims/items/{k}_trim')
strip = lambda f: [list(Image.open(T + f + '.png').convert('RGB').getpixel((i, 0))) for i in range(8)]
s = '// made by library/armor.py. Sets: facts from the Unstable Universe wiki (CC BY-SA). Textures: Minecraft, (c) Mojang.\nexport const SETS = ' + json.dumps(sets, separators=(',', ':')) + ';\nexport const PAL = ' + json.dumps({p: strip('palettes/trim/' + p) for p in PAL}, separators=(',', ':')) + ', BASE = ' + json.dumps(strip('palettes/trim_base')) + ';\nexport const TEX = ' + json.dumps(tex, separators=(',', ':')) + ';\n'
open('web/armor.js', 'w').write(s); print(len(sets), 'people', sum(map(len, sets.values())), 'sets', len(s) // 1024, 'KB', 'unknown', list(bad)[:12]); print({k: [e['t'] for e in L] for k, L in list(sets.items())[:12]}); pp = json.load(open('web/people.json'))['people']; print([(p['name'], len(sets.get(key(p['name']), []))) for p in pp], len(sets.get('wemmbu', [])), len(sets.get('flamefrags', [])))
