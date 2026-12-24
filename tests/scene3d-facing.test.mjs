// A dragon that turns round shows the picture in between instead of becoming its own mirror image.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { facingOn, turnThrough } from '../src/scene3d/facing.js';

test('a small turn is shown as it is', () => {
    for (const [from, to] of [['right', 'front'], ['right', 'backRight'], ['right', 'back'], ['back', 'backLeft'], ['backLeft', 'left'], ['left', 'front'], ['backRight', 'backLeft'], ['right', 'right']]) {
        assert.deepEqual(turnThrough(from, to), [], `${from} to ${to}`);
        assert.deepEqual(turnThrough(to, from), [], `${to} to ${from}`);
    }
});

test('who turns round shows its face on the way, or its back when it walks off', () => {
    assert.deepEqual(turnThrough('right', 'left'), ['front']);
    assert.deepEqual(turnThrough('left', 'right'), ['front']);
    assert.deepEqual(turnThrough('right', 'left', { away: true }), ['back']);
    assert.deepEqual(turnThrough('left', 'right', { away: true }), ['back']);
});

test('from front to back it goes by the side it looked to before', () => {
    assert.deepEqual(turnThrough('front', 'back'), ['right']);
    assert.deepEqual(turnThrough('back', 'front', { before: 'left' }), ['left']);
});

test('a turn wider than a quarter goes through the picture in the middle of the shorter way round', () => {
    assert.deepEqual(turnThrough('backRight', 'left'), ['back']);
    assert.deepEqual(turnThrough('left', 'backRight'), ['back']);
    assert.deepEqual(turnThrough('backLeft', 'right'), ['back']);
    assert.deepEqual(turnThrough('front', 'backRight'), ['right']);
    assert.deepEqual(turnThrough('backLeft', 'front'), ['left']);
    assert.deepEqual(turnThrough('nowhere', 'left'), []);
});

test('every way it can look on a way is one the turn knows', () => {
    for (const to of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [1, 0, -1], [-1, 0, -1]]) {
        const facing = facingOn([0, 0, 0], to);
        assert.ok(Array.isArray(turnThrough('right', facing)) && turnThrough(facing, facing).length === 0, facing);
    }
});