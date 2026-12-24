// What covers the country behind the built land (src/map/three/cover.js). Made-up land.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COVER_SIDE, coverAt, FAR_M, PARTS, REACHES_M, coverAround, coverPiece, crownAt } from '../src/map/three/cover.js';

const square = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const area = (layer, name, ...rings) => ({ layer, class: name, kind: 'area', parts: [rings] });
const place = (name, x, y) => ({ layer: 'place', class: name, kind: 'point', parts: [[x, y]] });
const coverOf = (things, x = 0, y = 0) => coverAround([].concat(things).map(coverPiece), x, y);
/** What a cover says about a place, by its picture: [woods, houses]. */
const said = (cover, east, north, level = 0) => {
    const reach = REACHES_M[level], at = (Math.floor(((north + reach) / (2 * reach)) * COVER_SIDE) * COVER_SIDE + Math.floor(((east + reach) / (2 * reach)) * COVER_SIDE)) * PARTS + level * 2;
    return [cover[at], cover[at + 1]];
};

test('cover: woods are where the map has them, not in their clearings, in the far picture and in the near one', () => {
    const cover = coverOf([[area('landcover', 'wood', square(500, -1500, 8000, 1500), square(1000, -1000, 7000, 1000)), area('landcover', 'grass', square(-8000, -8000, -2000, 8000))]]);
    assert.deepEqual([said(cover, 7500, 0), said(cover, 4000, 0), said(cover, -4000, 0)], [[255, 0], [0, 0], [0, 0]]);
    assert.deepEqual([said(cover, 750, 0, 1), said(cover, 1500, 0, 1), said(cover, 300, 0, 1)], [[255, 0], [0, 0], [0, 0]]);
});

test('cover: it is told whether a place is wood or town', () => {
    const cover = coverOf([[area('landcover', 'wood', square(500, -1500, 8000, 1500)), place('village', -3000, 0)]]);
    assert.deepEqual([[1000, 0], [6000, 0], [-3000, 0], [-1000, 0]].map(([east, north]) => coverAt(cover, east, north).map(Boolean)), [[true, false], [true, false], [false, true], [false, false]]);
});

test('cover: two pieces of the map that overlap do not cancel each other out', () => {
    const wood = [area('landcover', 'wood', square(2000, -1500, 5000, 1500))];
    assert.deepEqual(coverOf([wood, wood]), coverOf([wood]));
});

test('cover: a village has houses also where the map has only its name', () => {
    const cover = coverOf([[place('village', 3000, 100), place('suburb', -3000, 0)]]);
    assert.deepEqual([said(cover, 3000, 100), said(cover, 3000, 900), said(cover, -3000, 0)], [[0, 255], [0, 0], [0, 0]]);
});

test('cover: crowns are high, here a little higher than there, roofs are lower, their rims are soft, beyond what is known there is nothing', () => {
    const cover = coverOf([[area('landcover', 'wood', square(-8900, 1000, 8900, 8900)), area('landuse', 'residential', square(-8900, -8900, 8900, -1000))]]);
    const heights = (north) => Array.from({ length: 200 }, (_, i) => crownAt(cover, 0, 0, i * 40 - 4000, north, 30)), woods = heights(3000), town = heights(-3000);
    assert.ok(woods.every((high) => high >= 15 && high <= 21) && Math.max(...woods) - Math.min(...woods) > 3);
    for (let i = 1; i < woods.length; i++) assert.ok(Math.abs(woods[i] - woods[i - 1]) < 1.6, 'no crown stands out as a spike');
    assert.ok(town.every((high) => high === 6));
    const rim = [900, 940, 980, 1020, 1060, 1100].map((north) => crownAt(cover, 0, 0, 0, north, 120));
    assert.ok(rim.every((high, i) => !i || high >= rim[i - 1] - 0.2) && rim.some((high) => high > 1 && high < 14));
    assert.equal(crownAt(cover, 0, 0, 0, 0, 30), 0);
    assert.equal(crownAt(cover, 0, 0, FAR_M * 1.1, 3000, 30), 0);
    // the same place keeps its crown while the child walks
    const later = coverOf([[area('landcover', 'wood', square(-8900, 1000, 8900, 8900))]], 300, 0);
    assert.equal(crownAt(cover, 0, 0, 600, 3000, 30), crownAt(later, 300, 0, 300, 3000, 30));
});
