// A dragon that turns round shows the picture in between instead of becoming its own mirror image.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TURNED, facingOn, headingOf, mirrored, turnBetween, turnThrough } from '../src/scene3d/facing.js';

const ALL = Object.keys(TURNED);

test('on no turn it becomes its own mirror image, and no step is wider than a quarter turn', () => {
    for (const from of ALL) for (const to of ALL) for (const away of [false, true]) for (const before of ['right', 'left']) {
        const steps = [from, ...turnThrough(from, to, { away, before }), to], name = steps.join(' > ');
        assert.ok(steps.length <= 3, name);
        for (let n = 1; n < steps.length; n++) {
            assert.ok(!mirrored(steps[n - 1], steps[n]), `${name}: a mirror image`);
            assert.ok(turnBetween(steps[n - 1], steps[n]) <= 90, `${name}: too wide`);
        }
    }
});

test('the pictures that are one seen from both sides', () => {
    assert.deepEqual(ALL.flatMap((from) => ALL.filter((to) => mirrored(from, to)).map((to) => `${from}-${to}`)), ['right-left', 'left-right', 'backLeft-backRight', 'backRight-backLeft']);
});

test('a small turn is shown as it is', () => {
    for (const [from, to] of [['right', 'front'], ['right', 'backRight'], ['right', 'back'], ['back', 'backLeft'], ['backLeft', 'left'], ['left', 'front'], ['right', 'right']]) {
        assert.deepEqual(turnThrough(from, to), [], `${from} to ${to}`);
        assert.deepEqual(turnThrough(to, from), [], `${to} to ${from}`);
    }
});

test('who turns round shows its face on the way, or its back when it walks off', () => {
    assert.deepEqual(turnThrough('right', 'left'), ['front']);
    assert.deepEqual(turnThrough('left', 'right'), ['front']);
    assert.deepEqual(turnThrough('right', 'left', { away: true }), ['back']);
    assert.deepEqual(turnThrough('left', 'right', { away: true }), ['back']);
    assert.deepEqual(turnThrough('backRight', 'backLeft'), ['back']); // at a corner of a way to the back
    assert.deepEqual(turnThrough('backLeft', 'backRight'), ['back']);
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

test('a way to go has a number of its own, and none stands for no way', () => {
    assert.equal(headingOf(null), null);
    assert.equal(headingOf({ x: 1, z: 0.01 }), headingOf({ x: 5, z: 0 }));
    assert.notEqual(headingOf({ x: 1, z: 0 }), headingOf({ x: 1, z: 0.4 }));
});

test('every way it can look on a way is one the turn knows', () => {
    for (const to of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [1, 0, -1], [-1, 0, -1]]) assert.ok(facingOn([0, 0, 0], to) in TURNED);
});