# the duel roster: one entry per person of the episodes -> src/g7zz_duels2.js
# input: /tmp/t/roster.json (every cast entry, roster.py), /tmp/t/cap_*.json (what they really wear in the parts, capture.js), library/web/people.json (wiki)
import json, re, sys
from collections import defaultdict, Counter
ROOT = '/home/user/unstable/'
T = ['lt5', 'ht5', 'lt4', 'ht4', 'lt3', 'ht3', 'lt2', 'ht2', 'lt1', 'ht1']
cast = json.load(open('/tmp/t/roster.json')); dump = json.load(open('/tmp/t/cast.json')); mats = json.load(open('/tmp/t/mats.json'))
people = {p['name'].lower(): p for p in json.load(open(ROOT + 'library/web/people.json'))['people']}
for a, b in {'_kenadian_': 'kenadian', 'horace_altman': 'horace altman', 'roshambogames': 'roshambogames', 'tai_': '_tai', 'clayandrew_': 'clayandrew_81', 'banec0untry': 'banecountry', 'the_oroboros': 'the_oroboros'}.items():
    if b in people: people[a] = people[b]
part = {}   # 'ep3 0.1' -> chapter id
for e, cs in dump['eps']:
    for i, c in enumerate(cs): part[(e, i)] = c
order = {c: k for k, c in enumerate(c for e, cs in dump['eps'] for c in cs)}
# ---------- what is seen in the parts ----------
SAME = {'saparata': 'Saparata', 'Dione4k': 'Dione4K', 'Nezoshoki': 'nezoshoki', 'The_CodMaster14': 'The_Codmaster14', 'Tai': 'Tai_', 'DaFraDo': 'DaFroDo', 'Flbthp': 'Wraith'}
seen = defaultdict(list)
for k in range(3):
    for s, (n, w) in json.load(open('/tmp/t/cap_%d.json' % k)).items():
        a = s.split('\t'); e, cp = w.split(); seen[SAME.get(a[0], a[0])].append((n, part[(e, int(cp.split('.')[0]))], a[1:]))
casts = defaultdict(list)
for k, c in cast.items():
    if c.get('name'): casts[SAME.get(c['name'], c['name'])].append(c)
