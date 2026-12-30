// Which chapter of the exercise book an answer in a game counts for (src/tasks/chapters.js), game by game; the last test walks all games, so none is forgotten.
// A chapter the child's grade does not have is dropped where it is counted (src/storage/chapters.js); here every id has to be one of the grade a line or band begins in.
import test from 'node:test';
import assert from 'node:assert/strict';
import { seeded } from './seeded.mjs';
import { DIG_BANDS, DIG_CHAPTERS } from '../src/data/dig.js';
import { chapterOf as digChapter, newRound as digRound } from '../src/games/dig/rules.js';
import { DOUBLE_BANDS } from '../src/data/double.js';
import { newRound as sortRound } from '../src/games/articles/rules.js';
import { SORTS_BY_GRADE } from '../src/data/sorts.js';
import { chapterOf as clockChapter, newRound as clockRound } from '../src/games/clock/rules.js';
import { ORDERS } from '../src/data/slice.js';
import { newRound as bridgeRound } from '../src/games/bridge/rules.js';
import { newRound as doubleRound } from '../src/games/double/rules.js';
import { LOVERS_BY_GRADE } from '../src/data/lovers.js';
import { chapterOf as loversChapter, newRound as loversRound } from '../src/games/lovers/rules.js';
import { newBoard as pairsBoard } from '../src/games/pairs/rules.js';
import { CHAPTER_OF, COUNTED, TRIES, newRound as pathRound } from '../src/games/path/rules.js';
import { newPyramid } from '../src/games/pyramid/rules.js';
import { SQUARES, chapterOf as rideChapter, rowsFor } from '../src/games/ride/rules.js';
import { chapterOf as orderChapter, createOrders } from '../src/games/slice/rules.js';
import { TREASURE_BANDS, TREASURE_CHAPTERS } from '../src/data/treasure.js';
import { newRound as sentenceRound } from '../src/games/sentence/rules.js';
import { chapterOf as treasureChapter, newRound as treasureRound } from '../src/games/treasure/rules.js';
import { newRound as compareRound } from '../src/games/compare/rules.js';
import { boardsFor as trioBoards } from '../src/games/trio/rules.js';
import { chapterOf as mazeChapter, newRound as mazeRound } from '../src/games/maze/rules.js';
import { chapterOf as sudokuChapter, newRound as sudokuRound } from '../src/games/sudoku/rules.js';
import { chapterOf as gearsChapter, newRound as gearsRound } from '../src/games/gears/rules.js';
import { newRound as tidyRound } from '../src/games/tidy/rules.js';
import { tidyChapter } from '../src/data/tidy.js';
import { hikeChapter } from '../src/data/hike.js';
import { orderChapter as kitchenChapter } from '../src/data/kitchen.js';
import { newRound as kitchenRound } from '../src/games/kitchen/rules.js';
import { newHike } from '../src/games/hike/rules.js';
import { chapterOf } from '../src/tasks/chapters.js';
import { unitsOf } from '../src/tasks/units.js';

const GRADES = Array.from({ length: 13 }, (_, i) => i + 1);

test('Zahlenweg: a way counts for the chapter of its kind of board', () => {
    const first = { sum: 2, multiples: 3, signed: 4, below: 5, large: 5, squares: 5, primes: 5 }; // the grade a kind of board comes in (data/curriculum.js)
    for (const [mode, grade] of Object.entries(first)) assert.ok(chapterOf(CHAPTER_OF[mode], grade), mode);
    for (const grade of GRADES) for (const board of pathRound({ grade, random: seeded(grade) })) assert.equal(board.chapter, CHAPTER_OF[board.mode], `grade ${grade}`);
    assert.ok(COUNTED >= 1 && COUNTED < TRIES); // not the way that is found at the last go
});

test('Zahlenmauer: every brick counts for sums, in a wall with numbers below 0 for sums of whole numbers; the boards of Verliebte Zahlen name their chapter from class 5 on', () => {
    for (const grade of GRADES) for (let seed = 1; seed <= 30; seed++) {
        const wall = newPyramid({ grade, random: seeded(seed) }), plain = newPyramid({ grade, random: seeded(seed), closed: ['math:negativeSums'] });
        const boards = loversRound({ grade, random: seeded(seed) }).boards;
        assert.equal(plain.chapter, 'math:plus'); // classes 1 to 5 have it; a later class does not, and nothing is counted
        assert.equal(wall.chapter, grade < 5 ? 'math:plus' : 'math:negativeSums');
        if (grade <= 5) assert.ok(chapterOf(wall.chapter, grade), `grade ${grade}`);
        if (grade < 5) { assert.ok(boards.every((board) => !board.chapter), `grade ${grade}`); continue; }
        for (const board of boards) {
            assert.equal(board.chapter, board.writes ? `math:${{ decimal: 'decimalSums', fraction: 'fractionSums', percent: 'percent' }[board.writes.at(-1)]}` : board.stones.some((stone) => stone < 0) ? 'math:negativeSums' : undefined);
        }
    }
    for (const { from, boards } of LOVERS_BY_GRADE) for (const { chapter } of boards.flat()) if (chapter) assert.ok(from >= 5 && chapterOf(chapter, from), `${chapter} in class ${from}`);
});

