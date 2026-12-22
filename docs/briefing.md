# Briefing for parallel sessions

Read `CLAUDE.md` first. This file says who builds what, and the contracts between the parts.
State: 2026-12-20. **Code is English** (identifiers, file names, comments); **UI text is German**.

## How to work in parallel

1. Pick **one** workstream below that nobody has taken (check `git branch -r`).
2. Create your own worktree and branch off `dev`:
   ```bash
   git fetch origin
   git worktree add .worktrees/<branch> -b <branch> origin/dev
   cd .worktrees/<branch> && npm ci
   ```
3. Stay inside your workstream's files. If you need a change in someone else's file or in a contract
   below, make the smallest possible change and say so in the commit message.
4. Push your branch often. It deploys to `https://manuelkugelmann.github.io/Drago-Go/<branch>/`.
5. When a step is done and `npm test` + `npm run build` are green: rebase on `origin/dev`, then merge
   into `dev` (fast-forward or merge commit, never force-push `dev`). Never touch `main`.
6. Record decisions you had to make alone under "Open decisions" below, with your default.

## Workstreams

**This table on `origin/dev` is the only valid assignment.** Messages between sessions do not assign work.
Only the map session edits it; ask it for changes.

| Workstream | Owner (session) | Owns | Goal | State |
| --- | --- | --- | --- | --- |
| map, encounter, home, integration | map session (main tree, `dev`) | `src/map/`, `src/encounter/`, `src/home/`, `src/main.js`, `src/style.css`, `src/events.js`, `docs/`, `CLAUDE.md`, `README.md` | Map, dragons appearing, encounter with tasks, "Meine Drachen", wiring the screens together | working on dev, checked in desktop Chrome |
| dragon look (rig port) | done (f5c246) | `src/dragons/` | Animated Canvas rig: `dragonImage()` stills and `mountDragon()` live view | first version done |
| dragon look: HD | done (13115c) | `src/dragons/` | Painterly finish, two-tone palettes, compact marker pose; three.js spike decided against (2.5D rig stays, hybrid 3D body is proven and available if wanted) | done |
| qa | f5c246 | – | Second play-through of the dev deploy at 360x640 and 412x915: games clock/pairs/path, a base discovery, garden with the shared stars, cave from the base tunnel, goals board, about page; pictures in `devlog/review/qa2/` | first pass done; second pass in progress |
| mini-games: batch 2 | done (13115c, "techartist") | `src/games/clock/`, `src/games/pairs/`, `src/games/path/`, `src/base/toys.js` | "Uhrenturm", "Drachen-Paare", "Zahlenweg"; each game has a toy on the base ledge; decisions in `docs/minigames.md` | done; next for this session: dragons moving on their own in the base, keepsake shelf for the crystals |
| mini-games: batch 3 | done (13115c "techartist": `gems`; f5c246: `bridge`) | `src/games/gems/`, `src/games/bridge/` | "Drachensteine" – a learning match-three and the first midi game (4 boards, about 7–8 min); "Buchstaben-Brücke" – spelling for German, English, Italian | on dev; next: 5x5 word boards, sum-to-target goals, a definitions clue |
| mini-games: batch 4 | 13115c "techartist" (game) + f5c246 (sentence rows) | `src/games/sentence/`, `src/data/sentences.js` | "Satz-Baumeister" from the owner's idea pool (sentence builder): put word tiles in order – German word order (verb second, subordinate clause), English word order (questions, adverbs of frequency), Italian from its steps. Sentences are data with grade bands and a `source`; one right order per row or all right orders listed; 8 sentences a round, a wrong order only says try again; research established designs first (`devlog/research/`) | on dev (cf46e1a game, c23c979 rows: 76 German, 54 English, 53 Italian; German from grade 2, English from 5, Italian from 6); not yet seen on the deploy |
| subjects chosen at the start | f5c246 | `src/storage/` (grade entry), the place where a dragon's subject is resolved to tasks, `tests/` | Owner, 2026-12-20: after the grade the child says which subjects it learns – primary school 1–4 is fixed, languages and extras vary, not everyone learns Italian. Maths and German always on; English and Italian as switches with a default by grade (English from 3, Italian off); changeable where the grade is changed. A dragon of a subject that is switched off still appears and asks maths or German instead (as English and Italian dragons already do in grades 1–2); games offered follow the same rule. Stored as `subjects` on the device. Other subjects (music, an instrument) are not in the brief: list them under open decisions, do not build them | on dev (7611d1f, 14655cd); seen on the deploy by the map session: the panel and an Italian dragon asking German |
| dragon look: painterly | 13115c "techartist" | `src/dragons/` | Owner, 2026-12-20: "dragons more painterly and higher quality". Research first, then comparison sheets in `devlog/review/dragons/` (today's look next to each proposal, at marker size and at encounter size) before the rig is changed for all species; code-drawn stays the fallback | first sheets in `devlog/review/dragons/` (A soft volume, B brush, C gouache), research `devlog/research/painterly-rig.md`; next: A in the rig on branch `dragon-look`, two rig faults fixed, one bolder column; the owner chooses |
| encounter: comic scenes | map session (scene, bubbles) + art row (painted backdrops) | `src/encounter/`, `src/data/scenes.js` | Owner, 2026-12-20: interactions comic-like – speech bubbles, the animated dragon in front of a subtly animated painted background that matches the surroundings on the map (forest, water, meadow, town, hill …). Code-drawn layered backdrops first (they stay the fallback), painted ones from the art row later | on dev (d045135, f5c2174): scene layer, floating motes, speech bubble, painted meadow and village added; open: more comic (panels, the question as a bubble), the dragon standing on the ground of the picture |
| topics of the running school year | f5c246 | `src/storage/` (what is learned), `src/tasks/` (the filter), `src/data/` (a child-friendly name per task kind), `tests/` | Owner, 2026-12-20: "the most recent class level needs to be evaluated more finegrained by progress along the school year ... regularly ask, if this or that topic was learned and should be added (a small goodie for adding it). might later add an option to learn about unknown topics, but that needs more explanatory content". Build: everything from the grades below is asked as today; the task kinds that start in the child's own grade count as "not yet had" until the child says so. Every few days, and never in the middle of a task, one friendly question: "Habt ihr in der Schule schon … gehabt?" – "Ja" adds the topic and gives a small goodie (a berry or a star), "Noch nicht" asks again later; also a list under "Meine Klasse ändern" to switch topics on and off. Pure rule with tests (which kinds are open, which to ask next, when); stored on the device as `topics`; old saves keep everything they have (all topics of their grade count as had). A grade must never end up with too few tasks: keep the floors with the kinds from below. Learning unknown topics with explanations: open decision, not built | on dev (33732d5, cae06dc): three sorts of topic (a new kind of task, a larger number range, new items of a named kind), everything closed = the grade below, list "Was hattet ihr schon?" after grade and subjects, one question every 3 days at app start ("Noch nicht" rests 14 days), a berry once per topic, names in `src/data/topics.js`. Seen on a local server; the first-start flow also on the dev deploy. Drachen-Paare follows the closed maths topics (techartist, 7ee89a5); the other games build their own content by grade and stay as they are |
| AR: tame and pose | f5c246 after the topics row (or a session the owner names) | `src/ar/`, one switch in `src/encounter/` (map session wires it) | Owner, 2026-12-20: "Option for AR dragon taming and AR Dragon posing photos". Research first (`devlog/research/ar.md`): what a PWA in Android Chrome can do – camera picture behind the dragon (getUserMedia), WebXR hit-test for standing on a real floor, saving a photo. Build in steps, each an option that is off by default: (1) photo mode for an own dragon – the camera picture as backdrop, the live dragon on it, drag to place, pinch to size, a few poses, a shutter that saves the picture to the phone; (2) the same camera backdrop as an option in the encounter. Privacy: the camera picture never leaves the phone, nothing is uploaded, a photo is only saved when the child presses the shutter; the browser asks for the camera once and "Frag einen Erwachsenen" applies as for the location. Without a camera everything works as today | research done (`devlog/research/ar.md`): camera picture as backdrop via getUserMedia with the 2D rig on top, WebXR later; step 1 "Drachenfoto" in `src/ar/` with an entry in the Drachenbuch is being built; the about page already says what the camera is for |
| painted games and caves | 13115c "techartist" (games, base, book; after the dragon look) + f5c246 (adventure: soft wobbly shore and wall edges in code, standing things sorted against the dragon, a loader that uses a picture where a file exists) + art row | `src/games/` (shell and games), `src/base/`, `src/book/`; `src/adventure/` (f5c246) | Owner to the artist, 2026-12-20: "polish games and caves ... less blocky and boxy .. ideally all looks natural and painted. Map: balance detail and painterly style (reduced detail in backgrounds)". First step, cheap: the painted pictures that are on dev and unused go behind their screens (game-pyramid, game-compare, game-articles, game-ride in the game shell; book in the Drachenbuch), with the drawn look as fallback. Then per screen: rounded, organic shapes instead of boxes, painted textures from the art row where a flat panel stands today. The map part (calmer ground, detail kept for trees, markers and dragons) is the map session's | adventure (f5c246, 2fb6bcd, 6c538ca): cave theme painted – ground in layers with soft swinging outlines, walls with a front, standing things sorted with the dragon, the artist's cave pictures where they load, drawn level as fallback; island, forest and snow have soft outlines and painted trees and rocks but drawn ground until the artist's next batch; seen on a local server. Games, base, book (techartist): open. Map ground: open |
| map: three.js renderer | map session | new `src/map/tiles/` (tile store and queries), `src/map/view/` (what draws the map), `src/map/map.js`, `placeMarkers.js` | Owner, 2026-12-22, directly to the map session: "do it now: three js map rendering". Replaces the row "map: one billboard layer" (branch `map-3d` stays as reference, not merged). Earlier words of the owner that still hold: "all map objects except abstract google maps like markers on map fully integrated into map 3d scene."; "houses and other 3d objects and billboards in same renderer"; "ground mesh based on dtm / dsm heightmap"; "custom three js renderer and just use open streat map data to fill it". Slice 1: own tile store (same hosts as today, tiles only), ground, water, ways, houses with roofs, trees, small plants, dragons, places, player and reach ring in ONE depth-tested scene, behind `?map3d`; the MapLibre map stays the default and the fallback. Slice 2: height from the terrain tiles. three.js is for the map only: encounter, home and AR stay on `src/scene3d/` Mesh builders (areas, ways, houses; pure, tested) by f5c246 (merged). Owner on slice 1, same day: "3d map coming along nicely... more painterly, structured textures. billbord or blob trees"; "3d map based on real map data"; "make the map data credits small and 1 line at bottom."; "async, incrmental map building .."; "is there lod2 data available for better buildings ? can we make the viscary gymnasium building more recognizable ?". Slice 1 is on `dev` behind `?map3d` (`src/map/view/solid.js` + `solid/`, pure parts in `src/map/three/`): surfaces painted by code (`skin-worker.js`), facades in the colours the map knows, trees as billboards, the land fetched and built by a worker, the nearest first (`land-worker.js`, `land.js`); a dragon stands 24 m tall, tall houses are pressed down (`raised`), light by time of day with lit windows, signs at the edge for dragons out of sight. Real roof shapes (LoD2, Bavarian land survey, CC BY 4.0, CityGML in 2 km pieces of 20–100 MB) cannot be fetched by a phone: they are cut down on our side for chosen places, the school at the start place first. Slice 2, heights: from the same Mapterhorn tiles as the relief of the flat map, as a net of 45 m (`relief.js`) that every shader and the page look up, so nothing is built again when heights arrive late; the ground is cut into squares along that net (`squares.js`), and only squares in sight are drawn. Street names stand on small wooden signs in the scene (`signs.js`), at fixed places, the nearest 24. Underground buildings (no height known, ways run over them) are left out. Not tried on a phone yet | slices 1 and 2 done, nothing missing against the flat map, try-out; the owner decides when it becomes the default |
| home: painted parallax caverns and garden | artist session (branch `art`) | `src/base/` (scene layers), `src/garden/` | Owner to the artist, 2026-12-22: "do it now: nicer 2.5d , layered, parallaxing caves and garden / landscape". Layers with a depth each and one function that sets the camera (x, zoom); the landscape fills the screen. Budget: graphics memory not above today (home 480 MB at 360x780, 3x, eight dragons; measured with `devlog/tools/home.mjs`) | in work |
| home: the dragon comes to you | 13115c "techartist" (offered), layers from the artist | `src/base/` (what happens with the chosen dragon), new `src/base/wishes.js` | Owner, 2026-12-22: "draon interaction more integrated: dragons in cavern landscape. interacted dracon approaches camera while camera zooms in. feeding, playing, etc. in a small 2.5d scene . no full game selection. each drgon offers a few options what it wants to play. speech bubble like". The ledge with the toy shelf goes; a tapped dragon walks up while the camera zooms into its cavern; it speaks in a bubble with two or three wish bubbles (its need first, then one or two games of the day). Wishes are a pure rule with a test: the same all day, others tomorrow, every game comes up over a few days. More of the owner, same day: "larger caverns ... each cavern is a whole "world""; "the cavernpart seen in the base overview is just a tiny part of it ... parllax, zoome into depth, ..."; "Caverns more like "hollow world" or secluded valleys ... light from magic 'sun' ... might need 'ember' resource." A cavern's sun has a strength 0–1 in the code; whether ember becomes something to collect is not decided | first film of the nest valley made, waits for the owner |
| dragon bodies: rigged part sheets | 13115c "techartist" (skeleton, motion, list of parts) + art row (painting) + f5c246 (species data) | `src/dragons/`, `src/data/dragons.js` | Owner, 2026-12-22: "Check animations dragon references in references folder. Not only cute baby dragons."; "dragons usually 6 limbed: arms AND wings ... there might be winless and multiwinged and armless / legless variants... also centiped likes dragons, etc."; "multipart sprite sheets for more animation variety and freedom"; "skelettally rigged multi part sheeds with multiple views for each part"; "body+tail, head, arms, legs, wings as typical parts ? spineridge and horns/headdress as extra changeable /composesable/scaleable parts"; "multiple heads, palette colorable (2 or 3 palettable ranges per sprite)"; "sprite sheet testured SDF based dragons / meshes ? thinplate skeletal rigging of spritesheets?". A skeleton in 3D; every part painted in several views, the angle to the camera picks the view, bone depth gives the order. Body plan is a property of the species (six limbs is the rule). Growth in stages (small, young, grown) with their own proportions and motion, numbers from the owner's rig test (`References/dragogo-rigtest.html`). Order: placeholder parts drawn in code to count the views each part needs, then ONE species painted, then the owner's yes, then more | assigned |
| mini-games: gliding, building, ember | map session (three helpers) | `src/games/race/` (branch `game-race`), `src/games/builder/` (`game-builder`), `src/games/ember/` (`game-ember`), one line each in `games.js` | Owner, 2026-12-22: "some fun games, like bridge builder and a racing game (atari lotus style) with math or vocabulary gates"; "dragon gliding instead of race car"; "stream of ember fights stream of void. Powerups, multipliers, etc activatale via gates or redirecting flow from fighting void." The void is a sleepy grey mist that is tickled awake, nothing scary | all three done: `builder` ("Brückenbauer"), `race` ("Drachenflug"), `ember` ("Funkenfluss"). The first two need a picture of their own for list and end screen. No phone tried. Games in which only one answer may be right ask `src/tasks/oneRight.js` |
| offline base map of Bavaria | f5c246 (data and reader) + map session (when it is used, how it is drawn) | new `scripts/`, `src/map/offline/`, files under `public/` | Owner to f5c246, 2026-12-22: "store a coarse offline map baselayer for bavaria with low res basic roads and typed regions / landcover and heights that acts as fallback when not online". At most 3 MB in pieces, fetched once in the background; numbers and format before data | research |
| play-test faults of 2026-12-22 | map session (map, home) + f5c246 (games) | – | Done: swipes and "back" left the game, the map did not turn under a finger, basket without a function, cut text, unexplained ruler, feeding not seen (977d837); Buchstaben-Brücke with several right words (b81835e). Open: Drachensteine – swap and matches must be seen and explained, then a look through all games for the same two faults | in work |
| games and adventure on small phones | f5c246 | `src/games/` (all of it), `src/adventure/`, tests for both; not `src/base/`, `src/map/`, `src/style.css` | Target phones are 360x640 to 412x915 CSS px (row "Target phones"), plus 320x568 as the hard case and the phone's larger text setting (130 %). Every game from start to finish at these sizes, once all right and once all wrong, and every adventure place opened: nothing cut off or outside the screen, text at least 14 px, touch targets at least 48 px, no board that needs scrolling while a finger drags on it, no picture or loop running on behind an open game. Known: the 6x6 board of "Drachensteine" is 20 px too wide at 320x568; a "Drachenflug" with only wrong answers takes 85–98 s (gentle, but long – shorten it without punishing); the dragon of the start screen keeps moving behind a game on `?games`. What can be worked out without a page (a board's cell size for a given width) goes into a pure function with a test. New pictures only on the owner's word. Note for the devlog: what was played, at which size, what was wrong | open |
| dragons go exploring | f5c246 (rules, storage, growth, what the home says) + map session (the dragon on the map and the meeting) | `src/care/explore.js` + test, `src/care/growth.js`, the home line; `src/map/`, `src/encounter/` | Owner, 2026-12-20: "dragons wander of into outside world to be re-tamed. return themselves (never lost), but re-taming increases their stats / level" and "the dragons wander off to explore and learn". Build: now and then one of the child's own healthy dragons goes exploring for a few hours (at most one at a time, each at most once a day, never the only one that needs care). While it is away the home says so kindly ("… ist auf Entdeckungsreise und lernt etwas Neues"). On the map it waits somewhere near the child with a mark that it is theirs; meeting it is an encounter with tasks, and when they are solved it comes home at once and has learned something: extra experience towards its level and one more "Entdeckung" counted for it. If the child does not find it, it comes home by itself when the time is up – nothing is ever lost and nobody is blamed. Pure rules with tests (who goes, when, how long, what the return gives); where it waits is worked out from the child's place at that moment and never stored. Interface for the map: `awayNow(friends, records, now) -> [{ friend, until }]` and `cameBack(friendId, { found, now })` | assigned |
| mini-games: batch 5 | f5c246 | `src/games/ride/`, `src/games/lovers/`, one line in `src/games/games.js` | Owner, 2026-12-21: "all mentioned minigames implemented ? ridgeline rows with surfing / flying dragon ? match 3 / verliebte zahlen / ...". Ten games are built; about seventeen ideas of the pool in `docs/minigames.md` are not. (1) "Reihen-Rutsch": the dragon surfs the ridge itself and glides after a crest, as in the owner's prototype (it rides a sled today). (2) New: "Verliebte Zahlen" – two numbers that belong together because they make 10, later 20 and 100 (LehrplanPLUS GS Mathematik 1/2: Zahlzerlegung, Ergänzen); from grade 1, maths dragons; research the classroom format first. Then the next from the pool by the owner's word | on dev (8889e15, 43a62df, 544a0b6): the dragon surfs and glides; "Verliebte Zahlen" is the eleventh game. Seen on a local server at 360x640 and 320x568; the boards follow the closed range topic (4ea8549). Not played on the deploy, not seen on a phone |
| dragons: painted sprites and trait dragons | art row (concept and sheets) + 13115c "techartist" (how they move) + f5c246 (species data) | `public/art/dragons/`, `src/dragons/`, `src/data/dragons.js` | Owner, 2026-12-21: "improve dragon graphics, especially their faces ... maybe go more toward classic sprite sheets ? larger painted parts at different view angles smoothly blended and combined to whole? dragons with animal or plant traits ? badgeragon ? strawbagon ? foxagon ? (keep them dragonlike, but take inspiration form diveristy in animals and plants and minerals and .. technology ?)". Steps: (1) art: one concept sheet of trait dragons in the game's one look – clearly dragons, each with one borrowed trait (an animal, a plant, a mineral, a machine part), friendly faces with large readable eyes, our own designs only; the owner picks. (2) art + techartist: for ONE picked dragon a sprite set – the whole body painted at three view angles (side, three-quarter front, front), a face sheet (open, blink, happy, unsure, curious) and two or three poses; techartist shows it moving in the 3D encounter by blending between the views and swapping faces, beside today's drawn dragon, with the cost. (3) only then: how many species, how they differ (tint, parts, extras) and the data for them. Also the owner, same day: "varied elementals, too ... fire, light, lightning, poison, earth, etc.. metal, wood, plasma, chaos, order, ...many more" – today there are six kinds, tied to the land on the map (ice, desert, forest, water, fire, mountain). More elements are part of step 3: which ones, with names a primary-school child likes (nothing scary: poison and chaos need friendly faces and words), where each lives on the map, what each can do in the adventure, and a scene to meet it in. The concept sheet of step 1 should already show the range. The drawn rig stays the fallback and the source of every dragon that has no sheet yet | assigned – step 1 waits for the owner's word on the image runs |
| painted throughout: all placeholders | 13115c "techartist" (inventory, split) + art row + each owner of a screen | inventory in `devlog/research/placeholders.md` (local) | Owner, 2026-12-21: "painterly ,nice grpahics throughout whole game. work through all placeholders." First the inventory: every code-drawn or stand-in graphic per screen, what exists in `public/art/`, what is missing, ordered by how often a child sees it. Then a split by screen, written into this table. Every painted graphic keeps its code-drawn fallback. **Order** (by how often a child sees it): 1 interface kit – one painted sheet (plate, button, panel border, bubble, tag, star full/empty, berry, tick, cross, arrow, camera, compass, key, gem, crystal) that replaces every emoji and most CSS boxes; 2 map (basket in four fill steps, camp places, player marker, tiling ground textures); 3 home things and toys; 4 game pieces (one shared set) and the ride field; 5 encounter things for ice, fire, desert, water, mountain; 6 garden; 7 adventure (guardian, wish creature, Funkel, spot states, chooser); 8 backdrops for goals board, chooser, panels, About. **Split**: map session – map ground/basket/camp/marker, use of the kit in `style.css`, encounter bubble/stars/pad, panels, About, app icon (`scripts/gen-icons.mjs`); 13115c "techartist" – home, garden, book, nine games, goals board (`src/quests/`), 3D things, and the loader that gives every screen its icons from the one sheet with the drawn mark as fallback; f5c246 – adventure, chooser, ride, lovers; art row – paints what the lists ask for, by the owner's word on the runs | inventory done; kit sheet first |
| curriculum | 13115c "techartist" (engine, review) + f5c246 (content rows) | `src/tasks/`, `src/data/curriculum.js`, `src/data/tasks/`, `src/data/words.js` | Tasks by the Bavarian curriculum, grades 1–13. Language kinds are data in four shapes (gap, pick, sort, translate) with a grade band on items and a `source` on every kind; placements are looked up in LehrplanPLUS before a band is written (`devlog/research/task-audit.md`); a test holds a floor of distinct tasks per grade; the map session reruns a structural audit and a maths recompute after every band | all bands written: German 1–13, English 3–13, maths 1–13, Italian 3–13 (3–7 the game's own steps, 8–10 after the plan); every source names the plan page that was read (English 3/4: the binding word list is not on the page, single words are the game's choice); upper grades draw early words and spellings rarely (weights, no hard end); nothing open in code – unread by a teacher or a child |
| mini-games: framework + maths | done (13115c) | `src/games/games.js`, `src/games/shell.js`, `src/games/pyramid/`, `src/games/compare/` | Framework, Zahlenmauer and "Was ist mehr?" | done |
| mini-games: language | done (13115c) | `src/games/articles/` | "Wörter sortieren": articles / word kinds for German, translations for English and Italian | done |
| mini-games: maths match-3 | f5c246 "coder and architect" | a folder of its own in `src/games/`, one line in `src/games/games.js` | The owner's idea and prototype, see "Maths match-3" in `docs/minigames.md`: three touching stones that make a + b = c or a × b = c; rules pure with a test, number range by grade, nothing to lose | assigned 2026-12-22 |
| mini-games: times-table ride | done (f5c246) | `src/games/ride/` | "Reihen-Rutsch", port of the owner's runner prototype | done |
| growth + dragon book | done (f5c246) | `src/care/growth.js`, `src/book/` | Friends gain experience (task 10, game 15, feeding 3; at most 60 a day), levels 1–10, visible growth; "Drachenbuch" with all species | done |
| adventure | f5c246 ("coder and architect") | `src/adventure/`, `src/data/islands.js` | Levels as data with a theme: island "Insel der vier Steine", caves "Das Höhlenmeer", 'cavern' and "Die Kristallhalle", "Der Flüsterwald" and "Die Schneeinsel"; one secret crystal per level (`secret:found`), shown per species in the Drachenbuch; a played cave leaves a cave mouth at the camp (`cave:exit`) | six places, a level chooser, category abilities, the story "Die Sternenkarte" (`src/data/story.js`) and the finale "Der Sternengipfel" done; finale not yet played through in a browser. Next, owner 2026-12-22: "island adventure: not so top down, more diagonal perspective, 3d / 2.5d layered, parallaxing ... more like a painterly landscape. pentiment is a good reference"; "classic point and click adventures are another reference look". Staging only, our own pictures; two stills are made and wait for the owner |
| quests | done (f5c246) | `src/quests/`, `src/data/quests.js` | Three reachable daily goals, 2 stars + 2 berries each, a streak that only counts up; board at the camp | done |
| dragon garden | done (13115c) | `src/garden/`, `src/data/garden.js` | "Drachengarten": 23 steps in 5 areas, 230 stars, 2–3 looks per step | done |
| dragon base | done (13115c, "techartist") | `src/base/`, `src/home/`, `src/data/base.js` | 2.5D side-view home in a floating rock; caverns and passages are discovered with stars and tasks; `openHome()` | first version done |
| art | artist session | `public/art/`, `scripts/gen-art.mjs`, art rows in `CREDITS.md` | Painted backdrops and key art via Replicate (cheap models first: flux-2-klein-4b); no dragons, no text in pictures | in progress |
| care | done (13115c) | `src/care/` | Hunger/learning over time, feeding, tasks keep dragons healthy (pure rules + tests) | done |
| tasks | done (13115c) | `src/tasks/` | Arithmetic by grade + first German / English / Italian content | done |
| storage | done (13115c) | `src/storage/` | IndexedDB storage, grade entry | done |
| dragon data | done (f5c246) | `src/data/dragons.js` | Categories, species, subjects | first version done |

