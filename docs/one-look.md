# One look for everything

Owner, 2026-12-25: "unify art style and ui of all screens, scenes, games, objects, enities".
The measure is the title picture (`public/art/start.webp`): painterly, daylight, natural colours, thin lines in the tone of the thing, calm ground
with detail on what matters. Toning and reuse only; **no painting run without the owner's yes**.

## What things are made of

| For | Piece | Where |
| --- | --- | --- |
| the name of a screen, a place, a dragon | lettered on the picture itself: cream letters with an ink edge, what else there is to say in italics under it, beside it in a wide window | `titleSign()` in `src/signpost.js`, `var(--lettering)` |
| a price, a sign that stands there | hanging sign or small plank, painted letters | `--frame-label`, `.hanging-sign`, `var(--lettering)`, `var(--worn)` |
| the name of a thing or a place in a picture | bright letters only, no box | `#fff4dc`, `var(--lettering)`, `var(--breath)` |
| what happens at a tap | `button`: honey-coloured wood; `button.secondary`: weathered wood for what stands beside it. In a game add the class `act`, it gets the painted letters | `src/style.css` |
| a question, a task, a rule | a box of paper with a line of ink, as the captions in a graphic novel, plain letters | `.sheet` (`b` its heading, `small` its second line); in games also `.game-slip`; for a box of its own `var(--paper)`, `var(--boxed)`, `border-radius: 3px` |
| a notice that nobody says | the same box of paper, its words lettered: a caption | `.map-toast`, `.map-hint`, `.base-board` in `src/style.css` |
| what is learned with: digits, letters, words, answers | plain letters, never the painted ones | the game's own stones, cards, tiles |
| how far one is | small paper lamps on a string: dark, `lit`, `low` (done, but not right the first time), `now` | `src/kit/lights.js` |
| a map, a sheet with a drawing on it, in a place seen from above | `weighed`: it lies on the ground, its shade close, a pebble on two corners | `src/kit/weighed.css` |
| a toy of several pieces on the ground (stones, planks) | `data-lies` on its drawing (list `LYING` in `src/base/things.js`): each piece has its own close shade, no spot under all of them | `src/scene3d/lying.js`, `bubbles.css` |
| what is chosen or meant | a ring of `var(--ring)`, 3 to 4 px | `outline` |
| somebody speaks | a balloon inked by hand, cream inside, its bent tail leads to the mouth: `speaks(box)`; the words in a child of the box. It is drawn round the words, not round the box: they stand in its middle with the same air on all sides (owner, 2026-12-29), so the box needs no size of its own for each sentence. All of it in `--lettering`, a question with its sum, too; only a drawing in it has plain letters | `src/kit/speaks.js`, `src/kit/balloon.js` |
| the child answers (a task with words, too), or says that it goes on ("Los!", "Nochmal", "Fertig") | a balloon, too, its paper warm (`.secondary`: plain), its tail out of the picture towards the child: `reply(button)`. The button's box takes the taps, at least 48 px high; no board, no ropes. Where answers stand under each other, a tail is as long as the gap. A number the child writes for a dragon that asks stands in one, too (`{ whole: true }`: its size stays); the pebbles with the digits are stones, and where nobody speaks (a heap, the exercise book) the number stands on its board or its line | `src/kit/reply.js`, `speaks.css` |
| how a dragon is doing | a box of paper with an ink line under its name at the top (`src/base/status.js`, `.status-rows`); in the balloon stands only what it says; in a meeting the lamps for solved tasks hang under its name | home, meeting |