stand = re.compile(r'^(V[a-z]+_ep70|default_\w+|Blank_\w+|bandit_\w+|zombie|creeper|null)$')
DIA = {'inv70', 'boo70', 'tra70', 'trb70', 'gua70', 'mis29', 'van31', 'tox03', 'fal36', 'the05', 'ffd', 'ftb', 'ffy', 'ffm', 'john', 'diamond'}
IRON = {'iron', 'gold', 'chainmail', 'fta'}; BARE = {'leather', 'lea10', 'lea92', 'none'}
# ---------- not for a duel: mobs, shopkeepers, crowds ----------
NOT = set('''Armor stand|armor stand|Announcer|another civilian|Assassin|Banker|Bartender|Bogged|Breeze|Cart dude|Cartographer|Cave dweller|Citizen|Citizen of Canary|Contestant|Creaking|Creeper|dummy|Elder Guardian|Enderman|Farmer of Limbo|Ferrari Motorist|Frog|Frogger|Good VC|Guide|Guy in iron|Herder|Husk|Iron Golem|Island owner|Island owner too|LAW recruiter|LAW scout|Loud warrior|Magma cube|Man on a plate|Mayor|Merchant|Mountain friend|Mountain leader|Nether seller|one of his men|one of the seven|Passer-by|Phantom|Pillager|Player|Prisoner|Quiet Life|Red Cook|Redstoner|Rich player|Robber|Runner|Scavenger|Shopper|somebody|Somebody|Somebody who is not here|Stallholder|Thief|Theo\u2019s dummy|Townsman|Trader|Traveller|Villager|Villager one|Villager two|Village leader|Vindicator|Witch|XP dealer|Zombie|Vex|Drowned|Slime|Ravager|Some player|Top best killer|His teammate|Gate guard|Guard in the wall|Neighbor|Oat|Mimi|Pip|Second in command|Invisible player|Invisible spy|Invisible man|Canary scout|Swiftness user|Strength user|Poison user|Harming user|Another islander|Islander|Sad warrior|Ashen|Horse|Agent 22|Chunk|Danny|Rice|Strawberry|Velvet|Luca|Wemmbu|Wraith|Cinderrest|Fort soldier|Theondale guard|Royal guard|BAT member|a finalist|Cart bandit|Flowtives\u2019s friend|Flowtives's friend|Number 4|Skull Hound|Student|Trapper|Toxic player|Spoke\u2019s goon|Ultra Knight|Vanguard|Warrior|Follower|Resistance|Lawman|LAWman|Cindercrest soldier|Mist citizen|Clown guard|Clown\u2019s guard|Invisible Knight|Tomb Hunter|VEN0M\u2019s guard|Mountain bandit|Elite of Canary|Elite guard|King\u2019s soldier|Guard of Cindercrest|Guard of ClownPierce|Guard of Polaris|City guard|Untrimmed player|Copper trim|Gold trim|Diamond trim|Iron trim|Pirate|Bandit|NULL|WarmRiver2008|BountyHarvest25|Gunter_____|invis guy|qCxsh|Trevor|TarnishedNeptune x'''.split('|'))
HAVE = {'eggchan', 'Flowtives', 'MinuteTech', 'Jaden_MAN', 'Firestar2008', 'Serpentbound333', 'CookieBunsquat', 'Nitenly', 'SpokeIsHere', 'ManePear', 'FlameFrags', 'Spongs', 'Pangi', 'Arcn', 'loppezz', 'TheobaldTheBird', 'Leow0ok', 'SargeLAW', 'TheG0DofWar'}   # in g7zz_duels.js
# ---------- by hand: t tier, w weapon, m armor, s shield, h what they hold, n the name of their weapon, W cobwebs ----------
C = {
 'Agyl': dict(t='ht1', w='dive', n='a mace that burns'), 'TheM0RTIS': dict(t='ht1', w='mace'), '____W____': dict(t='ht1', w='mace'), 'Swight': dict(t='ht1', w='sword', m='netherite', s='x:shieldlaw'),
 'ItzRealMe': dict(t='ht1', w='swap'), 'Mistrul': dict(t='ht1', w='swap'), 'antaggg': dict(t='ht1', w='sword', W=1), 'AJTHEBOLD': dict(t='ht1', w='sword', m='netherite'), 'ShoeBilly_': dict(t='lt1', w='dive'),
 'Purpled': dict(t='lt1', w='sword'), 'ClownPierce': dict(t='lt1', w='swap', W=1, s='x:shieldcl', m='clownset'), 'LettuceK': dict(t='ht2', w='dive', n='the mace Executioner', m='let65'), 'WyLL': dict(t='lt2', w='sword', W=1, m='wyll42', s='x:shield'),
 'yungyx': dict(t='ht2', w='spear', s=None), 'arachn1d_': dict(t='ht2', w='spear', n='Windscourge', s=None), 'Lakerek': dict(t='ht2', w='sword', m='netherite'), 'InfamousJJ': dict(t='ht2', w='sword', m='netherite'), 'Straight': dict(t='ht2', w='sword'),
 'FerreMC': dict(t='ht2', w='swap', n='a mace and the sword Gladius Ferreus'), 'conexion': dict(t='lt2', w='mace', n='the mace Crucible', s=None), 'JamatoP': dict(t='ht2', w='sword', m='our97'), 'PrinceZam': dict(t='lt2', w='sword', m='zamset', s='x:shield'),
 'ParrotX2': dict(t='lt2', w='mace', m='netherite', s=None), 'Mapicc': dict(t='lt2', w='sword', m='mapset', s='x:shield'), 'Fantst': dict(t='ht3', w='mace', m='silence6', s=None, W=1), 'Lomedy': dict(t='ht3', w='mace', n='the mace Incinerator', m='netherite', s=None),
 'VEN0M': dict(t='lt2', w='mace', s=None), 'Boosfer': dict(t='ht3', w='mace', m='boo70', s=None), 'LeaderCanary': dict(t='ht3', w='mace', m='can37', s=None), 'Smokebomb_': dict(t='ht2', w='cart', m='smo36', s=None), 'Saparata': dict(t='ht2', w='dive', m='sap31', s=None),
 'FreyaTheWise': dict(t='ht2', w='mace', s=None), 'ivoryc63': dict(t='ht3', w='mace', s=None), '__venthatguy': dict(t='ht3', w='dive', m='netherite', n='a mace, from the sky'), '_GrassyCote987x_': dict(t='ht3', w='dive', m='netherite'), 'Voidment505': dict(t='ht3', w='mace', m='netherite'),
 'LordSirWessley': dict(t='ht3', w='mace', n='a mace he hides'), 'FieldsOfElysium': dict(t='lt4', w='mace', n='his village\u2019s mace', m='diamond'), 'Yeah_Jaron': dict(t='lt3', w='mace', n='the mace Gambit', m='iron'), 'The_BanditKing': dict(t='ht3', w='mace', m='netherite'), 'Nufuli': dict(t='lt3', w='sword', m='netherite'),
 'homunculus1031': dict(t='lt3', w='mace'), 'Wato1876': dict(t='lt3', w='mace', m='netherite'), 'Linnwyrm': dict(t='ht2', w='trident', m='netherite'), 'Ouroboroid': dict(t='ht3', w='trident', m='our97'), 'TREELEAF2021': dict(t='lt4', w='trident', n='the trident Mjolnir', m='diamond'), 'DumbIsDumb': dict(t='ht3', w='trident', m='netherite'),
 'LordWhirlwind': dict(t='ht3', w='trident'), 'Animal7843': dict(t='ht5', w='trident', m='diamond'), 'namormain12': dict(t='lt4', w='trident', m='diamond'), 'tasurinchi81': dict(t='lt4', w='trident', m='diamond'), 'WaterWenda': dict(t='lt4', w='trident', m='diamond'),
 'The_Oroboros': dict(t='ht3', w='bow', n='the bow Eternity', s=None), 'GeeGeeGamer': dict(t='ht3', w='bow', m='netherite'), 'beaconbagel': dict(t='lt4', w='bow', m='diamond', s=None), 'courtrover': dict(t='lt4', w='bow', m='diamond', s=None), 'ladyod04': dict(t='lt4', w='bow', m='diamond', s=None), 'nerorock17': dict(t='lt4', w='bow', m='diamond', s=None),
 'ReinaDrop': dict(t='ht2', w='spear', s=None), 'Dione4K': dict(t='lt4', w='bow', n='a crossbow with fireworks', m='diamond'), 'Mixiku': dict(t='lt3', m='diamond'), 'TBotWarrior54': dict(t='ht3', w='cart', m='netherite', s=None), 'TheOathBinder': dict(t='ht3', m='kee76'), 'DocDespair8': dict(t='ht3', m='kee76'), 'Soulkeeper67': dict(t='ht3', m='kee76'),
 'AtlasTheBrave': dict(t='ht2', m='netherite'), 'AstridTheUndying': dict(t='ht2', m='netherite'), 'KaidoTheKiller': dict(t='ht2', m='netherite'), 'Lumadaya': dict(t='ht3', m='lum41'), 'Falconu': dict(t='ht3', m='fal36', s='x:shield'), 'Willsion': dict(t='ht3', m='netherite', s='x:shield'), 'NotSkrilley': dict(t='lt3', m='diamond', s='x:shieldcin'),
 'Cloudwatch_': dict(t='lt3', m='clo39', s='x:shieldclo'), 'Morr0w_': dict(t='ht3', m='mor40', s='x:shieldcom'), 'OrionCat': dict(t='ht3', m='ori40', s='x:shieldcom'), 'KingSkybound': dict(t='lt3', m='sky38'), 'Waylonblade': dict(t='ht3', m='way39', s='x:shieldres'), 'BannerBurger': dict(t='lt4', m='diamond'), 'dizzyu': dict(t='ht3', w='dive', m='diz128'),
 'Deputy_Ace': dict(t='ht3', m='ace90', s='x:shield90'), 'SargeRaxby': dict(t='ht3', m='rax92', s='x:shield90'), 'Salvationism': dict(t='ht3', m='gua70'), 'Rejoicin': dict(t='ht3', m='diamond'), 'Derapchu': dict(t='lt3', m='netherite', s='x:shield'), 'Sharkilz_': dict(t='lt3', m='netherite', s='x:shield'),
 'Horace_Altman': dict(t='lt4', m='iron', h='i:iron_pickaxe', w='pick'), 'The_Codmaster14': dict(t='lt5', m='none', w='rod'), '4CVIT': dict(t='lt4', m='netherite'), 'TheRealSquiddo': dict(t='lt3', m='iron', n='the dagger Livid', w='sword'), '_Kenadian_': dict(t='lt4', m='netherite'), 'Athenaeum724': dict(t='lt5', m='none'), 'Baablu': dict(t='lt3', m='netherite'),
 'P0tatoOverlord19': dict(t='lt5', w='hoe', m='none'), 'DendriteLay3r': dict(t='lt5', w='hoe', m='none'), 'HAPPYlif3': dict(t='lt4', w='hoe', m='none'), 'timelessdu_o': dict(t='lt5', w='pick', m='iron'), 'ClayAndrew_': dict(t='lt4', m='diamond'), 'Shandrea': dict(t='lt5', m='diamond'), 'Frederick': dict(t='lt4', m='diamond'),
 'Fymada': dict(t='ht4', m='diamond'), 'Naparizel': dict(t='ht4', m='netherite'), 'SirPig_': dict(t='lt4', m='iron'), 'CoinMonke': dict(t='lt4', m='iron', s='x:pirate_shield'), 'Trixxio': dict(t='ht3', s='x:shield134'), 'ParamountX': dict(t='ht4', w='mace', m='diamond'), 'Andaboar': dict(t='ht4', m='netherite', s='x:shieldara'),
 'Halastair': dict(t='ht3', m='none', w='sword'), 'demorgeist': dict(t='lt4', m='iron'), 'fewfewfewd': dict(t='lt4', m='iron'), 'Gallowser': dict(t='lt4', m='iron'), 'mussiccpaSssion8': dict(t='lt5', m='none'), 'YaBoiTae': dict(t='lt5', m='iron'), 'Rasplin': dict(t='lt4', m='diamond'), 'DRWHOCOBY': dict(t='lt5', m='iron'),
 'Torvak_Xx': dict(t='ht3', m='ffd'), 'Big442John': dict(t='lt4', m='john'), 'CircusMaximus_': dict(t='ht3', m='netherite', s='x:shieldlaw'), 'T0X1N': dict(t='ht3', m='tox03', s='x:shield03'), 'Razor2gud': dict(t='ht3', m='diamond', s='x:shield'), 'CornFiend22': dict(t='lt4', m='gold'), 'RedditModerator5': dict(t='lt5', m='gold'), 'Ouro': {}, 'CraftedJoker': dict(t='ht3', m='ftj'),
 'driftop99': dict(t='ht3', m='dri121'), 'sigmabeat': dict(t='lt5', m='diamond'), 'Lilac': dict(t='ht4', m='diamond'),
}
# ---------- kinds of fighters: one entry each. key, label, skin, armor, shield, tier, weapon, chapter to unlock, about ----------
KIND = [
 ('Lawman', 'Lawman', 'Vefe_ep70', 'diamond', 'x:shieldlaw', 'lt4', 'sword', None, 'One of the thousands who follow LettuceK. They come in groups.'),
 ('LAW elite', 'Netherite lawman', 'Vzuri_ep70', 'netherite', 'x:shieldlaw', 'ht3', 'sword', 'Lawman', 'The LAW\u2019s better half, dropped from the sky.'),
 ('Cindercrest soldier', 'Cindercrest soldier', None, 'netherite', 'x:shieldcin', 'lt3', 'sword', None, 'Saparata\u2019s and later FlameFrags\u2019 army.'),
 ('Warrior', 'Warrior', None, 'netherite', 'x:shieldwar', 'lt3', 'sword', None, 'Follows antaggg, because he is the strongest. He says.'),
 ('Vanguard', 'Merchant City vanguard', None, 'van31', 'x:shieldvan', 'lt3', 'sword', None, 'Victory or death.'),
 ('Mist citizen', 'Guard of the Mist', None, 'mis29', 'x:shieldmis', 'lt3', 'sword', None, 'Nobody leaves the Mist.'),
 ('Follower', 'Royal guard of the caves', None, 'netherite', 'x:shieldara', 'ht3', 'sword', None, 'Sworn to arachn1d_.'),
 ('Clown guard', 'ClownPierce\u2019s guard', None, 'diamond', 'x:shieldcl', 'lt3', 'sword', None, 'Two hundred of them, in a city of tents.'),
 ('Invisible Knight', 'Invisible Knight', None, 'inv70', 'x:shield70', 'ht3', 'sword', None, 'You will see the armor. If he wants you to.'),
 ('Tomb Hunter', 'Tomb Hunter', None, 'netherite', 'x:shield70', 'ht4', 'sword', None, 'Digs for the Mafia Tomb in Polaris.'),
 ('Skull Hound', 'Skull Hound', None, 'diamond', None, 'lt3', 'sword', None, 'One of a pack.'),
 ('Elite of Canary', 'Elite of Canary', None, 'netherite', 'x:shield', 'ht3', 'sword', None, 'The best that LeaderCanary has.'),
 ('Resistance', 'Resistance fighter', None, 'diamond', 'x:shieldres', 'lt3', 'sword', None, 'Waylonblade\u2019s people, under Windgrove.'),
 ('VEN0M\u2019s guard', 'VEN0M\u2019s guard', None, 'diamond', 'x:shield04', 'lt3', 'sword', None, 'Loud, and rarely alone.'),
 ('Toxic player', 'Toxic player', None, 'iron', 'x:shield04', 'ht5', 'sword', None, 'Talks more than he fights.'),
 ('Student', 'Theo\u2019s student', None, 'diamond', None, 'lt4', 'cart', None, 'Learned carts from the best. Did not listen.'),
 ('Trapper', 'Trapper', None, 'diamond', None, 'ht5', 'sword', None, 'Three of them waited at the bottom of a pit.'),
 ('Spoke\u2019s goon', 'Spoke\u2019s goon', None, 'iron', None, 'ht5', 'sword', None, 'Paid by the hour.'),
 ('Ultra Knight', 'Ultra Knight', None, 'diamond', 'x:shield', 'lt5', 'sword', None, 'The name is the best part.'),
 ('Mountain bandit', 'Mountain bandit', None, 'diamond', 'x:shield', 'lt4', 'sword', None, 'Lives under a dome full of loot.'),
 ('King\u2019s soldier', 'King\u2019s soldier', None, 'diamond', 'x:shieldvan', 'lt4', 'sword', None, 'Fights for whoever wears the crown.'),
 ('Copper trim', 'Copper trim', 'mafia_copper', None, None, 'lt4', 'sword', None, 'The Invisible Mafia\u2019s second rank.'),
 ('Untrimmed player', 'Untrimmed mafioso', 'mafia_none', None, None, 'ht5', 'sword', None, 'New in the Invisible Mafia: no trim, no face.'),
 ('City guard', 'Capitol City guard', None, 'gua70', None, 'lt4', 'sword', None, 'Takes his orders from Salvationism.'),
 ('Zam guard', 'Guard of the Zam Empire', 'What_Max_ep13', 'guard13', 'x:shield', 'lt4', 'sword', 'What_Max', 'Purple armor, gold trims, and an oath to PrinceZam.'),
]
def firsts(names, thin=False):
    c = sorted({ch for n in names for _, ch, _ in seen.get(n, [])} | {u[3] for n in names for x in casts.get(n, []) for u in x['use'] if u[4] > (0 if thin else 1)}, key=lambda x: order[x]); W = [x for x in c if not x.startswith('f') or x in ()]
    ff = [x for x in c if order[x] >= order_ff]; w = [x for x in c if order[x] < order_ff]; return w[:4] + ff[:4]
