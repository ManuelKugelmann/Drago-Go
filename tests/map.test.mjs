// Geo maths, deterministic spawning and terrain -> category.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { besides, towards, distanceMeters, offset, pointOfTile, tileAt } from '../src/map/geo.js';
import { DURATION_MS, MAX_PER_TILE, ZOOM, spawnsAround, spawnsInTile } from '../src/map/spawn.js';
import { categoryFromTerrain, followsTerrain, TERRAIN_SHARE } from '../src/map/terrain.js';

// A public landmark, not anybody's home.
const PLACE = { lat: 48.1517, lon: 11.5923 };
const NOW = 1_797_724_000_000;

test('distance: one degree of latitude is about 111 km', () => {
    const d = distanceMeters({ lat: 48, lon: 11 }, { lat: 49, lon: 11 });
    assert.ok(Math.abs(d - 111_195) < 100, String(d));
});

test('tile <-> point round trip', () => {
    const t = tileAt(PLACE.lat, PLACE.lon, ZOOM);
    const p = pointOfTile(t.x, t.y, ZOOM);
    assert.ok(distanceMeters(PLACE, p) < 0.01);
});

test('offset: as far as asked, in every direction', () => {
    for (let turn = 0; turn < 360; turn += 15) assert.ok(Math.abs(distanceMeters(PLACE, offset(PLACE, 60, turn)) - 60) < 0.01);
});

test('spawns: same tile and time give the same dragons', () => {
    const t = tileAt(PLACE.lat, PLACE.lon, ZOOM);
    const x = Math.floor(t.x), y = Math.floor(t.y);
    assert.deepEqual(spawnsInTile(x, y, NOW), spawnsInTile(x, y, NOW));
    assert.notDeepEqual(spawnsInTile(x, y, NOW, 1), spawnsInTile(x, y, NOW, 2));
});

test('spawns: stay inside their tile, within the count limit, and expire in the future', () => {
    const t = tileAt(PLACE.lat, PLACE.lon, ZOOM);
    const x0 = Math.floor(t.x), y0 = Math.floor(t.y);
    let total = 0;
    const ids = new Set();
    for (let dx = 0; dx < 20; dx++) {
        for (let dy = 0; dy < 20; dy++) {
            const spawns = spawnsInTile(x0 + dx, y0 + dy, NOW);
            assert.ok(spawns.length <= MAX_PER_TILE);
            for (const s of spawns) {
                const at = tileAt(s.lat, s.lon, ZOOM);
                assert.equal(Math.floor(at.x), x0 + dx);
                assert.equal(Math.floor(at.y), y0 + dy);
                assert.ok(s.roll >= 0 && s.roll < 1);
                assert.ok(Number.isInteger(s.seed) && s.seed >= 0 && s.seed <= 0xffffffff);
                assert.ok(s.until > NOW && s.until <= NOW + DURATION_MS);
                ids.add(s.id);
                total++;
            }
        }
    }
    assert.equal(ids.size, total, 'ids are unique');
    // 400 tiles, expected about 0.85 dragons per tile.
    assert.ok(total > 250 && total < 430, String(total));
});

test('spawns: a dragon stays until its time is up, then the tile changes', () => {
    const t = tileAt(PLACE.lat, PLACE.lon, ZOOM);
    for (let dx = 0; dx < 30; dx++) {
        const x = Math.floor(t.x) + dx, y = Math.floor(t.y);
        const [first] = spawnsInTile(x, y, NOW);
        if (!first) continue;
        assert.deepEqual(spawnsInTile(x, y, first.until - 1)[0], first);
        assert.notEqual(spawnsInTile(x, y, first.until)[0]?.id, first.id);
        return;
    }
    assert.fail('no dragon in 30 tiles');
});

test('spawnsAround: only within the radius, nearest first', () => {
    const spawns = spawnsAround(PLACE, 350, NOW);
    assert.ok(spawns.length > 0);
    for (const [i, s] of spawns.entries()) {
        assert.ok(s.distance <= 350);
        assert.ok(Math.abs(s.distance - distanceMeters(PLACE, s)) < 1e-9);
        if (i) assert.ok(s.distance >= spawns[i - 1].distance);
    }
});

test('terrain: the topmost meaningful feature decides', () => {
    assert.equal(categoryFromTerrain([{ layer: 'transportation', class: 'path' }, { layer: 'water' }]), 'water');
    assert.equal(categoryFromTerrain([{ layer: 'landcover', class: 'wood' }, { layer: 'park' }]), 'forest');
    assert.equal(categoryFromTerrain([{ layer: 'landcover', class: 'sand' }]), 'desert');
    assert.equal(categoryFromTerrain([{ layer: 'landcover', class: 'ice' }]), 'ice');
    assert.equal(categoryFromTerrain([{ layer: 'landcover', class: 'rock' }]), 'mountain');
    assert.equal(categoryFromTerrain([{ layer: 'landcover', class: 'grass' }, { layer: 'building' }]), null);
    assert.equal(categoryFromTerrain([]), null);
});