## Contracts

### Spawn (a dragon on the map) – produced by `src/map/spawn.js`

```js
{
  id: '17-69794-45466-482113-0', // unique and stable: zoom-x-y-timeslot-index
  lat: 48.15, lon: 11.59,        // WGS84
  seed: 2891336453,              // uint32; drives the individual look – same id => same seed
  roll: 0.4127,                  // 0..1; drives which species it is
  until: 1797724800000           // ms timestamp when it leaves the map
}
```

The map turns a spawn into a **dragon** by adding the species (from `src/data/dragons.js`):

```js
{ ...spawn, species: 'frostling', name: 'Frostling', category: 'ice', subject: 'math' }
```

A **friend** (befriended dragon, stored on the device) never contains a location. Its `seed` is not the
spawn's seed (that one is computed from the map tile) but `mixSeed(spawn.seed, salt)` with the day's salt; a
dragon on the map already carries the mixed seed, so its look does not change when it joins:

```js
{ id: '2891336453-1797724000000', species, name, category, subject, seed, since: 1797724000000 }
```

### Data – `src/data/dragons.js`

```js
export const SUBJECTS = { math: { name: 'Mathe' }, german: …, english: …, italian: … };
export const CATEGORIES = { ice: { name: 'Eisdrachen', color: '#8fd3ff' }, … };
export const SPECIES = [{ id: 'frostling', name: 'Frostling', category: 'ice', subject: 'math' }, …];
export function pickSpecies(roll, category) // -> entry of SPECIES; category optional (from map terrain)
```

