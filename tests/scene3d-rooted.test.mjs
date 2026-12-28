// how painted things stand in the ground: a heap of it grows out of it, a rock lies in it, a well stands on it
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXTENTS } from '../src/data/extents.js';
import { meanOf, rootedIn, tintTo } from '../src/scene3d/rooted.js';

test('what is ground itself throws no shadow at its foot', () => {
    for (const art of ['encounter/sand', 'encounter/cloud-high', 'encounter/spikes-fire']) assert.equal(rootedIn(art, 1.6).shade, 0, art);
});

test('a rock lies deeper in the ground than a well', () => {
    const rock = rootedIn('encounter/rock', 1), well = rootedIn('encounter/well', 1);
    assert.ok(rock.sheet.below > 3 * well.sheet.below);
    assert.ok(rock.shade < well.shade);
});

test('what lies in the ground is not seen to its lowest edge', () => {
    for (const art of [...Object.keys(EXTENTS), 'not/known']) {
        const { sheet, shade, takes } = rootedIn(art, 2);
        assert.ok(sheet.cut + sheet.foot / 2 >= sheet.below, art); // foot is in the world's units, the others are shares of the height
        assert.ok(sheet.below < (takes ? 0.5 : 0.3), `${art}: what is of the ground itself, sand or water, may lie half in it, a thing less`);
        assert.ok(shade >= 0 && shade <= 1 && sheet.soft > 0 && sheet.soft <= 1, art);
    }
});

test('a heap takes on the colour of the ground, but never glares or turns black', () => {
    const tint = tintTo([200, 120, 60], [220, 180, 130], 1);
    assert.deepEqual(tint.map((one, c) => Math.round(one * [220, 180, 130][c])), [200, 120, 72]); // blue is held at its least
    assert.deepEqual(tintTo([200, 120, 60], [220, 180, 130], 0), [1, 1, 1]);
    assert.ok(tintTo([255, 255, 255], [10, 10, 10]).every((one) => one < 1.4));
});

test('the mean colour leaves out what is not painted', () => {
    assert.deepEqual(meanOf([200, 100, 50, 255, 0, 0, 0, 0]), [200, 100, 50]);
    assert.deepEqual(meanOf([200, 100, 50, 255, 20, 30, 40, 255], 0.5), [20, 30, 40]);
});
