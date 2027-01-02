# DraGo – working instructions

The game is called **DraGo** (owner, 2026-12-30). Repository, web address, folders and storage keys keep the older `Drago-Go` / `drago-go`: saves on the children's devices hang on them.

Location-based dragon learning game for children. Installable PWA for **Android phones (Chrome, portrait) first**;
it also works on tablets and desktops (any window shape, mouse and keyboard).
Static on GitHub Pages. Vite + plain JavaScript (ESM), no framework. Map: own three.js scene from OpenFreeMap tiles.

- Release: https://manuelkugelmann.github.io/Drago-Go/ (`main`)
- Dev: https://manuelkugelmann.github.io/Drago-Go/dev/ (`dev`)
- Any other branch: `https://manuelkugelmann.github.io/Drago-Go/<branch-slug>/`

## What the game is (the owner's brief – this is the authority)

- Like Pokémon Go in one respect only: while walking, **dragons appear on the map**, based on map data.
- Dragons are **not caught**. A dragon **comes along voluntarily when the child solves a task**
  (times tables; plus/minus up to 1000).
- Owned dragons must be kept healthy, Tamagotchi-style: **feed them and solve tasks**, or they get sick.
- **Dragon species want different subjects**: Maths, German, English, Italian.
- Dragons belong to **categories**, e.g. ice dragons, desert dragons.
- Every dragon looks different (style: the owner's "Super Lompi Land").
- Tasks follow the **Bavarian curriculum** (LehrplanPLUS: Grundschule, Mittelschule, Realschule, Gymnasium); adults learn along on two
  levels, basic and extended. On first start the player enters **a name (or none: then dragons say "du"), school type, class (Jahrgangsstufe) and languages** and gets
  matching tasks. No age is asked.

Not in the brief = not decided. Older brainstorm notes (monsters, duels, multiplayer)
are ideas only and lose against the brief. Open decisions are listed in [`docs/briefing.md`](docs/briefing.md).

## Rules

- **Code is English**: identifiers, file and directory names, comments, docs, commit messages.
- **UI text is German**, written for primary-school children: short, friendly, no jargon. German
  appears only in strings the player reads (labels, dragon names, questions).
- **Nintendo-level gentleness**: nothing scary, nothing dies; a wrong answer means "try again" and takes a
  little of the dragon's contentment, nothing else. How many answers make it content is never told as a goal. No shop, no currency for real money, no ads; the dragons' market trades only what was grown, found or earned with tasks.
- **Tasks first** (owner, 2026-12-27): three quarters of the time in the game belong to tasks. They come in runs (one sheet, the next by itself), maths answers
  are typed instead of picked, a wrong answer is explained, and berries are only had for tasks, never for walking or driving alone.
- **Offline**: after the first visit everything works without a network, with the map around Fürstenfeldbruck built in
  (`public/map/town.bin`, made by `scripts/area/pack.mjs`, and all its houses with their real roofs: `houses.bin`, made by `scripts/area/houses.mjs` after it). Whatever a screen needs is in the precache (`vite.config.js`). The location
  comes from GPS, offline too; only a device that has no location lets the child walk by tapping the map. In the hollow world, an invented land on the
  same map (`public/map/hollow.bin`), everybody walks by tapping; nothing there counts as walked, and nothing is fetched for it.
- **Privacy**: no accounts, no personal data, no free-text chat. Location is never stored, logged,
  sent to any server of ours, or put in URLs, tests or commits; the only thing that reveals the rough area is
  the download of map data for the surroundings (OpenFreeMap, Mapterhorn, Bavarian land survey tiles), and only outside the area
  whose map comes with the game.
  Never add a service that is sent the exact position (point lookups, geocoders); the weather is asked for at the same
  points all over Bavaria for everybody (`src/map/weather.js`). Progress lives on the device.
- **Public repo**: `References/` is local, git-ignored material for implementation tricks (read-only,
  never commit, never copy wholesale). In a worktree it is not present; read it at
  `C:\Projects\Drago-Go\References\`.
- Only free libraries/assets (open source, CC0/CC-BY). Record source + licence in `CREDITS.md`.
- **Things, not cards**: what is tapped is the thing itself in the picture; a puzzle board is a place in the world (stepping stones,
  temple floor, wall, page of a book), not a grid of keys on a panel.
- **Stable layout**: fixed sizes or percentages; nothing moves because a text or a value changed.
- **3D always means depth, layers and parallax**: things have their places in one world and are seen by one camera, near ones pass far ones.
  A thing (stone, board, sign) is either fully in that world or plainly flat; never a mix of perspectives.
- **Pages, not scrolling**: a list shows as many lines as fit and is turned like a page (`src/page-turn.js`).
- Every graphic has a code-drawn fallback; the game runs without image files.
- Content first as **data** in `src/data/`, not as special cases in code.
- Pure logic (no DOM, no `Math.random`, no `Date.now` inside) goes in its own module with a test in
  `tests/`. Tests run in the deploy; a red test blocks the deploy.
- Small files, one job per file, no dead code. Touch targets ≥ 48 px. Must work one-handed outdoors.

## Devlog and review material

- `devlog/` in the main tree (`C:ProjectsDrago-Godevlog`) is local only and git-ignored. Keep it up to date:
  `devlog/DEVLOG.md` gets an entry per working stretch (what changed, what was checked and how, what is open);
  screenshots and comparison sheets go to `devlog/review/<topic>/`, research reports to `devlog/research/`.
- Put review pictures there instead of a temp or scratchpad folder, and name the files in your reports.
- Nothing from `devlog/` is ever committed.

## Branches and deploy

- Work happens on `dev` or on a branch off `dev`. **Never push to `main`** – a merge to `main` is a
  release and only the owner decides that.
- Every push deploys its branch (see `.github/workflows/deploy.yml`). Check the result on the branch URL.
- Several Claude sessions work in parallel: read [`docs/briefing.md`](docs/briefing.md) first, take one
  workstream, stay inside its files.

## Layout

```
index.html              shell
src/main.js             start screen, opens the map
src/start/              the start screen's look, and menu.js: what can be changed behind its three dots (name, school and class, progress, languages, begin anew, outside of the release the pages for developing); the look: the hill in real depth, by season and hour, two paintings in one while one goes over into the next (between.js, painting.js; paintings in src/data/hills.js, the seasons cut by scripts/dress-hill.py, its way and its crest made uneven by scripts/bend-hill.py, a tiny blurred one until they are there: src/data/glimpseStart.js), the sign and the things in the grass
src/about.js            "Über das Spiel": what the game is, privacy, credits (data in src/data/credits.js)
src/back.js             the phone's back button closes what lies on top, instead of leaving the game
src/between.js          tasks in between: measures how much of the time goes into tasks and has a dragon ask some when it is less than three quarters (how much of every screen and game is
                        a task: src/data/share.js, the rules: src/tasks/share.js)
src/signpost.js         the way out of games and places: an arrow drawn with ink, always in the upper left corner (`.top-signs` in style.css: way out, one sign in the middle (`titleSign`): the bold name, lettered on the picture, with the stars on top, all else there is to say about the place or the dragon as rows (`.sign-row`) under it, beside it in a window wider than high); the light of the hour on all signs
src/update.js           new versions: the page loads itself anew as soon as no screen lies on top of it and nobody is touching it, and comes back where the child was
src/sw.js               the service worker: stores the whole game on the device, a few files at a time (several.js) and only while the page loads nothing itself, all or nothing; keeps the pieces of the map
src/greeter.js          which dragon greets the child on the start screen and asks the first questions
src/fit-words.js        words in a bubble of a fixed size: too long ones are written smaller
src/page-turn.js        lists as pages that are turned, by a button or a wiping finger
src/diary.js            fault diary on the device (shown in "Über das Spiel"), without places or names
src/sound.js            code-made tunes for game events (data in src/data/tunes.js)
src/dev/                pages for developing: ?games lists every mini-game and adventure place, ?dragons every dragon side by side, ?questions every question with its answers; menu.js: their small keys and the menu that folds away from the dragon
src/unpainted.js        a picture that does not arrive is hidden, so what the style sheet draws under it is seen instead of the mark of a broken one
src/style.css           global style + colour tokens
src/events.js           tiny event bus between modules
src/sunset.js           how dark it is just now, by the sun over the middle of Bavaria (map/three/sunlit.js, pure: 0 day .. 1 dusk .. 2 night, and blend(), which mixes what is written for the three): every picture takes its light from there; what goes by the clock, as bedtime and market hours, does not
src/fidelity.js         how much this device can show, in four steps; map, scenes and every game find their own
src/loop.js             a loop of pictures that sleeps while another screen covers it: every requestAnimationFrame costs the whole page, even if nothing is drawn
src/device.js           screen and graphics chip in two lines, for an adult who passes on how smoothly the game runs
src/data/               game content as data (categories, species, curriculum, words, levels, story, goals); sizes.js: how large every thing is beside a young dragon (1 metre), for all scenes; tasks/: what language and maths tasks are made of (rules.js: the rule behind a gap, said after a miss; turned.js: colours, days, months and numbers of a foreign language asked the other way round; counting.js: its number words in use: counting on, small sums, the time of day; sounds.js: what classes 1 and 2 hear in the word for a painted thing)
src/map/                map, location, dragon spawning, painted look, camp, places, walking reward,
                        tags for storage (tag.js), Bavaria outline (bavaria.js)
src/map/lands.js        the two lands on the map: outside, and the hollow world: eight valleys, one for every kind of dragon and one with a lake for all, joined by ways through the rock (data/hollowWorld.js, rims.js, valleys.js;
                        invented by scripts/area/invent.mjs + invent/: run it again when data/hollowWorld.js changes; found-valleys.js: which ones the child has come to, ids only); the great gates in the home lead from one
                        into the other, through the dark (src/kit/darkness.js)
src/map/view/           what draws the map: solid.js + solid/ (three.js, one 3D scene; workers fetch, build and paint it; shaders.js: compiled on the start screen already, so nothing that changes from day to day may stand in their text: the sun and the way of the shadows are uniforms); blank.js where nothing can be drawn
src/map/tiles/          map pieces: out of the map that comes with the game (area.js) or fetched, decode to metres, what lies under a point; house-rows.js: the surveyed houses put in the place of those on the map (their roofs: three/survey.js)
src/map/three/          the 3D map as numbers: ground, heights, light on the hills, houses, plants, the eye (pure, no three.js in here)
src/map/three/seasons.js   what the season does to all that grows on the real map: tones of meadows and leaves, bare trees in winter (view/solid/season.js: the same for the shaders, as a uniform; boughs.js: how a bare bough grows, out of its limb and that out of the trunk; twigs.js draws them into the sheet of plants); the hollow world has none
src/map/three/lanterns.js  the lamps of the streets, with a cone of light, stronger in fog (view/solid/lanterns.js draws them)
src/map/arrivals.js     a steady flow of dragons around the child: where few are left, the next one comes along after a while
src/map/doors.js        magic portals at some places of both lands, small crystals with motes of light until the child is near: which game or place of the adventure waits there today (data in src/data/doors.js, views by scripts/cut-behind.py);
                        enter-doors.js goes in and comes back
src/map/finds.js        stone, crystal, wood and grass to be found in the valleys of the hollow world, one piece for every right answer (find-places.js: as things on the map; which where: src/data/finds.js);
                        what grows in each valley: src/data/valleyPlants.js, cut by scripts/cut-valley-plants.py
src/map/works.js        what the dragons of a valley wish for: one large thing in each valley, built in steps out of what was gathered, with sums about it (work-places.js: as a thing on the map; what, where and for how much:
                        src/data/works.js, the sums by grade: src/data/workSums.js with workSumsStone.js, workSumsWind.js, workSumsUpper.js, src/tasks/workSums.js); the pictures: scripts/join-treehouse.py, cut-works.py, work_stages.py
src/map/wayside.js      signposts, gates and springs beside the ways of the hollow world, once in a valley and awake for a day after two or three right answers: a signpost shows the way to a valley not found yet and asks about the points
                        of the compass, a gate leads to the one of a valley far away, a spring gives water for the farm (wayside-places.js: as things on the map; where and what is said: src/data/wayside.js, sums: src/data/workSumsWays.js)
src/map/look.js         where the view looks by itself: along the child's way, or where the phone points (compass.js reads the sensor)
src/map/weather.js      the real weather as clouds, fog, rain, snow (watch-weather.js asks for it, downpour.js: drops and flakes, outdoors.js: tells it to the home, for its opening to the outside, in memory only; all other places lie inside the hollow world, without weather and seasons; only among its ice dragons snow lies, always)
src/dragons/            how a dragon looks: canvas.js + painted/ (painted sheets and their motion; painted/rig/: parts on bones, eyes that look), form/ (the same as 3D forms), rig/ and sprite.js as fallback; lively.js: the dragons of a scene are alive, each drawn anew only while something stirs in it and a few in one round (whose turn it is: rota.js; how many: src/data/dragonsAlive.js);
                        the colours its place throws back on it: src/data/surroundings.js, made by scripts/find-surroundings.py;
                        feel.js, touch.js: a finger that pokes, strokes or teases it (what it does then: src/data/dragonTouches.js; nothing is counted or earned with that)
src/ambient/            small things that move in painted backgrounds: stars, lantern light, fireflies, leaves, glints (which ones where: src/data/ambient.js)
src/scene3d/            scenes in real depth: camera, sheets and meshes (stage.js), paintings as bodies (body.js; wings carry one on to both sides: scripts/widen-rooms.py, shape-wings.py), ground, ways and stones (ground.js), what is green in a painting in another season (season.js, for meetings outside), what moves in a painting by itself, water, wind and clouds, by a small picture of where (living.js, src/data/living.js, made by scripts/living-places.py), the meadow hill of the first questions and the farm (hillside.js)
src/encounter/          meeting a dragon (tasks are asked here); backdrop.js hangs up the painted place (four meadows, three of them put together by scripts/build-meadows.py; which one: place.js); dressed.js: the flat picture of it with snow or in its season; written.js: the board and the pebbles an answer is written with, also for src/clear/
src/tasks/              task engine (by subject and grade); maths-*.js: every function they export is one kind of maths task (when it is asked: src/data/curriculum.js; its name and lesson: topics.js, lessons.js there; worked out a second time in tests/middle.mjs and linked.mjs); entry.js: what of a maths answer is typed (one number, two with "Rest", minus, comma); beside.js: which wrong numbers stand beside the right one where the same sum is picked on gates, so that it is the smallest, the middle one and the largest equally often; why.js: how an answer is worked out, said after a miss (in the languages `explained`, and `hinted` after the first miss: src/data/tasks/hints.js, never with the answer in it; help.js: the same for maths tasks without a drawing, out of their lesson); noun-why.js, word-why.js: what a word itself shows (article, plural, syllables; two nouns in one, word family, numbers); figures.js: the same steps as a drawing under those words (dots in the field of twenty, rows, jumps on the number line; shape-figures.js: shapes, angles, per cent, fractions; graph-figures.js: lines and parabolas; written-figures.js: equations line by line, rule of three, powers, derivatives, numbers one below the other; the *-drawing.js draw them, src/kit/figure.js hangs them up; `hint`: after the first miss it stands there as a help, with a "?" for the answer); a task with a `picture` asks about a painted thing (which ones: src/data/pictures.js, shown by src/kit/task-picture.js) and one with `seen` about something drawn (dots, rods, number line, clock, money, shapes: maths-seen.js; tally lists, charts, patterns, mirrors: maths-patterns.js; points, angles, shares, rows of matches for classes 5 to 8: maths-plane.js; squares laid, buildings of cubes, nets, larger and smaller: maths-space.js; box plots and graphs for classes 7 to 12: maths-curves.js; seen-drawing.js, src/kit/seen.js); both are only dealt to callers that pass `shown`;
                        reach.js: how far class 1 reckons just now, for sums drawn outside the engine (market, scales, building in the valleys, some games);
                        drawn.js: sums that stand as rows in the data; what classes 7 to 13 reckon at well, stove, station and till: src/data/olderSums.js, at the scales: scaleSums.js, at timetable and table: tableSums.js;
                        practice.js: the next task is then one of the same kind with the same rule behind it, the second time a tip out of its lesson comes with it (which one fits the question: src/data/tasks/tips.js), and that kind is asked more often until it works on another day; a sum missed in a game counts for it, too (event `task:missed`)
src/storage/            on-device storage; the questions before the map opens: name, school type, class, how far it has come (one page of maths in the order of the year, the date says where the class should be: progress-value.js; every topic by itself is asked from the menu), languages (asking.js: a dragon asks, things in the meadow are the answers;
                        meadow.js: the meadow in real depth, data in src/data/schoolway.js, in the season outside, as it lies between the start hill and the map: meadow-season.js);
                        shelf.js: the wall "Wer spielt?", a shelf with their dragons for every player on this device
src/unlock/             what a new child does not meet all at once: one thing after the other opens and a dragon shows it, by stars ever earned (data in src/data/unlocks.js; the chest and the photo by a dragon that is greeted, in an order of their own, so they hold nothing else up); nothing closes again, old saves have everything open
src/care/               keeping owned dragons healthy, growth, berries, how one is doing (pure rules); naming.js: composed names ("Blaufrostling"), every word of them true of the dragon
src/home/               entry to the home (openHome), keeper and task sheet (task.js: a run of tasks with a dragon, wherever one is asked; its words in src/data/taskWords.js)
src/clear/              clearing up: what lies about, how many right answers a piece takes, its question, what comes away (pure rules), the bubble and the purse; data in src/data/rubble.js; settle.js: a sum whose answer is laid down piece by piece (well, cooking)
src/base/               the home: hollow/ is the overview, one hollow world with an opening for every cavern (made by scripts/build-hollow.py, its wings to the left and right by scripts/build-wings.py, all three made one picture by scripts/join-wings.py, whose joints go in steps by scripts/stagger-joints.py, its relief made fit to be walked along by scripts/round-relief.py, its slopes for the light of the lanterns by scripts/shape-hollow.py; what shuts an opening until it is cleared is a fall of rock of its own whose stones are known one by one: scripts/shut-openings.py, src/data/heapStones.js;
                        fetched when they nearly come into sight; while its paintings are on the way a tiny blurred one stands there: src/data/glimpse.js, made by scripts/glimpse.py; the caverns have no seasons, only the openings that lead out show it: vista.js, src/season.js; whoever moves the picture walks along it, so near rock passes far rock: walkIn in window.js); world/ is a cavern from inside, several windows wide: moved with a finger, brought nearer with two (looking.js), helper.js: who helps in a cavern, one for all that is done there, never just gone; stroll.js: in kitchen and library a dragon walks where the child taps the floor (walk.js: round what stands there, pure), and near the window's edge a tap leads the view on, as in the main cavern, at the market and in the station (`edgeAt` in src/kit/pan.js);
                        with games that lie ready at one side and something out of nature a dragon asks about at the other (`toys`, `nature` in src/data/base.js, `aside` in src/data/worlds.js)
src/kit/                painted marks and buttons; appear.js: a screen comes into sight with its first picture; paintings larger than the window: pan.js, grip.js (moved and brought nearer by hand), net.js (on their own relief); nearer.js: the same for a place made of page elements (market, station); winter.js, snow.js, snowy.js: the light of winter and snow on the pictures that are there, for the places outside while snow lies there (snowy.js: on pictures that lie flat on a screen); grass.js: the blades of a tuft, words-at.js: where a dragon's words hang beside names that are to be read as well, and in a wide window near whoever speaks (both pure)
src/parallax/           painted layers that move at their own speed (home, garden)
src/book/               "Drachenbuch", after a medieval bestiary: a page for every land with its dragons, the unknown ones as shadows (data in src/data/bookLands.js), and one for each dragon the child has met (near.js; what it says about them: src/data/bookNature.js), crystals, abilities; leaf/: how the pages look, drawn by code: parchment, golden frame, vines, first letters (src/data/bookLetters.js, bookLeaves.js), layout.js and near-layout.js place everything; press/: prints all on its pages, engraved and coloured by hand, on the graphics chip; plates.js: what each dragon does in its still picture (src/data/bookPlates.js)
src/garden/             "Drachengarten" and the star balance; at what is finished the dragon asks riddles about nature (lists in src/data/nature.js, `asks` of a step)
src/farm/               "Drachenacker", the way there leads out of the garden: beds that are sown, watered, weeded and harvested, with questions about nature (rules in src/care/crops.js, plants in
                        src/data/crops.js, questions in src/data/nature.js); nothing withers; how ground, walls, path and beds lie for every shape of a window: src/data/farmFields.js; beside them things are built out of what was gathered (src/data/farmBuilds.js);
                        full-basket.js: the basket with what lies in it, as in the home (src/base/basketful.js); well.js: water is drawn from the well before beds are watered, as many buckets as the sum says (src/data/well.js, src/tasks/water.js; well-picture.js: the well while its crank turns, also in the kitchen)
src/land/               "Drachenland", the endless land behind the garden: earth is dug, and walls, ladders and lamps are built freely out of what was gathered; a dragon goes along (data in src/data/land.js); slope.js: an untouched step of the lawn is drawn as a slope over its two columns, where something was dug, built or set down it keeps its edge; field.js: how far every point lies from the edge of a hole, carve.js and stroke.js: the shovel along the finger (pure), hollows.js: how a hole looks, lips.js: the turf that hangs over its edge, sheets.js: what stays still while digging; built/: walls, beams, boards and the roof are worked out from everything that stands together, not cell by cell
src/market/             "Markt", the dragons' market on the painted square (from the garden's signpost, and behind some portals on the map): the harvest is sold at one stall, building material at the next, at the third things are weighed (weights.js, weighing.js, balance.js), the till is helped with, what is taken along is
                        paid coin by coin (rules in deals.js, prices by grade in src/data/prices.js, goods and words in src/data/market.js; layout.js: one eye for square, stall and table, and where it comes near to the table while something is reckoned there (the table: scripts/build-market-table.py); stroll.js: from stall to stall by an arrow or by hand)
