import test from 'node:test';
import assert from 'node:assert/strict';
import { NOUNS, VERBS, ADJECTIVES } from '../src/data/words.js';
import { BOARDS, COLLECT, GOALS, NEEDED, SIZE, TRIES, alike, areNeighbours, goalMoves, goalsFor, hintFor, isWon, linesIn, linesOfSwap, movesOn, newCells, reshuffled, swap } from '../src/games/gems/rules.js';
import { NUMBER_CLASSES, newClasses, stoneOf, textsOf } from '../src/games/gems/stones.js';
import { seeded } from './seeded.mjs';

// What a stone's writing comes to: the number behind "2·3" or "12:2".
function worth(text) {
    const parts = text.match(/^(\d+)(?:([+−·:])(\d+))?$/);
    const a = Number(parts[1]), b = Number(parts[3]);
    return { undefined: a, '+': a + b, '−': a - b, '·': a * b, ':': a / b }[parts[2]];
}

const board = (...rows) => rows.join('').split('').map((letter) => ({ value: letter, text: letter }));

test('stones of a class are the same number written differently, and fit a stone', () => {
    for (let grade = 2; grade <= 8; grade++) {
        const random = seeded(grade);
        for (let i = 0; i < 60; i++) {
            const { mode, classes } = newClasses({ subject: 'math', grade, random });
            assert.equal(mode, 'numbers');
            assert.equal(classes.length, NUMBER_CLASSES);
            assert.equal(new Set(classes.map((cls) => cls.value)).size, NUMBER_CLASSES);
            for (const cls of classes) {
                const texts = textsOf(cls);
                assert.equal(cls.plain, String(cls.value));
                assert.ok(texts.length >= 12, `grade ${grade}: ${cls.value} has only ${texts.length} writings`);
                assert.equal(new Set(texts).size, texts.length);
                for (const text of texts) {
                    assert.equal(worth(text), cls.value, `${text} is not ${cls.value}`);
                    assert.ok(text.length <= 6, text);
                }
                if (grade === 2) assert.ok(texts.every((text) => !/[·:]/.test(text)));
                const stone = stoneOf(random, cls, new Set(texts.slice(0, -1)));
                assert.deepEqual(stone, { value: cls.value, text: texts.at(-1) }, 'the one writing that is not on the board yet');
            }
        }
    }
});

test('language dragons sort words by their kind, in their language', () => {
    const KIND = new Map([...NOUNS.map((w) => [w, 'Nomen']), ...VERBS.map((w) => [w, 'Verben']), ...ADJECTIVES.map((w) => [w, 'Adjektive'])]);
    for (const [subject, grade, field] of [['german', 2, 'de'], ['italian', 3, 'it'], ['italian', 5, 'it'], ['english', 4, null], ['italian', 2, null], ['german', 1, null], ['math', 4, null]]) {
        const made = newClasses({ subject, grade, random: seeded(grade) });
        assert.equal(made.mode, field ? 'words' : 'numbers');
        if (!field) continue;
        assert.deepEqual(made.classes.map((cls) => cls.name), ['Nomen', 'Verben', 'Adjektive']);
        for (const cls of made.classes) {
            const texts = textsOf(cls);
            assert.ok(texts.length >= 9, `${subject}: only ${texts.length} ${cls.name}`);
            for (const text of texts) {
                assert.ok(text.length <= 8, text);
                assert.ok([...KIND].some(([word, kind]) => word[field] === text && kind === cls.name), text);
            }
        }
        const all = made.classes.flatMap(textsOf);
        assert.equal(new Set(all).size, all.length, 'a word lies in two kinds');
    }
});

test('lines are three or more of one class, in a row or a column', () => {
    const cells = board('aaab..', 'b.....', 'b.....', 'b..ccc', 'b.....', '.....d').map((stone, index) => (stone.value === '.' ? { value: `x${index}` } : stone));
    assert.deepEqual([...linesIn(cells)].sort((a, b) => a - b), [0, 1, 2, 6, 12, 18, 21, 22, 23, 24]);
    assert.ok(areNeighbours(0, 1) && areNeighbours(0, 6) && !areNeighbours(5, 6) && !areNeighbours(0, 7));
});

test('a swap counts only when it lays a line; every move is found', () => {
    const plain = board('aabcab', 'bcabca', 'cabcab', 'abcabc', 'bcabca', 'cabcab').map((stone, index) => ({ ...stone, text: `${stone.value}${index}` }));
    plain[2] = { value: 'q' }; plain[3] = { value: 'a' }; // a a q a: swapping the q with the a lays three
    assert.equal(linesOfSwap(plain, 2, 3).size, 3);
    assert.equal(linesOfSwap(plain, 2, 4).size, 0, 'not neighbours');
    assert.equal(linesOfSwap(plain, 30, 31).size, 0, 'lays nothing');
    assert.ok(movesOn(plain).some((move) => move.a === 2 && move.b === 3 && move.values.has('a')));
    for (const move of movesOn(plain)) assert.ok(linesOfSwap(plain, move.a, move.b).size >= 3);
});

