import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { NEEDED, TUNNELS, apply, isWon, levelFor, newRound, reckoned, signText } from '../src/games/maze/rules.js';
import { GROUND, SHEET, START, doorRoom, doorsAt, lampsAt, onGround, rocksAt, seenFrom, signsAt, sizeAt, stopsAt, trail, waysIn } from '../src/games/maze/layout.js';
import { CAVES, MAZE_BY_GRADE, MAZE_TEXT, SHINE, seenBehind } from '../src/data/maze.js';
import { WAYS_IN } from '../src/data/mazeWalls.js';
import { seeded } from './seeded.mjs';

const GRADES = [1, 2, 3, 4, 5, 6, 7, 9, 10, 13];
const dealt = new Map(); // the same draws are dealt once for all tests
function rounds(grade, count = 60, closed = []) {
    const id = `${grade} ${count} ${closed}`, random = seeded(grade * 31 + 7);
    if (!dealt.has(id)) dealt.set(id, Array.from({ length: count }, () => newRound({ grade, random, closed })));
    return dealt.get(id);
}
const chance = (seed) => { const random = seeded(seed); return () => random(); };

test('a chain runs through the whole round: each cave starts with the number the last one led to', () => {
    for (const grade of GRADES) {
        for (const round of rounds(grade)) {
            assert.equal(round.length, TUNNELS);
            round.forEach((tunnel, index) => {
                assert.equal(tunnel.signs.length, levelFor(grade).steps[index]);
                let value = tunnel.from;
                for (const sign of tunnel.signs) assert.equal(value = apply(value, sign), sign.to);
                assert.equal(tunnel.chambers[tunnel.right], value);
                if (index) assert.equal(tunnel.from, round[index - 1].signs.at(-1).to);
            });
        }
    }
});

test('two to five different openings, one of them right', () => {
    for (const grade of GRADES) {
        for (const round of rounds(grade)) assert.deepEqual([...new Set(round.map(({ chambers }) => chambers.length))].sort(), [2, 3, 4, 5]);
        for (const { chambers, signs } of rounds(grade).flat()) {
            assert.equal(new Set(chambers).size, chambers.length);
            assert.equal(chambers.filter((value) => value === signs.at(-1).to).length, 1);
            for (const value of chambers) assert.ok(Number.isInteger(value) && value >= Math.min(0, levelFor(grade).lowest));
        }
    }
});

test('the numbers fit the grade, and nothing hard has to be carried in the head', () => {
    const TABLE = 10;
    for (const grade of GRADES) {
        const level = levelFor(grade);
        for (const { from, signs } of rounds(grade).flat()) {
            let value = from;
            for (const { kind, by, to } of signs) {
                assert.ok(Number.isInteger(to) && to >= level.lowest && to <= level.highest, `grade ${grade}: ${to}`);
                assert.ok(Math.abs(to) <= 200 || to % 10 === 0, `grade ${grade} carries ${to}`);
                const factor = kind === 'times' ? value : kind === 'divide' ? to : null;
                if (factor !== null) assert.ok(Math.abs(factor) <= TABLE || factor % 10 === 0 || (Math.abs(by) === 2 && Math.abs(factor) <= 100), `grade ${grade}: ${value} ${signText({ kind, by })}`);
                assert.notEqual(to, value);
                value = to;
            }
        }
    }
    assert.ok(rounds(1).flat().every(({ signs }) => signs.every(({ kind }) => kind === 'plus' || kind === 'minus')));
    assert.ok(rounds(2).flat().every(({ signs }) => signs.every(({ kind, by }) => !['times', 'divide'].includes(kind) || [2, 5, 10].includes(by))));
    assert.ok(rounds(4).flat().every(({ signs }) => signs.every(({ to }) => to > 0)));
    assert.ok(rounds(5).flat().some(({ signs }) => signs.some(({ to }) => to < 0)));
    assert.ok(rounds(7).flat().some(({ signs }) => signs.some(({ kind, by }) => kind !== 'minus' && by < 0)));
});

