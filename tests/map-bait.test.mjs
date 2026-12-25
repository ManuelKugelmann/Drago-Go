import assert from 'node:assert/strict';
import { test } from 'node:test';
import { EATS_M, STANDS_M, baitFor, comesDown, landsAt, luredBy } from '../src/map/bait.js';
import { comesAt, stepNearer } from '../src/map/curious.js';
import { distanceMeters } from '../src/map/geo.js';
import { createFrame } from '../src/map/tiles/frame.js';

const ME = { lat: 10, lon: 20 }, frame = createFrame(ME), at = (x, y) => frame.toPlace(x, y);
const MEADOW = [{ layer: 'park' }], GARDEN = [{ layer: 'landuse', class: 'residential' }], LAKE = [{ layer: 'water', class: 'lake' }];
/** of(x, y): what lies there, metres from the child; ways: lines around it */
const view = (of, ways = []) => ({
    under: (lat, lon) => of(...frame.toXY(lat, lon)),
    around(lat, lon) { const [x, y] = frame.toXY(lat, lon); return { ways: ways.map((way) => way.map(([a, b]) => [a - x, b - y])), houses: [], water: [] }; },
});

test('a berry lies where it is thrown to on a meadow, and no farther away than an arm throws', () => {
    const meadow = view(() => MEADOW), near = landsAt(meadow, ME, at(30, 40)), far = landsAt(meadow, ME, at(0, 400));
    assert.ok(distanceMeters(near, at(30, 40)) < 0.5);
    assert.ok(distanceMeters(ME, far) < 115 && distanceMeters(ME, far) > 100);
});

test('out of a garden it rolls to a way close by; a garden without one, a lake and an unknown land do not take it', () => {
    const rolled = landsAt(view((x) => (Math.abs(x) < 4 ? [{ layer: 'transportation', class: 'minor' }] : GARDEN), [[[0, -300], [0, 300]]]), ME, at(20, 50));
    assert.ok(Math.abs(frame.toXY(rolled.lat, rolled.lon)[0]) < 4);
    for (const land of [GARDEN, LAKE, null]) assert.equal(landsAt(view(() => land), ME, at(20, 50)), null);
});

test('the three nearest go for a berry, each for the one nearest to it; from too far away nobody does', () => {
    const bait = { place: at(0, 0) }, other = { place: at(0, 100) }, guests = [10, 20, 30, 40].map((y) => at(0, -y));
    const goes = (i) => baitFor(guests[i], guests.filter((_, k) => k !== i), [bait]);
    assert.deepEqual([0, 1, 2, 3].map((i) => goes(i) === bait), [true, true, true, false]);
    assert.equal(baitFor(at(0, 80), [], [bait, other]), other);
    assert.equal(baitFor(at(0, 300), [], [bait]), null);
    assert.equal(baitFor(at(0, 10), [], []), null);
});

test('what one kind likes best lures only that kind, from farther away and before a berry', () => {
    const berry = { place: at(0, 0), food: 'berry' }, chili = { place: at(0, 60), food: 'chili' };
    assert.equal(baitFor(at(0, -20), [], [berry, chili], 'fire'), chili);
    assert.equal(baitFor(at(0, 50), [], [berry, chili], 'ice'), berry);
    assert.equal(baitFor(at(0, 50), [], [chili], 'ice'), null);
    assert.equal(baitFor(at(0, 390), [], [chili], 'fire'), chili);
    assert.equal(luredBy([berry, chili]), 'fire');
    assert.equal(luredBy([berry]), null);
});

test('a dragon gets near enough to eat, also when many others are there, and runs', () => {
    const meadow = view(() => MEADOW), others = [[60, 0], [-60, 0], [0, 60], [40, -40]].map((one) => at(...one));
    for (const seed of [1, 77, 123456789]) {
        let here = [0, 150], steps = 0;
        while (Math.hypot(...here) > EATS_M) {
            const step = stepNearer(meadow, at(...here), ME, seed, others, { nearest: STANDS_M, company: Infinity });
            assert.ok(step && ++steps < 12, `${here}`);
            here = [here[0] + step[0], here[1] + step[1]];
        }
    }
    const there = (how) => { let s = 0; while (!comesAt(5, 1, s, [0, 20], how).there) s += 0.1; return s; };
    assert.ok(there('runs') < 5 && there('walks') > 9);
});

test('where gardens lie between it flies there in a bow and comes down beside the berry', () => {
    const land = view((x, y) => (Math.hypot(x, y) < 15 || Math.hypot(x, y - 120) < 15 ? MEADOW : GARDEN)), bait = { place: at(0, 0) }, from = at(0, 120);
    const spot = comesDown(land, from, bait, []), end = [spot[0], 120 + spot[1]];
    assert.ok(Math.hypot(...end) <= EATS_M && end[1] > 0, `${end}`);
    const second = comesDown(land, from, bait, [at(...end)]);
    assert.ok(Math.hypot(second[0] - spot[0], second[1] - spot[1]) >= 9);
    let last = comesAt(5, 1, 0, spot, 'flies'), top = 0, s = 0;
    for (; !last.there; s += 0.05) { const now = comesAt(5, 1, s, spot, 'flies'); assert.ok(Math.abs(now.up - last.up) < 3); top = Math.max(top, now.up); last = now; }
    assert.ok(top > 15 && last.up === 0 && s < 8, `${top} ${s}`);
});
