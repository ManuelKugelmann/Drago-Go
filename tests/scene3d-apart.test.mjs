import test from 'node:test';
import assert from 'node:assert/strict';
import { cutAt, cutLength, solidOf, standApart } from '../src/scene3d/apart.js';

// a wall along the way of the eye, at x = 1, from z = -4 to 0 and 3 high
const wall = [1, 0, 0, 1, 0, -4, 1, 3, 0, 1, 3, 0, 1, 0, -4, 1, 3, -4];

test('a wall that goes past the depth of a picture cuts it from top to bottom', () => {
    const lines = cutAt(wall, -2);
    assert.equal(lines.length, 2);
    assert.ok(Math.abs(cutLength(lines, { x: 1, width: 1, height: 2 }) - 2 * 0.82) < 1e-6);
    assert.equal(cutLength(lines, { x: 0, width: 1, height: 2 }), 0);
    assert.deepEqual(cutAt(wall, -5), []);
});

test('a picture in the wall steps aside, towards the middle; one that is free stays', () => {
    const card = { x: 1.1, z: -2, width: 1, height: 2 }, { x, z } = standApart(wall, card);
    assert.equal(z, -2);
    assert.ok(x < 0.6 && x > 0.4, `stands at ${x}`);
    assert.deepEqual(standApart(wall, { ...card, x: 0.2 }), { x: 0.2, z: -2 });
    assert.deepEqual(standApart(wall, { ...card, z: -6 }), { x: 1.1, z: -6 });
});

test('of what has to stay whole not even the edge may be cut', () => {
    const card = { x: 0.55, z: -2, width: 1, height: 2 };
    assert.deepEqual(standApart(wall, card), { x: 0.55, z: -2 });
    const { x, z } = standApart(wall, { ...card, whole: true });
    assert.ok(z === -2 && x < 0.52 && x > 0.4, `stands at ${x}`);
});

test('a wide one goes behind the end of the wall instead of far aside', () => {
    const { x, z } = standApart(wall, { x: 1.1, z: -3.4, width: 2, height: 2 });
    assert.ok(z < -4 && x === 1.1);
});

test('no room anywhere near: it says so', () => {
    const many = Array.from({ length: 60 }, (_, i) => wall.map((value, n) => (n % 3 === 0 ? i * 0.2 - 6 : n % 3 === 2 ? value * 4 + 6 : value))).flat();
    assert.equal(standApart(many, { x: 0, z: -2, width: 1, height: 2 }), null);
});

test('what is see-through in its picture cuts nothing', () => {
    const uvs = [0, 1, 0.2, 1, 0, 0, 0.9, 0, 1, 1, 1, 0];
    assert.equal(solidOf({ positions: wall, uvs }, (u) => (u < 0.5 ? 1 : 0)).length, 9);
    assert.equal(solidOf({ positions: wall, uvs }, () => 1).length, 18);
});
