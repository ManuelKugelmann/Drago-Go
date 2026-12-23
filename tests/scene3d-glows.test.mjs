import assert from 'node:assert/strict';
import { test } from 'node:test';
import { breathing, ownGlow, seenFrom } from '../src/scene3d/glows.js';

const lamp = { at: [2, 0, 0], color: [1, 0.4, 0.1], strength: 1, reach: 2 };

test('embers breathe a little around their strength, and stand still where nothing shall move', () => {
    for (let now = 0; now < 9000; now += 90) {
        const { beat, lamps } = breathing([lamp], now);
        assert.ok(beat > 0.8 && beat < 1.2);
        assert.equal(lamps[0].strength, beat);
    }
    assert.deepEqual(breathing([lamp], 1234, true), { beat: 1, lamps: [lamp] });
    assert.deepEqual(breathing(undefined, 0, true).lamps, []);
});

test('what shines on a dragon is one lamp in the world, between them all', () => {
    assert.deepEqual(ownGlow([], [0, 0, 0], 2), []);
    const [one] = ownGlow([{ at: [0, 1, 0], color: [1, 0, 0], strength: 0.5 }, { at: [1, 1, 0], color: [1, 1, 0], strength: 0.5 }], [3, 0, -1], 2);
    assert.deepEqual([one.at, one.color], [[4, 2, -1], [1, 0.5, 0]]);
    assert.ok(one.strength > 0 && one.strength <= 1);
});

test('a dragon sees lamps in its own heights, weaker from farther away', () => {
    const [near] = seenFrom([lamp], [1, 0, 0], 2), [far] = seenFrom([lamp], [-6, 0, 0], 2);
    assert.deepEqual(near.at, [0.5, 0, 0]);
    assert.ok(near.strength > far.strength && far.strength > 0);
});