test('what the class has not had yet is left out, in the first grade of a row only', () => {
    const kinds = (list) => new Set(list.flat().flatMap(({ signs }) => signs.map(({ kind }) => kind)));
    assert.ok(!kinds(rounds(2, 60, ['math:times', 'math:divide'])).has('times'));
    assert.ok(rounds(2, 60, ['math:range', 'math:times', 'math:divide']).flat().every(({ signs }) => signs.every(({ to }) => to <= 20)));
    for (const closed of [['math:range', 'math:overTen'], ['math:overTen']]) assert.ok(rounds(1, 60, closed).flat().every(({ signs }) => signs.every(({ to }) => to <= 10)));
    assert.ok(rounds(5, 60, ['math:negativeSums']).flat().every(({ signs }) => signs.every(({ to }) => to >= 0)));
    assert.ok(!kinds(rounds(5, 60, ['math:power'])).has('square'));
    assert.ok(rounds(7, 60, ['math:negativeTimes']).flat().every(({ signs }) => signs.every(({ by }) => by > 0)));
    assert.deepEqual(levelFor(6, ['math:negativeSums']), levelFor(6));
    for (const [grade, kind, topic] of [[9, 'root', 'math:squareRoot'], [10, 'log', 'math:logValue']]) assert.ok(kinds(rounds(grade)).has(kind) && !kinds(rounds(grade - 1)).has(kind) && !kinds(rounds(grade, 60, [topic])).has(kind), kind);
});

test('a round is not won by tapping at random, nor by the size of the numbers', () => {
    const picks = {
        random: ({ chambers }, roll) => Math.floor(roll() * chambers.length),
        smallest: ({ chambers }) => chambers.indexOf(Math.min(...chambers)),
        largest: ({ chambers }) => chambers.indexOf(Math.max(...chambers)),
        middle: ({ chambers }) => chambers.indexOf([...chambers].sort((a, b) => a - b)[1]),
    };
    for (const grade of [1, 3, 5, 7, 9, 10]) {
        const all = rounds(grade, 400); // dealt once, all ways of picking are tried on them
        for (const [name, choose] of Object.entries(picks)) {
            const roll = chance(5);
            const won = all.filter((round) => isWon(round.filter((tunnel) => choose(tunnel, roll) === tunnel.right).length)).length / all.length;
            assert.ok(won < 0.08, `grade ${grade}, ${name}: ${won}`);
        }
    }
    assert.ok(isWon(NEEDED) && !isWon(NEEDED - 1));
});

test('signs and steps are written the German way', () => {
    assert.equal(signText({ kind: 'plus', by: 5 }), '+ 5');
    assert.equal(signText({ kind: 'minus', by: 12 }), '− 12');
    assert.equal(signText({ kind: 'times', by: -3 }), '· (−3)');
    assert.equal(signText({ kind: 'square', by: 2 }), 'hoch 2');
    assert.deepEqual(reckoned({ from: 7, signs: [{ kind: 'plus', by: 5, to: 12 }, { kind: 'times', by: 2, to: 24 }] }), ['7 + 5 = 12', '12 · 2 = 24']);
    assert.deepEqual(reckoned({ from: -4, signs: [{ kind: 'square', by: 2, to: 16 }] }), ['(−4) · (−4) = 16']);
    assert.deepEqual(reckoned({ from: 49, signs: [{ kind: 'root', by: 2, to: 7 }, { kind: 'plus', by: 1, to: 8 }, { kind: 'log', by: 2, to: 3 }] }), ['√49 = 7', '7 + 1 = 8', 'log₂\u00a08 = 3']);
    assert.deepEqual(['root', 'log'].map((kind) => signText({ kind, by: 2 })), ['√', 'log₂']);
});