order_ff = min(order[c] for e, cs in dump['eps'] if e.startswith('ff') for c in cs)
rows = []; done = set(HAVE); note = Counter()
def add(key, name, skin, mat, shield, tier, weapon, chs, about, extra=None, kind=0):
    rows.append(dict(k=key, n=name, s=skin, m=mat, sh=shield, t=tier, w=weapon, c=chs, a=about, kind=kind, **(extra or {})))
names = sorted(set(seen) | set(casts), key=str.lower)
gib = re.compile(r'^(?=(?:.*_){3})[A-Za-z_]+$')
KEEP = {'____W____', '__venthatguy'}
for n in names:
    if n in NOT or n in done or re.match(r'^(a|an|the|A|An|The) |^\?|^_+$|^$|^Number ', n) or (gib.match(n) and n not in KEEP): continue
    L = casts.get(n, []); S = seen.get(n, []); chs = firsts([n]) or firsts([n], True); o = C.get(n, {})
    if not chs: note['never seen: ' + n] += 1; continue
    # the skin: his own if there is one, the one worn most often
    sk = Counter()
    for c, ch, a in S: sk[a[1].split('|')[0]] += c
    for c in L:
        if c.get('skin'): sk[c['skin'].split('|')[0]] += 1
    own = [s for s, _ in sk.most_common() if s in mats['raw'] and not stand.match(s)]; skin = (own or [s for s, _ in sk.most_common() if s in mats['raw']] or [None])[0]
    if not skin: note['no skin: ' + n] += 1; continue
    tier = o.get('t') or max([c.get('tier') for c in L if c.get('tier') in T] or ['lt5'], key=T.index)
    mt = Counter(); sh = Counter()
    for c, ch, a in S:
        if '|' in a[1]: mt[a[1].split('|')[1]] += c
        if a[3]: sh[a[3]] += c
    mat = o.get('m') or (mt.most_common(1)[0][0] if mt else {0: 'iron', 1: 'iron', 2: 'diamond', 3: 'diamond', 4: 'diamond', 5: 'netherite'}.get(T.index(tier), 'netherite'))
    if mat not in mats['equip'] and mat != 'none': mat = 'none' if mat in BARE else 'netherite'
    if mat in ('leather', 'lea10', 'lea92'): mat = 'lea92' if mat != 'lea10' else mat
    w = o.get('w') or 'sword'; shield = o['s'] if 's' in o else (sh.most_common(1)[0][0] if sh and w in ('sword', 'pick') else None)
    if w not in ('sword',): shield = o.get('s')
    p = people.get(n.lower()); about = p['tagline'] if p else ''
    ex = {}
    if o.get('n'): ex['wn'] = o['n']
    if o.get('W'): ex['web'] = 1
    col = next((c['color'] for c in L if c.get('color')), None)
    if col: ex['col'] = col
    add(n, n, skin, mat, shield, tier, w, chs, about, ex)
