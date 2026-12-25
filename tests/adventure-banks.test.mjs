// Banks and rock walls that run like land, while the rules go by tiles: the ground must lie where the dragon can walk.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bentPieces, layerOf, weightOf } from '../src/adventure/deep/banks.js';
import { groundOf } from '../src/adventure/deep/land.js';
import { lookOf } from '../src/adventure/look.js';
import { readIsland } from '../src/adventure/rules.js';
import { FINALE, ISLANDS } from '../src/data/islands.js';
import { bendOf } from '../src/space/bend.js';

const LEVELS = [...ISLANDS, FINALE].map(readIsland);
const AREA = { x0: 0, y0: 0, x1: 9, y1: 9 };

test('the middle of a tile lies on its own side of the bank, in every level', () => {
    for (const island of LEVELS) {
        const { lie } = groundOf(island, Boolean(lookOf(island).closed));
        const layers = { dry: [(x, y) => lie(x, y) !== 'wet', false], raised: [(x, y) => lie(x, y) === 'high' || lie(x, y) === 'wall', false], walled: [(x, y) => lie(x, y) === 'wall', true] };
        for (const [name, [inside, joins]] of Object.entries(layers)) {
            const weight = weightOf(inside, joins);
            for (let y = 0; y < island.height; y++) for (let x = 0; x < island.width; x++) for (const [a, b] of [[0.5, 0.5], [0.4, 0.5], [0.6, 0.5], [0.5, 0.4], [0.5, 0.6]]) {
                assert.equal(weight(x + a, y + b) > 0, inside(x, y), `${island.id}, ${name}: ${x}, ${y}`);
            }
        }
    }
});

test('neighbours are one ground: nothing cuts the way from one tile to the next', () => {
    for (const island of LEVELS) {
        const { lie } = groundOf(island, Boolean(lookOf(island).closed)), wall = (x, y) => lie(x, y) === 'wall', weight = weightOf(wall, true);
        for (let y = 0; y < island.height; y++) for (let x = 0; x < island.width; x++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
            if (wall(x, y) || wall(x + dx, y + dy)) continue;
            for (let far = 0; far <= 1; far += 0.1) assert.ok(weight(x + 0.5 + dx * far, y + 0.5 + dy * far) < 0, `${island.id}: rock between ${x}, ${y} and ${x + dx}, ${y + dy}`);
        }
    }
});

test('the pieces lie side by side without a gap, and every piece of the bank faces away from the land', () => {
    const block = (x, y) => x > 1 && x < 7 && y > 1 && y < 7 && !(x === 4 && y === 4), pieces = layerOf(block, AREA), ends = new Map();
    for (const { ways } of pieces) for (const [from, to, out] of ways) {
        for (const [point, by] of [[from, 1], [to, -1]]) { const key = point.map((value) => value.toFixed(6)).join(); ends.set(key, (ends.get(key) ?? 0) + by); }
        const inside = weightOf(block), [x, z] = from;
        assert.ok(inside(x + out[0] * 0.1, z + out[1] * 0.1) < inside(x - out[0] * 0.1, z - out[1] * 0.1), `the bank at ${x}, ${z} faces the land`);
        assert.ok(Math.abs(Math.hypot(...out) - 1) < 1e-6);
    }
    assert.ok(ends.size > 40 && [...ends.values()].every((sum) => sum === 0), 'where a piece of the bank ends, the next begins');
});

test('bent pieces keep their bank, and its direction is still away from the land', () => {
    const pieces = layerOf((x, y) => x > 1 && x < 7 && y > 1 && y < 7, AREA), bend = bendOf({ width: 9, height: 9 }, 5), bent = bentPieces(pieces, bend);
    assert.equal(bent.length, pieces.length);
    pieces.forEach(({ ways }, n) => ways.forEach(([from, , out], m) => {
        const [there, , same] = bent[n].ways[m], [beyondX, beyondZ] = bend.to(from[0] + out[0] * 0.1, from[1] + out[1] * 0.1), far = Math.hypot(beyondX - there[0], beyondZ - there[1]);
        assert.deepEqual(there, bend.to(...from));
        assert.ok(((beyondX - there[0]) * same[0] + (beyondZ - there[1]) * same[1]) / far > 0.7);
    }));
});
