import test from 'node:test';
import assert from 'node:assert/strict';
import { padsAt } from '../src/games/builder/pads.js';

const flat = (y) => Math.max(0, (y - 60) / 700);

test('lily pads lie on the open water and none reaches under the near shore', () => {
    for (const shore of [200, 240, 300]) for (const time of [0, 1.7, 40]) {
        const pads = padsAt(568, 150, 310, time, flat, shore);
        assert.equal(pads.length, 8);
        for (const { y, r, high } of pads) assert.ok(y > 146 && y + r * high * 1.25 < shore, `${y}, shore ${shore}`);
    }
});

test('while no shore is in sight they lie as far as the lower edge', () => {
    assert.ok(Math.max(...padsAt(568, 150, 310, 0, flat).map((pad) => pad.y)) > 290);
    assert.deepEqual(padsAt(568, 150, 310, 0, flat), padsAt(568, 150, 310, 0, flat, 900));
});

test('they go softly when hardly any water is left before the shore', () => {
    const clear = [240, 212, 200, 192, 170].map((shore) => padsAt(568, 150, 310, 0, flat, shore)[0]?.clear ?? 0);
    assert.equal(clear[0], 1);
    assert.equal(clear.at(-1), 0);
    for (let k = 1; k < clear.length; k++) assert.ok(clear[k] <= clear[k - 1]);
});