for key, label, skin, mat, shield, tier, w, like, about in KIND:
    src = [key] if key in seen or key in casts else [like]
    if key == 'LAW elite': src = ['Lawman', 'LAWman']
    if key == 'Follower': src = ['Follower', 'Royal guard']
    chs = firsts(src)
    if skin is None:
        sk = Counter()
        for c, ch, a in seen.get(key, []): sk[a[1].split('|')[0]] += c
        for c in casts.get(key, []): sk[(c.get('skin') or '').split('|')[0]] += 1
        skin = next((s for s, _ in sk.most_common() if s in mats['raw']), 'Vefe_ep70')
    chs = chs or firsts(src, True)
    if not chs: note['kind never seen: ' + key] += 1; continue
    add(key, label, skin, mat, shield, tier, w, chs, about, None, 1)
# Wemmbu himself, from the other side
add('Wemmbu', 'Wemmbu', 'Wemmbu', 'netherite', None, 'ht1', 'dive', firsts(['Wemmbu'])[-3:], 'The other Wemmbu. The one FlameFrags had to fight.')
rows.sort(key=lambda r: (-T.index(r['t']), r['kind'], r['n'].lower()))
json.dump(rows, open('/tmp/t/rows.json', 'w'))
print(len(rows), Counter(r['t'] for r in rows), Counter(r['w'] for r in rows)); print(dict(note))
def cls(m): return 'none' if m in BARE else 'iron' if m in IRON else 'diamond' if m in DIA else 'netherite'
if '-v' in sys.argv:
    for r in rows: print(r['t'], r['n'], '|', r['w'], r.get('wn', ''), '|', r['m'], cls(r['m'] or 'netherite'), '|', r['sh'] or '', '|', r['s'], '|', len(r['c']), r['c'][0], '|', r['a'][:60])
