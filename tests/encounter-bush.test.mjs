import test from 'node:test';
import assert from 'node:assert/strict';
import { onBush } from '../src/encounter/bush.js';
import { BEARS_BERRIES, IN_SNOW, PLACES } from '../src/data/meetings.js';

const bush = { x: 80, y: 500, width: 90, height: 80, z: -2.4 }, far = { x: 300, y: 300, height: 200, z: 0 };

test('a touch on the picture of a bush means the bush', () => {
    for (const [x, y] of [[80, 460], [40, 499], [124, 421]]) assert.ok(onBush([bush], far, x, y), `${x}, ${y}`);
    for (const [x, y] of [[80, 505], [30, 460], [130, 460], [80, 415]]) assert.ok(!onBush([bush], far, x, y), `${x}, ${y}`);
    assert.ok(!onBush([], far, 80, 460));
});

test('the dragon in front of a bush wins, the one behind it does not', () => {
    const before = { x: 110, y: 560, height: 220, z: 0 };
    assert.ok(!onBush([bush], before, 100, 470)); // on both
    assert.ok(onBush([bush], before, 42, 470)); // beside the dragon
    assert.ok(onBush([bush], { ...before, z: -4 }, 100, 470)); // it has run to the back
    assert.ok(!onBush([bush], { x: 110, y: 560, height: 220 }, 100, 470)); // while it walks
});

test('every picture with berries on it that a place shows is known, in snow too', () => {
    const shown = Object.values(PLACES).flatMap((place) => ['hides', 'cards', 'flat'].flatMap((list) => place[list] ?? [])).map((card) => card.art);
    const all = new Set([...shown, ...shown.map((art) => IN_SNOW[art]?.art).filter(Boolean)]);
    assert.deepEqual([...all].filter((art) => /berry|snow-bush/.test(art)).sort(), [...BEARS_BERRIES].sort());
});