test('terrain: about the configured share of dragons follows it', () => {
    let follows = 0;
    const spawns = spawnsAround(PLACE, 3000, NOW);
    for (const s of spawns) if (followsTerrain(s.seed)) follows++;
    assert.ok(Math.abs(follows / spawns.length - TERRAIN_SHARE) < 0.08, `${follows}/${spawns.length}`);
});

import { growsTree, treeSpots, TREE_DENSITY } from '../src/map/trees.js';

test('trees: the same spots every time, all within the radius, keys unique', () => {
    const spots = treeSpots(PLACE, 420, 26);
    assert.deepEqual(spots, treeSpots(PLACE, 420, 26));
    assert.equal(new Set(spots.map((s) => s.key)).size, spots.length);
    for (const s of spots) assert.ok(distanceMeters(PLACE, s) <= 420);
    // about pi * 420^2 / 26^2 spots
    assert.ok(spots.length > 650 && spots.length < 1000, String(spots.length));
});

test('trees: walking a little keeps the spots that are still in range', () => {
    const before = new Map(treeSpots(PLACE, 420, 26).map((s) => [s.key, s]));
    const after = treeSpots(offset(PLACE, 60, 90), 420, 26);
    let shared = 0;
    for (const s of after) {
        const old = before.get(s.key);
        if (!old) continue;
        shared++;
        assert.deepEqual(old, s);
    }
    assert.ok(shared > after.length * 0.7);
});

test('trees: woods are dense, parks are light, other ground stays empty', () => {
    const spots = treeSpots(PLACE, 420, 26);
    const share = (ground) => spots.filter((s) => growsTree(s, ground)).length / spots.length;
    assert.ok(Math.abs(share('wood') - TREE_DENSITY.wood) < 0.06);
    assert.ok(Math.abs(share('park') - TREE_DENSITY.park) < 0.06);
    assert.equal(share(null), 0);
});

import { BUSH_REST_MS, PLACE_GRID_M, berriesAt, placeKind, placesAround, spawnsAtLure } from '../src/map/places.js';
import { MAX_FOOD, START_FOOD, addFood, useFood } from '../src/care/food.js';

test('places: bus stops and playgrounds are meeting points, the rest are berry bushes', () => {
    assert.equal(placeKind({ class: 'bus', subclass: 'bus_stop' }), 'lure');
    assert.equal(placeKind({ class: 'park', subclass: 'playground' }), 'lure');
    assert.equal(placeKind({ class: 'railway', subclass: 'tram_stop' }), 'lure');
    assert.equal(placeKind({ class: 'bakery', subclass: 'bakery' }), 'bush');
    assert.equal(placeKind({}), 'bush');
});

test('places: only within the radius, thinned to one per kind and grid cell, nearest first', () => {
    const pois = [];
    for (let i = 0; i < 40; i++) pois.push({ ...offset(PLACE, 5 + i * 12, (i * 47) % 360), class: i % 4 ? 'shop' : 'bus', rank: i });
    pois.push({ ...offset(PLACE, 3, 10), class: 'shop', rank: 1 }, { ...offset(PLACE, 4, 200), class: 'shop', rank: 2 });
    const places = placesAround([...pois, ...pois], PLACE, 350);
    assert.ok(places.length > 5 && places.length < pois.length);
    assert.equal(new Set(places.map((p) => p.key)).size, places.length);
    for (const [i, p] of places.entries()) {
        assert.ok(p.distance <= 350);
        if (i) assert.ok(p.distance >= places[i - 1].distance);
    }
    const bushes = places.filter((p) => p.kind === 'bush');
    for (const a of bushes) for (const b of bushes) if (a !== b) assert.ok(distanceMeters(a, b) >= PLACE_GRID_M.bush / 4, 'no two bushes beside one another');
    assert.ok(PLACE_GRID_M.bush > PLACE_GRID_M.lure);
});

test('places: a meeting point attracts 0 to 2 dragons close by, the same for everyone', () => {
    let total = 0;
    for (let i = 0; i < 200; i++) {
        const lure = offset(PLACE, i * 37, (i * 71) % 360);
        const spawns = spawnsAtLure(lure, NOW);
        assert.deepEqual(spawns, spawnsAtLure(lure, NOW));
        assert.ok(spawns.length <= 2);
        for (const s of spawns) {
            assert.ok(distanceMeters(lure, s) <= 46);
            assert.ok(s.until > NOW && s.until <= NOW + DURATION_MS);
            assert.ok(s.id.startsWith('L-'));
        }
        total += spawns.length;
    }
    assert.ok(total > 100 && total < 190, String(total)); // on average less than one per meeting point
});

