import test from 'node:test';
import assert from 'node:assert/strict';
import { BOARDS, GOAL_LINE, NEEDED, POND_OF, STEP_KINDS, TRIES, drawnOut, isNextTo, isRight, isWay, fitsOn, isWon, kindOf, lostLine, newRound, ponds, step, takenBack, tooMuchLine, totalOf, triesLine, whyWrong } from '../src/games/path/rules.js';
import { NEAR, neighboursOf, waysThrough } from '../src/games/path/pond.js';
import { seeded } from './seeded.mjs';

const rounds = (grade, count = 40) => { const random = seeded(grade * 17); return Array.from({ length: count }, () => newRound({ grade, random })); };

const ALL = Object.values(ponds).flat();
// a straight-edged pond of 4 x 4 stones, for what is easier to follow on rows
const square = Array.from({ length: 16 }, (_, cell) => [cell % 4 + 0.5, Math.floor(cell / 4) + 0.5]), rows4 = { stones: square, box: 4, near: neighboursOf(square) };

test('nobody has to ask which stones are neighbours: those lie close together, all others clearly further apart, and none covers another', () => {
    assert.ok(ALL.length >= 8);
    for (const { stones, box } of ALL) {
        stones.forEach(([x, y], one) => {
            assert.ok(Math.min(x, y) >= 0.49 && Math.max(x, y) <= box - 0.49, 'inside the pond');
            stones.slice(0, one).forEach(([a, b]) => { const far = Math.hypot(a - x, b - y); assert.ok(far < NEAR ? far > 0.95 && far < 1.15 : far > 1.4, `${far.toFixed(2)} stones apart`); });
        });
        const [start, goal] = [stones[0], stones.at(-1)];
        assert.ok(goal[0] + goal[1] > start[0] + start[1] + 2, 'from the upper left to the lower right');
    }
});

test('a stone is wide enough for a finger where the pond is 216 px wide, in a window of 320 x 568', () => {
    for (const { box } of ALL) assert.ok(216 / box >= 48, `${(216 / box).toFixed(1)} px`);
});

test('the ways through a pond: neighbours only, all of them known, none too short, and every stone lies on one', () => {
    assert.ok(isNextTo(0, 1, rows4) && isNextTo(0, 4, rows4) && !isNextTo(3, 4, rows4) && !isNextTo(0, 5, rows4) && !isNextTo(0, 0, rows4));
    assert.equal(waysThrough(square).length, 184);
    assert.equal(new Set(waysThrough(square).map((way) => way.join())).size, 184);
    for (const [kind, least, most, shortest] of [['small', 9, 13, 4], ['large', 120, 340, 5]]) {
        for (const pond of ponds[kind]) {
            assert.ok(pond.ways.length >= least && pond.ways.length <= most, `${kind}: ${pond.ways.length} ways`);
            for (const way of pond.ways) {
                assert.ok(way.length >= shortest && way[0] === 0 && way.at(-1) === pond.stones.length - 1);
                assert.ok(way.every((stone, n) => n === 0 || isNextTo(way[n - 1], stone, pond)) && new Set(way).size === way.length);
            }
            assert.ok(pond.stones.every((_, stone) => pond.ways.some((way) => way.includes(stone))));
        }
    }
});

test('every board can be solved, by its own way and by few others', () => {
    for (let grade = 2; grade <= 8; grade++) {
        const right = { small: 0, large: 0 }, all = { small: 0, large: 0 };
        for (const round of rounds(grade)) {
            assert.equal(round.length, BOARDS);
            assert.ok(round.every(({ pond }, n) => pond !== round[n - 1]?.pond), 'another pond every time');
            for (const board of round) {
                const { ways, stones } = board.pond, kind = POND_OF[board.mode];
                assert.ok(ponds[kind].includes(board.pond));
                assert.equal(board.cells.length, stones.length);
                assert.ok(isWay(board, board.solution) && isRight(board, board.solution), `grade ${grade} ${board.mode}`);
                assert.ok(board.prompt.length > 0);
                right[kind] += ways.filter((way) => isRight(board, way)).length;
                all[kind] += ways.length;
                if (board.mode !== 'below') for (const way of ways) assert.ok(totalOf(board, way) >= 0);
                for (const cell of board.cells) assert.ok(cell.text.length <= 3, cell.text);
            }
        }
        assert.ok(right.small / all.small < 0.13, `grade ${grade}: ${right.small / all.small} of the ways in small ponds are right`);
        if (all.large) assert.ok(right.large / all.large < 0.05, `grade ${grade}: ${right.large / all.large} of the ways in large ponds are right`);
    }
});

