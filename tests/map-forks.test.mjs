import assert from 'node:assert/strict';
import test from 'node:test';
import { forksOf } from '../src/map/three/forks.js';

const trail = (line, width = 2.6) => ({ line, width, trail: true }), road = (line, width = 6) => ({ line, width, trail: false });
const area = (ring) => ring.reduce((sum, [x, y], i) => { const [a, b] = ring[(i + 1) % ring.length]; return sum + (x * b - a * y) / 2; }, 0);

test('where a trail parts from another one the corner between them is worn, on the side where they part sharply', () => {
    const forks = forksOf([trail([[-40, 0], [0, 0], [40, 0]]), trail([[0, 0], [30, 30]])]);
    assert.equal(forks.length, 1, 'the wide side stays as it is');
    const [{ middle, edge }] = forks;
    assert.deepEqual(middle, [0, 0]);
    assert.ok(area([middle, ...edge]) > 3, 'counter-clockwise round the middle, and to be seen');
    assert.ok(edge.every(([x, y]) => x > 0 && y > 0 && y < x), 'between the two ways');
    assert.ok(Math.abs(edge[0][1] - 1.3) < 1e-6, 'it begins on the edge of the one');
    assert.ok(Math.abs((edge.at(-1)[0] - edge.at(-1)[1]) / Math.SQRT2 - 1.3) < 1e-6, 'and ends on the edge of the other');
});

test('a trail that comes from the side is cut to both sides, unevenly, and always the same', () => {
    const ways = [road([[-40, 5], [0, 5], [40, 5]]), trail([[0, 5], [0, -40]])], forks = forksOf(ways);
    assert.equal(forks.length, 2);
    const [one, other] = forks.map(({ middle, edge }) => area([middle, ...edge]));
    assert.ok(Math.abs(one - other) > 0.2, `${one} and ${other} are not a pair`);
    assert.deepEqual(forksOf(ways), forks);
});

test('streets among themselves, a bend and a way without a branch have no worn corners', () => {
    assert.deepEqual(forksOf([road([[-40, 0], [0, 0], [40, 0]]), road([[0, 0], [30, 30]])]), []);
    assert.deepEqual(forksOf([trail([[-40, 0], [0, 0], [10, 40]])]), []);
});

test('a corner never reaches past the middle of a short stretch', () => {
    for (const { edge } of forksOf([trail([[-40, 0], [0, 0], [6, 0]]), trail([[0, 0], [5, 5]])])) for (const [x, y] of edge) assert.ok(Math.hypot(x, y) < 6.5, `${x}, ${y}`);
});