The map's terrain lookup returns these category ids: `ice`, `desert`, `forest`, `water`, `mountain`
(never `fire` – fire dragons appear by chance only).

### Look – `src/dragons/sprite.js`

```js
export function dragonSvg(dragon, size) // -> SVG markup string, square, transparent background
```

Must be deterministic in `dragon.seed` and `dragon.species`, cheap (dozens on screen), no network.
Works for dragons and for friends (both have `seed`, `species`, `category`). Used for map markers.

```js
// src/dragons/canvas.js – the animated rig, for 96 px and up
export function dragonImage(dragon, size, options?)   // -> HTMLCanvasElement, deterministic still
export function mountDragon(container, dragon, options?) // -> { set(options), action('happy' | 'eat'), destroy() }
// options: { mood?: 'calm' | 'happy' | 'curious' | 'sleepy' | 'grumpy', growth?: 0..1 }
```

Only one live `mountDragon` at a time (encounter, or the card being fed); stills everywhere else.

### Encounter – `src/encounter/encounter.js`

```js
export function startEncounter(dragon, { first = false, scene = dragon.category } = {}) // -> Promise<{ joined: boolean }>
```

Opens a full-screen panel over the map, resolves when it closes. On `joined: true` the map stores the
friend and the dragon disappears from the map. `first`: the child's first friend (no ability line).
`scene`: an id from `src/data/scenes.js` – the map session passes the surroundings under the dragon
(`sceneFor` in `src/encounter/place.js`). The place is a stage with depth (`stage.js` on `src/scene3d/`): the
painting on floor and far wall, cards at real distances (`src/data/meetings.js`), the live dragon among them; the view
never turns, the eye moves a little with mouse, finger or tilt (`lean.js`). The dragon hides, hops about or runs off
to the back (`roam.js`, pure) and speaks in a bubble with wishes: a task, a berry, a game. Joining takes three solved
tasks (`progress.js`); berry and game are extras, and a wrong answer never sends it away. Without WebGL, on a slow
phone or with `flat` the painting hangs flat (`scene.js`) and the dragon stands with the child. QA scripts: a first run
from grade 3 has a second panel after the grade (`.subjects-done`); camp icons are `.camp-bar .camp-home` etc.;
the map cannot be dragged, only turned – walk in test mode by tapping; a first run from grade 2 has a third panel, the topics list (`.topics-panel .subjects-done`), and a later start can show one topic question before the map (`[data-answer="no"]`).

