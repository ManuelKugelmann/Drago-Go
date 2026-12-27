import test from 'node:test';
import assert from 'node:assert/strict';
import { ISLANDS } from '../src/data/islands.js';
import { bushLooks } from '../src/adventure/bushes.js';
import { readIsland } from '../src/adventure/rules.js';

test('the bushes of a place are not all the same way round and equally large, and always the same again', () => {
    let places = 0;
    for (const data of ISLANDS) {
        const island = readIsland(data), bushes = island.things.filter(({ kind }) => kind === 'bush'), looks = bushLooks(island);
        assert.equal(looks.size, bushes.length);
        assert.deepEqual([...bushLooks(readIsland(data))], [...looks], `${island.id}: another look the second time`);
        for (const thing of island.things) assert.equal(looks.has(thing.id), thing.kind === 'bush');
        for (const { grown } of looks.values()) assert.ok(grown > 0.92 && grown < 1.08, `${island.id}: a bush ${grown} times its size`);
        if (bushes.length < 2) continue;
        places += 1;
        // of two that stand closest together one is mirrored
        const pairs = bushes.flatMap((a, i) => bushes.slice(i + 1).map((b) => [a, b, Math.hypot(a.x - b.x, a.y - b.y)])).sort((a, b) => a[2] - b[2]), [a, b, apart] = pairs[0];
        if (apart < 8) assert.notEqual(looks.get(a.id).flip, looks.get(b.id).flip, `${island.id}: ${a.id} and ${b.id} look the same way`);
        assert.ok(new Set([...looks.values()].map(({ grown }) => grown.toFixed(3))).size > 1, `${island.id}: all bushes equally large`);
    }
    assert.ok(places >= 3, `${places} places with several bushes`);
});