test('berries: a bush has 3 to 5, one for every task, the same within one rest period; the basket has a limit', () => {
    const bush = { key: 'bush:4815170:1159230' };
    const n = berriesAt(bush, NOW);
    assert.ok(n >= 3 && n <= 5);
    assert.equal(berriesAt(bush, NOW), n);
    assert.ok(BUSH_REST_MS > 0);
    assert.equal(addFood(START_FOOD, 2), START_FOOD + 2);
    assert.equal(addFood(MAX_FOOD - 1, 3), MAX_FOOD);
    assert.equal(useFood(1), 0);
    assert.equal(useFood(0), 0);
});

import { cleanRing, roofMesh } from '../src/map/skeletonRoof.js';

const RECT = [[0, 0], [12, 0], [12, 8], [0, 8], [0, 0]];
const L_SHAPE = [[0, 0], [12, 0], [12, 6], [6, 6], [6, 14], [0, 14], [0, 0]];
const areaOf = (tri) => {
    const [a, b, c] = tri.points;
    return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
};

test('roof planes: a hipped roof covers the whole footprint and peaks at half the width', () => {
    const roof = roofMesh(RECT, { kind: 'hipped', pitch: 45, maxRise: 10 });
    assert.ok(roof.triangles.every((tri) => tri.kind === 'slope'));
    const covered = roof.triangles.reduce((sum, tri) => sum + areaOf(tri), 0);
    assert.ok(Math.abs(covered - 96) < 0.01, String(covered));
    assert.ok(Math.abs(roof.rise - 4) < 1e-6); // half of the 8 m width at 45 degrees
    for (const tri of roof.triangles) for (const [x, y, z] of tri.points) {
        assert.ok(x >= -1e-6 && x <= 12 + 1e-6 && y >= -1e-6 && y <= 8 + 1e-6 && z >= -1e-9 && z <= 4 + 1e-6);
    }
});

test('roof planes: a gabled roof has two upright gables and a ridge from wall to wall', () => {
    const roof = roofMesh(RECT, { kind: 'gabled', pitch: 45, maxRise: 10 });
    const gables = roof.triangles.filter((tri) => tri.kind === 'gable');
    assert.equal(gables.length, 2);
    for (const gable of gables) {
        assert.ok(areaOf(gable) < 1e-9, 'a gable stands upright: no area seen from above');
        const xs = new Set(gable.points.map((p) => p[0]));
        assert.equal(xs.size, 1);
        assert.ok(gable.points.some((p) => Math.abs(p[2] - 4) < 1e-6));
    }
    const ridge = roof.triangles.flatMap((tri) => tri.points).filter((p) => Math.abs(p[2] - 4) < 1e-6).map((p) => p[0]);
    assert.equal(Math.min(...ridge), 0);
    assert.equal(Math.max(...ridge), 12);
});

test('roof planes: an L-shaped house gets one connected roof, gabled at both ends', () => {
    const hipped = roofMesh(L_SHAPE, { kind: 'hipped', pitch: 45, maxRise: 10 });
    const covered = hipped.triangles.reduce((sum, tri) => sum + areaOf(tri), 0);
    assert.ok(Math.abs(covered - (12 * 6 + 6 * 8)) < 0.01, String(covered));
    assert.ok(Math.abs(hipped.rise - 3) < 1e-6);
    const gabled = roofMesh(L_SHAPE, { kind: 'gabled', pitch: 45, maxRise: 10 });
    assert.equal(gabled.triangles.filter((tri) => tri.kind === 'gable').length, 2);
});

test('roof planes: the rise is capped, straight-wall points are dropped, bad footprints give no roof', () => {
    assert.ok(Math.abs(roofMesh(RECT, { pitch: 45, maxRise: 2 }).rise - 2) < 1e-6);
    assert.equal(cleanRing([[0, 0], [6, 0], [12, 0], [12, 8], [12, 8], [0, 8], [0, 0]]).length, 4);
    assert.ok(roofMesh([[0, 0], [6, 0], [12, 0], [12, 8], [0, 8], [0, 0]], { kind: 'gabled' }));
    assert.equal(roofMesh([[0, 0], [5, 0], [0, 0]]), null);
    assert.equal(roofMesh(RECT, { maxCorners: 3 }), null);
    const lifted = roofMesh([[0, 0], [30, 0], [30, 24], [0, 24]], { kind: 'hipped', pitch: 45, maxRise: 10, deckFrom: 20, rim: 5 });
    assert.deepEqual([lifted.width, lifted.rise].map(Math.round), [24, 5]);
    assert.ok(Math.abs(lifted.triangles.filter((tri) => tri.kind === 'deck').reduce((sum, tri) => sum + areaOf(tri), 0) - 20 * 14) < 0.01, 'a flat deck five metres in');
    assert.equal(roofMesh([[0, 0], [0.2, 0], [0.2, 0.2], [0, 0.2], [0, 0]]), null);
});

