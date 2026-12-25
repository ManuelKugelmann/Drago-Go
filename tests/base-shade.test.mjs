import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ROOMS } from '../src/data/base.js';
import { HOLLOW } from '../src/data/hollow.js';
import { SHADES } from '../src/data/hollowShade.js';
import { shadeAt } from '../src/base/hollow/shade.js';

test('every opening of the cavern has its shade, darker under the arch and at the edges than below in the middle', () => {
    for (const id of Object.keys(HOLLOW.doors)) {
        const corners = SHADES[id];
        assert.equal(corners?.length, 4, id);
        for (const [r, g, b, much] of corners) assert.ok([r, g, b].every((part) => part >= 0 && part < 90) && much > 0 && much < 1, id);
        const at = (x, y, share) => shadeAt(corners, x, y, share)[3];
        assert.ok(at(0.5, 0) > at(0.5, 0.6) && at(0, 0.6) > at(0.3, 0.6) && at(1, 0.6) > at(0.7, 0.6), id);
        for (const x of [0, 0.5, 1]) for (const y of [0, 0.5, 1]) assert.ok(at(x, y) > 0 && at(x, y) <= 1 && at(x, y, 0.5) < at(x, y), id);
    }
});

test('what stands beside the openings has a picture and leaves the middle to the dragons that live there', () => {
    for (const { id, view, passage, marks = [] } of ROOMS) {
        assert.ok(existsSync(new URL(`../public/art/base/view-${view}.webp`, import.meta.url)), `${id}: no view ${view}`);
        for (const { art, side, tall } of marks) {
            assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), `${id}: ${art}`);
            assert.ok(tall > 0 && tall <= 1.2 && (passage || Math.abs(side) > 0.8), `${id}: ${art} stands in the way`);
        }
    }
});
