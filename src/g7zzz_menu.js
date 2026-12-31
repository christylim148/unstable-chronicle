// ===== MENUS: the block logo, the episode shelf, the chapter path; and the tooltip boxes of the HUD =====
const EP_INFO = {
  ff41: { date: "7 December 2026", what: "The last one so far, and the longest. Everything the Invisible Mafia ever took lies behind one door in the outer End. NULL wants it, a man named Mortis wants it, and FlameFrags, who used to be one of them, has to stand before it.", col: ["#2a1a4a", "#3a4a4a"], ac: '#d08aff' },
  ff40: { date: "31 October 2026", what: "Cindercrest against the LAW, and FlameFrags has to lead an army. He is terrible at it. A horn that nobody hears, a debate he cannot win, a prison he has to go back into. And a goat horn that is answered in the end.", col: ["#8a3a2a", "#2a7a6a"], ac: '#ffe08a' },
  ff39: { date: "6 October 2026", what: "It goes on one second later. A box, a hall, a village, a sea of lava: every time FlameFrags thinks he is out, he is one ring deeper. He loses his gear, a friend with banners, and the idea that being the strongest is enough.", col: ["#8a1a1a", "#2a2a32"], ac: '#ffb080' },
  ff38: { date: "11 September 2026", what: "A nervous man on a soap box tells of a vault that could save every civilization. FlameFrags does not believe a word. He goes anyway, because of a friend. Horses, fences, chandeliers, wardens, and at the end a question: who told you all this?", col: ["#4a3a7a", "#5a6a4a"], ac: '#d8b8ff' },
  ff37: { date: "14 August 2026", what: "A city with a bird, a king who screams, and an army in front of the gate. FlameFrags wants one honest fight against antaggg. To get it he has to listen, to sing, to run away, and to trust somebody else.", col: ["#e8c84a", "#4a8a8a"], ac: '#fff0a0' },
  ff36: { date: "21 July 2026", what: "Sixteen of the best fighters on one island. No rules. A diver, a ghost, a ninja with TNT. And on the throne antaggg, who says he has beaten FlameFrags before and would like to do it again.", col: ["#c8a868", "#8a1a1a"], ac: '#ffe0a0' },
  ff35: { date: "3 July 2026", what: "TheG0DofWar teaches FlameFrags the last thing there is to learn. In return he wants to go home once more. His home belongs to the Warriors now, and to a man with a white mask who says there is no cheating in combat.", col: ["#5a5a6a", "#8a1a1a"], ac: '#ffb0a0' },
  ff34: { date: "19 June 2026", what: "TheG0DofWar is back for the clean fight FlameFrags owes him. But there is always somebody who helps: Spongs, a cart man with a brother, four guards who cannot read. The base needs walls first. And then the winner asks a strange question.", col: ["#9a3a2a", "#4a5a5a"], ac: '#ffc8a0' },
  ff33: { date: "9 June 2026", what: "FlameFrags is the strongest player of the server. So where is the only one who could prove it? A pirate in the rain, a king without a kingdom, a forest upside down, nine stacks of obsidian, and a rival who has something else on his mind.", col: ["#5a4a8a", "#c8502a"], ac: '#d8c0ff' },
  ff32: { date: "1 June 2026", what: "Old players against new players. Cindercrest against King ParrotX2. FlameFrags stands in the middle, because of one farmer. Bridges, cannons, cities that disappear. And somebody has to say zero.", col: ["#d8b86a", "#7a1a1a"], ac: '#ffe0a8' },
  ff31: { date: "15 May 2026", what: "FlameFrags never wanted an army again. But Lomedy joins one: Cindercrest, against King ParrotX2. Blimps, a borrowed pair of wings, a kidnapped egg, an auction. And ten thousand people who believe in something.", col: ["#e8a03a", "#3a1a2a"], ac: '#ffd08a' },
  ff30: { date: "30 April 2026", what: "Lomedy has fallen into the mist. Between FlameFrags and the truth stand a hundred players, a friendly stranger, a friendly traitor, and Mistrul. The saddest of his videos. Almost to the end.", col: ["#8ab8f0", "#1a1a30"], ac: '#d8ecff' },
  ff29: { date: "8 April 2026", what: "A city hidden in the snow, millions of blocks out. Nobody who enters it leaves. FlameFrags goes in for one reason: somewhere in there lives the strongest player anybody can name.", col: ["#5ab8d8", "#2a2a48"], ac: '#c0e8ff' },
  ff28: { date: "14 March 2026", what: "The LAW wants its materials back. The price for the base: one hundred days of work. With a squad that nobody else wanted. A man called Gunter. And an old enemy with a lot of fish.", col: ["#c8a03a", "#8a3a2a"], ac: '#ffe0a0' },
  ff27: { date: "27 February 2026", what: "A master needs a base. The LAW builds one in a single night: five platforms over a river. Then come Spongs, Willsion, eight traps, three cows. And somebody with a web on their shield.", col: ["#d87a3a", "#7a2a2a"], ac: '#ffd0a0' },
  ff26: { date: "16 February 2026", what: "Everything FlameFrags learned, against everything the LAW has. An army of wolves, spear and mace together, two armies at the Northern Council. And one friend who does not want to be saved.", col: ["#e8c04a", "#6a3aa0"], ac: '#ffe08a' },
  ff25: { date: "2 February 2026", what: "The last weapon is the hardest: TNT minecarts. A very sarcastic bird teaches it. And the God of War, who beat FlameFrags in front of a whole market, gets a rematch.", col: ["#c8342a", "#c8a04a"], ac: '#ffe08a' },
  ff24: { date: "20 January 2026", what: "In an abandoned base lives the man who was once number one in the world. He teaches the mace, and then the hardest thing of all: shutting up.", col: ["#7a9aa8", "#c8a878"], ac: '#d8f0f0' },
  ff23: { date: "8 January 2026", what: "Deep in a cave lives the best spear player on the server: an old brother who once betrayed him for fun. He teaches for money, blows up a town by accident, and comes back when it counts.", col: ["#c86a1c", "#3a4a3a"], ac: '#ffc890' },
  ff22: { date: "26 December 2025", what: "Sidekick of the man who is paid to kill him. Together they save a mountain town, blow through a glass roof, and turn out to be a really good duo. Then the potion runs out.", col: ["#4a6a8a", "#7a4a2a"], ac: '#b8dcf8' },
  ff21: { date: "12 December 2025", what: "The best sword and shield teacher on the server has one spot left in his class. He also has a contract to kill FlameFrags. So the new student is invisible, talks funny, and fights suspiciously badly.", col: ["#4a4a8a", "#b8843a"], ac: '#c8c8f0' },
  ff20: { date: "28 November 2025", what: "Outside the wall there should be peace. Deputy Ace disagrees. FlameFrags hides with the one friend who asked for no trouble, invents a new move, and brings the whole LAW to a potato field.", col: ["#c8922a", "#3a5a8a"], ac: '#ffe0a0' },
  ff19: { date: "22 November 2025", what: "He won the war, and lost the server. Nobody sells him bread, LettuceK wants to be king, and the last friend he has is tied up in a circus. The end of the immortal demon. For now.", col: ["#1c5a66", "#b08a2a"], ac: '#9ae0e8' },
  ff18: { date: "8 November 2025", what: "The deal: every lawman LettuceK can find, against two players. FlameFrags takes the ground, Wemmbu the air. And when the last of a thousand is gone, there is still a duel to finish.", col: ["#2a8a8a", "#6a2018"], ac: '#ffd89a' },
  ff17: { date: "26 October 2025", what: "A month of searching ends in a dome of snow, lava and TNT: the Invisible Knight has a name. FlameFrags gets his rematch, and then a hundred lawmen fall out of the roof.", col: ["#e06a1c", "#5a2a8a"], ac: '#ffc48a' },
  ff16: { date: "18 October 2025", what: "LettuceK builds a whole city next to FlameFrags's house and gives him three days. FlameFrags comes after one. A hundred lawmen, one player, and a friend who asks why.", col: ["#b04a3a", "#3f9a80"], ac: '#a8f0d8' },
  ff15: { date: "6 October 2025", what: "FlameFrags walks into ClownPierce's Nether to ask about Wemmbu. Two birds hire him, a festival gets a kidnapping, and in one night he changes sides twice.", col: ["#b01c1c", "#d8d0c4"], ac: '#ffb0a0' },
  ff14: { date: "22 September 2025", what: "Boosfer says he knows what happened to Wemmbu. First FlameFrags has to fetch pearls, rob Parrot, dig a tunnel and fight an army for him, while somebody invisible keeps watching.", col: ["#5a3a9a", "#c8742a"], ac: '#c8a8ff' },
  ff13: { date: "9 September 2025", what: "Everybody says that Wemmbu is dead, and nobody saw it. FlameFrags follows the rumor from mouth to mouth: a man with a fish face, a prisoner who never stops talking, and an old friend in the End.", col: ["#7a2230", "#3f6a3a"], ac: '#ff9aa0' },
  ff12: { date: "30 August 2025", what: "FlameFrags has lost everything. He starts again with a stone sword and bare skin, digs a home into a mountain, and builds an army that fits through any door: three hundred wolves.", col: ["#d8702a", "#7a3a8a"], ac: '#ffc08a' },
  ff11: { date: "20 August 2025", what: "Broke and worn out, FlameFrags works for a voice without a body. The jobs get worse, the pay is one apple, and the last reward is a stash where Wemmbu is already waiting.", col: ["#c8642a", "#2a2a38"], ac: '#ffb27a' },
  ff10: { date: "12 August 2025", what: "Lomedy offers a maxed-out horse for help in a war over crops. The catch: leather armor, no weapons, no killing. FlameFrags has to win a war like a farmer.", col: ["#4f9a3a", "#a8742c"], ac: '#c8f09a' },
  ff9: { date: "31 July 2025", what: "Jaden offers one last chance, steals a mace and learns to fly in the rain. FlameFrags pays for the answer with a prank, and settles it with a sword.", col: ["#3f5fd0", "#5a3a8a"], ac: '#a8c0ff' },
  ff8: { date: "23 July 2025", what: "FlameFrags wakes up over a hole in the world. Jaden forgives him for the price of a full set of netherite, and wherever they go, the LAW is already waiting.", col: ["#0f8a78", "#3a3a44"], ac: '#7ff0d8' },
  ff7: { date: "16 July 2025", what: "Jaden gathers everybody who hates Wemmbu and marches into the Farlands. FlameFrags steals a mace with a trick, leads the worst team of his life, and ends up on the wrong side.", col: ["#c23a2a", "#8a9098"], ac: '#ff9a86' },
  ff6: { date: "4 July 2025", what: "Jaden has been gone for months, and the LAW knows why. FlameFrags learns to fight with TNT minecarts, crashes an auction, and follows the bounty hunters to the end of the map.", col: ["#d8b23a", "#8a8a86"], ac: '#ffe08a' },
  ff5: { date: "28 June 2025", what: "AJTHEBOLD's tournament again, this time as the winner: Willsion, his old mafia boss FerreMC, Theo and his TNT minecarts, and Wemmbu in the final.", col: ["#c89a2c", "#4a1c14"], ac: '#ffd76a' },
  ff4: { date: "12 June 2025", what: "FlameFrags moves in with a farmer who does not want to fight, robs the vault of VEN0M, who does, and takes a mace in his hands for one night.", col: ["#7a3ab0", "#1c1626"], ac: '#cf9bff' },
  ff3: { date: "1 June 2025", what: "They stole Ashen. FlameFrags follows one path through seven bases, each built around one potion, up to T0X1N, who says he has mastered them all.", col: ["#4a8a1c", "#141a14"], ac: '#a8ec5a' },
  ff2: { date: '17 May 2025', what: 'A team of trash talkers blew up his house and killed all his wolves but one. FlameFrags and Ashen visit every base on their map, up to the leader who has never lost.', col: ['#a81c22', '#1a1416'], ac: '#ff7a6a' },
  ff1: { date: '3 May 2025', what: 'Everybody wants FlameFrags dead: trappers, Spoke\u2019s goons, a class of cart students, an assassin team, and Wemmbu. No mace, no wings. Just a sword, and cobwebs.', col: ['#c2481c', '#4a2a14'], ac: '#ff9a5c' },
  ep3: { date: '4 May 2024', what: 'Rumored to house millions of illegal items. Spoke built it, and nobody is supposed to get out of it.', col: ['#2f8fd8', '#8a1f7a'], ac: '#8fd8ff' },
  ep6: { date: '25 May 2024', what: 'Spoke got away. Team up with PrinceZam and take his henchmen off the server, one chunk ban at a time.', col: ['#d9a514', '#1b1a22'], ac: '#ffdf5a' },
  ep8: { date: '15 Jun 2024', what: 'PrinceZam wants a colony on top of a vault. Wemmbu and eggchan build one. Then everybody wants them dead.', col: ['#8a3fd8', '#1d5a2a'], ac: '#cf9bff' },
  ep10: { date: '8 Jul 2024', what: 'Wemmbu is broke. So he and eggchan open a business: they blow up whatever you need.', col: ['#e0561a', '#3a1210'], ac: '#ff9a5c' },
  ep13: { date: '29 Jul 2024', what: 'An army, a mole, two hostages and a fishing rod: Wemmbu against the whole Zam Empire.', col: ['#b02034', '#3a2a08'], ac: '#ff8a94' },
  ep14: { date: '31 Aug 2024', what: 'ClownPierce put you in a world with walls. Start with nothing, and get one ender pearl over 330 blocks.', col: ['#6a1ec8', '#1c5a3a'], ac: '#c08cff' },
  ep17: { date: '27 Sep 2024', what: 'Locked in with PrinceZam: puzzle rooms, a goat, powder snow, and the last mace on the server.', col: ['#1f8f74', '#3a1c66'], ac: '#6ff0cf' },
  ep20: { date: '30 Oct 2024', what: 'A castle above the clouds, chores, contraband, and somebody who cannot be trusted.', col: ['#1e9ca8', '#c89a2c'], ac: '#7be6ee' },
  ep23: { date: '4 Dec 2024', what: 'Wemmbu wants to learn how to fight. ManePear, the best there is, wants his mace in return.', col: ['#d98a1c', '#5a2c06'], ac: '#ffc25e' },
  ep26: { date: '21 Jan 2025', what: 'The mafia burned the tree. ClownPierce, a fair fight, and a plan by Team Unstable.', col: ['#7a1e2e', '#2a2a3a'], ac: '#ff8f9c' },
  ep28: { date: '2 Feb 2025', what: 'A mushroom house fourteen million blocks out, a pit of creakings, and a bird who wants a duel.', col: ['#c22a2a', '#d8d2c4'], ac: '#ff9a8c' },
  ep164: { date: '5 December 2026', what: 'Below the Nether, blocks do not break. A crying skull, a library that knows everything, and a game of chess against a mace.', col: ['#a83a08', '#140404'], ac: '#ffb05a' },
  ep150: { date: '26 August 2026', what: 'Sixteen pearls hold a friend. A festival, a rival, and a machine that hurts. Then: a throne.', col: ['#6a1a8a', '#0e0414'], ac: '#ee9aff' },
  ep139: { date: '6 June 2026', what: 'A thousand players fall into an arena of stone and clay. The way out is up. Bring blocks.', col: ['#9a1420', '#140608'], ac: '#ff9a9a' },
  ep136: { date: '30 May 2026', what: 'Cindercrest against Parrot. You fight for Cindercrest. Your king has another plan.', col: ['#c8501a', '#1a0c18'], ac: '#ffb884' },
  ep134: { date: '21 May 2026', what: 'Egg is locked up somewhere below the ground. Start with a wooden pickaxe. Rise.', col: ['#5a2a9a', '#120c18'], ac: '#caa0ff' },
  ep131: { date: '9 May 2026', what: 'Egg is missing. The person who wanted him dead is now your partner. And everybody is bidding.', col: ['#a8321c', '#1a0a0a'], ac: '#ffb09a' },
  ep128: { date: '2 May 2026', what: 'Somebody wants Egg dead. You cannot see who. And he would like you to step outside.', col: ['#20408a', '#0a0c1e'], ac: '#9ac0ff' },
  ep121: { date: '15 Mar 2026', what: 'They took Egg. Your armor is protection two. And his notebook is worth more than both of you.', col: ['#0e6a70', '#04141a'], ac: '#5af0e6' },
  ep116: { date: '21 Feb 2026', what: 'You only wanted froglights. Now you need three fighters, a cornflower and somebody else\u2019s mace.', col: ['#3a7a2e', '#5a3a14'], ac: '#b4f09a' },
  ep114: { date: '14 Feb 2026', what: 'LettuceK holds a rod with Jaden\u2019s life on it. So everybody who hates everybody has to work together.', col: ['#8a6a14', '#1c2436'], ac: '#ffdf8a' },
  ep111: { date: '7 Feb 2026', what: 'A thousand LAWmen, your orbital cannons, and the one place where they do not work.', col: ['#4a1c86', '#160a2c'], ac: '#c89aff' },
  ep108: { date: '31 Jan 2026', what: 'Twelve million blocks out, on the wrong side. Your cannons are twenty-four million away.', col: ['#c07a14', '#22301a'], ac: '#ffd884' },
  ep107: { date: '25 Jan 2026', what: 'Parrot wants you at the debate. You want Parrot banned. It is a long way to spawn.', col: ['#a81c40', '#1a1024'], ac: '#ff9ab4' },
  ep101: { date: '28 Dec 2025', what: 'A cannon that can level a city. A million blocks of water. And a new weapon.', col: ['#5a2fa8', '#142a3a'], ac: '#c9a6ff' },
  ep97: { date: '15 Dec 2025', what: 'A pirate city, a sea without an end, and a collector with a full set of music discs.', col: ['#24509c', '#1a1420'], ac: '#ffc861' },
  ep93: { date: '6 Dec 2025', what: 'The LAW wants you back. No cannon, no elytra, and Egg gets lost again and again.', col: ['#2a7f9c', '#16262e'], ac: '#9be4f6' },
  ep92: { date: '29 Nov 2025', what: 'Four prisoners, no weapons, guards in the walls. You have an execution date and a sign.', col: ['#c83e4e', '#1c2c30'], ac: '#ffa4ac' },
  ep90: { date: '22 Nov 2025', what: 'No mace, no armor, no items. An orange suit, a wooden pickaxe and thirty-six cakes.', col: ['#f07a1c', '#2a2a32'], ac: '#ffc08a' },
  ep85: { date: '1 Nov 2025', what: 'You, your greatest rival, and every single member of the LAW. At the same time.', col: ['#e8b02a', '#3a2412'], ac: '#ffdf8a' },
  ep81: { date: '22 Oct 2025', what: 'He escaped every prison and solved every puzzle. Now the puzzle is you.', col: ['#3c74e8', '#0e1a3c'], ac: '#a8c8ff' },
  ep79: { date: '14 Oct 2025', what: 'Somebody walks around in your armor, with your voice, and steals. Everybody thinks it is you.', col: ['#c82846', '#2a1030'], ac: '#ff9ab0' },
  ep76: { date: '7 Oct 2025', what: 'Under the bedrock of the Nether lies a world in which you cannot place a single block.', col: ['#3f9a78', '#0f2f33'], ac: '#9ff0c8' },
  ep74: { date: '27 Sep 2025', what: 'Boosfer knows your name. FlameFrags guards him, and a whole desert is about to fall.', col: ['#8a3fd8', '#ff9a4a'], ac: '#d8b0ff' },
  ep71: { date: '20 Sep 2025', what: 'He has no idea it is you. He also has pigs.', col: ['#1f6fb8', '#ffd76a'], ac: '#8fc8ff' },
  ep70: { date: '13 Sep 2025', what: 'Nobody may read your name. Not even in the chat.', col: ['#2e8f86', '#c9b8ff'], ac: '#8fe8dc' },
  ep65: { date: '21 Aug 2025', what: 'A hundred orbital strikes, one question: where is FlameFrags?', col: ['#e85a24', '#ffd76a'], ac: '#ffb27a' },
  ep60: { date: '7 Aug 2025', what: 'A golden city in the void, and four players who say they do not know what the forge is.', col: ['#e2b830', '#f2f0ea'], ac: '#ffe28a' },
  ep58: { date: '26 Jul 2025', what: 'Past the last biome, past the last dungeon: single grass blocks over the void, and a sign that says turn back.', col: ['#4c9ac8', '#6aa83a'], ac: '#a6dcf6' },
  ep54: { date: '15 Jul 2025', what: 'The Avengers: everybody Wemmbu ever beat, in one team. And in the middle of nowhere, a temple.', col: ['#8c909c', '#e8eef4'], ac: '#cdd6e6' },
  ep53: { date: '8 Jul 2025', what: 'conexion stole the mace with a pot, and went twelve million blocks away. Past there, the world repeats.', col: ['#6aa83a', '#7a5238'], ac: '#b6e07a' },
  ep49: { date: '25 Jun 2025', what: 'A tournament of the strongest players. Three totems each, no elytras. FlameFrags waits in the finale.', col: ['#d8b03c', '#7a1a28'], ac: '#ffd76a' },
  ep47: { date: '6 Jun 2025', what: 'Respawn the ender dragon for a friendly stranger. The Guardian of the End says it is a mistake. He is right.', col: ['#a03cc8', '#e8e6a0'], ac: '#e6a4ff' },
  ep43: { date: '28 May 2025', what: 'loppezz wants her ice mountain back. Fantst rigged it with TNT. Try not to laugh while you are invisible.', col: ['#3c74e8', '#c22a2a'], ac: '#9cc4ff' },
  ep42: { date: '20 May 2025', what: 'An invisible assassin in netherite, a rail gun, a castle under black discs, and a very long flight below the world.', col: ['#1e9e55', '#5a1a22'], ac: '#7fe8a8' },
  ep38: { date: '3 May 2025', what: 'No armor, no cows, no leather. Rob some chunkies, survive ten and a half cows, and rematch FlameFrags.', col: ['#5a8a1c', '#6b4a2a'], ac: '#b4e06a' },
  ep36: { date: '21 Apr 2025', what: 'A dead civilization under the sea floor. Wardens, a palace, a guard named Rejoicin, and Jaden, who cannot get out.', col: ['#2a4cd8', '#c9d1de'], ac: '#8fb0ff' },
  ep33: { date: '14 Mar 2025', what: 'Shot out of a pearl cannon with two bread. Islands, pirates, an ice track, and someone who leaves clues.', col: ['#1c7ac4', '#e8d29a'], ac: '#7fc8ff' },
  ep30: { date: '27 Feb 2025', what: 'Wemmbu and eggchan build an empire on bottles of enchanting. Everyone wants them. So do the pirates.', col: ['#5fae24', '#15405e'], ac: '#aef25c' },
  ep154: { date: '19 Sep 2026', what: "A famine, a bounty of 80,000 diamonds, and NULL's army on its way to the Far Lands.", col: ['#7d35f0', '#2c0b78'], ac: '#c59aff' },
};
const EP_ORDER = ['ep3', 'ep6', 'ep8', 'ep10', 'ep13', 'ep14', 'ep17', 'ep20', 'ep23', 'ep26', 'ep28', 'ep30', 'ep33', 'ep36', 'ep38', 'ep42', 'ep43', 'ep47', 'ep49', 'ep53', 'ep54', 'ep58', 'ep60', 'ep65', 'ep70', 'ep71', 'ep74', 'ep76', 'ep79', 'ep81', 'ep85', 'ep90', 'ep92', 'ep93', 'ep97', 'ep101', 'ep107', 'ep108', 'ep111', 'ep114', 'ep116', 'ep121', 'ep128', 'ep131', 'ep134', 'ep136', 'ep139', 'ep150', 'ep154', 'ep164']; const epPos = e => e.ff ? 1000 + e.ff : EP_ORDER.indexOf(e.id); EPISODES.sort((a, b) => epPos(a) - epPos(b));       // story order
const epCol = () => (EP_INFO[EP().id] || EP_INFO.ep154);
const CH_ICON = {
  gr1: 'i:book', gr2: 'i:crossbow', gr3: 'b:iron_bars', gr4: 'b:iron_door_top', gr5: 'i:tnt_minecart', gr6: 'x:wither_skull', gr7: 'i:golden_hoe', gr8: 'b:red_wool', gr9: 'i:firework_rocket', gr10: 'b:end_stone', gr11: 'i:snowball', gr12: 'i:tipped_arrow', gr13: 'x:shieldff', gr14: 'i:elytra', gr15: 'i:enchanted_golden_apple', gr16: 'i:totem_of_undying',
  gq1: 'x:ender_chest', gq2: 'i:cake', gq3: 'i:netherite_helmet', gq4: 'i:goat_horn', gq5: 'b:dispenser_front', gq6: 'i:paper', gq7: 'i:diamond_chestplate', gq8: 'i:tnt_minecart', gq9: 'i:tipped_arrow', gq10: 'b:oak_leaves', gq11: 'i:diamond', gq12: 'i:elytra', gq13: 'i:milk_bucket', gq14: 'b:cobweb', gq15: 'i:netherite_sword', gq16: 'x:shieldnul',
  gn1: 'i:chorus_fruit', gn2: 'b:red_wool', gn3: 'b:cobblestone', gn4: 'i:netherite_pickaxe', gn5: 'b:dispenser_front', gn6: 'i:paper', gn7: 'b:sculk', gn8: 'i:wheat', gn9: 'b:orange_wool', gn10: 'b:iron_bars', gn11: 'i:fishing_rod', gn12: 'i:book', gn13: 'x:horse', gn14: 'i:wheat_seeds', gn15: 'i:wither_skeleton_skull',
  gm1: 'i:book', gm2: 'i:oak_boat', gm3: 'b:barrel_side', gm4: 'x:horse', gm5: 'i:compass_00', gm6: 'i:tnt_minecart', gm7: 'b:oak_fence', gm8: 'i:wheat', gm9: 'i:potion', gm10: 'i:lead', gm11: 'b:nether_bricks', gm12: 'i:wither_skeleton_skull', gm13: 'i:nether_star', gm14: 'b:sculk',
  gl1: 'i:feather', gl2: 'i:spyglass', gl3: 'x:camel', gl4: 'b:bookshelf', gl5: 'i:sweet_berries', gl6: 'b:note_block', gl7: 'b:sculk', gl8: 'b:red_tulip', gl9: 'b:cobblestone', gl10: 'b:orange_tulip', gl11: 'i:ender_pearl',
  gk1: 'i:book', gk2: 'i:netherite_sword', gk3: 'i:spyglass', gk4: 'i:trident', gk5: 'i:totem', gk6: 'b:sculk', gk7: 'i:tnt_minecart', gk8: 'i:experience_bottle', gk9: 'i:oak_boat',
  gj1: 'i:netherite_sword', gj2: 'b:smooth_sandstone', gj3: 'i:netherite_spear', gj4: 'i:turtle_helmet', gj5: 'i:book', gj6: 'i:tnt_minecart', gj7: 'i:mace', gj8: 'x:shield', gj9: 'b:gold_block', gj10: 'i:egg',
  gi1: 'i:clock_00', gi2: 'i:tnt_minecart', gi3: 'i:book', gi4: 'b:iron_bars', gi5: 'i:snowball', gi6: 'i:paper', gi7: 'i:flint_and_steel', gi8: 'i:oak_door', gi9: 'i:netherite_sword',
  gh1: 'i:totem', gh2: 'i:compass_00', gh3: 'b:oak_sapling', gh4: 'i:golden_helmet', gh5: 'b:oak_leaves', gh6: 'b:cobblestone', gh7: 'i:bread', gh8: 'b:obsidian', gh9: 'b:lever', gh10: 'i:ender_pearl',
  gg1: 'x:shieldcin', gg2: 'i:diamond_shovel', gg3: 'i:oak_boat', gg4: 'i:tnt_minecart', gg5: 'i:cod', gg6: 'i:wheat', gg7: 'i:netherite_sword', gg8: 'i:goat_horn', gg9: 'i:mace', gg10: 'i:clock_00', gg11: 'i:ender_pearl', gg12: 'i:oak_chest_boat',
  gf1: 'x:shieldcin', gf2: 'i:splash_potion', gf3: 'i:elytra', gf4: 'i:carrot', gf5: 'b:tnt_side', gf6: 'i:diamond', gf7: 'i:fishing_rod', gf8: 'i:noteblock', gf9: 'i:arrow', gf10: 'i:netherite_boots',
  ge1: 'i:wind_charge', ge2: 'i:iron_pickaxe', ge3: 'i:book', ge4: 'i:splash_potion', ge5: 'x:shieldmis', ge6: 'i:water_bucket', ge7: 'b:packed_ice', ge8: 'i:netherite_sword', ge9: 'i:sunflower', ge10: 'i:ender_pearl', ge11: 'i:mace',
  gd1: 'i:snowball', gd2: 'x:shieldmis', gd3: 'i:trial_key', gd4: 'i:netherite_sword', gd5: 'i:netherite_leggings', gd6: 'i:goat_horn', gd7: 'i:water_bucket', gd8: 'i:mace', gd9: 'i:wind_charge',
  gc1: 'i:diamond_pickaxe', gc2: 'i:goat_horn', gc3: 'i:bread', gc4: 'i:mace', gc5: 'i:feather', gc6: 'i:tnt_minecart', gc7: 'i:spectral_arrow', gc8: 'i:splash_potion', gc9: 'i:fishing_rod', gc10: 'i:oak_boat', gc11: 'i:poppy', gc12: 'i:wheat', gc13: 'i:salmon',
  gb1: 'b:tnt_side', gb2: 'i:diamond_pickaxe', gb3: 'i:tipped_arrow', gb4: 'i:spyglass', gb5: 'i:lever', gb6: 'i:oak_boat', gb7: 'i:tnt_minecart', gb8: 'i:redstone', gb9: 'i:mace', gb10: 'i:wheat', gb11: 'i:fishing_rod',
  ga1: 'i:goat_horn', ga2: 'i:bone', ga3: 'i:tnt_minecart', ga4: 'i:fishing_rod', ga5: 'b:iron_bars', ga6: 'i:mace', ga7: 'i:shulker_box', ga8: 'i:trident', ga9: 'i:firework_rocket', ga10: 'i:netherite_spear', ga11: 'i:netherite_chestplate', ga12: 'i:mace',
  fz1: 'i:tnt_minecart', fz2: 'i:invis_potion', fz3: 'i:spyglass', fz4: 'i:oak_boat', fz5: 'b:tnt_side', fz6: 'i:feather', fz7: 'i:golden_apple', fz8: 'x:shieldlaw', fz9: 'i:crossbow_standby', fz10: 'i:sunflower', fz11: 'i:netherite_sword',
  fy1: 'b:smooth_quartz', fy2: 'i:totem_of_undying', fy3: 'i:mace', fy4: 'i:ender_pearl', fy5: 'i:sunflower', fy6: 'i:goat_horn', fy7: 'i:elytra', fy8: 'i:ender_chest', fy9: 'i:crossbow_standby',
  fx1: 'i:skeleton_skull', fx2: 'i:netherite_spear', fx3: 'i:netherite_ingot', fx4: 'x:shieldff', fx5: 'i:netherite_sword', fx6: 'b:tnt_side', fx7: 'x:shieldlaw', fx8: 'i:copper_spear', fx9: 'i:invis_potion', fx10: 'x:horse', fx11: 'x:shieldman',
  fw1: 'i:iron_sword', fw2: 'x:shield', fw3: 'b:pointed_dripstone_up_tip', fw4: 'i:diamond_leggings', fw5: 'i:armor_stand', fw6: 'i:bow', fw7: 'i:tnt_minecart', fw8: 'i:invis_potion', fw9: 'i:netherite_chestplate',
  fv1: 'i:invis_potion', fv2: 'i:diamond_sword', fv3: 'i:netherite_axe', fv4: 'i:totem_of_undying', fv5: 'i:water_bucket', fv6: 'i:netherite_pickaxe', fv7: 'i:tnt_minecart', fv8: 'i:milk_bucket', fv9: 'x:shieldyun',
  fu1: 'x:horse', fu2: 'i:diamond_hoe', fu3: 'i:ender_pearl', fu4: 'i:breeze_rod', fu5: 'i:wind_charge', fu6: 'x:shieldlaw', fu7: 'i:mace', fu8: 'i:slowfall_potion',
  ft1: 'i:bread', ft2: 'b:barrel_side', ft3: 'i:goat_horn', ft4: 'i:weak_potion', ft5: 'i:wheat_seeds', ft6: 'b:red_wool', ft7: 'b:pointed_dripstone_down_tip', ft8: 'b:sculk', ft9: 'x:horse',
  fs1: 'i:minecart', fs2: 'i:goat_horn', fs3: 'i:fishing_rod', fs4: 'b:obsidian', fs5: 'i:mace', fs6: 'b:cobweb', fs7: 'i:netherite_sword', fs8: 'x:lawbanner',
  fr1: 'b:powder_snow', fr2: 'b:tnt_side', fr3: 'i:slowfall_potion', fr4: 'i:fishing_rod', fr5: 'b:cobweb', fr6: 'i:trident', fr7: 'x:lawbanner', fr8: 'i:oak_boat',
  fq1: 'i:golden_apple', fq2: 'x:lawbanner', fq3: 'i:yellow_harness', fq4: 'x:shieldlaw', fq5: 'b:cobblestone', fq6: 'i:clock_00', fq7: 'b:redstone_block', fq8: 'i:netherite_sword', fq9: 'i:totem_of_undying',
  fp1: 'b:bookshelf', fp2: 'i:netherite_sword', fp3: 'x:shieldcl', fp4: 'i:potion', fp5: 'i:firework_rocket', fp6: 'b:obsidian', fp7: 'i:bell', fp8: 'i:filled_map', fp9: 'i:golden_carrot', fp10: 'i:oak_boat', fp11: 'i:lava_bucket', fp12: 'i:diamond_helmet',
  fo1: 'i:potion', fo2: 'i:ender_pearl', fo3: 'x:shield70b', fo4: 'i:diamond_helmet', fo5: 'i:netherite_pickaxe', fo6: 'x:shield70', fo7: 'b:cobweb', fo8: 'i:experience_bottle', fo9: 'i:clock_00', fo10: 'i:water_bucket',
  fn1: 'i:recovery_compass_00', fn2: 'i:cod', fn3: 'x:skullbanner', fn4: 'i:minecart', fn5: 'i:goat_horn', fn6: 'i:sweet_berries', fn7: 'i:filled_map', fn8: 'x:wolfarmor', fn9: 'i:experience_bottle', fn10: 'i:mace', fn11: 'i:netherite_chestplate',
  fm1: 'i:iron_ingot', fm2: 'i:nether_wart', fm3: 'i:iron_pickaxe', fm4: 'x:armadillo', fm5: 'b:cobweb', fm6: 'i:netherite_chestplate', fm7: 'i:bone', fm8: 'x:wolfarmor', fm9: 'i:clock_00',
  fl1: 'i:spyglass', fl2: 'i:potion', fl3: 'i:fire_charge', fl4: 'b:beacon', fl5: 'x:lawbanner', fl6: 'i:arrow', fl7: 'i:oak_sign', fl8: 'i:shulker_box', fl9: 'i:fishing_rod', fl10: 'i:netherite_chestplate',
  fk1: 'i:wheat', fk2: 'b:tnt_side', fk3: 'x:mule', fk4: 'i:diamond_hoe', fk5: 'x:camel', fk6: 'i:yellow_harness', fk7: 'i:netherite_hoe', fk8: 'i:music_disc_lava_chicken', fk9: 'b:cobweb', fk10: 'i:carrot', fk11: 'i:goat_horn',
  fj1: 'x:pirate_shield', fj2: 'b:dirt', fj3: 'i:trident', fj4: 'i:yellow_harness', fj5: 'i:flint_and_steel', fj6: 'i:compass_00', fj7: 'i:slowfall_potion', fj8: 'i:netherite_sword',
  fi1: 'i:ender_pearl', fi2: 'i:netherite_chestplate', fi3: 'i:tnt_minecart', fi4: 'i:netherite_leggings', fi5: 'i:nether_star', fi6: 'i:recovery_compass_00', fi7: 'b:pointed_dripstone_up_tip', fi8: 'i:echo_shard', fi9: 'i:slowfall_potion',
  fh1: 'x:pirate_shield', fh2: 'i:ender_pearl', fh3: 'b:cobweb', fh4: 'x:ender_chest', fh5: 'i:netherite_sword', fh6: 'i:diamond_helmet', fh7: 'b:snow', fh8: 'i:mace', fh9: 'b:purple_shulker_box', fh10: 'i:recovery_compass_00',
  fg1: 'x:lawbanner', fg2: 'i:arrow', fg3: 'b:iron_bars', fg4: 'i:tnt_minecart', fg5: 'b:yellow_wool', fg6: 'i:diamond_helmet', fg7: 'b:scaffolding_side', fg8: 'i:ender_pearl', fg9: 'i:golden_apple',
  fe1: 'i:totem_of_undying', fe2: 'b:purple_shulker_box', fe3: 'i:water_bucket', fe4: 'i:diamond_pickaxe', fe5: 'i:enchanted_book', fe6: 'i:netherite_leggings', fe7: 'x:shield04', fe8: 'i:bow',
  fd1: 'x:purplebanner', fd2: 'i:wheat', fd3: 'x:silverfish', fd4: 'i:wooden_sword', fd5: 'x:map02', fd6: 'b:gold_block', fd7: 'i:ender_pearl', fd8: 'i:carrot', fd9: 'i:slow_arrow', fd10: 'i:mace', fd11: 'b:tnt_side', fd12: 'i:netherite_chestplate',
  fc1: 'x:limebanner', fc2: 'i:harm_potion', fc3: 'b:soul_sand', fc4: 'i:trident', fc5: 'b:torch', fc6: 'x:ashenr', fc7: 'i:poison_potion', fc8: 'i:bundle', fc9: 'i:wind_charge', fc10: 'i:diamond_helmet',
  fb1: 'x:ashen', fb2: 'x:pot', fb3: 'i:recovery_compass_00', fb4: 'i:iron_sword', fb5: 'x:ashenr', fb6: 'i:strength_potion', fb7: 'i:tnt_minecart', fb8: 'x:map02', fb9: 'i:diamond_sword', fb10: 'i:turtle_potion',
  fa1: 'b:pointed_dripstone_up_tip', fa2: 'b:cobweb', fa3: 'i:invis_potion', fa4: 'x:mule', fa5: 'i:netherite_helmet', fa6: 'i:netherite_boots', fa7: 'x:wolf', fa8: 'i:mace', fa9: 'i:slowfall_potion', fa10: 'i:netherite_leggings',
  v1: 'i:invis_potion', v2: 'i:fishing_rod', v3: 'b:quartz_pillar', v4: 'x:crystal', v5: 'i:netherite_helmet', v6: 'i:elytra', v7: 'b:magenta_concrete', v8: 'x:warden', v9: 'b:crying_obsidian', v10: 'i:end_crystal', v11: 'i:milk_bucket', v12: 'b:tnt_side', v13: 'x:chest_minecart', v14: 'i:ender_pearl',
  ax1: 'i:compass_00', ax2: 'b:bookshelf', ax3: 'i:happy_ghast_spawn_egg', ax4: 'i:written_book', ax5: 'x:ch_wn', ax6: 'x:dragon_head',
  aw1: 'i:ender_pearl', aw2: 'b:target_side', aw3: 'i:elytra', aw4: 'i:arrow', aw5: 'i:totem_of_undying',
  av1: 'b:cobweb', av2: 'i:golden_pickaxe', av3: 'i:fishing_rod', av4: 'b:heavy_core',
  au1: 'i:mace', au2: 'x:shield136', au3: 'i:ender_pearl', au4: 'b:tnt_side',
  at1: 'i:wooden_pickaxe', at2: 'b:cobweb', at3: 'i:firework_rocket', at4: 'x:shield134', at5: 'i:mace',
  as1: 'i:fishing_rod', as2: 'b:hay_block_side', as3: 'i:oak_boat', as4: 'b:diamond_block',
  ar1: 'i:trident', ar2: 'i:golden_apple', ar3: 'b:gold_block', ar4: 'b:slime_block',
  aq1: 'b:snow', aq2: 'b:sculk', aq3: 'i:writable_book', aq4: 'i:netherite_spear',
  ap1: 'b:verdant_froglight_side', ap2: 'i:trident', ap3: 'b:cornflower', ap4: 'i:mace', ap5: 'i:bread',
  ao1: 'i:fishing_rod', ao2: 'i:writable_book', ao3: 'i:spruce_chest_boat', ao4: 'b:iron_block', ao5: 'i:netherite_chestplate', ao6: 'b:obsidian',
  an1: 'i:fishing_rod', an2: 'b:oak_log', an3: 'b:chorus_flower', an4: 'i:ender_pearl', an5: 'b:tnt_side',
  am1: 'b:sandstone', am2: 'i:nether_star', am3: 'b:cobblestone', am4: 'i:fishing_rod',
  al1: 'i:spyglass', al2: 'b:dirt', al3: 'i:saddle', al4: 'x:shield90', al5: 'i:mace',
  ak1: 'x:shield70', ak2: 'i:written_book', ak3: 'i:trident', ak4: 'i:invis_potion', ak5: 'i:netherite_spear',
  aj1: 'i:bamboo_raft', aj2: 'b:slime_block', aj3: 'i:crossbow_arrow', aj4: 'i:compass_08', aj5: 'i:music_disc_pigstep',
  ai1: 'i:suspicious_stew', ai2: 'b:observer_front', ai3: 'i:ender_pearl', ai4: 'i:cookie', ai5: 'i:trident',
  ah1: 'i:wooden_axe', ah2: 'b:target_side', ah3: 'b:lever', ah4: 'i:leather_helmet', ah5: 'i:invis_potion',
  ag1: 'b:iron_bars', ag2: 'i:cake', ag3: 'x:horse', ag4: 'i:invis_potion', ag5: 'i:leather_helmet',
  af1: 'i:trident', af2: 'x:axolotl', af3: 'i:experience_bottle', af4: 'i:goat_horn', af5: 'i:mace',
  ae1: 'i:elytra', ae2: 'i:blaze_powder', ae3: 'x:elder', ae4: 'i:invis_potion', ae5: 'b:powder_snow',
  ad1: 'i:cooked_porkchop', ad2: 'i:diamond_chestplate', ad3: 'b:red_mushroom_block', ad4: 'i:totem_of_undying', ad5: 'b:crying_obsidian',
  ac1: 'b:bedrock', ac2: 'x:ghast', ac3: 'b:iron_bars', ac4: 'b:gold_block', ac5: 'i:wind_charge',
  ab1: 'i:nether_wart', ab2: 'b:oak_leaves', ab3: 'i:diamond_boots', ab4: 'b:tnt_side', ab5: 'i:fishing_rod',
  aa1: 'x:pig', aa2: 'i:filled_map', aa3: 'i:trident', aa4: 'b:iron_bars', aa5: 'i:heart_of_the_sea',
  d1: 'i:invis_potion', d2: 'i:oak_sign', d3: 'i:wooden_sword', d4: 'i:weak_potion', d5: 'i:mace',
  a1: 'b:tnt_side', a2: 'i:diamond_helmet', a3: 'i:written_book', a4: 'i:golden_helmet', a5: 'i:mace',
  b1: 'b:gold_block', b2: 'b:old60_grass', b3: 'i:netherite_sword', b4: 'b:tnt_side', b5: 'i:ender_eye',
  w1: 'b:cherry_leaves', w2: 'i:compass_16', w3: 'i:enchanted_golden_apple', w4: 'b:grass_block_side', w5: 'i:oak_sign',
  f1: 'x:shield49', f2: 'b:gravel', f3: 'i:bell', f4: 'i:netherite_boots', f5: 'i:mace',
  l1: 'i:decorated_pot', l2: 'i:tnt', l3: 'i:oak_sign', l4: 'b:gold_block', l5: 'x:ender_chest',
  t1: 'i:totem_of_undying', t2: 'i:fishing_rod', t3: 'i:enchanted_golden_apple', t4: 'x:shield', t5: 'i:mace',
  i1: 'i:end_crystal', i2: 'i:wither_skeleton_skull', i3: 'b:end_stone', i4: 'x:ender_chest', i5: 'x:dragon_head',
  h1: 'x:camel', h2: 'i:golden_chestplate', h3: 'i:goat_horn', h4: 'i:water_bucket', h5: 'b:tnt_side', h6: 'i:netherite_sword',
  g1: 'i:totem_of_undying', g2: 'x:parrot', g3: 'b:dispenser_front', g4: 'i:compass_00', g5: 'b:bedrock', g6: 'i:milk_bucket', g7: 'x:shield',
  j1: 'i:cookie', j2: 'i:leather', j3: 'x:cow', j4: 'i:beetroot', j5: 'i:book', j6: 'i:firework_rocket',
  x1: 'i:chorus_fruit', x2: 'i:water_bucket', x3: 'i:writable_book', x4: 'b:amethyst_block', x5: 'x:warden', x6: 'x:pig', x7: 'i:splash_potion', x8: 'b:deepslate', x9: 'i:elytra',
  o1: 'i:bread', o2: 'b:iron_bars', o3: 'b:cobweb', o4: 'i:oak_boat', o5: 'i:enchanted_book', o6: 'x:ender_chest', o7: 'i:ender_pearl', o8: 'i:trident',
  n1: 'b:red_mushroom_block', n2: 'x:creaking_awake', n3: 'b:sponge', n4: 'b:barrel_side', n5: 'i:lava_bucket', n6: 'i:goat_horn', n7: 'i:clock_00', n8: 'i:tnt_minecart',
  k1: 'b:fire_4', k2: 'i:compass', k3: 'b:sand', k4: 'i:mace', k5: 'i:fishing_rod', k6: 'b:oak_planks', k7: 'i:milk_bucket', k8: 'i:ender_pearl', k9: 'i:shulker_box', k10: 'i:netherite_sword', k11: 'i:paper',
  z1: 'i:elytra', z2: 'i:sweet_berries', z3: 'i:bell', z4: 'i:spyglass', z5: 'x:drowned', z6: 'x:pot', z7: 'i:writable_book', z8: 'i:leather_boots', z9: 'i:water_bucket', z10: 'i:mace', z11: 'b:nether_portal',
  y1: 'i:wind_charge', y2: 'i:crossbow_standby', y3: 'x:goat', y4: 'i:leather_boots', y5: 'i:brush', y6: 'i:mace', y7: 'b:slime_block', y8: 'b:red_wool', y9: 'i:ender_eye',
  u1: 'i:stone_axe', u2: 'b:oak_planks', u3: 'i:bow', u4: 'i:cod', u5: 'i:saddle', u6: 'b:scaffolding_side', u7: 'b:tnt_side', u8: 'i:gunpowder', u9: 'i:tnt_minecart', u10: 'b:blue_ice', u11: 'i:ender_pearl',
  s1: 'i:fishing_rod', s2: 'i:cod', s3: 'i:wooden_sword', s4: 'b:crimson_planks', s5: 'i:tnt_minecart', s6: 'i:writable_book', s7: 'b:lever', s8: 'x:wither_skull', s9: 'i:netherite_sword', s10: 'i:cake', s11: 'b:tnt_side',
  r1: 'b:green_wool', r2: 'i:oak_sign', r3: 'b:tnt_side', r4: 'i:invis_potion', r5: 'b:sculk_sensor_side', r6: 'b:honey_block_side', r7: 'b:yellow_concrete', r8: 'b:netherite_block', r9: 'b:melon_side', r10: 'i:fishing_rod', r11: 'x:wither_skull', r12: 'i:flint_and_steel',
  q1: 'b:red_tulip', q2: 'b:pumpkin_side', q3: 'i:tnt_minecart', q4: 'x:villager', q5: 'i:diamond_sword', q6: 'i:emerald', q7: 'x:farmer', q8: 'b:slime_block', q9: 'b:obsidian', q10: 'b:cobweb', q11: 'i:netherite_sword', q12: 'i:trident', q13: 'i:netherite_boots',
  p1: 'i:music_disc_chirp', p2: 'b:slime_block', p3: 'b:yellow_wool', p4: 'b:purple_shulker_box', p5: 'i:spyglass', p6: 'b:end_portal_frame_side', p7: 'i:armor_stand', p8: 'i:filled_map', p9: 'i:mace', p10: 'i:arrow', p11: 'b:crying_obsidian', p12: 'i:turtle_egg', p13: 'b:prismarine_bricks', p14: 'i:oak_sign', p15: 'b:birch_log', p16: 'b:magma', p17: 'i:elytra',
  m1: 'i:mace', m2: 'i:netherite_sword', m3: 'b:barrel_side', m4: 'i:shulker_box', m5: 'i:shulker_shell', m6: 'i:elytra', m7: 'b:obsidian', m8: 'b:blue_ice', m9: 'i:netherite_chestplate', m10: 'i:enchanted_book', m11: 'i:slow_arrow', m12: 'i:oak_sign',
  e1: 'i:experience_bottle', e2: 'x:chest', e3: 'i:gunpowder', e4: 'b:observer_front', e5: 'x:wither_skull', e6: 'i:bamboo', e7: 'x:pirate_shield', e8: 'i:writable_book', e9: 'i:firework_rocket', e10: 'b:lava_0', e11: 'b:spawner', e12: 'i:netherite_sword', e13: 'i:diamond', e14: 'b:fire_0',
  c1: 'i:bread', c2: 'i:ender_eye', c3: 'i:recovery_compass_00', c4: 'b:crying_obsidian', c5: 'i:gold_ingot', c6: 'b:tnt_side', c7: 'b:gold_block', c8: 'i:compass_16', c9: 'b:red_mushroom_block', c10: 'b:nether_portal_0',
};
const CH_BIG = { gr5: 1, gr7: 1, gr9: 1, gr11: 1, gr14: 1, gr15: 1, gr16: 1, gq4: 1, gq8: 1, gq12: 1, gq14: 1, gq15: 1, gn1: 1, gn3: 1, gn8: 1, gn11: 1, gn13: 1, gn15: 1, gm3: 1, gm5: 1, gm10: 1, gm12: 1, gm13: 1, gm14: 1, gl2: 1, gl8: 1, gl11: 1, gk2: 1, gk4: 1, gk6: 1, gk7: 1, gk8: 1, gj2: 1, gj6: 1, gj7: 1, gj9: 1, gi2: 1, gi7: 1, gi9: 1, gh3: 1, gh6: 1, gh10: 1, gg1: 1, gg5: 1, gg8: 1, gg11: 1, gf2: 1, gf5: 1, gf7: 1, gf9: 1, ge4: 1, ge8: 1, ge10: 1, gd4: 1, gd6: 1, gd8: 1, gc4: 1, gc6: 1, gc12: 1, gb7: 1, gb9: 1, gb11: 1, ga4: 1, ga6: 1, ga10: 1, ga11: 1, fz5: 1, fz8: 1, fz11: 1, fy2: 1, fy6: 1, fy8: 1, fx3: 1, fx7: 1, fx10: 1, fx11: 1, fw3: 1, fw7: 1, fw9: 1, fv4: 1, fv7: 1, fv8: 1, fu3: 1, fu6: 1, fu7: 1, ft3: 1, ft6: 1, ft8: 1, fs2: 1, fs3: 1, fs5: 1, fs7: 1, fr3: 1, fr4: 1, fr7: 1, fq4: 1, fq5: 1, fq8: 1, fp3: 1, fp5: 1, fp7: 1, fp11: 1, fo2: 1, fo6: 1, fo7: 1, fo10: 1, fn3: 1, fn5: 1, fn8: 1, fn10: 1, fm2: 1, fm6: 1, fm7: 1, fm8: 1, fl3: 1, fl7: 1, fl9: 1, fl10: 1, fk2: 1, fk5: 1, fk7: 1, fk11: 1, fj3: 1, fj5: 1, fj7: 1, fj8: 1, fi1: 1, fi5: 1, fi7: 1, fi8: 1, fi9: 1, fh2: 1, fh5: 1, fh8: 1, fh9: 1, fg4: 1, fg6: 1, fg8: 1, fg9: 1, fe3: 1, fe6: 1, fe8: 1, fd3: 1, fd6: 1, fd10: 1, fd11: 1, fd12: 1, fc4: 1, fc7: 1, fc9: 1, fc10: 1, fb3: 1, fb7: 1, fb9: 1, fb10: 1, fa1: 1, fa6: 1, fa8: 1, fa10: 1, ax1: 1, ax3: 1, ax5: 1, ax6: 1, aw1: 1, aw3: 1, aw4: 1, aw5: 1, av1: 1, av4: 1, au1: 1, au4: 1, at4: 1, at5: 1, as2: 1, as4: 1, ar1: 1, ar4: 1, aq2: 1, aq4: 1, ap2: 1, ap4: 1, ao4: 1, ao5: 1, ao6: 1, an1: 1, an4: 1, an5: 1, am2: 1, am4: 1, al3: 1, al5: 1, ak2: 1, ak5: 1, aj4: 1, aj5: 1, ai3: 1, ai5: 1, ag3: 1, af2: 1, ae3: 1, ac2: 1, ac5: 1, ab3: 1, ab5: 1, aa3: 1, aa5: 1, d4: 1, d5: 1, a1: 1, a5: 1, b1: 1, b4: 1, b5: 1, w1: 1, w4: 1, w5: 1, f3: 1, f5: 1, l2: 1, l4: 1, l5: 1, t4: 1, t5: 1, i2: 1, i5: 1, h5: 1, h6: 1, g5: 1, g7: 1, j6: 1, x2: 1, x8: 1, x9: 1, o4: 1, o7: 1, n2: 1, n8: 1, k1: 1, k7: 1, k10: 1, z1: 1, z8: 1, z11: 1, y3: 1, y6: 1, y9: 1, u1: 1, u5: 1, u7: 1, u11: 1, s1: 1, s3: 1, s8: 1, s10: 1, s11: 1, r3: 1, r6: 1, r9: 1, r11: 1, r12: 1, q3: 1, q5: 1, q11: 1, q12: 1, p3: 1, p6: 1, p7: 1, p9: 1, p11: 1, p13: 1, p15: 1, p17: 1, v5: 1, v7: 1, v9: 1, v10: 1, v11: 1, v12: 1, v13: 1, m3: 1, m5: 1, m11: 1, e3: 1, e7: 1, e9: 1, e10: 1, e11: 1, e14: 1, c1: 1, c4: 1, c5: 1, c6: 1, c9: 1 };   // the chapters with the big fights get the spiked frame
function iconTo(cv, key, x, y, w) { const m = R.map[key]; if (!m || !R.atlas) return; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const k = Math.min(w / m[2], w / m[3]), a = m[2] * k, b = m[3] * k; g.drawImage(R.atlas, m[0], m[1], m[2], m[3], x + (w - a) / 2, y + (w - b) / 2, a, b); }

