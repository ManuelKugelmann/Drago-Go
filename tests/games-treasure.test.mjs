import test from 'node:test';
import assert from 'node:assert/strict';
import { GRAPH_KINDS } from '../src/games/treasure/graphs.js';
import { CLUES, LEAST, NEEDED, bandFor, gridOf, isRight, isWon, newRound, slip } from '../src/games/treasure/rules.js';
import { TREASURE_BANDS, TREASURE_MARKS, TREASURE_TEXT } from '../src/data/treasure.js';
import { topicsOf } from '../src/tasks/topics.js';
import { seeded } from './seeded.mjs';

const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13];
const NO_MINUS = ['math:negativeSums'];
const STEP = { right: [1, 0], left: [-1, 0], up: [0, 1], down: [0, -1] };
const inGrid = (grid, { x, y }) => x >= grid.fromX && x <= grid.toX && y >= grid.fromY && y <= grid.toY;
const rounds = (grade, count = 150, more = {}) => Array.from({ length: count }, (_, seed) => newRound({ grade, random: seeded(seed * 31 + grade), ...more }));

test('the bands: every one names its place in the curriculum, and Grundschule is asked ways only', () => {
    for (const band of TREASURE_BANDS) assert.match(band.source, /^LehrplanPLUS (Grundschule|Gymnasium) M\d/, `${band.fromGrade}`);
    assert.deepEqual(TREASURE_BANDS.map((band) => band.fromGrade), [...TREASURE_BANDS.map((band) => band.fromGrade)].sort((a, b) => a - b));
    for (const grade of [1, 2, 3, 4]) assert.equal(bandFor(grade).kind, 'way');
    for (const grade of [5, 6, 9, 13]) assert.equal(bandFor(grade).kind, 'point');
    assert.equal(bandFor(0).fromGrade, 1);
});

test('a band that waits for a topic names one of its own grade, so the class can be asked about it', () => {
    const waiting = TREASURE_BANDS.filter((band) => band.needs);
    assert.equal(waiting.length, 7);
    for (const band of waiting) assert.ok(topicsOf('math', band.fromGrade).some((topic) => topic.id === band.needs), band.needs);
    assert.deepEqual(bandFor(8, ['math:functionValue']).asks, ['mirror'], 'no lines before the class has had them');
    assert.deepEqual(bandFor(8, ['math:equationPair']).asks, ['line']);
    assert.deepEqual(bandFor(8).asks, ['line', 'cross']);
    assert.equal(bandFor(9, ['math:quadraticValue', 'math:vertex']).fromGrade, 8);
    assert.deepEqual(bandFor(9, ['math:vertex']).asks, ['curve', 'cross']);
    assert.equal(bandFor(12, ['math:betweenPoints']).fromGrade, 11);
});

test('on the smallest map too every way is sound: no round keeps a way the generator gave up on', () => {
    for (const grade of [1, 2, 3, 4]) {
        for (const round of rounds(grade, 2500, { fit: { across: 5, up: 5 } })) {
            assert.equal(new Set(round.clues.map((clue) => `${clue.at.x}|${clue.at.y}`)).size, CLUES);
            for (const clue of round.clues) {
                const [x, y] = [clue.at.x - clue.start.x, clue.at.y - clue.start.y];
                assert.ok(x !== 0 && y !== 0 && Math.abs(x) !== Math.abs(y) && bandFor(grade).legs.includes(clue.legs.length));
                assert.ok(!round.marks.some((mark) => mark.x === clue.at.x && mark.y === clue.at.y));
            }
        }
    }
});

test('numbers below zero come in grade 5 only when the class has had them, from grade 6 always', () => {
    assert.equal(bandFor(5, NO_MINUS).from, 0);
    assert.equal(bandFor(5).from, -3);
    assert.equal(bandFor(6).from, -3);
    assert.equal(gridOf(bandFor(5, NO_MINUS)).toX, 6);
    assert.deepEqual(gridOf(bandFor(6)), { fromX: -3, toX: 3, fromY: -3, toY: 3, axes: true });
});