- Words never lie loose on a picture: they stand on one of these.
- On every screen the way out (`asSignpost()`), an arrow drawn with ink, stands in the upper left corner (owner, 2026-12-29: "more graphical novel, point and click, anime like"), the name in the middle, stars (and the camera) at the right (owner, 2026-12-27), at the same place and of the same size: `.top-signs`, `--at-left`, `--at-right`, `--at-top`, `--way` in `src/style.css`; size of the writing in `.hanging-sign`. No screen sets its own.
- A step on or back, up or down is the same arrow, turned to where it leads (`brushArrow()` in `src/kit/brush-arrow.js`, `.brush-step` in `src/style.css`), never a key cap with a sign on it.
- One title for each place (owner, 2026-12-27): bold name and stars on top, everything else about it (needs, level, materials, time, money) as rows in the same title (`titleSign()`, `.sign-row`), nothing in further boxes beside it. Words under things that stand in a row are letters only, without a box, all on one line. What belongs to a place stands in it (goals and dragon book in the library), it is no further button.
- Every sign is lit by its place: `lightSigns(screen, time)` in `src/signpost.js` sets `--light`, the signs' own CSS does the rest.
- What belongs to a place in a scene is a thing of that scene: the signs of the caverns hang on ropes from an edge of the rock or stand on posts (`src/base/hollow/signs.js`), in the slant of the wall they hang on (`turn` of a sheet in `src/scene3d/stage.js`), in the light that falls there, with a shadow of their exact outline.
- Exact outlines: only what has an outline of its own (the near layer of a painting, a rim, an opening) covers somebody. The far layer never does (`back` in `src/scene3d/stage.js`), and an opening is clear up to its smooth edge (`shaded` in `scripts/build-hollow.py`).
- Things to tap at the lower edge stand free, each with its own soft shadow, no bar behind them.
- Show, don't tell (owner, 2026-12-25): how something is done is shown by the hand on the thing itself (`src/games/hand.js`), never explained in a sentence. A bubble or a sheet says
  what is asked, in as few words as it takes; an example ("3 · 4 = 12") instead of a rule; a sheet with nothing to say is not there, its room stays.
- One kind of bubble: a tip is said in the same bubble as everything else.
- A thing that belongs to the place may carry words instead (the slate in the kitchen, the heart in "Verliebte Zahlen").
- A screen comes into sight with its first real picture (`appear()` in `src/kit/appear.js`), never as an empty colour, as a place that is another one a moment later, or as a drawing that turns into a painting.
  Until then the one before it stays, and what was tapped glows until then (`src/kit/heard.js`; `appear()` and `playGame()` see to it). A camera that comes in never sees beyond a painting.
- Things stand in the ground, not on it: every painted thing has its own numbers for it in `src/data/extents.js` (`src/scene3d/rooted.js`). A heap or a cloud grows out of the
  ground, in its colour and without a shadow; a rock lies deep in it; only what was built stands on it.
- One eye (owner, 2026-12-25: "Ensure correct perspective in all games and scenes"): everything in a scene is seen from one height. A ring that lies `d` below the horizon is as high as
  `d / FAR` of its width, the same `FAR` for the whole scene; what is round or deep (basin, nest, table, bed) is laid out in depth and drawn from that, not painted as it comes
  (`Eye` in `scripts/garden_things.py`; in real 3D scenes the camera does it). A board is either seen from straight above with the ground around it also from above, or it stands upright
  like a wall, or it is a thing in the 3D scene; never a board from above on a path that runs to the horizon.
- No map or board shows that its rules count squares. Ground is bent when it is drawn (`src/space/bend.js`) and its banks run as lines (`src/adventure/deep/banks.js`); it stays straight
  only where rows and columns are what is learned.
- A thing that only changes its colour is one picture: the colour is multiplied with it while it is drawn (`.path-cell::before` in `src/games/path/path.css`: `background-blend-mode` with
  the picture as `mask`), after a look whether it comes near enough to the painted one. A coloured copy kept in memory saves nothing.
- Game backdrops are by day. They lie in the light of the hour outside (owner, 2026-12-25: "follow real time of day"); what is under the ground (`inside` in `games.js`) has its own.
- A game that paints its own scene gets `time` and `hour` from the shell. Painted sheets go through `inHour` (`src/games/hour.js`) once, colours that are drawn in every picture through `hexInHour` (`src/games/hour-colour.js`), never both on one pixel. Only land, water and sky take the hour; boards, gates, stones in the way, numbers and dragons stay bright. Where things come fast (`forQuickEyes`) the night is a quarter lighter. Snow, sand and lava have nights of their own.
- One light of the hour for every painted place (`LIGHTS` in `src/data/light.js`): garden, home, caverns, island and meetings take it from there. Only sand, snow and clouds, and lava have a night of their own (`NIGHTS`), each the same wherever it lies; the map has the same evening and night, a little lighter (`src/map/three/daylight.js`, a test holds them together); kitchen, library and play meadow have a light that burns on.
  A golden evening; a deep blue-green night like the painted one of the start screen, never violet. Signs and notices on the map dim with it (`--light`).

## Things belong to their scene

Owner, 2026-12-25: "All objects need to integrate into scene..   everywhere", "Objects in cavern disproportionate", "3d scene will help with scales and positions".

