# Research notes for the FlameFrags episodes
Player character: FlameFrags. "Mace only when he has it. Fun, accurate, playable." (the user). Same quality as the Wemmbu episodes (see RESEARCH.md for how earlier ones were researched, ROADMAP.md, and
src/*_chapters*.js for how a finished episode looks; the engine: sword, axe, mace, spear, bow, pearls, wind charges, webs, elytra, potions, golden apples, totems, orbital strikes, stealth, puzzles, boats, horses, building).
Transcripts, cleaned, with a time mark about every 30 s: flame/t/NN.txt (automatic captions, no speaker names, names often misheard).
## One file per video: flame/research/NN.md, with these headings
1. **Video**: number, title, date, link, length.
2. **What happens**: the plot in order with time marks, complete (all main events; who does what to whom, why, how it ends). 25 to 60 lines, more for the long ones.
3. **People**: everybody who appears or speaks: exact player name, role, side, gear and look in this video, how they talk. Say how you know who is speaking (context, wiki, self-introduction). List misheard names -> right names.
4. **FlameFrags's gear, scene by scene**: armor (material, trims), weapons, MACE: yes or no with the time he gets or loses it, elytra, shield, potions, special items. This matters a lot.
5. **Places**: every place with what it looks like: blocks, colours, shape, size, surroundings, time of day, weather. Name the reference picture for each (see below). Say clearly when no picture exists.
6. **Skins**: for every named person which skin fits the date: reuse a file in assets/skins when it is right (name it, check the date in RESEARCH.md), otherwise the source (LabyMod public API skin history, Mojang, wiki portrait) with the hash, and download it to flame/ref/skins/.
7. **Chapter plan**: 5 to 14 chapters (each 1 to 3 parts) that follow the video in order, each part: what the player does (varied: fights, chases, stealth, building, puzzles, flights, talks, traps, escapes), who is there, goal, danger, the two or three best real lines with the speaker, gear at that moment, and one idea that makes it fun. No filler. Keep the real order and the real outcome.
8. **Best quotes** (exact words from the transcript, with speaker and time; fix only obvious caption errors).
9. **Unsure**: what could not be verified.
## Sources that worked before
- Wiki: https://unstable-universe.fandom.com/api.php (MediaWiki API: prop=revisions for page text, list=allimages; user agent as in HELPERS.md). /tmp/wk/all.json is the full list of its 1932 images (name, url, width, height). 261 pictures are already in /tmp/wk/img, episode page texts in /tmp/wk/pages.json.
- Public preview frames of each video: https://i.ytimg.com/vi/<id>/maxresdefault.jpg, maxres1.jpg, maxres2.jpg, maxres3.jpg (at about 25, 50, 75 percent). LOOK at them with the Read tool.
- YouTube watch pages answer with a captcha: do not use them.
- Save useful pictures to flame/ref/NN/ with telling names and list them in the notes with one line on what they show. Make contact sheets (PIL) to look at many pictures at once.