test('a round has its clues, every treasure lies on the map and no two in one place', () => {
    for (const grade of GRADES) {
        for (const round of rounds(grade)) {
            assert.equal(round.clues.length, CLUES);
            for (const clue of round.clues) assert.ok(inGrid(round.grid, clue.at), `grade ${grade}`);
            assert.equal(new Set(round.clues.map((clue) => `${clue.at.x}|${clue.at.y}`)).size, CLUES, `grade ${grade}`);
        }
    }
});

test('a way: its legs lead from the start to the treasure without leaving the map', () => {
    for (const grade of [1, 2, 3, 4]) {
        const band = bandFor(grade);
        for (const round of rounds(grade)) {
            for (const clue of round.clues) {
                assert.ok(band.legs.includes(clue.legs.length));
                let here = clue.start;
                clue.legs.forEach((leg, index) => {
                    assert.ok(leg.steps >= 1 && leg.steps <= band.most);
                    here = { x: here.x + STEP[leg.direction][0] * leg.steps, y: here.y + STEP[leg.direction][1] * leg.steps };
                    assert.ok(inGrid(round.grid, here));
                    assert.deepEqual(clue.way[index + 1], here);
                    if (index > 0) assert.notEqual(STEP[leg.direction][0] === 0, STEP[clue.legs[index - 1].direction][0] === 0, 'a leg turns a corner');
                });
                assert.deepEqual(here, clue.at);
                assert.equal(clue.note.lines.length, clue.legs.length);
            }
        }
    }
});

test('a way ends where a mixed-up reading does not: away from the start both ways, and by different amounts', () => {
    for (const grade of [1, 2, 3, 4]) {
        for (const round of rounds(grade)) {
            for (const clue of round.clues) {
                const [x, y] = [clue.at.x - clue.start.x, clue.at.y - clue.start.y];
                assert.ok(x !== 0 && y !== 0 && Math.abs(x) !== Math.abs(y), `grade ${grade}: ${JSON.stringify(clue.legs)}`);
            }
        }
    }
});

test('grades 1 and 2: the flag stands where the last treasure lay; grades 3 and 4: a way starts at a landmark of the plan', () => {
    for (const round of [...rounds(1), ...rounds(2)]) {
        assert.equal(round.marks.length, 0);
        round.clues.forEach((clue, index) => {
            assert.equal(clue.mark, 'flag');
            if (index > 0) assert.deepEqual(clue.start, round.clues[index - 1].at);
        });
    }
    for (const round of [...rounds(3), ...rounds(4), ...rounds(3, 300, { fit: { across: 5, up: 5 } })]) {
        assert.equal(round.marks.length, 3);
        for (const mark of round.marks) {
            for (const other of round.marks) assert.ok(mark === other || Math.abs(mark.x - other.x) > 1 || Math.abs(mark.y - other.y) > 1, 'landmarks stand apart');
        }
        round.clues.forEach((clue, index) => {
            const mark = round.marks.find((each) => each.id === clue.mark);
            assert.deepEqual(clue.start, { x: mark.x, y: mark.y });
            assert.ok(TREASURE_MARKS.some((each) => each.id === mark.id) && clue.note.title.endsWith(mark.at));
            assert.ok(!round.marks.some((each) => each.x === clue.at.x && each.y === clue.at.y), 'no treasure under a landmark');
            if (index > 0) assert.notEqual(clue.mark, round.clues[index - 1].mark, 'the next way starts somewhere else');
        });
    }
});

test('points: never the origin, few easy ones, and where numbers below zero are asked most points have one', () => {
    for (const [grade, closed] of [[5, NO_MINUS], [5, []], [6, []], [8, []], [12, []]]) {
        for (const round of rounds(grade, 150, { closed })) {
            const at = round.clues.map((clue) => clue.at);
            assert.ok(!at.some(({ x, y }) => x === 0 && y === 0));
            assert.ok(at.filter(({ x, y }) => x === y).length <= 1);
            assert.ok(at.filter(({ y }) => y === 0).length <= 1 && at.filter(({ x }) => x === 0).length <= 1);
            if (round.grid.fromX < 0) assert.ok(at.filter(({ x, y }) => x < 0 || y < 0).length >= CLUES - 2);
            for (const clue of round.clues) assert.deepEqual(clue.way, [{ x: 0, y: 0 }, { x: clue.at.x, y: 0 }, clue.at]);
        }
    }
});

