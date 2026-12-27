import assert from 'node:assert/strict';
import { test } from 'node:test';
import { footprint, touches } from '../src/scene3d/footprint.js';

const WIDE = 60, HIGH = 80, GROUND = 76;
/** boxes: [left, top, right, bottom] in px, filled. */
const drawn = (...boxes) => {
    const alpha = new Uint8ClampedArray(WIDE * HIGH);
    for (const [left, top, right, bottom] of boxes) for (let y = top; y < bottom; y++) alpha.fill(255, y * WIDE + left, y * WIDE + right);
    return alpha;
};
const RACK = drawn([8, 4, 12, GROUND], [48, 4, 52, GROUND], [8, 4, 52, 8], [26, 20, 34, 34]); // two legs, a beam, a lantern that hangs from it
const at = ({ dark, wide, left, top }, x, y) => dark[(y - top) * wide + x + left];

test('a thing touches the ground with its legs, not with what hangs between them', () => {
    const feet = touches(RACK, WIDE, HIGH, GROUND);
    assert.deepEqual([feet[10], feet[50]], [GROUND - 1, GROUND - 1]);
    assert.deepEqual([feet[0], feet[30]], [-1, -1]);
});

test('the shadow is darkest at the feet and nearly gone between them', () => {
    const made = footprint(RACK, WIDE, HIGH, GROUND);
    assert.equal(made.dark.length, made.wide * made.high);
    assert.ok(at(made, 10, GROUND - 1) > 100, `${at(made, 10, GROUND - 1)}`);
    assert.ok(at(made, 30, GROUND - 1) < 0.25 * at(made, 10, GROUND - 1));
    assert.ok(at(made, 10, GROUND + 3) > 0 && at(made, 10, GROUND + 3) < at(made, 10, GROUND - 1), 'softer in front of it');
});

test('a broad base has its shadow along its whole edge, and nothing is cut off at the rim of the picture', () => {
    const made = footprint(drawn([10, 30, 50, GROUND]), WIDE, HIGH, GROUND, 0.12), { dark, wide, high } = made;
    assert.ok(at(made, 15, GROUND) > 90 && at(made, 45, GROUND) > 90);
    for (let y = 0; y < high; y++) assert.ok(dark[y * wide] < 8 && dark[y * wide + wide - 1] < 8, `row ${y}`);
    for (let x = 0; x < wide; x++) assert.ok(dark[(high - 1) * wide + x] < 8, `column ${x}`);
});

test('it reaches to the side the light does not come from', () => {
    const base = drawn([20, 30, 40, GROUND]), right = footprint(base, WIDE, HIGH, GROUND, 0.12), left = footprint(base, WIDE, HIGH, GROUND, -0.12);
    assert.ok(at(right, 46, GROUND + 1) > 1.5 * at(right, 13, GROUND + 1));
    assert.equal(at(right, 46, GROUND + 1), at(left, 13, GROUND + 1));
});

test('what lies in the ground touches it where it goes in, not at its lowest point', () => {
    const stone = drawn([10, 20, 50, GROUND]), feet = touches(stone, WIDE, HIGH, 60, true);
    assert.deepEqual([feet[30], feet[5]], [59, -1]);
    assert.equal(touches(stone, WIDE, HIGH, 60)[30], GROUND - 1);
});

test('what touches the ground nowhere has none', () => {
    assert.equal(footprint(drawn([10, 5, 50, 30]), WIDE, HIGH, GROUND), null);
});
