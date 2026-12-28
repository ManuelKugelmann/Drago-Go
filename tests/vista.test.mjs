import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ROOMS } from '../src/data/base.js';
import { HILLS } from '../src/data/hills.js';
import { vistaOf } from '../src/base/hollow/vista.js';

test('every opening of the home shows a painting there is, in every season, with snow and without', () => {
    for (const { view } of ROOMS) for (const season of Object.keys(HILLS)) for (const snow of [false, true]) {
        const { art } = vistaOf(view, season, snow);
        assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
    }
});

test('only what leads out under the sky looks different in winter', () => {
    const differ = [...new Set(ROOMS.map(({ view }) => view))].filter((view) => vistaOf(view, 'summer', false).art !== vistaOf(view, 'winter', true).art);
    assert.deepEqual(differ.sort(), ['garden', 'sky']);
    assert.equal(vistaOf('sky', 'autumn', true).art, vistaOf('sky', 'winter', false).art, 'where snow lies it is winter');
});
