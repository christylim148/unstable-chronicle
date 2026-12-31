# Unstable Chronicle

A 2D story-mode fan game about the Unstable SMP. Live: https://uustorymode2d.vercel.app

- `src/` game code, joined in name order by `build.py`
- `src/g7zz_tower*.js` the Tower: twenty floors, three rewards to choose from after each one
- `src/g8e_duo.js` the Tower for two, `src/g8g_local.js` two players on one PC with two keyboards, with the launcher `tools/keyboards/Unstable-2-players.py` that tells the keyboards apart and opens the game
- `src/g4c_trims.js`, `src/g8h_trimpage.js` armor trims (three sets of your own), `src/g8i_ranked.js` and `src/g8j_rankfx.js` ranked games (sounds from real CC0 recordings, see `tools/sounds`): a rating for every PvP kit, the endless run against bots, finding an opponent
- `src/g8k_practice.js` practice (one hard move at a time, shown in the game itself), `src/g8l_rush.js` the boss rush (ten enemies of the episodes against one clock)
- `src/g3d_air.js` whoever sees you above them with a mace gets out of the way, as well as they can
- `src/g7zz_tower5.js` what the enemies in the Tower bring with them: cobwebs, TNT minecarts, bosses who change weapons
- `src/g8o_shop.js` coins and the shop: coins for beating enemies, spent on skins, trim patterns and trim materials. Looks only, nobody gets stronger
- `src/g4b_fast.js`, `src/g4d_smooth.js` the ground in few strokes, pictures between two steps of the game, and the motion blur of high graphics
- `src/g8n_test.js` the skill test for the first ranked rating against `src/g3c_twins.js`, bots who carry exactly what you carry; `src/g8m_skill.js` the first rating without a test, from everything you have played
- `library/` the 3D library (main menu), `library/PLAN.md` history and working notes, `library/BUILDS.md` builds against the real pictures
- `flame/` research for the FlameFrags episodes
- `assets/` skins, covers, sounds; `site/` an older published page in one file, playable as it is; `build.py` writes the current website to `dist/web`
- `tools/testkit/` scripts for checking, testing and publishing. They expect to be in `/tmp/t`

To build again you also need the vanilla textures (`minecraft_26.3_textures.zip`, unpacked to `/tmp/mc_tex`); they are not in this repository.

The library pictures that `build.py` reads from `/tmp/lib/dev/a` are kept in `library/devassets/a`; copy them there first.

Fan project, not affiliated with Mojang or the creators. Minecraft textures and sounds belong to Mojang. Reference pictures and facts come from the Unstable Universe wiki (text CC BY-SA). The full transcripts and the reference pictures are not included.
