import test from 'node:test';
import assert from 'node:assert/strict';
import { onDragon, standsAt } from '../src/adventure/poked.js';

const spot = { x: 200, y: 340, unit: 60 };

test('a touch on the dragon means the dragon: from its feet up to its ears, half a square to each side', () => {
    for (const [x, y] of [[200, 340], [200, 285], [172, 310], [228, 350], [188, 318]]) assert.ok(onDragon(spot, x, y), `${x}, ${y}`);
});

test('a touch beside, above or below it means the place', () => {
    for (const [x, y] of [[235, 340], [165, 340], [200, 275], [200, 360], [138, 308]]) assert.ok(!onDragon(spot, x, y), `${x}, ${y}`);
});

test('before the first picture nothing is the dragon', () => {
    assert.equal(onDragon(null, 200, 340), false);
});

test('the finger is looked for where the dragon is seen in the window, and not before it is seen', () => {
    const { x, y, height } = standsAt(spot, { left: 10, top: 50 }, 1.36);
    assert.deepEqual([x, y], [210, 399]);
    assert.ok(Math.abs(height - 81.6) < 1e-9);
    assert.equal(standsAt(null, { left: 0, top: 0 }, 1.36), null);
});
