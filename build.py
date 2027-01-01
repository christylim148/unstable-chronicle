# Builds dist/index.html: packs the real Minecraft 26.3 textures used by the game into one atlas,
# embeds the player skins, armor layers and sounds, and inlines the game script.
# Usage: python3 -I build.py <textures_dir> <out_html>
import sys, os, json, base64, io
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
TEX = sys.argv[1] if len(sys.argv) > 1 else '/tmp/mc_tex/textures'
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'dist', 'index.html')

def tex(p):
    return Image.open(os.path.join(TEX, p + '.png')).convert('RGBA')

def tint(im, rgb):
    px = im.load(); out = im.copy(); po = out.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            po[x, y] = (r * rgb[0] // 255, g * rgb[1] // 255, b * rgb[2] // 255, a)
    return out

GRASS = (0x91, 0xBD, 0x59); OAK = (0x77, 0xAB, 0x2F); SPRUCE = (0x61, 0x99, 0x61)
items = {}   # key -> Image

# ---------- blocks ----------
BLOCKS = ['stone', 'deepslate', 'dirt', 'coarse_dirt', 'cobblestone', 'mossy_cobblestone', 'stone_bricks', 'cracked_stone_bricks',
          'mossy_stone_bricks', 'bedrock', 'sand', 'sandstone', 'gravel', 'obsidian', 'crying_obsidian', 'end_stone', 'end_stone_bricks',
          'purpur_block', 'purpur_pillar', 'gold_block', 'raw_gold_block', 'quartz_block_side', 'quartz_pillar', 'quartz_bricks',
          'chiseled_quartz_block', 'glowstone', 'oak_planks', 'spruce_planks', 'dark_oak_planks', 'oak_log', 'spruce_log', 'dark_oak_log',
          'hay_block_side', 'farmland', 'tnt_side', 'tnt_top', 'beacon', 'glass', 'purple_stained_glass', 'amethyst_block', 'netherite_block',
          'coal_ore', 'iron_ore', 'gold_ore', 'diamond_ore', 'redstone_ore', 'lapis_ore', 'copper_ore', 'bookshelf', 'barrel_side',
          'cobweb', 'dead_bush', 'wheat_stage0', 'wheat_stage2', 'wheat_stage7', 'poppy', 'dandelion', 'end_rod', 'chorus_plant', 'chorus_flower',
          'lantern', 'torch', 'soul_lantern', 'iron_bars', 'dispenser_front', 'redstone_block', 'snow', 'podzol_side', 'stripped_spruce_log',
          'polished_blackstone_bricks', 'blackstone', 'gilded_blackstone', 'purple_shulker_box', 'black_concrete', 'white_concrete', 'red_wool',
          'calcite', 'smooth_stone', 'ladder', 'crafting_table_front', 'chiseled_stone_bricks',
          'jungle_log', 'bone_block_side', 'blue_stained_glass', 'deepslate_bricks', 'cornflower', 'netherrack', 'warped_planks',
          'red_mushroom_block', 'mushroom_stem', 'moss_block', 'sculk', 'sculk_shrieker_top', 'mud_bricks', 'packed_mud', 'bamboo_block', 'vine',
          'cobbled_deepslate', 'deepslate_tiles', 'tuff', 'basalt_side', 'polished_basalt_side', 'warped_wart_block', 'oxidized_copper', 'prismarine', 'dark_prismarine', 'observer_front', 'piston_side', 'slime_block', 'honey_block_side', 'redstone_lamp_on', 'nether_wart_block', 'smooth_basalt', 'tuff_bricks', 'polished_tuff', 'packed_ice', 'clay', 'prismarine_bricks', 'warped_nylium_side', 'polished_andesite', 'andesite', 'nether_bricks', 'cracked_nether_bricks', 'chiseled_deepslate', 'cracked_deepslate_bricks', 'ochre_froglight_side', 'pearlescent_froglight_side', 'polished_diorite', 'mangrove_planks', 'stripped_mangrove_log', 'quartz_block_bottom', 'red_nether_bricks', 'shroomlight', 'diorite', 'chiseled_quartz_block_top', 'purple_concrete', 'oxidized_cut_copper', 'birch_log', 'polished_blackstone', 'gray_concrete', 'light_gray_concrete', 'rail', 'powered_rail_on',
          # episode 23 (I Mastered Minecraft Combat): picked by matching the wiki screenshots' colours to block textures
          'blue_ice', 'red_sand', 'red_sandstone', 'cut_red_sandstone', 'terracotta', 'orange_terracotta', 'yellow_terracotta', 'brown_terracotta', 'red_terracotta',
          'white_terracotta', 'light_gray_terracotta', 'jungle_planks', 'stripped_jungle_log', 'bamboo_planks', 'birch_planks', 'shulker_box', 'black_shulker_box',
          'orange_shulker_box', 'diamond_block', 'iron_block', 'cave_vines_lit', 'cave_vines_plant_lit', 'sweet_berry_bush_stage3', 'black_wool', 'yellow_wool', 'white_wool',
          'oak_trapdoor', 'red_concrete', 'red_carpet_dummy', 'cartography_table_side1', 'anvil_dummy', 'mossy_stone_brick_dummy', 'stripped_dark_oak_log', 'stripped_birch_log', 'birch_door_dummy',
          'reinforced_deepslate_side', 'soul_sand', 'magma_dummy', 'white_bed_dummy', 'smoker_front', 'loom_front', 'grindstone_side', 'enchanting_table_side', 'ender_chest_dummy']
BLOCKS = [b for b in BLOCKS if not b.endswith('_dummy')]
# layouts of real builds (tools/facade.py): name -> [columns, rows, blocks, cells]
FAC = {}
for _f in sorted(os.listdir(os.path.join(ROOT, 'assets', 'facades'))):
    if _f.endswith('.json') and _f != 'specs.json':
        _d = json.load(open(os.path.join(ROOT, 'assets', 'facades', _f))); FAC[_f[:-5]] = [_d['w'], _d['h'], _d['pal'], ''.join(_d['rows'])]; BLOCKS += [n for n in _d['pal'] if n not in BLOCKS and n not in ('X', 'water')]
# episode 30 (The Eggchan Empire): matched to the frames of the video and the wiki's shot of the finished civilization
BLOCKS += ['muddy_mangrove_roots_side', 'cracked_deepslate_tiles', 'polished_deepslate', 'blue_concrete', 'light_blue_concrete', 'pink_terracotta', 'melon_side', 'sugar_cane', 'spawner',
           'light_blue_stained_glass', 'jukebox_side', 'note_block', 'redstone_torch', 'target_side', 'brewing_stand', 'lectern_front', 'smithing_table_front', 'magma', 'stripped_bamboo_block',
           'bamboo_mosaic', 'mud', 'stripped_oak_log', 'sea_lantern', 'acacia_planks', 'lapis_block', 'white_stained_glass', 'tinted_glass', 'iron_chain', 'dripstone_block', 'emerald_block',
           'mangrove_log', 'pale_oak_planks', 'pale_oak_log', 'warped_stem', 'blue_terracotta', 'dried_kelp_side', 'cut_copper', 'crafter_north', 'composter_side', 'cauldron_side', 'soul_soil', 'soul_torch',
           'azalea_leaves', 'flowering_azalea_leaves', 'oak_door_bottom', 'oak_door_top', 'dark_oak_door_bottom', 'dark_oak_door_top', 'iron_door_bottom', 'iron_door_top', 'bamboo_door_bottom', 'bamboo_door_top',
           'red_carpet_dummy2', 'light_gray_wool', 'gray_wool', 'blue_wool', 'brown_mushroom_block', 'stripped_mangrove_log', 'big_dripleaf_top', 'cyan_terracotta', 'black_terracotta', 'gray_terracotta', 'light_gray_stained_glass']
# episode 3 (Breaking Into Minecraft's Most Illegal Vault): matched to the wiki's ten screenshots of the episode and the pictures of the Wonders
BLOCKS += ['magenta_concrete', 'cyan_concrete', 'magenta_stained_glass', 'pink_concrete', 'purple_wool', 'light_blue_wool', 'magenta_wool', 'cyan_stained_glass', 'pink_stained_glass', 'verdant_froglight_side', 'smooth_quartz_dummy',
           'chiseled_polished_blackstone', 'cracked_polished_blackstone_bricks', 'nether_brick_fence_dummy', 'cut_sandstone', 'chiseled_sandstone', 'sandstone_top', 'acacia_leaves_dummy', 'warped_trapdoor_dummy', 'iron_trapdoor',
           'lever', 'redstone_wall_torch_dummy', 'stone_button_dummy', 'oak_sign_dummy', 'chain_command_block_front_dummy', 'end_portal_frame_side', 'bubble_dummy', 'kelp_plant_dummy', 'seagrass_dummy', 'tube_coral_block', 'brain_coral_block',
           'blue_glazed_terracotta', 'candle_dummy', 'white_candle_lit', 'chiseled_deepslate', 'purple_terracotta', 'dirt_path_side', 'soul_sand', 'ice', 'cherry_planks', 'stripped_cherry_log', 'sculk_vein', 'exposed_copper', 'weathered_copper', 'granite', 'polished_granite', 'gray_glazed_terracotta', 'dark_oak_trapdoor']
# episode 6 (It's Impossible to Catch this Player): the Zam Empire's throne room and houses, ParrotX2's beach, the ice mountain, the trial chamber
BLOCKS += ['yellow_concrete', 'black_glazed_terracotta', 'honeycomb_block', 'chiseled_tuff', 'chiseled_tuff_bricks', 'chiseled_copper', 'copper_block', 'copper_grate', 'waxed_copper_dummy', 'copper_bulb', 'oxidized_copper_bulb_lit', 'copper_bulb_lit', 'heavy_core',
           'trial_spawner_side_active', 'trial_spawner_side_inactive', 'trial_spawner_side_active_ominous', 'vault_front_on', 'vault_front_off', 'vault_front_on_ominous', 'vault_front_ejecting_ominous', 'snow_block_dummy', 'powder_snow', 'bubble_coral_block', 'fire_coral_block', 'horn_coral_block',
           'tube_coral', 'brain_coral', 'fire_coral', 'horn_coral', 'chiseled_stone_bricks', 'end_portal_frame_top', 'cartography_table_side3', 'birch_door_bottom', 'birch_door_top', 'birch_trapdoor', 'spruce_trapdoor', 'dirt_path_top', 'lily_of_the_valley', 'pink_tulip', 'bell_dummy',
           'orange_wool', 'orange_concrete', 'red_mushroom', 'brown_mushroom', 'cobbled_deepslate', 'andesite', 'white_glazed_terracotta', 'polished_basalt_side', 'spruce_door_bottom', 'spruce_door_top', 'stonecutter_side', 'observer_back', 'sticky_piston_dummy', 'piston_top_sticky', 'light_blue_glazed_terracotta', 'green_concrete', 'lime_concrete', 'gray_stained_glass', 'black_stained_glass']
# episode 8 (I Created Minecraft's Greatest Civilization): the shed, the farms, the villagers' pen, Horace's walls
BLOCKS += ['pumpkin_side', 'carved_pumpkin', 'attached_pumpkin_stem', 'red_tulip', 'white_tulip', 'orange_tulip', 'dripstone_block', 'pointed_dripstone_up_tip', 'pointed_dripstone_up_middle', 'pointed_dripstone_up_base', 'pointed_dripstone_down_tip', 'pointed_dripstone_down_middle', 'fletching_table_front', 'blast_furnace_front', 'composter_side',
           'orange_concrete_powder', 'white_concrete_powder', 'orange_terracotta', 'wheat_stage4', 'wheat_stage6', 'mud_bricks', 'packed_mud', 'dirt_path_side', 'coarse_dirt', 'oak_leaves', 'spruce_trapdoor', 'magma', 'nether_wart_block', 'bubble_dummy', 'stripped_spruce_log', 'black_bed_dummy', 'cracked_polished_blackstone_bricks', 'smithing_table_front', 'cobbled_deepslate']
# episode 10 (Why I Destroyed the Unstable SMP): PrinceZam's statue, Spoke's End base, FerreMC's tower, the Treasure Hunters' office, Rekrap2's tree
BLOCKS += ['lodestone_side', 'lodestone_top', 'green_wool', 'red_wool', 'black_wool', 'gray_wool', 'sponge', 'emerald_ore', 'sculk', 'sculk_sensor_side', 'sculk_sensor_tendril_active_dummy', 'light_blue_concrete', 'jungle_planks', 'stripped_acacia_log', 'acacia_log', 'acacia_leaves', 'activator_rail', 'rail', 'tripwire_hook_dummy', 'mangrove_leaves', 'dark_oak_leaves', 'red_nether_bricks', 'end_stone_bricks', 'quartz_block_bottom', 'melon_side', 'melon_top', 'birch_log']
# episode 13 (The PrinceZam Empire War): the obsidian ceiling, the renovated civilization, Roshambogames' camp and arena, yungwillx's house, the prison
BLOCKS += ['crimson_planks', 'crimson_stem', 'purpur_block', 'purpur_pillar_side', 'warped_planks', 'stripped_warped_stem', 'sandstone', 'sandstone_top', 'cut_sandstone', 'pink_terracotta', 'podzol_side', 'light_blue_wool', 'white_wool', 'blue_wool', 'beehive_front', 'beehive_side', 'bell_side', 'carrots_stage3', 'potatoes_stage3', 'light_gray_concrete', 'snow', 'cake_side', 'iron_bars', 'nether_wart_block', 'red_nether_bricks', 'dispenser_front', 'sculk_sensor_side', 'stone_bricks', 'bookshelf']
# episode 14 (How I Escaped Minecraft's Largest Prison): a world in a box
BLOCKS += ['cherry_leaves', 'cherry_log', 'cherry_planks', 'pink_petals', 'jungle_log', 'jungle_leaves', 'powder_snow', 'snow', 'packed_ice', 'blue_ice', 'ice', 'grass_block_snow', 'melon_side', 'enchanting_table_side', 'emerald_ore', 'diamond_ore', 'deepslate_diamond_ore', 'iron_ore', 'deepslate_iron_ore', 'amethyst_block', 'moss_block', 'cave_vines_lit', 'rooted_dirt', 'scaffolding_side', 'dripstone_block', 'honey_block_side', 'anvil', 'powered_rail_on', 'sunflower_front', 'tall_grass_top', 'tall_grass_bottom', 'acacia_log', 'acacia_leaves', 'clay', 'red_stained_glass', 'blue_stained_glass', 'green_stained_glass', 'lime_stained_glass', 'light_blue_stained_glass', 'cobweb', 'oak_trapdoor', 'hay_block_side', 'red_terracotta', 'lime_terracotta', 'light_blue_terracotta']
# episode 17 (How I Solved Minecraft's Largest Escape Room)
BLOCKS += ['ancient_debris_side', 'iron_chain', 'copper_grate', 'exposed_copper_grate', 'weathered_copper_grate', 'oxidized_copper_grate', 'exposed_copper', 'weathered_copper', 'oxidized_copper', 'copper_bulb', 'copper_bulb_lit', 'hopper_outside', 'raw_copper_block', 'crafter_north', 'pink_concrete_powder', 'lectern_front', 'brewing_stand', 'grindstone_side', 'target_side', 'magma', 'red_sand', 'red_sandstone', 'terracotta', 'gold_ore', 'orange_terracotta', 'yellow_terracotta', 'brown_terracotta', 'white_terracotta', 'light_gray_terracotta', 'red_nether_bricks', 'nether_bricks', 'spawner', 'spruce_trapdoor', 'birch_trapdoor', 'dark_oak_trapdoor', 'jungle_trapdoor', 'iron_door_bottom', 'iron_door_top', 'black_carpet_dummy', 'target_top', 'end_portal_frame_side', 'end_portal_frame_eye', 'redstone_torch', 'tripwire_hook', 'bedrock', 'polished_deepslate', 'chiseled_deepslate']
# episode 20 (I Discovered a Minecraft Sky Civilization)
BLOCKS += ['quartz_block_side', 'quartz_bricks', 'quartz_pillar', 'white_concrete', 'end_stone_bricks', 'dark_prismarine', 'prismarine_bricks', 'warped_planks', 'warped_wart_block', 'end_rod', 'lightning_rod', 'polished_andesite', 'andesite', 'jungle_planks', 'spruce_planks', 'birch_planks', 'sweet_berry_bush_stage3', 'bamboo_stalk', 'cactus_side', 'green_terracotta', 'green_concrete', 'moss_block', 'pink_wool', 'orange_concrete', 'pumpkin_side', 'jack_o_lantern', 'blackstone', 'polished_blackstone_bricks', 'red_nether_bricks', 'brown_terracotta', 'yellow_terracotta', 'ochre_froglight_side', 'snow', 'packed_ice', 'scaffolding_side', 'bee_nest_front', 'honey_block_side', 'honeycomb_block', 'granite', 'diorite', 'gray_concrete', 'bricks', 'cyan_stained_glass', 'hay_block_side', 'wheat_stage7', 'birch_log', 'warped_stem', 'nether_portal', 'loom_side', 'red_concrete', 'black_concrete', 'white_wool', 'yellow_wool', 'glass', 'spruce_log', 'dark_oak_planks', 'end_stone', 'soul_sand']
# episode 26 (Unstable SMP: The Mafia)
BLOCKS += ['mangrove_log', 'mangrove_roots_side', 'mangrove_planks', 'mud', 'packed_mud', 'polished_basalt_side', 'deepslate_bricks', 'cut_copper', 'exposed_cut_copper', 'beacon', 'carrots_stage3', 'sculk_sensor_side', 'sculk_shrieker_side', 'yellow_stained_glass', 'white_stained_glass', 'sandstone_top', 'cut_sandstone', 'smooth_stone', 'light_gray_concrete', 'redstone_lamp', 'redstone_lamp_on', 'tnt_side', 'rail', 'chiseled_polished_blackstone', 'mossy_cobblestone', 'soul_lantern', 'piston_side', 'netherite_block']
# episode 28 (Unstable SMP: After The Mafia)
BLOCKS += ['red_mushroom_block', 'mushroom_block_inside', 'mushroom_stem', 'pale_oak_planks', 'pale_oak_log', 'stripped_pale_oak_log', 'pale_oak_leaves', 'pale_moss_block', 'pale_hanging_moss', 'creaking_heart', 'creaking_heart_awake', 'resin_block', 'resin_bricks', 'sponge', 'wet_sponge', 'prismarine', 'prismarine_bricks', 'dark_prismarine', 'sea_lantern', 'bell_side', 'orange_concrete', 'yellow_concrete', 'purple_concrete', 'pale_oak_door_bottom', 'pale_oak_door_top', 'stone_bricks', 'cake_side']
# episode 36 (I Explored an Abandoned Minecraft Civilization)
BLOCKS += ['twisting_vines', 'twisting_vines_plant', 'amethyst_cluster', 'budding_amethyst', 'cyan_wool', 'glow_lichen', 'warped_fungus', 'warped_roots', 'nether_sprouts', 'lapis_block', 'quartz_bricks', 'light_gray_wool', 'polished_diorite', 'polished_andesite']
BLOCKS += ['spruce_door_bottom', 'spruce_door_top', 'chiseled_nether_bricks', 'hopper_outside', 'oak_sapling', 'orange_tulip', 'red_tulip', 'purple_shulker_box', 'crimson_fungus', 'end_portal_frame_side', 'red_mushroom_block', 'rooted_dirt', 'packed_mud', 'warped_wart_block', 'chiseled_bookshelf_occupied', 'quartz_bricks', 'sculk_catalyst_side', 'cave_vines_lit', 'cave_vines_plant_lit', 'pointed_dripstone_up_tip', 'pointed_dripstone_down_tip', 'open_eyeblossom', 'potatoes_stage3', 'carrots_stage3', 'wheat_stage7', 'piston_top', 'copper_block', 'raw_gold_block', 'light_gray_stained_glass', 'cut_red_sandstone', 'jukebox_side', 'target_side', 'observer_front', 'dispenser_front', 'lever_on_dummy', 'redstone_lamp_on', 'redstone_lamp', 'netherrack', 'magma', 'dead_brain_coral_block', 'clay', 'mossy_cobblestone', 'resin_clump_dummy', 'crafting_table_front', 'heavy_core', 'prismarine', 'dripstone_block', 'red_terracotta', 'exposed_cut_copper', 'cut_copper', 'copper_block', 'copper_grate', 'copper_bulb_lit', 'mud_bricks', 'light_gray_concrete', 'furnace_front', 'copper_torch', 'closed_eyeblossom', 'firefly_bush', 'pale_moss_block', 'deepslate_gold_ore', 'deepslate_coal_ore', 'white_concrete_powder', 'chiseled_bookshelf_occupied', 'frosted_ice_0', 'wheat_stage2', 'bell_side', 'cracked_deepslate_tiles', 'deepslate_tiles', 'soul_lantern', 'pointed_dripstone_down_tip', 'pointed_dripstone_down_middle', 'pointed_dripstone_up_tip', 'dripstone_block', 'granite', 'polished_granite', 'pale_oak_planks', 'pale_oak_log', 'yellow_terracotta', 'yellow_concrete', 'yellow_wool', 'grindstone_side', 'warped_planks', 'dark_prismarine', 'tuff_bricks', 'chiseled_tuff_bricks', 'polished_tuff', 'sculk_catalyst_side', 'verdant_froglight_side', 'verdant_froglight_top', 'hay_block_side', 'cornflower', 'stripped_spruce_log', 'packed_mud', 'mud_bricks', 'lime_wool', 'purple_glazed_terracotta', 'diorite', 'polished_diorite', 'calcite', 'farmland_moist', 'wheat_stage7', 'enchanting_table_side', 'enchanting_table_top', 'ancient_debris_side', 'ancient_debris_top', 'blue_ice', 'basalt_side', 'smooth_basalt', 'allium', 'red_mushroom_block', 'brown_mushroom_block', 'mushroom_stem', 'crimson_hyphae_dummy', 'pink_concrete', 'cherry_log', 'cherry_leaves', 'cherry_planks', 'pink_petals_dummy', 'snow_block', 'packed_ice', 'blue_ice', 'dropper_front', 'tuff_bricks', 'chiseled_tuff', 'mossy_stone_bricks', 'cracked_deepslate_bricks', 'red_concrete', 'target_side', 'sponge', 'wet_sponge', 'raw_gold_block', 'lectern_front', 'bamboo_block', 'stripped_bamboo_block', 'bamboo_mosaic', 'budding_amethyst', 'amethyst_cluster', 'jukebox_top', 'dead_tube_coral_block', 'brain_coral_block', 'fire_coral_block', 'horn_coral_block', 'redstone_block', 'moss_block', 'piston_top', 'sticky_piston_dummy', 'observer_front', 'dark_prismarine', 'prismarine', 'sea_lantern', 'tube_coral_block', 'kelp', 'kelp_plant', 'seagrass', 'cyan_wool', 'lime_wool', 'target_side', 'redstone_lamp', 'redstone_lamp_on', 'composter_side', 'smithing_table_front', 'oak_leaves', 'spruce_log', 'hay_block_side', 'farmland', 'coarse_dirt', 'melon_side', 'ender_chest_dummy', 'snow', 'red_mangrove_dummy', 'mangrove_leaves', 'mangrove_log', 'mangrove_roots_side', 'cactus_side', 'granite', 'polished_granite', 'diorite', 'polished_diorite', 'exposed_copper', 'weathered_cut_copper', 'chiseled_stone_bricks', 'oak_door_bottom', 'oak_door_top', 'iron_door_bottom', 'iron_door_top', 'dispenser_front', 'light_blue_stained_glass', 'cyan_stained_glass', 'beehive_front', 'bee_nest_front', 'oxidized_copper', 'oxidized_cut_copper', 'weathered_copper', 'polished_deepslate', 'chiseled_deepslate', 'smooth_sandstone_dummy', 'stripped_bamboo_block', 'bamboo_planks', 'cut_red_sandstone', 'red_sandstone', 'terracotta', 'orange_terracotta', 'red_terracotta', 'yellow_terracotta', 'brown_terracotta', 'birch_leaves', 'cornflower', 'dandelion', 'sugar_cane', 'rail', 'powered_rail', 'blast_furnace_front_on', 'emerald_block', 'lapis_block', 'chiseled_bookshelf_occupied', 'red_carpet_dummy', 'powder_snow', 'mud_bricks', 'birch_planks', 'birch_log', 'stripped_birch_log', 'spruce_leaves', 'brewing_stand_dummy', 'elder_dummy', 'mycelium_side', 'red_mushroom_block', 'brown_mushroom_block', 'mushroom_stem', 'red_mushroom', 'brown_mushroom', 'chiseled_polished_blackstone', 'cut_copper', 'waxed_dummy', 'smoker_front_on', 'cauldron_side', 'spruce_trapdoor', 'gold_block', 'sticky_piston_dummy', 'oak_door_top_dummy', 'bell_side_dummy', 'crimson_roots', 'tuff_bricks', 'chiseled_tuff_bricks', 'chiseled_tuff', 'polished_tuff', 'oxidized_cut_copper', 'verdant_froglight_side', 'lime_stained_glass', 'green_stained_glass', 'soul_soil', 'pale_moss_block', 'pale_oak_log', 'emerald_block', 'chiseled_deepslate', 'basalt_side', 'polished_basalt_side', 'wither_rose', 'golden_carrot_dummy', 'lime_wool', 'raw_iron_block', 'orange_stained_glass', 'blue_orchid', 'azure_bluet', 'nether_portal', 'soul_sand', 'nether_wart_block', 'red_sandstone', 'cut_red_sandstone', 'smooth_red_sandstone_dummy', 'cactus_side', 'mycelium_side', 'red_carpet_dummy', 'copper_block', 'slime_block', 'observer_front', 'redstone_block', 'deepslate_bricks', 'polished_deepslate', 'gray_stained_glass', 'blue_stained_glass', 'light_blue_stained_glass', 'cracked_deepslate_bricks', 'polished_blackstone', 'smooth_basalt', 'jungle_planks', 'jungle_log', 'jungle_leaves', 'mangrove_leaves', 'coal_block', 'pink_wool', 'prismarine_bricks', 'dark_prismarine', 'sea_lantern', 'tube_coral_block', 'brain_coral_block', 'bamboo_block', 'brown_mushroom_block', 'stripped_mangrove_log', 'oak_trapdoor', 'white_glazed_terracotta', 'orange_wool', 'red_terracotta', 'yellow_terracotta', 'white_terracotta', 'smooth_stone', 'scaffolding_side', 'end_stone_bricks', 'mud_bricks', 'nether_bricks', 'red_nether_bricks', 'cut_sandstone', 'smooth_quartz_dummy', 'polished_diorite', 'orange_terracotta', 'moss_block', 'mangrove_planks', 'raw_gold_block', 'yellow_concrete', 'yellow_wool', 'polished_diorite', 'chiseled_quartz_block', 'emerald_block', 'brewing_stand', 'smithing_table_front', 'purple_terracotta', 'lapis_block', 'amethyst_block', 'polished_andesite', 'red_terracotta', 'light_gray_terracotta', 'observer_side', 'vault_front_on_ominous', 'vault_front_on', 'vault_side_on', 'cherry_planks', 'red_sand', 'red_terracotta', 'orange_terracotta', 'yellow_terracotta', 'white_terracotta', 'terracotta', 'mycelium_side', 'podzol_side', 'dripstone_block', 'magenta_glazed_terracotta', 'dark_prismarine', 'sea_lantern', 'mossy_stone_bricks']
BLOCKS = [b for b in dict.fromkeys(BLOCKS) if not b.endswith('_dummy') and not b.endswith('_dummy2')]
BLOCKS = [b for b in BLOCKS if os.path.exists(os.path.join(TEX, 'block', {'purpur_pillar': 'purpur_pillar_side', 'quartz_pillar': 'quartz_pillar_side'}.get(b, b) + '.png'))]
for b in BLOCKS:
    src = {'purpur_pillar': 'purpur_pillar_side', 'quartz_pillar': 'quartz_pillar_side', 'hay_block_side': 'hay_block_side'}.get(b, b)
    items['b:' + b] = tex('block/' + src)
# tinted blocks
side = tex('block/grass_block_side'); side.alpha_composite(tint(tex('block/grass_block_side_overlay'), GRASS)); items['b:grass_block_side'] = side
items['b:grass_block_top'] = tint(tex('block/grass_block_top'), GRASS)
items['b:grass_block_snow'] = tex('block/grass_block_snow')
items['b:oak_leaves'] = tint(tex('block/oak_leaves'), OAK)
items['b:spruce_leaves'] = tint(tex('block/spruce_leaves'), SPRUCE)
items['b:jungle_leaves'] = tint(tex('block/jungle_leaves'), (0x30, 0xBB, 0x0B))
items['b:mangrove_leaves'] = tint(tex('block/mangrove_leaves'), (0x92, 0xC6, 0x48))
items['b:dark_oak_leaves'] = tint(tex('block/dark_oak_leaves'), OAK)
# the purple trees of NULL's End Capital
items['b:purple_leaves'] = tint(tex('block/cherry_leaves'), (0xB0, 0x78, 0xFF))
items['b:vine'] = tint(tex('block/vine'), OAK)
items['b:tall_grass_top'] = tint(tex('block/tall_grass_top'), GRASS)
items['b:tall_grass_bottom'] = tint(tex('block/tall_grass_bottom'), GRASS)
lava = tex('block/lava_still'); items['b:lava'] = lava.crop((0, 0, 16, 16))
items['b:short_grass'] = tint(tex('block/short_grass'), GRASS)
items['b:fern'] = tint(tex('block/fern'), GRASS)
for _n in ('large_fern_bottom', 'large_fern_top'): items['b:' + _n] = tint(tex('block/' + _n), GRASS)
for _n in ('rose_bush', 'lilac', 'peony'):
    for _h in ('_bottom', '_top'): items['b:' + _n + _h] = tex('block/' + _n + _h)
for _n in ('deepslate_redstone_ore', 'deepslate_lapis_ore', 'hanging_roots', 'nether_gold_ore'): items['b:' + _n] = tex('block/' + _n)
items['b:acacia_leaves'] = tint(tex('block/acacia_leaves'), OAK)
items['b:birch_leaves'] = tint(tex('block/birch_leaves'), (0x80, 0xA7, 0x55))
# jungle floor grass (the jungle biome's own green)
JUNGLE = (0x59, 0xC9, 0x3C)
js = tex('block/grass_block_side'); js.alpha_composite(tint(tex('block/grass_block_side_overlay'), JUNGLE)); items['b:jungle_grass_side'] = js
items['b:jungle_short_grass'] = tint(tex('block/short_grass'), JUNGLE)
items['b:jungle_fern'] = tint(tex('block/fern'), JUNGLE)
items['b:water'] = tint(tex('block/water_still').crop((0, 0, 16, 16)), (0x3F, 0x76, 0xE4))
# the biomes of the duels, in the exact colours of the game (Minecraft Wiki, "Block colors"): grass from the side and from above, short and tall grass, ferns
for _b, _c in dict(birch=0x88BB67, meadow=0x83BB6D, cherry=0xB6DB61, taiga=0x86B783, savanna=0xBFB755, pale=0x778272).items():
    _c = (_c >> 16, _c >> 8 & 255, _c & 255); _s = tex('block/grass_block_side'); _s.alpha_composite(tint(tex('block/grass_block_side_overlay'), _c)); items['b:grass_%s_side' % _b] = _s
    for _n, _f in (('grass_%s_top', 'grass_block_top'), ('sgrass_%s', 'short_grass'), ('tgrass_%s_bottom', 'tall_grass_bottom'), ('tgrass_%s_top', 'tall_grass_top'), ('bush_%s', 'bush')): items['b:' + _n % _b] = tint(tex('block/' + _f), _c)
for _n in ('fern', 'large_fern_bottom', 'large_fern_top'): items['b:taiga_' + _n] = tint(tex('block/' + _n), (0x86, 0xB7, 0x83))
items['b:acacia_savanna_leaves'] = tint(tex('block/acacia_leaves'), (0xAE, 0xA4, 0x2A))
for _n in ('short_dry_grass', 'tall_dry_grass', 'cactus_side', 'cactus_flower', 'pale_hanging_moss', 'pale_hanging_moss_tip', 'closed_eyeblossom', 'open_eyeblossom', 'sweet_berry_bush_stage2', 'sweet_berry_bush_stage3', 'lily_of_the_valley', 'pale_moss_block', 'cherry_log', 'cherry_leaves', 'acacia_log', 'pale_oak_log', 'pale_oak_leaves', 'melon_side', 'birch_log', 'sandstone', 'red_sandstone', 'podzol_top', 'snow', 'cactus_top', 'sandstone_top'):
    items.setdefault('b:' + _n, tex('block/' + _n).crop((0, 0, 16, 16)))
# flowers that lie flat on their stems, seen from the side: three dots high, as in the model
def _flat(name, spots):
    im, src, st = Image.new('RGBA', (16, 16), (0, 0, 0, 0)), tex('block/' + name), (0x6F, 0xA0, 0x3E, 255)
    for x, w, h, sy in spots:
        im.putpixel((x + w // 2, 15), st)
        if h > 1: im.putpixel((x + w // 2, 14), st)
        row = [src.getpixel((q, sy)) for q in range(16)]; row = [q for q in row if q[3] > 0]
        for i in range(w): im.putpixel((x + i, 15 - h), row[(i * 2 + x) % len(row)])
    return im
items['b:petals_side'] = _flat('pink_petals', [(0, 3, 2, 3), (3, 4, 1, 12), (7, 4, 2, 3), (10, 3, 1, 12), (12, 4, 2, 11)])
items['b:wild_side'] = _flat('wildflowers', [(1, 3, 1, 4), (4, 3, 2, 12), (8, 3, 1, 6), (11, 4, 2, 12)])
for _n, _f, _h in (('snow_layer', 'snow', 2), ('pale_carpet', 'pale_moss_block', 1)):
    _s = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); _s.paste(tex('block/' + _f).crop((0, 0, 16, _h)), (0, 16 - _h)); items['b:' + _n] = _s
# bamboo: the model is a thin 2-3 px stalk, so a cell shows three stalks (with leaves in the leafy version)
st = tex('block/bamboo_stalk'); bam = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
for x in (2, 8, 13): bam.paste(st.crop((0, 0, 2, 16)), (x, 0))
items['b:bamboo_stalks'] = bam
bl = bam.copy(); bl.alpha_composite(tex('block/bamboo_large_leaves')); items['b:bamboo_leafy'] = bl
# fences: the model's posts and rails, cut from the planks
def fence(planks):
    t = tex('block/' + planks); f = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    f.paste(t.crop((0, 1, 16, 4)), (0, 2)); f.paste(t.crop((0, 9, 16, 12)), (0, 8)); f.paste(t.crop((6, 0, 10, 16)), (6, 0)); return f
items['b:bamboo_fence'] = fence('bamboo_planks'); items['b:dark_oak_fence'] = fence('dark_oak_planks'); items['b:oak_fence'] = fence('oak_planks')
# the lantern textures are model sheets: use the item pictures
items['b:lantern'] = tex('item/lantern'); items['b:soul_lantern'] = tex('item/soul_lantern')
# animated blocks: fire, lava and water (a frame every 4 ticks)
for i in range(16): items['b:fire_%d' % i] = tex('block/fire_0').crop((0, i * 32, 16, i * 32 + 16))
lv = tex('block/lava_still')
for i in range(10): items['b:lava_%d' % i] = lv.crop((0, i * 2 * 16, 16, i * 2 * 16 + 16))
wt = tex('block/water_still')
for i in range(8): items['b:water_%d' % i] = tint(wt.crop((0, i * 4 * 16, 16, i * 4 * 16 + 16)), (0x3F, 0x76, 0xE4))
# animated nether portal: 32 frames
portal = tex('block/nether_portal')
for i in range(portal.height // 16):
    items['b:nether_portal_%d' % i] = portal.crop((0, i * 16, 16, i * 16 + 16))

# ---------- items ----------
ITEMS = ['mace', 'netherite_spear', 'wind_charge', 'ender_pearl', 'golden_apple', 'totem_of_undying', 'bow', 'bow_pulling_0', 'bow_pulling_1',
         'bow_pulling_2', 'arrow', 'elytra', 'firework_rocket', 'compass_00', 'compass_04', 'compass_08', 'compass_12', 'compass_16', 'compass_20', 'compass_24', 'compass_28',
         'netherite_sword', 'bread', 'cooked_beef', 'experience_bottle', 'cod', 'cooked_cod', 'shulker_shell', 'trident', 'enchanted_book', 'tnt_minecart', 'paper', 'writable_book', 'netherite_chestplate', 'cake', 'sweet_berries', 'nether_star', 'crossbow_arrow', 'netherite_axe', 'oak_sign', 'diamond_chestplate',
         'sugar_cane', 'gunpowder', 'netherite_helmet', 'netherite_leggings', 'netherite_boots', 'diamond_helmet', 'diamond_leggings', 'diamond_boots', 'iron_helmet', 'iron_chestplate', 'iron_leggings', 'iron_boots',
         'fishing_rod', 'fishing_rod_cast', 'chorus_fruit', 'milk_bucket', 'end_crystal', 'chest_minecart', 'enchanted_golden_apple_dummy', 'salmon_bucket', 'netherite_pickaxe', 'water_bucket', 'bucket', 'spectral_arrow', 'command_block_dummy',
         'bamboo', 'diamond', 'flint_and_steel', 'book', 'diamond_axe', 'diamond_sword', 'iron_sword', 'music_disc_cat', 'netherite_ingot', 'name_tag', 'bone',
         'music_disc_chirp', 'turtle_egg', 'trial_key', 'ominous_trial_key', 'breeze_rod', 'filled_map', 'crossbow_standby', 'crossbow_arrow', 'ominous_bottle', 'painting', 'golden_carrot', 'stick', 'oak_boat', 'lava_bucket', 'evoker_spawn_egg', 'armor_stand', 'stone_button_dummy', 'birch_sign',
         'campfire', 'flower_pot', 'pumpkin_seeds', 'iron_ingot', 'golden_carrot', 'minecart', 'fire_charge', 'puffermish_dummy', 'pufferfish', 'tropical_fish', 'leather', 'iron_pickaxe', 'soul_campfire', 'iron_golem_spawn_egg']
for it in ITEMS:
    if it.endswith('_dummy'): continue
    items['i:' + it] = tex('item/' + it)
# slow falling tipped arrow: base + head tinted with the slow falling potion colour (#F3CFB9)
ta = tex('item/tipped_arrow_base'); ta.alpha_composite(tint(tex('item/tipped_arrow_head'), (0xF3, 0xCF, 0xB9))); items['i:slow_arrow'] = ta

items['i:cobweb'] = tex('block/cobweb')
def potion(kind, rgb):
    im = tint(tex('item/potion_overlay'), rgb); im.alpha_composite(tex('item/' + kind)); return im
items['i:speed_potion'] = potion('splash_potion', (0x33, 0xEB, 0xFF)); items['i:strength_potion'] = potion('splash_potion', (0xFF, 0xC7, 0x00))
items['i:invis_potion'] = potion('splash_potion', (0xF6, 0xF6, 0xF6)); items['i:turtle_potion'] = potion('splash_potion', (0x8D, 0x82, 0xE6))
def icon3d(face, top):
    # a small box icon: front face with a lighter strip of the lid on top
    im = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); im.paste(face.resize((14, 11), 0), (1, 5)); im.paste(top.resize((14, 4), 0), (1, 1)); return im
items['i:shulker_box'] = icon3d(tex('block/shulker_box'), tex('block/shulker_box'))
for _n in ('orange', 'white', 'yellow', 'green', 'pink', 'light_blue', 'red', 'purple'): items['b:%s_shulker_box' % _n] = tex('block/%s_shulker_box' % _n); items['i:sh_' + _n] = icon3d(tex('block/%s_shulker_box' % _n), tex('block/%s_shulker_box' % _n))
# a sign standing on its post, and the mobs that only need their front face
sg = tex('block/oak_sign'); 
cr = tex('entity/creeper/creeper'); c2 = Image.new('RGBA', (8, 26), (0, 0, 0, 0))
c2.paste(cr.crop((8, 8, 16, 16)), (0, 0)); c2.paste(cr.crop((20, 20, 28, 32)), (0, 8)); c2.paste(cr.crop((4, 20, 8, 26)), (0, 20)); c2.paste(cr.crop((4, 20, 8, 26)), (4, 20))
items['x:creeper'] = c2
# episode 53: a cave spider from the side
cs = tex('entity/spider/cave_spider'); c53 = Image.new('RGBA', (26, 15), (0, 0, 0, 0)); c53.paste(cs.crop((0, 24, 12, 32)), (0, 1)); c53.paste(cs.crop((0, 6, 6, 12)), (11, 3)); c53.paste(cs.crop((32, 12, 40, 20)), (16, 2))
for lx, dx in [(9, -7), (12, -3), (15, 3), (18, 7)]:
    for j in range(9): c53.putpixel((max(0, min(25, lx + round(dx * j / 9))), 6 + j), cs.getpixel((20 + j, 2)))
items['x:cave_spider53'] = c53
for n in ['bell', 'flower_pot', 'gravel_dummy', 'coal', 'music_disc_cat', 'shulker_shell', 'spyglass', 'netherite_boots', 'diamond_helmet', 'netherite_helmet', 'orange_shulker_dummy']:
    if 'i:' + n not in items and os.path.exists(os.path.join(TEX, 'item', n + '.png')): items['i:' + n] = tex('item/' + n)
for n in ['netherite_chestplate', 'enchanted_book', 'silence_armor_trim_smithing_template', 'compass_08', 'lodestone_dummy', 'oak_sign', 'netherite_helmet', 'netherite_leggings', 'yellow_dye', 'emerald', 'music_disc_13', 'music_disc_cat', 'flint_and_steel', 'pointed_dripstone', 'splash_potion', 'eye_armor_trim_smithing_template', 'spruce_boat', 'oak_boat', 'compass_16', 'gunpowder', 'trial_key', 'breeze_rod']:
    if 'i:' + n not in items and os.path.exists(os.path.join(TEX, 'item', n + '.png')): items['i:' + n] = tex('item/' + n)
# episode 60: GeeGeeGamer's room shows textures from long ago. The pack has none, so these are made from today's: fewer colors, brighter, harder contrast
def old60(im, sat=1.55, con=1.3, lift=8, mul=(1, 1, 1)):
    im = im.convert('RGBA'); q = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, al = q[x, y]; m = (r + g + b) / 3; v = [m + (c - m) * sat for c in (r, g, b)]; v = [((c - 118) * con + 118 + lift) * k for c, k in zip(v, mul)]; q[x, y] = tuple(max(0, min(255, int(round(c / 22) * 22))) for c in v) + (al,)
    return im
for n, src, kw in [('dirt', 'dirt', {'sat': 1.12, 'con': 1.35, 'lift': 14}), ('cobble', 'cobblestone', {'con': 1.7}), ('planks', 'oak_planks', {'mul': (1.0, .98, .8)}), ('log', 'oak_log', {'con': 1.5}), ('stone', 'stone', {'con': 1.6}), ('brick', 'bricks', {'mul': (1.1, .8, .75), 'con': 1.5}), ('gold', 'gold_block', {'lift': 20}), ('wool', 'red_wool', {'lift': 14}), ('sand', 'sand', {}), ('gravel', 'gravel', {'con': 1.7, 'mul': (1.04, .97, .98)}), ('glass', 'glass', {}), ('chest', 'oak_planks', {'mul': (1.0, .74, .4)}), ('netherrack', 'netherrack', {'con': 1.5})]: items['b:old60_' + n] = old60(tex('block/' + src).crop((0, 0, 16, 16)), **kw)
og = items['b:old60_dirt'].copy(); oq = og.load()
for y in range(16):
    for x in range(16):
        if y < 3 or y == 3 and (x * 7) % 5 < 3 or y == 4 and (x * 5) % 7 < 2: oq[x, y] = [(110, 196, 66, 255), (88, 176, 44, 255), (132, 220, 88, 255)][(x * 3 + y * 5) % 3]
items['b:old60_grass'] = og; ol = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); lq = ol.load()
for y in range(16):
    for x in range(16):
        if (x * 5 + y * 3) % 7 > 1: lq[x, y] = [(44, 132, 22, 255), (66, 162, 38, 255), (32, 104, 14, 255)][(x + y * 2) % 3]
items['b:old60_leaves'] = ol
for n in ['written_book', 'book', 'trident', 'golden_helmet', 'golden_chestplate', 'diamond', 'compass_24', 'turtle_helmet', 'bucket', 'tnt_minecart']:
    if 'i:' + n not in items and os.path.exists(os.path.join(TEX, 'item', n + '.png')): items['i:' + n] = tex('item/' + n)
for n in ['compass_00', 'written_book', 'oak_boat', 'nether_star', 'carrot', 'wheat', 'crossbow_firework', 'golden_pickaxe', 'brush', 'copper_chestplate', 'breeze_rod', 'heavy_core', 'gold_nugget', 'raw_iron', 'shears', 'stone_sword', 'gunpowder', 'paper', 'milk_bucket', 'enchanted_golden_apple_dummy', 'beetroot_soup', 'turtle_helmet', 'breeze_rod', 'netherite_spear', 'iron_shovel', 'item_frame', 'bread', 'trident', 'spruce_chest_boat', 'lead', 'goat_horn', 'milk_bucket', 'spyglass', 'dirt_dummy', 'saddle', 'nautilus_shell', 'ice_dummy', 'copper_spear', 'turtle_helmet', 'tnt_minecart', 'minecart', 'netherite_spear', 'diamond_spear', 'snout_armor_trim_smithing_template', 'rib_armor_trim_smithing_template', 'wild_armor_trim_smithing_template', 'stick', 'iron_ingot', 'netherite_ingot', 'obsidian_dummy', 'nautilus_shell', 'strength_potion_dummy', 'iron_chain', 'bamboo_raft', 'goat_horn', 'music_disc_cat', 'music_disc_pigstep', 'music_disc_13', 'music_disc_mellohi', 'music_disc_wait', 'tipped_arrow_head_dummy', 'slime_ball', 'sugar', 'suspicious_stew', 'mushroom_stew', 'lead', 'enchanted_golden_apple_dummy', 'written_book', 'coal', 'phantom_membrane', 'wooden_axe', 'wooden_sword', 'wooden_shovel', 'oak_boat', 'oak_sign', 'water_bucket', 'milk_bucket', 'melon_slice', 'carrot', 'golden_carrot', 'lever_dummy', 'wheat', 'wheat_seeds', 'leather_helmet', 'leather_chestplate', 'copper_helmet', 'bread', 'beetroot', 'cake', 'wooden_pickaxe', 'stone_pickaxe', 'stick', 'saddle', 'spider_eye', 'glass_bottle', 'apple', 'chainmail_boots', 'poppy_dummy', 'sugar_cane', 'paper', 'gunpowder', 'breeze_rod', 'netherite_ingot', 'enchanted_book', 'axolotl_bucket', 'minecart', 'goat_horn', 'experience_bottle', 'leather_helmet_dummy', 'blaze_rod', 'blaze_powder', 'string', 'milk_bucket', 'tipped_arrow_dummy', 'flint_and_steel', 'bone', 'poisonous_potato', 'lever_dummy', 'coal', 'cooked_porkchop', 'tnt_minecart', 'gold_ingot', 'stick', 'music_disc_13', 'lead', 'feather', 'netherite_leggings', 'lingering_potion', 'wind_charge', 'saddle', 'filled_map', 'blaze_rod', 'brewing_stand', 'carrot_on_a_stick', 'trident', 'heart_of_the_sea', 'golden_helmet', 'netherite_helmet', 'cod', 'wooden_sword', 'bread', 'nether_wart', 'fermented_spider_eye', 'golden_carrot', 'gunpowder', 'dune_armor_trim_smithing_template', 'coast_armor_trim_smithing_template', 'silence_armor_trim_smithing_template', 'diamond_chestplate', 'milk_bucket', 'bow', 'ender_pearl', 'spyglass', 'iron_ingot', 'glass_bottle', 'brewing_stand', 'oak_boat', 'flint_and_steel']:
    if 'i:' + n not in items and os.path.exists(os.path.join(TEX, 'item', n + '.png')): items['i:' + n] = tex('item/' + n)
items['i:weak_potion'] = potion('splash_potion', (0x48, 0x4D, 0x48))
# icons that Minecraft draws from a block or a mob, not from an item picture
def icon2(n, im):
    if 'i:' + n not in items: items['i:' + n] = im
items['i:diamond_pickaxe'] = tex('item/diamond_pickaxe')
items['i:hopper'] = tex('item/hopper')
eg2 = tex('item/golden_apple').copy(); px2 = eg2.load()
for y in range(16):
    for x in range(16):
        r, g, b, al = px2[x, y]
        if al and (x + y) % 7 < 3: px2[x, y] = (min(255, int(r * .8 + 60)), int(g * .72 + 20), min(255, int(b * .6 + 130)), al)
icon2('enchanted_golden_apple', eg2)
for n, b in [('dandelion', 'dandelion'), ('red_mushroom', 'red_mushroom'), ('brown_mushroom', 'brown_mushroom'), ('sunflower', 'sunflower_front'), ('tnt', 'tnt_side'), ('heavy_core', 'heavy_core')]: icon2(n, tex('block/' + b).crop((0, 0, 16, 16)))
for n, f in [('skeleton_skull', 'skeleton'), ('wither_skeleton_skull', 'wither_skeleton')]: icon2(n, tex('entity/skeleton/' + f).crop((8, 8, 16, 16)).resize((16, 16), 0))
tb = tex('item/tipped_arrow_base').copy(); th = tex('item/tipped_arrow_head').copy(); q2 = th.load()
for y in range(16):
    for x in range(16):
        if q2[x, y][3]: q2[x, y] = (int(q2[x, y][0] * .95), int(q2[x, y][1] * .82), int(q2[x, y][2] * .74), q2[x, y][3])
tb.paste(th, (0, 0), th); icon2('tipped_arrow', tb)
dp2 = tex('entity/decorated_pot/decorated_pot_side').crop((0, 0, 16, 16)).resize((12, 12), 0); dq = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); dq.paste(dp2, (2, 4)); dq.paste(dp2.crop((2, 0, 10, 3)), (4, 1)); icon2('decorated_pot', dq)
wb = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); wo = tex('block/white_wool'); op2 = tex('block/oak_planks'); wb.paste(wo.crop((0, 0, 14, 5)), (1, 6)); wb.paste(op2.crop((0, 0, 14, 2)), (1, 11)); wb.paste(op2.crop((0, 0, 2, 3)), (1, 13)); wb.paste(op2.crop((0, 0, 2, 3)), (13, 13)); wb.paste(Image.new('RGBA', (4, 2), (214, 220, 224, 255)), (1, 5)); icon2('white_bed', wb)
# episode 47: a shulker, closed
sk7 = tex('entity/shulker/shulker'); s47 = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); s47.paste(sk7.crop((16, 44, 32, 52)), (0, 8)); s47.paste(sk7.crop((16, 16, 32, 28)), (0, 0)); items['x:shulker47'] = s47
# episode 43: a camel from the side
cl4 = tex('entity/camel/camel'); c43 = Image.new('RGBA', (36, 45), (0, 0, 0, 0))
for lx in (9, 27): c43.paste(cl4.crop((0, 5, 5, 26)), (lx, 24))
c43.paste(cl4.crop((74, 11, 88, 16)), (15, 8)); c43.paste(cl4.crop((60, 43, 72, 51)), (2, 14)); c43.paste(cl4.crop((0, 52, 27, 64)), (8, 13)); c43.paste(cl4.crop((21, 7, 28, 21)), (2, 4)); c43.paste(cl4.crop((50, 6, 56, 11)), (0, 4)); items['x:camel'] = c43
# episode 38: a cow and a wolf from the side
cw = tex('entity/cow/cow_temperate'); c5 = Image.new('RGBA', (26, 25), (0, 0, 0, 0))
for lx in (7, 19): c5.paste(cw.crop((0, 20, 4, 32)), (lx, 13))
c5.paste(cw.crop((18, 14, 28, 32)).rotate(90, expand=True), (6, 4)); c5.paste(cw.crop((0, 6, 6, 14)), (0, 2)); c5.paste(cw.crop((22, 1, 23, 4)), (4, 0)); items['x:cow'] = c5
wf = tex('entity/wolf/wolf_tame'); w5 = Image.new('RGBA', (21, 17), (0, 0, 0, 0))
w5.paste(wf.crop((9, 20, 11, 28)), (18, 3))
for lx in (6, 15): w5.paste(wf.crop((0, 20, 2, 28)), (lx, 9))
w5.paste(wf.crop((18, 20, 24, 29)).rotate(90, expand=True), (10, 3)); w5.paste(wf.crop((21, 7, 28, 13)), (4, 3)); w5.paste(wf.crop((0, 14, 4, 17)), (0, 5)); w5.paste(wf.crop((0, 4, 4, 10)), (3, 1)); items['x:wolf'] = w5
wa3 = tex('entity/equipment/wolf_body/armadillo_scute'); w12 = w5.copy(); _w = Image.new('RGBA', (21, 17), (0, 0, 0, 0)); _w.paste(wa3.crop((18, 20, 24, 29)).rotate(90, expand=True), (10, 3)); _w.paste(wa3.crop((21, 7, 28, 13)), (4, 3)); _w.paste(wa3.crop((0, 4, 4, 10)), (3, 1)); w12.alpha_composite(_w); items['x:wolfarmor'] = w12
# episode 44: a wolf in armadillo armor
wa = tex('entity/equipment/wolf_body/armadillo_scute'); w6 = w5.copy()
def ov(b, x, y):
    w6.paste(b, (x, y), b)
