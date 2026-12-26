# Builds against the real pictures (task #71)
115 pictures of the wiki (Fandom, CC BY-SA text; pictures only as reference) in flame/ref/builds/*.jpg; per episode in flame/ref/NN. Overview sheets: python3 -I /tmp/b71/dl.py. Pictures of worlds: wf.sh. Check after every change: solid71.js (hash of the solid cells of every world, old against new must be equal), all71.js (every world builds).
| World | Picture | State |
|---|---|---|
| all | - | stripes in mixed materials gone: noi(c, r, n) instead of (c * a + r * b) % n (batch 1) |
| flame38 | Flamehouse | batch 1: spruce, dark oak corners, banners, bars, stone brick roof with grass on top |
| wht116, wht131 | WheatKingdom | batch 1: wheat terraces, town wall, castle with blue-gray spires; ruin follows |
| hig128, hgp131 | Highwater, Highwater_City | fits (teal roofs, lighthouse, balloons). Water front with houses on walls missing |
| cit70, cit79 | Screenshot_2025-09-13, Cindercrest_Capitol_City | fits |
| zam13, emp53 | ZamEmpire, Zam_Empire | batch 2: hill of houses with dark roofs (src/g7zz9_builds.js) |
| mer74, mer134, fes116 | SideViewMerchantCity, UnstabeSMPmerchantcity | batch 2: high wall with pillars, merlons, gate, lamp posts |
| ent121, scu121, cag121 | Sculk_Kingdom, Sculk_Kingdom_2 | castle should be deepslate and brown with teal roofs, pools, road: check |
| cap20, cap136 | Capital_city | fits |
| spc128 | SpawnCurrent | batch 2: brown village on the slope, big trees |
| cit164 | Citadel | fits |
| hom128, hou116, snw121 | none | - |
| law40 | LAW_city_3 | fits |
| hq85, law65 | LawCity2, LawBase1 | city wall with slate round towers on sand hills: check hq85 |
| rng107, hal97 | Pirate_City, PirateCiv | batch 2: rng107 has the terraces and the waterfall under the ring |
| ste136 | SteampunkCity2, 3 | fits |
| atl101 | Ruins | fits |
| kin134 | Caves | check |

Overlay for old worlds: src/g7zz9_builds.js, add99(id, fn), bg99 fills only empty background cells.
Batch 3 done: scu121, kin134, ent121 changed; sky20, cty60, cit164, cas76, bas111, prt111, frm108 compared and left as they were. Not matched to any world: Far_Lands_City, Mist_Civilization, The_end_civ, The_vault.
