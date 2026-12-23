import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLOURS } from '../src/data/dragonColours.js';
import { labOf, recolourHorns } from '../src/dragons/painted/colours.js';

test('horns take on the colour of the horns of a species, their lines stay dark, what is empty stays empty', () => {
    const horn = [[214, 164, 96], [190, 140, 80], [160, 112, 62], [236, 196, 130]], line = [12, 8, 8];
    for (const species of ['frostling', 'kohlebauch', 'glutnase']) {
        const pixels = Uint8ClampedArray.from([...horn.flatMap((rgb) => [...rgb, 255]), ...line, 255, 9, 9, 9, 0]);
        recolourHorns(pixels, species);
        const labs = horn.map((_, i) => labOf([...pixels.slice(i * 4, i * 4 + 3)].map((v) => v / 255))), mean = [0, 1, 2].map((k) => labs.reduce((sum, lab) => sum + lab[k], 0) / labs.length);
        assert.ok(Math.hypot(...mean.map((v, k) => v - COLOURS[species].horns[k])) < 0.04, `${species} ${mean}`);
        assert.ok(labs[3][0] > labs[0][0] && labs[0][0] > labs[1][0] && labs[1][0] > labs[2][0], 'light stays light');
        assert.deepEqual([...pixels.slice(16)], [...line, 255, 9, 9, 9, 0]);
    }
});