test('roof planes: a house far from the anchor of the map has the same whole roof', () => {
    const area = (points) => Math.abs(points.reduce((sum, [x, y], i) => sum + x * points[(i + 1) % points.length][1] - points[(i + 1) % points.length][0] * y, 0)) / 2;
    // turned a little: no wall runs along an axis
    const turned = (points, turn) => points.map(([x, y]) => [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)]);
    for (let i = 0; i < 40; i++) {
        const long = 14 + i, house = turned(i % 2 ? [[0, 0], [long, 0], [long, 10], [10, 10], [10, 24], [0, 24]] : [[0, 0], [long, 0], [long, 10], [0, 10]], i * 0.37);
        for (const away of [0, 1000, 2500, 20000]) {
            const ring = house.map(([x, y]) => [x + away, y - away * 0.7]), roof = roofMesh(ring, { kind: 'gabled' });
            assert.ok(roof, `house ${i}, ${away} m away`);
            const seen = roof.triangles.filter((one) => one.kind !== 'gable').reduce((sum, one) => sum + area(one.points), 0);
            assert.ok(Math.abs(seen / area(ring) - 1) < 0.01, `house ${i}, ${away} m away: the roof covers ${seen / area(ring)}`);
        }
    }
});

import { NOTES, TUNES } from '../src/data/tunes.js';

test('sounds: every tune stays inside the scale and is shorter than a second', () => {
    assert.ok(Object.keys(TUNES).length >= 6);
    for (const [name, tune] of Object.entries(TUNES)) {
        assert.ok(tune.steps.every((step) => Number.isInteger(step) && step >= 0 && step < NOTES.length), name);
        assert.ok(tune.steps.length * tune.gap < 1, name);
        assert.ok(tune.volume > 0 && tune.volume <= 0.6, name);
    }
});

import { LAST_DETAIL } from '../src/fidelity.js';
import { AWAY_MS, SLOW_FRAME_MS, STEPS, WINDOW, isFarTooSlow, isSlow, watchPictures } from '../src/map/quality.js';

test('quality: steady slow frames count as stutter, smooth frames and single long gaps do not', () => {
    assert.equal(isSlow(Array(WINDOW).fill(16.7)), false);
    assert.equal(isSlow(Array(WINDOW).fill(SLOW_FRAME_MS + 10)), true);
    // mostly smooth with a few hiccups
    assert.equal(isSlow([...Array(WINDOW - 6).fill(17), ...Array(6).fill(120)]), false);
    // the tab was hidden: one huge gap and too few real frames to judge
    assert.equal(isSlow([5000, 60, 60, 60]), false);
    // a really slow phone shows only about twenty pictures in a spell of two and a half seconds: that must count
    assert.equal(isSlow(Array(20).fill(125)), true, 'eight pictures a second');
    assert.equal(isSlow(Array(5).fill(125)), false, 'too few to judge');
});

test('quality: two slow spells in a row, or one that is far too slow, are one step down, and at the last step nobody asks any more', () => {
    const steps = (each, seconds, from = 0) => {
        let step = from, asked = 0;
        const add = watchPictures(() => { asked += 1; return ++step; }, from);
        for (let ms = 0; ms < seconds * 1000; ms += each) add(each);
        return asked;
    };
    assert.equal(steps(16.7, 60), 0, 'smooth');
    assert.equal(steps(30, 60), 1, 'a little slow: only what nobody misses goes');
    assert.equal(steps(45, 4), 0, 'one spell says nothing');
    assert.equal(steps(45, 6), 1);
    assert.equal(steps(45, 60), LAST_DETAIL);
    assert.equal(steps(45, 60, LAST_DETAIL), 0);
    assert.equal(steps(60, 4), 0, 'too slow, but it may be over in a moment');
    assert.equal(steps(90, 4), 0, 'one heavy moment costs a good phone nothing');
    assert.equal(steps(90, 4, 1), 1, 'far too slow, and not the first step: one spell is enough');
    assert.equal(steps(90, 11), LAST_DETAIL, 'ten seconds down to the last step');
    for (const each of [390, 500, 1000]) assert.equal(steps(each, 40), LAST_DETAIL, `one picture in ${each} ms counts as well`);
    assert.equal(steps(AWAY_MS, 60), 0, 'the app was away');
    const calls = [], add = watchPictures(() => calls.push(1));
    for (let i = 0; i < 400; i++) add(i % 50 ? 17 : 1500);
    assert.equal(calls.length, 0, 'a smooth phone that stumbles now and then');
    assert.ok(isFarTooSlow(Array(8).fill(100)) && !isFarTooSlow(Array(8).fill(60)));
});

