// The colours of light on their way from dusk to night: by way of violet, not of grey (blendLight() of map/three/sunlit.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { hourIn } from '../src/base/world/hours.js';
import { LIGHTS } from '../src/data/light.js';
import { WORLDS } from '../src/data/worlds.js';
import { DAYLIGHT, VAULTLIGHT } from '../src/map/three/daylight.js';
import { blend, blendLight } from '../src/map/three/sunlit.js';

const hours = (name) => LIGHTS[name], STEPS = Array.from({ length: 41 }, (_, i) => i / 40);
const colourful = ([r, g, b]) => (Math.max(r, g, b) - Math.min(r, g, b)) / Math.max(r, g, b);
const COLOURS = ['place', 'dragon', 'things', 'mates'];

test('day, dusk and night and all between day and dusk are what they are', () => {
    for (const dark of ['day', 'dusk', 'night', 2, ...STEPS]) {
        assert.deepEqual(blendLight(dark, hours), blend(dark, hours), `${dark}`);
        assert.deepEqual(blendLight(dark, (name) => LIGHTS[name].place), blend(dark, (name) => LIGHTS[name].place), `place at ${dark}`);
    }
    assert.equal(blendLight('day', () => null), null);
    assert.equal(blendLight(1.5, () => null), null);
});

test('only colours take on the violet: the way of the sun, the signs, the magic sun, what is thrown back and how faded all is go straight on', () => {
    for (const step of STEPS) {
        const dark = 1 + step, light = blendLight(dark, hours), straight = blend(dark, hours);
        assert.deepEqual(Object.keys(light), Object.keys(straight));
        for (const key of Object.keys(light)) if (!COLOURS.includes(key)) assert.deepEqual(light[key], straight[key], `${key} at ${dark}`);
        for (const key of COLOURS) assert.equal(light[key][3], straight[key][3], `faded ${key} at ${dark}`);
    }
});

test('half-way it is violet: clearly more colour than on the straight line, and quiet', () => {
    const light = blendLight(1.5, hours), straight = blend(1.5, hours), [r, g, b] = light.place;
    assert.ok(b > r && r > g, 'violet');
    assert.ok(colourful(light.place) > 2 * colourful(straight.place));
    assert.ok(colourful(light.place) < colourful(LIGHTS.dusk.place), 'no candy');
    const least = (mixed) => Math.min(...STEPS.map((step) => colourful(mixed(1 + step, (name) => LIGHTS[name].place))));
    assert.ok(least(blendLight) > 1.5 * least(blend), `never as grey as before: ${least(blendLight)} instead of ${least(blend)}`);
});

test('where the dusk is cool, in snow, ice and water, nothing is added: there is no grey on that way', () => {
    const snow = { dusk: [0.88, 0.87, 0.94], night: [0.36, 0.44, 0.58] };
    for (const step of STEPS) assert.deepEqual(blendLight(1 + step, (name) => snow[name]), blend(1 + step, (name) => snow[name]));
});

test('a colour without any red stays a colour', () => {
    const black = { dusk: [0, 0, 0], night: [0.1, 0.2, 0.3] };
    assert.deepEqual(blendLight(1.5, (name) => black[name]), blend(1.5, (name) => black[name]));
});

test('nothing gets brighter than the brighter of dusk and night, but for a breath of blue', () => {
    const rows = [LIGHTS, DAYLIGHT, VAULTLIGHT, ...Object.values(WORLDS).map((world) => ({ dusk: hourIn(world, 'dusk'), night: hourIn(world, 'night') }))];
    for (const row of rows) for (const step of STEPS) {
        const light = blendLight(1 + step, (name) => row[name]);
        for (const [key, value] of Object.entries(light)) {
            if (!Array.isArray(value) || typeof value[0] !== 'number') continue;
            value.slice(0, 3).forEach((part, i) => assert.ok(part <= Math.max(row.dusk[key][i], row.night[key][i]) * (i === 2 ? 1.08 : 1.0001), `${key}[${i}] at ${1 + step}`));
        }
    }
});
