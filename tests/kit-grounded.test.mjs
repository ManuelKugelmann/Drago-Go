import test from 'node:test';
import assert from 'node:assert/strict';
import { LIGHTS } from '../src/data/light.js';
import { GROUNDS, groundOf } from '../src/data/grounds.js';
import { PLACES } from '../src/data/meetings.js';
import { WORLDS } from '../src/data/worlds.js';
import { inShade, signsFor, tonedFor } from '../src/kit/grounded.js';

const looks = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;

test('every meeting place and every cavern gives its light to what stands in it', () => {
    for (const id of Object.keys(PLACES)) assert.ok(GROUNDS[id], id);
    for (const [id, world] of Object.entries(WORLDS)) assert.notDeepEqual(groundOf(world.picture.art).tone, [1, 1, 1], id);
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

test('a thing in a dark corner takes less light, but never less than a sign, and no light grows by that', () => {
    assert.deepEqual(inShade([1, 0.9, 0.8, 0.1]), [1, 0.9, 0.8, 0.1]);
    assert.ok(Math.abs(looks(inShade([1, 1, 1, 0], 0.8)) - 0.8) < 1e-9 && Math.abs(looks(inShade([1, 1, 1, 0], 0.3)) - 0.76) < 1e-9);
    assert.deepEqual(inShade([0.5, 0.5, 0.6, 0.2], 0.8), [0.5, 0.5, 0.6, 0.2]); // it is night already
});

test('by moonlight the wood of a sign stays wood: warm, near to the signs that are only dimmed', () => {
    const wood = [198, 152, 103], [r, g, b, faded] = signsFor('somewhere', LIGHTS.night), grey = 0.3 * wood[0] + 0.59 * wood[1] + 0.11 * wood[2];
    const [red, , blue] = [r, g, b].map((part, i) => part * (grey * faded + wood[i] * (1 - faded)));
    assert.ok(red / blue > 1.4 && red / blue < wood[0] / wood[2], `${red / blue}`);
});
