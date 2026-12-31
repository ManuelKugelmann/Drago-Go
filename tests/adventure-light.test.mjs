import test from 'node:test';
import assert from 'node:assert/strict';
import { ADVENTURE_LIGHTS, LIGHTS, NIGHTS } from '../src/data/light.js';
import { FINALE, ISLANDS } from '../src/data/islands.js';
import { SURROUNDINGS } from '../src/data/surroundings.js';
import { KEPT, faded, fadeOf, glowsOf, lightOf, thrownBack } from '../src/adventure/light.js';
import { readIsland } from '../src/adventure/rules.js';

test('outside the hour gives the light, a cave has its own at every hour', () => {
    for (const { theme } of [...ISLANDS, FINALE]) for (const time of ['day', 'dusk', 'night']) {
        const light = lightOf(theme, time);
        if (theme === 'cave') assert.equal(light, ADVENTURE_LIGHTS.cave);
        else assert.equal(light, time === 'day' ? null : ADVENTURE_LIGHTS[theme === 'snow' && time === 'dusk' ? 'snowDusk' : time]);
    }
});

test('between two hours the light of a level lies between theirs, and at the hours themselves it is theirs', () => {
    for (const { theme } of [...ISLANDS, FINALE].filter((island) => island.theme !== 'cave')) {
        assert.equal(lightOf(theme, 0), null, 'full day: no light is laid over the picture');
        assert.equal(lightOf(theme, 1), lightOf(theme, 'dusk'));
        assert.equal(lightOf(theme, 2), lightOf(theme, 'night'));
        const dusk = lightOf(theme, 'dusk'), night = lightOf(theme, 'night'), early = lightOf(theme, 0.5), late = lightOf(theme, 1.5);
        early.dark.forEach((part, n) => assert.ok(Math.abs(part - (1 + dusk.dark[n]) / 2) < 1e-9, `${theme}: half way to dusk`));
        late.dark.forEach((part, n) => assert.ok(part > Math.min(dusk.dark[n], night.dark[n]) && part < Math.max(dusk.dark[n], night.dark[n]) * 1.08, `${theme}: half way to night`)); // by way of violet (blendLight)
        assert.ok(early.pool.reach === dusk.pool.reach && early.pool.color.every((part, n) => part >= dusk.pool.color[n] && part <= 1), 'the pool round the dragon comes softly');
        assert.equal(fadeOf(theme, 1.5), fadeOf(theme, 'night') / 2);
        assert.equal(fadeOf(theme, 0.5), 0);
    }
    assert.equal(lightOf('cave', 0.5), ADVENTURE_LIGHTS.cave);
    assert.equal(fadeOf('cave', 1.5), 0);
});

test('by night a level loses of its own colour what the painted places lose, sand most; a cave and the day keep theirs', () => {
    for (const { theme } of [...ISLANDS, FINALE]) {
        for (const time of ['day', 'dusk']) assert.equal(fadeOf(theme, time), 0);
        assert.equal(fadeOf(theme, 'night'), theme === 'cave' ? 0 : LIGHTS.night.place[3], theme);
        assert.equal(fadeOf(theme, 'night', true), theme === 'cave' ? 0 : theme === 'desert' ? NIGHTS.sand[3] : LIGHTS.night.place[3], `around: ${theme}`);
        for (const time of ['day', 'dusk']) assert.equal(fadeOf(theme, time, true), 0);
    }
    assert.ok(KEPT > 0 && KEPT < 1, 'what is tapped keeps more of its colour than its place');
    const sand = [0.91, 0.77, 0.55], lost = faded(sand, NIGHTS.sand[3]), spread = (color) => Math.max(...color) - Math.min(...color);
    assert.deepEqual(faded(sand, 0), sand);
    assert.ok(spread(lost) < spread(sand) * 0.3);
    assert.ok(Math.abs(faded(sand, 1)[0] - faded(sand, 1)[2]) < 1e-9, 'all of it lost: grey');
    // under the night's dark the sand is no longer more yellow than blue, as olive is
    const dark = ADVENTURE_LIGHTS.night.dark, seen = lost.map((part, n) => part * dark[n]);
    assert.ok(seen[2] > seen[0], String(seen));
});

test('it is never so dark that a sign cannot be read, and brightest around the dragon', () => {
    for (const { dark, pool } of [ADVENTURE_LIGHTS.dusk, ADVENTURE_LIGHTS.snowDusk, ADVENTURE_LIGHTS.night, ADVENTURE_LIGHTS.cave]) {
        assert.ok(dark.every((part) => part >= 0.5 && part <= 1), String(dark));
        assert.ok(pool.color.every((part, i) => part >= dark[i] && part <= 1), String(pool.color));
        assert.ok(pool.reach >= 2, 'the tiles next to the dragon lie in its light');
    }
});

test('every painted place throws its colours back on the dragon: snow the most light, a cave the same at every hour', () => {
    for (const { id, theme } of [...ISLANDS, FINALE]) for (const time of ['day', 'dusk', 'night']) {
        const { name, much } = thrownBack(`place-${id}`, theme, time);
        assert.ok(SURROUNDINGS[name], name);
        assert.equal(much, theme === 'cave' ? 1 : LIGHTS[time].thrown, `${id}, ${time}`);
        if (theme === 'snow') assert.ok(SURROUNDINGS[name].gives > 1.08, `${id}: ${SURROUNDINGS[name].gives}`);
    }
    assert.ok(SURROUNDINGS.island);
});

test('the shrine glows in every level', () => {
    for (const data of [...ISLANDS, FINALE]) {
        const { things } = readIsland(data), shrine = things.find((thing) => thing.kind === 'shrine');
        assert.ok(shrine, data.id);
        assert.ok(glowsOf(things).some(({ x, y, reach }) => x === shrine.x && y === shrine.y && reach > 1), data.id);
    }
    assert.deepEqual(glowsOf([{ kind: 'chest', x: 1, y: 1 }]), []);
});