ov(wa.crop((18, 20, 24, 29)).rotate(90, expand=True), 10, 3); ov(wa.crop((21, 7, 28, 13)), 4, 3); items['x:wolf131'] = w6
# sun, moon and the beam of a beacon
items['x:sun'] = tex('environment/celestial/sun'); items['x:moon'] = tex('environment/celestial/moon/full_moon'); items['x:beam'] = tex('entity/beacon/beacon_beam')
_ff = tex('misc/forcefield').convert('RGBA'); items['x:border'] = Image.merge('RGBA', [Image.new('L', _ff.size, v) for v in (64, 196, 255)] + [_ff.split()[3]])
# episode 50: a strider from the front, and the pieces of the chess game
st0 = tex('entity/strider/strider'); st1 = Image.new('RGBA', (16, 25), (0, 0, 0, 0)); st1.paste(st0.crop((4, 36, 8, 47)), (2, 14)); st1.paste(st0.crop((4, 36, 8, 47)), (10, 14)); st1.paste(st0.crop((16, 16, 32, 30)), (0, 0)); items['x:strider'] = st1
CH = {'p': ['........', '...##...', '..####..', '..####..', '...##...', '..####..', '.######.', '.######.'], 'n': ['..#.#...', '.#####..', '##.####.', '#######.', '...####.', '..####..', '.######.', '.######.'], 'b': ['...##...', '..#.##..', '..####..', '..####..', '...##...', '..####..', '.######.', '.######.'], 'r': ['.#.##.#.', '.######.', '..####..', '..####..', '..####..', '..####..', '.######.', '.######.'], 'q': ['#..##..#', '#.####.#', '########', '.######.', '..####..', '..####..', '.######.', '.######.'], 'k': ['...##...', '.######.', '...##...', '..####..', '.######.', '..####..', '.######.', '.######.']}
for k, A in CH.items():
    for t, c, d in (('w', (240, 236, 220), (150, 140, 120)), ('d', (46, 40, 60), (150, 120, 190))):
        im = Image.new('RGBA', (10, 10), (0, 0, 0, 0)); q = im.load()
        for y in range(8):
            for x in range(8):
                if A[y][x] == '#':
                    for i, j in ((0, 1), (2, 1), (1, 0), (1, 2)):
                        if q[x + i, y + j][3] == 0: q[x + i, y + j] = d + (255,)
        for y in range(8):
            for x in range(8):
                if A[y][x] == '#': q[x + 1, y + 1] = c + (255,)
        items['x:ch_' + t + k] = im
