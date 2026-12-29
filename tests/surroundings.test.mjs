import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { LIGHTS } from '../src/data/light.js';
import { PLACES } from '../src/data/meetings.js';
import { SURROUNDINGS } from '../src/data/surroundings.js';
import { WORLDS } from '../src/data/worlds.js';
import { lightOf } from '../src/encounter/light.js';

const SEEN = [0.3, 0.55, 0.15];

test('every place with a painting in depth throws its colours back on a dragon', () => {
    const places = [...Object.keys(PLACES), ...Object.values(WORLDS).map(({ picture }) => picture?.deep).filter(Boolean)];
    for (const name of places.filter((one) => existsSync(new URL(`../public/art/deep/${one}-behind.webp`, import.meta.url)))) assert.ok(SURROUNDINGS[name], name);
});

test('their colours paint no dragon over; snow lights up its shaded side, no place makes it darker', () => {
    for (const [name, { gives }] of Object.entries(SURROUNDINGS)) assert.ok(gives >= 1 && gives <= 1.16, `${name}: ${gives}`);
    for (const [name, { gives }] of Object.entries(SURROUNDINGS)) assert.ok(gives <= 1.1 || /ice|snow|summit|winter|page/.test(name), `only what is white throws so much back: ${name}`);
    assert.ok(SURROUNDINGS.ice.gives > 1.1);
    for (const [name, sides] of Object.entries(SURROUNDINGS)) for (const side of ['above', 'behind', 'below']) {
        const colour = sides[side], bright = colour.reduce((sum, value, i) => sum + value * SEEN[i], 0);
        assert.ok(Math.abs(bright - 1) < 0.02, `${name} ${side}: ${bright}`);
        assert.ok(Math.min(...colour) >= 0.67, `${name} ${side}: ${colour}`);
    }
});

test('by night only what glows by itself throws much back', () => {
    assert.equal(lightOf('forest', 'day').thrown, 1);
    assert.equal(lightOf('forest', 'night').thrown, LIGHTS.night.thrown);
    assert.ok(LIGHTS.night.thrown < 0.4);
    assert.equal(lightOf('fire', 'night').thrown, 1);
});
