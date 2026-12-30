# Mini-games

Mini-games are another way to do the "tasks that keep a dragon healthy": the child plays with a dragon in
"Meine Drachen", and winning a round counts like a solved task (`taskSolved` in `src/care/care.js`).

The list below is the owner's idea pool (2026-12-20). **Ideas, not decisions** – what gets built is in the
workstream table of [`briefing.md`](briefing.md).

## Rules for every mini-game

- Every move is a learning step in the dragon's subject; no round can be won by tapping at random.
- Content comes from `src/tasks/` and `src/data/` (grade tables, word list), so the grade decides the difficulty.
- Gentle: a wrong move costs nothing but the move. No lives, no countdown for grades 1–4, nothing scary.
- A round is short: 1–2 minutes, one-handed, portrait, touch targets ≥ 48 px. Midi games (so far: `gems`) are
  a run of several boards, 5–8 minutes.
- Pure rules (board generation, move check, win check) in their own module with tests; chance is injected.
- A right answer is never offered as a wrong one: wrong words come from `unlike()` / `apart()` (`src/tasks/alike.js`); words that
  mean the same carry `also` (`src/data/words.js`, `english.js`). "der, die oder das" is asked only of `ARTICLE_NOUNS`.
- After a miss the child sees what was right and why, and the next task waits (`pause()` in `src/pause.js`: 3.2 s or a tap).
- The number to reach is said at the start ("Schaffst du 8 von 10?") and again at the end.
- Every game moves with the shared kit (`src/motion.js`): things come in, a right answer hops with sparks and sends a star to
  the row, a wrong one shakes its head; a won round ends with stars that fly to the dragon.
- Everything works without a network: a file a game fetches by itself (JSON, sound) has to be named in `globPatterns`
  in `vite.config.js`; scripts, styles, pictures and fonts are in the package anyway.

## Contract – `src/games/games.js`

```js
export const GAMES = [{ id: 'pyramid', name: 'Zahlenmauer', subjects: ['math'], fromGrade: 1 }, …];
export function gamesFor(friend, grade) // -> entries of GAMES that fit the dragon's subject and the grade
export function playGame(id, { friend, grade }) // -> Promise<{ won: boolean }>
```

`playGame` opens a full-screen overlay on `document.body` (z-index 20, above "Meine Drachen") and resolves
when it closes. One folder per game: `src/games/<id>/` with `rules.js` (pure), `<id>.js` (screen), `<id>.css`.

A game screen exports `start(stage, { friend, grade, random, say, glad, finish })`: draw into `stage`, talk via
`say(text)`, end with `finish(won, text?)`. The shell (`src/games/shell.js`) owns the title, the bubble in the head with
what the dragon says (at most about 80 letters: long ones are written smaller, the head keeps its height), the way
out (= not won; a wooden sign), the end screen and "Nochmal". Shared number pad: `src/games/pad.js` `createPad(onKey)`.
A `GAMES` entry is one line: `{ id, name, subjects, fromGrade, load: () => import('./<id>/<id>.js') }`.
First time: `start` also gets `teach`. `teach.point(element, line)` puts a pulsing ring on the thing to tap or
drag (`null` takes it away) and shows one line in place of `say`; `teach.done()` at the first right action ends
it for good (storage key `gamesSeen`, `{ [id]: true }`). When the game was played right once both do nothing
and `teach.active` is false. A screen may export `options`: `confirmLeave` (ask before a long run is left) and
`ownDragon` (the game shows the dragon itself, the bubble in the head points down to it; `--tail` says where) and
`stands` (`[{ on, x, y, high, sideways }]`: the dragon stands there in the game's picture, on firm ground and large, `company.js`; where it would be
smaller than `LEAST` in `stand.js` it stays away). A board seen from above has neither: the dragon comes at the end of the round. No tiny one beside the words (owner, 2026-12-28).
`tests/games.test.mjs` fails if a folder under `src/games/` is not registered or lacks its three files.

## Decisions so far

- A dragon whose subject has no game for the grade gets the maths games (as with tasks).
- Winning is reported, not stored: "Meine Drachen" calls `taskSolved` on a won round.
- **Zahlenmauer** (`pyramid`) cannot be lost; a wrong number is rejected without revealing the right one.
- **Obstsalat** (`slice`; maths and German from grade 1, English and Italian from grade 3): fruit with numbers or words flies up, the finger cuts what fits the wooden
  sign (7er-Reihe, = 24, Teiler von 60, der/die/das, Verben, richtig geschrieben, simple past, pairs of words). Right halves fall into the bowl, wrong fruit is rotten
  inside, with a caterpillar; then all flies slowly while the bubble says why. Several right ones in one stroke count more. Four orders of 6 right and 5 wrong; a bowl needs
  4 points and at most one wrong; 3 bowls win. Tap and keys 1 to 6 cut, too; with less motion the fruit hangs on branches.
- **Was ist mehr?** (`compare`): 10 pairs, 8 right win; a wrong tap shows both values and moves on;
  not winning just offers "Nochmal".
- **Wörter sortieren** (`articles`): 10 words a round, 3 bins, 8 right win; a wrong tap shows the right bin and
  says why. German dragons sort by der/die/das, from grade 2 also by Nomen/Verb/Adjektiv, from grade 4 on whole sentences by time,
  tense, part of the sentence, kind of clause, stylistic device – each a year after the tasks have begun with it (`src/data/sorts.js`). English and Italian dragons get a translation variant from grade 3 (German word → one
  of three translations of the same word kind; English adds harder words from grade 5); in grades 1–2 they
  stay on the maths games, as with tasks.