test('Obstsalat: a bowl counts for the chapter of its line, in the subject the line stands under', () => {
    const counted = [];
    for (const [subject, lines] of Object.entries(ORDERS)) for (const line of lines) {
        const id = orderChapter(line), kind = line.counts ?? line.needs;
        assert.equal(id, kind ? `${subject}:${kind}` : null, `${subject} ${line.make}`);
        if (id) { assert.ok(chapterOf(id, line.from), `${id} in grade ${line.from}`); counted.push(id); }
    }
    assert.ok(counted.includes('math:times') && counted.includes('german:spelling') && counted.includes('english:topic') && counted.includes('italian:italianTopic'));
    for (const make of ['result', 'even', 'divisors', 'squares', 'primes', 'match']) assert.ok(Object.values(ORDERS).flat().filter((line) => line.make === make).every((line) => orderChapter(line) === null), make); // they mix kinds
    for (const subject of Object.keys(ORDERS)) for (const grade of GRADES) for (const order of createOrders({ subject, grade, random: seeded(grade), closed: [] })) {
        assert.ok(order.chapter === null || /^(math|german|english|italian):\w+$/.test(order.chapter), `${subject} ${grade}: ${order.chapter}`);
    }
});

test('Buchstaben-Brücke: a German word counts for spelling, the plural, foreign words or terms, a translated one for the chapter of words it stands in', () => {
    const asks = { 'Wie heißt die Mehrzahl?': 'german:plural', 'Wie heißt das Fremdwort?': 'german:foreignWord', 'Wie heißt das?': 'german:term' };
    for (const grade of GRADES) {
        for (const word of bridgeRound({ subject: 'german', grade, random: seeded(grade) }).words) {
            assert.equal(word.chapter, asks[word.prompt] ?? 'german:spelling', word.answer);
            if (grade >= 7) assert.ok(chapterOf(word.chapter, grade), `${word.chapter} in grade ${grade}`);
        }
        for (const subject of ['english', 'italian']) for (const word of bridgeRound({ subject, grade, random: seeded(grade + 40) }).words) {
            if (grade < 3) { assert.match(word.chapter, /^german:(spelling|plural)$/); continue; } // no words of that language yet: German ones
            const german = word.clue.replace(/^(der|die|das) /, ''), unit = unitsOf(subject, grade).find((each) => each.id === word.chapter);
            if (word.chapter) assert.ok(chapterOf(word.chapter, grade) && unit.words.includes(german), `${subject} ${grade}: ${word.clue} in ${word.chapter}`);
            else assert.ok(!unitsOf(subject, grade).some((each) => each.words.includes(german)), `${subject} ${grade}: ${word.clue}`);
        }
    }
    assert.ok(chapterOf('german:spelling', 2) && chapterOf('german:plural', 3));
});

test('Schneeball-Doppel: a doubling counts for the chapter of its band', () => {
    for (const band of DOUBLE_BANDS) assert.ok(chapterOf(band.chapter, band.fromGrade), `${band.chapter} in grade ${band.fromGrade}`);
    for (const grade of GRADES) { const { band, values } = doubleRound({ grade, random: seeded(grade) }); assert.equal(band.chapter.startsWith('math:'), true); if (values[0] < 0 && !band.per) assert.equal(band.chapter, 'math:negativeSums'); }
});

test('Reihen-Rutsch: numbers of the row count for the times tables', () => {
    for (const grade of [2, 3, 4, 5]) for (const row of rowsFor(grade)) assert.ok(chapterOf(rideChapter(row), grade), `grade ${grade}, ${row}`);
    assert.equal(rideChapter(SQUARES), 'math:power');
});

