import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GLIMPSES } from '../src/data/glimpse.js';
import { HOLLOW } from '../src/data/hollow.js';
import { START_GLIMPSES } from '../src/data/glimpseStart.js';
import { HILLS } from '../src/data/hills.js';

test('every painting of the main cavern has a glimpse that comes with the page, and a small one', () => {
    for (const { picture } of [HOLLOW, ...HOLLOW.wings]) {
        const glimpse = GLIMPSES[`deep/${picture}`];
        assert.match(glimpse ?? '', /^data:image\/webp;base64,/, picture);
        assert.ok(glimpse.length < 2000, picture);
    }
});

test('the start hill has a glimpse for every season and hour', () => {
    const arts = Object.values(HILLS).flatMap((hours) => Object.values(hours).map(({ art }) => art));
    for (const art of arts) assert.match(START_GLIMPSES[art] ?? '', /^data:image\/webp;base64,/, art);
    assert.deepEqual(Object.keys(START_GLIMPSES).sort(), [...new Set(arts)].sort());
    assert.ok(Object.values(START_GLIMPSES).join('').length < 8000);
});
