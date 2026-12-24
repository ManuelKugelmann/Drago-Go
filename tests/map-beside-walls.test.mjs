// Trees beside houses: no crown reaches into a wall. Made-up houses, in metres.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { besideWalls } from '../src/map/three/beside-walls.js';
import { CELLS } from '../src/map/three/sheet-cells.js';

/** A house with its walls at x0 and x1, 40 m long. */
const house = (x0, x1, height = 9) => ({ props: { render_height: height }, parts: [[[[x0, -20], [x1, -20], [x1, 20], [x0, 20]]]] });
const beside = (plant, houses, isFree = () => true) => besideWalls([plant], () => houses, isFree)[0];

test('a tree with room around it stays as it is', () => {
    const tree = [0, 0, 12, CELLS.oak];
    assert.deepEqual(beside(tree, []), tree);
    assert.deepEqual(beside(tree, [house(6, 16)]), tree);
});

test('a tree at a wall steps aside, as tall as it was', () => {
    const [x, y, height] = beside([0, 0, 12, CELLS.oak], [house(3, 13)]);
    assert.ok(height === 12 && y === 0 && Math.abs(x + 2.4) < 0.01, `${x} ${y} ${height}`);
});

test('where it may not step aside, or not far enough, it is a smaller one, and in a gap there is none', () => {
    const tree = [0, 0, 20, CELLS.linden], [x, , height] = beside(tree, [house(4, 14)], () => false);
    assert.ok(x === 0 && height < 11 && height > 7, `${x} ${height}`);
    assert.ok(beside(tree, [house(2, 14)])[2] < 20);
    assert.equal(beside(tree, [house(1, 14), house(-14, -1)]), undefined);
});

test('a high crown may hang over a low shed, a spruce with its low branches may not', () => {
    const shed = house(2, 8, 3);
    assert.deepEqual(beside([0, 0, 20, CELLS.oak], [shed]), [0, 0, 20, CELLS.oak]);
    assert.ok(beside([0, 0, 20, CELLS.spruce], [shed])[0] < -3);
});
