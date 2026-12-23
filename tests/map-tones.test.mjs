import test from 'node:test';
import assert from 'node:assert/strict';
import { COPPER, GREENS, LIGHTER, PETALS, TOGETHER } from '../src/map/three/tones.js';

test('greens stay green: from the yellow side to the blue one, none much darker or lighter than the painting', () => {
    for (let i = 1; i < GREENS.length; i++) assert.ok(GREENS[i][0] < GREENS[i - 1][0] && GREENS[i][2] > GREENS[i - 1][2]);
    for (const [r, g, b] of GREENS) {
        assert.ok(g > 0.85 && g < 1.1);
        // a middle green of the paintings, through the tone, still has more green than anything else
        assert.ok(0.32 * r < 0.55 * g && 0.25 * b < 0.55 * g);
    }
    assert.ok(TOGETHER > 0 && TOGETHER < 1 && LIGHTER < 0.2 && COPPER.oneIn > 10 && COPPER.tone[0] > COPPER.tone[1]);
});

test('petals: as many colours for every flower that has several, all of them lighter than leaves', () => {
    const lists = Object.values(PETALS);
    assert.equal(new Set(lists.map((list) => list.length)).size, 1);
    for (const color of lists.flat()) assert.ok(Math.max(...color) > 0.75 && color.every((one) => one > 0 && one <= 1));
});
