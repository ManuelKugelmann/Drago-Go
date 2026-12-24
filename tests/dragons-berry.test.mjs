// The berry a dragon eats: bitten off, not shrunk, and lit from where the light is.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bitesOf, brightestAt } from '../src/dragons/painted/berry-light.js';

test('it is whole at first and lacks one more bite each time', () => {
    assert.deepEqual([1, 2 / 3, 1 / 3].map((size) => bitesOf(size).length), [0, 1, 2]);
});

test('a fire near by lights the side that is turned to it, more than the sun; a far one does not', () => {
    const fire = { at: [1, 0.2, 0], color: [1, 0.6, 0.3], strength: 1 }, sun = [-0.5, 0.8, 0.3];
    const near = brightestAt({ sun, lights: [fire] }, [0.4, 0.5]);
    assert.ok(near.way[0] > 0 && near.way[1] < 0 && near.color === fire.color);
    assert.ok(Math.abs(Math.hypot(...near.way) - 1) < 1e-9);
    const far = brightestAt({ sun, lights: [{ ...fire, at: [6, 0, 0] }] }, [0.4, 0.5]);
    assert.ok(far.way[0] < 0 && far.way[1] > 0 && far.strength < 0.6);
});

test('without any light it stays as painted', () => {
    assert.equal(brightestAt({}, [0, 0]), null);
    assert.equal(brightestAt({ lights: [{ at: [0, 0, 1], color: [1, 1, 1], strength: 0 }] }, [0, 0]), null);
});