// ---------- the logo: UNSTABLE, one real block per pixel of the font, built from the chosen episode's blocks ----------
const LOGO = { U: '#...#|#...#|#...#|#...#|#...#|#...#|.###.', N: '#...#|##..#|#.#.#|#..##|#...#|#...#|#...#', S: '.####|#....|.###.|....#|....#|#...#|.###.', T: '#####|..#..|..#..|..#..|..#..|..#..|..#..', A: '.###.|#...#|#####|#...#|#...#|#...#|#...#',
  B: '####.|#...#|####.|#...#|#...#|#...#|####.', L: '#....|#....|#....|#....|#....|#....|#####', E: '#####|#....|###..|#....|#....|#....|#####' };
const LOGO_B = {
  ff41: (r, c) => r < 2 ? 'obsidian' : r < 5 ? (c === 4 && r === 3 ? 'white_concrete' : c % 4 ? 'deepslate_bricks' : 'purple_concrete') : 'end_stone',
  ff40: (r, c) => r < 2 ? 'oxidized_copper' : r < 5 ? (c === 4 && r === 3 ? 'gold_block' : c % 4 ? 'bricks' : 'white_wool') : 'spruce_planks',
  ff39: (r, c) => r < 2 ? (Math.abs(c - 4) < 2 ? 'magma' : 'deepslate_tiles') : r < 5 ? (c % 4 === 1 ? 'red_concrete' : 'polished_blackstone_bricks') : 'obsidian',
  ff38: (r, c) => r < 2 ? 'deepslate_tiles' : r < 5 ? (Math.abs(c - 4) + Math.abs(r - 3) < 3 ? 'amethyst_block' : 'tuff') : 'moss_block',
  ff37: (r, c) => r < 2 ? 'oxidized_copper' : r < 5 ? (c % 3 ? 'calcite' : 'diorite') : 'stone_bricks',
  ff36: (r, c) => r < 2 ? 'spruce_planks' : r < 5 ? (c % 4 ? 'smooth_sandstone' : 'red_wool') : 'cut_sandstone',
  ff35: (r, c) => r < 2 ? 'deepslate_tiles' : r < 5 ? (Math.abs(c - 4) < 2 ? 'red_concrete' : 'stone_bricks') : 'polished_andesite',
  ff34: (r, c) => r < 2 ? 'oxidized_copper' : r < 5 ? (c % 4 ? 'bricks' : 'polished_granite') : 'cobblestone',
  ff33: (r, c) => r < 3 ? 'obsidian' : r < 5 ? (c % 3 ? 'purple_concrete' : 'red_concrete') : 'mossy_cobblestone',
  ff32: (r, c) => r < 3 ? (c < 5 ? 'light_blue_concrete' : 'red_concrete') : r < 5 ? 'cut_sandstone' : 'polished_andesite',
  ff31: (r, c) => r < 2 ? 'black_concrete' : r < 5 ? (c % 4 ? 'polished_blackstone_bricks' : 'orange_wool') : 'terracotta',
  ff30: (r, c) => r < 2 ? 'snow' : r < 5 ? (c % 4 ? 'polished_blackstone_bricks' : 'packed_ice') : 'deepslate_bricks',
  ff29: (r, c) => r < 2 ? 'packed_ice' : r < 5 ? (c % 4 ? 'deepslate_bricks' : 'polished_blackstone_bricks') : 'snow',
  ff28: (r, c) => r < 2 ? 'oxidized_copper' : r < 5 ? (c % 4 ? 'bricks' : 'polished_granite') : 'sand',
  ff27: (r, c) => r < 2 ? 'gray_concrete' : r < 3 ? 'red_nether_bricks' : r < 5 ? 'stone_bricks' : 'orange_terracotta',
  ff26: (r, c) => r < 2 ? 'gold_block' : r < 5 ? (c % 4 ? 'stone_bricks' : 'white_wool') : 'polished_andesite',
  ff25: (r, c) => r < 3 ? 'tnt_side' : r < 5 ? (c % 5 ? 'smooth_sandstone' : 'red_wool') : 'cut_sandstone',
  ff24: (r, c) => r < 3 ? 'smooth_quartz' : r < 5 ? (c % 5 ? 'light_gray_concrete' : 'quartz_block_side') : 'grass_block_side',
  ff23: (r, c) => r < 3 ? 'orange_terracotta' : r < 5 ? (c % 5 ? 'smooth_sandstone' : 'orange_wool') : 'cobbled_deepslate',
  ff22: (r, c) => r < 3 ? 'spruce_planks' : r < 5 ? (c % 5 ? 'snow' : 'spruce_log') : 'cobblestone',
  ff21: (r, c) => r < 3 ? 'deepslate_bricks' : r < 5 ? (c % 5 ? 'deepslate_bricks' : 'polished_deepslate') : 'packed_mud',
  ff20: (r, c) => r < 3 ? 'spruce_planks' : r < 5 ? (noi(c, r, 5) ? 'hay_block_side' : 'pumpkin_side') : 'cobblestone',
  ff19: (r, c) => r < 3 ? 'reinforced_deepslate_side' : r < 5 ? (noi(c, r, 5) ? 'deepslate_tiles' : 'sculk') : 'deepslate_bricks',
  ff18: (r, c) => r < 3 ? 'oxidized_cut_copper' : r < 5 ? (noi(c, r, 5) ? 'polished_deepslate' : 'deepslate_tiles') : 'bamboo_planks',
  ff17: (r, c) => r < 3 ? 'magma' : r < 5 ? (noi(c, r, 5) ? 'cobblestone' : 'obsidian') : 'quartz_block_side',
  ff16: (r, c) => r < 3 ? 'oxidized_cut_copper' : r < 4 ? 'calcite' : r < 7 ? 'bricks' : 'polished_andesite',
  ff15: (r, c) => r < 4 ? (Math.floor(c / 3) % 2 ? 'red_wool' : 'white_wool') : r < 5 ? 'gold_block' : 'red_nether_bricks',
  ff14: (r, c) => r < 2 ? 'orange_terracotta' : r < 5 ? (noi(c, r, 7) === 0 ? 'orange_wool' : 'purple_wool') : 'blackstone',
  ff13: (r, c) => r < 2 ? 'dark_oak_leaves' : r < 5 ? (c % 6 < 2 ? 'dark_oak_log' : 'birch_planks') : r < 6 ? 'grass_block_side' : 'dirt',
  ff12: (r, c) => ['red_terracotta', 'orange_terracotta', 'terracotta', 'brown_terracotta', 'orange_terracotta', 'yellow_terracotta', 'orange_terracotta', 'red_sand'][r % 8],
  ff11: (r, c) => r < 2 ? 'red_terracotta' : r < 5 ? ['terracotta', 'orange_terracotta', 'brown_terracotta'][r % 3] : 'deepslate',
  ff10: (r, c) => r < 2 ? 'hay_block_side' : r < 5 ? 'oak_planks' : r < 6 ? 'grass_block_side' : 'dirt',
  ff9: (r, c) => r < 1 ? 'dark_oak_planks' : r < 5 ? (noi(c, r, 9) === 0 ? 'cobblestone' : 'stone_bricks') : 'grass_block_side',
  ff8: (r, c) => r < 5 ? (noi(c, r, 13) === 0 ? 'cobblestone' : 'bedrock') : 'obsidian',
  ff7: (r, c) => r < 1 ? 'snow' : r < 4 ? (noi(c, r, 11) === 0 ? 'snow' : 'stone') : r < 6 ? 'andesite' : 'coarse_dirt',
  ff6: (r, c) => r < 1 ? 'gold_block' : r < 5 ? 'white_concrete' : r < 6 ? 'yellow_wool' : 'red_sandstone',
  ff5: (r, c) => r < 1 ? 'red_concrete' : r < 3 ? 'birch_planks' : r < 6 ? 'bricks' : 'packed_mud',
  ff4: (r, c) => r < 1 ? 'polished_blackstone_bricks' : r < 5 ? ((c + r) % 3 ? 'purple_concrete' : 'magenta_concrete') : 'mangrove_planks',
  ff3: (r, c) => r < 1 ? 'calcite' : r < 4 ? 'warped_planks' : r < 6 ? 'spruce_planks' : 'stone_bricks',
  ff2: (r, c) => r < 5 ? (noi(c, r, 9) === 0 ? 'red_wool' : 'black_wool') : 'tnt_side',
  ff1: (r, c) => r < 2 ? 'stone_bricks' : r < 3 ? 'dark_oak_log' : r < 5 ? 'spruce_planks' : r < 6 ? 'red_wool' : (c % 2 ? 'yellow_wool' : 'red_wool'),
  ep3: (r, c) => ['crying_obsidian', 'purple_concrete', 'magenta_concrete', 'light_blue_concrete', 'blue_concrete', 'black_concrete', 'crying_obsidian'][(r * 2 + Math.floor(c / 2)) % 7],
  ep6: (r, c, l) => r < 1 ? 'deepslate_tiles' : r < 4 ? (noi(c, r, 5) === 0 ? 'diorite' : 'calcite') : r < 5 ? 'black_wool' : noi(c, r, 7) === 0 ? 'gold_block' : 'yellow_wool',
  ep8: (r, c) => r < 1 ? (c % 2 ? 'polished_blackstone_bricks' : 'polished_blackstone') : c % 5 === 2 ? 'crying_obsidian' : r > 4 ? (r > 5 ? 'dirt' : 'grass_block_side') : (r + c) % 4 === 0 ? 'blackstone' : 'obsidian',
  ep10: (r, c) => r < 2 ? ((c + r) % 3 ? 'yellow_concrete' : 'gold_block') : r < 5 ? (noi(c, r, 7) === 0 ? 'tnt_side' : 'red_wool') : (c % 4 === 1 && r === 6 ? 'yellow_wool' : 'black_wool'),
  ep13: (r, c) => r < 1 ? 'obsidian' : r < 3 ? ((c + r) % 4 ? 'crimson_planks' : 'nether_wart_block') : r < 5 ? (c % 5 === 0 ? 'crimson_stem' : noi(c, r, 5) ? 'calcite' : 'yellow_wool') : ((c + r) % 3 ? 'stone_bricks' : 'andesite'),
  ep14: (r, c) => r < 1 ? 'snow' : r < 3 ? ((c + r) % 3 ? 'blue_ice' : 'packed_ice') : noi(c, r, 7) < 3 ? 'crying_obsidian' : 'obsidian',
  ep17: (r, c) => r < 2 ? ((c + r) % 4 ? 'oxidized_copper' : 'weathered_copper') : r < 5 ? (noi(c, r, 13) < 3 ? 'crying_obsidian' : 'obsidian') : (c + r) % 3 ? 'polished_deepslate' : 'bedrock',
  ep20: (r, c) => r < 2 ? ((c + r) % 3 ? 'dark_prismarine' : 'warped_planks') : r === 4 ? 'end_stone_bricks' : r < 7 ? 'quartz_block_side' : 'polished_andesite',
  ep26: (r, c) => r < 2 ? ((c * 5 + r) % 3 ? 'red_concrete' : 'red_nether_bricks') : c % 5 === 0 ? 'polished_basalt_side' : (c + r) % 4 ? 'deepslate_bricks' : 'deepslate_tiles',
  ep28: (r, c) => r < 3 ? (noi(c, r, 9) === 0 ? 'mushroom_block_inside' : 'red_mushroom_block') : c % 6 === 0 ? 'pale_oak_log' : 'pale_oak_planks',
  ep164: (r, c) => r > 5 ? 'gravel' : r === 0 ? 'quartz_block_side' : c % 7 === 0 ? 'magma' : noi(c, r, 9) === 0 ? 'gold_block' : (c + r) % 4 ? 'red_nether_bricks' : 'nether_wart_block',
  ep150: (r, c) => r > 5 ? 'black_concrete' : r === 0 ? 'crying_obsidian' : r === 1 && c % 3 ? 'purple_concrete' : c % 6 === 0 ? 'polished_deepslate' : noi(c, r, 11) === 0 ? 'redstone_block' : (c + r) % 4 ? 'polished_blackstone_bricks' : 'deepslate_tiles',
  ep139: (r, c) => r > 5 ? 'clay' : r === 5 ? 'mossy_cobblestone' : r === 0 ? 'cobbled_deepslate' : noi(c, r, 11) === 0 ? 'oxidized_copper' : (c + r) % 5 ? 'deepslate' : 'stone',
  ep136: (r, c) => r > 5 ? 'polished_andesite' : r === 0 ? 'oxidized_cut_copper' : c % 6 === 0 ? 'cut_copper' : noi(c, r, 7) === 0 ? 'granite' : (c + r) % 4 ? 'terracotta' : 'red_terracotta',
  ep134: (r, c) => r > 5 ? 'pale_moss_block' : r === 0 ? 'blackstone' : r === 1 && c % 2 ? 'purple_wool' : r === 1 ? 'purple_concrete' : c % 7 === 0 ? 'polished_deepslate' : noi(c, r, 9) === 0 ? 'blackstone' : 'deepslate_bricks',
  ep131: (r, c) => r > 5 ? 'coarse_dirt' : r === 0 ? 'deepslate_tiles' : c % 6 === 0 ? 'stripped_oak_log' : noi(c, r, 9) === 0 ? 'cracked_deepslate_tiles' : (c + r) % 5 === 0 ? 'granite' : 'deepslate_bricks',
  ep128: (r, c) => r > 5 ? 'grass_block_side' : r === 0 ? 'verdant_froglight_side' : c % 7 === 0 ? 'oak_log' : r === 1 ? 'stripped_oak_log' : noi(c, r, 11) === 0 ? 'dark_oak_planks' : 'oak_planks',
  ep121: (r, c) => r > 4 ? (noi(c, r, 4) ? 'sculk' : 'deepslate') : r === 0 && c % 4 === 1 ? 'oxidized_copper' : noi(c, r, 9) === 0 ? 'light_blue_concrete' : 'tuff_bricks',
  ep116: (r, c) => r > 4 ? (r === 5 ? 'grass_block_side' : 'dirt') : r === 4 ? 'hay_block_side' : (c + r) % 5 === 0 ? 'verdant_froglight_side' : noi(c, r, 7) === 0 ? 'lime_wool' : 'spruce_planks',
  ep114: (r, c) => r === 0 ? (c % 3 ? 'polished_andesite' : 'spruce_planks') : r > 5 ? 'polished_diorite' : c % 6 === 0 ? 'deepslate_bricks' : noi(c, r, 7) === 0 ? 'cracked_stone_bricks' : 'stone_bricks',
  ep111: (r, c) => r > 4 ? ((c + r) % 5 ? 'end_stone' : 'end_stone_bricks') : r === 4 && c % 3 ? 'purple_concrete' : noi(c, r, 7) === 0 ? 'crying_obsidian' : 'obsidian',
  ep108: (r, c) => r < 1 ? 'grass_block_side' : r > 5 ? 'grass_block_side' : r === 5 ? 'dirt' : Math.sin(c * 0.55 + 2 * Math.sin(r * 0.9)) + Math.sin(r * 1.3 + 1.6 * Math.sin(c * 0.3)) > 0 ? ((c + r) % 4 ? 'sandstone' : 'end_stone') : 'black_concrete',
  ep107: (r, c) => r < 1 ? 'snow' : r > 5 ? 'polished_andesite' : r === 5 ? 'stone_bricks' : noi(c, r, 11) === 0 ? 'packed_ice' : noi(c, r, 7) === 0 ? 'red_wool' : (c + r) % 5 === 0 ? 'andesite' : 'stone',
  ep101: (r, c) => r < 1 ? 'white_concrete' : r > 5 ? 'sand' : r === 5 ? 'barrel_side' : c % 9 < 1 ? 'white_concrete' : c % 13 === 5 ? 'slime_block' : noi(c, r, 7) === 0 ? 'redstone_block' : noi(c, r, 6) === 0 ? 'observer_front' : 'light_gray_concrete',
  ep97: (r, c) => r < 1 ? 'dark_oak_planks' : r > 5 ? 'sand' : r === 5 ? 'spruce_planks' : c % 9 < 1 ? 'spruce_log' : noi(c, r, 7) === 0 ? 'glowstone' : 'spruce_planks',
  ep93: (r, c) => r < 1 ? 'prismarine_bricks' : r > 5 ? 'dark_prismarine' : r === 5 ? 'light_blue_concrete' : c % 11 < 2 ? 'dark_prismarine' : noi(c, r, 17) === 0 ? 'sea_lantern' : 'prismarine',
  ep92: (r, c) => r < 1 ? 'polished_andesite' : r > 5 ? 'coarse_dirt' : r === 5 ? 'lime_wool' : Math.abs(r - 2 - (Math.floor(c / 9) % 2)) < 1 && c % 9 > 2 && c % 9 < 7 ? 'white_wool' : 'cyan_wool',
  ep90: (r, c) => r < 1 ? 'polished_andesite' : c % 14 === 6 && r < 6 ? 'oxidized_copper' : r > 5 ? 'oak_planks' : noi(c, r, 13) === 0 ? 'cracked_stone_bricks' : 'stone_bricks',
  ep85: (r, c) => r < 1 ? 'oxidized_cut_copper' : c % 8 < 2 ? 'polished_deepslate' : (c - 4) % 16 === 0 && r > 1 && r < 5 ? 'yellow_wool' : noi(c, r, 9) === 0 ? 'smooth_sandstone' : 'bamboo_planks',
  ep81: (r, c) => r < 1 ? 'powder_snow' : r === 1 ? 'packed_ice' : noi(c, r, 11) === 0 ? 'crying_obsidian' : c % 14 === 9 ? 'stripped_birch_log' : 'obsidian',
  ep79: (r, c) => c % 14 === 6 && r > 0 ? 'bricks' : r < 1 ? 'red_mushroom_block' : noi(c, r, 11) === 0 ? 'chiseled_polished_blackstone' : noi(c, r, 6) === 0 ? 'blackstone' : 'polished_blackstone_bricks',
  ep76: (r, c) => c % 7 === 3 && r > 0 && r < 6 ? 'verdant_froglight_side' : r < 1 ? 'polished_blackstone_bricks' : noi(c, r, 11) === 0 ? 'cracked_deepslate_bricks' : noi(c, r, 6) === 0 ? 'polished_deepslate' : 'deepslate_bricks',
  ep74: (r, c) => r < 2 ? 'sand' : r < 3 ? 'sandstone' : noi(c, r, 13) === 0 ? 'crying_obsidian' : r > 5 ? 'bedrock' : noi(c, r, 7) ? 'deepslate' : 'tuff',
  ep71: (r, c) => r > 5 ? 'dark_prismarine' : noi(c, r, 13) === 0 ? 'cracked_deepslate_bricks' : noi(c, r, 5) === 0 ? 'deepslate_tiles' : noi(c, r, 9) === 0 ? 'light_blue_stained_glass' : 'deepslate_bricks',
  ep70: (r, c) => r < 1 ? ((c >> 1) % 2 ? 'red_nether_bricks' : 'end_stone_bricks') : noi(c, r, 11) === 0 ? 'end_stone_bricks' : noi(c, r, 8) === 0 ? 'cut_sandstone' : 'sandstone',
  ep65: (r, c) => noi(c, r, 11) < 2 ? 'magma' : r < 1 ? 'red_nether_bricks' : noi(c, r, 9) === 0 ? 'cut_sandstone' : 'end_stone_bricks',
  ep60: (r, c) => r < 2 ? ((c + r) % 3 === 0 ? 'raw_gold_block' : (c + r) % 3 === 1 ? 'yellow_wool' : 'gold_block') : noi(c, r, 13) === 0 ? 'birch_planks' : 'quartz_block_side',
  ep58: (r, c) => noi(c, r, 7) < 2 ? 'stone' : r % 2 ? 'dirt' : 'grass_block_side',
  ep54: (r, c) => { const h = (c * 7 + 3) % 4; return r < h ? (noi(c, r, 6) === 0 ? 'snow' : 'smooth_basalt') : r === h ? 'snow' : noi(c, r, 13) === 0 ? 'andesite' : 'stone'; },
  ep53: (r, c) => { const k = (c % 7) < 3 ? 0 : 1; return r + k === 1 || r === 0 && k ? 'grass_block_side' : r + k === 0 ? 'oak_leaves' : r + k < 4 ? 'dirt' : 'stone'; },
  ep49: (r, c) => r < 1 ? 'nether_wart_block' : noi(c, r, 11) === 0 ? 'quartz_block_side' : r > 2 ? 'coarse_dirt' : 'birch_planks',
  ep47: (r, c) => r < 2 ? (noi(c, r, 9) === 0 ? 'crying_obsidian' : 'obsidian') : noi(c, r, 12) === 0 ? 'end_stone_bricks' : 'end_stone',
  ep43: (r, c) => r < 1 ? 'snow' : noi(c, r, 23) === 0 ? 'tnt_side' : ICE43(c, r),
  ep42: (r, c) => r < 2 ? RED42(c, r) : c % 7 === 0 ? 'polished_deepslate' : c % 7 === 3 && r > 3 ? 'black_stained_glass' : CAS42(c, r),
  ep38: (r, c) => r < 1 ? 'grass_block_side' : r < 2 ? 'dirt' : c % 6 === 0 ? 'oak_log' : noi(c, r, 13) === 0 ? 'mossy_stone_bricks' : 'stone_bricks',
  ep36: (r, c) => r < 2 ? BLU36(c, r) : r === 2 ? 'polished_diorite' : c % 5 === 0 ? 'quartz_pillar' : c % 5 === 2 && r > 3 ? 'blue_stained_glass' : 'quartz_bricks',
  ep33: (r, c) => r < 2 ? (noi(c, r, 7) === 0 ? 'jungle_leaves' : 'grass_block_side') : r < 3 ? 'dirt' : noi(c, r, 11) === 0 ? 'sandstone' : 'sand',
  ep23: (r, c) => r < 1 ? 'jungle_leaves' : r < 2 ? ((c * 7 + r) % 3 ? 'jungle_leaves' : 'jungle_log') : r < 5 ? ((c + r) % 4 ? 'jungle_log' : 'stripped_jungle_log') : r < 6 ? 'bamboo_planks' : 'jungle_planks',
  ep30: (r, c, l) => l === 4 ? (r === 2 ? 'blue_concrete' : 'white_concrete') : r > 4 ? (r === 6 ? 'bamboo_planks' : 'bamboo_mosaic') : r === 0 ? 'polished_deepslate' : noi(c, r, 7) === 0 ? 'deepslate_tiles' : 'deepslate_bricks',      // the A is the eye
  ep154: (r, c) => r < 2 ? 'crying_obsidian' : r < 3 ? 'purpur_pillar' : r < 6 ? 'purpur_block' : 'end_stone_bricks',
};
function drawLogo() {
  const cv = document.getElementById('logo'); if (!cv || !R.atlas) return; const B = 32, D = 14, pad = 6; cv.width = 47 * B + D + pad * 2; cv.height = 7 * B + D + pad * 2;
  const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; const f = LOGO_B[EP().id] || LOGO_B.ep154, cells = [];
  [...'UNSTABLE'].forEach((ch, l) => LOGO[ch].split('|').forEach((row, r) => [...row].forEach((p, x) => { if (p === '#') cells.push([l * 6 + x, r, f(r, l * 6 + x, l)]); })));
  const at = (c, r, d, tex, dark) => { const m = R.map['b:' + tex], X = pad + c * B + d, Y = pad + r * B + d; if (m) g.drawImage(R.atlas, m[0], m[1], m[2], m[3], X, Y, B, B); if (dark) { g.fillStyle = `rgba(6,2,10,${dark})`; g.fillRect(X, Y, B, B); } };
  for (let d = D; d > 0; d -= 2) for (const [c, r, t] of cells) at(c, r, d, t, 0.68);
  for (const [c, r, t] of cells) at(c, r, 0, t, 0);
  // black blocks would get lost on the dark menu: they are lifted, so that every letter can be read
  const lum = {}; for (const [c, r, t] of cells) { if (lum[t] == null) { const d = g.getImageData(pad + c * B, pad + r * B, B, B).data; let v = 0; for (let i = 0; i < d.length; i += 64) v += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; lum[t] = v / (d.length / 64); } if (lum[t] < 62) { g.fillStyle = `rgba(226,206,255,${(.34 * (1 - lum[t] / 62) + .08).toFixed(3)})`; g.fillRect(pad + c * B, pad + r * B, B, B); } }
  const has = new Set(cells.map(([c, r]) => c + ',' + r)); for (const [c, r] of cells) { const X = pad + c * B, Y = pad + r * B; g.fillStyle = 'rgba(255,255,255,.34)'; if (!has.has(c + ',' + (r - 1))) g.fillRect(X, Y, B, 4); if (!has.has((c - 1) + ',' + r)) g.fillRect(X, Y, 4, B); g.fillStyle = 'rgba(0,0,0,.3)'; if (!has.has(c + ',' + (r + 1))) g.fillRect(X, Y + B - 4, B, 4); if (!has.has((c + 1) + ',' + r)) g.fillRect(X + B - 4, Y, 4, B); }
}