test('quality: there is a step for every level of detail, and none shows more than the one before', () => {
    assert.equal(STEPS.length, LAST_DETAIL + 1);
    for (const { walk } of STEPS) assert.ok(1000 / walk < SLOW_FRAME_MS, 'to wait for the next picture is no stutter');
    for (const [i, step] of STEPS.slice(1).entries()) {
        const before = STEPS[i];
        assert.deepEqual(Object.keys(step), Object.keys(before));
        for (const key of Object.keys(step)) assert.ok(Number(step[key]) <= Number(before[key]), `${key} at step ${i + 1}`);
        assert.ok(step.ratio >= 1 && step.ratio < before.ratio && step.plants > 0);
    }
});

test('walking: every full stretch pays once; standing, jitter and driving pay nothing', async () => {
    const { addStep, STRETCH_M, MAX_SPEED, MIN_STEP_M } = await import('../src/map/walk.js');
    const { offset: move } = await import('../src/map/geo.js');
    const start = { lat: 48.1, lon: 11.5 };
    let walked = 0, paid = 0;
    let here = start;
    for (let i = 0; i < 40; i++) { // forty steps of 20 m in 15 s each = 800 m
        const next = move(here, 20, 90);
        const step = addStep(walked, here, next, 15);
        walked = step.walked; paid += step.stretches; here = next;
    }
    assert.ok(Math.abs(walked - 800) < 1, String(walked));
    assert.equal(paid, Math.floor(800 / STRETCH_M));
    assert.deepEqual(addStep(100, start, move(start, MIN_STEP_M - 1, 0), 5), { walked: 100, stretches: 0 }, 'jitter');
    assert.deepEqual(addStep(100, start, move(start, (MAX_SPEED + 1) * 10, 0), 10), { walked: 100, stretches: 0 }, 'too fast');
    assert.deepEqual(addStep(100, start, move(start, 500, 0), 2), { walked: 100, stretches: 0 }, 'a jumping fix');
    assert.deepEqual(addStep(100, null, start, 5), { walked: 100, stretches: 0 }, 'first fix');
    assert.deepEqual(addStep('broken', start, start, 5), { walked: 0, stretches: 0 }, 'broken storage');
    assert.equal(addStep(STRETCH_M - 5, start, move(start, 10, 0), 8).stretches, 1);
    // in a car nothing counts, neither at a light nor creeping along, and the stretch begun is gone; after a walk of its own it counts again
    const { createPace } = await import('../src/map/walk.js'), pace = createPace();
    let ridden = STRETCH_M + 200, at = start;
    const go = (meters, seconds) => { const next = move(at, meters, 90), step = addStep(ridden, at, next, seconds, pace); ridden = step.walked; at = next; return step.stretches; };
    assert.equal(go(20, 15), 0);
    assert.ok(Math.abs(ridden - STRETCH_M - 220) < 1);
    for (let light = 0; light < 12; light++) {
        for (let i = 0; i < 10; i++) assert.equal(go(12, 1), 0);
        assert.equal(go(60, 60), 0, 'off from the light');
        for (let i = 0; i < 6; i++) assert.equal(go(8, 4), 0, 'creeping along');
    }
    assert.equal(ridden, STRETCH_M, 'the metres of the stretch begun are gone, what was paid stays');
    let paidOnFoot = 0;
    for (let i = 0; i < 40; i++) paidOnFoot += go(20, 15);
    assert.ok(paidOnFoot >= 1 && paidOnFoot <= 2 && ridden < STRETCH_M + 750, `${paidOnFoot} ${ridden}`);
    const once = createPace();
    once.rides(30, 2);
    assert.equal(once.rides(8, 6), false, 'one wrong fix is no ride');
    // one fix a second at walking pace: the start point waits, so the small moves add up
    const { movesOn } = await import('../src/map/walk.js');
    let from = null, total = 0, last = 0;
    for (let second = 0; second <= 300; second++) {
        const at = move(start, second * 1.2, 90);
        if (!movesOn(from, at, 8)) continue;
        if (from) total = addStep(total, from, at, second - last).walked;
        from = at; last = second;
    }
    assert.ok(total > 340 && total < 361, `360 m walked in 1.2 m steps count: ${total}`);
    assert.equal(movesOn(start, move(start, 3, 0), 5), false, 'jitter keeps the start point');
    assert.equal(movesOn(start, move(start, 6, 0), 20), false, 'a vague fix needs a longer move');
    assert.equal(movesOn(start, move(start, 11, 0), 20), true);
});

test('berry basket: one sees as many berries as there are, up to a full one', async () => {
    const { thingSvg } = await import('../src/base/things.js');
    const { MAX_FOOD: full } = await import('../src/care/food.js');
    const rounds = (food) => thingSvg('basket', { food }).split('<circle').length, berries = (food) => (rounds(food) - rounds(0)) / 2; // a berry is a ball and its glint
    assert.deepEqual([0, 1, 9, full, full + 50, 'broken'].map(berries), [0, 1, 9, full, full, 0]);
});

