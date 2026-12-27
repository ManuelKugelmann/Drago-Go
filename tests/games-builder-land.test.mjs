// Brückenbauer: the painted sheets of the lands fit the bridge.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { WATER } from '../src/games/builder/crossing.js';
import { SHEET } from '../src/games/builder/painted.js';
import { themeFor } from '../src/games/builder/themes.js';

const LANDS = ['forest', 'water', 'ice', 'desert', 'fire', 'mountain', 'sky'].map(themeFor);

test('on a sheet the water lies as deep under the road as in the game', () => {
    assert.ok(Math.abs((SHEET.foot - SHEET.road) / SHEET.cell + WATER) < 0.01);
});

test('every painted land has its sheet, cut as the game expects it', () => {
    for (const { painted } of LANDS) if (painted) {
        const file = new URL(`../public/art/builder/land-${painted}.webp`, import.meta.url);
        assert.ok(existsSync(file), painted);
        const bytes = readFileSync(file), size = (at) => 1 + bytes.readUIntLE(at, 3); // the VP8X header holds width and height less one
        assert.equal(bytes.toString('latin1', 12, 16), 'VP8X', painted);
        assert.deepEqual([size(24), size(27)], [SHEET.wide, SHEET.high], painted);
    }
});