test('from grade 5 three clues of a round go the other way: the map shows the treasure, the child names its point', () => {
    for (const grade of [1, 2, 3, 4]) for (const round of rounds(grade, 40)) assert.ok(round.clues.every((clue) => !clue.choices));
    const first = new Set();
    let many = 0, told = 0;
    for (const [grade, more] of [[5, { closed: NO_MINUS }], [5, {}], [6, {}], [8, {}], [8, { fit: { across: 5, up: 7 } }]]) {
        for (const round of rounds(grade, 300, more)) {
            const reads = round.clues.filter((clue) => clue.kind === 'read');
            assert.equal(reads.length, 3);
            assert.notEqual(round.clues[0].kind, 'read', 'the first clue teaches the mark and the dig');
            for (const clue of reads) {
                assert.ok(clue.choices.length >= 2 && clue.choices.length <= 4);
                assert.equal(clue.choices.filter((place) => isRight(clue, place)).length, 1);
                assert.equal(new Set(clue.choices.map(({ x, y }) => `${x} ${y}`)).size, clue.choices.length);
                assert.ok(clue.choices.every((place) => inGrid(round.grid, place)), 'a number the map does not have gives itself away');
                assert.deepEqual(clue.note.lines, ['(?|?)']);
                assert.ok(clue.choices.some((place) => !isRight(clue, place) && place.x === clue.at.y && place.y === clue.at.x), 'the numbers exchanged are always offered');
                assert.notEqual(Math.abs(clue.at.x), Math.abs(clue.at.y));
                if (round.grid.fromX < 0 && clue.choices.length > 2) assert.ok(clue.choices.some((place) => !isRight(clue, place) && [place, { x: place.y, y: place.x }].some((read) => !isRight(clue, read) && slip(clue, read) === 'sign')), 'and a sign turned, where there are signs, of the point or of the exchanged one');
                first.add(clue.choices.findIndex((place) => isRight(clue, place)));
                if (clue.choices.length !== 3) continue;
                const like = ({ x, y }) => clue.choices.reduce((sum, one) => sum + (one.x === x) + (one.y === y) + [one.x, one.y].includes(x) + [one.x, one.y].includes(y), 0), most = Math.max(...clue.choices.map(like)), alike = clue.choices.filter((place) => like(place) === most);
                many++;
                told += alike.some((place) => isRight(clue, place)) / alike.length;
            }
        }
    }
    assert.deepEqual([...first].sort(), [0, 1, 2, 3], 'the right one stands in every place');
    assert.ok(told / many < 0.65, `the one most like the others is right in ${Math.round((100 * told) / many)} of 100`);
});

test('lines come from grade 8: the treasure lies on the line at the x that is named', () => {
    assert.ok(!rounds(7).some((round) => round.clues.some((clue) => clue.kind === 'line')));
    const lines = rounds(8).flatMap((round) => round.clues.filter((clue) => clue.kind === 'line'));
    assert.ok(lines.length > 120);
    for (const clue of lines) {
        const { m, t } = clue.line;
        assert.equal(clue.at.y, m * clue.at.x + t);
        assert.ok(clue.at.x !== 0 && Math.abs(t) <= 4 && [-2, -1, 1, 2].includes(m));
        assert.equal(clue.note.lines[0], TREASURE_TEXT.line(m, t));
        assert.equal(clue.note.lines[1], TREASURE_TEXT.lineAt(clue.at.x));
    }
});