test('tags: stable per device, different between devices, and nothing of the coordinates shows', async () => {
    const { tagOf, isTag } = await import('../src/map/tag.js');
    const spawn = '17-69794-45466-482113-0', bush = 'bush:48.15170:11.59230';
    assert.equal(tagOf(spawn, 'salt-a'), tagOf(spawn, 'salt-a'));
    assert.notEqual(tagOf(spawn, 'salt-a'), tagOf(spawn, 'salt-b'));
    assert.notEqual(tagOf(spawn, 'salt-a'), tagOf('17-69794-45466-482113-1', 'salt-a'));
    for (const id of [spawn, bush]) {
        const tag = tagOf(id, 'salt-a');
        assert.ok(isTag(tag), tag);
        for (const part of ['69794', '45466', '48.15', '11.59']) assert.ok(!tag.includes(part), part);
    }
    assert.equal(isTag(spawn), false, 'an old plain spawn id is not a tag');
    assert.equal(isTag(bush), false, 'an old plain bush key is not a tag');
    const tags = new Set();
    for (let i = 0; i < 5000; i++) tags.add(tagOf(`17-${69000 + i}-45466-482113-0`, 'salt-a'));
    assert.equal(tags.size, 5000, 'no two of 5000 neighbouring spawns share a tag');
});


test('kept seeds and the daily salt: the seed of a friend is not the seed of the spawn, and the salt changes with the day', async () => {
    const { mixSeed, saltFor } = await import('../src/map/tag.js');
    const [spawn] = spawnsAround({ lat: 48.1517, lon: 11.5923 }, 400, 1797724000000);
    const kept = mixSeed(spawn.seed, 'salt-a');
    assert.notEqual(kept, spawn.seed);
    assert.equal(kept, mixSeed(spawn.seed, 'salt-a'), 'same look all day');
    assert.notEqual(kept, mixSeed(spawn.seed, 'salt-b'));
    assert.ok(Number.isInteger(kept) && kept >= 0 && kept <= 0xffffffff);
    const monday = saltFor(null, 100, 'x');
    assert.deepEqual(monday, { day: 100, value: 'x' });
    assert.equal(saltFor(monday, 100, 'y'), monday, 'kept during the day');
    assert.deepEqual(saltFor(monday, 101, 'y'), { day: 101, value: 'y' }, 'replaced the next day');
    assert.deepEqual(saltFor('an-old-plain-string', 100, 'z'), { day: 100, value: 'z' });
    const justAfterMidnight = saltFor(monday, 101, 'y', 5);
    assert.deepEqual(justAfterMidnight, { day: 101, value: 'y', before: 'x' }, 'yesterday is still known for an hour');
    assert.equal(saltFor(justAfterMidnight, 101, 'q', 40), justAfterMidnight);
    assert.deepEqual(saltFor(justAfterMidnight, 101, 'q', 90), { day: 101, value: 'y' }, 'then it is forgotten');
    assert.deepEqual(saltFor(monday, 103, 'y', 5), { day: 103, value: 'y' }, 'an older salt is never carried over');
});

test('needs: who needs the child, the neediest first, and a kind line for each', async () => {
    const { needing, needLine } = await import('../src/map/needs.js');
    const DAY = 86400000, now = 100 * DAY;
    const friends = [
        { id: 'a', name: 'Anna', since: now - 10 * DAY },
        { id: 'b', name: 'Bela', since: now - 10 * DAY },
        { id: 'c', name: 'Cora', since: now - 10 * DAY },
        { id: 'd', name: 'Dora', since: now - 10 * DAY }
    ];
    const records = {
        a: { fedAt: now, taskAt: now },                       // happy
        b: { fedAt: now - 2 * DAY, taskAt: now },             // hungry
        c: { fedAt: now, taskAt: now - 2 * DAY },             // curious
        d: { fedAt: now - 5 * DAY, taskAt: now }              // sick
    };
    assert.deepEqual(needing(friends, records, now).map((n) => [n.friend.name, n.mood]), [['Dora', 'sick'], ['Bela', 'hungry'], ['Cora', 'curious']]);
    assert.deepEqual(needing([{ id: 'n', name: 'Neu', since: now }], {}, now), [], 'a new friend without a record is full');
    assert.deepEqual(needing(null, null, now), []);
    for (const mood of ['hungry', 'curious', 'sick']) {
        const line = needLine('Dora', mood);
        assert.ok(line.startsWith('Dora '), line);
        assert.ok(!/krank|stirbt|tot|schuld|vergessen|allein gelassen/i.test(line), line);
    }
});

