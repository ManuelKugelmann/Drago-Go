import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTilt, onEarth } from '../src/phone.js';

const near = (a, b, about) => assert.ok(a.every((one, i) => Math.abs(one - b[i]) < 1e-9), `${about}: ${a}`);

test('the phone flat on the table, its upper edge to the north', () => {
    const earth = onEarth({ alpha: 0, beta: 0, gamma: 0 });
    near(earth(1, 0, 0), [1, 0, 0], 'right is east');
    near(earth(0, 1, 0), [0, 1, 0], 'up its long side is north');
    near(onEarth({ alpha: 0, beta: 90, gamma: 0 })(0, 0, 1), [0, -1, 0], 'held upright the screen looks back at the child');
});

test('tilted from however it is held: to the right, to the left, away and near', () => {
    for (const beta of [0, 40, 75]) {
        const from = () => { const tilt = createTilt(); assert.deepEqual(tilt({ alpha: 0, beta, gamma: 0 }, 1).map(Math.abs), [0, 0]); return tilt; };
        const [right] = from()({ alpha: 0, beta, gamma: 12 }, 0.02), [left] = from()({ alpha: 0, beta, gamma: -12 }, 0.02);
        assert.ok(right > 0.3 && left < -0.3, `${beta}: ${right}, ${left}`);
        assert.ok(from()({ alpha: 0, beta: beta - 12, gamma: 0 }, 0.02)[1] > 0.4, 'its upper edge goes away');
        assert.ok(from()({ alpha: 0, beta: beta + 12, gamma: 0 }, 0.02)[1] < -0.4);
    }
    // held upright, turning it about its long side is a turn of the compass
    const upright = createTilt();
    upright({ alpha: 0, beta: 88, gamma: 0 }, 1);
    assert.ok(Math.abs(upright({ alpha: 12, beta: 88, gamma: 0 }, 0.02)[0]) > 0.4);
});

test('on its side the same tilt counts for the edges of the page, not of the phone', () => {
    const tilt = createTilt();
    tilt({ alpha: 0, beta: 0, gamma: -40 }, 1, 90);
    const [aside, up] = tilt({ alpha: 0, beta: 12, gamma: -40 }, 0.02, 90);
    assert.ok(Math.abs(aside) > 0.3 && Math.abs(up) < 0.1, `${aside}, ${up}`);
});

test('a trembling hand moves nothing, and a new way of holding it becomes the usual one', () => {
    const tilt = createTilt();
    tilt({ alpha: 0, beta: 40, gamma: 0 }, 1);
    assert.deepEqual(tilt({ alpha: 0, beta: 40.6, gamma: 0.6 }, 0.02).map(Math.abs), [0, 0]);
    let last = 1;
    for (let i = 0; i < 40; i++) last = tilt({ alpha: 0, beta: 40, gamma: 20 }, 1)[0];
    assert.ok(Math.abs(last) < 0.05);
});
