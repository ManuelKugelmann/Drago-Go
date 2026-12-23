import test from 'node:test';
import assert from 'node:assert/strict';
import { thrownPath } from '../src/base/flick.js';

test('a berry that is put down stays there', () => {
    assert.deepEqual(thrownPath([{ x: 10, y: 20, t: 0 }]), [{ x: 10, y: 20 }]);
    assert.deepEqual(thrownPath([{ x: 0, y: 0, t: 0 }, { x: 200, y: 0, t: 400 }, { x: 201, y: 0, t: 600 }]), [{ x: 201, y: 0 }]);
});

test('a berry that is thrown flies on the way the finger went', () => {
    const way = thrownPath([{ x: 0, y: 300, t: 0 }, { x: 0, y: 300, t: 500 }, { x: 20, y: 240, t: 540 }, { x: 40, y: 180, t: 580 }]);
    assert.deepEqual(way[0], { x: 40, y: 180 });
    const last = way.at(-1);
    assert.ok(last.x > 100 && last.y < -100, `${last.x}, ${last.y}`);
    assert.ok(way.every(({ x, y }) => Math.abs((x - 40) * 3 + (y - 180)) < 1e-6), 'in a straight line');
});
