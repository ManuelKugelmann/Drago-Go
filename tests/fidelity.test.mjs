import assert from 'node:assert/strict';
import { test } from 'node:test';
import { LAST_DETAIL, PLAIN_FROM, WEEK_MS, detail, fidelity, holdDetail, lighten, lower, readDetail, stepOf } from '../src/fidelity.js';

const now = 1_800_000_000_000, stored = (rows) => JSON.stringify(rows);

test('detail: what was found out is kept, and every week gives one step back', () => {
    const text = stored({ map: { level: 3, since: now }, ride: { level: 1, since: now } });
    assert.deepEqual(readDetail(text, now + WEEK_MS - 1), { map: { level: 3, since: now }, ride: { level: 1, since: now } });
    assert.deepEqual(readDetail(text, now + WEEK_MS), { map: { level: 2, since: now + WEEK_MS } });
    assert.deepEqual(readDetail(text, now + 3 * WEEK_MS), {});
});

test('detail: what makes no sense is left out', () => {
    for (const text of [null, undefined, '', 'yes', '{', '[]', '0', '-5', stored({ map: { level: 9, since: now } }), stored({ map: { level: 1.5, since: now } }), stored({ map: { level: 1 } }), stored({ map: null }), stored({ map: { level: 1, since: now + 5 } })]) {
        assert.deepEqual(readDetail(text, now), {}, String(text));
    }
});

test('detail: a device that was found slow before there were steps still is', () => {
    const rows = readDetail(String(now - 5), now);
    assert.deepEqual([stepOf(rows, 'map'), stepOf(rows, 'scene'), stepOf(rows, 'ride')], [PLAIN_FROM, PLAIN_FROM, 1]);
});

test('detail: a part that knows nothing yet begins one step above the slowest of the others', () => {
    assert.equal(stepOf({}, 'map'), 0);
    assert.equal(stepOf({ map: { level: 1 } }, 'scene'), 0);
    assert.equal(stepOf({ map: { level: 3 }, ride: { level: 1 } }, 'scene'), 2);
    assert.equal(stepOf({ map: { level: 3 }, scene: { level: 1 } }, 'scene'), 1, 'its own finding counts');
});

test('detail: without storage it still works, step by step, and below the last there is none', () => {
    assert.deepEqual([detail('scene'), fidelity()], [0, 'full']);
    assert.equal(lower('scene'), 1);
    assert.equal(fidelity(), 'full');
    assert.equal(lower('scene'), 2);
    assert.equal(fidelity(), 'light');
    lighten();
    assert.equal(detail('scene'), PLAIN_FROM, 'no further than to there');
    lower('scene');
    assert.equal(lower('scene'), LAST_DETAIL);
    holdDetail(1);
    assert.deepEqual([detail('scene'), detail('map'), lower('map')], [1, 1, 1], 'held for developing');
    holdDetail(null);
});