src/station/             "Bahnhof", the way to the market by train, on a platform in the cavern the dragons sleep in: clock and board are read, tickets and sparks reckoned (numbers by grade and words in src/data/station.js, questions in
                        journey.js, one eye for all in layout.js); the ways to the market begin round its ledge in the main cavern and are tapped there (src/base/hollow/market-ways.js, data/ways.js, the painted things: scripts/cut-ways.py), whoever wants to go there from anywhere in the game is led to that ledge; trip.js: by train through the station (its opening: scripts/open-station.py), on foot and down the slide through one leg of a game, by cart over the building site, then the market. The train: public/art/station/, cut by scripts/cut-engine.py; it runs on one beam (scripts/build-beam.py), with wheels: a train is known by them (owner, 2026-12-29)
src/errand/             the shopping: what the dragons at home eat is reckoned in the kitchen and written on a list (list.js, pure; pantry.js), it goes along to station (as many wagons as it needs), market (sheet.js, ticked there) and
                        home again, where it is cooked, shared out and eaten (cook.js: wood by the time, water by the guests; sums in src/tasks/cooking.js, numbers and words in src/data/cooking.js); the pot in the kitchen cooks
                        what is in the basket; needs.js: what they would eat just now; errand.js: the way through all that, and when a dragon asks for it (appetite by grade and words: src/data/errand.js)
