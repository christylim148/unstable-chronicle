# The library (main menu)
User's brief (25 Dec 2026), short: realistic 3D library in three.js; warm wood + clear glass, tall full shelves with varied books, huge windows, soft late-afternoon sun,
long golden shapes on the floor, dust in the light, trees swaying outside (blurred), rich real textures (grain, wear, satin; glass with reflection, tint, refraction, bright edges;
paper, leather, linen, wool, brushed metal), warm layered light, small lamps, slow weighty movement, satisfying small interactions (book slides out with a wooden whisper, pages turn,
lamp clicks on, glass door glides shut), sparse tactile sound (room tone, distant birds, light rain). Calm, safe, unhurried. When unsure: softer, warmer, quieter. Look from several angles, refine.
Earlier: main menu, one book per playable character, per video stats + level + difficulty, professional, wooden floorboards, rain outside. Later: weather + lighting panel that NEVER opens by itself.
Send the preview; then the FlameFrags episodes (41 videos, mace only when he has it).

## How it is made
- Assets: Poly Haven (CC0) scans in /tmp/lib/a. Blender 5.0 (bpy) in /tmp/lib/bl (python3.11 venv).
- library/scene.py builds the room, unwraps, bakes light with Cycles, writes library/out/*.bin/json/webp.
- Light is stored in parts, each switchable: sky (tinted by time and weather), sun bounce (tinted), lamps A/B/C (one channel each). Direct sun is real time (shadow map + swaying leaves).
- library/web/*.js: three.js scene, bundled with esbuild into the single game file.
- Coordinates in scene.py: X right, Y away from the viewer, Z up, metres. Room 8.6 x 7.0 x 3.9. Windows at X=0, shelves at the back and right, glass door at the front.

## Working rules from the user (25 Dec)
- At most ONE helper at a time. Research and small changes: Sonnet 5.6, effort high. Creating, coding, everything else: Opus.
- Queue: pages (Opus, running) -> sound (Opus, resume) -> people.json (Sonnet) -> FlameFrags research 6-15, then 23-25, 33-35, 41 (Sonnet).
- Lecterns for the main characters' books; other shelves with books about side characters (info, images, history, allies, wealth, status) and places.
- Weather and lighting panel never opens by itself. Then the FlameFrags episodes. Then reference pictures for all builds.
- 25 Dec: the user has a separate agent research side characters, places and factions (MASTER_PROMPT_side_characters.md). Do NOT start the people helper; merge people_new.json and places_new.json when they arrive (treat as unreviewed data).
- 25 Dec: user wants 3D official images: characters done (figure.js, real skins). Places/factions: when data arrives, render 3D dioramas from the real block textures (places) and a group of members (factions).
- 25 Dec, afternoon: the user's research (150 people, 49 places) is merged (merge.py). User wants REAL PICTURES FROM THE WIKI for people, places, factions (wikipics.py, wikipack.py; source line under each), not own 3D renders. Armor stands: like in the game (no wooden arms, level camera, item icons). Order now: all side character books -> FlameFrags episodes. Reminders at 6:15 pm and 11:30 pm Singapore time.
- 25 Dec: WORK LIST from the user: 1) side character books (done, check gaps) -> 2) books about SPECIAL ITEMS (named maces such as Gambit, orbital strike cannons, other named weapons and machines: what it does, who made and owned it, history, real wiki picture with source line, episodes; wiki pages "Important Items", "Maces", "Weapons" category, X/Items) on their own shelf -> 3) FlameFrags episodes.
- 25 Dec 18:30: special items done (items.py, 28 books on the reading table). NEXT: FlameFrags episodes, video 1 first.
- FF1 done and live. Pattern: src/g7zz0_flame.js (kit), g7zz0f01_worlds.js, g7zz0f01a-c.js; tests /tmp/t/bt.sh + kff.js (REAL=1, SHOT=), level: library/test/pages-level-ff.py; deploy /tmp/t/dep.sh. NEXT: ff2.
- FF2 done and live. NEXT: ff3.
- FF3 done and live. Tools copied to library/test/game (reg.py + ffN.json registers an episode, run3.sh runs three testers). NEXT: ff4.
- FF4 done and live (first mace: maceF, maceTip; keep pops low). NEXT: ff5.
- FF5 done and live (everyF = per game tick; duelF = duel helper). NEXT: ff6.
- FF6 done and live (cartGunF, weakF helpers). NEXT: ff7.
- FF7 done and live. NEXT: ff8 (flame/research/08.md). reg.py needs its picture to exist BEFORE the first build with the new episode.
- FF8 done and live (28 min; new helpers rain08 = falling TNT, wards08 = wardens with health, list08). NEXT: ff9 (flame/research/09.md). Lesson: game logic goes in the act17 tick, not everyF (the tester draws rarely). Jaden = skin Jaden_MAN.
- FF9 done and live (dive09 = trident+mace diver with arrow counter, yard09 = his base with cave and rain, farm09, isle09, fly09 ghast ride). NEXT: ff10 (flame/research/10.md).
- FF10 done and live (ride10 = riding, eyes10 = guards that see movement, trap10, h.hoe, h.disarm17 = no weapon at all, x:whitehorse x:ravager). Lesson: after G.loot = [] inside an on() also clear G.lootNear one tick later. NEXT: ff11 (flame/research/11.md).
- FF11 done and live (stab11 = cannon against you, wem11, wreck11 = ruin a building, stash11, x:ghastly). From here NO Mafia chestplate: use sets without the eye trim. NEXT: ff12 (flame/research/12.md).
- FF12 done and live (pack12 = wolf army, hall12, mesa12, town12, gear12, sets fta/ftb/ftj). NEXT: ff13 (flame/research/13.md). Continue in the same turn-chain with send_later.
- FF13 done and live (quip13 = timed remarks, set ftr = netherite rib trim, luke13 rail13 pris13 taiga13 camp13 trial13; npc dir is reset by the engine: set it every tick from an own variable). NEXT: ff14 (flame/research/14.md).
- FF14 done and live (reuses the ep74 worlds; Bsf14, Kn14 with INV70(), kni14, swirl14, safe14/cross14 for the pit). NEXT: ff15 (flame/research/15.md).
- FF15 done and live (fest15 cast15 post15 trap15 hide15 pass15, bar15, x:shieldcl, named guards of Clown). Lesson: in escort scenes bound the hero to the people he protects; always run the REAL test again after a last change. NEXT: ff16 (flame/research/16.md).
- FF16 done and live (lcy16 = LAW City, cel16, fly16, arch16 = arrows from roofs, let16 armor, x:shieldlaw; fla85/off85/cel90 reused). NEXT: ff17 (flame/research/17.md).
- FF17 done and live (rdom17 = ruined dome, wat17, sea17; riptide flight and rowing in g7zz0f17b.js; ftn = diamond helmet/leggings + netherite). NEXT: ff18 (flame/research/18.md).
- FF18 done and live (crowd18 = 1000 lawmen crowd with M.near, sky18 = Wemmbu in the air, dogs18, pearl18 ledges, sm18/air18 = with mace+elytra, maz18, hol18, venthatguy; levels.json for ff18 set by hand: 1000 enemies, Hard). NEXT: ff19 (flame/research/19.md).
- FF19 done and live (gar19 Capitol City street, ten19 tent, anc19 ancient city, sta19 council statue; helpers sub19 = speech at the bottom while playing, weak19 = weakness rings + milk, king19 = LettuceK with the mace, traps in ft7a, wardens by noise in ft8b). NEXT: ff20 (flame/research/20.md).
- FF20 done and live (lom20 big farm {burn}, sno20 snowy barn, pla20 plain; pw20 = his PEARL+WIND move, stays for the rest of the Training Arc; round20 practice round; he KEEPS the Incinerator mace until ff26). NEXT: ff21 (flame/research/21.md).
- FF21 done and live (doj21, are21 arena, und21, sta21, eli21; i21 = hero as invis guy, n21/e21, beat21 timing bar, carts21 enemy TNT carts). COVERS: after reg.py always run "node cov.js ffN:1.4:140" (title scene with its characters -> /tmp/t/cov_ffN.png), look at it, save as assets/ui/ffN.jpg 640x260; the old way left black pictures and a test figure. All 21 redone. NEXT: ff22 (flame/research/22.md).
- FF22 done and live (mou22 town, ice22 bay with pits, vil22, dom22 dome with roof row 47, vau22; mate22 = partner who finishes, gentle22 = hero may not kill, pits22, boost22 = BOW BOOST move). Seven silent sound names now have aliases in g4_render.js (check new names against assets/snd + alias). choose03 shows "invis guy" in disguise. NEXT: ff23 (flame/research/23.md).
- FF23 done and live (cav23, hal23, tow23 {ruin}, law23, cel23, hil23; SPEAR: G.spear=true + f23({spear,fast}) + sp23(h) every tick, key C; mane23 = partner in the air with the spear; man23 armor, x:shieldman; tester tips lunge/eat; tr.js = position trace). He keeps the spear from now on. NEXT: ff24 (flame/research/24.md).
- FF24 done and live (inf24 {roof}, gra24 {craters}, isl24 {low}, pot24; f24 = hero with mace+spear, wn24(h) every tick, n24/e24 Itz; zone bar in fy6a, three-ring habit game in fy5a, ring flight in fy7a). NEXT: ff25 (flame/research/25.md).
- FF25 done and live (obs25, mar25 Black Market, for25, god25 desert + colosseum, cav25; icart25 = instant cart, arrow/rail/cart presses, dbl; god25(S,c) = TheG0DofWar). The 11:30 pm reminder has fired, none left. NEXT: ff26 (flame/research/26.md).
- FF26 done and live; its corrected levels.json entry (Hard, 950 enemies) ships with the ff27 deploy (wol26 wolf room; reuses fla93, pri90, cel90, amc114, isd114, d13, cty114, vot114; helpers f26 {mace,spear}, n26/e26, pals26 (allies), hc26 (hit cooldown for boss counters, use it always), strikes26 (orbital by others), mz26 (tester tips); names.sh NN checks items and sounds). levels.json enemies set by hand (950). He has NO mace after this episode. NEXT: ff27 (flame/research/27.md).
- FF27 done and live (mgb27{time,up,pit,wreck,bare} = MEGABASE, reuse until 41; crt27{b}, wmc27 wolf machine; helpers n27/e27, spi27 (men of arachn1d_, shield x:shieldara, web27(Q.L) sets it), pack27 (wolves against real enemies), trap27 (trap floor), lever). wf.sh = world pictures, kfd.js = tester that prints its state. Tester: run3.sh needs three part lists. NEXT: ff28 (flame/research/28.md).
- FF28 done and live (sky28 flight, cmp28{grave,nocage} compound with tower, wll28 city wall, tny28 island, dig28{deep} cave; helpers sq28 squad, day28 counter; skins JakeVC42_ff and CircusMaximus_ff drawn by tools/skins28.py: every new skin needs a line in build.py; x:happy was broken (only legs) and is fixed for all episodes, x:ghast = with brown harness). NEXT: ff29 (flame/research/29.md).
- FF29 done and live (Mist worlds: mwa29 wall + gate, mar29 place/arena, mro29 rooms, fog29, mic29{gap} ice cave; f29, mt29 Mistrul, fog29f fog, ghast with blue harness x:ghastb; skins by tools/skins29.py; trial chamber mobs = dress zombie). Ends with the arrow that shoots Lomedy off the ghast. NEXT: ff30 (flame/research/30.md), goes on right there.
- FF30 done and live (spk30 needles, vil30{burn} village, ich30{dead,deep} ice cave / tunnel / shaft, twr30 tower; mis30 Mist soldiers, curse30 diamond armor, MATS needs an entry for every armor set the HERO wears). Lomedy has Incinerator again. NEXT: ff31 (flame/research/31.md).
- FF31 done and live (cin31{yard} Cindercrest, fea31 Fort Feather, whs31 wheat figure, mcw31{flags} wall of Merchant City, blp31 inside the blimp, blimp31(x,y,k) draws a blimp; f31{ely,spear}, gang31(keys,n), shd31(Q.L) right shields, fall31 falling with steering, cwd111 has mat now). NEXT: ff32 (flame/research/32.md).
- FF32 done and live (brg32 bridge, lcr32 LAW city crater, riv32 river + hill, hwb32 behind Highwater, cpt32{ban,des} Capitol City with skyscraper ledges for pearl18, frm32{dry} farm; rain32 arrow cannon, lom32; Lomedy has LEFT with his mace, megabase is wrecked = mgb27{wreck}). NEXT: ff33 (flame/research/33.md).
- FF33 done and live (reuses kin134, for150, ups150, mer134, mcw31, mgb27{wreck}; new bir33{rain} birch forest with cave, mou33 mountain, hin33 upside-down house with 4 stasis tubes; helpers f33, riv33 rival counter, umb33 obsidian umbrella, stab33 enemy orbital shots, wem33 Wemmbu duel with ROOF/XBOW button, void33). forEach(rest) crashes: use p => rest(p). NEXT: ff34 (flame/research/34.md).
- FF34 done and live (lhq34{wreck} LAW headquarters, cel34 cell, sta34 stash with fountain, inn34 inside of the rebuilt Megabase with lift at 177-180 and Spongs room below; gw34 God of War, dog34 dogs of both sides + fire; smooth_quartz looks bluish and see-through: use quartz_block_side). Megabase is WHOLE again = mgb27{}; Flame now lives and trains with TheG0DofWar. NEXT: ff35 (flame/research/35.md).
- FF35 done and live (war35{time} castle of the Warriors, tra35{dum,time} training meadow, snd35 sandstone cave, mos35{lava} great arena, thr35 hall of antaggg; war35(n,o) warriors list, gwn35; skins by tools/skins35.py; armor cha35/chb35/ant35, x:shieldwar; TheG0DofWar is DEAD now, antaggg escaped; the mace was burnt: NO mace again). For loot the tester needs tip {go:false} without nouse. NEXT: ff36 (flame/research/36.md).
- FF36 done and live (isl36{stage} Warrior Island with docks/statue/stage, cas36 stone arena, pit36 pools, drk36 dark arena, vol36 volcano, red36 redstone arena; jud36 antaggg on his seat, crw36 crowd, cnt36 countdown, gho36 invisible enemy, FA36 Falconu). ARMOR: dia70 in build.py = DIAMOND base with trim, mix6 = netherite base; champions/antaggg fixed to netherite. NEXT: ff37 (flame/research/37.md).
- FF37 done and live (can37{time} Canary with bird + castle, fbs37 base in the forest, ice37, twn37{time} trading town, exc37 exchange with flowers, lib37 library W.dor37(open) + 2 pearls, atc37 attic; fal37 Falconu (armor fal36), cry37 battle cry, nxt37 nearest loot goal, cz37 citizens). Books order blue, red, orange. antaggg story is OVER; Falconu travels with Flame to spawn. NEXT: ff38 (flame/research/38.md).
- FF38 done and live (worlds cmp38 ban38 hrt38 win38 hal38 rai38 red38 hrs38 tav38 chs38 obs38 nou38{lava} vlt38 vin38 pla38; clo38 Cloud, skr38 Skrilley, res38 Resistance, duo38, fly38 flight, war38 wardens; levels by hand). Ends with TNT falling on the platform; Cloud has betrayed them. npc dir is reset by the engine: use own variable. NEXT: ff39 (flame/research/39.md), goes on one second later.
- FF39 done and live (ter39{time,rain} Terminus outside, box39{l,r,k}, cel39 dark hall, tow39 Prison Town, hid39 library, vie39 guards room, inf39 Inferno, lim39 Limbo; tnt39 falling TNT, n39 npc, spawnHero39 play another character; W.back3 = draw behind the players; W.cav35 = cave world 57..183). Flame is out with Spongs, Skrilley is still inside; Banner is dead; LettuceK let him go. NEXT: ff40 (flame/research/40.md).
- FF40 done and live (ids gq1..gq16; law40{l,wreck,hole} LAW City with bridge, otp40 outpost, can40 canyon of the Warriors, sno40 road to the Council, voi40 void cellar, clf40 cliffs, ger40 gear room, rec40 Terminus reception, tun40 tunnel; ask40 questions, law40([...]) fighting friends, cin40 Cindercrest). Flame has an ELYTRA now (given by LettuceK), Morr0w_ leads the LAW, LettuceK is free, NULL shield shown. NEXT: ff41, the LAST one (flame/research/41.md).
- FF41 done and live (ids gr1..gr16; end41 islands over the void, 14 worlds: for41 que41 lav41 sky41 dor41 mac41{a,b,ship} rui41 red41{dome} pol41{wreck} thr41 swb41 san41{k} tom41{open}; wc41 wither cannon, ely41 glide, dv41 dive attack, edge41 push into the void, bld41 flying machine puzzle). ALL 41 FLAMEFRAGS EPISODES DONE. NEXT: task #71, reference pictures and more accurate builds, FlameFrags and Wemmbu, start with flame38 (oak house must be spruce).
- BUILDS batch 1 done (flame38, wht116/wht131, most stripes gone, ent121 still has some). List and state: library/BUILDS.md. NEXT batch 2: zam13/emp53, mer74/mer134/fes116, spc128, hq85, hal97/rng107.
- BUILDS batch 2 done (zam13, emp53, mer74, mer134, fes116, spc128, rng107). NEXT batch 3: see the end of BUILDS.md.
- BUILDS batch 3 done (scu121, kin134, ent121); sky20, cty60, cit164, cas76, bas111, farlands compared and left. Far Lands City, the Mist city and The_end_civ were not matched to a world. WORK LIST FINISHED (25 Dec 2026).

## Added on 26 Dec: the low table and the two knights
- The two lecterns are gone. A low table in the middle of the room carries four volumes: Wemmbu, FlameFrags, Spoke and Parrot. Spoke and Parrot have no episodes yet; their volumes say so and borrow the pages about the player (`LATER` in web/pages.js).
- Outside the entrance two knights fight (web/duel/). The door slides open when you come near; looking at them shows the button "Go to the duels", which hands you the book of duels.
- web/duel: `sim.js` body, sword, contact (no three.js scene needed), `fight.js` choreography as data (`SCRIPT`) and the director who improvises, `armour.js`, `materials.js`, `cloth.js`, `knight.js` the look, `yard.js` the courtyard, `effects.js`, `audio.js`, `stage.js` all of it together, `outside.js` for the library, `app.js` + `page.html` the page of its own.
- `bash library/duel.sh` writes that page to site/duel/index.html (three.js from a CDN). Keys: space, R, C, D (debug view); `?free` starts undecided, `window.duel.seek(seconds)` jumps.
- After a change to scene.py: `bake.py export`, then bake sun, A, B, C (1024) and sky (2048), `lm.py 1024`, `dev.sh a`. `KEEP=1` goes on where an interrupted bake stopped.

## Added on 26 Dec, later: music, textures, levels
- Music in the library: `web/music.js` streams site/music/*.mp3 (CC0, see CREDITS.md), one piece at a time with pauses; slider "Music" under Weather and light.
- Textures: `build.py` keeps animated strips whole and names frame count, time and order in the atlas map (`spr` picks the frame); small block models are put together there; end crystals are turned in 3D by `crystalAt` (g2zzz_episode3.js).
- Levels: `src/g5b_fun.js`: sprint, combos, slow motion at the end of a fight, help after two deaths, running through talk by holding a key.
- Tests in tools/testkit: `share.js` (what a player's time goes to), `smoke.js` (every part starts and runs), `mb.js` (blocks without a picture), `duel/pen.js` (what passes through what).

## Loading page, feel and the iPad (added on 26 Dec, after a playtest and a clip)
- **Loading page.** Four parts, each with its own bar (`src/template.html`): 1 the game arrives, 2 the library arrives, 3 pictures and sounds are unpacked, 4 the room is built. `__lp(part, 0..1, ms)` is the only writer and never goes back. `build.py` cuts the download into pieces of about 700 KB, each followed by a step; the loading page itself is within the first 150 KB. The picture behind it is `library/dist/start.webp` (shoot it again when the room changes) over a tiny soft copy: a live CSS blur cost 1.5 s.
- **Feel** (`src/g5c_feel.js`). Key names as key caps in a plain font (`keyMark`, `richText`; `bubble` strips the marks). Things to use reach 2.5 blocks (`useReach`, never through walls), a slight pull (`nearUse`), the prompt shows from 7 blocks. The void: less knockback at the edge (`edgeKb`), red marks (`drawEdge`), a fall costs three hearts or a totem (`voidSave`). Totem icons over fighters and under the boss bar. `watching(f, label, band)`: the eye under the objective; `S.objective(text, sec, 'g'|'y'|'r')` colours the banner.
- **Sound.** One switch, `soundOn(v)`: pause menu, settings, the M key, and the library's own button.
- **Library.** `.lib-start`: "Start/Continue the story" and "Chapters" (`api.resume`).
- **iPad.** Safari ignores `user-scalable=no` and zooms on two quick taps. The game surfaces swallow `touchstart`/`touchend`, a quick second tap elsewhere becomes a click, `unzoom()` puts a zoomed page back or pauses with a hint.
- Checks: `tools/testkit/` load.js (bars), feel.js, zoomfix.js, startbtn.js, ltl.js.

## Multiplayer menus (28 Dec)
- `src/g8c_vsmenu.js`, styles in `src/template.html` ("the multiplayer menus"). Full-screen pages after Minecraft's own options: title, one column, Done. `--g` is one dot of the interface (2, 3 or 4 px); everything is a multiple of it.
- Pages: home > create (> kit, place, rules), find, join, name, how; busy, err, wait, pause. The lobby stays the kit book. `VSUP` says which page is above which; Escape goes one up, a waiting game or a lobby is only left with its button.
- Settings are cycle buttons (`mcCycle`: click = next, Shift or right click = back). The code is six inventory places, on both sides.
- Tests go through `tools/testkit/mpui.js`; pictures of every page: `mpshots.js` with `STEPS=mpsteps_new.js` or `mpsteps_b.js`; keys: `mpesc.js`.

## Cart PvP for NPCs (added on 26 Dec, reworked after the real technique on 28 Dec)
- `src/g3b_carts.js`, `kit: 'cart'` (or `cartKit(p, n)`). Only bots run it; the player has no key for it.
- Instant cart (`instaCart`): short bow draw, flaming arrow first, then rail and cart under the falling arrow; "Too slow" when the cart comes after it. Woven into the sword fight: after a sprint hit, where somebody comes down, against eating. Behind the back of a raised shield.
- Crossbow cart (`placeRail`): crossbow loaded beforehand; rail, cart, a cobblestone block between, fire on top of it, bolt. Stronger; kept for whoever cannot get away (eating, cobweb, knockback, landing). `CARTX`: Flowtives, Leow0ok and TheG0DofWar fight mainly with it.
- Pearl cart (the bow is drawn while the pearl flies) and overload (the next cart right after a hit).
- The block is a real one, only where nobody stands, always taken away again (`cartUnblock`, `cartsClear`; test `cartworld.js`). It shields the carter, and whoever stands behind it.
- Damage: the wiki's blast formula with Protection IV: instant cart about 5 hearts at the centre, crossbow cart up to 9, nothing outside the ring (3.1 blocks).
- Counters: step off, break the cart, hit him while he builds, rush him while he loads, shield towards it, `p.blast`, water, something solid in between. Other bots know them too (`cartDodge`).
- Measured with `tools/testkit/cartsim.js` (20 fights each, equal tier): the sword beats carts 16/20 at LT4, 11/20 at HT3, 8/20 at HT2, 3/20 at HT1; the mace 18/20 at HT3, 3/20 at HT1.
- Who has it: Flowtives (episode 49 and the duels), the unseen assassin (ep128), Theo (ep134), the elite bandits (ff21), Smokebomb_ (ff36), and in the duels Theo, Leow0ok, SargeLAW, TheG0DofWar; "Weapon: Carts" for any opponent. The scripted carts of the other episodes show rail, cart and fire too.
- `explode(..., { mult: 0 })` now really does no damage (it did full damage before).
- Eating goes on in flight, wings can open while eating, rockets work meanwhile.

## Duel roster and faster painting (added on 26 Dec)
- 333 fighters. `src/g7zz_duels2.js` is made by `tools/roster/make.py` (cast, what they wear in the parts, wiki data); `src/g7zz_duels3.js` gives them class, gear, weapon and supplies. Classes from the bots' tiers: Beginner, Easy, Medium, Hard, Master. "Their own" supplies follow the class. Any chapter somebody appears in unlocks them; "Unlock everybody now" opens all.
- Measured with `tools/testkit/levels.js` (one bot, 12 opponents per class): 12, 12, 12, 6 and 1 wins.
- `src/g4b_fast.js`: still blocks are painted once in pieces of 8 x 8 at screen size and then moved; the camera is shown on whole pixels. `tools/testkit/same2.js` compares with painting block by block (needs the old painting patched into the test page): only pixels exactly between two texels differ, and see-through blocks by 1 of 255.

## Play with a friend
- `src/g8b_net.js`: the room and the line. Appwrite (TablesDB `duels`, tables `rooms` and `signals`) only passes the handshake on; anonymous sign-in, no key in the code. The room code stays on the devices: the server sees a PBKDF2 fingerprint, the handshake is AES-GCM encrypted. Then WebRTC, two channels: fast (may lose messages) and safe. STUN only, no TURN: some networks cannot connect, and the page says so. A client can only delete its own rows, so everyone clears their own, expired ones at the next visit.
- `src/g8c_versus.js`: the host runs the fight, the guest sends keys and draws what it hears, a little later and smoothly. Both need the same version of the game (md5 of the source, put in by build.py).
- The host picks one kit for both (`VSKITS`): sword and webs, spear mace, elytra mace, sword only, axe and sword, everything; plus armor, totems, rounds. `p.no` lists the actions a kit does not have.
- Tests: `tools/testkit/mpkits.js` (every kit), `mp.js` (lobby, match, pause, cut line, rematch), `mpwild.js lag loss` (both screens must agree; `REAL=1`: over the real project), `mpbad.js` (error messages), `mplib.js` (from the library, with an iPad), `aw.js` (rights in Appwrite).

## Better levels, real builds, quotes, credits (added on 27 Dec)
- **Ground and plants** (`src/g7zz9a_nature.js`): runs after every world. Rock in patches, ores in small groups, soil of uneven depth, deepslate below, plants, bushes, boulders; in caves dripstone, roots, mushrooms and ores in the wall behind. It never changes which cells are solid (check: solid71.js, old against new must be equal) and uses no `srnd`. `NOORE98`: worlds in which ores are looked for. Trees: `grown()` in g6_worlds.js. Cottages: `cottF()`.
- **The real builds** (`src/g7zz9b_marks.js`): layouts of blocks made with `tools/facade.py` from pictures (assets/facades, specs.json). New in the tool: `pal` (a list of blocks, each cell takes the nearest colour; `MCTEX` = folder of the block textures), `gain`, `sat`, `drop`. `mark()` puts one behind a world, `rag` lets its sides run out like a hill, `hall97()` makes it the far wall of a room, `hang97()` hangs the real banners (`x:ban` + key) on plain walls.
- Which picture belongs to which place was looked up in the wiki. Places without a picture stay our own.
- **Quotes** (`tools/quotes`): `lines.js` (all lines), `match.py` (how much of each is in the captions), `gap.py ep6` (what is no quote yet, with the captions around it), `q.py ap ep6 map` (puts new lines in; run lines.js and match.py before). Transcripts are not in the repository.
- **Credits**: `src/g8d_credits.js`, made by `tools/credits/make.py`.
- 27 Dec, morning (Singapore): **two main menus**. The choice screen (#pick in template.html) opens first; `needPart(name)` loads core / snd / lib / books when needed; `__pick` says 'simple' or 'library'; `?menu=simple|library` skips the choice; `switchMenu()` in the settings and on the simple menu. build.py writes the website to dist/web (small page + hashed files in f/, `_headers`: kept for good) and still the one-file page dist/index.html. dep.sh publishes dist/web and compares every file. The user: the modes are ONLY for the main menu, the game itself is the same in both; levels are fine as they are (no room redesign). Simple menu: still picture (restFrame in g8_ui.js), sounds unpacked after it, src/g8c_books.js = people, places, things as plain pages.
- Multiplayer after the user's list: src/g8d_predict.js (prediction with replay, lag compensation, effects made by each game, checks on both sides, "This match does not count"), 30 states a second. Tests: mpfeel.js (feel on a slow line), mpcheat.js, twob.js (two browser programs on one computer), lan.sh + twolan.js (two network namespaces = two devices on one Wi-Fi; `lan.sh nonames` = router without multicast).
- Connecting: names (.local) first, then a second attempt with 127.0.0.1 for two browsers on one computer (at once when both look like the same machine), then the button "Try with the exact address" (microphone permission, nothing recorded). Wi-Fi that keeps devices apart would need a TURN relay: not there, the user would have to set one up.

## The Tower (added on 29 Dec)
- **The climb** (`src/g7zz_tower3.js`): twenty floors, then endless ones. One hall, one fight, then a choice of three rewards (`CARDS9`, `offer9`); a boss on every fifth floor, the first one always gives the mace. Rewards are supplies, gear, and restock boxes with a fixed content (`BOX9`). The run is saved after every floor.
- **The halls** (`src/g7zz_tower1.js` parts, `src/g7zz_tower2.js` the twenty floors): real block textures; `T9` holds the walls, floor and ceiling; `in9` keeps pearls inside; `roof9` is where an orbital strike comes through.
- **Pages and the box strip** (`src/g8c_tower.js`): arrow keys left and right choose the box, on touch tap one.
- **On the shelf** (`library/web/tower.js`): the stone tower between the books; its windows are lit up to the best floor.
- Names must not repeat between files: everything is one function, a second `towerTick` silently replaced the one of episode 3.
- Tests: `twui.js` (all pages and keys), `twbal.js` (bots climb), `twout.js`, `twstuck.js`, `twmisc.js` (rewards, floors above 20), `tworb2.js` (strike on every boss floor), `twleave.js` (nothing left behind in story and duels), `twlibflow.js` (from the library and back).

## The Tower for two, three difficulties, menus without a mouse (added on 29 Dec)
- **Difficulties** (`DIFF9` in `src/g7zz_tower3.js`): Explorer, Warrior, Legend. In the save they are still called easy, normal, hard, so old climbs go on. They change how hard enemies hit, how well they fight, how many attack at once, and the bosses. The highest floor is kept for each (`by`).
- **For two** (`src/g8e_duo.js`): open once the top was reached on this device (`coOpen9`); whoever joins needs nothing. The host runs the floor, `VS.co` is the climb, `VS.P` everybody (0 host, 1 guest, from 2 on enemies). Same line and prediction as friend duels, with these differences: messages carry the number of the floor start (`ep`), so stragglers are ignored; the guest says which moment he sees and enemies are put back there for his hits (22 ticks at most); the protection after a hit counts for each of the two on its own.
- Everybody comes twice, bosses too (`towerPlan(r, co)`), and each of the two has as many attackers as alone (`coTurns`). Whoever falls can be helped up (`coRaise`); both down ends the climb. The host's save keeps both packs (`tower.duo`).
- **Keys in menus** (`src/g8f_keys.js`): Tab, Shift+Tab, arrows, Enter; only inside the page that is open. In the library only Tab, because the arrows walk.
- The bar with the restocks stayed on the screen when the tower was left in the middle of a floor: `resetScene` clears it now.
- Tests: `mptower.js lag loss [w h touch]` (two browsers, the whole way), `mptwfight.js lag loss floor seconds` (wild fight, do both agree), `mptowerlib.js` (host in the library, keys only), `twbal2.js runs skill difficulty` (two bots climb), `kbmenu.js` (every page with keys only), `twbar.js` (bar only in the tower).

## Two players on one PC (added on 29 Dec)
- `src/g8g_local.js`: a duel for two at one computer, without the network code. `G.match.loc`, `LPX` (state), `LS9` (what is saved, in `unstable_friend_v1.loc`). Each fighter has `p.lp` (1 or 2) and his own `{down, tapped}`; the steps are the normal ones (`tick`), collision is the soft one of friend duels, and who acts first changes every tick.
- Two keyboards only. `tools/keyboards/Unstable-2-players.py` (Windows, Raw Input, only listens, no hook) is launcher and helper in one: a double click starts it, it opens the game in Edge with `?menu=simple&play=2` and says over `ws://127.0.0.1:38917` which keyboard a key came from. It asks once for a desktop shortcut, a second start only opens the game, and it closes itself 45 seconds after the game has gone. The website offers it at `/Unstable-2-players.py`. Every player has key settings of his own; single-player keys are never touched.
- Pairing: "Player 1, press any key". The ids are kept (`kb-413c-2106`, `kb-320f-5055`). Unplugged, helper closed or another window: everybody lets go of all keys, and the match waits.
- Picture: two halves (`lpDraw`, each drawn by the normal `drawWorld` into a canvas of its own with its own camera), or one camera. Both halves keep the same zoom, so the ground pieces are painted once.
- Tests: `lp2.js` (two simulated keyboards through the real launcher file), `lp3.js` (all kits with bots, wings by keys, drawing time), `tools/keyboards/test_helper.py`. Never run on the real Windows PC with the real keyboards.

## Armor trims (added on 29 Dec)
- `src/g4c_trims.js`: a set is written "pattern.material" for helmet, chestplate, leggings, boots, joined by commas. `G.save.trims = {on, sets}`: on 0 = no trims (as in the episodes), 1 to 3 = the set that is worn. `trimmed(sprite, code)` colors the real layers of the pack with the real palettes (a trim of the armor's own material takes the darker palette, as in Minecraft) and keeps the result; broken pieces lose their trim, no armor means no trim.
- Everywhere: story, duels, tower, menus, the items in the armor bar, the kit book, two players on one PC (each his own set). In friend duels, ranked and the Tower for two the code travels in the message `me`, so the other one sees it.
- `src/g8h_trimpage.js`: the page with a figure to turn (WebGL box model). In the library: button "Armor trims" in the strip.
- Tests: `trsheet.js` (every pattern and material on one sheet), `trpage.js`, `trmodes.js` (duel, broken pieces, tower, and all 91 episodes: nobody in armor goes without).

## Ranked (added on 29 Dec)
- `src/g8i_ranked.js`. `G.save.ranked.kits[id]` = rating, best, won, lost, the last ten changes, furthest round. No login, only on the device: whoever wants to can change the own number. That is known and accepted.
- First rating: the endless run (`rkRun`). `rkBotSpec(kit, n)` works out the bot of round n. Its strength is one smooth number (how long he lasts times how hard he hits), because damage, totems, apples and skill rising all at once made a cliff between rounds 6 and 8. Lost in round n = 440 + 80 (n - 1). Later runs do not change the rating.
- Elo with K 40 for the first ten games, then 24. Ranks in `RKRANK`.
- Finding: the table `games` as it is, `gameMode` "ranked", `detail` "kit rating", so nothing had to be changed in Appwrite. "Find games" leaves these out. Same kit, rating within `rkWide(seconds)` (90 at first, 460 after 45 s, then anybody). Who finds nobody goes on the list and looks on; of two who both wait, the younger entry goes to the older one. An entry without a sign of life for 26 s does not count, and without an answer for 12 s it looks on.
- The match: friend duel, first to 3, the kit exactly, no pause. A window out of sight waits 30 s in all, then it is lost. Giving up or closing the page is a loss (`open` in the save is counted the next time). A line that is gone for good counts for nobody.
- Tests: `rkcurve.js` (chance to win each round), `rkbal.js` (whole runs), `rkrun.js`, `rkui.js`, `mprk.js flow|race|leave|far [lag loss]` or all together `mprkall.sh`, `newlib.js` (trims and ranked from the library).

## Ranked, the show (added on 30 Dec)
- `src/g8j_rankfx.js`: particles (`RF`, one canvas over the page, painted only while something flies), the emblem as a solid turning item (`rfGem`), and one timeline for each scene (`rfResult`, `rfFound`, `rfKits`, `rfShuffle`). A click skips to the end, leaving a page stops everything, reduced motion shows the end at once.
- Sounds: `tools/sounds` (README there). 18 files from real CC0 recordings, played with their exact pitch by `rfSnd`. Their big moments are in `RFHIT`, the pictures wait for them.
- Sounds of the rounds are started while painting (`rfMatch`), never from the steps of the game, which both sides must agree on.
- Tests: `rkfx.js` (right sound, right time, skip, leave, mute, calm mode, speed), `rkshow.js OUT W H [touch] [scenes]` (filmstrips to look at).

## Vercel (since 30 Dec)
- The website is published by Vercel from GitHub. The built site is on the branch `web`, always one single commit, so the repository stays small. `vercel.json` on `main` fetches that branch while building and sets the headers. A push to `main` publishes.
- Order: build, `web` first, then `main`.
- **Two addresses.** Netlify (`uustorymode2d.netlify.app`) is not updated from here: do not run `dep.sh`. The owner may let another helper copy the branch `web` there every two days. Only Vercel gets every update. The version is a fingerprint of the game's code, and everything online asks for it (join by code, Find games, ranked), so Netlify only meets Netlify and Vercel only Vercel; test `mpver.js`. Appwrite needs every address as a web app of its own.
- What is saved belongs to an address, too. Taking it along by hand: the line in `move.js`.

## The armor stand (added on 30 Dec)
- `library/web/stand.js`: Minecraft's own model (the boxes of the armor stand and of worn armor, folded as in the game), 1.80 m tall, in the corner between the door and the window. It wears netherite with the set you wear (`api.armor` -> `standArmor` in `src/g4c_trims.js`), looked up every .4 s. A second picture tells for each dot how rough and metallic it is, so gold shines and quartz does not.
- That corner has no measured light, so it borrows the one at the big plant with front and back swapped.
- Ways to it: the button "Armor trims", "Armor stand" in the list of places, a click, or walking up and E.
- Tests: `standflow.js PORT W H [touch]`, pictures with `lcam.js`.

## Practice (added on 30 Dec)
- `src/g8k_practice.js`. The page lies over the real arena (`#arena`, shared with the boss rush): a list on the left, a card on the right, and in the free part of the picture somebody shows the chosen move in the game itself. `PRMOVES`: every move has start(), pal() (the partner), what counts, and auto() (the one who shows it, which is also the test that it can be done).
- Whoever shows a move is an ordinary fighter with a `pilot` (a function that returns the keys). While a page is open `playing()` is false and `SFX.demo` keeps the fight silent. `arCam` puts the action into the free part of the page.
- Kept: `G.save.practice` = best of each move and how strong the partner of the free fight is. From ranked: "Warm up", only the moves of that kit, with exactly that kit.
- Tests: `prauto.js` (every move can be done), `prplay.js W H [touch]`, `prshot.js OUT W H [touch] [scale] [moves]`, `skcal.js` (what a shaky player reaches).

## Boss rush (added on 30 Dec)
- `src/g8l_rush.js`. `BOSSES`: ten enemies in the places of their episodes, stronger one by one. Everybody has the same kit (`BRKIT`) and gets it back before every fight. A fall costs only time: totems that have been popped stay gone, so everybody gets to the end. The clock stands still in the pause menu and between two fights.
- The end of a place is Minecraft's world border, seen when you come close.
- Tests: `brsim.js RUNS TIERS [clear]` (whole runs by bots; `clear`: ceilings and gaps of the places), `brplay.js W H [touch]`, `brshot.js`.

## Ranked, the first rating (changed on 30 Dec)
- **The skill test** (`src/g8n_test.js`): five fights in five ways of fighting, then two return matches against the hardest two. The bots carry exactly what the player carries (`rkTwin` in `src/g3c_twins.js`), and their ratings are measured by simulation for every kit (`TWINELO`). Who comes next: about as good as the player seems to be. The result of a fight is turned into points by how much the winner had left. All fights together are weighed exactly (Bayes); a little of what was learned in the return matches is added.
- **Start right away** (`src/g8m_skill.js`): the same kind of sum over everything that was ever played: tower, boss rush, practice, duels, story, bot runs, other kits. `SKCAL` holds what somebody of a rating reaches there, measured with bots. The page shows what it goes by. "Everything unlocked" by the cheat does not count as skill.
- The less sure the first rating is, the faster the first ten ranked games move it.
- The endless run against the bots stays as a game of its own and no longer gives a rating.
- New kit: Skyfall (`VSKITS`).
- Tests: `pltest.js OUT W H [touch] [kit] [skill]`, `skshot.js OUT W H [touch]`, `plsim.js` (does the test find the right rating?).

## Coins and the shop (added on 30 Dec)
- `src/g8o_shop.js`. Coins come from beating enemies (`coinKill`, called where somebody falls): story, duels, tower, boss rush, bots of the ranked page; also from finished chapters, tower floors, boss rushes, ranked and friend games, and new bests in practice. A duel pays by how strong the other one was and how fair the kits were; whoever takes everything and leaves the other nothing gets little.
- Coins buy looks only: skins (219, five prices by how good the fighter is: `SHSKIN`), trim patterns (`SHPAT`), trim materials (`SHMAT`). Free: Wemmbu, FlameFrags, Sentry, Coast, Iron, Copper. Trying on is free; `shTrim` keeps what is not owned from being worn in the game, `myTrim` goes through it.
- The skin (`VS.me.who`) is worn in duels, practice, boss rush, ranked, online and by the tower's third climber, "Your skin". The story and the tower for two keep their heroes.
- Whoever has played before gets coins for it once (`normShop`), and keeps what they were wearing. The cheat does not pay.
- The purse (`#purse`): top right on the menu pages, a click opens the shop; in the game it slides in for three seconds when something was earned.
- Tests: `shop.js OUT W H [touch]` (all pages and all ways to earn), `shstory.js K OF` (every part of the story), `shshot.js`, `cover.js W H` (does the purse lie over a button?).

## Faster pictures and high graphics (added on 31 Dec)
- `src/g4d_smooth.js` and `src/g4b_fast.js`. While the camera zooms, the ground is drawn from small pieces (16 dots for a block, like the textures) at the size of the moment, and not block by block any more. When the zoom rests, the full-size pieces are made, at most `FW.max` in one picture. At rest the picture is the same as before, dot by dot (`samepic.js`).
- `groundCut`: sky and landscape are not painted where solid ground covers the whole width of the picture.
- Between two of the 60 steps a second everything is drawn in between (`SM`): particles, damage numbers, swings, rain, clouds, the camera (by time, not by picture) and the slow motion after a great hit. So 144 pictures a second look like 144.
- Settings, Sound & Display, Graphics: Normal or High. High is motion blur for what is really fast (`smTrail`, `smBlur`, `smSwing`, `smProj`, `smBit`): faint copies along the way it came, the thing itself stays sharp. Running does not blur. Normal is the default.
- Tests: `samepic.js OLD NEW K OF`, `zoomcmp.js`, `dprof.js`, `dstart.js FILE`, `dfight.js FILE`, `hz.js FILE HZ`, `blurshot.js OUT`, `gfxset.js OUT W H [touch]`.

## The skill test, easier and more alive (changed on 31 Dec)
- Feedback of a real player: even the first round was too hard. A made-up casual person (`twcasual.js`) shows why: against the weakest bot of then he goes even, against the next level he wins hardly ever, and the test began above that.
- New levels below 0, down to -5 (`TWLO`, `TWZT`, `twRest` in `src/g3c_twins.js`): they see everything later and again and again stop for a breath.
- Two scales: `TWLAB` is the rating people see, the same for every kit and evenly spread over how well somebody plays (about 780: plays now and then). `TWINELO` is what that is worth in a fight, measured with 19 000 fights of 75 seconds (`measure.js`, `twfit.py`, `twconst.py`). Ratings from before are moved to the new scale once (`skMove`, `normRanked` v 2).
- The test climbs: `PLSTART` below the first guess, steps `PLUP`, down `PLDOWN`. A casual person wins about five of seven, bots of a known level are found within about 90 points.
- Every way of fighting has a tip (`tip`) and a line to say (`hi`). After a fight: what was special about it (`plWord`), and the rank moves (`plMove`).
- The run against bots starts at -3.4 and takes small steps where most people are (`RKSTEPS`). The free fight in practice has easier levels, too.

## Falling momentum and faster fireworks (added on 31 Dec)
- Real Minecraft: a hit does not reset the fall height of a smash (Minecraft Wiki, Mace), and others are seen a moment late, so somebody falling fast gets his hit in first. Here nobody is late, and a sword reached 4.6 blocks up while the mace reached 3 down.
- `CFG.fall` in `src/g1_core.js`, `fmMace`, `fmSword`, `fmFrom`, `fmHit` in `src/g2_combat.js`: the faster somebody falls, the further their mace reaches (3 to 5 blocks) and the less far swords and axes reach up at them (4.6 to about 2.9). The height stays when they are hit. Low jumps are still punished.
- In the story only the one you steer has it (`fmHas`), so the levels do not get harder. Everywhere else it is the same for both.
- Good bots know it: `twEvade` steps aside when somebody comes down from high up. `TWINELO` has been measured again.
- Fireworks: `CFG.glide.aimRocket` 14.5 (was 12), `rocket` 15.5 (was 13).
- Tests: `drop.js N` (who hits first), `rocket.js FILE`.

## Spear half as strong, three hits a second (changed on 31 Dec)
- Everywhere but the story: a lunge takes about half of a sword hit (`CFG.spear.duel`, 0.4 against 0.8 hearts), the fastest one as much as a sword (`duelMax`). Before it went past the armor and took 1 to 3 hearts. The story keeps its old spear.
- After a hit you are safe for a third of a second (`DUELIV` 20 steps, was 12): three hits a second instead of five. A smash still goes through it. The story keeps half a second.
- The practice "Spear lunge" goes by speed (`p.lungeFast`), not by damage. `TWINELO` has been measured again. Test: `wdmg.js FILE`.

## Enemies who look up (added on 31 Dec)
- `src/g3d_air.js`, everywhere but the story: whoever sees you in the air with a mace chooses an answer that fits their skill (step, juke, lunge, web, swat, up). Beginners often see nothing. `twEvade` in `g3c_twins.js` does the same for the ranked bots. Before, an unfinished attack led them right under you.
- The skill test weighs how clearly a fight was won more than who won (`plGap`, found with `gapden.py`). Test: `under.js FILE`.

## The skill test as a ladder, and fights in the air (changed on 31 Dec)
- Feedback of the owner: won all seven with Elytra mace, "the first should be easy as long as I have some skill, the last only beatable if I'm really good", in every kit.
- Why it was so easy: whoever falls is as fast as whoever runs and reaches five blocks, so nobody on foot gets away from a dive. A beginner who only dived beat the best bot 71 times of 100 (`vs.js`). Now `twAbove` and `twOut` (`src/g3c_twins.js`): somebody above him, so he takes off as well (jump, wings, rocket), flies out of the way to the side, and comes down on whoever has missed. Beginners hardly think of it (below 1.5 never, at 8 nearly always). Now the same beginner wins 7 of 100 against a good one.
- `TWINELO` for elytra, all and skyfall has been measured again (8 000 fights). With wings the levels above 5 differ a lot more now.
- `plNext` is a ladder: `PLFIRST`, `PLBELOW`, `PLUP`, `PLAGAIN`, `PLDOWN`, `PLLAST`. Checked with bots of seven levels in all seven kits (`plall.js`): the first one is won by nearly everybody, the last one hardly ever below level 6, and the rating found is closer than before (typical miss about 100, was 275 for Elytra mace).
- Practice, pearl catch: `PRCAT`. The lowest light needed the second press after 33 to 67 ms, which no hand can do; now 83 ms or more. The next pearl is ready when you have landed, because thrown in the air everything ends up higher than the light. Test: `catch2.js FILE`.
- Tests: `vs.js FILE KIT TWX STYLE LEVELS LEVELS N` (one style against all others), `plladder.js KITS` (who comes for somebody who wins everything).

## The simple menu, nicer (changed on 31 Dec)
- `src/template.html` (`#title`), `src/g8p_title.js`. The six ways to play are buttons with a picture in an inventory slot and one line that says how far you have come (`titleSay`); the rest is small below. The blue button says which chapter comes next.
- Behind it whoever the story is about stands in the free part of the picture, in every episode (`titleHero`, `titleCam`, used by `updateCamera`). The picture still rests, so the menu costs nothing.
- The logo lifts black blocks so that every letter can be read. On a phone held sideways logo and start button share a row, so that the episodes show without scrolling.
- Test: `menusizes.js FILE` (eight screens: nothing cut off, nothing overlapping, every button at least 40 high).

## More than 60 pictures a second (added on 31 Dec)
- The game has no limit of its own. With the browser's brake off it runs at over 400, at the right speed (`uncap.js`). Whoever is stuck at 60 has a screen, a system or a browser that asks 60 times a second.
- Settings, Sound & Display, More FPS (`src/g8q_fps.js`): measures how often the browser asks (`fpsAsk`), whether it draws without the graphics card (`fpsSoft`), what the game needs while playing (`fpsNote`, `fpsGot`), and says what to click on this device (`fpsSteps`).
- The iPad A16 has a 60 Hz screen: nothing can be done there.
- Test: `fpscheck.js FILE` (made-up screens from 30 to 240 Hz, five devices).

## Full screen from the Home Screen (added on 1 Jan)
- `build.py` writes `app.webmanifest`, `app/` (icons, made by `tools/app/icon.py` from real blocks) and the tags for iPhones into the website. `vercel.json` says what kind of file the manifest is.
- `src/g8r_app.js`: who can install it gets a button on the title (phones and tablets) and in Settings, Sound & Display. iPhone and iPad: a page that says where to tap. Android and PC: the browser's own question.
- An app on an iPhone's Home Screen keeps what it saves apart from Safari. So: Copy my progress in Safari, Paste my progress in the app, which asks for it the first time. `window.__save` in `template.html` packs everything that is saved except what identifies the player online; `#save=` uses the same.
- Hearts, names, messages and touch buttons keep clear of camera, clock and the bar at the bottom edge: `EDGE9`, `safeRead`, `hudSafe`, `hudWide` in `src/g4_render.js`. Before, they were partly covered in Safari sideways, too.
- On iPhones and iPads with a 120 Hz screen an app from the Home Screen is said to stay at 60, Safari can do more.
- Tests: `apptest.js` (part of publishing), `safe.js FILE OUT` (pictures with an iPhone's edges marked). Never run on a real iPhone.
- First try on a real iPhone XS Max (iOS 18, the last one it gets): the icon opened Safari. The website had sent the right tags; an older icon, a tab from before or the other address (Netlify has none of this) would explain it, and sources differ on whether iOS takes `display: fullscreen`. Since then iPhones get plain `standalone`, only Android `fullscreen` (`app-android.webmanifest`). The page asks to delete an old icon first and fits its words to the iOS version. Icons made from it open `?app=1`: if that comes up in Safari, the game says that the icon is only a bookmark and how to make the right one (`appBook`).

## Fingers, and buttons where you want them (added on 2 Jan)
- Feedback from a real iPhone: sometimes the joystick froze. Cause: a second finger that brushed the stick and left took it away from the first one, until that was lifted, too; the same after holding it through a dialogue. With random fingers it went wrong 13 times of 412 (`joyfuzz.js`), now never.
- `src/g8s_touch.js`: every finger is followed by itself (`TF`), from the touch events of the whole page, which always say who is still there (`sync`). `touchFree` lets everything go. Mouse, pen and tests come as pointer events. The stick also counts touches 26 dots beside it.
- Touch buttons (`touchEdit`; from Settings, the pause menu and the keybinds page): drag every button, its size, all sizes, how visible, a stick that follows the thumb (`joyFree`). Saved in `settings.touch9`, upright and sideways apart, as shares of the free picture (`touchPlaces`: where they stand by themselves, `touchNow`: where they are).
- Tests, both part of the regression: `joyfuzz.js FILE ROUNDS`, `touchedit.js FILE OUT`.

## When all controls froze (found on 3 Jan)
- Feedback from a real iPhone: in the Tower and online, joystick and buttons sometimes stopped. Three causes, and two that were not:
  - iPhones sometimes do not say that a finger is gone (after quick taps). The next finger found the stick or the button taken, for good. Now the newest finger always counts, and of several on the stick the one that moves steers (`TF.S`, `tfMove`); a button pressed again is let go for one step (`TF.re`). `joyfuzz.js` plays forgotten fingers.
  - Music: a phone that refuses an `<audio>` element was asked again 60 times a second, in every place whose music does not start straight from a touch. Now it is asked a few times, later and later (`MUSIC.ask`), and iPhones get the music as sound data (`MUSIC.data`), which also lets it fade there.
  - In a cobweb one walks at a quarter of the speed, and nothing said so. Now a line does (`readInput`).
  - Not the library: in a fight it paints nothing. But it kept about half a gigabyte on the graphics chip. On phones and tablets it gives that back while somebody plays (`rest`, `wake` in `library/web/main.js`).
  - Not the line: with two seconds of silence the own fighter runs on (`mpstall.js`).
- The button editor closed from outside (`closeAllOverlays`) no longer leaves the buttons dead.
- `src/g8t_notes.js`: the game keeps what it notices about itself (pictures, gaps, late touches, errors) for ten minutes. Settings, Sound & Display, "Something froze?" copies it. Nothing is sent.
- Tests: `calm.js FILE`, `mpstall.js FILE`, `librest.js FILE OUT` (full build).