### Tasks – `src/tasks/tasks.js`

```js
export function newTask({ subject, grade, random }) // random: () => 0..1, injected for tests
// -> { question: '7 · 8', answer: '56', input: 'number' | 'choice', choices?: ['54', '56', '63'] }
export function check(task, input) // -> boolean
```

`grade` is the school grade 1–13 (number, numeric string, or missing → grade 1).
Arithmetic is generated, never copied from books or sites. Grade tables in `src/data/curriculum.js` (`MATHS_BY_GRADE`, `LANGUAGE_BY_GRADE`).
`input: 'number'`: whole number of at most 5 digits, typed on the pad; the question is a term and the panel adds ` = ?`.
`input: 'choice'`: exactly 3 `choices` and a complete question (language tasks, and maths that cannot be typed:
negative numbers, fractions, decimals, remainders, large numbers, answers with a unit).

### Storage – `src/storage/`

```js
// storage.js
export async function load(key, fallback)   // -> stored value or fallback
export async function save(key, value)      // value must be JSON-serialisable
export function update(key, fallback, change) // serialized read-change-write -> Promise<new value>;
                                              // use it for shared keys (friends, met, care), not load-then-save
// grade.js
export async function ensureGrade() // stored grade 1–13, or asks once ("Welche Klasse?") and saves
export async function askGrade()    // always asks (for a "change grade" button)
```

