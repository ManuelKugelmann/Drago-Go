import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { BEDS, CROPS, FALLOW, WEED } from '../src/data/crops.js';
import { BUILDS } from '../src/data/farmBuilds.js';
import { FIELDS } from '../src/data/farmFields.js';
import { FIELD_PLANTS } from '../src/data/farmland.js';
import { RUBBLE } from '../src/data/rubble.js';
import { FARM, growsLine } from '../src/data/farmWords.js';
import { EYE, HILL, TALL } from '../src/data/schoolway.js';
import { heapedAt } from '../src/farm/heaped.js';
import { bedMesh, edgeMeshes, heapAt, roomOf, spotIn, turfMesh } from '../src/farm/bed.js';
import { beesAt } from '../src/farm/bees.js';
import { flatBed } from '../src/farm/flat.js';
import { pathMesh, rowsBetween, stepOf, stepped, stonesAlong, tuftsAlong, wallLine } from '../src/farm/ground.js';
import { basketAt, fieldIn, plantsIn, signsApart, sitesAt } from '../src/farm/layout.js';
import { isOpen } from '../src/farm/open-way.js';
import { pouring, POURED } from '../src/farm/pour.js';
import { heightBefore } from '../src/farm/turf.js';
import { hill } from '../src/scene3d/ground.js';
import { onBuilt } from '../src/scene3d/hillside.js';
import { LIGHTS } from '../src/data/light.js';

const WINDOWS = [[390, 780], [360, 640], [246, 437], [412, 915], [780, 360], [600, 400], [1280, 800], [2560, 1080], [800, 1280], [1000, 800], [390, 380], [480, 360]];
const LOW = 480, FINGER = 48;
const seenIn = ([wide, high]) => { const { top, bottom } = high <= LOW ? TALL.low : TALL.high, unit = high / (top - bottom); return { unit, left: -wide / 2 / unit, right: wide / 2 / unit, low: high <= LOW }; };
const enlarge = (z) => EYE[2] / (EYE[2] - z);

const roomsIn = (beds) => beds.map((bed, i) => roomOf(bed, i + 1));
const inRoom = ({ left, right, back, front }, x, z, air = 0) => x > left - air && x < right + air && z > back - air && z < front + air;

test('in every window the beds lie side by side, inside it, clear of the walls, and are large enough for a finger', () => {
    for (const size of WINDOWS) {
        const seen = seenIn(size), { beds, steps, path } = fieldIn(seen, seen.low), rooms = roomsIn(beds);
        assert.equal(beds.length, BEDS.length);
        rooms.forEach((room, i) => {
            const { left, right, back, front } = room, more = enlarge(front);
            assert.ok(left * more > seen.left - 0.15 && right * more < seen.right + 0.15, `${size}: bed ${i} from ${left} to ${right}`);
            assert.ok((right - left) * more * seen.unit >= FINGER, `${size}: narrow`);
            for (const plant of FIELD_PLANTS) assert.ok(!inRoom(room, plant.x, plant.z, 0.1), `${size}: ${plant.art} at ${plant.x} stands in bed ${i}`);
            for (const { at, high } of steps) for (let x = left; x <= right; x += 0.1) assert.ok(high(x) < 0.02 || at(x) > front || at(x) - 0.12 < back, `${size}: a wall runs through bed ${i} at ${x}`);
            assert.ok(path.filter(([x, z]) => inRoom(room, x, z)).length === 0, `${size}: the path runs into bed ${i}`);
        });
        rooms.forEach((a, i) => rooms.slice(i + 1).forEach((b, k) => assert.ok(a.right < b.left + 0.02 || b.right < a.left + 0.02 || a.front < b.back || b.front < a.back, `${size}: beds ${i} and ${i + 1 + k} in one place`)));
        for (const { stand: [x, z] } of beds) assert.ok(Math.abs(x) * enlarge(z) < seen.right - 0.2 && beds.every((bed) => Math.abs(x - bed.x) > bed.wide * 0.4 || Math.abs(z - bed.z) > bed.deep * 0.5), `${size}: the dragon at ${x} ${z}`);
        const [bx, bz] = basketAt(seen, beds);
        assert.ok(bx * enlarge(bz) < seen.right, `${size}: basket`);
        rooms.forEach((room, i) => assert.ok(!inRoom({ ...room, front: room.front - 0.35 }, bx, bz), `${size}: the basket stands in bed ${i}`));
    }
});

