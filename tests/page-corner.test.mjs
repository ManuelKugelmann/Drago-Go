// The folded corner of a page (kit/fold.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { foldOf, outlines, turnsAt, within } from '../src/kit/fold.js';

test('the fold lies in the middle between the corner and its tip', () => {
    const { low, side, tip } = foldOf([30, 40]);
    for (const [x, y] of [[low, 0], [0, side]]) assert.ok(Math.abs(Math.hypot(x, y) - Math.hypot(x - tip[0], y - tip[1])) < 1e-9);
});

test('however a finger draws, the fold ends on the edges of the page', () => {
    const page = [320, 230];
    for (const tip of [[-40, -90], [0, 0], [500, 0], [0, 500], [900, 900], [12, 300], [300, 5], [60, 50]]) {
        const { low, side, tip: [into, up] } = foldOf(within(tip, page));
        assert.ok(low >= 0 && low <= page[0] + 1e-9 && side >= 0 && side <= page[1] + 1e-9 && into >= 0 && up >= 0, `${tip} -> ${low} ${side}`);
    }
    assert.deepEqual(within([60, 50], page), [60, 50]);
});

test('it is drawn to either side, and turns once it has come over a third of the page', () => {
    const fold = foldOf([25, 23]), right = outlines(fold, -1, 8), left = outlines(fold, 1, 8);
    for (const part of ['gone', 'flap', 'crease']) assert.ok(!/NaN|undefined/.test(right[part]) && right[part].replaceAll('-', '') === left[part].replaceAll('-', ''), part);
    assert.equal(turnsAt([90], 300), false);
    assert.equal(turnsAt([110], 300), true);
});