test('everything stands on the sheet, and signs keep clear of each other, the dragon and the openings', () => {
    const inside = ([x, y]) => x > 0 && x < SHEET.wide && y > 0 && y < SHEET.high;
    for (const count of new Set(MAZE_BY_GRADE.flatMap(({ steps }) => steps))) {
        const signs = signsAt(count);
        assert.equal(signs.length, count);
        assert.equal(stopsAt(count).length, count + 1);
        assert.ok([...signs, ...stopsAt(count), START, ...doorsAt(5)].every(inside));
        signs.forEach(([x, y], index) => {
            assert.ok(x > 50 && x < SHEET.wide - 50 && y > Math.max(...doorsAt(5).map((door) => door[1])) + 30, `sign ${index + 1} of ${count}`);
            assert.ok(index === 0 || y < signs[index - 1][1] - 40, 'the next sign stands farther up the trail');
            assert.ok(Math.abs(x - START[0]) > 90 || y < START[1] - 110, 'not where the dragon starts');
        });
        for (const many of [2, 3, 4, 5]) {
            const [way, ...branches] = trail(count, many), thresholds = doorsAt(many).map(onGround), far = ([x, y], [toX, toY]) => Math.hypot(toX - x, toY - y);
            assert.equal(branches.length, many - 1, 'the trail runs on to one opening, a branch leads to each of the others');
            assert.deepEqual([way, ...branches].map((one) => one.at(-1)).sort(), [...thresholds].sort(), 'every opening is reached');
            const leaves = branches.map(([first]) => first);
            const off = ([x, y], [fromX, fromY], [toX, toY]) => { const t = Math.min(1, Math.max(0, ((x - fromX) * (toX - fromX) + (y - fromY) * (toY - fromY)) / ((toX - fromX) ** 2 + (toY - fromY) ** 2 || 1))); return far([x, y], [fromX + t * (toX - fromX), fromY + t * (toY - fromY)]); };
            for (const leave of leaves) assert.ok(Math.min(...way.slice(1).map((point, index) => off(leave, way[index], point))) < 3, 'a branch begins on the trail');
            for (const [index, leave] of leaves.entries()) for (const other of leaves.slice(index + 1)) assert.ok(far(leave, other) > 30, 'never two branches out of one point');
            for (const [x, y] of [way, ...branches].flat()) assert.ok(Math.abs(x) < GROUND.reach && y >= 0 && y <= GROUND.deep, `${x} ${y} lies on the ground`);
        }
    }
    assert.equal(sizeAt(START[1]), 1);
    for (const many of [2, 3, 4, 5]) {
        // the way the dragon takes into an opening: from where it stands last, never back down, to that threshold
        for (const count of [1, 2, 3]) waysIn(count, many).forEach((way, door) => {
            assert.deepEqual(way[0], stopsAt(count).at(-1));
            assert.deepEqual(way.at(-1), doorsAt(many)[door]);
            assert.ok(way.every(([, y], index) => !index || y <= way[index - 1][1]), `opening ${door + 1} of ${many} after ${count} signs`);
        });
        const doors = doorsAt(many), wide = doorRoom(many);
        assert.equal(doors.length, many);
        assert.ok(doors.every(([x, y], i) => sizeAt(y) >= 0.5 && sizeAt(y) < 0.6 && x - wide / 2 > -8 && x + wide / 2 < SHEET.wide + 8 && (!i || x - doors[i - 1][0] >= wide)), `${many} openings beside each other`);
        assert.ok(wide * 246 / 360 >= 48, 'large enough for a finger on the narrowest phone');
    }
});

test('the ground lies before the same eye as the things on it: twice as far away is half as large', () => {
    assert.deepEqual(onGround([SHEET.wide / 2, SHEET.high]), [0, GROUND.deep]);
    const [near, far] = [START[1], doorsAt(3)[0][1]], span = (y) => onGround([200, y])[0] - onGround([160, y])[0];
    assert.ok(Math.abs(span(near) / span(far) - sizeAt(far) / sizeAt(near)) < 0.01);
});

test('every wall has its picture, its openings lie side by side, and behind each is another cavern', () => {
    const there = (name) => assert.ok(existsSync(new URL(`../public/art/${name}.webp`, import.meta.url)), name);
    for (const many of [2, 3, 4, 5]) {
        there(`maze/wall-${many}`);
        assert.equal(WAYS_IN[many].length, many);
        WAYS_IN[many].forEach(({ at, half, high }, index, all) => assert.ok(high > 30 && at - half > 0 && at + half < SHEET.wide && (!index || at - half > all[index - 1].at + all[index - 1].half + 8)));
        const firsts = new Set();
        for (let cave = 0; cave < TUNNELS; cave++) {
            const kinds = seenBehind(cave, many);
            assert.equal(new Set(kinds).size, many);
            firsts.add(kinds[0]);
            for (const kind of kinds) assert.match(SHINE[kind], /^\d+ \d+ \d+$/);
            for (const kind of kinds) for (const what of ['view-cave', 'heap']) there(`base/${what}-${kind}`);
        }
        assert.ok(firsts.size > 4);
    }
});

test('between and beside the openings lies something at the foot of the rock, in no cave the same thing twice', () => {
    for (const many of [2, 3, 4, 5]) {
        const rocks = rocksAt(many);
        assert.equal(rocks.length, many + 1);
        for (const [middle, half] of rocks) assert.ok(half > 0 && WAYS_IN[many].every((way) => Math.abs(middle - way.at) >= half + way.half - 0.01), `${many}: ${middle}`);
    }
    for (const { foot } of CAVES) assert.equal(new Set(foot).size, 6);
});

