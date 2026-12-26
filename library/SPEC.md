# Interfaces of the library (main menu). Read PLAN.md first for the mood: calm, safe, unhurried, professional; nothing Minecraft-like in it (no pixel fonts, blocks, slot frames).
Everything ships inside ONE html file (esbuild bundles library/web/main.js as an IIFE). ES modules, no external requests at run time. Must run on iPad Safari 16+, phones, PC.

## A. library/web/pages.js : what is printed in the books (helper "pages")
The 3D scene (not yours) shows every page as a canvas texture on a real, bending page and turns clicks on the page into page coordinates.
```
export const PAGE = { W: 1400, H: 1867 };                     // one page, portrait; keep 120 px free at the inner edge (gutter), 90 elsewhere
export function createLibraryContent(api) -> {
  volumes: [ { id, title, subtitle, state:'open'|'sealed', spine:{...}, pages(): number } ... ],   // 'wemmbu', 'flamefrags', 'duels'
  drawPage(ctx, volumeId, index) -> regions[]                  // draws page `index` (0 = first right-hand page after the endpaper; odd = left page) and returns the clickable regions
  drawCover(ctx, volumeId, W, H, layer)                        // layer 'color' | 'foil' (white = foil) | 'height' (grey 128 = flat); front cover
  drawSpine(ctx, volumeId, W, H, layer)
  startPage(volumeId) -> index of the left page of the spread where the reader should continue
  act(region) -> { goto: index } | { redraw: [indexes] } | { play: {episode, chapter, part} } | { duel: cfg } | { link: url } | null
}
region = { x, y, w, h, act:'…', data:{…}, label:'text for screen readers and the hover hint', enabled:true }
drawPage may be called with hover: drawPage(ctx, id, index, { hover: regionIndex, press: bool }) and must redraw only what is needed for a soft, quiet highlight (ink underline, faint wash; no glow).
```
`api` (given by the game, mock it for your tests): `episodes(volumeId)` -> [{ id:'ep3', n:1, title, date, what, list:[{id,title,desc,parts:n}], open:bool, full:bool, done:n }], `isDone(chapterId)`, `unlocked(epId)`,
`difficulty()` / `setDifficulty(k)` with 'easy' | 'normal' | 'hard', `thumb(epId)` -> HTMLImageElement or canvas (the episode's picture, about 640x260), `portrait(volumeId)` -> canvas, `duels()` -> list, `lockText(epId)`, `stats()` -> { played seconds, wins ... } (may be empty).
### What a character's volume contains
1. Title page. 2. A character page: portrait, name, who they are, LEVEL with progress to the next (computed only from the saved progress; documented formula), chapters finished, episodes finished, time span of the videos, what they usually carry.
3. Contents: every episode as one line with number, title, date, difficulty mark, progress mark, lock; a click jumps there. 4. For every episode ONE SPREAD: left page = plate with the picture, title, a short text; "about the video": released, length, views and likes with the date of the count, people in it;
right page = level number, difficulty, chapters, estimated play time, progress, the play button ("Begin" / "Continue with chapter 3: …" / "Play again"), the list of chapters with their state (click = play from there; parts too), the difficulty choice (easy/normal/hard).
Locked episodes are printed lighter and say what to finish first. FlameFrags's volume is `sealed` until its episodes exist: it still has a title page and the contents with all 41 real titles, dates and lengths ("in preparation").
The duels volume: the existing duel setup (see src/g7_duels.js and #duels in src/template.html) as a ledger: opponents, gear, record, start.
### Look
Real book typography: Literata (OFL, variable, from the npm package @fontsource-variable/literata or Google Fonts; subset to Latin, woff2) for everything printed. Proper margins, baseline grid, real small figures, hanging punctuation where easy, one quiet accent ink per volume
(Wemmbu: deep aubergine; FlameFrags: burnt sienna/ember; duels: bottle green). Black is a warm near-black ink. Paper colour comes from the 3D material: draw on transparent/white and leave it out. Difficulty as a small engraved mark with a word, not stars or emoji. Must stay readable when the page is about 520 px high on a phone screen: body text at least 30 px in page units, buttons at least 84 px high.
Avoid the usual generated look: no all-caps tracked labels, no middle-dot meta lines, no cards, no arrows after button texts, no single accented word in a headline.
### Data
library/web/videos.json: for all 50 Wemmbu episodes in the game (ids in EP_INFO / EP_ORDER in src/g7zzz_menu.js; video ids in /mnt/user-data/uploads/0799ed38-WEMMBU-ALL-TRANSCRIPTS.txt and RESEARCH.md) and the 41 FlameFrags videos (flame/t/NN.txt): { id, yt, title, date, seconds, views, likes, asOf }.
Sources: YouTube's official oEmbed; for views and likes the public Return YouTube Dislike API (returnyoutubedislikeapi.com/votes?videoId=…, gentle: 1 per second); for the length the public SponsorBlock API (sponsor.ajay.app/api/skipSegments?videoID=… field videoDuration) or the last time mark in flame/t. YouTube watch pages show a captcha: do not use them. Unknown stays null and is simply not printed.
Difficulty and play time: derive them from the game itself, not by feeling: count per episode what the chapters contain (number of parts, boss fights, enemies and their tiers, whether the player has a mace/armor, flights, stealth) from src/*_chapters*.js, define a simple documented formula, map it to five words (for example Gentle, Steady, Demanding, Hard, Relentless), and write the table to library/web/levels.json. Sanity-check the result against the texts.

## B. library/web/panels.js + library/web/panels.css (helper "pages")
DOM layer above the 3D scene, in the same calm hand. `createPanels(api) -> { root, open(id), close(), onChange, setHint(text), setBusy(f), destroy }`
- A very quiet strip in a corner: Sound on/off, Weather and light, Settings, Help. No panel ever opens by itself. Fades away after some seconds without movement, comes back on movement or focus.
- "Weather and light": weather clear / light rain / steady rain / mist / snow; time of day (slider from early morning to night, default late afternoon), sunlight, lamps (table, ceiling, reading corner: on/off + brightness), warmth, sound levels (rain, birds, room), movement (full / reduced), "Back to late afternoon". Emits the state object below at every change; the game saves it.
  state = { weather:'drizzle', hour:17.2, sun:1, lamps:{table:1,ceiling:.6,corner:1}, warmth:0, vol:{master:.8,rain:.5,birds:.35,room:.4}, motion:'full', sound:true }
- The existing dialogs of the game when opened from the library: settings, keybinds, how to play, about, duels. Their markup and logic stay (src/template.html, src/g8_ui.js: do not edit); deliver `library/web/panels.css` that restyles them under `body.lib` into calm paper-like panels with Literata, good contrast, 44 px touch targets, focus rings, and works from 360 px width to desktop.
- A loading screen (CSS only, before the 3D is ready): the same warm quiet mood, a thin progress line, no spinner.
- Everything reachable by keyboard and screen reader: a visually hidden but focusable list mirrors the regions of the open spread.
Test page: library/test/pages.html (mock api) + screenshots with playwright (see below) of many pages and panels at 1280x800, 1024x768 (iPad), 844x390, 390x844. LOOK at your screenshots and refine until it could be printed.

## C. library/web/sound.js (helper "sound")
`export function createLibrarySound() -> { unlock(), play(name, {vol, pan, rate}), ambience(state), setMuted(b), suspend(), resume(), ready: Promise }` with WebAudio. `ambience(state)` gets the state object above and cross-fades slowly (2 to 6 s).
- One-shots, each with several natural variants, chosen at random with slight pitch and level changes: bookTouch (a fingertip on a spine, barely there), bookSlideOut (soft wooden whisper), bookSlideIn, bookPutDown, bookOpen, bookClose, pageTurn (at least 4), pageSettle, lampOn, lampOff, doorSlide (about 1.4 s, glass in a wooden rail), doorClose (soft seal), ladderRoll (loopable or 1.2 s), cup, chairLeather, curtain, footstep (soft on boards), uiSoft (a barely audible felt tap).
- Beds, seamless loops: room tone (warm, very quiet, a hint of a large wooden room), light rain on glass, steady rain, wind in leaves, distant birds (sparse single songs scattered in time and space with long pauses, not a loop that repeats audibly; only by day and in clear or drizzle), snow hush, evening (very faint crickets, optional).
- Sources: CC0 or public-domain recordings (Kenney "RPG Audio" has real book and door sounds under CC0; the US National Park Service sound gallery is public domain; other clearly CC0 collections), cut, cleaned, levelled with ffmpeg; or carefully synthesised where that sounds better. No Minecraft sounds. Everything in one soft acoustic: a small shared convolution or feedback reverb of a wooden room.
- Budget: at most 900 KB in total as mono/stereo mp3 or m4a (must decode in Safari), delivered as files in library/web/audio/ and an index the bundle can import as data URIs (library/web/audio.js).
- library/CREDITS.md: every source with its licence and link. library/test/sound.html to try everything; check levels (LUFS of beds about -45 to -38, one-shots peaking around -18 to -12 dBFS), no clicks at loop points, and describe honestly what you could and could not judge without ears (use spectrograms and measurements).

## Playwright
Chromium and playwright are installed for node: `const { chromium } = require('playwright')` from any directory. Close the browser at the end of each script.

## D. Added on 25 Dec: lecterns and the shelves of people and places
User: "I need multiple shelves, like main lecterns for the protagonists' books, the others for info and images and history of side characters, such as their allies, wealth, status, etc., in books in shelves."
- LECTERNS: one per playable character (Wemmbu, FlameFrags). Their volumes are the ones of section A.
- GLASS BOOKCASE "People": one slim volume per side character, all in one matching binding; the name stands on the spine; three rows with small brass plates: Allies, Rivals, Others (relation to Wemmbu/FlameFrags; people who were both go to where they mostly stood).
- SHELF "Places and factions": the same for Capitol City, the LAW, the pirates, the Invisible Mafia, NULL, Cindercrest, Highwater and so on.
### Data (helper "people"): library/web/people.json
{ "people": [ { id, name, aliases:[], group:'ally'|'rival'|'other', tagline (one plain sentence), skin (file in assets/skins without .png, the best known look), skins:[{file, when}], colour (hex ink that suits them), status: {text, asOf}, 
  wealth: {level: 0..5 or null, word, text, facts:[…with episode]}, gear: [{what, when/episode}], sides: [{faction, from, to, role}], allies:[{id|name, why}], rivals:[{id|name, why}], history:[{date, episode ids or video title, text}], quotes:[{text, who, episode}], firstSeen, lastSeen, episodes:[game episode ids], sources:[…], unsure:[…] } ],
  "places": [ { id, name, kind:'city'|'base'|'faction'|'land'…, tagline, owner:[{who, from, to}], text (3 to 6 plain sentences), look (blocks and colours), history:[…], people:[ids], episodes:[…], world (name of the matching world in src/g6*_worlds*.js, for a picture), sources } ] }
Texts are written fresh in plain, warm English (not copied from the wiki; the wiki's text is CC BY-SA, name it as a source). Only facts with a source: the game's transcripts and notes, the wiki. Unknown stays null. No private information about the real people behind the characters: only the characters in the series.
### Pages (helper "pages"): volumes 'person:<id>' and 'place:<id>' with the same functions as in A (drawPage, regions, drawSpine for the matching binding, a plain cover). About 4 to 8 pages each: portrait plate (api.figure(skin) -> canvas with the full figure, front view, pixel art; frame it like a mounted plate) and name; at a glance (status, side, wealth as a quiet printed scale with its word and the reason, what they carry); allies and rivals (names are links to their volumes: { open:'person:…' });
history as a dated list; quotes; the episodes they are in (click: { openEpisode:'ep…' }). api.picture(world) -> canvas with a view of the place.
