import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECTIONS, HIKE_BANDS, SIGNS } from '../src/data/hike.js';
import { STROKE, contours, lengthOf, newLand } from '../src/games/hike/land.js';
import { bandOf, longWords, newHike, signAt, whyNot } from '../src/games/hike/rules.js';
import { seeded } from './seeded.mjs';

const FITS = [{ across: 3, down: 4, tall: 1 }, { across: 4, down: 4, tall: 1.1 }, { across: 6, down: 3, tall: 0.9 }, { across: 7, down: 4, tall: 1 }];
const SUBJECTS = ['math', 'german', 'english', 'italian'];
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const HIKES = [];
/** A few hundred maps, made once, for every subject, class and window. */
function all(then) {
    if (!HIKES.length) for (const subject of SUBJECTS) for (const grade of [1, 2, 3, 4, 5, 6, 9]) for (const fit of FITS) for (let i = 0; i < 5; i++) HIKES.push([newHike({ random: seeded(HIKES.length + 1), grade, subject, fit, leg: i % 2 === 0 }), { subject, grade, fit }]);
    HIKES.forEach(([hike, about]) => then(hike, about));
}

test('every land can be walked: ways between neighbours only, clear of each other and of the lake, and their strokes are what is counted', () => {
    for (let seed = 1; seed <= 48; seed++) for (const band of [{}, HIKE_BANDS[3], HIKE_BANDS[5]]) {
        const land = newLand(seeded(seed), FITS[seed % 4], band), { nodes, ways, near, lake } = land;
        for (const [id, list] of near) {
            assert.ok(list.length > 0, id);
            assert.equal(new Set(list.map(({ direction }) => direction)).size, list.length, 'one way in every direction');
            for (const { to, direction } of list) {
                const [a, b] = [nodes.get(id), nodes.get(to)], { x, y } = DIRECTIONS[direction];
                assert.deepEqual([b.column - a.column, b.row - a.row], [x, y]);
                const seen = Math.atan2((b.y - a.y) / land.tall, b.x - a.x), meant = Math.atan2(y, x);
                assert.ok(Math.abs(Math.atan2(Math.sin(seen - meant), Math.cos(seen - meant))) < (band.between ? 0.2 : 0.32), 'the direction can be seen');
            }
        }
        for (const way of ways) {
            assert.ok(way.strokes >= 3 && way.strokes <= 9, `${way.strokes} strokes`);
            assert.ok(Math.abs(lengthOf(way.bare) / way.strokes - STROKE) < STROKE * 0.2);
            if (lake) for (const point of way.points) assert.ok(gap(point, lake) > lake.wide * 0.75, 'a way through the lake');
            for (const other of ways) if (other !== way) for (const point of way.points.slice(6, -6)) assert.ok(other.points.slice(4, -4).every((one) => gap(one, point) > 0.1), 'two ways touch');
        }
    }
});

test('the lines of height lie where the land is as high as they say, and no crossing lies on one', () => {
    for (let seed = 1; seed <= 20; seed++) {
        const land = newLand(seeded(seed), FITS[seed % 4], HIKE_BANDS[3]);
        for (const { level, pieces } of contours(land)) for (const [x, y] of pieces) assert.ok(Math.abs(land.level({ x, y }) - level) < 0.12, `${land.level({ x, y })} on line ${level}`);
        for (const node of land.nodes.values()) { const part = land.level(node) % 1; assert.ok(part > 0.13 && part < 0.87); }
    }
});

