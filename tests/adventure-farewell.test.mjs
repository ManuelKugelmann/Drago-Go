import test from 'node:test';
import assert from 'node:assert/strict';
import { FAREWELL, GROWING, SEAT, funkelAt, giftAt, lampAt, sparksAt } from '../src/adventure/farewell.js';
import { FINALE } from '../src/data/islands.js';

test('Funkel starts on the shrine, goes up in one smooth way and stays in the sky, still in the picture', () => {
    const { right, up, size, turn } = funkelAt(0);
    assert.ok(Math.abs(right) + Math.abs(up) + Math.abs(turn) < 1e-9 && size === 1);
    const row = FINALE.rows.findIndex((line) => line.includes('S'));
    let before = funkelAt(0);
    for (let s = 0; s <= FAREWELL + 1; s += 1 / 60) {
        const at = funkelAt(s);
        assert.ok(Math.hypot(at.right - before.right, at.up - before.up) < 0.12, `it jumps after ${s.toFixed(2)} s`);
        assert.ok(row + SEAT - at.up - 0.2 * at.size > 0, `above the picture after ${s.toFixed(2)} s`);
        assert.ok(sparksAt(s).every(({ light }) => light >= 0 && light <= 1));
        before = at;
    }
    assert.ok(before.up > 0.5 && before.right > 1);
    assert.deepEqual(funkelAt(FAREWELL), funkelAt(FAREWELL + 5));
    assert.equal(sparksAt(FAREWELL).length, 0);
});

test('the lantern stands when Funkel has left the shrine, and grows once', () => {
    assert.equal(lampAt(0.9), 0);
    assert.equal(lampAt(FAREWELL), 1);
    assert.deepEqual([giftAt(0), giftAt(GROWING), giftAt(9)], [0, 1, 1]);
});
