// Brückenbauer: one eye sees bridge, banks and water.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DECK_FLAT, EYE, GORGE, ROAD, behind, behindPx, flatAt, horizonOf, nearOf } from '../src/games/builder/eye.js';
import { WATER } from '../src/games/builder/crossing.js';
import { createView, toX, toY } from '../src/games/builder/view.js';

const views = [[390, 780], [246, 437], [1280, 720], [568, 320]].map(([width, height]) => createView({ width, height, top: 60, bottom: height - 10, left: 12, right: width - 12, low: height < 400 }, 8));

test('what lies in the plane of the bridge is where the building grid has it: taps and joints stay as they are', () => {
    for (const view of views) for (const [x, y] of [[0, 0], [8, 0], [3, -3], [5, 2]]) assert.deepEqual(behind(view, x, y, 0), [toX(view, x), toY(view, y)]);
});

test('what lies behind the bridge comes nearer to the middle of the horizon, the more the farther it is', () => {
    for (const view of views) {
        const level = horizonOf(view), middle = view.width / 2;
        assert.ok(level < toY(view, 0) && level > toY(view, 2), 'the eye is a little above the deck: the wagon is seen from the side');
        for (const [x, y] of [[0, 0], [8, -4], [1, 3]]) {
            let last = Math.hypot(toX(view, x) - middle, toY(view, y) - level);
            for (const back of [ROAD, GORGE, 40]) {
                const [px, py] = behind(view, x, y, back), off = Math.hypot(px - middle, py - level);
                assert.ok(off < last, `${x},${y} at ${back}`);
                assert.equal(Math.sign(px - middle), Math.sign(toX(view, x) - middle));
                last = off;
            }
        }
        assert.deepEqual(behindPx(view, middle, level, 7), [middle, level]);
    }
    assert.ok(nearOf(ROAD) > 0.8 && nearOf(ROAD) < 0.95, 'the far side of the bridge shows, but the bridge stays one thing');
    // the deck is seen as a narrow band: its far edge lies a little above its near one
    for (const view of views) { const band = (toY(view, 0) - behind(view, 3, 0, ROAD)[1]) / view.cell; assert.ok(band > 0.1 && band < 0.2, `${view.width}: ${band}`); }
});

test('what lies flat is the flatter the nearer it is to the height of the eye, by one rule', () => {
    for (const view of views) {
        assert.equal(flatAt(view, horizonOf(view)), 0);
        assert.equal(flatAt(view, toY(view, 3)), 0);
        const water = flatAt(view, toY(view, WATER)), deck = flatAt(view, toY(view, 0));
        assert.ok(Math.abs(water - (EYE.up - WATER) / EYE.far) < 1e-9 && Math.abs(deck - DECK_FLAT) < 1e-9);
        assert.ok(deck < 0.1 && water > 0.2 && water < 0.5, 'the deck is nearly a line, the water is seen a little from above');
        assert.ok(flatAt(view, toY(view, WATER - 2)) > water, 'nearer water is seen more from above');
        // the far shore of the water lies between the water under the bridge and the horizon
        const [, shore] = behind(view, 0, WATER, GORGE);
        assert.ok(shore < toY(view, WATER) && shore > toY(view, 0), `${view.width}: the far shore`);
    }
});