test('a board starts calm, stays whole, and always offers the goal class', () => {
    for (const [subject, grade] of [['math', 2], ['math', 4], ['german', 2], ['italian', 3]]) {
        const random = seeded(grade + subject.length);
        for (let i = 0; i < 30; i++) {
            const { classes } = newClasses({ subject, grade, random });
            const goals = goalsFor(random, classes);
            assert.equal(new Set(goals).size, GOALS);
            let cells = newCells(random, classes, goals[0]);
            for (const goal of goals) {
                if (!goalMoves(cells, goal).length) cells = reshuffled(random, cells, classes, goal);
                for (let turn = 0; turn < 12; turn++) {
                    assert.equal(cells.length, SIZE * SIZE);
                    const most = Math.max(...classes.map((cls) => cells.filter((stone) => stone.value === cls.value).length));
                    assert.ok(most <= 22, `one class has ${most} of 36 stones`);
                    if (subject === 'math') assert.ok(alike(cells) <= 2, `${alike(cells)} stones look like another`);
                    assert.equal(linesIn(cells).size, 0, 'a line lies ready');
                    const moves = goalMoves(cells, goal);
                    assert.ok(moves.length > 0, 'no way to lay the goal class');
                    const hint = hintFor(random, cells, goal);
                    assert.ok(moves.some((move) => move.a === hint || move.b === hint));
                    const move = moves[Math.floor(random() * moves.length)];
                    const result = swap(random, cells, move.a, move.b, classes, goal);
                    assert.ok(result.laid && result.gained >= 3);
                    assert.ok(result.steps.length >= 1 && result.steps.every((step) => step.cells.length === SIZE * SIZE && step.cells.every(Boolean)));
                    cells = result.cells;
                }
            }
        }
    }
});

test('laying out anew keeps the stones', () => {
    const random = seeded(8);
    const { classes } = newClasses({ subject: 'math', grade: 3, random });
    const cells = newCells(random, classes, classes[0].value);
    const again = reshuffled(random, cells, classes, classes[1].value);
    assert.deepEqual(again.map((stone) => stone.text).sort(), cells.map((stone) => stone.text).sort());
    assert.equal(alike(cells), 0, 'a fresh board of numbers has no two stones alike');
    assert.equal(swap(random, cells, 0, 7, classes, classes[0].value).laid, false);
});

// Three players. Each gets TRIES swaps a goal. -> goals reached in a run.
const PLAYERS = {
    // knows which stones belong together
    knowing: (random, cells, goal) => { const move = goalMoves(cells, goal)[0]; return [move.a, move.b]; },
    // swaps any two neighbours
    blind: (random) => { for (;;) { const a = Math.floor(random() * 36), b = a + (random() < 0.5 ? 1 : SIZE); if (b < 36 && areNeighbours(a, b)) return [a, b]; } },
    // waits for the one hint a goal gives, pushes the marked stone around until a line lies, then swaps blindly
    hinted: (random, cells, goal, memo) => {
        if (memo.used) return PLAYERS.blind(random);
        memo.stone = memo.stone ?? hintFor(random, cells, goal);
        memo.around = memo.around ?? [memo.stone - 1, memo.stone + 1, memo.stone - SIZE, memo.stone + SIZE].filter((b) => b >= 0 && b < 36 && areNeighbours(memo.stone, b));
        const to = memo.around.pop();
        if (linesOfSwap(cells, memo.stone, to).size || !memo.around.length) memo.used = true;
        return [memo.stone, to];
    },
};

function run(random, subject, grade, player) {
    let reached = 0, swaps = 0;
    for (let b = 0; b < BOARDS; b++) {
        const { classes } = newClasses({ subject, grade, random });
        const goals = goalsFor(random, classes);
        let cells = newCells(random, classes, goals[0]);
        for (const goal of goals) {
            if (!goalMoves(cells, goal).length) cells = reshuffled(random, cells, classes, goal);
            let have = 0;
            const memo = {};
            for (let tries = 0; tries < TRIES && have < COLLECT; tries++) {
                const [a, c] = player(random, cells, goal, memo);
                const result = swap(random, cells, a, c, classes, goal);
                swaps += 1;
                if (result.laid) { have += result.gained; cells = result.cells; }
            }
            if (have >= COLLECT) reached += 1;
        }
    }
    return { reached, swaps };
}

test('who knows the classes wins every run; blind swapping and leaning on the hints do not', () => {
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
    for (const [subject, grade] of [['math', 2], ['math', 4], ['german', 2], ['italian', 3]]) {
        const random = seeded(grade * 5 + subject.length);
        const share = (player, runs = 300) => { let won = 0, swaps = 0, reached = 0; for (let i = 0; i < runs; i++) { const r = run(random, subject, grade, PLAYERS[player]); swaps += r.swaps; reached += r.reached; if (isWon(r.reached)) won += 1; } return { won: won / runs, swaps: swaps / runs, reached: reached / runs }; };
        const knowing = share('knowing'), blind = share('blind'), hinted = share('hinted');
        assert.equal(knowing.won, 1);
        assert.ok(blind.won < 0.05, `blind swapping wins ${blind.won}`);
        assert.ok(hinted.won < 0.05, `leaning on the hints wins ${hinted.won}`);
    }
});
