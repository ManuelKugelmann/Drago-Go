import test from 'node:test';
import assert from 'node:assert/strict';
import { retelling } from '../src/games/ride/same-hill.js';
import { createRun } from '../src/games/ride/sim.js';

const counting = () => { let n = 0; return () => ((n += 1) * 0.6180339887) % 1; };

test('a chance that is rewound says the same numbers again, and new ones after them', () => {
    const chance = retelling(counting());
    const first = [chance(), chance(), chance()];
    chance.rewind();
    assert.deepEqual([chance(), chance(), chance()], first);
    const fourth = chance();
    assert.ok(!first.includes(fourth));
    chance.rewind();
    assert.deepEqual([chance(), chance(), chance(), chance()], [...first, fourth]);
});

test('Reihen-Rutsch: another row is the same hill with the numbers of that row', () => {
    const chance = retelling(counting());
    const six = createRun({ row: 6, grade: 3, random: chance });
    chance.rewind();
    const eight = createRun({ row: 8, grade: 3, random: chance });
    assert.deepEqual(eight.track.hill, six.track.hill);
    assert.equal(eight.rider.y, six.rider.y);
    assert.equal(eight.row, 8);
    const numbers = (run) => run.track.ents.filter((e) => e.type === 'num' && e.good).map((e) => e.n);
    assert.ok(numbers(six).length > 0 && numbers(six).every((n) => n % 6 === 0));
    assert.ok(numbers(eight).length > 0 && numbers(eight).every((n) => n % 8 === 0));
});
