// The far land behind "Buchstaben-Brücke": where its magic sun hangs in the window.
import test from 'node:test';
import assert from 'node:assert/strict';
import { coverOf } from '../src/ambient/timing.js';
import { GORGE } from '../src/data/gorge.js';
import { pieceOf } from '../src/parallax/valleySun.js';

const DISC = 34 / 1050; // the sun itself, as a share of the painting's height
const DECK = { upright: GORGE.deck / GORGE.high, across: 0.46 }; // how far down the bridge begins (bridge.css)

test('the sun hangs in sight: between both rocks and over the ropes', () => {
    const { far, aside, sun: { at } } = GORGE;
    for (const [width, height] of [[360, 640], [360, 740], [390, 780], [412, 915], [740, 360], [780, 360], [768, 1024], [800, 1280], [1280, 760]]) {
        const { scale, left, top } = coverOf(far, width, height, 0.5, aside), size = `${width}x${height}`;
        const x = left + at[0] * far[0] * scale, y = top + at[1] * far[1] * scale, disc = DISC * far[1] * scale;
        assert.ok(Math.abs(x - width / 2) < width * 0.05, `${size}: in the middle, ${x}`);
        assert.ok(y - disc > 24, `${size}: not cut off above, ${y}`);
        assert.ok(y + disc < height * DECK[width > height ? 'across' : 'upright'], `${size}: not behind the planks, ${y}`);
    }
});

test('its light ends before the lake', () => {
    const { top, height } = pieceOf(GORGE.sun);
    assert.ok(top > 0 && top + height < GORGE.shore);
});