# episode 40: a happy ghast from the front
hg = tex('entity/ghast/happy_ghast'); g40 = Image.new('RGBA', (16, 21), (0, 0, 0, 0)); g40.paste(hg.crop((16, 16, 32, 32)), (0, 0)); leg40 = hg.crop((2, 2, 4, 7))
for x in (1, 4, 7, 10, 13): g40.paste(leg40.crop((0, 0, 2, 3 + x % 3)), (x, 16))
items['x:happy'] = g40
hg2 = tex('entity/ghast/ghast'); g41 = Image.new('RGBA', (16, 25), (0, 0, 0, 0)); g41.paste(hg2.crop((16, 16, 32, 32)), (0, 0)); lg41 = hg2.crop((2, 2, 4, 11))
for x in (1, 4, 7, 10, 13): g41.paste(lg41.crop((0, 0, 2, 5 + x % 4)), (x, 16))
items['x:ghastly'] = g41
# episode 39: the face of an elder guardian, with its spikes
eg = tex('entity/guardian/guardian_elder') if os.path.exists(os.path.join(TEX, 'entity/guardian/guardian_elder.png')) else tex('entity/guardian_elder'); fg = Image.new('RGBA', (20, 20), (0, 0, 0, 0)); fg.paste(eg.crop((16, 16, 28, 28)), (4, 4)); fg.paste(eg.crop((9, 1, 11, 3)), (9, 9)); sk9 = eg.crop((2, 2, 4, 11))
for (x, y, a9) in [(9, 0, 0), (0, 9, 90), (16, 9, 90), (9, 16, 0)]: q9 = sk9.crop((0, 0, 2, 4)).rotate(a9, expand=True); fg.paste(q9, (x, y))
items['x:elder'] = fg
# episode 38: a silverfish from the side, segment by segment
sf = tex('entity/silverfish/silverfish') if os.path.exists(os.path.join(TEX, 'entity/silverfish/silverfish.png')) else tex('entity/silverfish'); f9 = Image.new('RGBA', (17, 5), (0, 0, 0, 0)); fx = 0
for (u, v, w, h, d) in [(13, 4, 1, 1, 2), (11, 0, 2, 1, 2), (0, 22, 2, 2, 3), (0, 16, 3, 3, 3), (0, 9, 6, 4, 3), (0, 4, 4, 3, 2), (0, 0, 3, 2, 2)]: f9.paste(sf.crop((u, v + d, u + d, v + d + h)), (fx, 5 - h)); fx += d
items['x:silverfish'] = f9
# episode 37: a nautilus from the side: the shell, its rim and the body with the eye
nt = tex('entity/nautilus/nautilus'); n9 = Image.new('RGBA', (30, 19), (0, 0, 0, 0)); n9.paste(nt.crop((3, 68, 13, 76)).transpose(Image.FLIP_LEFT_RIGHT), (17, 9)); n9.paste(nt.crop((57, 61, 62, 66)).transpose(Image.FLIP_LEFT_RIGHT), (25, 13)); n9.paste(nt.crop((0, 46, 20, 54)), (0, 10)); n9.alpha_composite(nt.crop((0, 16, 16, 26)).convert('RGBA'), (2, 1)); items['x:nautilus'] = n9
# episode 34: a dolphin from the side, put together from its model's faces (body 8x7x13, head 8x7x6, nose 2x2x4, tail 4x5x11, back fin)
dl = tex('entity/dolphin/dolphin'); d9 = Image.new('RGBA', (38, 13), (0, 0, 0, 0)); d9.paste(dl.crop((0, 30, 11, 35)), (0, 5)); d9.paste(dl.crop((22, 13, 35, 20)), (10, 4)); d9.paste(dl.crop((0, 6, 6, 13)), (23, 4)); d9.paste(dl.crop((0, 17, 4, 19)), (29, 8)); d9.paste(dl.crop((51, 5, 55, 9)), (14, 1)); items['x:dolphin'] = d9
# episode 31: an axolotl from the side, smooth sandstone, soul fire
ax = tex('entity/axolotl/axolotl_lucy'); a5 = Image.new('RGBA', (27, 10), (0, 0, 0, 0)); a5.paste(ax.crop((2, 31, 14, 36)), (0, 3)); a5.paste(ax.crop((0, 21, 10, 25)), (11, 5)); a5.paste(ax.crop((0, 6, 5, 11)), (21, 4)); gi = ax.crop((0, 40, 3, 47)); a5.paste(gi, (18, 1), gi); items['x:axolotl'] = a5
items['b:smooth_sandstone'] = tex('block/sandstone_top'); items['b:soul_fire_0'] = tex('block/soul_fire_0').crop((0, 0, 16, 16))
# episode 28: a creaking from the front, put together from its model's faces
ck8 = tex('entity/creaking/creaking'); ey8 = tex('entity/creaking/creaking_eyes'); w8 = ck8.copy(); w8.alpha_composite(ey8)
def creak(t):
    im = Image.new('RGBA', (18, 43), (0, 0, 0, 0))
    for box, at in (((3, 37, 6, 56), (4, 24)), ((45, 43, 48, 59), (10, 27)), ((33, 43, 36, 59), (14, 13)), ((25, 16, 28, 37), (1, 12)), ((29, 5, 35, 12), (8, 12)), ((5, 21, 11, 34), (5, 12)), ((6, 6, 12, 16), (6, 2))): im.alpha_composite(t.crop(box), at)
    return im
items['x:creaking'] = creak(ck8); items['x:creaking_awake'] = creak(w8)
for n in ['goat_horn', 'lava_bucket', 'oak_door', 'clock_00', 'cake', 'bell', 'resin_clump', 'bone_meal', 'wind_charge', 'rail'] : items['i:' + n] = tex('item/' + n) if n != 'rail' else tex('block/rail')
# episode 26: a sign, a shovel, a compass, a flask of milk; tall grass in the jungle's green
for n in ['oak_sign', 'diamond_shovel', 'compass_00', 'netherite_pickaxe', 'fishing_rod', 'fishing_rod_cast']: items['i:' + n] = tex('item/' + n)
items['i:compass'] = tex('item/compass_00'); items['b:tall_grass_bottom'] = tint(tex('block/tall_grass_bottom'), GRASS); items['b:tall_grass_top'] = tint(tex('block/tall_grass_top'), GRASS)
for n in ['bread', 'cod', 'cooked_cod', 'iron_axe', 'stone_axe', 'map', 'filled_map', 'trident', 'fishing_rod', 'enchanted_book', 'oak_boat', 'spruce_boat', 'iron_helmet', 'totem_of_undying', 'golden_apple', 'potion', 'diamond_chestplate', 'recovery_compass_00', 'oak_sign']:
    if 'i:' + n not in items: items['i:' + n] = tex('item/' + n)
for n in ['chorus_fruit', 'water_bucket', 'elytra', 'golden_apple', 'potion', 'splash_potion', 'flint_and_steel', 'cookie', 'cod', 'diamond_boots', 'tide_armor_trim_smithing_template', 'writable_book', 'mace', 'clock_00', 'bone', 'ender_pearl']:
    if 'i:' + n not in items and os.path.exists(os.path.join(TEX, 'item', n + '.png')): items['i:' + n] = tex('item/' + n)
for n in ['leather', 'wheat', 'sugar_cane', 'suspicious_stew', 'dandelion', 'red_mushroom', 'brown_mushroom', 'poppy', 'gunpowder', 'firework_rocket', 'beetroot', 'book', 'beef', 'white_bed', 'diamond', 'filled_map', 'buried_treasure_dummy', 'stone_shovel', 'diamond_axe']:
    if 'i:' + n not in items and os.path.exists(os.path.join(TEX, 'item', n + '.png')): items['i:' + n] = tex('item/' + n)
for n in ['lodestone', 'milk_bucket', 'tipped_arrow', 'redstone', 'repeater', 'observer_dummy', 'compass_00', 'name_tag', 'lead', 'sweet_berries', 'shield_dummy', 'experience_bottle']:
    if 'i:' + n not in items and os.path.exists(os.path.join(TEX, 'item', n + '.png')): items['i:' + n] = tex('item/' + n)
if os.path.exists(os.path.join(TEX, 'entity/parrot/parrot_red_blue.png')):
    pa = tex('entity/parrot/parrot_red_blue'); p6 = Image.new('RGBA', (10, 14), (0, 0, 0, 0)); p6.paste(pa.crop((2, 11, 7, 16)).resize((5, 7), 0), (3, 4)); p6.paste(pa.crop((21, 11, 25, 16)).resize((3, 6), 0), (5, 5)); p6.paste(pa.crop((2, 3, 6, 7)), (2, 0)); p6.paste(pa.crop((11, 8, 12, 10)), (1, 2)); p6.paste(pa.crop((23, 14, 25, 16)).resize((2, 3), 0), (7, 11)); items['x:parrot'] = p6
for n in ['golden_helmet', 'golden_chestplate', 'golden_leggings', 'bucket', 'iron_ingot', 'raw_iron', 'saddle', 'goat_horn', 'red_banner', 'blaze_rod', 'wind_charge']:
    if 'i:' + n not in items and os.path.exists(os.path.join(TEX, 'item', n + '.png')): items['i:' + n] = tex('item/' + n)
for n in ['end_crystal', 'wither_skeleton_skull', 'soul_sand_dummy', 'wheat', 'carrot', 'lingering_potion', 'elytra', 'ender_pearl', 'end_rod_dummy', 'shulker_box', 'golden_carrot']:
    if 'i:' + n not in items and os.path.exists(os.path.join(TEX, 'item', n + '.png')): items['i:' + n] = tex('item/' + n)
for n in ['fishing_rod', 'armor_stand', 'experience_bottle', 'enchanted_golden_apple', 'wooden_pickaxe', 'mace', 'elytra', 'wind_charge', 'shield_dummy', 'tnt_minecart', 'cooked_beef', 'golden_carrot', 'spectral_arrow', 'tipped_arrow_base']:
    if 'i:' + n not in items and os.path.exists(os.path.join(TEX, 'item', n + '.png')): items['i:' + n] = tex('item/' + n)
for n in ['golden_hoe', 'salmon', 'crossbow_standby', 'sweet_berries', 'oak_chest_boat', 'golden_spear', 'decorated_pot', 'water_bucket', 'lava_bucket', 'ender_eye', 'blaze_powder', 'blaze_rod', 'skeleton_skull', 'oak_sign', 'bread', 'apple', 'cooked_porkchop', 'spider_eye', 'obsidian', 'tnt']:
    if 'i:' + n not in items and os.path.exists(os.path.join(TEX, 'item', n + '.png')): items['i:' + n] = tex('item/' + n)
# episode 20: berries, eggs, a bell, a decorated pot, a drowned, chainmail
for n in ['sweet_berries', 'egg', 'bell', 'bamboo', 'brick', 'cookie', 'stone_sword', 'chainmail_chestplate', 'spyglass', 'paper', 'name_tag']: items['i:' + n] = tex('item/' + n)
dp = tex('entity/decorated_pot/decorated_pot_side'); db = tex('entity/decorated_pot/decorated_pot_base'); d5 = Image.new('RGBA', (16, 20), (0, 0, 0, 0)); d5.paste(dp.crop((0, 0, 16, 16)).resize((14, 16), 0), (1, 4)); d5.paste(db.crop((8, 8, 16, 11)).resize((8, 3), 0), (4, 0)); d5.paste(db.crop((8, 8, 14, 9)).resize((6, 2), 0), (5, 3)); items['x:pot'] = d5
# episode 17: a goat, an armadillo, a pig from the side; a magma cube and a slime from the front
go = tex('entity/goat/goat'); g5 = Image.new('RGBA', (30, 27), (0, 0, 0, 0))
for lx, u in ((9, 36), (20, 36)): g5.paste(go.crop((u, 32, u + 3, 38)).resize((3, 9), 0), (lx, 18))
g5.paste(go.crop((1, 17, 17, 28)), (11, 8)); g5.paste(go.crop((0, 39, 11, 50)), (8, 7)); g5.paste(go.crop((34, 56, 44, 63)), (0, 4)); g5.paste(go.crop((12, 57, 14, 64)), (7, 0)); items['x:goat'] = g5
ar = tex('entity/armadillo/armadillo'); a5 = Image.new('RGBA', (16, 12), (0, 0, 0, 0)); a5.paste(ar.crop((0, 32, 12, 40)), (4, 1)); a5.paste(ar.crop((43, 15, 48, 20)), (0, 4)); a5.paste(ar.crop((43, 10, 46, 14)), (2, 1)); a5.paste(ar.crop((42, 33, 44, 36)), (6, 9)); a5.paste(ar.crop((42, 33, 44, 36)), (12, 9)); items['x:armadillo'] = a5
pg = tex('entity/pig/pig_temperate'); p5 = Image.new('RGBA', (25, 16), (0, 0, 0, 0)); p5.paste(pg.crop((28, 16, 36, 32)).rotate(90, expand=True), (8, 2)); p5.paste(pg.crop((0, 8, 8, 16)), (1, 0)); p5.paste(pg.crop((16, 17, 17, 20)), (0, 4))
for lx in (9, 19): p5.paste(pg.crop((4, 20, 8, 26)), (lx, 10))
items['x:pig'] = p5
# a happy ghast with its brown harness and the goggles, from the front (body 32 x 32 texels), without the harness, and hurt goggles down
def ghast76(harness, col='brown'):
    g0 = tex('entity/ghast/happy_ghast'); h0 = tex('entity/equipment/happy_ghast_body/%s_harness' % col); im = Image.new('RGBA', (32, 48), (0, 0, 0, 0))
    for i, (x, n) in enumerate([(3, 9), (8, 12), (14, 8), (20, 12), (26, 10)]): im.paste(g0.crop((0, 6, 4, 6 + n)), (x, 35))
    im.paste(g0.crop((32, 32, 64, 64)), (0, 4))
    if harness:
        im.paste(h0.crop((32, 16, 64, 24)), (0, 0)); sd = h0.crop((0, 32, 32, 56)); l = sd.crop((0, 0, 5, 24)); r = sd.crop((27, 0, 32, 24)); im.paste(l, (0, 4), l); im.paste(r, (27, 4), r); gg = h0.crop((8, 74, 44, 84)).resize((32, 9), Image.NEAREST); im.alpha_composite(gg, (0, 11))
    return im
items['x:ghast'] = ghast76(True); items['x:ghast0'] = ghast76(False); items['x:ghasty'] = ghast76(True, 'yellow')
items['x:happy'] = ghast76(False).crop((0, 4, 32, 46))
items['x:ghastb'] = ghast76(True, 'blue')
# frogs, side view of the model: body, head, eye, legs
for nm, fn in [('x:frog', 'frog_temperate'), ('x:frog_warm', 'frog_warm'), ('x:frog_cold', 'frog_cold')]:
    f0 = tex('entity/frog/' + fn); f1 = Image.new('RGBA', (12, 9), (0, 0, 0, 0)); f1.paste(f0.crop((19, 10, 28, 13)), (3, 4)); f1.paste(f0.crop((22, 10, 31, 12)), (0, 3)); f1.paste(f0.crop((19, 5, 28, 6)), (1, 5)); f1.paste(f0.crop((1, 3, 4, 5)), (1, 1)); f1.paste(f0.crop((0, 29, 4, 32)), (1, 6)); f1.paste(f0.crop((14, 29, 19, 32)), (7, 6)); items[nm] = f1