test('no two beds of a field are alike, and they lie in no rows', () => {
    for (const { beds, tufts } of Object.values(FIELDS)) {
        assert.equal(new Set(beds.map(({ wide, deep, bend = 0, round }) => `${wide} ${deep} ${bend} ${round}`)).size, beds.length);
        assert.ok(beds.some(({ edged }) => edged) && beds.some(({ bend }) => bend > 0) && beds.some(({ bend }) => bend < 0));
        for (const { art } of [...tufts, ...FIELD_PLANTS]) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
    }
});

test('a step lifts the ground behind its wall and runs out where the wall ends; the crest stays where it is', () => {
    const height = hill(HILL), step = stepOf({ z: -1, high: 0.6, sway: [0.1, 1, 0], from: -2, to: 2 }), ground = stepped(height, [step]);
    const at = step.at(0), rise = (one, x) => one(x, step.at(x) - 0.12) - one(x, step.at(x));
    assert.ok(rise(ground, 0) - rise(height, 0) > 0.5);
    assert.ok(rise(ground, 3) - rise(height, 3) < 0.01, 'no step beside the wall');
    assert.ok(Math.abs(ground(0, HILL.crest) - height(0, HILL.crest)) < 1e-9 && Math.abs(ground(0, 3) - height(0, 3)) < 1e-9);
    const rows = rowsBetween([step], { near: 4.5, far: -13, step: 0.4 });
    for (const x of [-3, 0, 1.3]) {
        const list = rows(x);
        assert.equal(list.length, rows(0).length);
        assert.ok(list.every((z, i) => !i || z < list[i - 1]) && list.some((z) => Math.abs(z - step.at(x)) < 1e-9) && list.some((z) => Math.abs(z - step.at(x) + 0.12) < 1e-9), 'one row at its foot, one on top');
    }
    const line = wallLine(ground, step, -4, 4), middle = line.find(({ x }) => Math.abs(x) < 0.11), { positions, uvs, colors } = stonesAlong(line, { tall: 0.9, long: 6 });
    assert.ok(middle.top > ground(0, at - 0.12) && middle.top < ground(0, at - 0.12) + 0.15);
    assert.ok(line[0].top < ground(line[0].x, line[0].z), 'under the grass where it has run out');
    assert.ok(positions.length / 3 === uvs.length / 2 && positions.length / 3 === colors.length / 4 && [...positions, ...uvs, ...colors].every(Number.isFinite));
});

test('what is built stands behind the beds or before them, inside every window, side by side, and the dragon beside it', () => {
    const wideOf = ({ high }) => high * 0.5; // half of it: none is wider than high by much
    for (const size of WINDOWS) {
        const seen = seenIn(size), { beds } = fieldIn(seen, seen.low), basket = basketAt(seen, beds), [bx] = basket, { behind, places } = sitesAt(seen, seen.low, basket);
        assert.equal(behind, !seen.low);
        places.forEach(({ x, z, size: part, stand }, i) => {
            const more = enlarge(z), half = wideOf(Object.values(BUILDS)[i]) * part;
            assert.ok((x - half) * more > seen.left - 0.35 && (x + half) * more < seen.right + 0.05, `${size}: ${i} at ${x}`);
            for (const bed of beds) assert.ok(behind ? z < bed.z - bed.deep / 2 - 0.6 : z > bed.z + bed.deep / 2 + 0.6, `${size}: ${i} in a bed`);
            assert.ok(Math.abs(stand[0]) * enlarge(stand[1]) < seen.right - 0.2 && beds.every((bed) => Math.abs(stand[1] - bed.z) > bed.deep * 0.5), `${size}: the dragon at ${i}`);
            assert.ok(behind || x + half < bx - 0.3, `${size}: the basket`);
            for (const plant of FIELD_PLANTS) assert.ok(!behind || Math.abs(plant.x - x) > half + 0.3 || Math.abs(plant.z - z) > 1, `${plant.art} stands in it`);
            const next = places[i + 1];
            if (next) assert.ok(Math.abs(next.x - x) >= half + wideOf(Object.values(BUILDS)[i + 1]) * next.size - 0.05, `${size}: ${i} touches the next one`);
        });
    }
});

