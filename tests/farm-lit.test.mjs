// The lamp in the greenhouse of the farm.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BUILDS } from '../src/data/farmBuilds.js';
import { LIGHTS } from '../src/data/light.js';
import { litArts, litSheet } from '../src/farm/lit.js';
import { winterLight } from '../src/kit/winter.js';

test('from dusk on, in winter too, the light is fetched; by day it is not', () => {
    for (const light of [LIGHTS.dusk, LIGHTS.night, winterLight('dusk'), winterLight('night')]) assert.deepEqual(litArts(light), ['farm/glass-light']);
    for (const light of [LIGHTS.day, winterLight('day')]) assert.deepEqual(litArts(light), []);
});

test('the light lies exactly over the greenhouse, and grows with it; nothing else has one', () => {
    const { width, height, below } = litSheet('glass', 1), unit = BUILDS.glass.high / 261; // the picture of the greenhouse is 264 by 261 px
    assert.ok(Math.abs(width - 456 * unit) < 1e-9 && Math.abs(height - 389 * unit) < 1e-9, `${width} by ${height}`);
    assert.ok(Math.abs(height * (1 - below) - (BUILDS.glass.high * 0.98 + 56 * unit)) < 1e-9, 'its upper edge is 56 px over the roof');
    assert.ok(Math.abs(litSheet('glass', 0.5).width - width / 2) < 1e-9);
    for (const id of Object.keys(BUILDS)) if (id !== 'glass') assert.equal(litSheet(id, 1), null);
});