# ---------- the file ----------
q = lambda s: "'" + s.replace('\\', '\\\\').replace("'", "\\'").replace('\n', ' ') + "'"
sigs = {}
for r in rows:
    if r['m'] and r['m'] not in ('netherite', 'diamond', 'iron', 'none'): sigs[r['m']] = cls(r['m'])
out = ['// ===== THE DUEL ROSTER: everybody who fights in the episodes. Made by tools/roster/make.py from what they wear and carry in the chapters; do not edit by hand =====',
       '// [name, skin, armor, shield, tier, weapon, chapters that unlock them, about, {l: label, wn: the name of the weapon, web: cobwebs, col: colour, k: a kind of fighter}]', 'const ROSTER = [']
for r in rows:
    ex = []
    if r['n'] != r['k']: ex.append('l: ' + q(r['n']))
    if r.get('wn'): ex.append('wn: ' + q(r['wn']))
    if r.get('web'): ex.append('web: 1')
    if r.get('col'): ex.append('col: ' + q(r['col']))
    if r['kind']: ex.append('k: 1')
    out.append('  [%s, %s, %s, %s, %s, %s, %s, %s%s],' % (q(r['k']), q(r['s']), q(r['m'] or ''), q((r['sh'] or '').replace('x:', '')), q(r['t']), q(r['w']), q(' '.join(r['c'])), q(r['a']), ', { ' + ', '.join(ex) + ' }' if ex else ''))
out.append('];'); out.append('// armor sets with trims of their own: what they are made of'); out.append('const SETS = { ' + ', '.join('%s: %s' % (k, q(v)) for k, v in sorted(sigs.items())) + ' };')
open(ROOT + 'src/g7zz_duels2.js', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