test('Uhrenturm: every clock counts for the clock or for spans of time, whichever the class has; reckoned ones never for the clock', () => {
    for (const grade of GRADES) for (let seed = 1; seed <= 10; seed++) for (const item of clockRound({ grade, random: seeded(seed) })) {
        const id = clockChapter(item, grade);
        assert.equal(id, grade <= 3 && !item.how ? 'math:clock' : grade >= 2 && grade <= 4 ? 'math:timeSpans' : null, `grade ${grade}`);
        if (id) assert.ok(chapterOf(id, grade));
    }
});

test('Steinschatz: every find counts for the chapter of its clue, one the class its band begins in has', () => {
    for (const band of DIG_BANDS) for (const kind of new Set(band.kinds)) {
        const id = digChapter(band, { kind });
        assert.equal(id, band.heights ? 'math:negativeSums' : DIG_CHAPTERS[kind], kind);
        assert.ok(id && chapterOf(id, band.fromGrade), `${id} in class ${band.fromGrade}`);
    }
    for (const grade of GRADES) for (const clue of digRound({ grade, random: seeded(grade) }).clues) assert.ok(DIG_CHAPTERS[clue.kind], clue.kind);
});

test('Schatzkarte: a treasure counts for the task of its way (what is missing, dividing) or for points in the grid; a way that is only counted out for nothing', () => {
    const seen = new Set();
    for (const grade of GRADES) for (let seed = 1; seed <= 12; seed++) {
        const round = treasureRound({ grade, random: seeded(seed) });
        for (const [index, clue] of round.clues.entries()) {
            const id = treasureChapter(clue);
            if (clue.kind === 'way') assert.equal(id, index === 0 ? null : TREASURE_CHAPTERS[clue.sort], `grade ${grade}`); // the first way shows how it goes: plain steps
            else assert.equal(id, TREASURE_CHAPTERS[clue.kind] ?? null); // vectors have no chapter yet
            if (id) { seen.add(id); assert.ok(GRADES.some((year) => year <= grade && chapterOf(id, year)), `${id} up to class ${grade}`); } // a later class may have left the chapter behind: nothing is counted then
        }
    }
    assert.deepEqual([...seen].sort(), [...new Set(Object.values(TREASURE_CHAPTERS))].sort());
    assert.ok(TREASURE_BANDS.length);
});

test('Wörter sortieren: a German round counts for the chapter of its sign, one the class has; translations count nowhere', () => {
    for (const { from, kinds } of SORTS_BY_GRADE) { // a sign may be of an earlier year (then nothing is counted), but never of none, and a class always has one of its own
        for (const kind of kinds) assert.ok(GRADES.some((year) => year <= from && chapterOf(`german:${kind}`, year)), `${kind} up to class ${from}`);
        assert.ok(kinds.some((kind) => chapterOf(`german:${kind}`, from)), `class ${from}`);
    }
    for (const grade of GRADES) for (let seed = 1; seed <= 8; seed++) {
        const german = sortRound({ subject: 'german', grade, random: seeded(seed) });
        assert.ok(SORTS_BY_GRADE.findLast(({ from }) => from <= grade).kinds.some((kind) => german.chapter === `german:${kind}`), `grade ${grade}: ${german.chapter}`);
        if (grade >= 3) for (const subject of ['english', 'italian']) assert.equal(sortRound({ subject, grade, random: seeded(seed) }).chapter, undefined);
    }
});

test('Verliebte Zahlen: every pair counts for the chapter of its board, in classes 1 to 4 for the number pairs', () => {
    for (const grade of GRADES) for (let seed = 1; seed <= 20; seed++) for (const board of loversRound({ grade, random: seeded(seed) }).boards) {
        const id = loversChapter(board);
        assert.equal(id, board.chapter ?? 'math:numberPairs');
        if (grade <= 4) assert.ok(id === 'math:numberPairs' && chapterOf(id, grade), `grade ${grade}`);
    }
});

test('Drachen-Paare: the two cards of a pair name the same chapter: a sum its task\'s, words their board\'s; translations none', () => {
    const boards = { 'Wort und Artikel: der, die, das': 'german:article', 'Wort und Wortart': 'german:wordKind', 'Bild und Wort': 'german:pictureWord', 'Fremdwort und Bedeutung': 'german:foreignWord' };
    const seen = new Set();
    for (const subject of ['math', 'german', 'english', 'italian']) for (const grade of GRADES) for (let seed = 1; seed <= 12; seed++) {
        const board = pairsBoard({ subject, grade, random: seeded(seed), shown: () => true, drawn: true });
        for (const card of board.cards) {
            const other = board.cards.find((each) => each !== card && each.value === card.value && each.side !== card.side);
            assert.equal(card.chapter, other.chapter, board.prompt);
            if (board.prompt in boards) assert.equal(card.chapter, boards[board.prompt]);
            else if (/^Deutsch und /.test(board.prompt)) assert.equal(card.chapter, undefined);
            else assert.match(card.chapter ?? 'math:', /^math:/, board.prompt);
        }
        seen.add(board.prompt);
        if (boards[board.prompt]) assert.ok(GRADES.some((year) => year <= grade && chapterOf(boards[board.prompt], year)), `${board.prompt} in class ${grade}`);
    }
    for (const prompt of Object.keys(boards)) assert.ok(seen.has(prompt), prompt);
});

