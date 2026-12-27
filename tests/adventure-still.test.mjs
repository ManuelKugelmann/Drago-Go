// The adventure's places without depth (src/adventure/painted/still.js): who is nearer is drawn later, and stands where the view in depth has them.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { farFirst, footAt, standsAt } from '../src/adventure/painted/still.js';
import { groundAt, placeOn, seenAt, through } from '../src/adventure/painted/place.js';
import { readIsland } from '../src/adventure/rules.js';
import { FINALE, ISLANDS } from '../src/data/islands.js';
import { LANDSCAPES } from '../src/data/landscapes.js';
import { eyeOn } from '../src/kit/pan.js';

test('things are drawn row by row: what stands further down in the level comes later, what is laid over everything last', () => {
    for (const [id, place] of Object.entries(LANDSCAPES)) {
        const island = readIsland([...ISLANDS, FINALE].find((one) => one.id === id)), last = { id: 'last', at: [0, 0, -1e3], over: true };
        const things = island.things.map((thing) => ({ ...thing, at: groundAt(place, thing.x, thing.y) })), drawn = farFirst([last, ...things]);
        assert.equal(drawn.length, things.length + 1);
        assert.equal(drawn.at(-1), last);
        for (const [n, one] of drawn.slice(0, -1).entries()) for (const next of drawn.slice(n + 1, -1)) if (one.x === next.x) assert.ok(one.y <= next.y, `${id}: ${one.id} over ${next.id}`);
    }
});

test('a dragon before a thing is drawn after it, one behind it before it', () => {
    const place = LANDSCAPES.sea, thing = { name: 'thing', at: groundAt(place, 4, 11) }, before = { name: 'dragon', at: groundAt(place, 4, 12) }, behind = { name: 'dragon', at: groundAt(place, 4, 10) };
    assert.deepEqual(farFirst([before, thing]).map(({ name }) => name), ['thing', 'dragon']);
    assert.deepEqual(farFirst([thing, behind]).map(({ name }) => name), ['dragon', 'thing']);
});

test('a picture stands with its feet on its place, mirrored about its middle, and is seen where the view in depth has it', () => {
    const at = { x: 200, y: 500, unit: 10 }, right = standsAt({ width: 6, height: 8, below: 0.25 }, at), left = standsAt({ width: -6, height: 8, below: 0.25 }, at);
    assert.deepEqual(right, { left: 170, top: 440, wide: 60, high: 80, mirrored: false });
    assert.deepEqual(left, { ...right, mirrored: true });
    const place = LANDSCAPES.oasis, seen = placeOn(place, 390, 780), camera = { x: 210, y: 400, zoom: 1.3 }, spot = groundAt(place, 5, 9);
    assert.deepEqual(through(eyeOn(seen, camera, [0, 0], 390, 780), 390, spot), seenAt(seen, camera, [0, 0], 390, 780, spot));
});

test('a thing runs out into the ground: nothing of it at its lower edge, all of it where the foot ends', () => {
    for (const [waves, soft] of [[81, 0.7], [306, 0.35]]) for (let across = 0; across <= 1; across += 0.05) {
        assert.equal(footAt(across, 0, waves, soft), 0);
        assert.equal(footAt(across, 1, waves, soft), 1);
        assert.ok(footAt(across, 0.7, waves, soft) >= footAt(across, 0.4, waves, soft));
    }
});