test('the dragon is seen from as high up as the ground it stands on', () => {
    for (const y of [START[1], 300, 188]) { // a square of the ground looks as much flatter as the eye looks down on it
        const [across] = onGround([SHEET.wide / 2 + 1, y]), deep = onGround([0, y + 0.5])[1] - onGround([0, y - 0.5])[1];
        assert.ok(Math.abs(Math.tan(seenFrom(y)) - across / deep) < 0.01, `${y}: ${seenFrom(y)}`);
    }
    assert.ok(seenFrom(START[1]) < 0.8, 'its face is still seen');
});

test('the caves use pictures that exist, and the words fit a phone', () => {
    for (const { things, foot } of CAVES) for (const art of [...things.map((thing) => thing.art), ...foot]) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
    const lines = [`${MAZE_TEXT.goal(NEEDED, TUNNELS)} ${MAZE_TEXT.start}`, `${MAZE_TEXT.count(2, TUNNELS)}. ${MAZE_TEXT.goal(NEEDED, TUNNELS)}`, MAZE_TEXT.then('−100'), ...MAZE_TEXT.right, ...MAZE_TEXT.dead];
    for (const line of lines) assert.ok(line.length <= 62, line);
});

test('at every sign the lamp floats where no sign is, in low, wide and tall windows', () => {
    // as maze.css draws them, in the measure of the dragon (--u): the lamp with a number of four signs, a board with its longest words, the result under it
    const LAMP = { off: 38, wide: 100, high: 89, up: 4 }, BOARD = { half: 58, high: 25 }, RESULT = { top: 19, high: 28, half: 42 };
    const apart = (a, b) => Math.max(b.left - a.right, a.left - b.right, b.top - a.bottom, a.top - b.bottom);
    // how far apart things stand for their size: --x and --y over --u in a low wide window, on a phone held upright, on a tall one, and between them
    for (const [wide, tall] of [[1.5, 0.9], [1.25, 0.9], [1, 1.05], [1, 1.45]]) {
        for (const count of new Set(MAZE_BY_GRADE.flatMap(({ steps }) => steps))) {
            const signs = signsAt(count), stops = stopsAt(count), lamps = lampsAt(count);
            assert.equal(lamps.length, count);
            stops.forEach(([x, y], stop) => { // the last one: where the trail parts, the lamp still where it was at the last sign
                const [left, lower] = lamps[Math.min(stop, count - 1)], size = sizeAt(y);
                const bottom = y * tall + (lower - LAMP.up) * size, near = x * wide + (left ? -1 : 1) * LAMP.off * size, far = near + (left ? -1 : 1) * LAMP.wide * size;
                const lamp = { left: Math.min(near, far), right: Math.max(near, far), top: bottom - LAMP.high * size, bottom };
                assert.ok(lamp.left > 0 && lamp.right < SHEET.wide * wide, `the lamp at stop ${stop + 1} of ${count} stays on the sheet`);
                signs.forEach(([signX, signY], index) => {
                    const grown = 0.6 + 0.4 * sizeAt(signY), board = { left: signX * wide - BOARD.half * grown, right: signX * wide + BOARD.half * grown, top: signY * tall - BOARD.high * grown, bottom: signY * tall + BOARD.high * grown };
                    assert.ok(apart(lamp, board) > 4, `stop ${stop + 1} of ${count}, ${wide} wide and ${tall} tall: the lamp keeps off sign ${index + 1}`);
                    const result = { left: signX * wide - RESULT.half, right: signX * wide + RESULT.half, top: signY * tall + RESULT.top, bottom: signY * tall + RESULT.top + RESULT.high };
                    if (index <= stop) assert.ok(apart(lamp, result) > 4, `stop ${stop + 1} of ${count}, ${wide} wide and ${tall} tall: the lamp keeps off the result of sign ${index + 1}`);
                });
            });
        }
    }
    const css = readFileSync(new URL('../src/games/maze/maze.css', import.meta.url), 'utf8');
    assert.match(css, /\.maze-number\.left \{ translate: calc\(-100% - 76 \* var\(--u\)\) calc\(var\(--lower, 0\) \* var\(--u\)\); \}/);
    assert.match(css, /left: calc\(38 \* var\(--u\)\);\s+bottom: calc\(4 \* var\(--u\)\);/);
});