- **One measure**: a young dragon is one metre tall. A cooking pot is 0.4 m, a chest 0.34, a lantern 0.34, a ball 0.25, a bowl of fruit 0.22, a book 0.08; all of them in `src/data/sizes.js`.
- **Places come from the scene's 3D form**, not from the eye: a thing stands on the floor of the relief, its whole foot on it, a hand's breadth from every edge.
- **What never moves is painted into the painting**: set up roughly in the 3D form, painted over by the image model, cut out as a piece with soft edges that lies
  on the relief like the rock itself (`scripts/hollow-things.py` for the main cavern). It has ropes round the rock, moss over its edge, its shadow, the painting's own line.
- **What moves or is taken** has the same line and tones as the ground it stands on, a soft shadow where it touches it, grass or sand over its foot, the light of the place.
- Letters are the only thing the game writes on top: burnt into the painted wood, in its slant.

## What is left

`open` until it is on dev and was looked at in 390x780, 246x437 and 568x320.

| Screen | What falls out of line | Who | State |
| --- | --- | --- | --- |
| perspective: garden | the fountain was seen more from above than the pond it stands in, the nest's rim hung to one side, the bridge ended in the meadow: basin and bowl laid out in depth, rim levelled, bridge from bank to bank | map session | done |
| perspective: Sudoku | a sheet of paper on the ground, both seen from above | map session | done |
| perspective: Satz-Baumeister | the sentence is rows of hewn stones in a wall that stands on the mountain meadow; the loose words lie as slabs in the grass before it, the dragon stands on the wall beside a board with the meaning. All places of a sentence are equally wide, the wall is as high for every sentence (`src/games/sentence/wall.js`) | coder | done |
| perspective: Drachenküche | money, weights and pots stood before an upright wall of planks; now the child stands at a table that is seen from above, with its far edge and, in very wide windows, its ends in sight; coins and notes lie flat on it, the kitchen behind is the wide painting, and held sideways everything stands on it in one row | map session | done |
| perspective: Buchstaben-Brücke | the letters are the planks of a rope bridge over a gorge now, the loose ones float on the lake below | coder | done |
| perspective: Rechenhöhle | a grey wall and floor without depth, the same small dark hole up to five times; now one hall with a painted wall, every opening another one with another cavern behind it, and the trail flat on the ground | map session | done |
| perspective: Steinschatz | a brown frame instead of a cut through the ground: now one painted pit over the whole width, above it the land of the start screen at the real hour | map session | done |
| perspective: Schatzkarte | the map hung upright before a waterfall; now it lies on a beach seen from above, pebbles on its corners | map session | done |
| perspective: Rechen-Trio | the temple wall ended in the air above the dunes, and stayed in the sunset at night; now sand is blown up against its foot, in the light of the hour | map session | done |
| perspective: Schneeball-Doppel | the field of snow lies on the floor of the ice cave, turned back round its near edge and seen at a slant, the far side a little narrower. The balls stand upright on it, each with its shadow in the hollow, a near one in front of a far one. A tap is found on the lying field (`src/games/double/plane.js`), a swipe rolls its own way, up is away from the child. In a wide window the field lies at the lower left; in a window at least as wide as high a bank of snow (`boards/snow-bank`) carries it up to the height where its far edge lies | coder | done |
| perspective: Brückenbauer | one eye a cell above the deck (`src/games/builder/eye.js`): the land is one painting of a river valley seen by it, near things on a layer of their own; the deck shows its top as a band, the far side of the bridge stands nearer to the middle; rings, shadows and the drive's camera by the same eye | coder, map session | done |
| buttons, keys, parchment, lamps | - | map session | done |
| map: roofs, squares, courtyards | flat roofs and paved squares were empty tables; now wells, stalls, decks with a tree, arbours and planters of one make (`src/map/three/furniture.js`, `square-things.js`), their leaves painted ones; they count as houses, so trees, dragons and grass keep away from them; the village in the hollow world has a square, too | map session | done |
| goals, camp, hint and messages on the map | the hungry dragon's bubble and the star lantern at the cave were drawn stickers, an emoji hung over the own dragon out exploring, the goal lanterns had thick lines; now painted things, and no mark over a dragon | map session, artist | done |
| start screen | title and the line under it stay: they belong to the picture like the title on a book | map session | done |
| "Über das Spiel", questions before the map, names and classes | look through all pages with the new pieces | map session | done |
| home, caverns, wishes, task at home | the task at home has the hanging sign and the signpost like a meeting; signs smaller where writing is set large; name on the hanging sign, stars and signpost at the upper right as in the garden, in a cavern its own name | map session | done |
| garden, book | the book's sign is the hanging one of the other places, in every land; the row of lands at its lower edge is flatter than the rest | map session | done |
| the meadow of the first questions, dragon book | day at every hour; now in the light of the hour, each land of the book in the one its dragons are met in (`src/book/hour.js`) | map session | done |
| dragon book | everything on its pages is printed as an old book has it: ink line, engraved shade, flat washes in earthy colours. The press (`src/book/press/`) does that in the page, with the paintings the game has anyway and the dragons' 3D forms, so nothing is painted twice (owner, 2026-12-30: "Kupferstich, holzschnitt, medieval cel painting"). Its dragons are still pictures, each in the middle of something it likes to do (`src/data/bookPlates.js`; owner, 2027-01-01: "Static paintings in drachenbuch") | artist | done |
| what is built in the garden (house, pond, bench, nest, bridge, arch ...) | looked modelled, not painted; now put together from paintings the game already has (`scripts/garden_things.py`), in every look to choose from; the house and the flag stand on the treasure map, too | map session | done |
| map where it cannot be drawn | the painted hill of the start screen in the light of the hour instead of an empty page | map session | done |
| dragon photo | was not in this list; the picture fills the window, name on the hanging sign, signpost, words on parchment, print over the dimmed place | map session | done |
| notices, new version, a dragon near by in the book | one board for every notice; the button for a new version under the hint instead of over the camp; the camera was hidden behind its plank | map session | done |
| meeting a dragon | stars in the bubble become lamps; "Juhu!" beside the dragon in a low window; the whole name in a narrow one | coder | done |
| signs and wishes in meetings and in caverns | equally bright and brown in the forest, by the lava and by night; now they take the light of their place and hour (`src/data/grounds.js`, `src/kit/grounded.js`), what grows or lies there stands before their pegs, and one row has letters of one size | map session | done |
| adventure: chooser | looked through with none, three and eight places solved; its name on the hanging sign | map session | done |
| adventure: levels, ending | words and buttons on the pieces above, the star lantern free of the bubble: done. The distance runs out into pale air, the sky at the end is as calm as our nights: done. The oasis by night is blue like the other sandy places | coder | done |
| all games: frame | the yellow bubble of the first tip becomes the usual one; `.game-point` takes `var(--ring)`; the question about leaving looks like the end of a round; the way out in the upper right corner, held sideways, too. In a large window a game is enlarged as a whole, and its signpost with it | coder | done |
| Zahlenmauer (pyramid) | a wall of hewn stones stands in the grass of the field, every open step shows its upper side; a missing stone is a hole. The dragon sits on a step and looks at the child (a step is half a stone long: room for a dragon seen from the front). The digits are a second small wall of the same stones, upright before the first, in a wide window beside it. A wrong number lights the two stones of its sum and the dragon says which sum does not come out. Shared with Satz-Baumeister: `src/games/wall.css` | coder | done |
| Was ist mehr? (compare) | iron dots become lamps | map session | done |
| Verliebte Zahlen (lovers) | "Nicht gepasst" on a sheet | coder | done |
| Wörter sortieren (articles) | dots become lamps; the word on a sheet instead of a key | coder | done |
| Rechen-Trio (trio) | three strings of lamps under a wooden sign on two ropes, with task and example | map session | done |
| Uhrenturm (clock) | time on a sheet, dots become lamps, "Fertig" with `act` | coder | done |
| Drachensteine (gems) | goal on a sheet, dots become lamps; what is collected lies as dragon stones in six hollows instead of "3 von 6" | map session | done |
| Drachen-Paare (pairs) | the stones lie on the boards of the dragon's den, with a dark rim and a soft shade, no page under them; rule and count are slips of paper weighed down by pebbles, in a wide window the rule is the sign beside the bubble. Open: a low upright window (390x380) scrolls | coder | done |
| Zahlenweg (path) | goal and why a way was wrong are slips at the pond with pebbles on their corners, signs beside it in windows that show the wide pond; dots and paws become lamps; "Von vorn" with `act` | coder | done |
| Drachenacker (farm) | on the hill of the first questions, in real depth; the ground lies in steps, held by winding walls of field stones that run out into the slope, a trodden path leads up; no two beds alike: bows, kidneys and round hills of heaped earth that run out into the grass or are held by stones, what grows stands in them, a board on a stake says what; what can be built stands there pale with a slip of paper at its foot; light and weather as on the map, in the garden too | map session | done |
| Rechenhöhle (maze) | the crystals that counted are lamps; stone floor without violet; the numbers over the gates stay light tiles, because they are the answers; what shines in a cave throws its light, so each of the five has its own | map session | done |
| Drachenküche (kitchen) | ticks on the slate become lamps; the slate has a frame of the same planks as the table | map session | done |
| Sudoku (sudoku) | the board on an old sheet, number stones as in the temple | map session | done |
| Buchstaben-Brücke (bridge) | the word being built on a sheet instead of loose letters; a rope bridge that gets its planks | coder | done |
| Satz-Baumeister (sentence) | dots become lamps | coder | done |
| Brückenbauer (builder) | rings become lamps; "200" and "?" on small planks | coder | done |
| Reihen-Rutsch (ride) | the row is chosen in the ride's own picture: the hill of the dragon's land is there from the first moment, the dragon waits at its top, and a signpost stands in the snow a little down the slope, the row on a board between the two boards that change it, and "Los!". The signpost keeps its place on the hill, the dragon rides away from it. Another row is the same hill with the numbers of that row (`src/games/ride/same-hill.js`); count and way become lamps; the rings round the numbers in honey and river blue instead of neon; the rims of the grass calm; seen in all seven lands | coder | done |
| Drachenflug (race) | bar becomes lamps; "Platz" on a plank; the three answers one kind of thing; the river leans to teal like all water; seen in all seven lands | coder | done |
| Funkenfluss (ember) | lamps from the kit; round power button like the other things | coder | done |
| Schatzkarte (treasure) | dots are lamps; "Hier graben!" with `act`; the slip with the clue lies on the sand under two pebbles, as the map does | map session | done |
| Schneeball-Doppel (double) | the row of numbers and the arrows; the balls are snow in six lights instead of six sweets | coder, map session | done |
| Steinschatz (dig) | depth, hint and the title of the finds on planks, the words about a find on parchment, buttons with `act` | map session | done |
| Obstsalat (slice) | the rule on a plank or parchment, never cut (246 px); half moons become lamps | coder | done |
| backdrops of ten games | nine by day, the den of Drachen-Paare in the light of its lamps | artist | done |
| things, boards, kit stones | thin lines, calmer colours; the gap for sky dragons is a gap between rocks instead of an emblem | artist, map session | done |
| dragons | darkest tones lifted to those of the things | techartist | done |
| plants on the map | calmer greens | artist | done |
| map: pin of the own place, dragons near the eye | the pin in the wood and clay tones of the signs; near the eye both are smaller, so a dragon stands beside a tree and not over a house, and stays sharp | map session | done |
| houses on the map | roofs and bricks in the tan of the title picture's village, slate grey instead of blue | map session | done |
| plants and stones that exist in several copies (encounter, sprites, book, garden) | one tone; they stay two files, because they are needed in two sizes | artist | done |
| grounds of the adventure (snow, cave) | drifts and strokes in the snow, stone instead of violet in the caves; the sky grounds were used nowhere and are gone | artist | done |
| how screens open: map, home, caverns, garden, goals, meeting, adventure map | empty colours, loose signs, drawn stand-ins and torn picture edges for up to three seconds on a slow phone; now each comes with its first picture | map session | done |
| how games and adventure places open | Drachenflug black, adventure places an empty colour, Brückenbauer and Funkenfluss another place first | coder | done |