test('reach: small on foot, grows with the speed, never beyond its largest', async () => {
    const { reachFor, nextSpeed, REACH_WALK_M, REACH_MAX_M } = await import('../src/map/reach.js');
    assert.equal(reachFor(0), REACH_WALK_M, 'standing');
    assert.equal(reachFor(1.4), REACH_WALK_M, 'walking');
    assert.ok(reachFor(5) > REACH_WALK_M && reachFor(5) < REACH_MAX_M, 'on a bike');
    assert.ok(reachFor(8) > reachFor(5), 'faster reaches further');
    assert.equal(reachFor(14), REACH_MAX_M, 'in a car');
    assert.equal(reachFor(60), REACH_MAX_M, 'on a train');
    assert.equal(reachFor(NaN), REACH_WALK_M, 'no speed known');
    assert.equal(reachFor(-3), REACH_WALK_M);
    let speed = 0;
    speed = nextSpeed(speed, 5000, 1);
    assert.ok(reachFor(speed) < REACH_MAX_M || speed <= 16, 'one jumping fix is capped');
    assert.ok(speed <= 16, String(speed));
    for (let i = 0; i < 12; i++) speed = nextSpeed(speed, 100, 10);
    assert.ok(Math.abs(speed - 10) < 0.5, 'settles at the real speed');
    for (let i = 0; i < 12; i++) speed = nextSpeed(speed, 0, 10);
    assert.ok(speed < 0.5, 'standing lets it fall again');
    assert.equal(nextSpeed(3, 10, 0), 3, 'no time passed');
    assert.ok(Math.abs(nextSpeed('broken', 14, 10) - 0.56) < 1e-9, 'broken memory counts as standing');
});

test('orbit: a finger turns and tilts the view, within limits', async () => {
    const { orbit, MIN_PITCH, MAX_PITCH } = await import('../src/map/orbit.js');
    const start = { bearing: 0, pitch: 45 };
    assert.ok(orbit(start, 100, 0).bearing < 0, 'dragging right turns the world to the right');
    assert.equal(orbit(start, 100, 0).pitch, 45);
    assert.equal(orbit(start, 0, -1000).pitch, MAX_PITCH);
    assert.equal(orbit(start, 0, 1000).pitch, MIN_PITCH);
    const round = orbit({ bearing: 170, pitch: 45 }, -100, 0).bearing;
    assert.ok(round >= -180 && round < 180, String(round));
    assert.ok(Math.abs(round - -140) < 0.001, 'wraps round the back');
});

test('encounter scene: a place like the surroundings on the map, never a fantastic one', async () => {
    const { sceneFromTerrain, sceneOf, sceneAt } = await import('../src/encounter/place.js');
    const { SCENES } = await import('../src/data/scenes.js');
    assert.equal(sceneFromTerrain([{ layer: 'landcover', class: 'wood' }]), 'forest');
    assert.equal(sceneFromTerrain([{ layer: 'transportation', class: 'path' }, { layer: 'water' }]), 'water');
    assert.equal(sceneFromTerrain([{ layer: 'landcover', class: 'grass' }]), 'meadow');
    assert.equal(sceneFromTerrain([{ layer: 'landcover', class: 'farmland' }]), 'field');
    assert.equal(sceneFromTerrain([{ layer: 'landcover', class: 'grass' }, { layer: 'landcover', class: 'farmland' }]), 'meadow', 'a strip of grass on farmland');
    assert.equal(sceneOf([{ layer: 'landcover', class: 'farmland' }], [[{ layer: 'water' }]]), 'water', 'a field on the bank');
    const field = [{ layer: 'landcover', class: 'farmland' }], lake = [{ layer: 'water', class: 'lake' }], stream = [{ layer: 'waterway', class: 'stream' }];
    assert.equal(sceneFromTerrain(lake), 'water');
    assert.equal(sceneFromTerrain([{ layer: 'water', class: 'river' }]), 'river');
    assert.equal(sceneFromTerrain([...stream, ...field]), 'river');
    assert.equal(sceneFromTerrain([...stream, ...lake]), 'water', 'where a stream runs into a lake');
    assert.equal(sceneFromTerrain([{ layer: 'landcover', class: 'wetland' }]), 'river');
    assert.equal(sceneOf(field, [field, stream]), 'river', 'a field beside a stream');
    assert.equal(sceneOf(field, [lake, stream, lake]), 'water', 'more lake than stream');
    assert.equal(sceneFromTerrain([{ layer: 'landcover', class: 'grass' }, { layer: 'park' }]), 'forest', 'grass lying on a park');
    assert.equal(sceneFromTerrain([{ layer: 'landcover', class: 'grass' }, { layer: 'landcover', class: 'wood' }]), 'forest', 'grass lying on a wood');
    assert.equal(sceneFromTerrain([{ layer: 'building' }, { layer: 'landcover', class: 'wood' }]), 'town');
    assert.equal(sceneFromTerrain([{ layer: 'landuse', class: 'residential' }]), 'town');
    assert.equal(sceneFromTerrain([{ layer: 'transportation', class: 'minor' }]), null);
    assert.equal(sceneFromTerrain(undefined), null);
    assert.equal(sceneFromTerrain([{ layer: 'landcover', class: 'sand' }]), null, 'no desert on a playground');
    assert.equal(sceneFromTerrain([{ layer: 'landcover', class: 'ice' }]), 'mountain');
    const wood = [{ layer: 'landcover', class: 'wood' }], grass = [{ layer: 'landcover', class: 'grass' }], river = [{ layer: 'water' }], homes = [{ layer: 'landuse', class: 'residential' }];
    assert.equal(sceneOf(wood, [river]), 'forest');
    assert.equal(sceneOf(grass, [homes, river]), 'water', 'on the bank');
    assert.equal(sceneOf(grass, [homes, homes]), 'meadow');
    const house = [{ layer: 'building' }, ...homes], pitch = [{ layer: 'landuse', class: 'pitch' }, ...homes];
    assert.equal(sceneOf([], [grass, homes, house]), 'town', 'a road: what most of its surroundings are');
    assert.equal(sceneOf(homes, [homes, homes]), 'meadow', 'built-up land with no house near');
    assert.equal(sceneOf(homes, [homes, house]), 'town');
    assert.equal(sceneOf(pitch, [house, house]), 'meadow', 'a sports ground beside houses');
    assert.equal(sceneOf([...grass, ...homes], [house, homes]), 'meadow', 'a lawn in town');
    assert.equal(sceneOf(null, [null]), 'meadow', 'nothing known');
    assert.equal(sceneAt({ under: (lat) => (lat > 48.0001 ? river : grass) }, 48, 11), 'water');
    for (const [id, scene] of Object.entries(SCENES)) {
        assert.equal(scene.sky.length, 2, id);
        assert.ok(scene.floor > 0.3 && scene.floor <= 0.75, `${id}: the ground line is somewhere in the middle of the picture`);
        assert.ok(['rise', 'fall', 'drift'].includes(scene.motes.move), id);
        assert.ok(scene.motes.count <= 14, `${id}: few enough for a slow phone`);
    }
});