mg = tex('entity/slime/magmacube'); m5 = Image.new('RGBA', (8, 8), (0, 0, 0, 255))
for i in range(8):
    j, k = (24, 10) if i == 2 else (24, 19) if i == 3 else (0, i)
    m5.paste(mg.crop((8, 8 + i, 16, 9 + i)), (0, i))
for x0, c in ((1, (255, 190, 60)), (5, (255, 190, 60))):
    for xx in (0, 1): m5.putpixel((x0 + xx, 3), c + (255,)); m5.putpixel((x0 + xx, 4), (255, 90, 20, 255))
items['x:magma'] = m5
sm = tex('entity/slime/slime'); s5 = sm.crop((8, 8, 16, 16)).copy(); s5.alpha_composite(Image.new('RGBA', (8, 8), (110, 200, 90, 90)))
for x0 in (1, 5):
    for xx in (0, 1):
        for yy in (2, 3): s5.putpixel((x0 + xx, yy), (30, 60, 25, 255))
s5.putpixel((4, 6), (30, 60, 25, 255)); items['x:slime'] = s5
for n in ['item_frame', 'glow_item_frame', 'crossbow_standby', 'charcoal', 'raw_iron', 'brush', 'armadillo_scute', 'spider_eye', 'rabbit_hide', 'powder_snow_bucket', 'turtle_helmet', 'iron_door', 'armor_stand', 'raw_copper', 'baked_potato', 'golden_carrot', 'rotten_flesh', 'magma_cream', 'feather', 'golden_helmet', 'netherite_boots', 'netherite_leggings', 'lead', 'stick']: items['i:' + n] = tex('item/' + n)
items['i:oozing_potion'] = potion('splash_potion', (0x99, 0xFF, 0xA3)); items['i:windcharged_potion'] = potion('splash_potion', (0xBD, 0xC9, 0xFF)); items['i:weaving_arrow'] = potion('tipped_arrow', (0x78, 0x69, 0x5A)) if False else tex('item/arrow'); items['i:awkward_potion'] = potion('potion', (0x38, 0x5D, 0xC6))
# episode 14: an enderman and a phantom from the front, a horse from the side, tools before netherite
en = tex('entity/enderman/enderman'); ey = tex('entity/enderman/enderman_eyes'); e4 = Image.new('RGBA', (12, 50), (0, 0, 0, 0)); hd = en.crop((8, 8, 16, 16)); hd.alpha_composite(ey.crop((8, 8, 16, 16))); e4.paste(en.crop((36, 20, 44, 32)), (2, 8)); e4.paste(hd, (2, 0))
for lx in (3, 7): e4.paste(en.crop((58, 2, 60, 32)), (lx, 20))
for lx in (0, 10): e4.paste(en.crop((58, 2, 60, 32)), (lx, 8))
items['x:enderman'] = e4
ph = tex('entity/phantom/phantom'); p4 = Image.new('RGBA', (43, 9), (0, 0, 0, 0)); wb = ph.crop((32, 12, 38, 21)); wt = ph.crop((25, 24, 38, 33)); p4.paste(ph.crop((9, 8, 14, 17)), (19, 0)); p4.paste(wb, (24, 0)); p4.paste(wt, (30, 0)); p4.paste(wb.transpose(Image.FLIP_LEFT_RIGHT), (13, 0)); p4.paste(wt.transpose(Image.FLIP_LEFT_RIGHT), (0, 0)); p4.paste(ph.crop((5, 5, 12, 8)), (18, 5)); p4.putpixel((19, 6), (136, 255, 60, 255)); p4.putpixel((23, 6), (136, 255, 60, 255)); items['x:phantom'] = p4
ho = tex('entity/horse/horse_brown'); h4 = Image.new('RGBA', (34, 32), (0, 0, 0, 0)); 
for lx in (7, 12, 21, 26): h4.paste(ho.crop((48, 25, 52, 36)), (lx, 21))
h4.paste(ho.crop((0, 54, 22, 64)), (8, 12)); h4.paste(ho.crop((0, 42, 7, 54)), (4, 3)); h4.paste(ho.crop((0, 20, 7, 25)), (2, 1)); h4.paste(ho.crop((0, 30, 5, 35)), (0, 2)); items['x:horse'] = h4
# FlameFrags video 1: a mule with a chest, the flame banner of his house, slow falling, strength
mu = tex('entity/horse/mule'); m1 = Image.new('RGBA', (34, 32), (0, 0, 0, 0))
for lx in (7, 12, 21, 26): m1.paste(mu.crop((48, 25, 52, 36)), (lx, 21))
m1.paste(mu.crop((0, 54, 22, 64)), (8, 12)); m1.paste(mu.crop((0, 42, 7, 54)), (4, 3)); m1.paste(mu.crop((0, 20, 7, 25)), (2, 1)); m1.paste(mu.crop((0, 30, 5, 35)), (0, 2))
cb = tex('entity/chest/normal'); m1.paste(cb.crop((14, 14, 28, 19)).resize((8, 3), Image.NEAREST), (17, 12)); m1.paste(cb.crop((14, 33, 28, 43)).resize((8, 5), Image.NEAREST), (17, 15)); items['x:mule'] = m1
# FlameFrags video 10: a white horse with a saddle, a ravager from the front, a white tabby-less cat from the side
hw = tex('entity/horse/horse_white'); m2 = Image.new('RGBA', (34, 33), (0, 0, 0, 0))
for lx in (7, 12, 21, 26): m2.paste(hw.crop((48, 25, 52, 36)), (lx, 22))
m2.paste(hw.crop((0, 54, 22, 64)), (8, 13)); m2.paste(hw.crop((0, 42, 7, 54)), (4, 4)); m2.paste(hw.crop((0, 20, 7, 25)), (2, 2)); m2.paste(hw.crop((0, 30, 5, 35)), (0, 3))
for x in range(15, 24):
    for y in range(12, 18):
        if y < 14 or 17 <= x <= 21: m2.putpixel((x, y), (122, 72, 40, 255) if (x + y) % 3 else (96, 54, 30, 255))
