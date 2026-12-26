import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { LIGHTS } from '../src/data/light.js';
import { GROUNDS, groundOf } from '../src/data/grounds.js';
import { PLACES } from '../src/data/meetings.js';
import { WORLDS } from '../src/data/worlds.js';
import { signsFor, tonedFor } from '../src/kit/grounded.js';

const looks = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;

test('every meeting place and every cavern gives its light to what stands in it', () => {
    for (const id of Object.keys(PLACES)) assert.ok(GROUNDS[id], id);
    for (const [id, world] of Object.entries(WORLDS)) assert.notDeepEqual(groundOf(world.picture.art).tone, [1, 1, 1], id);
});

test('what grows before the signs is painted, and low enough to leave the words free', () => {
    for (const [id, { feet }] of Object.entries(GROUNDS)) for (const foot of feet) {
        if (!foot) continue;
        assert.ok(existsSync(new URL(`../public/art/${foot[0]}.webp`, import.meta.url)), `${id}: ${foot[0]}`);
        assert.ok(foot[1] <= 1.9, `${id}: ${foot[0]}`);
    }
});

test('a sign can be read at every hour in every place', () => {
    for (const id of Object.keys(GROUNDS)) for (const [time, light] of Object.entries(LIGHTS)) {
        const seen = signsFor(id, light);
        assert.ok(looks(seen) >= 0.759, `${id}, ${time}: ${looks(seen)}`);
        assert.ok(Math.max(...seen.slice(0, 3)) <= 1.35, `${id}, ${time}: ${seen}`);
    }
});

test('a thing takes the hue of its place, less by night unless the ground glows, and a place nobody described changes nothing', () => {
    const warm = ([r, , b]) => r / b, more = (id, light) => warm(tonedFor(id, light)) / warm(light.things);
    assert.ok(more('desert', LIGHTS.day) > 1.1);
    assert.ok(more('desert', LIGHTS.night) < more('desert', LIGHTS.day));
    assert.ok(Math.abs(more('fire', LIGHTS.night) - more('fire', LIGHTS.day)) < 1e-9);
    assert.deepEqual(tonedFor('somewhere', { signs: 1, things: [0.5, 0.6, 0.7, 0.1] }), [0.5, 0.6, 0.7, 0.1]);
});