test('public land: no dragon in a garden or on a house; a way through private land is public', async () => {
    const { isPrivateGround } = await import('../src/map/publicLand.js');
    assert.equal(isPrivateGround([{ layer: 'building' }]), true);
    assert.equal(isPrivateGround([{ layer: 'transportation', class: 'path' }, { layer: 'building' }]), true, 'a house stays a house');
    assert.equal(isPrivateGround([{ layer: 'landuse', class: 'residential' }]), true, 'gardens and yards');
    assert.equal(isPrivateGround([{ layer: 'transportation', class: 'path' }, { layer: 'landuse', class: 'cemetery' }]), true, 'no games among graves, not even on the way');
    assert.equal(isPrivateGround([{ layer: 'transportation', class: 'minor' }, { layer: 'landuse', class: 'residential' }]), false, 'the street in the village');
    assert.equal(isPrivateGround([{ layer: 'park' }, { layer: 'landuse', class: 'residential' }]), false, 'the park in town');
    assert.equal(isPrivateGround([{ layer: 'transportation', class: 'motorway' }, { layer: 'landuse', class: 'industrial' }]), true, 'a motorway is no place to wait');
    assert.equal(isPrivateGround([{ layer: 'landcover', class: 'wood' }]), false);
    assert.equal(isPrivateGround([{ layer: 'landcover', class: 'grass' }]), false);
    assert.equal(isPrivateGround([]), false);
    assert.equal(isPrivateGround(undefined), false);
});

test('walking up to a thing stops short of it', () => {
    const tree = offset(PLACE, 200, 70);
    const near = towards(PLACE, tree, 30);
    assert.ok(Math.abs(distanceMeters(near, tree) - 30) < 0.5);
    assert.ok(Math.abs(distanceMeters(PLACE, near) - 170) < 0.5);
    assert.deepEqual(towards(PLACE, offset(PLACE, 10, 0), 30), PLACE);
    assert.ok(distanceMeters(towards(PLACE, tree, 0), tree) < 0.01);
});

test('who walks up to a dragon stops with it ahead to the right, never behind the pin', () => {
    const bearing = (a, b) => (Math.atan2((b.lon - a.lon) * Math.cos((a.lat * Math.PI) / 180), b.lat - a.lat) * 180) / Math.PI;
    for (const way of [0, 70, 200, 315]) {
        const dragon = offset(PLACE, 200, way), stop = besides(PLACE, dragon, 30), right = (bearing(stop, dragon) - bearing(PLACE, stop) + 540) % 360 - 180;
        assert.ok(Math.abs(distanceMeters(stop, dragon) - 30) < 0.5);
        assert.ok(right > 35 && right < 60, `${way}: ${right}`);
    }
    assert.deepEqual(besides(PLACE, offset(PLACE, 10, 0), 30), PLACE);
});
