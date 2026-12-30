// How a 3D form is painted beyond its picture: strokes of a brush (dabs.js), tones (dragonShades.js), the roots of its wings (dragonWingRoots.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { SHADES, shadesOf } from '../src/data/dragonShades.js';
import { KIND_WING_ROOTS, WING_ROOTS, wingRootsOf } from '../src/data/dragonWingRoots.js';
import { SPECIES } from '../src/data/dragons.js';
import { dabs } from '../src/dragons/form/dabs.js';
import { ROOTED } from '../src/dragons/form/rooted.js';

const painted = SPECIES.filter(({ category, maned }) => category !== 'sky' && !maned).map(({ id }) => id);

test('strokes: the tile is full of them, each place knows the way to the middle of its own, always the same tile', () => {
    const small = { size: 64, wide: 0.17, reach: 0.05 }, tile = dabs(small), bare = [];
    assert.equal(tile.length, 64 * 64 * 4);
    for (let i = 0; i < tile.length; i += 4) if (tile[i] === 128 && tile[i + 1] === 128 && tile[i + 2] === 128) bare.push(i);
    assert.ok(bare.length < 64 * 64 * 0.08, `${bare.length} dots without a stroke`);
    let same = 0, all = 0;
    for (let i = 0; i < tile.length; i += 4) { // a stroke has one tone: at its middle it is the one seen here, unless another lies over that
        const dot = i / 4, x = (dot % 64) + Math.round((((tile[i] - 128) / 127) * small.reach * 64) / small.wide), y = Math.floor(dot / 64) + Math.round((((tile[i + 1] - 128) / 127) * small.reach * 64) / small.wide);
        all += 1;
        if (tile[((((y % 64) + 64) % 64) * 64 + (((x % 64) + 64) % 64)) * 4 + 3] === tile[i + 3]) same += 1;
    }
    assert.ok(same / all > 0.4, `${same} of ${all}`);
    assert.deepEqual(dabs(small), tile);
});

test('tones: every kind has its own, none is painted over with them altogether', () => {
    assert.deepEqual(Object.keys(SHADES).sort(), [...painted].sort());
    for (const [kind, { back, ends }] of Object.entries(SHADES)) for (const [tone, much] of [back, ends]) assert.ok(/^#[0-9a-f]{6}$/.test(tone) && much > 0 && much <= 0.7, kind);
    assert.equal(shadesOf('toString').back[1], 0);
});

test('wings: every kind has a root for them that exists and ends before the wing does, a look of its own goes before that', () => {
    assert.deepEqual(Object.keys(KIND_WING_ROOTS).sort(), [...painted].sort());
    for (const root of Object.values(WING_ROOTS)) assert.ok(root.long <= ROOTED - 0.03 && root.many >= 12);
    assert.equal(wingRootsOf({ species: 'frostling' }), WING_ROOTS[KIND_WING_ROOTS.frostling]);
    assert.equal(wingRootsOf({ species: 'frostling', look: { roots: 'fur' } }), WING_ROOTS.fur);
    assert.equal(wingRootsOf({ species: 'frostling', look: { roots: 'toString' } }), WING_ROOTS[KIND_WING_ROOTS.frostling]);
});
