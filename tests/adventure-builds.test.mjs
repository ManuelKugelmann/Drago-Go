import test from 'node:test';
import assert from 'node:assert/strict';
import { buildsOf } from '../src/adventure/builds.js';
import { readIsland } from '../src/adventure/rules.js';
import { THING_ART } from '../src/data/adventureArt.js';
import { FINALE, ISLANDS } from '../src/data/islands.js';

const away = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

test('bushes and chests of a place take turns in their builds, and always the same again', () => {
    for (const data of [...ISLANDS, FINALE]) {
        const island = readIsland(data), looks = buildsOf(island);
        assert.deepEqual([...buildsOf(readIsland(data))], [...looks], `${island.id}: another look the second time`);
        for (const { id, kind } of island.things) assert.equal(looks.has(id), kind === 'bush' || kind === 'chest', id);
        for (const { grown } of looks.values()) assert.ok(grown > 0.92 && grown < 1.08, `${island.id}: ${grown} times its size`);
        for (const kind of ['bush', 'chest']) {
            const things = island.things.filter((thing) => thing.kind === kind), builds = (THING_ART.themes[island.theme]?.[kind] ?? THING_ART[kind]).closed.length;
            assert.equal(new Set(things.map(({ id }) => looks.get(id).build)).size, Math.min(builds, things.length), `${island.id}: a build of ${kind} is never seen`);
            // the two that stand closest together: another build, or at least the other way round
            const [[a, b, apart]] = things.flatMap((one, i) => things.slice(i + 1).map((other) => [one, other, away(one, other)])).sort((x, y) => x[2] - y[2]);
            const same = looks.get(a.id).build === looks.get(b.id).build && looks.get(a.id).flip === looks.get(b.id).flip;
            assert.ok(apart > 8 || !same, `${island.id}: ${a.id} and ${b.id} look the same`);
        }
    }
});

test('every state of a thing has as many builds as the others', () => {
    for (const table of [THING_ART, ...Object.values(THING_ART.themes)]) {
        for (const [kind, states] of Object.entries(table)) {
            if (kind === 'power' || kind === 'themes') continue;
            assert.equal(new Set(Object.values(states).map((state) => (Array.isArray(state) ? state.length : 1))).size, 1, kind);
        }
    }
});