Keys in use: `friends` (array of friends), `grade`, `met` (`[{ id, until }]` – spawn ids that already
joined, pruned when they expire so no place stays stored), `care` (care records), `food` (number of berries,
see `src/care/food.js`), `bushes` (`{ [placeKey]: restsUntil }`, pruned after five minutes).
Further keys, each owned by its module: `growth` (experience per friend), `stars` (all stars ever earned),
`garden` (finished garden steps and looks), `base` (`{ done, dug }`: discovered caverns and passages),
`adventure` (progress per friend), `quests` (today's goals), `sound` (on/off),
`cave` (`{ friendId, level }`: the cave whose entrance stands at the camp).
`salt` (`{ day, value }`: a random string that stays on the device and is replaced every day; `met` and `bushes` hold only tags made with it by `src/map/tag.js`, never spawn ids or place keys, because those contain map coordinates),
`keepsakes` (`{ 'star-lantern': true }`: per child, set once when the adventure's finale is finished),
`walk` (a number: metres walked in total – never where; every 300 m pays one berry, `src/map/walk.js`).

### Care – `src/care/care.js`

```js
export function newRecord(friend)        // -> { fedAt, taskAt }
export function careState(record, now)   // -> { food: 0..1, learning: 0..1, mood: 'happy' | 'hungry' | 'curious' | 'sick' }
export function feed(record, now)        // -> new record
export function taskSolved(record, now)  // -> new record
```

Records live under the storage key `care` = `{ [friendId]: { fedAt, taskAt } }`; the `friends` array is untouched.

### Events – `src/events.js`

```js
emit('friend:new', friend)   on('friend:new', fn)
// also: 'keepsake:earned' { id: 'star-lantern' } (once, after it is stored), 'walk:stretch' { meters } (a full stretch was walked), 'cave:exit' { friendId, level }, 'quest:done' { id, stars, berries }, 'quests:changed' {},
//       'task:solved' { friendId | null }, 'game:won' { friendId, game }, 'dragon:fed' { friendId },
//       'berries:picked' { count }, 'island:done' { friendId }
```

## Open decisions (defaults in use until the owner rules)

| Topic | Default in use |
| --- | --- |
| Map library and tiles (decided by the owner, 2026-12-22) | "get rid of 2d map, focus on 3d map": own three.js scene (`src/map/view/`), OpenFreeMap tiles (free, no key, OSM data). MapLibre is gone. Where nothing can be drawn (no WebGL 2) the home, the garden and the goals stay reachable |
| How map data drives spawning | Position from a hash of map tile + time slot; 70 % of dragons take the category of the terrain under them (water, wood/park, sand, ice, rock) when there is one, the rest is chance |
| Categories | Eis, Wüste, Wald, Wasser, Feuer, Berg – first draft, only Eis and Wüste are from the brief |
| Species → subject | Draft table in `src/data/dragons.js`: every category has one species per subject |
| How close you must be | 60 m |
| Places of the real map | Points of interest become berry bushes (tap in reach: 1–3 berries, then the bush rests 5 minutes; feeding costs 1 berry; start 3, basket holds 20). Bus stops, stations and playgrounds are meeting points that attract 0–2 extra dragons each |
| Map look | Painted by code: storybook palette, brush textures, painted trees, tufts and flowers, two-slope roofs on small houses (flat above four levels), green garden plots with hedges around houses, cloud shadows / birds / butterflies / fireflies, light by time of day; shop/POI labels hidden. Real cadastral parcels are not in the map tiles (open Bavarian parcel data would be a separate overlay – not built) |
| Growth | Wild dragons are hatchlings (growth 0); friends grow with their level; the daily growth limit is 60 per dragon |
| Slow phones | The map watches its frame times and steps down twice at most: first no sky life and fewer trees, then no strolling, no new animated loops, no relief (`src/map/quality.js`). Never measured on a real phone |
| Sound | Code-made tones in one pentatonic scale (`src/sound.js`), played from the game events; on by default, switch on the start screen, stored under `sound`. No sound files yet |
| UI in the world | Owner 2026-12-20: "make ui integrated into the game world, not lame buttons". On the map the camp (dragon cave + garden gate) stands next to the player and replaces the bottom buttons; markers scale with the map |
| Garden stars | 1 per right answer, 3 per won game, 5 per new dragon, 1 per berry picking; stars are only ever added, the garden spends them |
| How long a dragon stays | 30 minutes per slot, staggered per tile |
| No GPS / permission denied | Owner, 2026-12-22: "if no location data: locate at viscardy gymnasium ffb". The game starts there by itself, the child walks by tapping the map, the location is still looked for and can be switched on by a button. At a desk a mouse click walks, too |
| Maths by grade | 1 plus/minus to 20; 2 to 100 + times tables; 3 to 1000 + table division; 4 + remainders, tens, round numbers to a million; 5 + negative numbers, powers; 6 fractions, decimals, percent; 7 linear equations; 8+ equations with signs, linear functions; 9–13 their own topics (roots, quadratics, logarithms, probability, derivatives, integrals, vectors). Topic order from LehrplanPLUS; the brief's core stays over half in grades 2–4 |
| Languages by grade | German: 1 articles; 2 + plural, word kinds, spelling; 3 + tenses; 4 cases; 5–8 grammar and foreign words; 9–13 terms, style devices, register, literary periods. English from grade 3 (words), grammar from 5 to 12 (Gymnasium order; a grammar row ends three grades after its start). Italian: the game's own steps from grade 3 (school starts it in grade 8 at the earliest), grammar after the plan from 8 to 10. Items carry grade bands, so older grades do not get primary rows. English/Italian dragons ask maths in grades 1–2 |
| Quantities, shapes, word problems | Grades 2–4 (`src/data/tasks/maths-1-4.js`, `src/tasks/maths-quantities.js`), a small share beside the brief's core: 2 €/ct, m/cm, clock and calendar, shapes, one-step word problems; 3 + the comma for € and m, km, mm, kg, g, l, ml, s; 4 + ½, ¼, ¾ of everyday measures. Answered by tapping; the wrong answers are typical mistakes. Grade 1 stays plus/minus: word problems have to be read first |
| Not covered | No written arithmetic, no drawing or measuring, no tables and charts, no quantities after grade 4 |
| Mini-games | Owner's idea pool in `docs/minigames.md`; a won round counts like a solved care task; first three games chosen by the map session, not by the owner |
| How many tasks until a dragon joins | 3 correct answers; wrong answers only mean "try again" |
| What "sick" means, and how fast | Food and learning each run down over 3 days; below half the dragon asks (hungry / curious); sick only when one is empty; never worse than sick; one feeding plus one solved task cures |
| Data per deployment | Each deploy path (release, dev, previews) has its own database, so a preview cannot overwrite the release player's dragons |
| Dragon look | Owner picked the animated "DraGoGo rig test" and asked (2026-12-20) for it to be matched more closely, or pushed further towards HD anime painterly |
| Category abilities in the adventure | One ability per category (`src/data/abilities.js`): ice freezes still water, fire melts an ice block, water finds a ford, forest rolls thicket aside, desert digs through sand, mountain pushes a boulder. Spots are optional (a shortcut or a dead end with 2 berries, never gems, never the only way – tested with a bot per category). The wrong dragon gets a hint which kind could help. A place finished by one dragon is open to all the child's dragons. **Open:** a shortcut currently also saves the tasks of what it bypasses – wanted, or should it only save walking? |
| Walking reward | One berry per 300 m walked (`src/map/walk.js`); only the total metres are stored. Distance and reward are the map session's defaults |
| Subjects a child learns | Asked after the grade from grade 3: Mathe and Deutsch always on, Englisch on by default from grade 3, Italienisch off by default; grades 1–2 are not asked and learn no foreign language. Changed by "Meine Klasse ändern" (pick the grade again). Stored as `subjects` |
| What a switched-off dragon asks | English off → maths, Italian off → German; the games offered follow; the card says "übt heute Deutsch mit dir" |
| Do switched-off dragons appear less often | No: every species appears as before |
| Music, an instrument and other extras as subjects | Not built – not in the brief; the owner named them on 2026-12-20 as things that vary between children |
| Latin, French or another language as a switch | Not built: the game has no tasks for them; only English and Italian are switches |
| Reach on the map | 60 m on foot, growing evenly with the speed to 220 m at 14 m/s (`src/map/reach.js`); the speed is smoothed from the fixes and only lives in memory. Berries for walking are still paid only up to 4.5 m/s |
| Map view | Always centred on the child: no panning. One finger turns and tilts (pitch 20–60°), a pinch or the wheel zooms around the child (`src/map/orbit.js`) |
| Scene behind a dragon | The surroundings on the map decide (forest, water, meadow, village, rock …), the dragon's home is the fallback (`src/encounter/place.js`, `src/data/scenes.js`); eight painted backdrops, a code-drawn sky and ground underneath |
| Satz-Baumeister | After the second wrong order the sentence is shown; 6 of 8 right within two tries win (a blind tapper must not win) |
| Topics of the running year: what a new child starts with | The list starts with nothing ticked: a fresh grade-2 child who taps "Fertig" gets plus and minus to 20 only, no times tables, until it says "Ja" (as specified). Alternative for the owner: everything ticked, the child unticks. Times tables are the core of the brief |
| Learning topics the child has not had | Not built – needs explanatory content (owner, 2026-12-20: "might later add an option") |
| Trees on the 3D map | Owner: "billbord or blob trees". Leaf trees near the eye are round (a painted trunk, clumps of the painted bush), firs, poplars and far trees are pictures. The map session's choice, open to the owner |
| Ground of the 3D map (owner, 2026-12-22) | "triangle arc fillers on road etxtures", "field texcture aligned with a field edge", "grass and rock/gravel texture a bit too large scale", "street pavement aligned with streets ?", "fields a bit darker and browner ? (not desert)", "flowing / animated water. animated trees", "bottom of trees not on roads or water", "grasses, bushes, flowers, vines", "bushes near houses. fade in details", "dtm / heightmap missing ?". Paving and water follow their way, a river its current (class river, the direction of its line); ploughed land is parted into fields; trees move to the edge of the road; small plants come up between 165 and 115 m |
| Hills of the 3D map | Measured heights (Mapterhorn). Gentle land is built up to 2.3 times as steep as it is and slopes are shaded, or nobody would see its hills; from 300 m of difference within 1.5 km on it is true to life (`src/map/three/relief.js`). The map session's choice |
| Street names (owner, 2026-12-22: "street labels float on streets ?", then "streetnames flat on street and aligned along street") | They lie flat on their street, follow its bend and are turned so that they read from left to right; a name that finds no room is written smaller or left out |
| Houses of the 3D map (owner, 2026-12-22) | "differing wall colors for buildings ?", "Churches should have church towers", "more facade and roof variation && detail... faked ambient occlusion, smudge and plant growth, ageing, accumulation in crevices, wear on edges, roof overhangs. fantasy, painted", "bottom slab for buildings. a bit of grass or paving near footprint ?", "flat roof textures aligned with building edge", "flat roofed buildings: add some turrets and crenellations", "make them small castles ;)" – in work |
| Far land of the 3D map (owner, 2026-12-22) | "far landscapea, forests and woods but performant ? tree or house cluster importer billboards or terrain height map including forest shapes and texture ?" – open |
| Meeting a dragon (owner, 2026-12-22) | "meeting a dragon should show the dragon in a 3d scene ( layered , parallaxing cards, fixed view dir, slight parallax panning when moving mouse). asking with a speech bubble for games or treats. maybe hiding or playing in 3d scene. may even flee. pokemon capture inspired." Three solved tasks still make it join; a dragon that runs off only goes farther back in the same scene and looks out from there. Techartist builds it, the artist paints the layers |
| Dragons on the map (owner, 2026-12-22) | "dragons walking around, turining (sprite sheet with different view / movement directions)": they walk and turn to where they go; more views are open |
| Church towers on the 3D map | Only where the map has one: a small square house at the wall of a church, of a height nobody told, is raised as its tower. Its height (1.5 x hall + 7 m) and, on a square, its roof are a guess. The map session's choice, open to the owner |
| Scale of the world in the 3D map scene | Everything in real metres; on a phone dragons 24 m, bushes 11 m, signposts 13 m (`src/map/three/scale.js`), so a dragon is as tall as a large tree; on tablets and desktops 16, 7 and 9 m (owner: "dragons too large and blurry in 3d on desktop"). The map session's choice, open to the owner |
| One look for everything (decided by the owner, 2026-12-20) | "unify style", "yes anime look": painted backgrounds in one hand, detail as sprites. Outlines carry depth: "soft things like clouds often have no outlines in anime ... also use outline strenght to separate background from foreground / important objects" – no lines on clouds, mist, glow, water and far things; thin lines on near background things; strong outlines only on sprites, markers, dragons and whatever the child should tap. Applies to pictures and to everything drawn by code (map, games, home, interface) |
| Scenes with dragons are real 3D (decided by the owner, 2026-12-21) | "playful dragons in 2.5d scenes... always work fully 3d, easier than layering." New scenes with a dragon in them are built on `src/scene3d/` (ground, things and dragon at real positions, depth-tested), not by stacking flat layers; the flat scene stays as the fallback. The encounter is the first (on dev behind `?scene3d`); the home and the map layer follow. Existing top-down screens (adventure levels) move only by an own briefing row |
| Tone (owner, 2026-12-22) | "playful dragons that like learning and playing learning games is a nice tone liked by the audience." Dragons ask for tasks and games because they enjoy them ("Ich möchte Zahlen stapeln!"), never as a duty or a price; every line a dragon says is written that way |
| All games on one page (owner, 2026-12-22: "dev mode lineup of all games") | `?games` (`src/dev/lineup.js`): every game for a class and subject, every adventure place; for developing only |
| Tablets and desktop (owner, 2026-12-22) | "game should also work on tablets and desktop": every screen is looked at in 768x1024, 1024x768 and 1440x900 with mouse and keyboard, besides the phones. Phones stay the first target. A playing field may keep the shape of a phone, centred, with a painting around it |
| Target phones (owner, 2026-12-22) | "mobile game m30 to s25": Samsung Galaxy M30 (slow graphics, 3–4 GB) to S25; both 360x780 CSS px at 3x. Looks may step down on the M30, playing may not |
