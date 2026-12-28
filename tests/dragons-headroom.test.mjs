// The painted dragon in its picture: tall horns and high leaps stay inside.
import test from 'node:test';
import assert from 'node:assert/strict';
import { besideIn, fitted, fitting, leapIn } from '../src/dragons/painted/headroom.js';

const make = (share) => (height) => ({ height, reaches: [() => 0.9 * share * height, () => share * height] });

test('a dragon that fits keeps its size, one with tall horns gets as small as needed and stays on the ground', () => {
    const low = fitted(make(1), 85, 100), high = fitted(make(1.3), 85, 100);
    assert.equal(low.figure.height, 85);
    assert.ok(low.spare > 0.1 && low.spare < 0.15, String(low.spare));
    assert.ok(high.figure.height < 85 && high.figure.reaches[1]() < 100 && high.figure.reaches[1]() > 94, String(high.figure.reaches[1]()));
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

test('it is got ready in pieces, each of them one look at it', () => {
    let looks = 0;
    const steps = fitting((height) => ({ height, reaches: [1, 1.3].map((share) => () => { looks++; return share * height; }) }), 85, 100);
    for (const before of [0, 1, 2]) assert.deepEqual([steps.next().done, looks], [false, before]);
    assert.equal(steps.next().done, true);
});

test('a long tail is not cut off: the dragon steps ahead, and only if that is not enough it gets smaller', () => {
    const room = [0.6, 1.07], inside = ([left, right, up]) => { const { size, aside } = besideIn([left, right, up], room); assert.ok(left * size - aside < 0.6 + 1e-9 && right * size + aside < 0.6 + 1e-9 && up * size < 1.07 + 1e-9, `${left} ${right} ${size} ${aside}`); return { size, aside }; };
    assert.deepEqual(inside([0.55, 0.4, 0.9]), { size: 1, aside: 0 });
    const tail = inside([0.66, 0.4, 0.9]), long = inside([0.8, 0.4, 0.9]), snout = inside([0.4, 0.64, 0.9]);
    assert.ok(tail.size === 1 && tail.aside > 0.05 && tail.aside < 0.07, JSON.stringify(tail));
    assert.ok(long.size > 0.8 && long.size < 0.9 && long.aside > tail.aside, JSON.stringify(long));
    assert.ok(snout.size === 1 && snout.aside < 0);
    assert.ok(inside([0.7, 0.7, 0.9]).aside === 0 && inside([0.5, 0.5, 1.2]).size < 0.9);
});