test('boards fit the grade', () => {
    const modes = (grade) => new Set(rounds(grade).flat().map((board) => board.mode));
    assert.deepEqual([...modes(2)], ['sum']);
    assert.deepEqual([...modes(3)].sort(), ['multiples', 'sum']);
    assert.deepEqual([...modes(4)].sort(), ['multiples', 'signed', 'sum']);
    for (const board of rounds(2).flat()) {
        assert.ok(board.cells.every((cell) => cell.value >= 1 && cell.value <= 9));
        assert.ok(board.target <= 81);
    }
    for (const board of rounds(4).flat().filter((each) => each.mode === 'multiples')) {
        assert.ok(board.factor >= 2 && board.factor <= 10);
        assert.ok(board.cells.every((cell) => cell.value >= 1 && cell.value <= board.factor * 10));
    }
});

test('any way with the right numbers counts; a broken way never does', () => {
    const board = { mode: 'sum', pond: rows4, start: 0, goal: 15, target: 7, cells: Array.from({ length: 16 }, () => ({ value: 1, text: '1' })) };
    assert.ok(isRight(board, [0, 1, 2, 3, 7, 11, 15]));
    assert.ok(isRight(board, [0, 4, 8, 12, 13, 14, 15]));
    assert.ok(!isRight(board, [0, 1, 5, 4, 8, 12, 13, 14, 15]), 'nine cells are not seven');
    assert.ok(!isRight(board, [0, 1, 2, 3, 7, 11]), 'not at the goal');
    assert.ok(!isRight(board, [0, 5, 10, 15, 11, 7, 15]), 'jumps and a cell twice');
    const rows = { ...board, mode: 'multiples', factor: 3, target: null, cells: board.cells.map((_, cell) => ({ value: [0, 1, 2, 3, 7, 11, 15].includes(cell) ? 6 : 5 })) };
    assert.ok(isRight(rows, [0, 1, 2, 3, 7, 11, 15]) && !isRight(rows, [0, 4, 8, 12, 13, 14, 15]));
});

test('drawing: a neighbour is added, a cell on the way takes it back, anything else changes nothing', () => {
    assert.deepEqual(step([0], 1, rows4), [0, 1]);
    assert.deepEqual(step([0, 1], 5, rows4), [0, 1, 5]);
    assert.deepEqual(step([0, 1, 5], 1, rows4), [0, 1]);
    assert.deepEqual(step([0, 1, 5], 5, rows4), [0, 1, 5]);
    assert.deepEqual(step([0, 1, 5], 0, rows4), [0]);
    assert.deepEqual(step([0, 1], 10, rows4), [0, 1]);
    assert.deepEqual(step([0, 1, 2, 3], 4, rows4), [0, 1, 2, 3], 'the end of a row is not next to the start of the next');
});

// A child who reckons: walks on, does not step where the total would overshoot (adding) or onto a number
// outside the row, enters the goal only when the total fits, and steps back when stuck.
// -> cell-steps taken, forwards and back; never a wrong way handed in.
function reckoning(board, random) {
    let steps = 0;
    const fits = (way, cell) => {
        if (kindOf(board)) return kindOf(board).has(board.cells[cell].value);
        const total = totalOf(board, [...way, cell]);
        if (cell === board.goal) return total === board.target;
        return board.mode !== 'sum' || total + board.cells[board.goal].value <= board.target;
    };
    const walk = (way) => {
        if (way.at(-1) === board.goal) return isRight(board, way);
        const open = board.cells.map((_, cell) => cell).filter((cell) => isNextTo(way.at(-1), cell, board.pond) && !way.includes(cell) && fits(way, cell));
        for (const cell of open.map((each) => [random(), each]).sort((a, b) => a[0] - b[0]).map((pair) => pair[1])) {
            steps += 1;
            if (walk([...way, cell])) return true;
            steps += 1;
        }
        return false;
    };
    assert.ok(walk([board.start]));
    return steps;
}