test('the bees fly near their hive and come back to it', () => {
    for (let seconds = 0; seconds < 40; seconds += 0.1) for (const { x, y, size } of beesAt(seconds, 1.3)) assert.ok(Math.abs(x) < 1.4 && y > 0 && y < 1.9 && size > 0 && size < 0.15, `${seconds}: ${x} ${y}`);
    const first = Array.from({ length: 60 }, (_, i) => Math.abs(beesAt(i / 10, 1.3)[0].x));
    assert.ok(Math.max(...first) > 0.9 && Math.min(...first) < 0.1);
});

test('plants stand in their bed, on the heap of earth', () => {
    for (const bed of [{ wide: 1.8, deep: 1.4 }, ...Object.values(FIELDS).flatMap(({ beds }) => beds)]) {
        const room = roomOf({ ...bed, x: 0, z: 0 });
        for (const { plants: { count } } of Object.values(CROPS)) for (const seed of [1, 2, 3, 4]) {
            const all = plantsIn(bed, count, seed);
            assert.equal(all.length, count[0] + count[1]);
            for (const { x, z } of all) assert.ok(inRoom(room, x, z) && heapAt(0.2, bed, x, z) > 0.04, `${x} ${z}`);
        }
    }
    for (const [x, z] of WEED.at) assert.ok(Math.abs(x) < 0.5 && Math.abs(z) < 0.5);
});

test('what lies on a bed lies inside it, side by side', () => {
    for (const pieces of Object.values(FALLOW)) {
        for (const { kind, at: [x, z] } of pieces) assert.ok(RUBBLE[kind] && !RUBBLE[kind].art && Math.abs(x) < 0.4 && Math.abs(z) < 0.4, kind);
        pieces.forEach((a, i) => pieces.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) > 0.3)));
    }
});

test('the earth lies on the hill and runs out into the grass, and its stones stand in the ground', () => {
    const height = hill(HILL), sound = ({ positions, uvs, colors }) => positions.length / 3 === uvs.length / 2 && positions.length / 3 === colors.length / 4 && [...positions, ...uvs, ...colors].every(Number.isFinite);
    for (const bed of [{ x: 0.5, z: 1, wide: 1.8, deep: 1.4 }, ...FIELDS.wide.beds]) {
        const mesh = bedMesh(height, bed, { high: 0.3, colour: [1, 0.8, 0.6], seed: 2 }), { positions, colors } = mesh;
        assert.ok(sound(mesh));
        for (let i = 0; i < positions.length / 3; i++) {
            const over = positions[i * 3 + 1] - height(positions[i * 3], positions[i * 3 + 2]), alpha = colors[i * 4 + 3];
            assert.ok(over > 0 && over < 0.42 && alpha >= 0 && alpha <= 1);
        }
        const { stones, shade } = edgeMeshes(height, bed, { seed: 2, tall: 0.36, long: 4 });
        assert.ok(sound(stones) && sound(shade));
        for (let i = 0; i < stones.positions.length / 3; i++) assert.ok(Math.abs(stones.positions[i * 3 + 1] - height(stones.positions[i * 3], stones.positions[i * 3 + 2])) < 0.4);
    }
});

test('the picture of the earth is not drawn out where the heap is steep, and its ridges end at the edge of the bed', () => {
    const SEEN = [0.66, 1.4]; // units of a whole picture where the earth stands upright and where it lies flat: the child looks at it from low down
    for (const deep of [0.9, 1.4, 2]) for (const dug of [true, false]) {
        const { positions, uvs } = bedMesh(() => 0, { x: 0, z: 0, wide: 2, deep, round: 0 }, { high: 0.3, colour: [1, 1, 1], seed: 1, dug }), rows = [];
        for (let row = 0; row < 28; row++) { const i = (row * 28 + 14) * 6; rows.push([positions[i * 3 + 1], positions[i * 3 + 2], uvs[i * 2 + 1]]); }
        assert.ok(rows.every(([, , v], i) => !i || v > rows[i - 1][2]), `${deep}`);
        if (!dug) rows.slice(1).forEach(([y, z, v], i) => assert.ok(Math.abs(Math.hypot((y - rows[i][0]) / SEEN[0], (z - rows[i][1]) / SEEN[1]) / (v - rows[i][2]) - 1) < 0.15, `${deep}: row ${i}`)); // ridges have slopes of their own
        const ends = Math.max(...uvs.filter((_, i) => i % 2)) * 4;
        assert.ok(Math.abs(ends - Math.round(ends)) < 1e-9 && ends >= 2, `${ends} ridges`);
    }
});

