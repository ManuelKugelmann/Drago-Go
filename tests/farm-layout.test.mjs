import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { BEDS, CROPS, FALLOW, WEED } from '../src/data/crops.js';
import { BUILDS } from '../src/data/farmBuilds.js';
import { FIELD_PLANTS, WINTER_PLANTS } from '../src/data/farmland.js';
import { RUBBLE } from '../src/data/rubble.js';
import { FARM, growsLine } from '../src/data/farmWords.js';
import { EYE, HILL, TALL } from '../src/data/schoolway.js';
import { bedMesh, heapAt } from '../src/farm/bed.js';
import { beesAt } from '../src/farm/bees.js';
import { flatBed } from '../src/farm/flat.js';
import { basketAt, bedsIn, plantsIn, signsApart, sitesAt } from '../src/farm/layout.js';
import { pouring, POURED } from '../src/farm/pour.js';
import { hill } from '../src/scene3d/ground.js';

const WINDOWS = [[390, 780], [360, 640], [246, 437], [412, 915], [780, 360], [600, 400], [1280, 800], [2560, 1080], [800, 1280], [1000, 800], [390, 380], [480, 360]];
const LOW = 480, FINGER = 48;
const seenIn = ([wide, high]) => { const { top, bottom } = high <= LOW ? TALL.low : TALL.high, unit = high / (top - bottom); return { unit, left: -wide / 2 / unit, right: wide / 2 / unit, low: high <= LOW }; };
const enlarge = (z) => EYE[2] / (EYE[2] - z);

test('in every window the beds lie side by side, inside it, and are large enough for a finger', () => {
    for (const size of WINDOWS) {
        const seen = seenIn(size), beds = bedsIn(seen, seen.low);
        assert.equal(beds.length, BEDS.length);
        for (const { x, z, wide, deep } of beds) {
            const more = enlarge(z);
            assert.ok((x - wide / 2) * more > seen.left - 0.1 && (x + wide / 2) * more < seen.right + 0.1, `${size}: ${x}`);
            assert.ok(wide * more * seen.unit >= FINGER, `${size}: narrow`);
            assert.ok(deep > 0.8, `${size}: ${deep}`);
            for (const plant of FIELD_PLANTS) assert.ok(Math.abs(plant.x - x) > wide / 2 + 0.1 || Math.abs(plant.z - z) > deep / 2 + 0.1, `${size}: ${plant.art} at ${plant.x} stands in a bed`);
        }
        beds.forEach((a, i) => beds.slice(i + 1).forEach((b) => assert.ok(Math.abs(a.x - b.x) > (a.wide + b.wide) / 2 || Math.abs(a.z - b.z) > (a.deep + b.deep) / 2, `${size}: two beds in one place`)));
        for (const { stand: [x, z] } of beds) assert.ok(Math.abs(x) * enlarge(z) < seen.right - 0.2 && beds.every((bed) => Math.abs(x - bed.x) > bed.wide * 0.4 || Math.abs(z - bed.z) > bed.deep * 0.5), `${size}: the dragon`);
        const [bx, bz] = basketAt(seen, beds);
        assert.ok(bx * enlarge(bz) < seen.right, `${size}: basket`);
        for (const { x, z, wide, deep } of beds) assert.ok(Math.abs(bx - x) > wide / 2 || Math.abs(bz - z) > deep / 2 - 0.35, `${size}: the basket stands in a bed`);
    }
});

test('what is built stands behind the beds or before them, inside every window, side by side, and the dragon beside it', () => {
    const wideOf = ({ high }) => high * 0.5; // half of it: none is wider than high by much
    for (const size of WINDOWS) {
        const seen = seenIn(size), beds = bedsIn(seen, seen.low), basket = basketAt(seen, beds), [bx] = basket, { behind, places } = sitesAt(seen, seen.low, basket);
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
    const bed = { wide: 1.8, deep: 1.4 };
    for (const { plants: { count } } of Object.values(CROPS)) for (const seed of [1, 2, 3, 4]) {
        const all = plantsIn(bed, count, seed);
        assert.equal(all.length, count[0] + count[1]);
        for (const { x, z } of all) assert.ok(Math.abs(x) < bed.wide / 2 && Math.abs(z) < bed.deep / 2 && heapAt(0.2, bed, x, z) > 0.05);
    }
    for (const [x, z] of WEED.at) assert.ok(Math.abs(x) < 0.5 && Math.abs(z) < 0.5);
});

test('what lies on a bed lies inside it, side by side', () => {
    for (const pieces of Object.values(FALLOW)) {
        for (const { kind, at: [x, z] } of pieces) assert.ok(RUBBLE[kind] && !RUBBLE[kind].art && Math.abs(x) < 0.4 && Math.abs(z) < 0.4, kind);
        pieces.forEach((a, i) => pieces.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) > 0.3)));
    }
});

test('the earth lies on the hill and runs out into the grass', () => {
    const height = hill(HILL), { positions, uvs, colors } = bedMesh(height, { at: [0.5, 1], wide: 1.8, deep: 1.4, high: 0.2, colour: [1, 0.8, 0.6], seed: 2 }), corners = positions.length / 3;
    assert.ok(corners % 3 === 0 && uvs.length === corners * 2 && colors.length === corners * 4);
    for (let i = 0; i < corners; i++) {
        const over = positions[i * 3 + 1] - height(positions[i * 3], positions[i * 3 + 2]), alpha = colors[i * 4 + 3];
        assert.ok(over > 0 && over < 0.32 && alpha >= 0 && alpha <= 1 && colors.slice(i * 4, i * 4 + 3).every(Number.isFinite));
    }
});

test('a bed can be drawn by code with everything that grows in it', () => {
    for (const crop of Object.keys(CROPS)) for (const stage of ['sprout', 'leaves', 'tall', 'ripe']) assert.ok(!/undefined|NaN/.test(flatBed({ crop, stage, dry: true, weeds: true })), `${crop} ${stage}`);
});

test('every picture of the farm is there', () => {
    const arts = [...Object.values(FALLOW).flat().flatMap(({ kind }) => ['', '-cracked', '-rest'].map((end) => `clear/${kind}${end}`)), WEED.art, 'farm/sprout', 'farm/can', ...Object.values(BUILDS).map(({ art }) => art), ...FIELD_PLANTS.map(({ art }) => art), ...Object.entries(CROPS).flatMap(([crop, { fruit, sign = fruit, plants }]) => [fruit, sign, ...['leaves', 'tall', 'ripe'].map((stage) => plants.art?.[stage] ?? `farm/${crop}-${stage}`)])];
    for (const art of new Set(arts)) assert.ok(existsSync(new URL(`../public/art/${art}.webp`, import.meta.url)), art);
});

test('in winter everything stands where it stood, and nothing blooms or bears fruit', () => {
    const spot = ({ x, z }) => `${x} ${z}`, summer = new Map(FIELD_PLANTS.map((plant) => [spot(plant), plant]));
    for (const plant of WINTER_PLANTS) {
        assert.equal(summer.get(spot(plant))?.height, plant.height);
        assert.ok(existsSync(new URL(`../public/art/${plant.art}.webp`, import.meta.url)) && !/apple|barley|flowers|poppies/.test(plant.art), plant.art);
    }
    assert.ok(WINTER_PLANTS.some(({ white }) => white) && WINTER_PLANTS.some(({ built }) => built));
});

test('what is said on the farm is short', () => {
    for (const line of [FARM.seeds, FARM.full, FARM.rain, ...Object.values(FARM.wants), ...Object.values(FARM.grows)]) assert.ok(line.length <= 74 && /[.!?]$/.test(line), line);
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