items['x:whitehorse'] = m2
# FlameFrags video 12: an armadillo from the side, a wolf in scute armor
ad = tex('entity/armadillo/armadillo'); a12 = Image.new('RGBA', (19, 13), (0, 0, 0, 0))
for lx in (7, 14): a12.paste(ad.crop((42, 34, 44, 36)).resize((2, 3)), (lx, 10))
a12.paste(ad.crop((0, 32, 12, 40)), (6, 2)); _sh = ad.crop((0, 52, 12, 58)); a12.paste(_sh, (6, 1)); a12.paste(ad.crop((43, 15, 48, 21)), (1, 4)); a12.paste(ad.crop((43, 10, 45, 13)), (3, 2)); items['x:armadillo'] = a12
rv = tex('entity/illager/ravager'); r2 = Image.new('RGBA', (28, 38), (0, 0, 0, 0)); r2.paste(rv.crop((72, 13, 80, 37)), (1, 14)); r2.paste(rv.crop((104, 13, 112, 37)), (19, 14)); r2.paste(rv.crop((20, 75, 34, 91)), (7, 8)); r2.paste(rv.crop((16, 16, 32, 36)), (6, 0)); items['x:ravager'] = r2
def banner(base, *layers):
    im = Image.new('RGBA', (20, 40), base + (255,))
    for n, col in layers:
        t = tex('entity/banner/' + n).crop((1, 1, 21, 41)); q = t.load()
        for y in range(40):
            for x in range(20): r, g, b, al = q[x, y]; q[x, y] = (r * col[0] // 255, g * col[1] // 255, b * col[2] // 255, al)
        im.alpha_composite(t)
    return im
# FlameFrags' own banner. Taken from frame 1 of video 2, straightened, and every vanilla pattern with every dye tried on it: these five layers fit it pixel by pixel
FLAMEB = (('mojang', (254, 216, 61)), ('triangle_bottom', (254, 216, 61)), ('rhombus', (29, 29, 33)), ('gradient', (176, 46, 38)), ('triangles_bottom', (254, 216, 61)))
items['x:flamebanner'] = banner((29, 29, 33), *FLAMEB)
# FlameFrags video 2: Ashen (a pale tame wolf, then with red armor), the toxic team's black banner, the wall map
wa2 = tex('entity/wolf/wolf_ashen_tame') if False else tex('entity/wolf/wolf_tame'); wc = tex('entity/wolf/wolf_collar'); w5b = items['x:wolf'].copy()
for (bx, px, rot) in (((21, 7, 28, 13), (4, 3), 0),):
    q = wc.crop(bx).convert('RGBA'); z = q.load()
    for yy in range(q.height):
        for xx in range(q.width): r, g, b, al = z[xx, yy]; z[xx, yy] = (r * 176 // 255, g * 38 // 255, b * 38 // 255, al)
    w5b.alpha_composite(q, px)
items['x:ashen'] = w5b; w7 = w5b.copy(); war = tex('entity/equipment/wolf_body/armadillo_scute')
def redf(im):
    q = im.convert('RGBA').copy(); z = q.load()
    for yy in range(q.height):
        for xx in range(q.width): r, g, b, al = z[xx, yy]; k = (r + g + b) / 3 / 150; z[xx, yy] = (min(255, int(158 * k)), int(28 * k), int(34 * k), al)
    return q
w7.alpha_composite(redf(war.crop((18, 20, 24, 29)).rotate(90, expand=True)), (10, 3)); w7.alpha_composite(redf(war.crop((21, 7, 28, 13))), (4, 3)); items['x:ashenr'] = w7
items['x:bluebanner'] = banner((40, 44, 132), ('skull', (232, 232, 238))); items['x:skullbanner'] = banner((29, 29, 33), ('skull', (150, 26, 30))); pass
items['x:limebanner'] = banner((24, 25, 28), ('skull', (128, 199, 31))); ls = Image.new('RGBA', (12, 22), (120, 120, 126, 255)); ls.paste(items['x:limebanner'].resize((10, 20), Image.NEAREST), (1, 1)); items['x:shield03'] = ls
items['x:purplebanner'] = banner((24, 23, 30), ('skull', (150, 60, 200))); ls = Image.new('RGBA', (12, 22), (120, 120, 126, 255)); ls.paste(items['x:purplebanner'].resize((10, 20), Image.NEAREST), (1, 1)); items['x:shield04'] = ls
items['x:lawbanner'] = banner((236, 236, 232), ('stripe_center', (240, 196, 60)), ('triangles_bottom', (240, 196, 60)), ('circle', (240, 196, 60)))
import random as _rd
_rd.seed(5); mp = Image.new('RGBA', (48, 32)); mz = mp.load(); hs = [[_rd.random() for _ in range(9)] for _ in range(7)]
def hv(x, y): x0, y0 = int(x), int(y); fx, fy = x - x0, y - y0; a = hs[y0][x0] * (1 - fx) + hs[y0][x0 + 1] * fx; b = hs[y0 + 1][x0] * (1 - fx) + hs[y0 + 1][x0 + 1] * fx; return a * (1 - fy) + b * fy
for yy in range(32):
    for xx in range(48): v = hv(xx / 6.2, yy / 6); sn = xx < 22 + 6 * hv(yy / 6, 2); mz[xx, yy] = ((160, 160, 230, 255) if v < .24 else (255, 255, 255, 255) if (xx + yy) % 3 else (226, 226, 232, 255)) if sn else ((60, 60, 220, 255) if v < .36 else (0, 124, 0, 255) if v < .72 else (110, 160, 50, 255))
items['x:map02'] = mp
items['i:slowfall_potion'] = potion('splash_potion', (0xF3, 0xCF, 0xB9))
items['i:bundle'] = tex('item/bundle')
for n in ['brewing_stand', 'brewing_stand_base', 'pointed_dripstone_up_frustum', 'pointed_dripstone_down_base', 'pointed_dripstone_down_frustum', 'dark_oak_door_bottom', 'dark_oak_door_top', 'dirt_path_side', 'campfire_fire']:
    if 'b:' + n not in items: t = tex('block/' + n); items['b:' + n] = t.crop((0, 0, 16, 16))
for n in ['stone_sword', 'stone_axe', 'stone_pickaxe', 'iron_axe', 'iron_sword', 'diamond_axe', 'diamond_sword', 'gunpowder', 'slime_ball', 'honey_bottle', 'snowball', 'saddle', 'mutton', 'apple', 'enchanted_book', 'name_tag', 'melon_slice', 'gold_ingot', 'iron_ingot', 'stick', 'egg', 'tropical_fish', 'leather_boots', 'bone', 'bowl', 'lily_pad_dummy', 'pufferfish', 'string', 'iron_chestplate', 'diamond_chestplate', 'raw_iron']:
    if not n.endswith('_dummy'): items['i:' + n] = tex('item/' + n)
# episode 13: a chicken and a sheep from the side, a cake, a fish and a book
ck = tex('entity/chicken/chicken_temperate'); c3 = Image.new('RGBA', (15, 15), (0, 0, 0, 0)); c3.paste(ck.crop((0, 15, 6, 23)).rotate(90, expand=True), (6, 5)); c3.paste(ck.crop((0, 3, 3, 9)), (3, 0)); c3.paste(ck.crop((14, 2, 16, 4)), (1, 2)); 
for lx in (8, 11): c3.paste(ck.crop((36, 3, 37, 7)), (lx + 1, 11)); c3.paste(ck.crop((32, 0, 35, 1)), (lx - 1, 14))
items['x:chicken'] = c3
sh = tex('entity/sheep/sheep'); sw = tex('entity/sheep/sheep_wool'); s3 = Image.new('RGBA', (24, 22), (0, 0, 0, 0))
for lx in (6, 17): s3.paste(sh.crop((0, 20, 4, 32)), (lx, 10))
s3.paste(sw.crop((28, 14, 34, 30)).rotate(90, expand=True).resize((18, 9), 0), (5, 3)); s3.paste(sh.crop((0, 8, 8, 14)), (0, 1)); items['x:sheep'] = s3
for n in ['cooked_porkchop', 'cake', 'cod', 'writable_book', 'written_book', 'feather', 'ink_sac', 'tropical_fish']: items['i:' + n] = tex('item/' + n)
sn = tex('entity/snow_golem/snow_golem'); s2 = Image.new('RGBA', (12, 30), (0, 0, 0, 0))
s2.paste(sn.crop((12, 48, 24, 60)), (0, 18)); s2.paste(sn.crop((10, 26, 20, 36)), (1, 9)); s2.paste(sn.crop((8, 8, 16, 16)), (2, 1)); items['x:snow_golem'] = s2

# chests: the front of the model (the texture is stored upside down)
def chest(kind):
    t = tex('entity/chest/' + kind); im = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); F = Image.FLIP_TOP_BOTTOM
    im.paste(t.crop((42, 33, 56, 43)).transpose(F), (1, 6)); im.paste(t.crop((42, 14, 56, 19)).transpose(F), (1, 2)); im.paste(t.crop((1, 1, 3, 5)).transpose(F), (7, 5)); return im
items['x:chest'] = chest('normal'); items['x:ender_chest'] = chest('ender')
# the pirates' shield: a vanilla shield with a blue banner and the skull pattern in white
def shield(base, mark):
    im = tex('entity/shield/shield_base').crop((1, 1, 13, 23)); im.alpha_composite(tint(tex('entity/shield/base'), base).crop((1, 1, 13, 23)))
    im.alpha_composite(tint(tex('entity/shield/skull'), mark).crop((1, 1, 13, 23))); return im
def shield_of(base, layers):   # a vanilla shield with a banner on it, made of the game's own patterns
    im = tex('entity/shield/shield_base').crop((1, 1, 13, 23)); im.alpha_composite(tint(tex('entity/shield/base'), base).crop((1, 1, 13, 23)))
    for n, col in layers: im.alpha_composite(tint(tex('entity/shield/' + n), col).crop((1, 1, 13, 23)))
    return im
items['x:shieldff'] = shield_of((29, 29, 33), FLAMEB)
items['x:pirate_shield'] = shield((0x3C, 0x44, 0xAA), (0xF9, 0xFF, 0xFE))
items['x:shield'] = tex('entity/shield/shield_base_nopattern').crop((1, 1, 13, 23))
# episode 49: conexion's shield, red with a black figure
s49 = items['x:shield'].copy().convert('RGBA'); q49 = s49.load()
for y in range(1, 21):
    for x in range(1, 11):
        v = sum(q49[x, y][:3]) / 330.0; f = 4 <= y <= 7 and 4 <= x <= 7 or 8 <= y <= 9 and 2 <= x <= 9 or 10 <= y <= 14 and 4 <= x <= 7 or 15 <= y <= 17 and x in (3, 4, 7, 8); q49[x, y] = (26, 16, 18, 255) if f else (int(min(1.15, v + .35) * 160), 22, 28, 255)
items['x:shield49'] = s49
# episode 32: the LAW's shield, light gray with a golden sun
s90 = items['x:shield'].copy().convert('RGBA'); q90 = s90.load()
for y in range(s90.height):
    for x in range(s90.width):
        r, g_, b_, al = q90[x, y]; e = x in (0, s90.width - 1) or y in (0, s90.height - 1); d = ((x - 5.5) ** 2 + ((y - 10.5) * 0.85) ** 2) ** 0.5; m = (r + g_ + b_) / 420; sun = 1.6 < d < 3.2 or d < 0.9 or (abs(x - 5.5) < 1 and 3.2 <= d < 5) or (abs(y - 10.5) < 1 and 3.2 <= d < 5); q90[x, y] = (tuple(min(255, int(v * (0.75 + m * 0.35))) for v in (236, 190, 40)) if sun and not e else tuple(min(255, int(v * (1.1 if e else 0.95) * (0.6 + m * 0.5))) for v in (204, 200, 214))) + (al,)
items['x:shield90'] = s90
# FlameFrags video 15: the shield of Clown's guards: white, with the two crosses of his mask
z = items['x:shield'].copy().convert('RGBA'); q = z.load()
for y in range(z.height):
    for x in range(z.width):
        r, g_, b_, al = q[x, y]; e = x in (0, z.width - 1) or y in (0, z.height - 1); m = (r + g_ + b_) / 420; q[x, y] = tuple(min(255, int(v * (0.8 if e else 1) * m)) for v in (236, 234, 230)) + (al,)
for cx in (z.width * 0.32, z.width * 0.68):
    for d in range(-2, 3):
        for x, y in ((int(cx), int(z.height * .4) + d), (int(cx) + (d if abs(d) < 2 else 0), int(z.height * .4))):
            if 0 <= x < z.width and q[x, y][3]: q[x, y] = (18, 16, 20, 255)
items['x:shieldcl'] = z
# FlameFrags video 16: the shield of the LAW: white, with the golden sun
z = items['x:shield'].copy().convert('RGBA'); q = z.load()
for y in range(z.height):
    for x in range(z.width):
        r, g_, b_, al = q[x, y]; e = x in (0, z.width - 1) or y in (0, z.height - 1); m = (r + g_ + b_) / 420; q[x, y] = tuple(min(255, int(v * (0.8 if e else 1) * m)) for v in (238, 238, 234)) + (al,)
_cx, _cy = z.width / 2 - .5, z.height * .45
for y in range(z.height):
    for x in range(z.width):
        d = max(abs(x - _cx), abs(y - _cy)); 
        if q[x, y][3] and (d < 1.6 or (abs(x - _cx) + abs(y - _cy) > 3.2 and abs(x - _cx) + abs(y - _cy) < 4.6)): q[x, y] = (246, 206, 48, 255)
items['x:shieldlaw'] = z
# FlameFrags video 21: the shield of yungyx: black, with a white skull
z = items['x:shield'].copy().convert('RGBA'); q = z.load()
for y in range(z.height):
    for x in range(z.width):
        r, g_, b_, al = q[x, y]; e = x in (0, z.width - 1) or y in (0, z.height - 1); m = (r + g_ + b_) / 420; q[x, y] = tuple(min(255, int(v * m)) for v in ((150, 146, 170) if e else (30, 26, 44))) + (al,)
for _r, _l in enumerate(('.######.', '########', '#..##..#', '#..##..#', '########', '.######.', '.#.##.#.')):
    for _c, _k in enumerate(_l):
        x, y = z.width // 2 - 4 + _c, int(z.height * .28) + _r
        if _k == '#' and 0 <= x < z.width and q[x, y][3]: q[x, y] = (232, 232, 238, 255)
items['x:shieldyun'] = z
# FlameFrags video 23: ManePear's shield: orange, with his white strokes
z = items['x:shield'].copy().convert('RGBA'); q = z.load()
for y in range(z.height):
    for x in range(z.width):
        r, g_, b_, al = q[x, y]; e = x in (0, z.width - 1) or y in (0, z.height - 1); m = (r + g_ + b_) / 420; k = abs((y - x * .5) - int(z.height * .28)) < .8 and x > 2 or abs((y - x * .5) - int(z.height * .48)) < .8 or abs((y - x * .5) - int(z.height * .1)) < .8 and x < z.width - 3; q[x, y] = tuple(min(255, int(v * m)) for v in ((170, 164, 190) if e else (246, 240, 232) if k else (240, 126, 32))) + (al,)
items['x:shieldman'] = z
# FlameFrags video 27: the shield of arachn1d_'s people: black, with a white web
z = items['x:shield'].copy().convert('RGBA'); q = z.load()
for y in range(z.height):
    for x in range(z.width):
        r, g_, b_, al = q[x, y]; e = x in (0, z.width - 1) or y in (0, z.height - 1); m = (r + g_ + b_) / 420; cx, cy = z.width / 2 - .5, z.height * .42; dx, dy = abs(x - cx), abs(y - cy); k = abs(dx - dy) < .7 or dx < .6 or dy < .6 or abs(max(dx, dy) - 3) < .5; q[x, y] = tuple(min(255, int(v * m)) for v in ((120, 120, 130) if e else (220, 220, 226) if k else (26, 24, 30))) + (al,)
items['x:shieldara'] = z
# FlameFrags video 29: the shield of the Mist: lavender, with the blue sign (a face over four lines). Mistrul's is dark
MIS29 = ('.######.', '.#.##.#.', '########', '.######.', '..####..', '...##...')
for nm, bc, ec, fc in (('x:shieldmis', (196, 180, 226), (128, 112, 160), (46, 110, 168)), ('x:shieldmit', (30, 24, 40), (92, 84, 108), (70, 170, 190))):
    z = items['x:shield'].copy().convert('RGBA'); q = z.load()
    for y in range(z.height):
        for x in range(z.width):
            r, g_, b_, al = q[x, y]; e = x in (0, z.width - 1) or y in (0, z.height - 1); m = (r + g_ + b_) / 420; q[x, y] = tuple(min(255, int(v * m)) for v in (ec if e else bc)) + (al,)
    for _r, _l in enumerate(MIS29):
        for _c, _k in enumerate(_l):
            x, y = z.width // 2 - 4 + _c, int(z.height * .32) + _r
            if _k == '#' and 0 <= x < z.width and q[x, y][3]: q[x, y] = fc + (255,)
    items[nm] = z
# FlameFrags video 31: the shield of Cindercrest (dark purple to red, a yellow flame like an arrow, orange sparks) and of the Merchant City Vanguard (red, a gold sign)
for nm, G in (('x:shieldcin', ('........', '.oo..oo.', 'oo....oo', '.o.yy.o.', '..yyyy..', '.yyyyyy.', 'yyy..yyy', 'yy....yy')), ('x:shieldvan', ('...yy...', '.y.yy.y.', '.yyyyyy.', '...yy...', 'yyyyyyyy', '...yy...', '..yyyy..', '...yy...'))):
    z = items['x:shield'].copy().convert('RGBA'); q = z.load()
    for y in range(z.height):
        for x in range(z.width):
            r, g_, b_, al = q[x, y]; e = x in (0, z.width - 1) or y in (0, z.height - 1); m = (r + g_ + b_) / 420; k = y / z.height; bc = (int(50 + 120 * k), 24, int(56 - 20 * k)) if nm.endswith('cin') else (176, 36, 34); q[x, y] = tuple(min(255, int(v * m)) for v in ((150, 128, 180) if e else bc)) + (al,)
    for _r, _l in enumerate(G):
        for _c, _k in enumerate(_l):
            x, y = z.width // 2 - 4 + _c, int(z.height * .28) + _r
            if _k != '.' and 0 <= x < z.width and q[x, y][3]: q[x, y] = (250, 208, 70, 255) if _k == 'y' else (232, 116, 44, 255)
    items[nm] = z
# FlameFrags video 35: the plain bright purple shield of the Warriors
z = items['x:shield'].copy().convert('RGBA'); q = z.load()
for y in range(z.height):
    for x in range(z.width):
        r, g_, b_, al = q[x, y]; e = x in (0, z.width - 1) or y in (0, z.height - 1); m = (r + g_ + b_) / 420; q[x, y] = tuple(min(255, int(v * m)) for v in ((186, 130, 255) if e else (132, 40, 226))) + (al,)
items['x:shieldwar'] = z
# FlameFrags video 38: the bright red shield of the Windgrove Resistance, and the light blue one of Cloudwatch_ with a dark feather
for nm, bc, ec, G in (('x:shieldres', (206, 40, 36), (120, 20, 20), ()), ('x:shieldclo', (150, 190, 236), (110, 90, 190), ('...bb...', '..bbbb..', '.bbbbb..', '..bbbbb.', '.bbbbb..', '..bbb...', '...b....'))):
    z = items['x:shield'].copy().convert('RGBA'); q = z.load()
    for y in range(z.height):
        for x in range(z.width):
            r, g_, b_, al = q[x, y]; e = x in (0, z.width - 1) or y in (0, z.height - 1); m = (r + g_ + b_) / 420; q[x, y] = tuple(min(255, int(v * m)) for v in (ec if e else bc)) + (al,)
    for _r, _l in enumerate(G):
        for _c, _k in enumerate(_l):
            x, y = z.width // 2 - 4 + _c, int(z.height * .3) + _r
            if _k != '.' and 0 <= x < z.width and q[x, y][3]: q[x, y] = (40, 60, 170, 255)
    items[nm] = z
# FlameFrags video 40: the shield of the LAW's commanders (black, a purple gear) and the one of NULL (plain black)
for nm, G in (('x:shieldcom', ('..p..p..', '.pppppp.', 'pp....pp', '.p.pp.p.', '.p.pp.p.', 'pp....pp', '.pppppp.', '..p..p..')), ('x:shieldnul', ('........', '..wwww..', 'wwwwwwww', '..wwww..'))):
    z = items['x:shield'].copy().convert('RGBA'); q = z.load()
    for y in range(z.height):
        for x in range(z.width):
            r, g_, b_, al = q[x, y]; e = x in (0, z.width - 1) or y in (0, z.height - 1); m = (r + g_ + b_) / 420; q[x, y] = tuple(min(255, int(v * m)) for v in ((60, 60, 70) if e else (26, 26, 32))) + (al,)
    for _r, _l in enumerate(G):
        for _c, _k in enumerate(_l):
            x, y = z.width // 2 - 4 + _c, int(z.height * .3) + _r
            if _k != '.' and 0 <= x < z.width and q[x, y][3]: q[x, y] = (245, 250, 255, 255) if _k == 'w' else (150, 50, 200, 255)
    items[nm] = z
# episode 70: purple shields. Boosfer's has an orange spiral
for nm, sp in [('x:shield70', 0), ('x:shield70b', 1)]:
    z = items['x:shield'].copy().convert('RGBA'); q = z.load()
    for y in range(z.height):
        for x in range(z.width):
            r, g_, b_, al = q[x, y]; e = x in (0, z.width - 1) or y in (0, z.height - 1); m = (r + g_ + b_) / 420; q[x, y] = tuple(min(255, int(v * (1.25 if e else 0.8) * m)) for v in (122, 70, 190)) + (al,)
    if sp:
        for x, y in [(3, 7), (4, 6), (5, 5), (6, 5), (7, 5), (8, 6), (9, 7), (9, 8), (9, 9), (9, 10), (8, 12), (7, 13), (6, 13), (5, 13), (4, 13), (3, 12), (2, 11), (2, 10), (6, 8), (7, 9), (7, 10), (6, 11), (5, 11), (4, 10), (4, 9), (5, 8)]: q[x, y] = (246, 150, 24, 255)
    items[nm] = z
# episode 45: the shields of the Kingdom of the Caves: purple with a white web, after the thumbnail
z = items['x:shield'].copy().convert('RGBA'); q = z.load()
for y in range(z.height):
    for x in range(z.width):
        r, g_, b_, al = q[x, y]; e = x in (0, z.width - 1) or y in (0, z.height - 1); m = (r + g_ + b_) / 420; dx, dy = abs(x - 5.5), abs(y - 10.5) * 0.62; w = (abs(dx - dy) < 0.45 or dx < 0.6 or dy < 0.35 or abs(max(dx, dy) - 2.4) < 0.4 or abs(max(dx, dy) - 4.6) < 0.4); q[x, y] = (tuple(min(255, int(v * (0.75 + m * 0.3))) for v in (232, 224, 244)) if w and not e else tuple(min(255, int(v * (1.25 if e else 0.85) * m)) for v in (108, 58, 176))) + (al,)
items['x:shield134'] = z
# episode 46: the shields of Cindercrest: dark purple to red, with a flame, after a frame
z = items['x:shield'].copy().convert('RGBA'); q = z.load(); FL = {(8, 10), (8, 9), (8, 11), (7, 8), (7, 9), (7, 10), (7, 11), (7, 12), (6, 7), (6, 8), (6, 9), (6, 10), (6, 11), (6, 12), (6, 13), (5, 6), (5, 8), (5, 9), (5, 11), (5, 12), (5, 14), (4, 9), (4, 12), (3, 8), (3, 11), (3, 13), (2, 6), (2, 14)}
for y in range(z.height):
    for x in range(z.width):
        r, g_, b_, al = q[x, y]; e = x in (0, z.width - 1) or y in (0, z.height - 1); m = (r + g_ + b_) / 420; k = x / 11; c = (246, 206, 92) if (x, y) in FL and x > 4 else (232, 112, 50) if (x, y) in FL else (150, 110, 190) if e else (60 + 70 * k, 26 + 8 * k, 92 - 30 * k); q[x, y] = tuple(min(255, int(v * (0.7 + m * 0.4))) for v in c) + (al,)
items['x:shield136'] = z
# ---------- the real banners ----------
# The layers of every banner of the server, as the wiki's page "Banner Patterns" lists them (checked against its pictures with every vanilla pattern and dye).
DYE = dict(white=(249, 255, 254), orange=(249, 128, 29), light_blue=(58, 179, 218), yellow=(254, 216, 61), gray=(71, 79, 82), light_gray=(157, 157, 151), cyan=(22, 156, 156), purple=(137, 50, 184), brown=(131, 84, 50), red=(176, 46, 38), black=(29, 29, 33))
BANNERS = {
    'ff': 'black mojang:yellow triangle_bottom:yellow rhombus:black gradient:red triangles_bottom:yellow',                    # FlameFrags
    'wem': 'purple piglin:black half_horizontal:purple',                                                                       # Wemmbu
    'map': 'red gradient:yellow bricks:black curly_border:black square_top_left:black square_bottom_right:black border:black',   # Mapicc
    'man': 'white curly_border:orange small_stripes:orange square_bottom_left:orange square_top_right:orange',                 # ManePear
    'clp': 'black half_horizontal:white half_horizontal_bottom:white rhombus:black stripe_center:white',                       # ClownPierce, the first one
    'cl': 'white skull:black rhombus:black stripe_center:white gradient_up:white',                                             # ClownPierce, the later one, and his guards
    'min': 'black circle:red triangles_bottom:red stripe_center:black triangle_top:red',                                       # MinuteTech
    'god': 'yellow small_stripes:black half_horizontal:black border:black circle:yellow triangle_top:red curly_border:black',  # TheG0DofWar
    'arr': 'black straight_cross:red stripe_bottom:black stripe_top:black cross:red flow:red',                                 # arachn1d_
    'zam': 'yellow border:black triangle_top:black rhombus:yellow half_horizontal_bottom:black',                               # the Zam Empire
    'ice': 'light_blue flower:white',                                                                                          # the Ice Mountain
    'law': 'white flower:yellow',                                                                                              # the LAW
    'com': 'black flower:purple',                                                                                              # its commanders
    'cap': 'black cross:white stripe_top:brown triangle_top:black triangle_bottom:black border:black straight_cross:gray',     # the police of the Capitol City
    'van': 'red flower:yellow circle:red triangle_bottom:red triangle_top:red straight_cross:yellow',                          # the Vanguard of the Merchant City
    'mis': 'white guster:light_blue', 'mit': 'black guster:light_blue',                                                        # the Mist, and Mistrul
    'cin': 'black flower:orange triangle_top:black circle:black gradient_up:red triangle_bottom:yellow triangles_bottom:red',  # Cindercrest
    'scu': 'black small_stripes:cyan triangle_top:black flower:gray curly_border:black creeper:black',                         # the Sculk Kingdom
    'ara': 'black cross:white straight_cross:white triangle_bottom:black triangle_top:black flow:white',                       # the Kingdom of the Caves
    'arq': 'black cross:white straight_cross:purple triangle_bottom:black triangle_top:black flow:white',                      # its royalty
    'nul': 'white small_stripes:black bricks:light_gray stripe_downright:black gradient:black gradient_up:black rhombus:black square_bottom_right:black square_top_left:black curly_border:black border:black circle:white',   # NULL
    'sno': 'light_blue stripe_center:white cross:white border:light_blue flower:white',                                        # the SnowLicker Clan
    'pur': 'purple', 'red': 'red', 'yun': 'black skull:white', 'tox': 'black skull:lime', 'ven': 'black skull:purple2', 'boo': 'purple flow:orange', 'div': 'purple flow:light_blue'}
DYE['lime'] = (128, 199, 31); DYE['purple2'] = (150, 60, 200)
def layers_of(k): b, *L = BANNERS[k].split(); return DYE[b], [(q.split(':')[0], DYE[q.split(':')[1]]) for q in L]
for k in BANNERS: b, L = layers_of(k); items['x:ban' + k] = banner(b, *L); items['x:shield' + k] = shield_of(b, L)
for old, k in (('49x', None), ('90', 'law'), ('136', 'cin'), ('134', 'arq'), ('70', 'pur'), ('70b', 'boo'), ('war', 'pur'), ('res', 'red'), ('03', 'tox'), ('04', 'ven')):
    if k: items['x:shield' + old] = items['x:shield' + k]
items['x:flamebanner'] = items['x:banff']
# the Wither, front view of its model: three heads, shoulders, spine, ribs, tail
def wither(inv):
    t = tex('entity/wither/wither_invulnerable' if inv else 'entity/wither/wither'); im = Image.new('RGBA', (26, 30), (0, 0, 0, 0)); P = lambda b, x, y: im.alpha_composite(t.crop(b), (x, y))
    P((3, 25, 6, 35), 11, 11); P((15, 25, 18, 31), 11, 21)                      # spine, tail
    for k in range(3): P((26, 24, 37, 26), 7, 12 + k * 3)                        # ribs
    P((3, 19, 23, 22), 3, 8); P((38, 6, 44, 12), 1, 3); P((38, 6, 44, 12), 19, 3); P((8, 8, 16, 16), 9, 0); return im
items['x:wither'] = wither(False); items['x:wither_inv'] = wither(True)
# an orange sheep (the one Egg used to keep), side on: wool body, head, legs
so = tex('entity/sheep/sheep'); sw = tint(tex('entity/sheep/sheep_wool'), (0xF9, 0x80, 0x1D)); sh = Image.new('RGBA', (22, 20), (0, 0, 0, 0))
for x in (6, 14): sh.paste(so.crop((4, 20, 8, 28)), (x, 12))
sh.paste(sw.crop((28, 14, 44, 24)).resize((17, 11), 0), (3, 3)); sh.paste(so.crop((0, 8, 8, 14)), (0, 1)); sh.alpha_composite(sw.crop((0, 6, 6, 12)), (3, 0)); items['x:orange_sheep'] = sh
# ---------- episode 3: mobs put together from their model faces ----------
def parts(size, src, L):
    t = tex(src); im = Image.new('RGBA', size, (0, 0, 0, 0))
    for box, x, y, *fl in L:
        q = t.crop(box)
        if fl: q = q.transpose(Image.FLIP_LEFT_RIGHT)
        im.alpha_composite(q, (x, y))
    return im
# warden, front: legs, body, arms, head, and the tendrils
wd = [((82, 54, 88, 67), 11, 36), ((82, 82, 88, 95), 19, 36), ((11, 11, 29, 32), 9, 15), ((52, 58, 60, 86), 1, 15), ((8, 66, 16, 94), 27, 15), ((10, 42, 26, 58), 10, 3), ((52, 32, 68, 48), 0, 0), ((58, 0, 74, 16), 20, 0)]
items['x:warden'] = parts((36, 49), 'entity/warden/warden', wd)
gl = parts((36, 49), 'entity/warden/warden_bioluminescent_layer', wd); gl.alpha_composite(parts((36, 49), 'entity/warden/warden_heart', wd)); items['x:warden_glow'] = gl
# vex, front with its wings spread and an iron sword drawn by the game
items['x:vex'] = parts((21, 14), 'entity/illager/vex', [((16, 22, 24, 27), 0, 4), ((16, 22, 24, 27), 13, 4, 1), ((2, 12, 5, 16), 9, 5), ((2, 18, 5, 23), 9, 9), ((25, 2, 27, 6), 7, 5), ((25, 8, 27, 12), 12, 5), ((5, 5, 10, 10), 8, 0)])
items['x:vex_charge'] = parts((21, 14), 'entity/illager/vex_charging', [((16, 22, 24, 27), 0, 4), ((16, 22, 24, 27), 13, 4, 1), ((2, 12, 5, 16), 9, 5), ((2, 18, 5, 23), 9, 9), ((25, 2, 27, 6), 7, 5), ((25, 8, 27, 12), 12, 5), ((5, 5, 10, 10), 8, 0)])
# witch, front
items['x:witch'] = parts((16, 41), 'entity/witch/witch', [((4, 26, 8, 38), 4, 29), ((4, 26, 8, 38), 8, 29, 1), ((6, 44, 14, 62), 4, 19), ((44, 26, 48, 34), 0, 19), ((44, 26, 48, 34), 12, 19, 1), ((44, 42, 52, 46), 4, 22), ((8, 8, 16, 18), 4, 9), ((26, 2, 28, 6), 7, 16), ((10, 74, 20, 76), 3, 8), ((7, 83, 14, 87), 5, 4), ((4, 91, 8, 95), 7, 1)])
# elder guardian, front: the box with its side plates, the eye and the spikes
eg = parts((26, 26), 'entity/guardian/guardian_elder', [((16, 16, 28, 28), 7, 7), ((12, 40, 14, 52), 5, 7), ((12, 40, 14, 52), 19, 7), ((16, 41, 28, 43), 7, 5), ((16, 41, 28, 43), 7, 19), ((9, 1, 11, 3), 12, 12)])
sp = tex('entity/guardian/guardian_elder').crop((2, 2, 4, 11))
for dx, dy, r in [(12, 0, 0), (12, 19, 180), (0, 12, 90), (19, 12, 270), (2, 2, 45), (18, 2, 315), (2, 18, 135), (18, 18, 225)]:
    q = sp.resize((2, 6), 0).rotate(r, expand=True, resample=0); eg.alpha_composite(q, (max(0, min(26 - q.width, dx)), max(0, min(26 - q.height, dy))))
items['x:elder'] = eg
# breeze, front: head with its eyes, the rods, and two rings of wind
bz = tex('entity/breeze/breeze'); bw = tex('entity/breeze/breeze_wind'); by = Image.new('RGBA', (24, 32), (0, 0, 0, 0))
for (bx, w, y) in ((0, 24, 6), (4, 16, 13), (8, 8, 20)): pass
wind = Image.new('RGBA', (24, 14), (0, 0, 0, 0))
for yy, w in ((0, 22), (5, 16), (10, 10)):
    for xx in range(w): 
        for k in range(3):
            if (xx + k * 2 + yy) % 5 < 3: wind.putpixel(((24 - w) // 2 + xx, yy + k), (166, 182, 232, 150))
by.alpha_composite(wind, (0, 17)); by.paste(bz.crop((0, 17, 2, 25)), (7, 13)); by.paste(bz.crop((0, 17, 2, 25)), (15, 13)); by.paste(bz.crop((0, 17, 2, 25)), (11, 14)); by.alpha_composite(bz.crop((8, 8, 16, 16)), (8, 4)); by.putpixel((9, 10), (255, 214, 74, 255)); by.putpixel((14, 10), (255, 214, 74, 255)); items['x:breeze'] = by
hc = tex('block/heavy_core'); hx = Image.new('RGBA', (10, 10), (0, 0, 0, 0)); hx.paste(hc.crop((0, 8, 8, 16)), (1, 2)); hx.paste(hc.crop((0, 0, 8, 2)), (1, 0)); items['x:heavy_core'] = hx
# bogged and zombie, front
def biped(src, over=None, arm=2):
    t = tex(src); t2 = tex(over) if over else None; im = Image.new('RGBA', (16, 32), (0, 0, 0, 0)); a = arm
    def P(b, x, y, fl=False):
        for q in (t, t2):
            if q is None: continue
            c = q.crop(b); im.alpha_composite(c.transpose(Image.FLIP_LEFT_RIGHT) if fl else c, (x, y))
    P((8, 8, 16, 16), 4, 0); P((20, 20, 28, 32), 4, 8); P((40 + a, 18 + a if a == 2 else 20, 40 + a * 2, 30 + a if a == 2 else 32), 4 - a, 8); P((40 + a, 18 + a if a == 2 else 20, 40 + a * 2, 30 + a if a == 2 else 32), 12, 8, True); P((a, 20 if a == 4 else 18, a * 2, 32 if a == 4 else 30), 4 + (4 - a) // 2, 20); P((a, 20 if a == 4 else 18, a * 2, 32 if a == 4 else 30), 8 + (4 - a) // 2, 20, True); return im
# episode 8: villagers (plain, farmer), the iron golem, pillager, vindicator and ravager, front views put together from their model faces
VL = [((4, 26, 8, 38), 4, 22), ((4, 26, 8, 38), 8, 22, 1), ((6, 44, 14, 62), 4, 10), ((48, 26, 52, 34), 0, 11), ((48, 26, 52, 34), 12, 11, 1), ((44, 42, 52, 46), 4, 14), ((8, 8, 16, 18), 4, 0), ((26, 2, 28, 6), 7, 7)]
def villager(prof=None):
    im = parts((16, 34), 'entity/villager/villager', VL); im.alpha_composite(parts((16, 34), 'entity/villager/type/plains', VL))
    if prof: im.alpha_composite(parts((16, 34), 'entity/villager/profession/' + prof, VL)); im.alpha_composite(tex('entity/villager/profession/' + prof).crop((40, 8, 48, 18)), (4, 0))
    return im
items['x:villager'] = villager(); vf = villager('farmer'); rim = tex('entity/villager/profession/farmer').crop((30, 55, 46, 57)); vf.alpha_composite(rim, (0, 3)); items['x:farmer'] = vf
items['x:armorer'] = villager('armorer')
items['x:golem'] = parts((26, 40), 'entity/iron_golem/iron_golem', [((42, 5, 48, 21), 6, 24), ((65, 5, 71, 21), 14, 24), ((6, 76, 15, 81), 8, 20), ((11, 51, 29, 63), 4, 8), ((66, 27, 70, 57), 0, 8), ((66, 64, 70, 94), 22, 8), ((8, 8, 16, 18), 9, 0), ((26, 2, 28, 6), 12, 6)])
IL = [((4, 26, 8, 38), 4, 22), ((4, 26, 8, 38), 8, 22, 1), ((22, 26, 30, 38), 4, 10), ((6, 44, 14, 62), 4, 10), ((44, 50, 48, 62), 0, 11), ((44, 50, 48, 62), 12, 11, 1), ((8, 8, 16, 18), 4, 0), ((26, 2, 28, 6), 7, 7)]
items['x:pillager'] = parts((16, 34), 'entity/illager/pillager', IL); items['x:vindicator'] = parts((16, 34), 'entity/illager/vindicator', IL)
items['x:ravager'] = parts((28, 40), 'entity/illager/ravager', [((104, 8, 112, 45), 0, 3), ((104, 8, 112, 45), 20, 3, 1), ((20, 75, 34, 88), 7, 6), ((16, 16, 32, 36), 6, 8)])
cf = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); lg = tex('block/campfire_log_lit').crop((0, 0, 16, 4)); cf.paste(lg, (0, 12)); fr = tex('block/campfire_fire').crop((0, 0, 16, 16)); cf.alpha_composite(fr.crop((0, 0, 16, 13)), (0, 0)); items['b:campfire_lit'] = cf
items['x:wither_skeleton'] = biped('entity/skeleton/wither_skeleton')
items['x:skeleton'] = biped('entity/skeleton/skeleton', None); items['x:bogged'] = biped('entity/skeleton/bogged', 'entity/skeleton/bogged_overlay'); items['x:zombie'] = biped('entity/zombie/zombie', None, 4); items['x:drowned'] = biped('entity/zombie/drowned', 'entity/zombie/drowned_outer_layer', 4)
# end crystal: base, glass cubes and core; and the pieces of the dragon (side view), put together by the game
cb = tex('entity/end_crystal/end_crystal'); ec = Image.new('RGBA', (16, 22), (0, 0, 0, 0)); ec.paste(cb.crop((12, 28, 24, 32)), (2, 18))
items['x:crystal'] = tex('item/end_crystal')          # in lists; in the world the game turns the real cubes (the 26.3 texture is 128 x 64: 16 px per face)
items['x:cr_glass'] = cb.crop((16, 16, 32, 32)); items['x:cr_base'] = cb.crop((0, 56, 24, 64))
for n, (qx, qy) in enumerate([(80, 0), (96, 0), (64, 16), (80, 16), (96, 16), (112, 16)]): items['x:cr_core%d' % n] = cb.crop((qx, qy, qx + 16, qy + 16))
items['x:cr_beam'] = tex('entity/end_crystal/end_crystal_beam').crop((0, 0, 16, 64))
# blocks whose texture is a cut-out sheet for a small model: put together the way the model shows them from the side
def model(name, L):
    t = tex('block/' + name); im = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    for box, x, y in L: im.alpha_composite(t.crop(box), (x, y))
    items['b:' + name] = im
model('end_rod', [((0, 0, 2, 15), 7, 0), ((2, 6, 6, 7), 6, 15)]); model('iron_chain', [((0, 0, 3, 16), 6, 0), ((3, 0, 6, 16), 6, 0)])
model('lightning_rod', [((0, 4, 2, 16), 7, 4), ((0, 0, 4, 4), 6, 0)]); model('white_candle', [((0, 8, 2, 14), 7, 10), ((0, 5, 1, 6), 7, 9)]); model('heavy_core', [((0, 8, 8, 16), 4, 8)]); items['i:heavy_core'] = items['x:heavy_core']
items['b:bell_side'] = tex('item/bell')
if 'b:attached_pumpkin_stem' in items: items['b:attached_pumpkin_stem'] = tint(items['b:attached_pumpkin_stem'], (0xE0, 0xC7, 0x1C))
items['x:elywing'] = tex('entity/equipment/wings/elytra').crop((34, 2, 46, 22)); dr = tex('entity/enderdragon/dragon'); items['x:dragon_body'] = dr.crop((0, 64, 64, 88)); items['x:dragon_neck'] = dr.crop((192, 114, 202, 124)); items['x:dragon_wing'] = dr.crop((0, 88, 56, 144)); items['x:dragon_wing2'] = dr.crop((0, 144, 56, 200))
dh = Image.new('RGBA', (32, 21), (0, 0, 0, 0)); dh.paste(dr.crop((112, 46, 128, 62)), (16, 0)); dh.paste(dr.crop((176, 60, 192, 65)), (0, 9)); dh.paste(dr.crop((176, 81, 192, 85)), (1, 15)); de = tex('entity/enderdragon/dragon_eyes').crop((112, 46, 128, 62)); dh.alpha_composite(de, (16, 0)); items['x:dragon_head'] = dh
# the crossbow while it is loaded; the TNT minecart from the side: the block in its cart
for n in ['crossbow_pulling_0', 'crossbow_pulling_1', 'crossbow_pulling_2', 'crossbow_standby', 'crossbow_arrow']: items['i:' + n] = tex('item/' + n)
mc = tex('entity/minecart/minecart'); cm = Image.new('RGBA', (20, 20), (0, 0, 0, 0)); cm.alpha_composite(chest('normal'), (2, 0)); cm.paste(mc.crop((2, 2, 18, 10)).resize((20, 9), 0), (0, 10)); items['x:chest_minecart'] = cm
tc = Image.new('RGBA', (20, 20), (0, 0, 0, 0)); tc.paste(tex('block/tnt_side').crop((0, 0, 16, 11)), (2, 2)); tc.paste(mc.crop((2, 2, 18, 10)).resize((20, 9), 0), (0, 11)); items['x:tnt_cart'] = tc
ga = tex('item/golden_apple'); gp = ga.copy(); gx = gp.load()          # the enchanted apple has the same texture under a purple glint
for yy in range(16):
    for xx in range(16):
        r, g, b, al = gx[xx, yy]; k = 0.42 if (xx + yy) % 7 < 3 else 0.16; gx[xx, yy] = (int(r * (1 - k) + 190 * k), int(g * (1 - k) + 90 * k), int(b * (1 - k) + 255 * k), al)
items['i:god_apple'] = gp
items['i:poison_potion'] = potion('splash_potion', (0x87, 0xA3, 0x63)); items['i:slow_potion'] = potion('splash_potion', (0x8B, 0xAF, 0xE0)); items['i:harm_potion'] = potion('splash_potion', (0xA9, 0x65, 0x6A))
items['x:orb'] = tint(tex('entity/experience/experience_orb').crop((32, 16, 48, 32)), (0xB0, 0xFF, 0x40))

# ---------- particles ----------
for n in ['sweep_%d' % i for i in range(8)] + ['gust_%d' % i for i in range(12)] + ['small_gust_%d' % i for i in range(7)] + \
         ['glitter_%d' % i for i in range(8)] + ['generic_%d' % i for i in range(8)] + ['big_smoke_%d' % i for i in range(12)] + \
         ['explosion_%d' % i for i in range(16)] + ['effect_%d' % i for i in range(8)] + ['spark_%d' % i for i in range(8)] + \
         ['heart'] + ['soul_%d' % i for i in range(11)] + ['sonic_boom_%d' % i for i in range(16)] + ['bubble', 'bubble_pop_0', 'bubble_pop_2', 'bubble_pop_4', 'splash_0', 'splash_2'] + ['note', 'critical_hit', 'enchanted_hit', 'flash', 'damage', 'flame', 'soul_fire_flame', 'lava', 'heart', 'angry']:
    items['p:' + n] = tex('particle/' + n)

# ---------- HUD ----------
for n in os.listdir(os.path.join(TEX, 'gui/sprites/hud/heart')):
    if n.endswith('.png'): items['h:' + n[:-4]] = tex('gui/sprites/hud/heart/' + n[:-4])
for n in ['food_full', 'food_half', 'food_empty', 'food_full_hunger', 'food_half_hunger', 'food_empty_hunger', 'armor_full', 'armor_half', 'armor_empty']:
    items['g:' + n] = tex('gui/sprites/hud/' + n)
items['g:hotbar'] = tex('gui/sprites/hud/hotbar'); items['g:hotbar_selection'] = tex('gui/sprites/hud/hotbar_selection')
for n in ['crosshair_attack_indicator_full', 'crosshair_attack_indicator_background', 'crosshair_attack_indicator_progress', 'hotbar_attack_indicator_background', 'hotbar_attack_indicator_progress']:
    items['g:' + n] = tex('gui/sprites/hud/' + n)
for n in ['slow_falling', 'invisibility', 'hunger', 'wither', 'regeneration', 'absorption', 'resistance', 'darkness', 'speed', 'strength', 'mining_fatigue', 'fire_resistance', 'poison', 'slowness', 'weakness', 'nausea', 'blindness', 'water_breathing']:
    items['e:' + n] = tex('mob_effect/' + n)
# boss bars, advancement frames (the chapter path), and the page arrow of the dialogue box
for n in ['purple_background', 'purple_progress', 'red_background', 'red_progress', 'green_background', 'green_progress', 'yellow_background', 'yellow_progress']: items['g:boss_' + n] = tex('gui/sprites/boss_bar/' + n)
for k in ['task', 'challenge']:
    for n in ['obtained', 'unobtained']: items['g:adv_%s_%s' % (k, n)] = tex('gui/sprites/advancements/%s_frame_%s' % (k, n))
for n in ['experience_bar_background', 'experience_bar_progress']: items['g:' + n] = tex('gui/sprites/hud/' + n)
for n in ['wither_rose_dummy', 'crossbow_standby', 'dried_ghast_dummy', 'quartz', 'ancient_debris_dummy', 'netherite_scrap', 'magma_cream', 'diamond_hoe', 'iron_hoe', 'netherite_hoe', 'potato', 'red_dye', 'sniffer_egg', 'music_disc_lava_chicken', 'yellow_harness', 'ender_eye', 'spyglass', 'recovery_compass_00', 'clock_00', 'jungle_sapling_dummy', 'wooden_sword', 'elytra_dummy', 'lapis_lazuli', 'echo_shard', 'goat_horn', 'snowball', 'gold_ingot', 'emerald', 'lead']:
    if os.path.exists(os.path.join(TEX, 'item', n + '.png')): items['i:' + n] = tex('item/' + n)
# wither skull faces (the projectile's own head box, uv 0,35: front face at 8,43)
items['x:wither_skull_blue'] = tex('entity/wither/wither_invulnerable').crop((8, 43, 16, 51))
items['x:wither_skull'] = tex('entity/wither/wither').crop((8, 43, 16, 51))

# ---------- names the levels ask for that had no picture (they were drawn as nothing) ----------
for n in ['brown_wool', 'furnace_front_on', 'crimson_nylium_side', 'nether_quartz_ore', 'nether_wart_stage2', 'oxeye_daisy', 'sweet_berry_bush_stage1', 'cave_vines_plant', 'dried_ghast_hydration_0_north']: items.setdefault('b:' + n, tex('block/' + n))
items['b:decorated_pot_side'] = tex('entity/decorated_pot/decorated_pot_side'); items['b:smooth_quartz'] = tex('block/quartz_block_bottom'); items['b:snow_block'] = tex('block/snow'); items['b:smooth_red_sandstone'] = tex('block/red_sandstone_top')
items['b:chain'] = items['b:iron_chain']; items['b:campfire'] = items['b:campfire_lit']; items['b:glass_pane'] = items['b:glass']; items['b:water_still'] = items['b:water']
lp = tint(tex('block/lily_pad'), (0x20, 0x80, 0x30)); lq = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); lq.paste(lp.resize((16, 4), 0), (0, 12)); items['b:lily_pad'] = lq          # seen from the side it lies flat on the water
rp = tex('block/repeater'); rq = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); rq.paste(rp.resize((16, 3), 0), (0, 13)); rt = tex('block/redstone_torch').crop((7, 6, 9, 12)); rq.alpha_composite(rt, (3, 8)); rq.alpha_composite(rt, (10, 8)); items['b:repeater'] = rq
sw = tex('block/stone_bricks'); wq = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); wq.paste(sw.crop((0, 2, 16, 16)), (0, 2)); wq.paste(sw.crop((4, 0, 12, 16)), (4, 0)); items['b:stone_brick_wall'] = wq
sf = Image.new('RGBA', (16, 16), (0, 0, 0, 0)); sf.alpha_composite(tex('block/sunflower_top')); sf.alpha_composite(tex('block/sunflower_front')); items['b:sunflower_top'] = sf
for n in ['cornflower', 'oxeye_daisy', 'poppy', 'lever']: items.setdefault('i:' + n, tex('block/' + n))
items['i:noteblock'] = tex('block/note_block'); items['i:lantern'] = tex('item/lantern'); items['i:happy_ghast_spawn_egg'] = tex('item/happy_ghast_spawn_egg'); items['i:ender_chest'] = items['x:ender_chest']; items['p:glint'] = tex('particle/glitter_4'); items['p:firework'] = tex('particle/spark_3')

