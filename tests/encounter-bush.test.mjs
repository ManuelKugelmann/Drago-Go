import test from 'node:test';
import assert from 'node:assert/strict';
import { meansBush } from '../src/encounter/bush.js';
import { BEARS_BERRIES, IN_SNOW, PLACES } from '../src/data/meetings.js';

test('a touch on the picture of a bush means the bush', () => {
    assert.ok(meansBush([{ z: -2.4, hit: true }], { z: 0, hit: false }));
    assert.ok(meansBush([{ z: -2.4, hit: false }, { z: -4.6, hit: true }], { z: 0, hit: false }));
    assert.ok(!meansBush([{ z: -2.4, hit: false }], { z: 0, hit: false }));
    assert.ok(!meansBush([], { z: 0, hit: false }));
});

test('the dragon in front of a bush wins, the one behind it does not', () => {
    assert.ok(!meansBush([{ z: -2.4, hit: true }], { z: 0, hit: true }));
    assert.ok(meansBush([{ z: -2.4, hit: true }], { z: -4, hit: true })); // it has run to the back
    assert.ok(!meansBush([{ z: -2.4, hit: true }], { hit: true })); // while it walks
});

test('every picture with berries on it that a place shows is known, in snow too', () => {
    const shown = Object.values(PLACES).flatMap((place) => ['hides', 'cards', 'flat'].flatMap((list) => place[list] ?? [])).map((card) => card.art);
    const all = new Set([...shown, ...shown.map((art) => IN_SNOW[art]?.art).filter(Boolean)]);
    assert.deepEqual([...all].filter((art) => /berry|snow-bush/.test(art)).sort(), [...BEARS_BERRIES].sort());
});