src/hatch/              the egg in the nests, a body in 3D: its form and how its shell breaks, piece by piece (egg-form.js, pure), its drawing (egg-body.js; within.js: what shows through the shell), its
                        pictures for a scene (shell.js, painted parts in public/art/hatch/, drawn.js without them), how it hatches (motion.js, pure), what is stored (hatchery.js) and what finds and
                        warms it from anywhere in the game (keeper.js); its rules: src/care/egg.js, its scene in the cavern: src/base/world/egg.js, its questions about hatching and stones: src/data/hatching.js, minerals.js
src/games/              mini-games, one folder each, registered in games.js
src/ar/                 with the camera: tame and pose a dragon; room/: the child's own room is tidied together (pictures only in memory; data in src/data/room.js)
src/lessons/            "Schulheft", the exercise book at the slate in the library: the chapters of the school year with their lamps, how each is done (src/data/lessons.js, words in
                        src/data/units.js), and tasks of just one chapter; right answers are counted wherever a dragon asks (src/storage/chapters.js);
                        lesson.js: a chapter shown step by step, the child writes along ("Zeig es mir"; plan.js: how a lesson goes, pure; scripts/: the lessons made by hand; the dragon's words: src/data/lessonText.js); times-table.js: the table on the pages of the times tables, which fills in with every sum typed right at the first try (src/tasks/known.js), and "Üben" asks what is missing there;
                        its fifth book is about nature (src/data/natureLessons.js): the questions of garden, farm and egg by chapters; at its end the chapters on growing up (src/data/growing.js, quiet.js): only to be read, no dragon beside them, asked nowhere else, no answer is counted or stored; the first is open for everybody, each of the others opens with one harder question about nature
src/voice/              the child's voice while it reads aloud, as pace, pauses and melody: measured on the device, never recorded; the other way round aloud.js reads a question aloud with a voice built into the device, only such that speak on the device itself (spoken.js: what is said of what is written; so far only tried on the page ?voice)
src/adventure/          adventure places, story and finale; island/: the map where one is chosen, one painted island with a path (data in src/data/island.js, made by
                        scripts/build-island.py); the places themselves as painted landscapes: src/data/landscapes.js, made by scripts/build-place.py out of the rows of
                        src/data/islands.js; view.js shows a level as a painting in depth (painted/), the same painting lying still where a device cannot do that (painted/still.js);
                        at a slant (deep/) or flat from above (scene.js) only where a painting is missing
src/quests/             what there is to do today: two rounds that go on day by day, two pieces of work about the house (market, water, cooking, clearing up ...) and something else (something new in the library, an adventure, going out ...; src/data/quests.js), as lanterns over the evening hill, opened from the notice board in front of the home (src/base/notices.js) and in the bar of the map (src/map/notice-board.js), where a tap leads straight to the place; told by the dragons (telling*.js); how many sums there are in it is counted (crystal, contentment), never told as a goal; crystal*.js: the ember crystal of learning, which grows with every day, is charged by the right answers of the day, freezes when a day is missed and is freed by right answers
public/manifest.json    PWA manifest (relative paths – release and dev share one origin)
scripts/gen-icons.mjs   generates PWA icons (prebuild)
tests/                  node --test; guessing.test.mjs: no trick (the longest answer, the number in the middle ...) finds the right one of the answers on offer, in every kind and class: run it after every new row
```

## Commands

```bash
npm ci
npm run dev        # http://localhost:8080  (add ?test to skip GPS and walk by tapping the map, &weather=rain|fog|snow|white|grey for another weather, &dark=0..2 for day, dusk, night and all between them, &season=winter|spring|summer|autumn for another season on the start hill, the meadow of the first questions, the map and in meetings, &detail=0..3 for a step of detail, &still for an adventure place whose painting lies still, as slow devices see it, &slant for one at a slant instead of its painting, &place=forest&solids for a meeting place with the room every thing in it takes, ?games for all games on one page, ?dragons for all dragons, ?questions for all questions, ?voice to hear the voices of the device, ?order to go through what opens one after the other, with any save)
npm test
npm run build      # -> dist/
npm run preview    # serves dist/ on :8080 (real service worker)
```

## Environment traps (Windows)

- `git` is only on the Git Bash PATH, not PowerShell.
- In Git Bash, `--base=/Drago-Go/` gets mangled into a Windows path: prefix `MSYS_NO_PATHCONV=1`.
- Release and dev share one origin. The service worker has no navigation fallback on purpose
  (the release worker would otherwise answer `/dev/`). Keep manifest paths relative.
- After a deploy the old service worker may still serve the previous page once: open `<branch url>/fresh.html` (throws the kept copy
  away, `public/fresh.html`), and compare the build stamp at the bottom of the start screen before trusting what you see.
