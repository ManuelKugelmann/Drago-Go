import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { livingAt } from '../src/scene3d/living.js';
import { LIVING, LIVING_LANDS } from '../src/data/living.js';
import { LANDSCAPES } from '../src/data/landscapes.js';
import { HILLS } from '../src/data/hills.js';

const ROUND = Math.PI * 2, near = (a, b) => Math.min(Math.abs(a - b), ROUND - Math.abs(a - b));

test('the angles of a living painting go round: always within one turn, also after a day, and a moment later they are only a little further', () => {
    for (const seconds of [0, 0.15, 7.3, 3600, 86400.4, 1e7]) {
        const now = livingAt(seconds), soon = livingAt(seconds + 0.15);
        for (const angle of [...now.waves, now.air[0]]) assert.ok(angle >= 0 && angle < ROUND, `${angle}`);
        now.waves.forEach((angle, i) => assert.ok(near(angle, soon.waves[i]) < 0.25, `wave ${i} jumps at ${seconds}`));
        assert.ok(near(now.air[0], soon.air[0]) < 0.02);
    }
});

test('under the vault of the hollow world there are no clouds and only a draught; without sun no cloud throws a shadow', () => {
    const [, wind, shade, billow] = livingAt(5).air, inside = livingAt(5, { open: false }).air;
    assert.ok(Math.abs(wind - 1) < 1e-9 && shade > 0 && billow === 1);
    assert.ok(inside[1] > 0 && inside[1] < 0.5 && inside[2] === 0 && inside[3] === 0);
    assert.equal(livingAt(5, { sun: 0 }).air[2], 0);
    assert.ok(livingAt(5, { sun: 0.5 }).air[2] < shade);
});

test('every place that is said to live has the picture of what moves in it, for a layer that is there', () => {
    const there = (name) => existsSync(new URL(`../public/art/deep/${name}.webp`, import.meta.url));
    assert.ok(Object.keys(LIVING).length);
    for (const [place, layers] of Object.entries(LIVING)) for (const layer of layers) {
        assert.ok(['behind', 'near'].includes(layer), `${place}: ${layer}`);
        assert.ok(there(`${place}-${layer}`) && there(`${place}-${layer}-living`), `${place}-${layer}`);
    }
});

test('what stands sways with the weather: hardly in the still air of a fog, about twice as far in the wind of a rainy day', () => {
    const fair = livingAt(5).air[1], fog = livingAt(5, { wind: 0 }).air[1], rain = livingAt(5, { wind: 0.5 }).air[1];
    assert.ok(fog > 0 && fog < 0.5 * fair, `${fog}`);
    assert.ok(rain > 1.5 * fair && rain < 2.5 * fair, `${rain}`);
    assert.equal(livingAt(5, { open: false, wind: 0.5 }).air[1], livingAt(5, { open: false, wind: 0 }).air[1]);
});

test('the hill of the start screen lives at every hour: there is a picture of what moves for each of its reliefs, and no cloud throws a shadow by night', () => {
    for (const hours of Object.values(HILLS)) for (const { relief, sun } of Object.values(hours)) {
        assert.ok(LIVING[relief]?.length, relief);
        assert.ok(sun >= 0 && sun <= 1, relief);
    }
    assert.equal(HILLS.summer.night.sun, 0);
    assert.equal(livingAt(5, { sun: HILLS.summer.night.sun }).air[2], 0);
});

test('every place of the adventure whose water is said to move is a painted one and has the picture of what moves', () => {
    const there = (name) => existsSync(new URL(`../public/art/deep/${name}.webp`, import.meta.url));
    assert.ok(LIVING_LANDS.length);
    for (const id of LIVING_LANDS) assert.ok(LANDSCAPES[id] && there(`place-${id}`) && there(`place-${id}-living`), id);
});
