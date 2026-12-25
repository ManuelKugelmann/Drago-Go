// Contours in the games: darker than the thing, in its own colour, never black.
import test from 'node:test';
import assert from 'node:assert/strict';
import { calmTone, lineTone } from '../src/games/line-tone.js';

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

test('a calm tone is as bright and has less colour; all of it is the colour itself, nothing of it grey', () => {
    const bright = (hex) => [1, 3, 5].reduce((sum, at, i) => sum + Number.parseInt(hex.slice(at, at + 2), 16) * [0.213, 0.715, 0.072][i], 0);
    for (const colour of ['#5f9f66', '#74cbdc', '#e2c27e']) {
        assert.equal(calmTone(colour, 1), colour);
        assert.match(calmTone(colour, 0), /^#(..)\1\1$/);
        assert.ok(Math.abs(bright(calmTone(colour, 0.7)) - bright(colour)) < 1);
    }
});
