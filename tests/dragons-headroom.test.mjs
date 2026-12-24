// The painted dragon in its picture: tall horns and high leaps stay inside.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fitted, leapIn } from '../src/dragons/painted/headroom.js';

const make = (share) => (height) => ({ height, reach: () => share * height });

test('a dragon that fits keeps its size, one with tall horns gets as small as needed and stays on the ground', () => {
    const low = fitted(make(1), 85, 100), high = fitted(make(1.3), 85, 100);
    assert.equal(low.figure.height, 85);
    assert.ok(low.spare > 0.1 && low.spare < 0.15, String(low.spare));
    assert.ok(high.figure.height < 85 && high.figure.reach() < 100 && high.figure.reach() > 94, String(high.figure.reach()));
    assert.equal(high.spare, 0);
});

test('a leap stays below the edge, a higher one is higher, and a small hop is as it was', () => {
    for (const spare of [0.02, 0.1, 0.4]) for (const hop of [0.01, 0.07, 0.15, 1]) {
        assert.ok(leapIn(hop, spare) < spare + 1e-9 && leapIn(hop, spare) > leapIn(hop / 2, spare), `${hop} ${spare}`);
    }
    assert.equal(leapIn(0, 0.2), 0);
    assert.equal(leapIn(0.15, 0), 0);
    assert.ok(leapIn(0.03, 0.4) > 0.028);
});
