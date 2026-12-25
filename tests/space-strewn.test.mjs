import test from 'node:test';
import assert from 'node:assert/strict';
import { strewn, strewnStyle } from '../src/space/strewn.js';

test('strewn things stay in their room, and neighbours never come much nearer to each other', () => {
    for (const columns of [2, 3, 4, 6]) {
        const things = Array.from({ length: 24 }, (_, cell) => strewn(cell, columns));
        for (const [cell, { x, y, tilt }] of things.entries()) {
            assert.ok(Math.abs(x) <= 1 && Math.abs(y) <= 1 && Math.abs(tilt) <= 3, `${cell}: ${x} ${y} ${tilt}`);
            if ((cell + 1) % columns && things[cell + 1]) assert.ok(things[cell + 1].x - x > -0.41, 'side by side');
            if (things[cell + columns]) assert.ok(things[cell + columns].y - y > -0.41, 'one below the other');
        }
    }
});

test('no row and no column of strewn things is a straight line, and they lie the same every time', () => {
    const things = Array.from({ length: 16 }, (_, cell) => strewn(cell, 4));
    for (const line of [0, 1, 2, 3]) {
        const heights = things.filter((_, cell) => Math.floor(cell / 4) === line).map(({ y }) => y), sides = things.filter((_, cell) => cell % 4 === line).map(({ x }) => x);
        assert.ok(Math.max(...heights) - Math.min(...heights) > 0.8 && Math.max(...sides) - Math.min(...sides) > 0.8);
    }
    assert.deepEqual(things[5], strewn(5, 4));
    assert.match(strewnStyle(5, 4), /^--x:-?\d\.\d\d;--y:-?\d\.\d\d;--tilt:-?\d\.\ddeg$/);
});