test('from class 5 on: ways below 0, rows of 11 to 19, square numbers and primes; a topic the class has not had is left out', () => {
    const boards = (grade, closed) => { const random = seeded(grade * 23); return Array.from({ length: 60 }, () => newRound({ grade, random, closed })).flat(); };
    const share = (list, mode) => list.filter((board) => board.mode === mode).length / list.length;
    assert.ok(share(boards(8), 'below') > share(boards(5), 'below') + 0.08, 'from class 7 on the way leads below 0 more often');
    for (const grade of [5, 8, 10, 13]) {
        const all = boards(grade), modes = (list) => [...new Set(list.map((board) => board.mode))].sort(), plain = grade < 7 ? ['signed'] : []; // class 5 and 6 still have ways that stay above 0
        assert.deepEqual(modes(all), ['below', 'large', 'primes', ...plain, 'squares']);
        assert.deepEqual(modes(boards(grade, ['math:negativeSums'])), ['large', 'primes', ...plain, 'squares']);
        assert.deepEqual(modes(boards(grade, ['math:power'])), ['below', 'large', 'primes', ...plain]);
        assert.deepEqual(modes(boards(grade, ['math:negativeSums', 'math:power', 'math:percent'])), ['large', 'primes', ...plain]);
        assert.deepEqual(modes(boards(grade, ['math:primes'])), ['below', 'large', ...plain, 'squares']);
        const squares = new Set([...Array(20)].map((_, n) => (n + 1) ** 2)), prime = (n) => n > 1 && [...Array(n)].every((_, by) => by < 2 || n % by);
        for (const board of all) {
            const onWay = board.solution.map((cell) => board.cells[cell].value), values = board.cells.map((cell) => cell.value);
            assert.ok(isRight(board, board.solution), board.mode);
            if (board.mode === 'below') {
                assert.ok(board.target < 0 && board.target >= -99, `arrives at ${board.target}`);
                assert.match(board.prompt, /bei −\d+ ankommt!$/);
                assert.ok(board.cells.slice(1).every((cell) => /^[+−][1-9]$/.test(cell.text)) && /^(−\d{1,2}|\d)$/.test(board.cells[0].text), board.cells[0].text);
            } else if (board.mode === 'large') {
                assert.ok(board.factor >= 11 && board.factor <= 19 && onWay.every((value) => value % board.factor === 0) && values.every((value) => value >= 1 && value <= 190));
                assert.equal(board.prompt, `Geh nur über Zahlen aus der ${board.factor}er-Reihe!`);
            } else if (board.mode === 'squares') {
                assert.ok(onWay.every((value) => squares.has(value)) && values.some((value) => !squares.has(value)) && values.every((value) => value >= 1 && value < 420));
                assert.equal(board.prompt, 'Geh nur über Quadratzahlen!');
            } else if (board.mode === 'primes') {
                assert.ok(onWay.every(prime) && values.some((value) => !prime(value)) && values.every((value) => value >= 1 && value < 100));
                assert.ok(values.filter((value) => !prime(value)).every((value) => value % 2 === 1), 'no even number gives itself away');
                assert.equal(board.prompt, 'Geh nur über Primzahlen!');
            }
        }
    }
    const square = { mode: 'squares', cells: [{ value: 49, text: '49' }, { value: 50, text: '50' }] }, primes = { mode: 'primes', cells: [{ value: 7, text: '7' }, { value: 91, text: '91' }] };
    assert.deepEqual(whyWrong(square, [0, 1]), { line: '50 ist keine Quadratzahl.', cell: 1 });
    assert.deepEqual(whyWrong(primes, [0, 1]), { line: '91 ist keine Primzahl.', cell: 1 });
    assert.equal(whyWrong({ mode: 'below', target: -7, cells: [{ value: 2 }, { value: -5 }] }, [0, 1]).line, 'Du kommst bei −3 an, nicht bei −7.');
});

test('four of five boards win; who reckons finds every way in a short round, who draws any way does not win', () => {
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
    for (const grade of [2, 3, 4, 5, 10]) {
        const random = seeded(grade + 40);
        let won = 0;
        const steps = [];
        for (let i = 0; i < 400; i++) {
            const round = newRound({ grade, random });
            steps.push(round.reduce((sum, board) => sum + reckoning(board, random), 0));
            const found = round.filter((board) => {
                const { ways } = board.pond;
                for (let attempt = 0; attempt < TRIES; attempt++) if (isRight(board, ways[Math.floor(random() * ways.length)])) return true;
                return false;
            }).length;
            if (isWon(found)) won += 1;
        }
        steps.sort((a, b) => a - b);
        assert.ok(steps[200] <= 130, `grade ${grade}: a round takes ${steps[200]} steps`);
        assert.ok(won / 400 < 0.05, `grade ${grade}: drawing any way wins ${won / 400}`);
    }
});

