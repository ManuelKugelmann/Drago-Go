// The garden's layers when the phone is tilted: the far ones go along with the eye, the plants in front against it, and no edge of a layer comes into sight.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BEHIND, FRONT_SPEED } from '../src/garden/landscape.js';
import { leant, roomFor } from '../src/garden/lean.js';

test('every layer has as much room at its sides as it ever moves', () => {
    for (const speed of [...BEHIND.map((layer) => layer.speed), FRONT_SPEED]) for (const aside of [-1, 0.4, 1]) assert.ok(Math.abs(leant(speed, aside, 0)[0]) <= roomFor(speed) + 1e-9, String(speed));
});

test('the farther a layer is, the more it goes along; the lawn stands still, what is in front goes the other way', () => {
    const [sky, far, trees] = BEHIND.map(({ speed }) => leant(speed, 1, 0)[0]);
    assert.ok(sky > far && far > trees && trees > 0);
    assert.ok(leant(1, 1, 1).every((way) => Math.abs(way) < 1e-9));
    assert.ok(leant(FRONT_SPEED, 1, 0)[0] < 0);
});