test('grass stands before a bed and beside it, not in it; the path lies on the ground', () => {
    const height = hill(HILL), sound = ({ positions, uvs, colors }) => positions.length / 3 === uvs.length / 2 && positions.length / 3 === colors.length / 4 && [...positions, ...uvs, ...colors].every(Number.isFinite);
    for (const [i, bed] of FIELDS.wide.beds.entries()) {
        const turf = turfMesh(height, bed, { seed: i + 1, tall: 0.3, long: 2.4 });
        assert.ok(sound(turf));
        for (let k = 0; k < turf.positions.length; k += 3) {
            const [x, y, z] = turf.positions.slice(k, k + 3), seen = turf.colors[(k / 3) * 4 + 3];
            assert.ok((!seen || heapAt(0.3, bed, x - bed.x, z - bed.z) < 0.27) && Math.abs(y - height(x, z)) < 0.36, `${i}: ${x} ${z}`);
        }
    }
    const path = pathMesh(height, FIELDS.wide.path, { half: 0.2, colour: [1, 1, 1] });
    assert.ok(sound(path));
    for (let k = 0; k < path.positions.length; k += 3) assert.ok(Math.abs(path.positions[k + 1] - height(path.positions[k], path.positions[k + 2]) - 0.03) < 1e-9);
    const tufts = tuftsAlong(height, FIELDS.wide.path, 0.2, [1, 1, 1]);
    assert.ok(sound(tufts) && tufts.positions.length / 36 > 8);
    for (let k = 0; k < tufts.positions.length; k += 36) { // both feet of every tuft stand on the ground, at the edge of the path, and are see-through there
        const [ax, ay, z, bx, by] = tufts.positions.slice(k), x = (ax + bx) / 2, near = Math.min(...FIELDS.wide.path.map(([px, pz]) => Math.hypot(px - x, pz - z)));
        assert.ok(ay === by && Math.abs(ay - height(x, z)) < 0.05 && ay > height(x, z) && near < 3 && !tufts.colors[(k / 3) * 4 + 3], `${x} ${z}`);
    }
});

test('a place in a bent bed is found again', () => {
    const bed = { x: 0, z: 0, wide: 3, deep: 1.2, bend: -0.3, turn: 0.2 }, middle = spotIn(bed, 0, 0), end = spotIn(bed, 0.5, 0);
    assert.ok(end.z - Math.tan(0.2) * end.x > middle.z, 'its ends lie nearer to the child than its middle');
    assert.ok(heapAt(0.3, bed, middle.x, middle.z) > 0.299 && heapAt(0.3, bed, end.x, end.z) < 1e-6);
});

test('a bed can be drawn by code with everything that grows in it', () => {
    for (const crop of Object.keys(CROPS)) for (const stage of ['sprout', 'leaves', 'tall', 'ripe']) assert.ok(!/undefined|NaN/.test(flatBed({ crop, stage, dry: true, weeds: true })), `${crop} ${stage}`);
});

test('every picture of the farm is there', () => {
    const arts = [...Object.values(FALLOW).flat().flatMap(({ kind }) => ['', '-cracked', '-rest'].map((end) => `clear/${kind}${end}`)), WEED.art, 'farm/sprout', 'farm/can', ...Object.values(BUILDS).map(({ art }) => art), ...FIELD_PLANTS.map(({ art }) => art), ...Object.entries(CROPS).flatMap(([crop, { fruit, sign = fruit, plants }]) => [fruit, sign, ...['leaves', 'tall', 'ripe'].map((stage) => plants.art?.[stage] ?? `farm/${crop}-${stage}`)])];
    for (const art of new Set(arts)) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
});

test('what is said on the farm is short', () => {
    for (const line of [FARM.seeds, FARM.full, ...Object.values(FARM.wants), ...Object.values(FARM.grows)]) assert.ok(line.length <= 74 && /[.!?]$/.test(line), line);
    assert.equal(growsLine(60_000), FARM.grows.soon);
    assert.notEqual(growsLine(3_600_000), growsLine(6 * 3_600_000));
});

