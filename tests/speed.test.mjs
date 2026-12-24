import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SCREENS, count, kept, middle, newRow, partOf, speedLines } from '../src/speed-value.js';

const row = (...gaps) => { const one = newRow(); for (const gap of gaps) count(one, gap); return one; };
const many = (length, gap) => Array.from({ length }, () => gap);

test('the middle gap is what most pictures take, not what a few long ones make of it', () => {
    assert.equal(middle(row(...many(90, 16.7), ...many(10, 90))), 17);
    assert.equal(middle(row(...many(40, 16.7), ...many(60, 33.4))), 33);
    assert.equal(middle(newRow()), 0);
});

test('late pictures and the longest gap are counted, time out of sight is not', () => {
    const one = row(16, 33.4, 50, 250, 5000, 0, -3, NaN);
    assert.equal(one.pictures, 4);
    assert.equal(one.late, 2);
    assert.equal(one.longest, 250);
    assert.ok(one.gaps.length <= 121, 'the row stays small whatever comes');
});

test('numbers of another build, of unknown screens or broken ones are dropped', () => {
    const one = row(16, 17), stored = JSON.parse(JSON.stringify({ build: 'a', rows: { map: one, ride: { ms: 'x' }, elsewhere: one } }));
    assert.deepEqual(Object.keys(kept(stored, 'a')), ['map']);
    assert.equal(middle(kept(stored, 'a').map), middle(one), 'a stored row counts on (its holes are null)');
    assert.deepEqual(kept(stored, 'b'), {});
    assert.deepEqual(kept(null, 'a'), {});
});

test('a line per screen that was seen long enough, in the order of the list', () => {
    const lines = speedLines({ ride: row(...many(99, 16.7), 80), map: row(...many(100, 33.3)), race: row(16, 16) });
    assert.equal(lines.length, 2);
    assert.match(lines[0], new RegExp(`^${SCREENS.map}: 30 Bilder in der Sekunde, 0,0 % ruckeln`));
    assert.match(lines[1], /59 Bilder in der Sekunde, 1,0 % ruckeln, längste Pause 80 ms \(2 s\)/);
});

test('a line tells the step of detail its screen is at; the places in depth share theirs', () => {
    const lines = speedLines({ map: row(...many(100, 33.3)), meet: row(...many(100, 16.7)), ride: row(...many(100, 16.7)) }, (part) => ({ map: 1, scene: 3 })[part] ?? 0);
    assert.deepEqual(lines.map((line) => line.match(/Sparstufe \d$/)?.[0]), ['Sparstufe 1', 'Sparstufe 3', 'Sparstufe 0']);
    assert.deepEqual(Object.keys(SCREENS).map(partOf), ['map', 'scene', 'scene', 'ride', 'race', 'ember', 'builder', 'slice', 'scene']);
});
