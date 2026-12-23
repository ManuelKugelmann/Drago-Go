import test from 'node:test';
import assert from 'node:assert/strict';
import { ADVENTURE_LIGHTS } from '../src/data/light.js';
import { FINALE, ISLANDS } from '../src/data/islands.js';
import { glowsOf, lightOf } from '../src/adventure/light.js';
import { readIsland } from '../src/adventure/rules.js';

test('outside the hour gives the light, a cave has its own at every hour', () => {
    for (const { theme } of [...ISLANDS, FINALE]) for (const time of ['day', 'dusk', 'night']) {
        const light = lightOf(theme, time);
        if (theme === 'cave') assert.equal(light, ADVENTURE_LIGHTS.cave);
        else assert.equal(light, time === 'day' ? null : ADVENTURE_LIGHTS[time]);
    }
});

test('it is never so dark that a sign cannot be read, and brightest around the dragon', () => {
    for (const { dark, pool } of [ADVENTURE_LIGHTS.dusk, ADVENTURE_LIGHTS.night, ADVENTURE_LIGHTS.cave]) {
        assert.ok(dark.every((part) => part >= 0.5 && part <= 1), String(dark));
        assert.ok(pool.color.every((part, i) => part >= dark[i] && part <= 1), String(pool.color));
        assert.ok(pool.reach >= 2, 'the tiles next to the dragon lie in its light');
    }
});

test('the shrine glows in every level', () => {
    for (const data of [...ISLANDS, FINALE]) {
        const { things } = readIsland(data), shrine = things.find((thing) => thing.kind === 'shrine');
        assert.ok(shrine, data.id);
        assert.ok(glowsOf(things).some(({ x, y, reach }) => x === shrine.x && y === shrine.y && reach > 1), data.id);
    }
    assert.deepEqual(glowsOf([{ kind: 'chest', x: 1, y: 1 }]), []);
});
