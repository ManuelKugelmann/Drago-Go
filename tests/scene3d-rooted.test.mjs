// how painted things stand in the ground: a heap of it grows out of it, a rock lies in it, a well stands on it
import test from 'node:test';
import assert from 'node:assert/strict';
import { EXTENTS } from '../src/data/extents.js';
import { rootedIn } from '../src/scene3d/rooted.js';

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
        const { sheet, shade, low } = rootedIn(art, 2);
        assert.ok(sheet.cut + sheet.foot / 2 >= sheet.below, art); // foot is in the world's units, the others are shares of the height
        assert.ok(sheet.below < 0.3 && shade >= 0 && shade <= 1 && sheet.soft > 0 && sheet.soft <= 1, art);
        assert.ok(low >= 0 && low / 2 < sheet.below, art);
    }
});
