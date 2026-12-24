// Contours in the games: darker than the thing, in its own colour, never black.
import test from 'node:test';
import assert from 'node:assert/strict';
import { lineTone } from '../src/games/line-tone.js';

const parts = (hex) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));

test('a contour keeps the colour of its thing and is darker', () => {
    for (const colour of ['#c98d50', '#5f9f66', '#ffffff', '#58667a']) {
        const line = lineTone(colour), before = parts(colour), after = parts(line);
        assert.match(line, /^#[0-9a-f]{6}$/);
        assert.ok(after.every((value, i) => value <= before[i] && value > 30), `${colour} -> ${line}`);
        if (colour !== '#ffffff') assert.equal(after.indexOf(Math.max(...after)), before.indexOf(Math.max(...before)), `${colour} -> ${line}`);
    }
    assert.equal(lineTone('#c98d50', 0), '#c98d50');
});