test('from class 7 on the point is worked out: the words of every clue lead to the treasure', () => {
    const value = (text) => Number(text.replace('−', '-')), points = (text) => [...text.matchAll(/\((−?\d)\|(−?\d)\)/g)].map(([, x, y]) => ({ x: value(x), y: value(y) }));
    const graph = (line) => { const js = line.replace('y = ', '').replaceAll('−', '-').replaceAll('·', '*').replaceAll('²', '**2').replaceAll('³', '**3').replace(/-(?=[(x])/g, '-1*'); return (x) => Function('x', `return ${js}`)(x) + 0; };
    const near = 0.01, checks = {
        mirror: ({ lines: [from, by], at }) => { const [{ x, y }] = points(from); assert.deepEqual(at, { x: /y-Achse|Ursprung/.test(by) ? -x : x, y: /x-Achse|Ursprung/.test(by) ? -y : y }); },
        cross: ({ lines, at }) => { const [one, two] = lines.map(graph); assert.equal(one(at.x), at.y); assert.equal(two(at.x), at.y); assert.notEqual(one(at.x + 1), two(at.x + 1)); },
        curve: ({ lines: [line, spot], at }) => { assert.equal(value(spot.replace('bei x = ', '')), at.x); assert.equal(graph(line)(at.x), at.y); },
        peak: ({ lines: [line], at }) => { const f = graph(line); assert.equal(f(at.x), at.y); assert.equal(f(at.x - 1), f(at.x + 1)); },
        even: ({ title, lines: [line, spot], at }) => { const [, x, y] = line.match(/f\((−?\d)\) = (−?\d)/); assert.equal(value(spot.replace('Schatz bei x = ', '')), at.x); assert.equal(at.x, -value(x)); assert.equal(at.y, title.includes('Ursprung') ? -value(y) : value(y)); },
        turn: ({ title, lines: [line], at }) => { const f = graph(line), high = title.includes('Hochpunkt'); assert.equal(f(at.x), at.y); for (const x of [at.x - near, at.x + near]) assert.ok(high ? f(x) < at.y : f(x) > at.y); },
        bend: ({ lines: [line], at }) => { const f = graph(line); assert.equal(f(at.x), at.y); assert.ok(Math.abs(f(at.x + 1) + f(at.x - 1) - 2 * at.y) < 1e-9); assert.ok(f(at.x + 1) !== f(at.x)); },
        corner: ({ lines, at }) => { const [a, b, c] = points(lines.join()); assert.deepEqual({ x: a.x + c.x, y: a.y + c.y }, { x: b.x + at.x, y: b.y + at.y }); },
        halfway: ({ lines, at }) => { const [a, b] = points(lines.join()); assert.deepEqual({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, at); },
    }, had = {};
    assert.deepEqual(Object.keys(checks), GRAPH_KINDS);
    for (const grade of [7, 8, 9, 10, 11, 12]) for (const more of [{}, { fit: { across: 5, up: 7 } }]) for (const round of rounds(grade, 120, more)) for (const clue of round.clues) {
        const { kind, at, note: { title, lines }, why } = clue;
        if (!checks[kind]) { assert.ok(grade < 9 && ['point', 'read', 'line'].includes(kind), `${kind} in class ${grade}`); continue; }
        checks[kind]({ title, lines, at });
        (had[grade] ??= new Set()).add(kind);
        assert.ok(title.length <= 36 && lines.length <= 2 && lines.every((line) => line.length <= 22) && why.length <= 80, `${title} ${lines} ${why}`);
        assert.doesNotMatch(`${title}${lines}${why}`, /undefined|NaN|null|- |\+ −/, `${lines} ${why}`);
        assert.doesNotMatch(lines.join(), / 1 · |−1 · |^1 · /);
        assert.equal(slip(clue, { x: -at.x, y: at.y }), null);
    }
    for (const round of rounds(9, 60)) for (const kind of ['curve', 'peak', 'cross']) assert.ok(round.clues.filter((clue) => clue.kind === kind).length <= 4, 'every kind has its turn');
    assert.deepEqual(Object.fromEntries(Object.entries(had).map(([grade, kinds]) => [grade, [...kinds].sort().join()])), { 7: 'mirror', 8: 'cross', 9: 'cross,curve,peak', 10: 'cross,curve,even,peak', 11: 'bend,even,peak,turn', 12: 'bend,corner,halfway,turn' });
});

test('a small window gets a smaller map, and no clue leaves it', () => {
    for (const grade of GRADES) {
        for (const fit of [{ across: 5, up: 5 }, { across: 3, up: 2 }, { across: 5, up: 7 }, { across: 7, up: 5 }]) {
            for (const round of rounds(grade, 60, { fit })) {
                const { grid } = round, wide = grid.toX - grid.fromX + 1, high = grid.toY - grid.fromY + 1;
                assert.ok(wide <= Math.max(LEAST, fit.across) && high <= Math.max(LEAST, fit.up) && wide >= LEAST && high >= LEAST);
                assert.ok(!grid.axes || inGrid(grid, { x: 0, y: 0 }));
                for (const clue of round.clues) for (const corner of clue.way) assert.ok(inGrid(grid, corner), `grade ${grade}`);
                assert.equal(new Set(round.clues.map((clue) => `${clue.at.x}|${clue.at.y}`)).size, CLUES);
            }
        }
    }
});

test('the words: steps in singular and plural, a real minus sign, lines without a needless 1 or 0', () => {
    assert.equal(TREASURE_TEXT.leg(1, 'left'), '1 Schritt nach links');
    assert.equal(TREASURE_TEXT.leg(3, 'up'), '3 Schritte nach oben');
    assert.equal(TREASURE_TEXT.point(-2, 3), '(−2|3)');
    assert.equal(TREASURE_TEXT.line(1, 2), 'y = x + 2');
    assert.equal(TREASURE_TEXT.line(-1, -1), 'y = −x − 1');
    assert.equal(TREASURE_TEXT.line(2, 0), 'y = 2 · x');
    assert.equal(TREASURE_TEXT.line(-2, 3), 'y = −2 · x + 3');
    assert.equal(TREASURE_TEXT.lineWhy(2, -1, -1, -3), 'y = 2 · (−1) − 1 = −3. Der Schatz liegt bei (−1|−3).');
    assert.equal(TREASURE_TEXT.pointWhy(0, -2), 'Erst gar nicht zur Seite, dann 2 nach unten.');
    assert.equal(TREASURE_TEXT.pointWhy(-3, 1), 'Erst 3 nach links, dann 1 nach oben.');
});

test('a dig is right at the treasure only; a wrong one tells what went wrong when it can', () => {
    const point = rounds(6, 1)[0].clues.find((clue) => clue.at.x !== clue.at.y && Math.abs(clue.at.x) !== Math.abs(clue.at.y));
    assert.ok(isRight(point, { ...point.at }));
    assert.ok(!isRight(point, { x: point.at.y, y: point.at.x }));
    assert.equal(slip(point, { x: point.at.y, y: point.at.x }), 'swapped');
    assert.equal(slip(point, { x: -point.at.x, y: point.at.y }), point.at.x === 0 ? null : 'sign');
    assert.equal(slip(point, { x: point.at.x + 1, y: point.at.y }), null);
    const way = rounds(2, 1)[0].clues[0], [x, y] = [way.at.x - way.start.x, way.at.y - way.start.y];
    assert.equal(slip(way, { x: way.start.x - x, y: way.start.y + y }), 'mirrored');
    assert.equal(slip(way, { x: way.start.x + y, y: way.start.y + x }), null);
});

test('six of eight win', () => {
    assert.ok(isWon(NEEDED) && isWon(CLUES) && !isWon(NEEDED - 1));
    assert.equal(NEEDED, 6);
});

test('the same chance gives the same round', () => {
    for (const grade of GRADES) assert.deepEqual(newRound({ grade, random: seeded(5) }), newRound({ grade, random: seeded(5) }));
});

// Children with one fixed mistake, and one that digs anywhere (devlog/tools/small-phones/treasure-table.mjs has the whole table).
test('nobody wins by one fixed mistake or by digging anywhere', () => {
    const TURNED = { right: 'left', left: 'right', up: 'up', down: 'down' };
    const gone = (start, legs) => legs.reduce((here, leg) => ({ x: here.x + STEP[leg.direction][0] * leg.steps, y: here.y + STEP[leg.direction][1] * leg.steps }), start);
    const children = {
        swap: (clue) => (clue.legs ? gone(clue.start, clue.legs.map((leg, index) => ({ ...leg, steps: clue.legs[index < 2 ? 1 - index : index].steps }))) : { x: clue.at.y, y: clue.at.x }),
        mirror: (clue) => (clue.legs ? gone(clue.start, clue.legs.map((leg) => ({ ...leg, direction: TURNED[leg.direction] }))) : { x: -clue.at.x, y: clue.at.y }),
        one: (clue) => (clue.legs ? gone(clue.start, clue.legs.slice(0, 1)) : { x: clue.at.x, y: 0 }),
        short: (clue) => (clue.legs ? gone(clue.start, clue.legs.map((leg) => ({ ...leg, steps: leg.steps - 1 }))) : { x: clue.at.x - Math.sign(clue.at.x), y: clue.at.y - Math.sign(clue.at.y) }),
        anywhere: (clue, grid, random) => ({ x: grid.fromX + Math.floor(random() * (grid.toX - grid.fromX + 1)), y: grid.fromY + Math.floor(random() * (grid.toY - grid.fromY + 1)) }),
    };
    // reading a point: the child takes the choice its mistake leads to; where that is not offered it counts as right
    const answer = (child, clue, grid, random) => {
        const spot = child(clue, grid, random);
        if (!clue.choices) return spot;
        if (child === children.anywhere) return clue.choices[Math.floor(random() * clue.choices.length)];
        return clue.choices.find((place) => place.x === spot.x && place.y === spot.y) ?? clue.at;
    };
    for (const grade of GRADES) {
        rounds(grade, 300).forEach((round, seed) => {
            const random = seeded(seed + 1000);
            for (const [name, child] of Object.entries(children)) {
                const right = round.clues.filter((clue) => isRight(clue, answer(child, clue, round.grid, random))).length;
                assert.ok(right < NEEDED - 1, `${name} in grade ${grade}: ${right} right`);
            }
            // who sets every point right but exchanges the numbers when reading does not win either, nor the other way round
            const reads = round.clues.filter((clue) => clue.choices).length;
            assert.ok(reads === 0 || (CLUES - reads < NEEDED && reads < NEEDED), `grade ${grade}: ${reads} to be read`);
        });
    }
    for (const round of rounds(6, 300)) assert.ok(round.clues.filter((clue) => clue.at.x >= 0 && clue.at.y >= 0).length < NEEDED - 1, 'overlooking every minus');
});

test('from the second clue on the steps have to be worked out: number pairs and dividing under 100, by grade and by what the class has had', () => {
    const worked = (task) => { const [a, sign, b] = task.replace(/(\d)\u00a0(?=\d{3})/g, '$1').split('\u00a0'); return sign === ':' ? a / b : a - b; }; // "1 000" has its gap
    for (const [grade, closed, dividing] of [[1, [], false], [2, [], true], [2, ['math:divide', 'math:range'], false], [3, [], true], [4, [], true]]) {
        let shared = 0;
        for (const round of rounds(grade, 60, { closed })) {
            round.clues.forEach((clue, index) => {
                assert.equal(Boolean(clue.note.solved), index > 0);
                clue.legs.forEach(({ steps }, leg) => {
                    const line = clue.note.lines[leg];
                    if (!index) return assert.match(line, new RegExp(`^${steps} Schritte? nach `));
                    const task = line.split(' ')[0];
                    assert.equal(worked(task), steps, line);
                    assert.ok(clue.note.solved[leg].startsWith(`${task} = ${steps} nach `));
                    if (task.includes(':')) { shared += 1; assert.ok(Number.parseInt(task, 10) < 100); }
                });
            });
        }
        assert.equal(shared > 0, dividing, `grade ${grade}`);
    }
});