# ---------- animated blocks: the strip stays whole in the atlas; the map entry names one frame, how many there are, how long each lasts and in which order ----------
for n in ('stone_sword', 'copper_sword', 'iron_sword', 'golden_sword', 'diamond_sword', 'netherite_sword', 'blaze_powder'):   # the ranks
    if 'i:' + n not in items: items['i:' + n] = tex('item/' + n)
for n in ('smithing_table_top', 'smithing_table_side'): items['b:' + n] = tex('block/' + n)   # what the figure on the trim page stands on
# armor trims: the smithing templates of the 18 patterns and the 11 materials, as icons
TRIMS = ['sentry', 'dune', 'coast', 'wild', 'ward', 'eye', 'vex', 'tide', 'snout', 'rib', 'spire', 'wayfinder', 'shaper', 'silence', 'raiser', 'host', 'flow', 'bolt']
TRMATS = ['quartz', 'iron', 'netherite', 'redstone', 'copper', 'gold', 'emerald', 'diamond', 'lapis', 'amethyst', 'resin']
for n in [t + '_armor_trim_smithing_template' for t in TRIMS] + ['quartz', 'iron_ingot', 'netherite_ingot', 'redstone', 'copper_ingot', 'gold_ingot', 'emerald', 'diamond', 'lapis_lazuli', 'amethyst_shard', 'resin_brick'] + [m + '_' + q for m in ('netherite', 'diamond', 'iron', 'golden') for q in ('helmet', 'chestplate', 'leggings', 'boots')]:
    if 'i:' + n not in items: items['i:' + n] = tex('item/' + n)
strip = {}
for k, im in items.items():
    if k[:2] != 'b:' or im.height <= im.width or im.height % im.width: continue
    n = im.height // im.width; mc = os.path.join(TEX, 'block', k[2:] + '.png.mcmeta'); an = json.load(open(mc)).get('animation', {}) if os.path.exists(mc) else None
    if an is None: print('tall but not animated:', k, im.size); continue
    fr = [f if isinstance(f, int) else f['index'] for f in an.get('frames', [])]; strip[k] = [n, max(1, int(an.get('frametime', 1)))] + ([fr] if fr else [])

# ---------- pack (shelf packer, 1px gutter with edge extrusion) ----------
W = 1024
order = sorted(items.items(), key=lambda kv: (-kv[1].height, kv[0]))
x = y = 0; rowh = 0; placed = {}
for k, im in order:
    w, h = im.width + 2, im.height + 2
    if x + w > W: x = 0; y += rowh; rowh = 0
    placed[k] = (x + 1, y + 1, im.width, im.height); x += w; rowh = max(rowh, h)
H = y + rowh
atlas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
for k, (px, py, w, h) in placed.items():
    im = items[k]
    atlas.alpha_composite(im, (px, py))
    # extrude edges into the gutter so scaled draws never sample transparent seams
    atlas.alpha_composite(im.crop((0, 0, w, 1)), (px, py - 1)); atlas.alpha_composite(im.crop((0, h - 1, w, h)), (px, py + h))
    atlas.alpha_composite(im.crop((0, 0, 1, h)), (px - 1, py)); atlas.alpha_composite(im.crop((w - 1, 0, w, h)), (px + w, py))

for k, a in strip.items(): placed[k] = placed[k][:2] + (placed[k][2], placed[k][2]) + tuple(a)
def uri(im, fmt='PNG'):
    b = io.BytesIO(); im.save(b, fmt, optimize=True); return 'data:image/png;base64,' + base64.b64encode(b.getvalue()).decode()
def furi(path):
    return 'data:image/png;base64,' + base64.b64encode(open(path, 'rb').read()).decode()

A = {'fac': FAC, 'atlas': uri(atlas), 'map': placed, 'endsky': uri(tex('environment/end_sky')), 'clouds': uri(tex('environment/clouds')), 'rain': uri(tex('environment/rain')), 'snow': uri(tex('environment/snow')),
     'portalTex': uri(tex('entity/end_portal/end_portal'))}

# ---------- skins ----------
SK = os.path.join(ROOT, 'assets', 'skins')
meta = json.load(open(os.path.join(SK, 'meta.json')))
skins = {}
for name, m in meta.items():
    if name == 'Jaden_MAN': continue   # the account's current skin is not the one he wore in this episode
    skins[name] = {'d': furi(os.path.join(SK, name + '.png')), 'slim': bool(m['slim'])}
skins['Jaden_MAN'] = {'d': furi(os.path.join(SK, 'Jaden_MAN_pirate.png')), 'slim': False}
# skins worn at the time of the episode (LabyMod skin history, checked against the Unstable Universe wiki images):
# CookieBunsquat 3e1f3148 (slim, Apr 2025 onward), Nitenly 5a94b098 (classic, 31 Aug - 23 Sep 2026)
skins['VEN0M'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'VEN0M.png')), 'slim': False}
skins['Lomedy_ff'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'Lomedy_bfa072e8.png')), 'slim': True}
skins['JakeVC42_ff'] = {'d': furi(os.path.join(SK, 'JakeVC42_ff.png')), 'slim': False}
skins['CircusMaximus_ff'] = {'d': furi(os.path.join(SK, 'CircusMaximus_ff.png')), 'slim': False}
for _n in ('elemental_R3d_ff', 'FluffalsSupreme_ff', 'squashlap_ff'): skins[_n] = {'d': furi(os.path.join(SK, _n + '.png')), 'slim': False}
skins['NotSkrilley_ff'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'NotSkrilley.png')), 'slim': False}
for _k, _f in (('Banner39', 'BannerBurger'), ('LettuceC39', 'LettuceK_cindercrest_bb1dea6e'), ('Waylon39', 'Waylonblade'), ('Morrow39', 'Morr0w_')): skins[_k] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', _f + '.png')), 'slim': False}
for _k, _f, _s in (('Mortis41', 'TheM0RTIS_20f91070', False), ('Luma41', 'Lumadaya_2a159571', True), ('Atlas41', 'AtlasTheBrave_74c5eb32', False), ('Kaido41', 'KaidoTheKiller_2349e1a7', False), ('Freya41', 'FreyaTheWise_bfae8623', False), ('Astrid41', 'AstridTheUndying_184c7e9c', False)): skins[_k] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', _f + '.png')), 'slim': _s}
skins['Orion40'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'OrionCat_2e31c86c.png')), 'slim': False}
skins['Cloudwatch38'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'Cloudwatch_.png')), 'slim': False}
skins['Skybound38'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'KingSkybound.png')), 'slim': False}
skins['LeaderCanary37'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'LeaderCanary.png')), 'slim': False}
for _k, _f, _s in (('Falconu36', 'Falconu_2025-09', False), ('Smokebomb36', 'Smokebomb_', False), ('Whirlwind36', 'LordWhirlwind', False), ('WitherSt0rm36', 'WitherSt0rm_', False), ('Phantom36', 'PhantomZONE', False)): skins[_k] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', _f + '.png')), 'slim': False}
for _k in ('tridentastro', 'ivoryc63', 'fastp29', 'CrowsofMars'): skins[_k + '_ff'] = {'d': furi(os.path.join(SK, _k + '_ff.png')), 'slim': False}
skins['Antaggg_ff'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'Antaggg_2026-06.png')), 'slim': False}
skins['saparata_ff'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'saparata_nocrown.png')), 'slim': False}
skins['Mistrul_ff'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'Mistrul.png')), 'slim': False}
skins['Gunter_ff'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'Gunter______be85f9c4.png')), 'slim': False}
skins['LettuceK_ff28'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'LettuceK_c834d7e7.png')), 'slim': True}
skins['OrionCat_ff'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'OrionCat_5b34e163.png')), 'slim': True}
skins['Lomedy_prs'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'Lomedy_prison_bc76c328.png')), 'slim': True}
skins['destroyboy85'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'destroyboy85.png')), 'slim': False}; skins['creakyv'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'creakyv.png')), 'slim': True}
def joker12():
    im = Image.new('RGBA', (64, 64), (0, 0, 0, 0)); R_ = lambda x, y, w, h, c: im.paste(c + (255,), (x, y, x + w, y + h)); W_, P, K, G_, V = (226, 220, 214), (92, 26, 96), (26, 24, 28), (44, 74, 34), (74, 78, 30)
    R_(0, 8, 32, 8, W_); R_(8, 0, 16, 8, G_); R_(0, 8, 8, 4, G_); R_(16, 8, 16, 5, G_); R_(8, 8, 8, 2, G_)
    for x in (9, 13): R_(x, 11, 2, 2, K); im.putpixel((x + 1, 12), V + (255,))
    for x, y in ((8, 13), (9, 14), (14, 14), (15, 13)): im.putpixel((x, y), (190, 22, 34, 255))
    R_(10, 15, 4, 1, (190, 22, 34)); R_(16, 16, 24, 16, P); R_(20, 20, 8, 12, (44, 96, 60)); R_(23, 20, 2, 8, (210, 170, 40))
    for ox, oy in ((40, 16), (32, 48)): R_(ox, oy, 16, 16, P); R_(ox, oy + 12, 16, 4, K)
    for ox, oy in ((0, 16), (16, 48)): R_(ox, oy, 16, 16, (52, 20, 58)); R_(ox, oy + 13, 16, 3, K)
    return im
skins['Luke4472'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'Luke4472_363a24f9.png')), 'slim': True}; skins['keycapper'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'keycapper.png')), 'slim': True}
for _n, _f, _s in (('ToughBeast', 'ToughBeast', True), ('AuraMeister', 'AuraMeister', True), ('GoblinDrill', 'GoblinDrill', False), ('GeneralChungus', 'GeneralChungus', False), ('PikaTM', 'PikaTM', True), ('Puqi', 'Puqi', True)): skins[_n] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', _f + '.png')), 'slim': _s}
_mg = Image.open(os.path.join(ROOT, 'flame', 'ref', 'skins', 'Mugum.png')).convert('RGBA'); _m2 = Image.new('RGBA', (64, 64), (0, 0, 0, 0)); _m2.paste(_mg, (0, 0)); _m2.paste(_mg.crop((0, 16, 16, 32)), (16, 48)); _m2.paste(_mg.crop((40, 16, 56, 32)), (32, 48)); skins['MuGum'] = {'d': uri(_m2), 'slim': False}
def rad16():
    im = Image.new('RGBA', (64, 64), (0, 0, 0, 0)); R_ = lambda x, y, w, h, c: im.paste(c + (255,), (x, y, x + w, y + h)); S_, K, H, R2 = (222, 178, 146), (18, 18, 22), (60, 40, 30), (150, 34, 40)
    R_(0, 8, 32, 8, S_); R_(8, 0, 16, 8, H); R_(0, 8, 8, 5, H); R_(16, 8, 16, 6, H); R_(8, 8, 8, 1, H); R_(8, 9, 8, 2, R2); R_(8, 11, 8, 1, K); R_(8, 12, 3, 2, K); R_(13, 12, 3, 2, K); R_(11, 14, 2, 1, (150, 90, 70))
    R_(16, 16, 24, 16, K); R_(22, 20, 4, 3, (120, 20, 26))
    for ox, oy in ((40, 16), (32, 48)): R_(ox, oy, 16, 16, K); R_(ox, oy + 12, 16, 4, S_)
    for ox, oy in ((0, 16), (16, 48)): R_(ox, oy, 16, 16, (34, 34, 42)); R_(ox, oy + 13, 16, 3, (230, 230, 230))
    return im
skins['CaptainRad_'] = {'d': uri(rad16()), 'slim': False}
skins['ItzRealMe'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'ItzRealMe_ab80a07f.png')), 'slim': False}
skins['ManePear_ff'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'ManePear_da68ac6c.png')), 'slim': True}
for _n, _f, _s in (('Swight', 'Swight_604c4c6f', True), ('Shandrea', 'Shandrea_3102a747', True), ('TBotWarrior54', 'TBotWarrior54_58226bc3', False)): skins[_n] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', _f + '.png')), 'slim': _s}
def ven18():
    im = Image.new('RGBA', (64, 64), (0, 0, 0, 0)); R_ = lambda x, y, w, h, c: im.paste(c + (255,), (x, y, x + w, y + h)); S_, K, H, H2, V, W_ = (181, 140, 112), (6, 6, 8), (14, 14, 14), (42, 42, 42), (46, 48, 54), (232, 232, 232)
    R_(0, 8, 32, 8, H); R_(8, 0, 16, 8, H); R_(8, 8, 8, 6, H2); R_(8, 14, 8, 2, S_); R_(9, 13, 2, 1, (170, 170, 170)); R_(13, 13, 2, 1, (170, 170, 170)); R_(11, 12, 1, 2, S_); R_(12, 13, 1, 1, S_); R_(10, 8, 1, 4, (28, 28, 28)); R_(14, 9, 1, 3, (28, 28, 28)); R_(0, 14, 8, 2, H); R_(7, 13, 1, 3, S_)
    R_(16, 16, 24, 16, K); R_(21, 20, 6, 12, V); R_(21, 20, 2, 4, W_); R_(25, 20, 2, 3, W_); R_(23, 20, 2, 5, (90, 90, 92))
    for y in (25, 27, 29): R_(22, y, 1, 1, (18, 18, 18))
    for ox, oy in ((40, 16), (32, 48)): R_(ox, oy, 16, 16, K); R_(ox, oy + 14, 16, 1, W_); R_(ox, oy + 15, 16, 1, (30, 30, 30))
    for ox, oy in ((0, 16), (16, 48)): R_(ox, oy, 16, 16, K)
    return im
skins['venthatguy'] = {'d': uri(ven18()), 'slim': False}
def farm20(sh, sk, hr):
    im = Image.new('RGBA', (64, 64), (0, 0, 0, 0)); R_ = lambda x, y, w, h, c: im.paste(c + (255,), (x, y, x + w, y + h)); HAT, H2, OV, OD, B = (222, 190, 104), (188, 152, 72), (62, 88, 140), (48, 68, 112), (92, 62, 40)
    R_(0, 8, 32, 8, sk); R_(8, 0, 16, 8, HAT); R_(0, 8, 32, 2, HAT); R_(0, 10, 32, 1, B); R_(0, 11, 8, 3, hr); R_(16, 11, 16, 4, hr); R_(9, 12, 2, 1, (240, 240, 240)); R_(13, 12, 2, 1, (240, 240, 240)); R_(10, 12, 1, 1, (50, 40, 40)); R_(13, 12, 1, 1, (50, 40, 40)); R_(11, 14, 2, 1, (150, 96, 76))
    R_(32, 8, 32, 1, H2); R_(40, 0, 8, 8, HAT); R_(42, 2, 4, 4, H2)
    R_(16, 16, 24, 16, sh); R_(20, 24, 8, 8, OV); R_(21, 20, 1, 4, OV); R_(26, 20, 1, 4, OV); R_(22, 23, 4, 4, OD); R_(16, 26, 24, 6, OV); R_(22, 24, 4, 2, OD)
    for ox, oy in ((40, 16), (32, 48)): R_(ox, oy, 16, 16, sh); R_(ox, oy + 11, 16, 5, sk)
    for ox, oy in ((0, 16), (16, 48)): R_(ox, oy, 16, 16, OV); R_(ox, oy + 12, 16, 4, B)
    return im
