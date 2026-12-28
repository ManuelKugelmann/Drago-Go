// The Drachenland in large windows (src/land/grow.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { landGrowth } from '../src/land/grow.js';

test('the land is shown as it is on phones, however they are held, and larger on tablets and desks, never more than one and a half times', () => {
    for (const [width, height] of [[390, 780], [246, 437], [320, 568], [412, 915], [780, 360], [915, 412], [568, 320]]) assert.equal(landGrowth(width, height), 1, `${width}x${height}`);
    for (const [width, height, least] of [[768, 1024, 1.4], [800, 1180, 1.5], [1180, 800, 1.5], [1280, 720, 1.3], [1920, 1000, 1.5], [3840, 2000, 1.5]]) {
        const by = landGrowth(width, height);
        assert.ok(by >= least && by <= 1.5, `${width}x${height}: ${by}`);
        assert.equal(by, landGrowth(height, width), 'the same held the other way');
        assert.equal((by * 48) % 1, 0, 'a cell is a whole number of px');
    }
    assert.equal(landGrowth(560, 900), 1, 'a little more room is not worth a larger picture');
});

test('where the land lies at first counts in the cells as they are shown: with larger ones the dragon still stands clear of the signs', async () => {
    const { openingView } = await import('../src/land/opening.js');
    const dragon = { x: 0, tall: 3, wide: 5 }, signs = { right: 700, bottom: 90 };
    for (const cell of [48, 74, 77]) {
        const view = openingView({ wide: 1180, high: 520, signs, things: 420, dragon, cell }), level = 520 / 2 - view.y * cell;
        assert.ok(level <= 420 - 2 * cell + 0.01, `earth stays in sight with cells of ${cell} px`);
        assert.ok(level >= 260, 'never higher than the middle');
    }
    assert.deepEqual(openingView({ wide: 390, high: 780, signs: { right: 380, bottom: 73 }, things: 660, dragon, cell: 48 }), openingView({ wide: 390, high: 780, signs: { right: 380, bottom: 73 }, things: 660, dragon }));
});