test('water and seed fall onto the bed and nowhere else, and are gone at the end', () => {
    const bed = { wide: 2, deep: 1.6 };
    for (const work of ['water', 'sow']) {
        let most = 0;
        for (let seconds = 0; seconds <= POURED; seconds += 0.02) {
            const all = pouring(work, seconds, bed, 1), falling = all.filter(({ what }) => what !== 'can');
            most = Math.max(most, falling.length);
            for (const { x, y, z } of falling) assert.ok(Math.abs(x) < bed.wide / 2 && y >= -1e-9 && Math.abs(z) < bed.deep / 2, `${work} at ${seconds}: ${x} ${y} ${z}`);
        }
        assert.ok(most >= 5 && most <= 14, `${work}: ${most} at once`);
        assert.deepEqual(pouring(work, POURED + 0.01, bed), []);
    }
    const [can] = pouring('water', 0.9, bed, 1), [other] = pouring('water', 0.9, bed, -1);
    assert.ok(can.what === 'can' && Math.abs(can.x + other.x) < 1e-9, 'the can goes to the other side for the other bed');
});

test('the price signs are neither cut off by the window nor on each other', () => {
    const signs = [{ x: 45, y: 200, wide: 116, tall: 30 }, { x: 170, y: 204, wide: 86, tall: 30 }, { x: 248, y: 204, wide: 86, tall: 30 }, { x: 248, y: 400, wide: 86, tall: 30 }];
    const at = signsApart(signs, 390).map((aside, i) => signs[i].x + aside);
    assert.ok(at[0] - 58 >= 6 && at[2] + 43 <= 384);
    assert.ok(at[1] - 43 >= at[0] + 58 + 5 && at[2] - 43 >= at[1] + 43 + 5);
    assert.equal(at[3], 248, 'one far below stays');
    assert.deepEqual(signsApart(signs.slice(1, 2), 390), [0]);
});

test('the grass before a foot hides little of what is built, least at its ends', () => {
    for (const seed of [0.8, 1.05, 1.3, 2]) {
        const all = Array.from({ length: 41 }, (_, i) => heightBefore(i / 40, seed));
        assert.ok(all.every((high) => high > 0.1 && high <= 1), `${seed}: ${all}`);
        assert.ok(Math.max(all[0], all[40]) < Math.max(...all.slice(14, 27)) * 0.6, `${seed}: lower at its ends`);
    }
});

test('what is built has one light: none of its own by day, by night between the place and the things to tap', () => {
    assert.deepEqual(onBuilt(LIGHTS.day), [1, 1, 1, 0]);
    const { place, things } = LIGHTS.night;
    onBuilt(LIGHTS.night).slice(0, 3).forEach((one, i) => assert.ok(one > place[i] && one < (place[i] + things[i]) / 2, `colour ${i}: ${one}`));
});

test('the earth heaped round a foot is highest near its middle, runs out at its sides, and no two pieces are alike', () => {
    for (const seed of [1, 2]) {
        const heap = Array.from({ length: 21 }, (_, i) => heapedAt(i / 20, seed));
        assert.ok(heap.every((high) => high >= 0 && high <= 1.0001), `seed ${seed}: between nothing and all of it`);
        assert.ok(heap[0] < 0.01 && heap[20] < 0.01, `seed ${seed}: nothing at its ends`);
        assert.ok(Math.min(...heap.slice(6, 15)) > Math.max(heap[1], heap[19]), `seed ${seed}: the middle is higher than the sides`);
    }
    assert.notDeepEqual(heapedAt(0.4, 1), heapedAt(0.4, 2));
});

test('the dragon walks along the strip between the beds, and leaps where a bed or a wall lies before it', () => {
    const waysIn = (size) => { const seen = seenIn(size), { beds, steps } = fieldIn(seen, seen.low), rooms = roomsIn(beds), height = stepped(hill(HILL), steps); return (a, b) => isOpen(beds[a].stand, beds[b].stand, rooms, height); };
    const upright = waysIn([390, 780]), low = waysIn([780, 360]);
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [0, 3], [4, 5]]) assert.ok(upright(a, b) && upright(b, a), `beds ${a} and ${b}`);
    for (const near of [0, 1, 2, 3]) for (const rear of [4, 5]) assert.ok(!upright(near, rear), `the wall between ${near} and ${rear}`);
    for (const a of [0, 1, 2, 3, 4]) assert.ok(low(a, a + 1), 'in a low window it goes along before all of them');
});