for _n, _a in (('Farm20a', ((176, 62, 52), (226, 180, 148), (96, 62, 36))), ('Farm20b', ((86, 134, 74), (190, 138, 104), (32, 26, 24))), ('Farm20c', ((214, 206, 186), (236, 196, 166), (190, 120, 56)))): skins[_n] = {'d': uri(farm20(*_a)), 'slim': False}
skins['CraftedJoker'] = {'d': uri(joker12()), 'slim': False}
for _n, _s in (('cookie61', True), ('txql', True), ('jiyos', True), ('RottenBanana', False)): skins[_n] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', _n + '.png')), 'slim': _s}
skins['T0X1N'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'T0X1N.png')), 'slim': False}
skins['Nufuli'] = {'d': furi(os.path.join(ROOT, 'flame', 'ref', 'skins', 'Nufuli.png')), 'slim': True}
skins['CookieBunsquat'] = {'d': furi(os.path.join(SK, 'CookieBunsquat_ep154.png')), 'slim': True}
skins['Nitenly'] = {'d': furi(os.path.join(SK, 'Nitenly_ep154.png')), 'slim': False}
# 4CVIT ade45fe0 (classic, 2022 - Nov 2026; the blue slime head the wiki shows)
skins['4CVIT'] = {'d': furi(os.path.join(SK, '4CVIT_ep154.png')), 'slim': False}
# The_CodMaster14 ca386e38 (classic, May - Dec 2026): the literal cod in a black suit (the wiki's image)
skins['TheCodMaster14'] = {'d': furi(os.path.join(SK, 'The_CodMaster14_ep154.png')), 'slim': False}
# episode 23, worn in late 2024: ManePear 5bdb9852 (27 Oct - 23 Nov 2024), FlameFrags 9f6dc29d (Oct 2023 on), Arcn 8b6f1ee1, LettuceK 40b51463,
# loppezz aad3fe7b (the lilac skin with pink eyes in the wiki's Snow Civilization screenshot)
for n in ['ManePear', 'FlameFrags', 'Arcn', 'LettuceK', 'loppezz']:
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': True}
# episode 30, worn on 27 Feb 2025 (LabyMod history, compared with the wiki images and the hostage-scene screenshot)
for n, m in json.load(open(os.path.join(SK, 'ep30.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
# episode 3, worn in early May 2024 (LabyMod history; every one of them matches the wiki's picture)
for n, m in json.load(open(os.path.join(SK, 'ep3.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
# episode 28, February 2025
for n, m in json.load(open(os.path.join(SK, 'ep28.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep76.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep90.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep92.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep93.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep97.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep101.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep107.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep108.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep111.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep114.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep116.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep121.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep128.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep131.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep134.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep136.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep139.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep150.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep164.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep71.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep70.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep65.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep54.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep53.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep49.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep47.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep43.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep42.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep38.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep36.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
for n, m in json.load(open(os.path.join(SK, 'ep33.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
# episode 20, October 2024
for n, m in json.load(open(os.path.join(SK, 'ep20.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
# episode 17, September 2024: PrinceZam in plain yellow, as in the video's frames
for n, m in json.load(open(os.path.join(SK, 'ep17.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
# episode 14, August 2024 (PrinceZam, SykerMC, Pangi: records; Kenadian: redrawn from the wiki's picture)
for n, m in json.load(open(os.path.join(SK, 'ep14.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
# episode 13, July 2024 (Pangi, ManePear: records; the others: their accounts' own skins)
for n, m in json.load(open(os.path.join(SK, 'ep13.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
# episode 10, July 2024 (FerreMC: LabyMod record; the others: their accounts' own skins, compared with the wiki)
for n, m in json.load(open(os.path.join(SK, 'ep10.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
# episode 8, June 2024: LabyMod records where there are any on that date; for ClownPierce, Block_Facts, Spepticle, Twirps and the less known players the account's own skin
# (Mojang's profile service), which for the first four is also the one the wiki shows
for n, m in json.load(open(os.path.join(SK, 'ep8.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
# episode 6, worn in the last two weeks of May 2024 (LabyMod history; PrinceZam's was picked by the hands in the throne room frame of the video)
for n, m in json.load(open(os.path.join(SK, 'ep6.json'))).items():
    skins[n] = {'d': furi(os.path.join(SK, n + '.png')), 'slim': m['slim']}
skins['zombie'] = {'d': uri(tex('entity/zombie/zombie')), 'slim': False}
for d in ['steve', 'alex', 'kai', 'noor', 'zuri', 'efe', 'makena', 'sunny', 'ari']:
    skins['default_' + d] = {'d': uri(tex('entity/player/wide/' + d)), 'slim': False}
# NULL: black, featureless skins
null = Image.new('RGBA', (64, 64), (0, 0, 0, 0)); npx = null.load()
base = Image.open(os.path.join(TEX, 'entity/player/wide/steve.png')).convert('RGBA').load()
for yy in range(64):
    for xx in range(64):
        inbase = (yy < 16 and xx < 32) or (16 <= yy < 32 and xx < 56) or (yy >= 48 and 16 <= xx < 48)
        if inbase and base[xx, yy][3] > 0:
            v = 9 + ((xx * 7 + yy * 13) % 5)
            npx[xx, yy] = (v, v, v + 3, 255)
skins['null'] = {'d': uri(null), 'slim': False}
A['skins'] = skins
eq = {}
for mat in ['diamond', 'iron', 'netherite', 'chainmail', 'gold']:
    eq[mat] = uri(tex('entity/equipment/humanoid/' + mat)); eq[mat + '_legs'] = uri(tex('entity/equipment/humanoid_leggings/' + mat))
eq['elytra'] = uri(tex('entity/equipment/wings/elytra'))
# NULL's armour: netherite with a flow trim in the netherite trim material (on netherite armour the game uses the darker palette)
def trimmed(base, trim, palette='netherite_darker'):
    key = [tex('palettes/trim_base').getpixel((i, 0))[:3] for i in range(8)]
    pal = [tex('palettes/trim/' + palette).getpixel((i, 0))[:3] for i in range(8)]
    t = tex(trim); px = t.load()
    for y in range(t.height):
        for x in range(t.width):
            r, g, b, a = px[x, y]
            if a and (r, g, b) in key: c = pal[key.index((r, g, b))]; px[x, y] = (c[0], c[1], c[2], a)
    out = tex(base); out.alpha_composite(t); return out
eq['netherite_flow'] = uri(trimmed('entity/equipment/humanoid/netherite', 'trims/entity/humanoid/flow'))
eq['netherite_flow_legs'] = uri(trimmed('entity/equipment/humanoid_leggings/netherite', 'trims/entity/humanoid_leggings/flow'))
# the Wraith: diamond rib-trimmed netherite
eq['netherite_rib'] = uri(trimmed('entity/equipment/humanoid/netherite', 'trims/entity/humanoid/rib', 'diamond'))
eq['netherite_rib_legs'] = uri(trimmed('entity/equipment/humanoid_leggings/netherite', 'trims/entity/humanoid_leggings/rib', 'diamond'))
# the Invisible Mafia: plain netherite with an eye trim on the chestplate only; the trim's material is the rank
for m in ['copper', 'iron', 'gold', 'diamond']:
    eq['netherite_eye_' + m] = uri(trimmed('entity/equipment/humanoid/netherite', 'trims/entity/humanoid/eye', m))
# Ctrl, Alt, Delete, and Escape: Spoke's exploited netherite, each piece with its own redstone trim (vex helmet, snout chestplate, coast leggings, eye boots)
hu = 'entity/equipment/humanoid/netherite'; tr = lambda t, leg='': trimmed('entity/equipment/humanoid%s/netherite' % leg, 'trims/entity/humanoid%s/%s' % (leg, t), 'redstone')
gs = tr('snout'); vx = tr('vex'); ey = tr('eye'); gs.paste(vx.crop((0, 0, 64, 16)), (0, 0)); gs.paste(ey.crop((0, 16, 16, 32)), (0, 16))
eq['godset'] = uri(gs); eq['godset_legs'] = uri(tr('coast', '_leggings'))
# leather: brown
def lea(part, t=(160, 101, 64)):
    im = tex('entity/equipment/%s/leather' % part).convert('RGBA').copy(); q = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, al = q[x, y]; q[x, y] = (r * t[0] // 255, g * t[1] // 255, b * t[2] // 255, al)
    if os.path.exists(os.path.join(TEX, 'entity/equipment/%s/leather_overlay.png' % part)): ov = tex('entity/equipment/%s/leather_overlay' % part).convert('RGBA'); im.paste(ov, (0, 0), ov)
    return uri(im)
eq['lea10'] = lea('humanoid', (150, 34, 38)); eq['lea10_legs'] = lea('humanoid_leggings', (150, 34, 38)); eq['lea92'] = lea('humanoid', (190, 62, 76)); eq['lea92_legs'] = lea('humanoid_leggings', (190, 62, 76))
if 'leather' not in eq: eq['leather'] = lea('humanoid'); eq['leather_legs'] = lea('humanoid_leggings')
if 'gold' not in eq and os.path.exists(os.path.join(TEX, 'entity/equipment/humanoid/gold.png')): eq['gold'] = uri(tex('entity/equipment/humanoid/gold')); eq['gold_legs'] = uri(tex('entity/equipment/humanoid_leggings/gold'))
# episode 70, on diamond: the Invisible Knight (dune, netherite) and Boosfer (host, copper), after the video's frame
def dia70(t, mat):
    im = trimmed('entity/equipment/humanoid/diamond', 'trims/entity/humanoid/' + t, mat); return uri(im), uri(trimmed('entity/equipment/humanoid_leggings/diamond', 'trims/entity/humanoid_leggings/' + t, mat))
for k, a in {'inv70': ('dune', 'netherite'), 'boo70': ('snout', 'copper'), 'tra70': ('coast', 'gold'), 'trb70': ('silence', 'amethyst'), 'gua70': ('sentry', 'gold'), 'mis29': ('bolt', 'iron'), 'van31': ('wayfinder', 'redstone')}.items(): eq[k], eq[k + '_legs'] = dia70(*a)
# after Wemmbu broke Ctrl and Escape: a diamond helmet and diamond boots with what is left
dm = tex('entity/equipment/humanoid/diamond'); gm = gs.copy(); gm.paste(dm.crop((0, 0, 64, 16)), (0, 0)); gm.paste(dm.crop((0, 16, 16, 32)), (0, 16)); eq['godmix'] = uri(gm); eq['godmix_legs'] = eq['godset_legs']
# episode 6. PrinceZam: gold trims (tide helmet, wild chestplate, dune leggings, coast boots). Spoke: Alt and Delete between a plain helmet and boots, as in the thumbnail.
# ManePear: gold eye chestplate and coast boots. Fantst and Sharooh: diamond silence boots. Mapicc: redstone coast helmet and boots, rib chestplate and leggings
def mix6(h, c, b, mat, legs):
    T = lambda t: trimmed(hu, 'trims/entity/humanoid/' + t, mat) if t else tex(hu)
    im = T(c); a = T(h); z = T(b); im.paste(a.crop((0, 0, 64, 16)), (0, 0)); im.paste(z.crop((0, 16, 16, 32)), (0, 16)); hl = 'entity/equipment/humanoid_leggings/netherite'
    return uri(im), uri(trimmed(hl, 'trims/entity/humanoid_leggings/' + legs, mat) if legs else tex(hl))
for k, a in {'zamset': ('tide', 'wild', 'coast', 'gold', 'dune'), 'spokeset': (None, 'snout', None, 'redstone', 'coast'), 'maneset': (None, 'eye', 'coast', 'gold', None), 'guard13': (None, 'coast', 'coast', 'gold', None), 'silence6': (None, None, 'silence', 'diamond', None), 'mapset': ('coast', 'rib', 'coast', 'redstone', 'rib')}.items():
    eq[k], eq[k + '_legs'] = mix6(*a)
eq['let16'], eq['let16_legs'] = mix6('sentry', 'eye', 'silence', 'gold', 'eye')
eq['man23'], eq['man23_legs'] = mix6('rib', 'eye', 'rib', 'resin', 'rib')
# Falconu: diamond with a netherite chestplate. LeaderCanary: flow trims in diamond
_fm = tex('entity/equipment/humanoid/diamond').copy(); _fm.paste(tex(hu).crop((16, 16, 64, 32)), (16, 16)); eq['fal36'] = uri(_fm); eq['fal36_legs'] = uri(tex('entity/equipment/humanoid_leggings/diamond')); eq['can37'], eq['can37_legs'] = mix6('flow', 'flow', None, 'diamond', None)
eq['clo39'], eq['clo39_legs'] = mix6('spire', 'flow', 'raiser', 'iron', 'spire'); eq['let39'], eq['let39_legs'] = mix6('wayfinder', 'dune', 'dune', 'redstone', 'dune'); eq['way39'], eq['way39_legs'] = mix6('flow', None, None, 'redstone', None); eq['flo39'], eq['flo39_legs'] = mix6('flow', 'bolt', 'bolt', 'diamond', 'silence')
eq['lum41'], eq['lum41_legs'] = mix6('tide', 'sentry', 'tide', 'amethyst', 'sentry'); eq['com41'], eq['com41_legs'] = mix6('flow', 'flow', 'flow', 'quartz', 'flow'); eq['mor40'], eq['mor40_legs'] = mix6('wayfinder', None, None, 'gold', None); eq['ori40'], eq['ori40_legs'] = mix6('wayfinder', None, None, 'amethyst', None)
eq['sky38'], eq['sky38_legs'] = mix6('wild', 'wild', None, 'gold', None)
for _k, _a in {'coa36': ('coast', 'coast', 'coast', 'lapis', 'coast'), 'smo36': ('flow', 'spire', 'spire', 'quartz', 'spire'), 'cha35': (None, 'bolt', None, 'copper', None), 'chb35': (None, 'flow', None, 'emerald', None), 'ant35': ('vex', 'sentry', 'snout', 'redstone', 'silence')}.items(): eq[_k], eq[_k + '_legs'] = mix6(*_a)
eq['mit29'], eq['mit29_legs'] = mix6('flow', 'bolt', 'bolt', 'diamond', 'bolt')
eq['wra31'], eq['wra31_legs'] = mix6('rib', 'rib', 'rib', 'diamond', 'rib')
eq['sap31'], eq['sap31_legs'] = mix6('silence', 'silence', 'silence', 'redstone', 'silence')
# episode 26: in the mafia everybody wears an eye trim on the chestplate. ClownPierce's is netherite, FerreMC's is redstone
for k, a in {'clown26': (None, 'eye', None, 'netherite_darker', None), 'ferre26': (None, 'eye', None, 'redstone', None), 'theo28': (None, None, 'coast', 'diamond', 'coast'), 'wyll42': ('coast', 'eye', 'coast', 'emerald', 'coast'), 'min47': ('silence', 'silence', 'silence', 'netherite_darker', 'silence'), 'cnx49': (None, 'flow', 'flow', 'redstone', 'flow'), 'flm49': (None, 'host', None, 'redstone', None), 'fir58': ('spire', 'flow', 'bolt', 'diamond', 'silence'), 'nit58': ('sentry', 'raiser', 'dune', 'copper', 'raiser'), 'eye58': (None, 'eye', None, 'netherite_darker', None), 'let65': ('shaper', 'shaper', 'shaper', 'gold', 'shaper'), 'kee76': ('silence', 'eye', None, 'emerald', None), 'ace90': ('shaper', 'shaper', None, 'quartz', 'shaper'), 'law90': (None, 'shaper', None, 'gold', None), 'rax92': ('shaper', None, None, 'redstone', None), 'our97': ('flow', 'flow', 'flow', 'emerald', 'flow'), 'oro97': ('wayfinder', None, None, 'emerald', None), 'sno101': ('snout', 'snout', 'snout', 'amethyst', 'snout'), 'rib101': ('rib', 'rib', 'rib', 'quartz', 'rib'), 'wil101': ('wild', 'wild', 'wild', 'gold', 'wild'), 'wra116': ('sentry', 'shaper', 'rib', 'diamond', 'sentry'), 'dri121': ('ward', 'ward', 'silence', 'diamond', 'ward'), 'diz128': ('flow', 'flow', 'flow', 'quartz', 'flow'), 'agy164': (None, 'raiser', 'rib', 'netherite_darker', 'raiser')}.items(): eq[k], eq[k + '_legs'] = mix6(*a)
# FlameFrags, season 2: netherite with a diamond eye on the chestplate; the other pieces come and go (video 1)
def mixff(h, c, l, b, trim='eye', mat='diamond'):
    M = lambda m: tex('entity/equipment/humanoid/' + m); im = trimmed(hu, 'trims/entity/humanoid/' + trim, mat) if c == 'netherite' else M(c); im.paste(M(h).crop((0, 0, 64, 16)), (0, 0)); im.paste(M(b).crop((0, 16, 16, 32)), (0, 16))
    return uri(im), uri(tex('entity/equipment/humanoid_leggings/' + l))
NE, DI = 'netherite', 'diamond'
tx = mixff(DI, 'diamond', DI, DI)[0] if False else tex('entity/equipment/humanoid/diamond'); _t = trimmed('entity/equipment/humanoid/diamond', 'trims/entity/humanoid/coast', 'emerald'); eq['tox03'] = uri(_t); eq['tox03_legs'] = uri(trimmed('entity/equipment/humanoid_leggings/diamond', 'trims/entity/humanoid_leggings/coast', 'emerald'))
eq['ven04'], eq['ven04_legs'] = (lambda t: (uri(t), uri(trimmed('entity/equipment/humanoid_leggings/netherite', 'trims/entity/humanoid_leggings/coast', 'amethyst'))))((lambda im, a, b: (im.paste(a.crop((0, 0, 64, 16)), (0, 0)), im.paste(b.crop((0, 16, 16, 32)), (0, 16)), im)[2])(trimmed(hu, 'trims/entity/humanoid/eye', 'amethyst'), trimmed(hu, 'trims/entity/humanoid/coast', 'amethyst'), trimmed(hu, 'trims/entity/humanoid/coast', 'amethyst')))
eq['ffi'], eq['ffi_legs'] = mixff('iron', NE, NE, NE, mat='redstone')
eq['ffc'], eq['ffc_legs'] = eq['ffr'] if 'ffr' in eq else mixff(NE, NE, NE, NE, mat='redstone')[0], uri(tex('entity/equipment/humanoid_leggings/netherite'))
eq['the05'], eq['the05_legs'] = (lambda im: (uri(im), uri(tex('entity/equipment/humanoid_leggings/diamond'))))((lambda i, d: (i.paste(d.crop((0, 0, 64, 16)), (0, 0)), i)[1])(tex(hu).copy(), tex('entity/equipment/humanoid/diamond')))
def plain12(h, c, l, b):
    M = lambda m: tex('entity/equipment/humanoid/' + m); im = M(c).copy(); im.paste(M(h).crop((0, 0, 64, 16)), (0, 0)); im.paste(M(b).crop((0, 16, 16, 32)), (0, 16)); return uri(im), uri(tex('entity/equipment/humanoid_leggings/' + l))
_rb = trimmed('entity/equipment/humanoid/netherite', 'trims/entity/humanoid/rib', 'redstone'); _rb.paste(tex('entity/equipment/humanoid/diamond').crop((0, 16, 16, 32)), (0, 16)); eq['ftm'], eq['ftm_legs'] = uri(_rb), uri(tex('entity/equipment/humanoid_leggings/diamond')); _rn = trimmed('entity/equipment/humanoid/netherite', 'trims/entity/humanoid/rib', 'redstone'); _rn.paste(tex('entity/equipment/humanoid/diamond').crop((0, 0, 64, 16)), (0, 0)); eq['ftn'], eq['ftn_legs'] = uri(_rn), uri(tex('entity/equipment/humanoid_leggings/diamond')); eq['ftr'], eq['ftr_legs'] = uri(trimmed('entity/equipment/humanoid/netherite', 'trims/entity/humanoid/rib', 'redstone')), uri(trimmed('entity/equipment/humanoid_leggings/netherite', 'trims/entity/humanoid_leggings/rib', 'copper')); eq['fta'], eq['fta_legs'] = plain12('iron', DI, 'iron', 'iron'); eq['ftb'], eq['ftb_legs'] = plain12(DI, NE, DI, DI); eq['ftj'], eq['ftj_legs'] = plain12(NE, DI, DI, DI)
eq['ffx'], eq['ffx_legs'] = mixff(NE, NE, DI, NE, mat='redstone'); eq['ffy'], eq['ffy_legs'] = mixff(DI, 'diamond', DI, NE)
for k, a in {'ffn': (NE, NE, NE, NE), 'ffd': (DI, NE, DI, DI), 'ffh': (NE, NE, DI, DI), 'ffb': (NE, NE, DI, NE), 'ffr': (NE, NE, NE, NE), 'ffm': (DI, NE, 'iron', DI), 'john': (DI, 'iron', DI, DI)}.items(): eq[k], eq[k + '_legs'] = mixff(*a, mat='redstone' if k in ('ffr', 'ffm') else 'diamond') if k != 'john' else (lambda im: (uri(im), uri(tex('entity/equipment/humanoid_leggings/diamond'))))((lambda i, d: (i.paste(d.crop((0, 0, 64, 16)), (0, 0)), i.paste(d.crop((0, 16, 16, 32)), (0, 16)), i)[2])(tex('entity/equipment/humanoid/iron').copy(), tex('entity/equipment/humanoid/diamond')))
# episode 8: ClownPierce, redstone spire helmet and leggings, quartz wild chestplate and eye boots (the oldest set on his gear list)
cl = trimmed(hu, 'trims/entity/humanoid/wild', 'quartz'); a6 = trimmed(hu, 'trims/entity/humanoid/spire', 'redstone'); b6 = trimmed(hu, 'trims/entity/humanoid/eye', 'quartz'); cl.paste(a6.crop((0, 0, 64, 16)), (0, 0)); cl.paste(b6.crop((0, 16, 16, 32)), (0, 16))
eq['clownset'] = uri(cl); eq['clownset_legs'] = uri(trimmed('entity/equipment/humanoid_leggings/netherite', 'trims/entity/humanoid_leggings/spire', 'redstone'))
A['equip'] = eq
# armor trims: every pattern for armor (left) and leggings (right) in the grey steps of trim_base, then the four item overlays; the colors come from the palettes
_tb = [tex('palettes/trim_base').getpixel((i, 0))[:3] for i in range(8)]; _ti = Image.new('RGBA', (128, 32 * len(TRIMS) + 16), (0, 0, 0, 0))
for _i, _t in enumerate(TRIMS):
    for _j, _d in enumerate(('humanoid', 'humanoid_leggings')): _ti.paste(tex('trims/entity/%s/%s' % (_d, _t)).convert('RGBA'), (64 * _j, 32 * _i))
for _i, _q in enumerate(('helmet', 'chestplate', 'leggings', 'boots')): _ti.paste(tex('trims/items/%s_trim' % _q).convert('RGBA'), (16 * _i, 32 * len(TRIMS)))
_px = _ti.load(); _bad = 0
for _y in range(_ti.height):
    for _x in range(_ti.width):
        _r, _g, _b, _a = _px[_x, _y]
        if not _a: _px[_x, _y] = (0, 0, 0, 0); continue
        if (_r, _g, _b) not in _tb: _bad += 1; continue
        _px[_x, _y] = (_tb.index((_r, _g, _b)) * 32, 0, 0, 255)   # the red channel says which of the eight steps
if _bad: print('trim pixels off the palette:', _bad)
_pal = lambda n: [('%02x%02x%02x' % tex('palettes/trim/' + n).getpixel((i, 0))[:3]) for i in range(8)]
A['trims'] = {'d': uri(_ti), 'pat': TRIMS, 'mat': TRMATS, 'pal': {n: _pal(n) for n in TRMATS + ['iron_darker', 'gold_darker', 'diamond_darker', 'netherite_darker', 'copper_darker']}}

# ---------- sounds ----------
snd = {}
for d in ['snd_engine', 'snd', 'snd_ranked']:   # snd_ranked: real recordings, CC0, see tools/sounds
    p = os.path.join(ROOT, 'assets', d)
    for f in sorted(os.listdir(p)):
        if f.endswith('.mp3') and not f.startswith('m_'):
            snd[f[:-4]] = base64.b64encode(open(os.path.join(p, f), 'rb').read()).decode()
A['snd'] = snd
music = {}
for f in ['m_menu', 'm_sad', 'm_boss']:
    music[f[2:]] = 'data:audio/mpeg;base64,' + base64.b64encode(open(os.path.join(ROOT, 'assets', 'snd', f + '.mp3'), 'rb').read()).decode()
A['music'] = music
# what the videos are like, for the simple menu (the library has the same lists in its books)
_v = json.load(open(os.path.join(ROOT, 'library', 'web', 'videos.json'), encoding='utf-8')); _l = json.load(open(os.path.join(ROOT, 'library', 'web', 'levels.json'), encoding='utf-8'))['episodes']; A['eps'] = {}
for q in _v['wemmbu'] + _v['flamefrags']:
    n = {'date': q.get('date'), 'yt': q.get('yt'), 's': q.get('seconds'), 'ap': q.get('approx'), 'v': q.get('views'), 'l': q.get('likes'), 'asOf': q.get('asOf') or _v['asOf'], 'w': q.get('people'), 'now': q.get('now')}
    if q.get('now') and q['title'].lower()[4:] in q['now'].lower(): n['now'] = None
    if q['id'] in _l: n['dw'] = _l[q['id']]['word']; n['m'] = _l[q['id']]['minutes']
    A['eps'][q['id']] = {k: x for k, x in n.items() if x}

# ---------- the interface: vanilla widget sprites as CSS variables, the two fonts, the episode pictures ----------
UI = os.path.join(ROOT, 'assets', 'ui')
def bin_uri(f, mime): return 'data:' + mime + ';base64,' + base64.b64encode(open(os.path.join(UI, f), 'rb').read()).decode()
def tinted(im, rgb, k=1.0):
    # keep the sprite's shading, put it on a colour
    im = im.convert('RGBA'); px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]; v = (r + g + b) / 3 / 111 * k
            px[x, y] = tuple(max(0, min(255, int(c * v))) for c in rgb) + (a,)
    return im
btn = tex('gui/sprites/widget/button'); btnh = tex('gui/sprites/widget/button_highlighted'); btnd = tex('gui/sprites/widget/button_disabled')
css = {'btn': uri(btn), 'btnh': uri(btnh), 'btnd': uri(btnd), 'slot': uri(tex('gui/sprites/container/slot')), 'slider': uri(tex('gui/sprites/widget/slider')), 'handle': uri(tex('gui/sprites/widget/slider_handle')),
       'xp0': uri(tex('gui/sprites/hud/experience_bar_background')), 'xp1': uri(tex('gui/sprites/hud/experience_bar_progress')), 'sel': uri(tex('gui/sprites/hud/hotbar_selection')),
       'dirt': uri(tex('block/deepslate_tiles')), 'book': uri(tex('gui/book').crop((26, 1, 166, 181))), 'bookl': uri(tex('gui/book').crop((26, 1, 166, 181)).transpose(Image.FLIP_LEFT_RIGHT))}   # the open page of the written book, without the strip of cover at the spine
ACC = {'ff41': (0xD0, 0x8A, 0xFF), 'ff40': (0xF0, 0xC0, 0x60), 'ff39': (0xF0, 0x80, 0x40), 'ff38': (0xC0, 0x90, 0xF0), 'ff37': (0xF0, 0xE0, 0x80), 'ff36': (0xF0, 0xC8, 0x70), 'ff35': (0xE8, 0x70, 0x60), 'ff34': (0xF0, 0x90, 0x60), 'ff33': (0xB8, 0x90, 0xF0), 'ff32': (0xE8, 0xC8, 0x70), 'ff31': (0xF0, 0xA0, 0x40), 'ff30': (0x90, 0xC0, 0xF8), 'ff29': (0x70, 0xC8, 0xE8), 'ff28': (0xE0, 0xB0, 0x50), 'ff27': (0xE8, 0x90, 0x50), 'ff26': (0xE8, 0xC0, 0x4A), 'ff25': (0xF0, 0x60, 0x40), 'ff24': (0x80, 0xD8, 0xD8), 'ff23': (0xF8, 0x98, 0x38), 'ff22': (0x90, 0xC8, 0xF0), 'ff21': (0xA0, 0xA0, 0xF0), 'ff20': (0xE8, 0xB0, 0x40), 'ff19': (0x40, 0xC8, 0xD8), 'ff18': (0xF0, 0xB0, 0x40), 'ff17': (0xF0, 0x78, 0x28), 'ff16': (0x40, 0xB0, 0x90), 'ff15': (0xE0, 0x40, 0x30), 'ff14': (0x90, 0x60, 0xE0), 'ff13': (0xD0, 0x40, 0x50), 'ff12': (0xE8, 0x80, 0x30), 'ff11': (0xE0, 0x70, 0x30), 'ff10': (0x58, 0xB0, 0x40), 'ff9': (0x3C, 0x60, 0xD0), 'ff8': (0x2C, 0xC0, 0xA0), 'ff7': (0xC0, 0x3C, 0x2C), 'ff6': (0xD0, 0xA8, 0x30), 'ff5': (0xC8, 0x92, 0x24), 'ff4': (0x8A, 0x3C, 0xC8), 'ff3': (0x5A, 0xA8, 0x24), 'ff2': (0xC0, 0x22, 0x2A), 'ff1': (0xD8, 0x5A, 0x1E), 'ep164': (0xFF, 0x9A, 0x2A), 'ep150': (0xD0, 0x4A, 0xE8), 'ep139': (0xC8, 0x24, 0x2E), 'ep136': (0xE0, 0x6A, 0x2A), 'ep134': (0x8E, 0x4A, 0xE0), 'ep131': (0xD8, 0x4A, 0x2E), 'ep128': (0x4A, 0x7A, 0xE8), 'ep121': (0x20, 0xC0, 0xC0), 'ep116': (0x6A, 0xC8, 0x5A), 'ep114': (0xD8, 0xB0, 0x40), 'ep111': (0x8A, 0x3C, 0xD8), 'ep108': (0xE0, 0xA0, 0x28), 'ep107': (0xD8, 0x3A, 0x5A), 'ep101': (0x7A, 0x3F, 0xD0), 'ep97': (0x2F, 0x6F, 0xD8), 'ep93': (0x3A, 0xA6, 0xC8), 'ep92': (0xC8, 0x3E, 0x4E), 'ep90': (0xF0, 0x7A, 0x1C), 'ep85': (0xE8, 0xB0, 0x2A), 'ep81': (0x3C, 0x74, 0xE8), 'ep79': (0xC8, 0x28, 0x46), 'ep76': (0x3F, 0x9A, 0x78), 'ep74': (0x8A, 0x3F, 0xD8), 'ep71': (0x1F, 0x6F, 0xB8), 'ep70': (0x2E, 0x8F, 0x86), 'ep65': (0xE8, 0x5A, 0x24), 'ep60': (0xE2, 0xB8, 0x30), 'ep58': (0x4C, 0x9A, 0xC8), 'ep54': (0x8C, 0x90, 0x9C), 'ep53': (0x6A, 0xA8, 0x3A), 'ep49': (0xE0, 0xB0, 0x40), 'ep47': (0xA0, 0x3C, 0xC8), 'ep43': (0x3C, 0x74, 0xE8), 'ep42': (0x1E, 0x9E, 0x55), 'ep38': (0x5A, 0x8A, 0x1C), 'ep36': (0x2A, 0x4C, 0xD8), 'ep33': (0x1C, 0x7A, 0xC4), 'ep28': (0xC2, 0x2A, 0x2A), 'ep26': (0x7A, 0x1E, 0x2E), 'ep20': (0x1E, 0x9C, 0xA8), 'ep17': (0x1F, 0x8F, 0x74), 'ep14': (0x6A, 0x1E, 0xC8), 'ep13': (0xB0, 0x20, 0x34), 'ep10': (0xD0, 0x4A, 0x10), 'ep8': (0x7A, 0x2F, 0xC8), 'ep6': (0xB8, 0x8A, 0x08), 'ep3': (0x1F, 0x7F, 0xB8), 'ep154': (0x7A, 0x3F, 0xD0), 'ep23': (0xC2, 0x74, 0x14), 'ep30': (0x4C, 0x96, 0x22)}
rules = [':root{' + ''.join('--s-%s:url(%s);' % kv for kv in css.items()) + '}']
PICS = {ep: bin_uri(ep + '.jpg', 'image/jpeg') for ep in ACC}; BTNS = {ep: (uri(tinted(btn, c)), uri(tinted(btnh, c, 1.12))) for ep, c in ACC.items()}
for ep, c in ACC.items(): rules.append('html[data-ep="%s"]{--s-pri:url(%s);--s-prih:url(%s)}.ep[data-ep="%s"]{--pic:url(%s)}' % (ep, BTNS[ep][0], BTNS[ep][1], ep, PICS[ep]))
rules.append('@font-face{font-family:UPix;src:url(%s) format("woff2");font-weight:100 900}@font-face{font-family:Rubik;src:url(%s) format("woff2");font-weight:300 900}' % (bin_uri('pixel.woff2', 'font/woff2'), bin_uri('rubik.woff2', 'font/woff2')))
tpl = open(os.path.join(ROOT, 'src', 'template.html'), encoding='utf-8').read()
parts = sorted(f for f in os.listdir(os.path.join(ROOT, 'src')) if f.startswith('g') and f.endswith('.js'))
game = "(function(){\n'use strict';\n" + '\n'.join(open(os.path.join(ROOT, 'src', f), encoding='utf-8').read() for f in parts) + "\n})();"
story = ''
assets_js = 'window.__A=' + json.dumps(A, separators=(',', ':')) + ';'
# what the page downloads comes in pieces of about 700 KB, each followed by a step of the loading bar. Weights: size after compression, as it travels
import zlib
PIECE = 700000; wire = lambda t: len(zlib.compress(t.encode('utf-8'), 1))
def steps(part, L, f0=0.0, f1=1.0):
    w = [wire(t) for t in L]; tot = sum(w) or 1; acc = 0; o = []
    for t, x in zip(L, w): acc += x; o.append(t + '<script>__lp(%d,%.3f)</script>' % (part, f0 + (f1 - f0) * acc / tot))
    return '\n'.join(o)
def css_pieces():
    o = []; cur = []
    for q in rules:
        cur.append(q)
        if sum(map(len, cur)) > PIECE: o.append(cur); cur = []
    return ['<style>' + '\n'.join(c) + '</style>' for c in o + ([cur] if cur else [])]
def json_pieces(name, v):
    t = json.dumps(v, separators=(',', ':')); L = ['<script>(window.__J=window.__J||[]).push(%s)</script>' % json.dumps(t[i:i + PIECE]).replace('</', '<\\/') for i in range(0, len(t), PIECE)]; L[-1] += '<script>window.%s=JSON.parse(__J.join(""));__J=[]</script>' % name; return L
LD = '/tmp/lib/dev/a/'; LA = LJ = ''
if os.path.exists(os.path.join(ROOT, 'library', 'dist', 'library.js')) and not os.environ.get('NOLIB'):
    import gzip
    LD = os.path.join(ROOT, 'library', 'dist', 'a') + '/'; L = {}
    for f in sorted(os.listdir(LD)):
        b = open(LD + f, 'rb').read(); m = 'image/webp' if f.endswith('.webp') else 'application/json' if f.endswith('.json') else 'application/octet-stream'
        if f == 'room.bin': PG = {}; exec(open(os.path.join(ROOT, 'library', 'packgeo.py'), encoding='utf-8').read(), PG); b = PG['pack'](b, json.load(open(LD + 'room.json')))   # to half the size, and back to the same bytes
        L[f] = 'data:' + m + ';base64,' + base64.b64encode(b).decode()
    LA = '<script>window.__L={}</script>\n'; LP2 = []
    for f, u in sorted(L.items(), key=lambda x: len(x[1])): LP2.append('<script>__L[%s]="%s"</script>' % (json.dumps(f), u))
    LJ = open(os.path.join(ROOT, 'library', 'dist', 'library.js'), encoding='utf-8').read().replace('</script', '<\\/script')
WD = os.path.join(ROOT, 'library', 'dist', 'w')
if LA and os.path.isdir(WD):
    WW = {}
    for f in sorted(os.listdir(WD)): WW.setdefault(f.rsplit('_', 1)[0].replace('__', ':', 1), []).append('data:image/webp;base64,' + base64.b64encode(open(os.path.join(WD, f), 'rb').read()).decode())
    LP2 += json_pieces('__W', WW)
LP = os.path.join(ROOT, 'library', 'dist', 'start.webp')
def load_soft(p):   # the same picture, soft and 96 pixels wide
    import io
    from PIL import Image, ImageFilter
    b = io.BytesIO(); Image.open(p).convert('RGB').resize((192, 108), Image.LANCZOS).filter(ImageFilter.GaussianBlur(3)).resize((96, 54), Image.LANCZOS).save(b, 'WEBP', quality=70); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
if os.path.exists(LP):
    import re as _re, io as _io
    from fontTools import subset
    from fontTools.ttLib import TTFont
    fj = open(os.path.join(ROOT, 'library', 'web', 'fonts.js'), encoding='utf-8').read(); FD = _re.findall(r"family: '([^']+)', weight: '400', style: 'normal', data: '([^']+)'", fj); fc = ''
    for fam, d in FD:
        ft = TTFont(_io.BytesIO(base64.b64decode(d))); o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['*']; sb = subset.Subsetter(o); sb.populate(text='Unstable Library' if 'Display' in fam else 'Unlocking the door Switching on the lamps Putting three thousand books in order Opening the curtains Come in, take your time Part 1 2 3 4 of'); sb.subset(ft); ft.flavor = 'woff2'; bo = _io.BytesIO(); ft.save(bo); fc += '@font-face{font-family:%s;src:url(data:font/woff2;base64,%s) format("woff2")}' % ('LoadTitle' if 'Display' in fam else 'LoadText', base64.b64encode(bo.getvalue()).decode())
    tpl = tpl.replace('/*__LOADFONT__*/', fc).replace('/*__LOADSOFT__*/', load_soft(LP))
from hashlib import md5
game = game.replace('/*__VER__*/', md5(game.encode()).hexdigest())
script = '<script>\n' + game.replace('</script', '<\\/script') + '\n</script>'
WEBP = lambda f: 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
SP = os.path.join(UI, 'simple.webp')
# 1. one file with everything inside: for the tests and as a copy that works without the internet
if LA: body = '<script>__lp(1,.02)</script>\n' + steps(1, css_pieces() + json_pieces('__A', A), .02) + '\n' + LA + steps(2, LP2, 0, .82) + '\n<script>' + LJ + '</script>\n<script>__lp(2,.90)</script>\n' + script
else: body = '<style>' + '\n'.join(rules) + '</style>\n<script>' + assets_js + '</script>\n' + script
def page(body, files, loadpic, picks, mbs, mbl):
    return tpl.replace('/*__LOADPIC__*/', loadpic).replace('/*__PICKL__*/', loadpic).replace('/*__PICKS__*/', picks).replace('/*__MBS__*/', mbs).replace('/*__MBL__*/', mbl).replace('/*__HASLIB__*/false', 'true' if LA else 'false').replace('/*__FILES__*/null', files).replace('/*__BODY__*/', body)
html = page(body, 'null', WEBP(LP) if LA else '', WEBP(SP) if LA else '', '', '')
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w', encoding='utf-8').write(html)
# 2. the website: a small page, and files that are only fetched when they are needed. Their names carry a hash of what is in them, so a browser may keep them for good
if LA:
    import shutil, gzip
    WEB = os.path.join(os.path.dirname(OUT), 'web'); shutil.rmtree(WEB, ignore_errors=True); os.makedirs(os.path.join(WEB, 'f'))
    gz = lambda b: len(gzip.compress(b, 6, mtime=0)); total = {}
    def put(part, name, data, packed=True):   # writes the file, returns [address, size]
        b = data.encode('utf-8') if isinstance(data, str) else data; stem, ext = name.rsplit('.', 1); u = 'f/%s.%s.%s' % (stem, md5(b).hexdigest()[:10], ext)
        open(os.path.join(WEB, u), 'wb').write(b); total[part] = total.get(part, 0) + (gz(b) if packed else len(b)); return [u, len(b)]
    raw = lambda uri_: base64.b64decode(uri_.split(',', 1)[1]); J = lambda v: json.dumps(v, separators=(',', ':'))
    A2 = {k: v for k, v in A.items() if k != 'snd'}; A2['music'] = {k: put('music', 'music_' + k + '.mp3', raw(v), False)[0] for k, v in music.items()}
    F = {'core': {'a': put('core', 'core.json', J(A2)), 'js': put('core', 'game.js', game)}, 'snd': put('snd', 'sounds.json', J(snd))}
    WX = os.path.join(ROOT, 'library', 'web'); xsk = json.loads(_re.search(r'export const XSK = (\{.*?\});?\s*(\n|$)', open(os.path.join(WX, 'skins_extra.js'), encoding='utf-8').read(), _re.S).group(1))
    sets = _re.search(r'export const SETS = (\{.*?\});?\s*(\n|$)', open(os.path.join(WX, 'armor.js'), encoding='utf-8').read(), _re.S); sets = json.loads(sets.group(1))
    F['books'] = put('books', 'books.json', J(dict(json.load(open(os.path.join(WX, 'people.json'), encoding='utf-8')), skins=xsk, armor=sets)))
    F['lib'] = {'js': put('lib', 'library.js', open(os.path.join(ROOT, 'library', 'dist', 'library.js'), encoding='utf-8').read()), 'a': []}
    for f, u in sorted(L.items(), key=lambda x: -len(x[1])): F['lib']['a'].append([f, put('lib', f, raw(u), False)])
    F['w'] = {k: [put('wiki', _re.sub(r'[^a-z0-9_]', '_', k.lower()) + '_%d.webp' % i, raw(u), False)[0] for i, u in enumerate(v)] for k, v in WW.items()}
    css2 = '\n'.join(rules)
    for ep, u in PICS.items():
        css2 = css2.replace('url(' + u + ')', 'url(' + put('eps', ep + '.jpg', raw(u), False)[0] + ')')
        for i, q in enumerate(BTNS[ep]): css2 = css2.replace('url(' + q + ')', 'url(' + put('btn', ep + '_b%d.png' % i, raw(q), False)[0] + ')')
    run = '<style>' + css2 + '</style>\n<script>(function(){var D={core:0,snd:0,lib:0},S=%s;window.__onPart=function(k,f){if(k)D[k]=f;if(window.__menu==="library"){if(D.core<1)__lp(1,D.core);else __lp(2,(D.lib*S.lib+D.snd*S.snd)/(S.lib+S.snd))}else __bar(.85*D.core,"Loading")};needPart("core").then(function(ok){if(!ok)__noGame()});__pick.then(function(k){if(k==="library"){needPart("lib");needPart("snd")}})})()</script>' % J({'lib': total['lib'], 'snd': total['snd']})
    # installed on a Home Screen the game opens like an app, without the browser around it (src/g8r_app.js says how to get there). The icons: tools/app/icon.py
    AP = os.path.join(ROOT, 'assets', 'app'); os.makedirs(os.path.join(WEB, 'app'))
    for f in sorted(os.listdir(AP)): shutil.copy(os.path.join(AP, f), os.path.join(WEB, 'app', f))
    ic = lambda n, z, p: {'src': '/app/%s.png' % n, 'sizes': '%dx%d' % (z, z), 'type': 'image/png', 'purpose': p}
    # iPhones get the plain one: "standalone" is what they have understood since iOS 11.3. Only Android gets "fullscreen" (a line in the page changes the link there)
    for mf, disp in (('app', {'display': 'standalone'}), ('app-android', {'display': 'fullscreen'})): json.dump({'id': '/', 'name': 'Unstable: the story mode fan game', 'short_name': 'Unstable', 'description': 'A fan-made Minecraft story game about the Unstable SMP: 91 episodes, duels, the Tower and ranked.', 'lang': 'en', 'start_url': '/?app=1', 'scope': '/', **disp,
         'background_color': '#0b0613', 'theme_color': '#0b0613', 'categories': ['games'], 'icons': [ic('icon-192', 192, 'any'), ic('icon-512', 512, 'any'), ic('icon-512-mask', 512, 'maskable')]}, open(os.path.join(WEB, mf + '.webmanifest'), 'w'), indent=1)
    APPT = '''<link rel="manifest" href="/app.webmanifest" id="mf">
<script>if(/Android/.test(navigator.userAgent))document.getElementById("mf").href="/app-android.webmanifest"</script>
<link rel="icon" type="image/png" sizes="32x32" href="/app/icon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/app/icon-192.png">
<link rel="apple-touch-icon" sizes="180x180" href="/app/icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Unstable">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="theme-color" content="#0b0613">'''; tpl = tpl.replace('<!--__APP__-->', APPT)
    shell = lambda a, b: page(run, J(F), put('pick', 'library.webp', open(LP, 'rb').read(), False)[0], put('pick', 'simple.webp', open(SP, 'rb').read(), False)[0], a, b)
    tot = lambda *k: sum(total.get(q, 0) for q in k); own = gz(shell('', '').encode()); mb = lambda n: 'Downloads about %d MB' % -(-n // 1000000)
    total['pick'] = os.path.getsize(LP) + os.path.getsize(SP); small = own + tot('core', 'snd', 'pick'); big = small + tot('lib', 'eps')
    open(os.path.join(WEB, 'index.html'), 'w', encoding='utf-8').write(shell(mb(small), mb(big)))
    open(os.path.join(WEB, '_headers'), 'w').write('/f/*\n  Cache-Control: public, max-age=31536000, immutable\n/app.webmanifest\n  Content-Type: application/manifest+json\n/app-android.webmanifest\n  Content-Type: application/manifest+json\n/Unstable-2-players.py\n  Content-Type: text/x-python; charset=utf-8\n  Content-Disposition: attachment; filename="Unstable-2-players.py"\n')
    _kb = os.path.join(ROOT, 'tools', 'keyboards', 'Unstable-2-players.py')   # two keyboards on one PC: the game offers this file for download
    if os.path.exists(_kb): open(os.path.join(WEB, 'Unstable-2-players.py'), 'w', newline='\n').write(open(_kb).read())
    print('website: page', own, 'to the simple menu', own + tot('core'), 'with its sounds', small, 'library', big, {k: v for k, v in total.items()})
print('atlas', W, 'x', H, 'sprites', len(placed), 'sounds', len(snd), 'html bytes', len(html))
