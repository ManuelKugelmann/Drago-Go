import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { paleAt } from '../src/encounter/pale.js';
import { BARE, BOUGHS, PICKED } from '../src/data/meetings.js';
import { blossomsOf, fadedIn, goneOf, leaflessIn } from '../src/encounter/blossoms.js';
import { SUMMER } from '../src/map/three/seasons.js';
import { packedSize } from '../src/packed-size.js';

const packed = (art) => readFileSync(new URL(`../public/art/${art}.webp`, import.meta.url)), dry = { white: 0 };

test('flowers fade as the leaves turn, are gone in winter and under snow, and there again in spring', () => {
    assert.equal(fadedIn({ light: dry, season: SUMMER }), 0);
    assert.equal(fadedIn({ light: dry, season: [0, 0.4, 0, 0] }), 0.4);
    assert.equal(fadedIn({ light: dry, season: [0, 0.3, 0.7, 0] }), 1);
    assert.equal(fadedIn({ light: dry, season: [1, 0, 0, 0] }), 0);
    assert.equal(fadedIn({ light: { white: 1 }, season: SUMMER }), 1);
});

test('what lies over the blossoms is as large as its painting, and small to fetch', () => {
    for (const art of BARE) {
        const cover = packed(`${art}-bare`);
        assert.deepEqual(packedSize(cover), packedSize(packed(art)), art);
        assert.ok(cover.length < 200 * 1024, `${art}: ${Math.round(cover.length / 1024)} KB`);
    }
});

test('painted trees keep their leaves while they turn and are bare in winter and under snow', () => {
    assert.deepEqual([SUMMER, [0, 1, 0, 0], [0, 0.3, 0.7, 0], [0, 0, 1, 0]].map((season) => leaflessIn({ light: dry, season })), [0, 0, 0.7, 1]);
    assert.equal(leaflessIn({ light: { white: 1 }, season: [0, 1, 0, 0] }), 1);
});

test('the bare trees lie in their painting, as large as they are drawn', () => {
    for (const [art, [left, top, wide, high]] of Object.entries(BOUGHS)) {
        const [width, height] = packedSize(packed(art));
        assert.deepEqual(packedSize(packed(`${art}-boughs`)), [wide, high], art);
        assert.ok(left >= 0 && top >= 0 && left + wide <= width && top + high <= height, art);
    }
});

test('what is taken out of a near layer lies in its picture', () => {
    for (const [art, spots] of Object.entries(PICKED)) {
        const [width, height] = packedSize(packed(art));
        for (const [x, y, far] of spots) assert.ok(x > 0 && x < width && y - far > 0 && y < height, `${art}: ${x}, ${y}`);
    }
});

test('flowers that stand alone go one after the other', () => {
    const spots = Object.values(PICKED)[0], left = [0, 0.05, 0.5, 1].map((share) => spots.length - goneOf(spots, share).length);
    assert.deepEqual(left, [9, 8, 4, 0]);
});

test('where nothing blooms, and in summer, the painting is given back as it is and nothing is fetched', async () => {
    const painting = {};
    assert.equal(await blossomsOf('deep/forest-behind', { light: dry, season: [0, 1, 0, 0] })(painting), painting);
    for (const art of [BARE[0], Object.keys(PICKED)[0]]) assert.equal(await blossomsOf(art, { light: dry, season: SUMMER })(painting), painting);
});

test('a meadow without its green is paler in patches, the sky never', () => {
    const all = Array.from({ length: 40 }, (_, i) => Array.from({ length: 20 }, (_, j) => paleAt(i / 40, 0.7 + j * 0.015))).flat();
    assert.ok(all.every((much) => much >= 0 && much <= 0.5));
    assert.ok(all.filter((much) => much > 0.25).length > all.length * 0.1 && all.filter((much) => much < 0.05).length > all.length * 0.25);
    assert.equal(Math.max(...Array.from({ length: 50 }, (_, i) => paleAt(i / 50, 0.5))), 0);
});