- **Reihen-Rutsch** (`ride`, port of the owner's runner prototype): fixed course of about 80–95 s, no clock.
  A finger held on the picture is flown to: over the dragon it takes off and flies there within the strength of its wings, at or under it
  the dragon presses itself flat and gets fast. A tap jumps and beats the wings. Behind a top two numbers hang one over the other, one of
  them right. Routes are picked by a quick swipe only. What to do is shown by a hand on the picture, not written: tap, a finger that goes
  up and stays, a swipe at a fork. The row is another one nearly every time unless the child picks one.
  A right number of the chosen times-table row gives a boost or points; a wrong one slows for 2 s and the
  dragon explains ("37 ist nicht in der 5er-Reihe."). Rocks and gaps only slow. Won with at least 6 right
  numbers and at least 3 right for every wrong one. From grade 2.
  The dragon slides on its belly and flies (the owner, 25 Dec 2026: no board; painted in `src/dragons/slider.js`). A tap jumps:
  that is done with the legs and is always free. In the air a tap is one beat of the wings, and holding the finger down glides
  (the fall eases to a slow sink). Both cost strength, one measure for the whole ride (`wings.js`): a beat a fifth, a second
  of gliding a quarter. It comes back while the dragon slides, faster downhill, and a right number gives some. Without
  strength the dragon neither beats nor glides, it sinks gently; nothing is taken from the child. Five small lamps on a string
  that the dragon pulls along show the strength, the far ones go dark first. After a flight the dragon slides a quarter second
  before it pushes off again (never before a gap): who hops all the time takes what lies on the ground. The flip is gone, a tap
  in the air has one meaning. Left out of the prototype: the choice of four rideables, the day cycle, best score.
  Measured over 3000 rides each: blind hands (pressing at random, holding, tapping all the time) win 10–13 % of rides, with
  the board and the flip it was 11–14 %; a child who knows the row wins 96–98 % (200 rides a grade), with or without gliding.
- **Funkenfluss** (`ember`; ember = "Funken", void = "die Leere"): a valley with three lanes. The void takes light and colour from the
  land: soft dull violet patches come down every lane, slowly, and the more the nearer a lane's line is to it; a river of sparks in the
  dragon's element flows from a small magic sun up the lane the finger points to. They cancel one for one, and each lane has its
  own meeting line. A line at the sun: a thin veil hangs round the sun, it gets pale and the river thinner, never by more than half; it
  shines again when the void is pushed away for a moment, and at once with a right gate. A line at the source: the sparks get through
  and the light comes back there; 160 of them make a star of it = won, and what got through stays. The sparks are the dragon's magic: a warm heart, its element round it in colour, shape and motion (`SPARK_MAGIC`). The gates are a row of two to five
  sluices across the river, under a beam with the task (`howMany`; language tasks have two or three, sums up to five; a phone narrower than 277 px gets at
  most four). They block the river. Nothing is tapped: the child leads the river into a sluice and holds it there; the sluice fills, and the one that is full
  first is the answer. Lifting the finger lets it run empty again and the void holds, so reading is free. New sluices take nothing in their first 0.6 s, and
  nothing from a finger that only rests where it was. Keys 1–5 lead the river to a sluice and hold it. The right gate gives what the valley needs: "Breit!"
  while a lane's line is near the sun or the sun is tired (for 2.4 s the whole river goes up all three lanes at once), "Stark!"
  when all lanes are safe (for 1.5 s a narrow beam with 3.3 times what went in, up the lane the child points to); it also lets
  the river grow for the round; a wrong one gives a trickle and the right one is shown. After 16 sets of gates the round ends
  kindly (a child gets to 9 or 10 of them in a round it wins). No clock: while gates stand and none is fed the void only holds, the sun neither tires nor rests and no cloud starts;
  after 90 s the answer is shown and new gates come, and only after two sets without a touch the round ends. Patches of void
  come down one lane now and then. Tasks come from the task engine; maths dragons from grade 2 also get "25 Funken. Wo werden es
  am meisten?" (times against plus). Exactly one gate is right (`src/tasks/oneRight.js`, as in Drachenflug), the test goes
  through everything the data can ask. Rules move packets, the picture strews sparks along them, so a slow phone paints fewer
  and plays the same game. Simulated over all grades: doing nothing never wins, blind pulling 1 %, guessing the gates 10 %,
  right in 60 % of the gates 43 %, in 75 % 79 %, in 88 % 98 %, in all of them 100 %; a round takes 70–80 s for those who know.
  The right gates carry the round: a child that only taps gates and never leads the river wins as often, only with a tired sun
  for a third of the time. How much the lanes decide is one number (what a tired sun costs). That the valley picks the kind of
  power-up, not the child, is our reading of the owner's "powerups for spread or focus of ember beam". The small power every dragon had is gone
  (owner, 27 Dec 2026: "Do not overcomplicate games"). On a low,
  wide window the three gates hang in one row under the task. The picture behind the end (`game-ember.webp`) is the valley as the game painted it before the lanes
  (`valley.js`), saved as a file.
- **Drachen-Paare** (`pairs`): a memory board where a pair is two cards that belong together – term and
  result (maths, from the grade's own tasks, no result twice), word and article or word kind (German), German
  word and translation (English, Italian from grade 3; before that they play the maths board). Cards match by
  what they stand for, so "Hund" goes with either "der" card. 6 pairs on 3x4 in grades 1–2, 8 pairs on 4x4
  later. The board is always cleared, nothing is lost; the round counts as won within 2.5 turns a pair
  (15 or 20 turns), otherwise the end offers "Nochmal". German boards are the exception: a noun fits a third
  of the article cards, so blind tapping won about 27 % there; they are now 8 pairs on 4x4 in every grade and
  count as won within 2 turns a pair (16). Simulated: a child who knows the pairs needs about 1.5 turns a pair
  and wins every round; tapping without knowing or remembering wins 3–4 % on German boards and under 4 % on
  the others.
- **Uhrenturm** (`clock`): 8 clocks a round, 6 right win; clocks to set and clocks to read take turns. To set,
  the child touches a hand and pulls it round (the minute hand takes the hour along over the twelve; a single
  touch only puts the hand there) or uses the four buttons, then taps "Fertig"; to read, one of three times in digits
  (the wrong ones are typical mistakes – hands mixed up, an hour or a step off – and always times the grade knows). After every answer the clock
  shows the right time. Times by grade in `CLOCK_BY_GRADE`: whole and half hours in grade 1, quarters in
  grade 2, every five minutes from grade 3, and from grade 3 some times after noon, given in 24-hour digits
  (right at the same place on the dial). From grade 5 half of them, from 7 all are reckoned (`journeys.js`): leaving, arriving and
  length of a journey, two told and the third asked for, from grade 8 also by way and speed; after a miss the way there is shown. Words are the common German ones ("halb 3", "Viertel vor 3",
  "5 nach halb 3"), not the regional "viertel 3". No bell and no countdown. Pressing through at random wins
  under 1 % of rounds.
- **Satz-Baumeister** (`sentence`): 8 sentences a round, 6 right within two checks win. Loose word tiles lie
  below, the places of the sentence above with the end mark behind them; a tap lays a tile on the next free
  place, a tap on a laid tile takes it back, a full line is checked by itself. A wrong order says "try again"
  with one line about the word-order point (`SENTENCE_HINTS`) and all tiles go back – no tile is marked right
  or wrong; after the second wrong order the game shows the sentence. Rows are data in `src/data/sentences.js`
  (grade bands, `pinned` start tiles for the German Vorfeld, `also` for every other right order, the German
  meaning for English and Italian); tiles are written as in the middle of a sentence and the game writes the
  first with a capital. German from grade 2, English from 5, Italian from 6. At least four loose tiles a
  row: laying blindly wins under 5 % of rounds. Research note: `devlog/research/sentence-builder.md` (local).
- **Zahlenweg** (`path`): stepping stones with numbers in a pond; trodden stones turn ochre, a wrong way sinks until it is
  taken back, the goal lies in a wreath of water lilies. 5 boards a round, 4 found win. The child draws a way from the top left to the bottom
  right by sliding over the cells or tapping them; a cell already on the way takes the way back to it, "Von
  vorn" clears it. The way is checked when it reaches the goal. Three kinds, by grade in `PATH_BY_GRADE`: add
  up to a target (grade 2, numbers to 9), step only on numbers of one times-table row (from grade 3), cells
  that add or take away (from grade 4; the start holds enough that no way falls below zero). Reckoning boards
  are 3x3 (12 ways, built so that mostly one fits), boards of rows 4x4 (184 ways): a first version with 4x4
  reckoning boards took a simulated child a median of 70–300 cell-steps for one board. Now a child bot that
  steps back when the total overshoots needs a median of 66–124 steps for a whole round. The running total is
  shown while drawing. Any way that fits is right. A wrong way springs back for free; after the third wrong
  way one right way is shown and the board counts as not found – that keeps "no win by tapping at random"
  (drawing any way wins about 2 % of rounds).
- **Rechenhöhle** (`maze`): 8 caves a round, 6 crystals win. Chain calculation, the owner's pick from the pool ("select
  correct next node in labyrinth/cave explore"): the dragon carries a number, one to three signs stand along the trail
  ("+ 5", "· 2"), and it goes on through the one of two to five openings with the number that comes out; that number is carried
  into the next cave. The hall is one place seen by one eye: a wall of rock put together from pieces of the main cavern, no opening like
  the other, through each another cavern is seen, dim until it is the way; in a dead end stones have come down; the trail lies on the
  ground (`scripts/build-maze.py`, openings in `src/data/mazeWalls.js`). Which cavern lies behind an opening says nothing about the answer. Each sign is a step of its own, one after the other, so "Punkt vor Strich" has no say. By grade in
  `src/data/maze.js`: to 20; to 100 with the rows of 2, 5 and 10; all rows; below zero and squares from 5; factors below
  zero from 7. Topics the class has not had yet are left out. What is carried stays small: only steps from the times
  table, doubling and halving up to a hundred, and beyond 200 round numbers alone (a first version had grade 4 carry 954).
  Wrong openings hold what a slip leads to (a sign left out, plus for minus, one row too far, a ten beside it). A crystal
  is for the first try; after a miss the dragon walks the trail slowly, every step is named and stays on its sign, and the
  child goes on through the right opening, so nobody gets stuck. Simulated: tapping at random wins 2 % of rounds, always
  the smallest, middle or largest number 1–4 %; who gets 75 / 85 / 95 % of the single steps right wins about 45 / 73 / 98 %.
- **Drachenküche** (`kitchen`): 2 meals of 4 steps a round, 6 of 8 right at the first try win. For every meal the child buys (lays the price in
  coins and notes into the bowl), measures two things into the pot, and says how long it cooks (sets up hourglasses). All three go alike: the
  slate says how much in words that have to be worked out, the child puts the amount together from four things that lie on the table (at least
  two, at most five) and settles it with the purse, the spoon or the embers. What lies there is written as a sum without its result. The table
  is seen from where the child stands, the kitchen of the home with its fire behind it. When it does
  not fit, it is told how the amount is worked out (`how.js`), the second time how much is there and how much is missing or too much, and the child goes on from there; at the third time a way is shown.
  Owner, 2026-12-25: "Buy cooking ingredients, ... time for cooking"; "Focus on verliebte zahlen and basic 1×1"; "division under 100". So in grades
  1 to 4 most orders are number pairs ("64 sind schon drin, 100 sollen es sein"), rows ("7 Holzbretter zu je 8 €", "7 · 8", "6-mal 8 min") and the
  way back ("6 Honiggläser kosten 42 €. Was kostet eins davon?", "56 : 7", "9 Töpfe nacheinander: 36 min. Und einer?"). By grade in
  `src/data/kitchen.js`: whole euros and whole hours in 1; the core rows and quarters of an hour in 2; all rows, grams and millilitres, a price with
  a comma, change and times by the minute from 3; ½, ¼, ¾ from 4; quantities with a comma and what five cost when three are known from 5; parts,
  percent and cups of ⅙ ¼ ⅓ ½ l from 6; proportion both ways and mixtures from 7. Topics the class has not had yet are left out. The money is part of
  the task only: nothing is bought with what the child has earned. Coins for other games: `src/games/coins.js`.
- **Sudoku** (`sudoku`; was "Zahlennester" with cages until 2026-12-27, owner: "Do not overcomplicate games. Sudoku doesn't need nests."): a sheet
  with a plain board, 4 x 4 or from grade 3 on also 6 x 6, 2 or 3 boards a round. One rule: every number once in each row, column and block. Some fields show a sum of
  the grade instead of their number (`src/data/sudoku.js`, `sums.js`), the others are empty; every empty one can be found by one look, so nobody guesses. The next field
  is chosen by itself. A wrong number is not written: the dragon says where that number stands already, after the second miss it shows the right one with its reason.
  Won with four fifths right at the first try.
- **Schneeball-Doppel** (`double`, maths, from grade 1): the "2048" of the owner's pick. Snowballs roll over a 4 × 4 field by a
  swipe, a tap on the side of the field, or an arrow key; two equal ones become one of twice the number, and two small ones fall after every
  move. The first two times a number is made the dragon asks for it, large in its line at the top (a + a = ?), and until it is
  answered the number stands nowhere on the field. Three answers stand in the row below the field, built from real mistakes: a
  lost carry, only the front digit doubled, a neighbour's double, a lost minus. That row is for answers only: nothing that rolls
  balls is tapped there, or a child that taps on and on would answer unread. The largest ball ends the round; one of four sums
  may be missed. Every sum that is right at the first go counts in the exercise book. Sliding cannot be lost: where nothing rolls, the dragon melts the small balls. Rows per grade are data
  (`starts` in `src/data/double.js`): 1 to 16 in grade 1, up to rows below zero (grade 5) and with a comma (grade 6).
- **Räderwerk** (`gears`, maths, from grade 1; name is ours, open to change): Owner, 2026-12-27: "Lever and gear chain puzzles - hsu / nut". An old machine on a wall of
  boards in the cavern, 8 machines a round, 6 right at the first try win; each opens a little gate with something behind it. Kinds: which way the last wheel turns (wooden
  arrows, or the wheel is turned by hand), which wheels close the row (2 or 3 sets on boards, the number of wheels decides), how often the crank is turned or the big wheel
  goes round (counted teeth, typed), how heavy the empty sack must be (typed; from grade 3 with distances), on which hook the sack belongs. At least half of a round is
  typed. The machine always does what it really does with the answer: the beam tips by the difference, the gate stops halfway or comes down again. Then one or two
  sentences with the sum, another try; after a second miss it shows how it goes. Grades 1–2 sums at equal distances, 3–4 "doppelt so weit, halb so schwer", from 5 weight
  times distance with two sacks on a side. Levels with their sources in the curriculum: `src/data/gears.js`; rules, reasons and geometry of the wheels are pure
  (`rules.js`, `why.js`, `train.js`), the wheels are cut out of painted wood for any number of teeth (`wheel.js`).
- **Aufräumhöhle** (`tidy`, maths, from grade 1; name is ours, open to change): Owner, 2026-12-25: "'Cleanup your room' training games", "Tetris like room cleaning ,
  cozy room cleaning game". A store in the rock, a shelf with gaps, crates on the floor. A crate shows only its number; how wide it is shows when it stands
  in the shelf: too wide sticks out over its neighbour, too narrow leaves a gap, and the sheet says why ("27 in 6 Reihen: das geht nicht auf"). Two kinds of
  shelf (`src/data/tidy.js`): boards as long as a number, one crate missing (6 + ? = 10, up to 1000, decimals, twelfths, percent), and boards on which the
  things lie in rows (28 things in 4 rows take 7 places: times and dividing in one look; one sees every thing). Three shelves with 3, 3 and 4 gaps, one or two
  crates too many, at most five; 8 of 10 at the first go win, guessing wins less than 2 %. A crate is dragged, or tapped and then the gap; keys do the same.
  A full shelf is wiped with the finger (it cleans itself after 5 s). No clock, no waiting row that jams. After a won round the dragon asks how the
  child's own room looks, and below grade 6 a button leads there. Research: packing games and tidying with children (devlog, `tidy-up-games.md`).
- **Zimmer** (`src/ar/room/`, data in `src/data/room.js`; not a round that is won, but help with the real room; from Aufräumhöhle and from every dragon in
  the dragon book; name is ours, open to change): Owner, 2026-12-25: "Hjnt at cleaning in kids room. AR games, AR ai inspection of room." An adult is asked
  first, then a photo from the door. The child guesses how many books, soft toys, bricks, clothes or pencils lie about, taps each of them (3 to 12 a go), and
  plans: carried two, three or four at a time, how many ways, how many steps, which part, how many percent; in the languages the word or its article. Each
  thing gets the number of its way, the child puts the phone down, tidies and taps off what is away. A second photo beside the first shows what was done.
  Without a camera the things lie in the dragon's store. Nothing looks at the picture: no model of a size for a phone tells socks from a rug reliably, so the
  game never says "still messy". The pictures are held in memory only and are gone with the screen (tests/ar-room.test.mjs).
- **Steinschatz** (`dig`, maths, from grade 1): the ground cut open with a depth scale, the geology variant of the owner's pick. The
  dragon says how far above or below a flag a find lies; the child sets the depth (drag, tap, two fine buttons, arrow keys) and
  digs. Six of eight right wins. Whatever the depth, the find comes up with its name and one true sentence, each stated on two web
  pages named in `src/data/dig.js`. In grades 1 to 4 half of the depths come from number pairs ("Unter dem Fund sind es noch 37 m bis ganz
  unten.", the cut is 20, 100 or 1000 m deep), from grade 2 also from products ("7 Leitern zu je 8 m reichen genau bis zum Fund."; one of
  the ladders is drawn) and dividing ("Der Fund liegt 72 : 8 m unter der Fahne."); a miss is answered with the sum worked out (`told`).
  Grades 1–2: up to 20 m / 100 m, some flags are read off the scale; 3: by chance the tables up to 100 m or up to 1000 m in steps
  of 5; 4: the same with two steps and the middle between two flags; from 5 (when negative numbers are learned): heights above and below the
  ground. The last two finds of a round were there before: then the dragon asks for the name, which costs nothing. 18 finds in three
  kinds of ground (gravel plain, limestone hills, granite hills), chosen by chance, never by where the child is; kept on the
  device (`finds`) and shown on a shelf in the game. The order of the layers is true, how thick they are is not.
- **Schatzkarte** (`treasure`): 8 treasures, 6 right digs win. A slip of paper says where the treasure lies, the child puts a
  mark on a crossing of the map (tap, slide, arrow keys) and digs with the button. Then the right way is drawn dotted, and the
  dragon names the mistake where the dig shows it (numbers exchanged, a direction turned round, a minus overlooked). Grades by
  LehrplanPLUS, sources in `src/data/treasure.js`: 1–2 a way of two legs from a flag, 3–4 a plan with landmarks. From the second
  treasure on the steps of these ways have to be worked out (owner, 2026-12-25: "Every game needs enough learning"): number pairs
  ("100 − 97 nach oben") and dividing under 100 ("24 : 8 nach rechts"), 14 to 18 of them a round; after the dig the slip shows them solved. From 5 a
  point (x|y), below zero from 6 (in 5 once the class has had negative numbers), from 8 also a line and an x. No coordinates in
  Grundschule: LehrplanPLUS has none there. From grade 5 three of the eight treasures go the other way: the map shows the
  treasure as a cross, the slip says (?|?), and the child names the point with one of three buttons in the place of the dig
  button (keys 1, 2, 3). The wrong ones are the telling mistakes (numbers exchanged, always offered; a sign turned, else one
  line off) and all lie on the map. Three, because a child who sets every point right but always makes the same mistake when
  reading then finds five. The crossings are closer than 48 px on small phones; that is why a tap only places
  a mark that can be moved, and the dig is a button of full size. The map lies on a beach seen from above, with pebbles on its corners.
  Classes 7 to 13 find the point by what they learn just then (`src/games/treasure/graphs.js`): mirrored points, where lines cross, zeros, highest,
  lowest and turning points, the bend, even and odd functions, the fourth corner of a parallelogram, the middle between two points. A round deals
  every kind of the class before one comes twice.
- The base shows one toy per game on the ledge (`src/base/toys.js`, keyed by game id). A game without a
  picture there gets a ball, so adding a game does not require touching the base.
- Optional `GAMES` field `fromGradeFor: { english: 3, italian: 3 }`: a subject joins a game later than `fromGrade`.
- A game folder needs `rules.js` and `<id>.js`; a stylesheet is optional (canvas games).
- **Buchstaben-Brücke** (`bridge`): six words a round, in a gorge with a lake. The letters of the word are the planks of a rope
  bridge between two rocks, the missing ones pale outlines; the riddle hangs on a sign from above, the loose letters float on the
  lake as pieces of wood. The child's dragon hops across when a word is whole, and a lamp is lit. The child taps letters for the gaps
  only, the given letters stand fixed. Every noun has a clue of its meaning, and the gaps never leave two words of the
  game open (tested for every noun). The loose letters are the missing ones plus others (at least 6), shown as
  capitals; the laid word shows its real spelling. A wrong letter wobbles and stays; the bridge is always finished, and the round
  counts as won with at most 6 wobbles, otherwise the end offers "Nochmal". German: a noun from its article and a
  gapped word, from grade 2 also plurals; word length up to 5 letters in grade 1, 6 in grade 2, 8 in grades 3–4,
  10 later. From grade 7 German dragons ask for foreign words by their meaning, from grade 10 also for terms of the lessons.
  English and Italian from grade 3: the German word is the clue, the translation is built. Simulated:
  blind tapping wins 0 rounds; a child who knows the words and slips on one letter in twenty wins at least 97 %.
- **Drachensteine** (`gems`, the first midi game): our own match-three. Swapping two neighbours (tap, tap – or
  push a stone) is a move when it lays three or more stones that belong together in a row or a column (the rows are bowed like
  the arches of an old pavement); groups go one after the other. Stones are not coloured or
  shaped by what they are: only the writing tells. Kinds of board (`newBoard` in `stones.js`; which one comes when, by grade: `boards` in
  `GEMS_BY_GRADE`). Owner, 2026-12-25: "Focus on verliebte zahlen and basic 1×1", "Inversion of 1×1, too .. division under 100", so in grades 2 to 4
  a run is number pairs, products and quotients:
  - *pairs* (6x6): two neighbours that make a round number together ("Verliebte Zahlen: immer 100 zusammen!"): 20 and 100 in tens in grade 2, 100 and
    50 in grade 3, 100 and 1000 in grade 4. Every number on the board has its partner there. Also what comes instead of the next two while the
    class has not had the times tables or dividing yet.
  - *rows* (6x6): five products of the times tables ("7·8", "8·7", "56"); goal: "Sammle 6 Steine, die 56 ergeben!" Grade 2: the core rows.
  - *back* (6x6): the way back: four results, every stone another task of dividing ("56:7", "24:3").
  - *mixed* (6x6, board 4 in grade 4, board 1 from grade 5): four values a board, each stone another writing
    of its value ("6", "4+2", "9−3", "2·3", "12:2", at most 5 characters); no two stones on a fresh board look
    alike. Goal: "Sammle 6 Steine, die 29 ergeben!"
  - *numbers as words* (5x5, from grade 3: English dragons on boards 1, 2 and 4, Italian ones on boards 2 and
    4): the same, but the goal names the number in the dragon's language ("Sammle 6 Steine, die eleven
    ergeben!") and one stone in about five is the word. To twenty in grade 3, tens to a hundred from grade 4
    (`GEMS_NUMBER_WORDS`, words in `src/data/numberwords.js`); only words of at most 7 letters.
  - *sums* (6x6, board 3 from grade 5): plain numbers; three in a line that add up to the goal ("Lege Reihen, die
    90 ergeben!"). Fifties to 1000 (`GEMS_BY_GRADE`): few different stones, so a board offers about ten moves. With wide ranges a
    board had three, and a simulated child worked out some thirty pairs of stones for each move.
  - *words* (5x5, German from grade 2, Italian from grade 3): the three word kinds, in the dragon's language.
    From grade 3 German boards add words whose kind the ending does not show (`GEMS_TRICKY_WORDS`: "Essen",
    "golden"). No word kinds in English: "run", "drink", "cold" are of two kinds.
  Text is one size per board and never under 14 px, measured in the page (the same on
  the cards of Drachen-Paare: a word that does not fit at 14 px is not dealt); so German words have at
  most 8 letters, Italian and English ones 7 ("montagna" does not fit). The page font is the system's, so a
  phone sets it a little differently; the limits leave 1–4 px of 58.
  A run is 4 boards of 2 goals; a goal has 5 swaps, right or wrong, and ends reached or "Fast!" – the run goes
  on either way. 6 of 8 goals win. Lines of another class clear but do not count; new stones are chosen so
  that they lay no line by themselves. One hint a goal after 14 s without a swap: a stone that can lay a line
  lights up, not where it goes. When no goal move is left the same stones are laid out anew.
  The run is sized by the search, not by swaps. A simulated child reads about 140 number stones and works out
  about 55 pairs of sum stones in a maths run (about 8 minutes at 2 s a stone and 4 s a pair – both guesses),
  and reads about 135 words in a word run (2–4 minutes). 5 boards of 3 goals of 9 came to 500–600 stones. Measured over 300 runs each: who
  knows what belongs together wins every run in 16 swaps; blind swapping reaches under 1 of 8 goals and never
  wins; leaning on the hints reaches 1–2 of 8 and wins at most 1 run in 100.
  The shell asks before a midi game is left (`options.confirmLeave`). Not built: word–translation sets, keeping a run when the child leaves.
  Why stones go away is shown: swapped stones glide, the finished line lights up and is named above the board for
  1.6 s ("4+2, 9−3 und 2·3: alle ergeben 6"), then they fall. The rule of the round stands above the board all the
  time. Which lines a swap finishes is pure (`triplesIn` in `rules.js`).

- **Verliebte Zahlen** (`lovers`): two boards of six pairs a round (4x3 stones, loose in an old garden wall), the target in a heart. Tap two
  stones that make the target together: a right pair leaves and the dragon says the sum ("3 + 7 = 10. Die beiden
  sind verliebt!"), a wrong pair wobbles, stays, and the dragon says what the two make ("4 + 7 = 11. Das passt
  noch nicht."), never the partner. The round always ends; it counts as won with at most 4 wrong pairs, otherwise
  the end offers "Nochmal". Boards by grade in `LOVERS_BY_GRADE` (`src/data/lovers.js`): grade 1 10 and 10;
  grade 2 20 and 100 by tens; grade 3 100 by fives and 100 by ones; from grade 4 100 by ones and 1000 by fifties.
  Simulated: a child who knows the pairs and slips once in twenty wins at least 97 % of rounds, blind tapping
  none. With `math:range` closed, a board beyond last year's numbers gives way to the largest board that fits
  them (grade 2: 20 and 20). Backdrop `game-lovers` by the artist.
- **Brückenbauer** (`builder`): a construction game with real physics. A round is three bridges over calm water, four on foot; within a budget without steel two. The drive over a finished bridge takes about five seconds, a tap lets it go on at once. The
  number work is the building: planks carry lengths and have to add up to the gap (5 + 3 = 8), any sum and any
  order will do; the board on top shows the sum so far with a "?" for what is missing, and a plank that is too long is
  answered with the sum it would make, not with by how much.
  Where two planks meet is a joint that needs struts, dragged from joint to joint: to rocks and pillars that hold,
  or to loose knots that hold only as part of a triangle. Then the child's own dragon rolls over it with its cart.
  Planks bend, wood turns yellow and red with its load. If it gives way the dragon splashes, laughs and flies
  back; the bridge is whole again, the weak place is marked and the same bridge is improved.
  - *Rounds*: train rounds and cart rounds take turns. Every second cart round has a budget: the board shows the money, every piece carries its length and its price
    (the market's prices, `src/data/prices.js`), wood pushes and pulls, a rope is cheaper and only pulls. At "Los!" the child types the bill, the dragon says what is left or what is
    too much. The money is what the hint costs in wood and a fifth more, so the hinted bridge can always be paid.
    From grade 2 on, in the second round with a budget, steel is sold too (`steel` in `src/data/builder.js`): a girder reaches further and carries twice as much, but costs more. Such a round ends at a place whose only rock
    lies far to one side (`ledge`, `spur`), where wood is too short.
  - *The train*: the dragon stands in a harness in front of one to three wagons (`wagons` in the level, `src/data/builder.js`), waits
    beside the gap while the child builds, rolls up for loading and walks ahead over the bridge; at the far bank it lifts off and
    tows the rest from above. If the bridge gives way it hovers, the load of every wagon that falls tumbles, splashes and drifts, and the
    dragon fishes the wagon out. Only the first wagon counts for the bridge (`crossing.js`); `train.js` and `tumble.js` only follow.
    The wagons behind carry other goods than the task's, so nothing on them is counted along.
  - *The land* (`landscape.js`): put together from painted parts, seven lands. The back (`back-<land>.webp`: sky, mountains, hills, river) goes round without a seam and begins anywhere; two pairs
    of banks with their trees stand before it, cut out (`bank-<land>-<r|l>-<left|right>.webp`, the river goes off to the right or to the left). All parts have one eye, one line of the road and
    one water line, so any left bank goes with any right one at any width of the gap; `parts.js` draws the lots, every bridge stands at another place. The banks move more than the back when the camera
    comes closer. Cut by `scripts/build-builder-lands.py`. Rock, standing stone, ledges and the near shore are single pieces (`painted.js`, `scripts/build-bridge-pieces.py`). Without the pictures
    all of it is drawn by code (`backdrop.js`).
  - *Low, wide window* (a phone on its side): one row of planks at the foot, bubble and sum in one row at the top;
    the name is hidden there. Under 360 px of width the banks are narrower, up to 480 px of height the shore lies over the
    water, and "Los!" gives width to the planks.
  - *Taking back*: a tap on a laid plank; on one shorter than two fingers the tap counts for the plank where its middle is
    nearer than the joint.
  - *Two verdicts, never mixed*: the sum decides whether the deck is closed, the physics whether it holds.
  - *Who crosses decides what is worked out*: people on foot, a cart, the ember train. Every round has two kinds of work: the planks,
    and on foot nothing else; the cart's load (asked at the first "Los!": supplies lie on the places, the most the wagon may carry
    is right, "4 + ? = 10" in grades 1 and 2, "? · 8 kg = 40 kg" from grade 3); the train's weight, typed ("Wagen 8 kg, 5
    Honigtöpfe je 6 kg"), as soon as the deck is closed, before that there are no struts. Rules in `load.js` and `weight.js`,
    what a grade gets in `BUILDER_LOADS` and `BUILDER_WEIGHTS`.
  - *Never the same round*: a round has two bridges of the stage the child has reached; which two, their order and the planks that lie ready are chance.
    Stages: simple gaps on two rocks or one rock in the middle; knots and hanging; wide and slanted; frames and heavy wagons (from grade 2); the largest
    (from grade 3).
  - *Loading the wagon*: eight supplies with weights of their own. Grades 1 and 2 count up to the full number, from grade 3 rows (so many of one kind) and sums
    (which supplies fill the wagon exactly), up to 100, from grade 4 up to 1000.
  - *What counts*: a thing is right when the first choice that is settled is right (a plank let go over the gap, the
    weight that is typed, the load at "Los!"); a miss costs that credit and nothing else. A round is won when the bridges
    hold and 7 of 10 things were right at the first go (`tallyOf`, `neededOf` in `rules.js`); else the dragon says how
    many were and asks for another round. The game never works a sum out before the child has settled: the board says
    the number of a plank once it lies, a load that is too heavy is told as a weight.
  - *Levels* (13) and rounds as data in `src/data/builder.js`. The grade sets what a cell is worth and how it is
    written: plain numbers, tasks of the grade (`mathsTask`), decimals from grade 6. English and Italian dragons
    have number words on the planks from grade 3 (the board shows the numerals). Not offered to German
    dragons. Rounds won are kept on the device (`builder`), later rounds are harder.
  - *Physics* (`truss.js`): weights on stiff springs, 16 small steps for each 1/60 s; the load of a bar is
    read straight from its spring. A second judge in the tests (equations of balance, `tests/builder-static.mjs`)
    agrees with the drive to 0.04. Tests prove for every level and every order of planks that a bridge that holds
    exists with the struts given, that planks alone fall, and that a square folds which one diagonal saves.
  - *End*: 5 splashes in a round and the dragon takes a break; "Nochmal" goes on at the same bridge. After 2
    splashes at one bridge a dashed line shows a strut that helps; following the hints alone leads to a bridge
    that holds. Simulated (60 rounds each): building at random wins 0–15 % of rounds (15 % in
    `hang`/`gorge`, at most 5 % elsewhere); building with a plan always wins.

- **Drachenflug** (`race`, a 16-bit racer seen from behind; the owner: "dragon gliding instead of race car"): the
  child's own dragon glides low over a winding way with hills. A finger anywhere on the picture says where it
  flies; the way is one broad path without lanes, bends carry it outwards, and the dragon settles into the nearest arch.
  Every question has two to five gates side by side (`src/games/how-many.js`), never more than fit the window: three below
  320 px, four from 320, five from 360; four boards only for answers of at most seven characters, five for five. A question
  with two gates is only asked while guessing wins fewer than 3 % of the flights. The answers
  hang as boards over their gate from the moment the question is asked and grow as the gate comes; the question stands
  right above them. The dragons are the painted ones seen from behind; the drawn ones fly until those are ready. The flight ends in the home of the dragon that flew.
  Right gate: a gust of wind, a roll and sparks; wrong gate: a soft cloud, slower for a moment, the right answer
  stays on the board, then a tailwind (at most 35 %) makes up for the missing gust. Word problems are not asked here:
  reading and working them out takes longer than the way to a gate. Nothing ends early. Three other dragons fly along beside the way and never through a gate, so
  following one tells nothing; the place follows from the right gates only (2, `needed` − 2 and `needed` of them
  pass one dragon each), so first place and a won race are the same thing.
  The way is measured in seconds, not metres: 7–8 s from question to gate in grades 1–4 (8 gates, 6 win), 4.6 s plus
  reading time from grade 5 (10 gates, 7 win). The gust is paid for with extra metres, so a fast child does not get
  less time. This is no countdown: a gate that comes too early costs one gate, not the race. The last two seconds
  before a gate are straight and level. A race takes 66–82 s when all is right, 74–88 s when all is wrong.
  Simulated (2000 races each): no finger, one lane for ever or fidgeting wins 1–3 %; a child who knows 75 % of
  the answers wins 66–76 %, 85 % wins 88–95 %, 95 % wins 99 %.
  Questions come from the task engine. Exactly one gate may be right, which `tests/games-race.test.mjs` proves: maths
  answers are read back as values, language items are checked for a wrong answer that is right elsewhere. Four kinds with
  overlapping groups are left out, and words that mean nearly the same are never offered against each other
  (`src/tasks/oneRight.js`, shared with Funkenfluss; the pairs were found by reading the lists, not by a machine).
  The dragon from behind is drawn by code in the colours and marks of its painting (`src/data/dragonBacks.js`, one
  row per species; `src/games/race/back.js`), because the painted sheets show it from the side only. The land is that of
  the dragon's category (`src/data/raceLands.js`); a water dragon flies along a river.

- **Rechen-Trio** (`src/games/trio/`, data in `src/data/trio.js`; the owner's maths match-3): number stones in the niches of an old wall, 6x6, every
  second row half a stone further to the right, so a stone touches up to six others. Two neighbours
  change places; it counts when any three stones that hang together then make a sum, a + b = c or a · b = c. Every sum lights up and
  floats up written out on its own, its stones go, new ones grow in on the spot. Other boards read the same three stones as minus
  (c − a = b) or as division (c : a = b). Three boards a game, six sums each; nothing can be lost: no count of moves, after 14 s a stone
  worth moving lights up, after 14 s more its neighbour. By grade: grade 1 plus to 10, plus and minus to 20; grade 2 plus and minus to 100
  (two digits and one digit), the rows of 2, 5 and 10; grade 3 all rows, division, minus to 100; from grade 4 rows from 3, division, tens
  (6 · 70 = 420). No 0 and no 1 where it is multiplied. A board never shows a finished sum and always has a few swaps that make one: 3 to 9
  of the 85 (up to 21 where the board has only the numbers to 10 or 20), so a sum is looked for and not hit blindly.
  Other than in the prototype: no points, no chains (new stones finish no sum), no colours for an easy mode (the hint does
  that), no pairs to 10 (that is "Verliebte Zahlen"); two sums at once are praised.

- **Drachengeschichten** (`src/games/story/`, stories in `src/data/stories/`, listed in `src/data/stories.js`; owner, 25 Dec 2026: "Reading trainings ? Text
  comprehension?"): an open book. A story has four pages of two to four sentences under a painting that is in the game already; the child reads a page, then it asks two
  things that stand on it, eight a round, six of them right at the first choice. The answers are two to five strips of paper under the text (never more than three
  lines of them), or the sentence itself is tapped in the text ("Welcher Satz sagt …?"). After every answer the sentence that proves it is marked with
  a yellow pen, so a wrong one teaches, too. The text stays in sight: it is read again, not remembered. 51 stories, all written for the game, and one put together anew out of the dragon book for classes 1 to 4: 26 in German (1–2,
  2–3, 3–5, 5–8, 8–11, 10–13; tales, factual texts, an essay), 15 in English from grade 3, 10 in Italian from grade 3 (asked in German up to grade 7); every class has at least four.
  Right answers light the lamps of the chapter "Texte verstehen" in the exercise book (`src/data/reading.js`), which shows how to find an answer in a text and is practised with a story.
  What a factual one says is looked up; the comment above it says when, and which figures.
  Every page has three questions and asks two, and a story comes again only after the others (`fresh.js`).
- **Reading aloud** (`src/voice/`; owner, 25 Dec 2026: "Speech to text to monitor reading. Grade fluidity and intonation with bonuses?"): "Ich lese vor" turns the microphone
  on, the dragon listens, small bars move with the voice. No speech to text: on Android the browser sends the voice to a server for that. The device itself measures how loud
  and how high the voice is, 50 times a second, and forgets the sound at once: from that come pace, pauses between sentences and melody (`reading.js`).
  The dragon praises one thing that was fine and gives up to two extra stars; nothing is ever taken away, and "Gelesen" does without a microphone.
- **Wanderkarte** (`src/games/hike/`, numbers and words in `src/data/hike.js`; owner, 28 Dec 2026: "map reading"; "Not so gridlike map"; "dashes common ? Not 'maßstab' or explicit distances ? More realistic map (painterly stadtplan, park plan, etc. Or topomap)"):
  a hiking map on a sheet of parchment, a leg of the footpath to the market (four places) and a game of its own (seven). The dragon says where it wants to go, the child taps the place; the way there is marked, a miss is explained by what the map shows.
  Every map is made anew: crossings lie freely, ways bend, a lake with a brook and bridges, woods, fields and houses grow round them (`land.js`, `grown.js`, both pure). It is a flat sheet, so no dragon stands on it: a dot shows where one is.
  By class after LehrplanPLUS (HSU 1/2 and 3/4, Lernbereich 5.1; Mathematik 3/4; Geographie 5; notes in the devlog): 1 signs, left and right, two ways added in steps; 2 metres, what is missing to 100 m, the shorter of two ways;
  3 compass and kilometres; 4 half directions, contour lines, the highest place; 5 centimetres and scale (1 : 10 000 to 1 : 50 000), heights between lines; 6 how many lines a way climbs, how long one walks; 7 the slope in per cent; 8 walking time with the climb; 9 the angle of a way (tan); 11 the mean slope over two ways. From 7 on at most two questions of a round only name a direction. In the languages: directions and places read in German, English and Italian.
- **Bedtime** (`src/care/bedtime.js`, `src/care/evening.js`, `src/data/evening.js`): the bedtime of the child's grade (19:30 in grade 1 to 22:30 in grade 13); a hatchling falls asleep
  an hour and a quarter earlier, a grown dragon half an hour later. Three quarters of an hour before it is tired and wishes for a story (a book in its thought bubble); read to, it lies down.
  Said once when it is soon and once when it is late, at home or on the map. Nothing is locked: a sleeping dragon that is called wakes up.

## Idea pool

Picked by the owner from this pool (2026-11-16, chat export read on 2026-12-22): "Yes. Sudoku/kenken, alchemy &kitchen, treasure coordinates math
variant and geology variant, 2048, chain calc (select correct next node in labyrinth/cave explore / map explore)". These come first.

### Numbers and arithmetic

- **Target number**: reach 24 from four numbers using + − × ÷.
- **Balance scale**: put weights on both sides until it levels – equations, later solving for x.
- **Bowling or darts**: knock down pins whose numbers sum to the target, or subtract from 301.
- **Number pyramid (Zahlenmauer)**: fill the missing bricks. A standard Grundschule format.
- **Number path**: draw a path through a grid so the running total hits the goal.
- **Higher or lower**: compare two terms (3 × 8 or 5 × 5), then fractions and decimals.
- **Fraction kitchen**: cut and combine food portions to feed the dragon exactly ¾.
- **Maths match-3** (built: Rechen-Trio, see above): connect three tiles into a valid equation (3, 4, 12). Owner: "match 2, match 3 based on verliebte zahlen and simple 3 part
  add, subtract, multiply equations. Match many (multiplication row ~ color),..." and, on 2026-12-22, their prototype (`math-match3-v18.jsx` in
  the local reference folder): 6x6, swapping two neighbours counts when touching stones make a + b = c or a × b = c, also diagonally; several
  equations at once and chains count more; the equation floats up; new stones grow in on the spot. The prototype's pairs to 10 are "Verliebte Zahlen".
- **Match many**: collect as many touching stones of one times-table row as you find; the row takes the place of the colour (owner's words above).
- **Times-table ride** (owner's prototype "Ridgeline Rows"): ride downhill, numbers of the chosen row help, all others hurt.

### Space, time and measures

- **Clock tower**: set the hands to the time shown, or read the time before the bell rings.
- **Mirror cave**: complete a symmetric crystal pattern.
- **Tangram or pentomino**: fill a dragon silhouette, later with area counting.
- **Treasure grid**: follow coordinates to dig, then negative coordinates in grade 5.
- **Angle shot**: estimate the angle to hit the target (Gymnasium geometry).
- **Potion mixing**: units and conversion, such as 250 ml + ¼ l.

### Language

- **Word snake**: collect letters in the right order to spell the word.
- **Wake the dragon**: guess letters; the dragon slowly wakes up (hangman without the gallows).
- **Sentence builder**: put word tiles in order – English word order, German cases.
- **Bubble sort**: pop only nouns, or only verbs, or sort words by article (der, die, das).
- **Listen and tap**: hear the English word and tap the picture or the translation.
- **Latin ending forge**: attach the right ending to a stem.

### Logic and memory

- **Pattern continuation**: which gem comes next in the sequence.
- **Simon says**: repeat a growing sequence of dragon sounds, with numbers as a variant.
- **Sudoku 4×4**, later KenKen with arithmetic cages.
- **Sorting gates**: route items by rule (even or odd, prime or not, divisible by 3).

### Fit to the game

- Calm puzzle games (pyramid, balance, tangram, KenKen) suit calm dragons; fast ones suit lively dragons.
- Pure logic games carry no curriculum items, so they fit best as earned fun or mood boosters, not as care tasks.