test('following the words leads to one place only', () => {
    all((hike, about) => {
        const { land, tasks, signs, market, home, band } = hike, near = (id) => land.near.get(id), go = (id, direction) => near(id).find((edge) => edge.direction === direction)?.to;
        const step = (id) => Math.floor(land.level(land.nodes.get(id))), only = (from, to, of) => near(from).filter((edge) => of(edge)).map((edge) => edge.to).join() === to;
        assert.equal(new Set(signs.values()).size, signs.size);
        assert.ok(signs.size <= 6 && !signs.has(home) && !signs.has(market));
        assert.equal(tasks[0].from, home);
        assert.equal(tasks.at(-1).to, market);
        tasks.forEach((task, i) => {
            const { kind, from, to, text, spot } = task, clue = `${JSON.stringify(about)} ${kind}: ${text}`;
            if (i) assert.equal(from, tasks[i - 1].to);
            assert.ok(text.length <= 96, `${text.length} ${clue}`);
            assert.doesNotMatch(text, /undefined|NaN|null/, clue);
            assert.equal(spot.path.at(-1), to);
            assert.ok(i === tasks.length - 1 || !spot.path.includes(market), clue);
            if (kind === 'sign') assert.ok(text.includes(to === market ? { german: 'zum Markt', english: 'to the market', italian: 'al mercato' }[band.language] : SIGNS[signs.get(to)][band.language][1]), clue);
            else if (['side', 'way', 'sides', 'ways', 'told'].includes(kind)) {
                assert.equal(spot.directions.reduce((at, direction) => go(at, direction), from), to, clue);
                const word = (direction) => (kind.startsWith('side') ? DIRECTIONS[direction].side : DIRECTIONS[direction])[band.language];
                for (const direction of text.includes(' kommen wir ') ? spot.directions.slice(1) : spot.directions) assert.ok(text.includes(word(direction)), clue);
            } else if (kind === 'far') { const { strokes } = spot.edge; assert.ok(text.includes(longWords(strokes * hike.metres, hike.grade)) && only(from, to, (edge) => edge.strokes === strokes), clue); }
            else if (kind === 'pace') { const [, speed, minutes] = text.match(/schaffen wir (\d+)\s.* in (\d+) Minuten/); assert.ok(only(from, to, (edge) => edge.strokes * hike.metres === (speed * 1000 * minutes) / 60), clue); }
            else if (kind === 'top') assert.ok(near(from).every((edge) => edge.to === to || step(edge.to) < step(to)), clue);
            else if (kind === 'band') { const [, low, high] = text.match(/zwischen (\d+)\sm und (\d+)\sm/); assert.ok(only(from, to, (edge) => hike.base + step(edge.to) * band.lines === Number(low) && Number(high) - Number(low) === band.lines), clue); }
            else if (kind === 'climb') { const lines = (Number(text.match(/über (\d+)/)?.[1]) || 1) * (text.includes('bergauf') ? 1 : -1); assert.ok(only(from, to, (edge) => step(edge.to) - step(from) === lines), clue); }
            else assert.fail(kind);
        });
    });
});

test('a wrong place is explained, and one no way leads to is no try', () => {
    all((hike, about) => {
        for (const task of hike.tasks) for (const id of hike.land.nodes.keys()) if (id !== task.to) {
            const { text, counts } = whyNot(hike, task, id), clue = `${JSON.stringify(about)} ${task.kind}: ${task.text} -> ${text}`;
            assert.ok(text.length <= 110 && !/undefined|NaN|null/.test(text), clue);
            if (hike.land.near.get(task.from).some(({ to }) => to === id)) assert.ok(counts, clue);
            else if (task.spot.path.length === 1 && !signAt(hike, id)) assert.ok(!counts, clue);
        }
    });
});

test('what is asked follows the class, and leaves out what it has not had yet', () => {
    const kinds = (grade, subject, closed) => new Set(Array.from({ length: 30 }, (_, i) => newHike({ random: seeded(i + 1), grade, subject, closed, fit: FITS[1] }).tasks.map(({ kind }) => kind)).flat());
    assert.deepEqual([...kinds(1, 'math')].sort(), ['side', 'sign']);
    assert.ok(kinds(3, 'math').has('far') && !kinds(3, 'math', ['math:lengths']).has('far'));
    assert.ok(kinds(4, 'math').has('top') && !kinds(3, 'math').has('top'));
    assert.ok(kinds(6, 'math').has('climb') && kinds(6, 'math').has('pace'));
    assert.ok(kinds(3, 'german').has('told'));
    assert.deepEqual([...kinds(6, 'english')].sort(), ['sign', 'way', 'ways']);
    assert.equal(bandOf(3, 'italian').language, 'italian');
    assert.deepEqual([longWords(800, 3), longWords(1250, 4), longWords(1250, 5), longWords(2000, 6)], ['800\u00a0m', '1\u00a0km 250\u00a0m', '1,25\u00a0km', '2\u00a0km']);
});

test('a sign stands at its own crossing, beside the ways, and trees leave all of it free', () => {
    all(({ land, seats, woods, signs, home, market }) => {
        assert.deepEqual([...seats.keys()], [home, market, ...signs.keys()]);
        for (const [id, seat] of seats) {
            assert.ok(gap(seat, land.nodes.get(id)) < 0.5);
            assert.ok([...land.nodes.values()].every((node) => node.id === id || gap(node, seat) > gap(land.nodes.get(id), seat)), 'nearer to another crossing');
            assert.ok(Math.min(...land.ways.flatMap(({ points }) => points.map((point) => gap(point, seat)))) > 0.119, 'a way runs through a sign');
            for (const [other, there] of seats) if (other !== id) assert.ok(gap(there, seat) > 0.36, 'two signs on each other');
        }
        for (const tree of woods) assert.ok(land.ways.every(({ points }) => points.every((point) => gap(point, tree) > 0.2)));
    });
});

test('a map is another one every time', () => {
    const words = Array.from({ length: 20 }, (_, i) => newHike({ random: seeded(100 + i), grade: 4, fit: FITS[1] }).tasks.map(({ text }) => text).join('|'));
    assert.equal(new Set(words).size, 20);
});