test('Satz-Baumeister: an English or Italian sentence counts for a chapter of its class wherever the game is played, a German one nowhere', () => {
    for (const grade of GRADES) {
        assert.equal(sentenceRound({ subject: 'german', grade, random: seeded(grade) }).chapter, null);
        for (const [subject, first] of [['english', 5], ['italian', 6]]) {
            const { sentences, chapter } = sentenceRound({ subject, grade, random: seeded(grade) });
            if (grade < first) { assert.equal(sentences.length, 0, `${subject} in class ${grade}`); continue; }
            assert.ok(chapter?.startsWith(`${subject}:`) && chapterOf(chapter, grade), `${subject} in class ${grade}: ${chapter}`);
        }
    }
});

test('Was ist mehr?, Trio, Rechenhöhle, Sudoku, Küche, Wanderung, Räderwerk and Aufräumhöhle name chapters there are, and in every class some that it has', () => {
    const from = {
        compare: (grade, random) => compareRound({ grade, random }).map(({ chapter }) => chapter),
        trio: (grade) => trioBoards(grade).map((board) => `math:${board.chapter ?? board.kind}`),
        maze: (grade, random) => mazeRound({ grade, random }).map((tunnel) => mazeChapter(tunnel, (id) => chapterOf(id, grade))),
        sudoku: (grade, random) => sudokuRound({ grade, random }).flatMap(({ sums }) => sums.filter(Boolean).map(sudokuChapter)),
        kitchen: (grade, random) => kitchenRound({ grade, random }).orders.map(({ kind }) => kitchenChapter(kind, (id) => chapterOf(id, grade))).filter(Boolean),
        tidy: (grade, random) => tidyRound({ grade, random }).map((shelf) => tidyChapter(shelf, (id) => chapterOf(id, grade))).filter(Boolean),
        gears: (grade, random) => gearsRound({ grade, random }).map((machine) => gearsChapter(machine, (id) => chapterOf(id, grade))).filter(Boolean),
        hike: (grade, random) => newHike({ grade, random, size: { wide: 3.8, high: 5.9, writing: 0.148 } }).tasks.map(({ kind }) => hikeChapter(kind, (id) => chapterOf(id, grade))).filter(Boolean),
    };
    const upTo = { tidy: 8, gears: 8, kitchen: 11, compare: 13, trio: 10, maze: 13, sudoku: 13, hike: 9 }; // later the class has other things to do than these games can ask
    for (const [game, ids] of Object.entries(from)) for (const grade of GRADES) {
        const all = [1, 2, 3].flatMap((seed) => ids(grade, seeded(seed * 17 + grade)));
        for (const id of all) assert.ok(GRADES.some((year) => chapterOf(id, year)), `${game} ${grade}: ${id}`);
        if (grade <= upTo[game]) assert.ok(all.some((id) => chapterOf(id, grade)), `${game} counts nothing in class ${grade}`);
    }
});

test('every game tells the exercise book of its answers, or is named here as one that does not', async () => {
    const { readFileSync } = await import('node:fs');
    const { GAMES } = await import('../src/games/games.js');
    const { GAME_CHAPTERS } = await import('../src/data/lessons.js');
    const WHOLE = Object.keys(GAME_CHAPTERS); // a won round counts for what the game teaches beside its sums
    const SILENT = ['story']; // reading a story: there is no chapter for it
    for (const { id } of GAMES) {
        const source = readFileSync(new URL(`../src/games/${id}/${id}.js`, import.meta.url), 'utf8');
        const tells = /\b(counted|answered)\(|'task:right'/.test(source);
        assert.ok(tells || WHOLE.includes(id) || SILENT.includes(id), `${id} tells the exercise book nothing: count its answers (games/counted.js) or name it here`);
        assert.ok(!(tells && SILENT.includes(id)), `${id} counts by now: take it out of the list`);
    }
    for (const id of [...WHOLE, ...SILENT]) assert.ok(GAMES.some((game) => game.id === id), id);
});
