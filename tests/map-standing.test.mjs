// Where dragons, bushes and signposts stand. Made-up streets around a public park in Munich; metres from the place asked for.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { distanceMeters } from '../src/map/geo.js';
import { besideWay, crowded, openPlace, standingPlace } from '../src/map/standing.js';
import { createFrame } from '../src/map/tiles/frame.js';

const AT = { lat: 48.1517, lon: 11.5923 }, HOUSE = [{ layer: 'building' }], GARDEN = [{ layer: 'landuse', class: 'residential' }], PARK = [{ layer: 'park' }];
const box = (x0, y0, x1, y1) => [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]];
const view = (under, { ways = [], houses = [], water = [] } = {}) => ({ under: () => under, around: () => ({ ways, houses, water }) });
const xy = (spot) => createFrame(AT).toXY(spot.lat, spot.lon).map((n) => Math.round(n * 10) / 10);
const street = [[30, -60], [30, 60]]; // runs north to south, 30 m to the east

test('a dragon stays on public ground and steps out of a garden or a house to the nearest way', () => {
    assert.equal(standingPlace(view(null), AT.lat, AT.lon), null, 'the map there is not known yet');
    assert.deepEqual(standingPlace(view(PARK, { ways: [street] }), AT.lat, AT.lon), { under: PARK, ...AT });
    for (const under of [GARDEN, HOUSE]) {
        const spot = standingPlace(view(under, { ways: [[[-60, -60], [-60, 60]], street] }), AT.lat, AT.lon);
        assert.deepEqual(xy(spot), [30, 0]);
        assert.ok(Math.abs(distanceMeters(AT, spot) - 30) < 0.5);
        assert.deepEqual(spot.under, under);
    }
    for (const ways of [[], [[[90, -60], [90, 60]]]]) assert.deepEqual(standingPlace(view(GARDEN, { ways }), AT.lat, AT.lon), { under: GARDEN }, 'no way is near');
});

test('a dragon does not stand where the way runs through a house, nor right before its wall', () => {
    const passage = [[0, -60], [0, 60]], spot = standingPlace(view(HOUSE, { ways: [passage], houses: [box(-20, -12, 20, 12)] }), AT.lat, AT.lon);
    const [x, y] = xy(spot);
    assert.ok(x === 0 && Math.abs(y) >= 21 && Math.abs(y) <= 26, `${x} ${y}`);
});

test('a dragon has room for its picture: it leaves the wall for the next open place, and in a narrow street it takes the widest', () => {
    const wall = [box(-40, 1, 40, 20)], place = (under, more) => xy(standingPlace(view(under, more), AT.lat, AT.lon));
    assert.deepEqual(place(PARK, { ways: [street], houses: [box(-40, 9, 40, 20)] }), [0, 0], 'room enough');
    assert.deepEqual(place(PARK, { ways: [[[-60, -12], [60, -12]]], houses: wall }), [0, -12]);
    assert.deepEqual(place([{ layer: 'water' }], { ways: [street], houses: wall }), [0, 0], 'who swims stays in the water');
    assert.deepEqual(place(PARK, { houses: wall }), [0, 0], 'no way is near');
    const lane = [box(-90, -90, -3, 10), box(3, -90, 90, 10), box(-90, 10, -7, 90), box(7, 10, 90, 90)], [x, y] = place(GARDEN, { ways: [[[0, -80], [0, 80]]], houses: lane });
    assert.ok(x === 0 && y >= 15 && y <= 30, `${x} ${y}`);
});

test('two dragons never appear in one another: the second one takes the next place on the way, or does not come', () => {
    const land = view(GARDEN, { ways: [street] }), first = standingPlace(land, AT.lat, AT.lon), second = standingPlace(land, AT.lat, AT.lon, { others: [first] });
    assert.deepEqual(xy(first), [30, 0]);
    assert.ok(crowded(first, [first]) && !crowded(second, [first]) && distanceMeters(first, second) < 30, `${xy(second)}`);
    assert.equal(xy(second)[0], 30, 'on the way, too');
    const third = standingPlace(land, AT.lat, AT.lon, { others: [first, second] });
    assert.ok(!crowded(third, [first, second]));
    const meadow = view(PARK, { ways: [street] });
    assert.deepEqual(xy(standingPlace(meadow, AT.lat, AT.lon, { others: [createFrame(AT).toPlace(40, 0)] })), [0, 0], 'who is far enough away is in nobody\'s way');
    assert.ok(!crowded(standingPlace(meadow, AT.lat, AT.lon, { others: [AT] }), [AT]));
    assert.deepEqual(standingPlace(view(PARK), AT.lat, AT.lon, { others: [AT] }), { under: PARK }, 'no other place near by');
});

test('a portal floats over the most open place near by, not in a street between houses', () => {
    const walls = [box(-60, -60, -5, 20), box(5, -60, 60, 20)], lane = [[0, -80], [0, 80]], [x, y] = xy(openPlace(view(HOUSE, { ways: [lane], houses: walls }), AT.lat, AT.lon));
    assert.ok(x === 0 && y >= 40 && y <= 50, `${x} ${y}`);
    assert.deepEqual(openPlace(view(PARK, { ways: [street] }), AT.lat, AT.lon), AT);
    assert.equal(openPlace(view(GARDEN), AT.lat, AT.lon), false);
    assert.equal(openPlace(view(null), AT.lat, AT.lon), null);
});

test('a bush comes out of the shop and stands beside the way, clear of the walls', () => {
    assert.deepEqual(xy(besideWay(view(HOUSE, { ways: [street], houses: [box(-10, -10, 20, 10)] }), AT.lat, AT.lon)), [26, 0]);
    // a narrow street: no room beside it, so it moves towards the middle
    assert.deepEqual(xy(besideWay(view(HOUSE, { ways: [street], houses: [box(-10, -50, 25, 50)] }), AT.lat, AT.lon)), [28, 0]);
    // a point in the park keeps its place, one right at a wall does not
    assert.deepEqual(besideWay(view(PARK, { ways: [street] }), AT.lat, AT.lon), AT);
    assert.deepEqual(xy(besideWay(view(PARK, { ways: [street], houses: [box(-10, -10, -1, 10)] }), AT.lat, AT.lon)), [26, 0]);
});

test('a bush on a bridge stays on the bridge, and where no way is near there is no bush', () => {
    assert.deepEqual(xy(besideWay(view(HOUSE, { ways: [street], houses: [box(-10, -10, 20, 10)], water: [box(21, -80, 29, 80)] }), AT.lat, AT.lon)), [30, 0]);
    assert.equal(besideWay(view(HOUSE), AT.lat, AT.lon), false);
    assert.equal(besideWay(view(null), AT.lat, AT.lon), null);
});