test('a wrong way: the line names the real reason, on every kind of board', () => {
    const seen = new Set();
    for (const board of rounds(4, 12).flat()) {
        for (const way of board.pond.ways.filter((each) => !isRight(board, each))) {
            const { line, cell } = whyWrong(board, way);
            seen.add(board.mode);
            if (board.mode === 'multiples') {
                assert.ok(board.cells[cell].value % board.factor !== 0);
                assert.ok(way.slice(0, way.indexOf(cell)).every((each) => board.cells[each].value % board.factor === 0), 'the first one is named');
                assert.equal(line, `${board.cells[cell].value} ist nicht in der ${board.factor}er-Reihe.`);
            } else {
                assert.equal(cell, null);
                assert.equal(line, board.mode === 'signed' ? `Du kommst bei ${totalOf(board, way)} an, nicht bei ${board.target}.` : `Zusammen sind das ${totalOf(board, way)}, nicht ${board.target}.`);
                assert.notEqual(totalOf(board, way), board.target);
            }
        }
    }
    assert.deepEqual([...seen].sort(), ['multiples', 'signed', 'sum']);
});

test('a way rolls back to its start and is drawn from it, one cell at a time', () => {
    assert.deepEqual(takenBack([0, 1, 4, 5]), [[0, 1, 4], [0, 1], [0]]);
    assert.deepEqual(drawnOut([0, 1, 4]), [[0], [0, 1], [0, 1, 4]]);
});

test('tries, goal and the end of a round in words', () => {
    assert.deepEqual([3, 1, 0].map(triesLine), ['Noch 3 Versuche', 'Noch 1 Versuch', 'Alle Versuche benutzt']);
    assert.equal(GOAL_LINE, 'Schaffst du 4 von 5?');
    assert.equal(lostLine(2, 'Luma'), '2 von 5 Wegen gefunden. Luma hat gern mit dir gespielt. Schaffst du 4?');
});

test('Zahlenweg: every stone has one of the shapes, and no two neighbours the same one', () => {
    for (const { near, looks } of ALL) {
        assert.equal(looks.length, near.length);
        assert.equal(new Set(looks).size, STEP_KINDS);
        looks.forEach((look, stone) => { assert.ok(look >= 1 && look <= STEP_KINDS); for (const other of near[stone]) assert.notEqual(looks[other], look); });
    }
});

test('class 1: a short way within the numbers the class has had, and no way ever adds up past them', () => {
    for (const most of [10, 20]) {
        const random = seeded(most + 3), targets = new Set();
        let single = 0;
        for (let i = 0; i < 300; i++) for (const board of newRound({ grade: 1, random, most })) {
            assert.equal(board.mode, 'sum');
            assert.equal(board.most, most);
            assert.ok(board.solution.length <= 5 && isRight(board, board.solution));
            assert.ok(board.target >= most * 0.6 - 1 && board.target <= most, `${board.target} of ${most}`);
            assert.ok(board.cells.every(({ value }) => value >= 1 && value <= 4));
            targets.add(board.target);
            if (board.pond.ways.filter((way) => isRight(board, way)).length === 1) single += 1;
            // every way the finger can draw: stepped stone by stone, it stops before it goes past the largest number, and the right way is never stopped
            for (const way of board.pond.ways) {
                let drawn = [way[0]];
                for (const cell of way.slice(1)) { const on = step(drawn, cell, board.pond, board); if (on === drawn) break; drawn = on; }
                assert.ok(totalOf(board, drawn) <= most);
                if (isRight(board, way)) assert.deepEqual(drawn, way);
                else if (drawn.length < way.length) assert.ok(!fitsOn(board, drawn, way[drawn.length]));
            }
        }
        assert.ok(targets.size >= 3, [...targets].join());
        assert.ok(single / 1500 > 0.8, `one right way on ${single} of 1500 boards`);
    }
    assert.equal(tooMuchLine(10), 'Mehr als 10 geht hier nicht.');
    const later = newRound({ grade: 2, random: seeded(5) })[0];
    assert.ok(!('most' in later) && fitsOn(later, later.solution.slice(0, 1), later.solution[1]), 'later classes have no such limit');
});