// ---------- the episode shelf and tabs ----------
const epDone = e => e.list.filter(c => G.save.done[c.id]).length;
// the episodes open one after the other: the next one when the one before is finished. An episode you already have progress in stays open
const epFull = e => !!G.save.done[e.list[e.list.length - 1].id];
// two stories, two rows: Wemmbu's episodes and FlameFrags's. Each opens one after the other
const epRow = e => EPISODES.filter(q => !q.ff === !e.ff), epBefore = e => { const L = epRow(e); return L[L.indexOf(e) - 1]; }, epAfter = e => { const L = epRow(e); return L[L.indexOf(e) + 1]; };
const epOpen = e => { const b = epBefore(e); return !b || epFull(b) || epDone(e) > 0 || (G.save.eps[e.id] || {}).unlocked > 1; };
const epNext = () => EPISODES.find(e => epOpen(e) && !epFull(e)) || EPISODES[EPISODES.length - 1];
const epLockText = e => { const p = epBefore(e); return 'Finish ' + p.tab + ' first: ' + p.title; };
function xpBar(f) { const d = document.createElement('div'); d.className = 'xp'; const i = document.createElement('i'); i.style.width = (f * 100).toFixed(1) + '%'; i.style.setProperty('--w', f > 0 ? (100 / f).toFixed(1) + '%' : '100%'); d.appendChild(i); return d; }
// arrows at the ends of the shelf while there are more episodes on that side; the wheel moves it sideways
function shelfEdges() { const s = document.getElementById('epPick'), side = s.scrollWidth > s.clientWidth + 4; document.getElementById('epL').classList.toggle('on', side && s.scrollLeft > 8); document.getElementById('epR').classList.toggle('on', side && s.scrollLeft < s.scrollWidth - s.clientWidth - 8); }
{ const s = document.getElementById('epPick'); s.addEventListener('scroll', shelfEdges, { passive: true }); window.addEventListener('resize', shelfEdges); s.addEventListener('wheel', e => { if (s.scrollWidth <= s.clientWidth + 4 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; const b = s.scrollLeft; s.scrollLeft += e.deltaY; if (s.scrollLeft !== b) e.preventDefault(); }, { passive: false });
  for (const [id, k] of [['epL', -1], ['epR', 1]]) document.getElementById(id).onclick = () => { s.scrollBy({ left: k * s.clientWidth * 0.75, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); SFX.play('click', { vol: 0.5 }); }; }
// the numbers of an episode in words, as the library prints them
const EP_MON = 'January February March April May June July August September October November December'.split(' ');
const epDay = s => { const m = /^(\d+)-(\d+)-(\d+)/.exec(s || ''); return m ? +m[3] + ' ' + EP_MON[m[2] - 1] + ' ' + m[1] : ''; };
const epGroup = n => String(n).replace(/\B(?=(\d{3})+$)/g, ','), epAbout = n => epGroup(Number(n.toPrecision(3))), epMillions = n => n >= 999500 ? (n / 1e6).toFixed(n >= 99.95e6 ? 0 : 1).replace(/\.0$/, '') + ' million' : epAbout(n);
const epLength = (s, ap) => { const m = Math.max(1, Math.round(s / 60)), h = Math.floor(m / 60), r = m % 60, pl = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'); return (ap ? 'about ' : '') + (h ? pl(h, 'hour') + (r ? ' ' + pl(r, 'minute') : '') : pl(m, 'minute')); };
const epSeries = ff => EPISODES.filter(e => !!e.ff === !!ff);
// who the shelf belongs to: every finished chapter counts one, every finished episode three more, five of them make a level (as in the library)
function epHead(host) {
  const E = EP(), h = document.getElementById(host); h.innerHTML = '';
  for (const ff of [false, true]) {
    const L = epSeries(ff), b = document.createElement('button'), on = !!E.ff === ff; b.type = 'button'; b.className = 'btn small' + (on ? ' on' : ''); b.textContent = (ff ? 'FlameFrags' : 'Wemmbu') + ', ' + L.length + ' episodes'; b.setAttribute('aria-pressed', on);
    b.onclick = () => { SFX.play('click', { vol: 0.5 }); if (on) return; const to = L.find(e => epOpen(e) && !epFull(e)) || L[0]; selectEpisode(to.id); if (overlayOpen('chapters')) buildChapters(); if (G.mode === 'menu') enterMenu(); const n = document.querySelector('#' + host + ' .on'); if (n) n.focus(); }; h.appendChild(b);
    if (on) { const full = L.filter(epFull).length, p = L.reduce((a, e) => a + epDone(e), 0) + 3 * full, s = document.createElement('span'); s.className = 'lv'; s.textContent = 'Level ' + (1 + Math.floor(p / 5)) + '. ' + full + ' of ' + L.length + ' episodes finished'; h._lv = s; }
  }
  h.appendChild(h._lv);
}
function epInfo() {
  const E = EP(), h = document.getElementById('epInfo'), I = EP_INFO[E.id], v = ((window.__A || {}).eps || {})[E.id] || {}; h.innerHTML = '';
  const add = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; e.textContent = x; h.appendChild(e); return e; };
  add('b', '', (epSeries(E.ff).indexOf(E) + 1) + '. ' + E.title); if (I.what) add('p', '', I.what);
  const q = ['Released ' + (epDay(v.date) || I.date)]; if (v.s) q.push('the video lasts ' + epLength(v.s, v.ap)); if (v.v) q.push('watched ' + epMillions(v.v) + ' times' + (v.l ? ' and liked by ' + epAbout(v.l) + ' people' : '') + ' (as listed on ' + epDay(v.asOf) + ')');
  add('p', 'i2', q.join('; ') + '.'); const r = []; if (v.w && v.w.length) r.push('With ' + v.w.join(', ') + '.'); if (v.dw) r.push('To play: ' + v.dw.toLowerCase() + ', about ' + v.m + ' minutes the first time.'); if (v.now) r.push('The video is now called “' + v.now + '”.'); if (r.length) add('p', 'i2', r.join(' '));
  if (v.yt) { const p = add('p', 'i2', ''), a = document.createElement('a'); a.className = 'yt'; a.href = 'https://youtu.be/' + v.yt; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Watch the video on YouTube'; p.appendChild(a); }
}
// a card's picture is only fetched when the card comes into view
const cardSeen = 'IntersectionObserver' in window ? new IntersectionObserver(L => { for (const q of L) if (q.isIntersecting) { q.target.classList.add('in'); cardSeen.unobserve(q.target); } }, { rootMargin: '200px' }) : null;
function showEpisodeText() {
  const E = EP(); document.documentElement.setAttribute('data-ep', E.id); drawCredits();
  const shelf = document.getElementById('epPick'); shelf.innerHTML = ''; if (cardSeen) cardSeen.disconnect();
  epSeries(E.ff).forEach((e, i) => {
    const b = document.createElement('button'), n = epDone(e), I = EP_INFO[e.id]; const lk = !epOpen(e); b.className = 'ep' + (e === E ? ' on' : '') + (lk ? ' lk' : ''); if (lk) b.setAttribute('aria-disabled', 'true'); b.dataset.act = 'episode'; b.dataset.ep = e.id; b.setAttribute('aria-pressed', e === E);
    b.innerHTML = `<span class="nm">${e.title}</span><span class="dt">Episode ${i + 1}, ${I.date}. ${lk ? 'Locked. Finish ' + epBefore(e).tab + ' first' : n ? n + ' of ' + e.list.length + ' chapters done' : e.list.length + ' chapters'}</span>`; b.appendChild(xpBar(n / e.list.length)); shelf.appendChild(b); if (cardSeen) cardSeen.observe(b); else b.classList.add('in');
  });
  { const on = shelf.querySelector('.ep.on'); if (on && shelf.scrollWidth > shelf.clientWidth + 4) shelf.scrollLeft = Math.max(0, on.offsetLeft - (shelf.clientWidth - on.offsetWidth) / 2); shelfEdges(); }
  epHead('epHead'); epHead('epHead2'); epInfo();
  for (const [host, L] of [['epTabs', epSeries(E.ff)], ['epTabs2', EPISODES]]) { const h = document.getElementById(host); h.innerHTML = ''; L.forEach((e, i) => { const b = document.createElement('button'); const lk = !epOpen(e); b.className = 'btn small' + (e === E ? ' on' : '') + (lk ? ' lk' : ''); if (lk) b.setAttribute('aria-disabled', 'true'); b.dataset.act = 'episode'; b.dataset.ep = e.id; b.setAttribute('aria-pressed', e === E); b.textContent = host === 'epTabs' ? i + 1 : e.tab; b.setAttribute('aria-label', (host === 'epTabs' ? 'Episode ' + (i + 1) : e.tab) + ': ' + e.title + (lk ? ', locked' : '')); b.title = lk ? epLockText(e) : e.title; h.appendChild(b); }); }
  document.querySelectorAll('#credits [data-ep], #ending [data-ep]').forEach(d => { if (d.tagName === 'DIV') d.style.display = d.dataset.ep === E.id ? '' : 'none'; });
  document.getElementById('epWhat').textContent = EP_INFO[E.id].what; drawLogo();
}

// ---------- chapters: an advancement path. Gold frame: finished. Grey: open. Dark: still locked ----------
let chSel = null, chSelEp = '';
function buildChapters() {
  const seg = document.getElementById('diffSeg'); seg.innerHTML = '';
  for (const k of Object.keys(DIFF)) { const b = document.createElement('button'); b.textContent = DIFF[k].name; if (G.settings.diff === k) b.className = 'on'; b.setAttribute('aria-pressed', G.settings.diff === k); b.onclick = () => { G.settings.diff = k; persist(); SFX.play('click', { vol: 0.5 }); buildChapters(); }; seg.appendChild(b); }
  document.getElementById('diffHint').textContent = DIFF[G.settings.diff].hint;
  const open = i => i + 1 <= prog().unlocked, n = CHAPTERS.length, next = Math.max(0, Math.min(n, prog().unlocked) - 1);
  if (chSel == null || chSelEp !== EP().id || chSel >= n) { chSel = next; chSelEp = EP().id; }
  const host = document.getElementById('chapList'); host.innerHTML = '';
  const u = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) || 2, S = 26 * u, w = host.clientWidth || 520, pad = 13 * u, cols = clamp(Math.floor((w - pad * 2 + 14 * u) / (S + 14 * u)), 3, 7), gx = (w - pad * 2 - cols * S) / (cols - 1), gy = 17 * u, rows = Math.ceil(n / cols);
  host.style.height = pad * 2 + rows * S + (rows - 1) * gy + 6 * u + 'px';
  const pos = i => { const r = Math.floor(i / cols), k = i % cols; return [pad + (r % 2 ? cols - 1 - k : k) * (S + gx), pad + r * (S + gy)]; };
  for (let i = 0; i + 1 < n; i++) { const [x0, y0] = pos(i), [x1, y1] = pos(i + 1), l = document.createElement('div'); l.className = 'ln' + (open(i + 1) ? '' : ' no'); if (y0 === y1) l.style.cssText = `left:${Math.min(x0, x1) + S / 2}px;top:${y0 + S / 2 - u / 2}px;width:${Math.abs(x1 - x0)}px;height:${u}px`; else l.style.cssText = `left:${x0 + S / 2 - u / 2}px;top:${y0 + S / 2}px;width:${u}px;height:${y1 - y0}px`; host.appendChild(l); }
  CHAPTERS.forEach((C, i) => {
    const [x, y] = pos(i), b = document.createElement('button'), done = G.save.done[C.id]; b.className = 'node' + (open(i) ? '' : ' no') + (i === chSel ? ' on' : ''); b.style.left = x + 'px'; b.style.top = y + 'px'; b.dataset.i = i; b.setAttribute('aria-label', `Chapter ${i + 1}: ${C.title}${done ? ', finished' : open(i) ? '' : ', locked'}`);
    const cv = document.createElement('canvas'); cv.width = cv.height = 52; iconTo(cv, 'g:adv_' + (CH_BIG[C.id] ? 'challenge' : 'task') + (done ? '_obtained' : '_unobtained'), 0, 0, 52); iconTo(cv, CH_ICON[C.id] || 'i:paper', 10, 10, 32);
    b.innerHTML = '<span class="ring"></span>'; b.prepend(cv); const nn = document.createElement('span'); nn.className = 'num'; nn.textContent = i + 1; b.appendChild(nn);
    const pickIt = () => { if (chSel === i) return; chSel = i; host.querySelectorAll('.node').forEach(q => q.classList.toggle('on', +q.dataset.i === i)); chapterPage(i, open(i)); };
    b.onclick = () => { SFX.play('click', { vol: 0.4 }); pickIt(); }; b.onfocus = () => { if (b.matches(':focus-visible')) pickIt(); }; b.ondblclick = () => { if (open(i)) { G.lastKind = 'story'; startPart(i, 0); } };
    host.appendChild(b);
  });
  chapterPage(chSel, open(chSel));
}
function chapterPage(i, open) {
  const C = CHAPTERS[i], h = document.getElementById('chapInfo'), done = G.save.done[C.id]; h.innerHTML = '';
  const add = (t, cls, txt) => { const e = document.createElement(t); if (cls) e.className = cls; e.textContent = txt; h.appendChild(e); return e; };
  add('p', 'k', 'Chapter ' + (i + 1)); add('h3', '', C.title); add('p', '', open ? C.desc : 'Finish chapter ' + i + ' first.'); add('p', 'st' + (done ? ' done' : ''), done ? 'Finished' : open ? 'Not finished yet' : 'Locked');
  if (!open) return; const go = j => { SFX.play('click', { vol: 0.5 }); G.lastKind = 'story'; startPart(i, j); };
  const play = add('button', 'btn primary', done ? 'Play again' : 'Play'); play.style.minHeight = '50px'; play.onclick = () => go(0);
  if (C.parts.length > 1) { const row = add('div', 'parts', ''); const s = document.createElement('span'); s.className = 'st'; s.textContent = 'Or start at'; row.appendChild(s); C.parts.forEach((_, j) => { const b = document.createElement('button'); b.className = 'btn small'; b.textContent = 'Part ' + (j + 1); b.onclick = () => go(j); row.appendChild(b); }); }
}

// ---------- how to play ----------
function buildHow() {
  for (const [c, a] of [['kWeb', 'web'], ['kBox', 'box'], ['kOrb', 'orbital'], ['kXp', 'xp'], ['kWind', 'wind'], ['kLunge', 'lunge']]) document.querySelectorAll('.' + c).forEach(k => { k.textContent = keyName(G.keys[a]); });
  document.querySelectorAll('#how canvas[data-ico]').forEach(cv => { cv.width = cv.height = 44; cv.getContext('2d').clearRect(0, 0, 44, 44); iconTo(cv, cv.dataset.ico, 6, 6, 32); });
  const G_ = [['Move', ['left', 'right', 'jump', 'wind', 'rocket']], ['Fight', ['use', 's1', 's2', 'lunge', 'web', 'orbital']], ['Survive', ['eat', 'xp', 'box', 'vpearl', 'apearl', 'fpearl']]];
  document.getElementById('howKeys').innerHTML = G_.map(([t, L]) => `<tr><td class="g" colspan="2">${t}</td></tr>` + L.map(a => `<tr><td>${ACTION_LABEL[a]}</td><td><kbd>${keyName(G.keys[a])}</kbd>${KEYS_ALT[a] ? ' or <kbd>' + keyName(KEYS_ALT[a]) + '</kbd>' : ''}${a === 'use' ? ' or left click' : ''}</td></tr>`).join('')).join('') +
    '<tr><td class="g" colspan="2">Everything else</td></tr><tr><td>Next line of dialogue</td><td><kbd>Enter</kbd> or click</td></tr><tr><td>Pause</td><td><kbd>Esc</kbd> or <kbd>P</kbd></td></tr>';
}

// ---------- boxes on the canvas, drawn like item tooltips ----------
function hudBox(x, y, w, h, a) {
  const g = R.g, u = Math.max(1, Math.round(R.hs * 0.8)), [t1, t2] = epCol().col; x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  g.fillStyle = `rgba(16,7,19,${a == null ? 0.86 : a})`; g.fillRect(x, y - u, w, h + 2 * u); g.fillRect(x - u, y, u, h); g.fillRect(x + w, y, u, h);
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, t1); gr.addColorStop(1, t2); g.fillStyle = gr; g.fillRect(x, y, w, u); g.fillRect(x, y + h - u, w, u); g.fillRect(x, y, u, h); g.fillRect(x + w - u, y, u, h);
}
function bossBar(name, f, cx, y, h, col) {
  const g = R.g, w = Math.round(Math.min(182 * h * 0.95, R.W * 0.52)), bh = Math.round(w / 182 * 5), x = Math.round(cx - w / 2); g.font = hudFont(8 * h); g.textAlign = 'center'; hudText(name, cx, y + 7 * h, '#fff'); const by = Math.round(y + 10 * h); f = clamp(f, 0, 1);
  spr('g:boss_' + col + '_background', x, by, w, bh); const m = R.map['g:boss_' + col + '_progress']; if (m && f > 0) g.drawImage(R.atlas, m[0], m[1], m[2] * f, m[3], x, by, w * f, bh); return 12 * h + bh;
}
