import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GLIMPSES } from '../src/data/glimpse.js';
import { HOLLOW } from '../src/data/hollow.js';

test('every painting of the main cavern has a glimpse that comes with the page, and a small one', () => {
    for (const { picture } of [HOLLOW, ...HOLLOW.wings]) {
        const glimpse = GLIMPSES[`deep/${picture}`];
        assert.match(glimpse ?? '', /^data:image\/webp;base64,/, picture);
        assert.ok(glimpse.length < 1500, picture);
    }
});
