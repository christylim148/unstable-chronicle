import json,urllib.request,os,time,io
from PIL import Image,ImageDraw
L={x['name']:x for x in json.load(open('/tmp/b71/images.json'))}
N="""Flamehouse.png|FlameFrags'_Base.png|Unstable_Spawn.png|SpawnCurrent.png|SpawnKingsArc.png|SpawnBeforeKingsArc.png|SpawnInvisMafiaArc.jpeg|Spawn.jpg|Zam_Empire.png|ZamEmpire.png|Zam_empire.png|Zam_empire_destroyed.png|Zam_empire_echo.png|WembuEmp.png|Wemmbu_civ.png|Wemmbus_Civilisation_in_HISTWLMS.png|WemmbuFarlands.jpg|Skymore.png|SkymoreFarm.png|SKYC.png|Sky_island.png|Skylands.png|The_Abandoned_Civilization.jpg|The_Citadel.png|Citadel.png|The_Mist.png|TheMist.png|Mist_Civilization.png|Top_Mist_Civ.png|Mafia_City.png|MafiaCityFullView.webp|MofiaCityLand.png|MafiaStasisChambers.png|TheCatacombs.png|Far_Lands_City.png|Farlandscivsideveiw.png|Princezam'sFarlandsEmpire.png|TheAmplified.png|Wavylands.png|Stripelands.png|Wastelands.png|Voidlands1.png|PointNemo.png|Pirate_City.jpg|PirateCiv.png|The_Great_Sea.jpg|Highwater_City.png|Highwater.jpg|CapitalCity2.0sideview.png|Capital_city.png|CapitalCityOF.png|Capital_city_mines.png|Merchant_City_Main.png|SideViewMerchantCity.png|UnstabeSMPmerchantcity.png|Sud_City.png|View2SudCity.png|LawCity2.png|LAW_city_3.png|LAW_HQ_rebuilt.png|LawBase1.png|LAW_Prison.jpg|Terminus.png|TerminusCenter.png|LAW_Terminus.png|Inferno.png|NetherCitySideView.png|NetherCivtopview.png|Nether_Castle.webp|Cindercrest_Capitol_City.png|Cindercrest2.png|Old_Cindercrest.png|SpawnCindercrest.png|Purgatory.png|Purgatory5.png|SteampunkCity2.png|SteampunkCity3.png|Advanced_Civilization.png|Advanced_Civ_View_2.png|NULL's_End_Capital.png|Unfinished_End_Capital.png|The_end_civ.png|The_vault.png|The_Vault's_exit.png|Egg_Civilization_view.jpg|Eggchan_Empire.png|Tomb_of_the_Mafia.png|Sculk_Kingdom.jpeg|Sculk_Kingdom_2.jpeg|Newtopia.png|Newtopia2.png|Mining_city.png|CaveKingdomRoyals1.png|Caves.png|Paragon_poppies.jpg|Proton.png|Lakerek's_temple.png|The_Farlands_Temple.png|Ruins.png|Theondale.png|Treebo_Village.jpg|Wemmbu_orbital_cannon.png|Orbitalcannons.png|Warrior_base.png|Windgrove.png|Lomedys_Farm.jpg|Canary.png|Fort_Feather.png|Dark_forest.png|WheatKingdom.png|Screenshot_2025-07-06_at_5.24.22_PM.png|Screenshot_2025-07-06_at_9.04.25_PM.png|Screenshot_2025-09-13_at_11.14.51_AM.png|DestroyedBattlefield.png|ArachnidKingdom1.png|Chunkban1.png|Blackmarket.png""".split('|')
D='/home/user/unstable/flame/ref/builds'; os.makedirs(D,exist_ok=True); ok=[]
for n in N:
    if n not in L: print('no',n); continue
    f=D+'/'+''.join(c if c.isalnum() or c in '-_' else '_' for c in n.rsplit('.',1)[0])+'.jpg'
    if not os.path.exists(f):
        try:
            r=urllib.request.Request(L[n]['url'],headers={'User-Agent':'Mozilla/5.0 (compatible; research script)'}); b=urllib.request.urlopen(r,timeout=60).read()
            im=Image.open(io.BytesIO(b)).convert('RGB'); im.thumbnail((1280,900)); im.save(f,quality=85); time.sleep(.4)
        except Exception as e: print('ERR',n,e); continue
    ok.append(f)
print(len(ok)); 
def sheet(F,o,w=470,cols=4):
    h=int(w*.6); S=Image.new('RGB',(cols*w,-(-len(F)//cols)*h)); d=ImageDraw.Draw(S)
    for i,f in enumerate(F):
        im=Image.open(f); im.thumbnail((w,h)); x,y=(i%cols)*w,(i//cols)*h; S.paste(im,(x,y)); d.rectangle([x,y,x+230,y+13],fill=0); d.text((x+2,y+1),os.path.basename(f)[:38],fill='yellow')
    S.save(o,quality=80)
for i in range(0,len(ok),40): sheet(ok[i:i+40],f'/tmp/b71/s{i//40}.jpg')