## Uneven, as in nature

Owner, 2026-12-31: "Not too symmetric landscaoes and scenes", "More natural trail junctions", "Cirrect perspective of dragon abd background. Top down, frontal, eye height, ...", "Seamless cavern. No vertical seamlike extension points".

- **One heavy side, one open side.** What is large and near (rock, tree, bush) stands at one edge, the view goes out at the other. No pair of equal things left and right, no way and no vanishing point in the
  middle. Two things of a kind stand at different distances and are not the same picture.
- **A way winds and has a reason to**: round a knoll, a stone, a tree. Side ways leave it one after the other, each at its own height and with its own bend, narrower than the main one; the inner corner is
  trodden round, grass hangs over the edge. Nobody walks across the grass where a way is painted: the way's points are data (`walks` in `src/data/forkMeadow.js`), the picture and the walk both come from them.
- **One eye for dragon and ground.** Where the horizon lies says how high the eye is; the dragon is drawn as seen from there. At eye height it stands on ground that runs flat to the horizon; on ground seen
  from above it is seen from above, too, or the ground is painted anew. A thing further away stands higher in the picture and smaller by the same measure.
- **A painting that goes on does not show where.** Light and colour go over into each other along a long way, and something grown (a pier of rock, a tree) stands where two paintings meet
  (`scripts/join-wings.py`).
- To check: turn the picture over left to right. If one has to look twice to see a difference, it is too even. The number of a single painting says little: judge the finished picture in the game.
