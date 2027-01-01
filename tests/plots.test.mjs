import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FIELD, FIRST, LEAST, MOST, MOST_PLOTS, areaOf, caught, drawn, fits, freeId, placed, roundOf, touch, validPlots, within } from '../src/care/plots.js';

const bed = (id, x, z, wide = 2, deep = 2, turn = 0) => ({ id, x, z, wide, deep, turn });
const random = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

test('the six first beds lie in the field and none on another', () => {
    assert.deepEqual(validPlots(null), FIRST);
    for (const one of FIRST) assert.ok(fits(FIRST, one), one.id);
    assert.deepEqual(validPlots(FIRST), FIRST, 'they are stored as they are');
});

test('two beds touch where one sees it, at any angle', () => {
    assert.ok(touch(bed('a', 0, 0), bed('b', 2, 0)), 'side by side without air');
    assert.ok(!touch(bed('a', 0, 0), bed('b', 2.5, 0)));
    assert.ok(touch(bed('a', 0, 0), bed('b', 2.5, 0, 2, 2, 45)), 'turned, its corner comes nearer');
    assert.ok(!touch(bed('a', 0, 0, 1, 1), bed('b', 1.5, 1.5, 1, 1, 45)), 'past a corner');
    assert.ok(touch(bed('a', 0, 0, 6, 1, 45), bed('b', 1.5, 1.5, 1, 1)), 'a long one lies across');
    assert.ok(!touch(bed('a', 0, 0, 6, 1, 45), bed('b', 2, -2, 1, 1)), 'beside the long one');
});

test('what the finger draws has a size to reckon with and begins where the finger began', () => {
    assert.deepEqual(drawn('g', [0.1, 0.1], [3.2, 2.1]), { id: 'g', x: 1.5, z: 1, wide: 3, deep: 2, turn: 0 });
    assert.deepEqual(drawn('g', [3, 2], [0, 0]), { id: 'g', x: 1.5, z: 1, wide: 3, deep: 2, turn: 0 }, 'from the other corner the same bed');
    const tap = drawn('g', [0, 0], [0.1, 0]), far = drawn('g', [-6, -7], [6, 7]);
    assert.deepEqual([tap.wide, tap.deep, far.wide, far.deep], [LEAST, LEAST, MOST.wide, MOST.deep]);
    for (const one of [0.24, 1.26, 2.5]) assert.equal(drawn('g', [0, 0], [one, one]).wide % 1, 0, 'whole metres');
});

test('half a turn is the same bed', () => {
    for (const [turn, same] of [[0, 0], [7, 0], [8, 15], [90, 90], [-90, 90], [105, -75], [180, 0], [360, 0], [-15, -15]]) assert.equal(caught({ ...bed('a', 0, 0), turn }).turn + 0, same, String(turn));
});

test('a bed that is put down somewhere always finds the nearest free place, or is told that there is none', () => {
    for (let round = 1; round <= 60; round++) {
        const next = random(round * 97);
        let plots = [];
        for (let i = 0; i < MOST_PLOTS; i++) {
            const wish = bed(freeId(plots), (next() - 0.5) * 20, (next() - 0.5) * 16, 1 + next() * 2.5, 1 + next() * 1.5, next() * 180), got = placed(plots, wish);
            if (!got) break;
            assert.ok(fits(plots, got), `${round}: ${JSON.stringify(got)}`);
            plots = [...plots, got];
        }
        assert.ok(plots.length >= 8, `${round}: room for ${plots.length}`);
        assert.deepEqual(validPlots(plots), plots, 'stored and read again');
    }
    const free = bed('a', 0, 0);
    assert.deepEqual(placed([], free), free, 'where it fits it stays');
});

test('a bed may be moved over its own old place', () => assert.ok(fits([bed('a', 0, 0), bed('b', 5, 0)], bed('a', 0.5, 0))));

test('a broken save loses only what is broken', () => {
    const good = bed('a', 0, 0), stored = [good, null, bed('a', 5, 0), bed('z', 3, 3), bed('b', 0.5, 0), { ...bed('c', 4, 0), wide: NaN }, bed('d', 99, 0), bed('e', -5, 0)];
    assert.deepEqual(validPlots(stored).map(({ id }) => id), ['a', 'e']);
    assert.deepEqual(validPlots([]), [], 'who took every bed away has none');
});

test('no thirteenth bed', () => {
    const full = Array.from({ length: MOST_PLOTS }, (_, i) => bed(String.fromCharCode(97 + i), 0, 0));
    assert.equal(freeId(full), null);
    assert.equal(freeId(full.slice(1)), 'a');
});

test('area and way round', () => {
    assert.equal(areaOf(bed('a', 0, 0, 3, 2)), 6);
    assert.equal(roundOf(bed('a', 0, 0, 3, 2)), 10);
    assert.ok(FIELD.wide * FIELD.deep > MOST_PLOTS * 6, 'room for all of them');
});

test('a finger on a turned bed finds it, beside it finds nothing', () => {
    const long = bed('a', 1, 1, 5, 1, 45);
    assert.ok(within(long, [2.5, 2.5]));
    assert.ok(!within(long, [2.5, -0.5]));
    assert.ok(within(long, [2.5, 1.5], 0.4), 'with some air round it');
});
