import test from 'node:test';
import assert from 'node:assert/strict';
import { FEWER_M, SLICES, clumpsAfar, housesAfar } from '../src/map/three/afar.js';
import { BLADES_M, bladesAround } from '../src/map/three/blades.js';
import { cloudsAround } from '../src/map/three/clouds.js';
import { CELLS } from '../src/map/three/sheet-cells.js';
import { sliceOf } from '../src/map/three/slices.js';
import { simpleHouse } from '../src/map/three/simple-house.js';
import { stagesOf, templeAfar, templeTower } from '../src/map/three/temple.js';
import { createBuilder } from '../src/map/three/builder.js';
import { TOWER_ROOFS, towerRoof } from '../src/map/three/roof.js';
import { createFrame } from '../src/map/tiles/frame.js';

const frame = createFrame({ lat: 48.1517, lon: 11.5923 });
const rect = (x, y, wide, deep) => [[x, y], [x + wide, y], [x + wide, y + deep], [x, y + deep]];
const house = (ring, height, more = {}) => ({ rings: [ring], height, base: 0, ...more });

test('simple houses: a box as large as the house, a tower and a church are landmarks, a shed is nothing', () => {
    const [one, ...more] = simpleHouse(house(rect(10, 20, 14, 9), 6), frame);
    assert.equal(more.length, 0);
    assert.ok(Math.abs(one.long - 14) < 1e-6 && Math.abs(one.wide - 9) < 1e-6 && Math.abs(one.x - 17) < 1e-6 && Math.abs(one.y - 24.5) < 1e-6 && one.wall === 6 && one.roof > 1 && !one.tall);
    assert.deepEqual(simpleHouse(house(rect(0, 0, 3, 3), 3), frame), []);
    assert.ok(simpleHouse(house(rect(0, 0, 6, 6), 30, { top: 'spire' }), frame).every((part) => part.tall && part.ridge === 0));
    const castle = simpleHouse(house(rect(0, 0, 60, 40), 9, { modern: true }), frame);
    assert.ok(castle.length === 4 && castle[1].wall > castle[0].wall, 'its keep and two turrets');
});

test('temple towers: every stage narrower and higher than the one below, closed and finite, the tip above the height', () => {
    const { high, stages } = stagesOf(0, 28, 6);
    assert.ok(stages.length === 3 && stages.every((one, i) => !i || (one.wide < stages[i - 1].wide && one.from === stages[i - 1].to)) && stages.at(-1).to < high);
    assert.equal(stagesOf(10, 16, 2).stages.length, 1, 'a turret on a ridge has one');
    const builder = createBuilder({ colors: true, surfaces: true, marks: true });
    templeTower(builder, rect(0, 0, 6, 6), 0, 28, { wall: [1, 1, 1], facade: 0, trim: 0, stones: false, shift: 0, roof: [0.4, 0.5, 0.5], tiles: 8 });
    const { positions, indices } = builder.mesh(), heights = [...positions].filter((_, i) => i % 3 === 2);
    assert.ok(positions.every(Number.isFinite) && Math.abs(Math.max(...heights) - high) < 1e-3 && Math.min(...heights) === 0 && indices.length / 3 < 900);
    const afar = templeAfar({ x: 0, y: 0, turn: 0, wide: 6, long: 6 }, 0, 28, [1, 1, 1]), last = afar.at(-1);
    assert.ok(Math.abs(last.wall + last.roof - high) < 1e-6 && afar.every((part) => part.tall));
});

test('roofs of towers face outwards everywhere, also under the belly of a dome', () => {
    for (const profile of Object.values(TOWER_ROOFS)) {
        const builder = createBuilder({ colors: true, surfaces: true, marks: true }), ring = rect(-3, -3, 6, 6);
        towerRoof(builder, ring, profile, 10, 6, [1, 1, 1], 8);
        const { positions: p, indices } = builder.mesh();
        for (let i = 0; i < indices.length; i += 3) {
            const [a, b, c] = [0, 1, 2].map((k) => [0, 1, 2].map((n) => p[indices[i + k] * 3 + n])), u = b.map((v, n) => v - a[n]), v = c.map((w, n) => w - a[n]);
            const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2]], middle = [0, 1].map((n) => (a[n] + b[n] + c[n]) / 3);
            assert.ok(normal[0] * middle[0] + normal[1] * middle[1] > 0);
        }
    }
});

test('the middle distance: none near by, the farther the fewer, landmarks for ever', () => {
    const real = [], flat = () => 0;
    for (let i = 0; i < 1200; i++) real.push({ x: 100 + i * 4, y: (i % 7) * 30, turn: 0, wide: 8, long: 12, wall: 6, roof: 3, ridge: 1, tone: [1, 0, 0], walls: [1, 1, 1], tall: i % 100 === 99 });
    const { spots, sizes, looks, many: slices } = housesAfar({ real, known: () => true, cover: null, places: [] }, 0, 0, flat), many = spots.length / 4, away = [];
    for (let i = 0; i < many; i++) away.push(Math.hypot(spots[i * 4], spots[i * 4 + 1]));
    assert.ok(sizes.length === many * 4 && looks.length === many * 8 && Math.min(...away) >= 220);
    assert.ok(slices.length === SLICES && slices.reduce((sum, one) => sum + one, 0) === many);
    let from = 0;
    for (const [slice, own] of slices.entries()) {
        for (let i = from; i < from + own; i++) assert.ok(sliceOf(spots[i * 4], spots[i * 4 + 1], SLICES) === slice && (i === from || away[i] >= away[i - 1]), 'slice after slice, the nearest first');
        from += own;
    }
    const within = (from, to) => away.filter((far) => far >= from && far < to).length;
    assert.ok(within(600, 1200) > within(1800, 2400) && within(3000, 4900) === real.filter((one) => one.tall && one.x >= 3000).length);
    assert.equal(clumpsAfar(null, 0, 0, flat).spots.length, 0);
    assert.ok(FEWER_M[0] < FEWER_M[1]);
});

test('clouds: the same ones every time, over the horizon, every number sound', () => {
    const clouds = cloudsAround();
    assert.deepEqual(clouds, cloudsAround());
    assert.ok(Object.values(clouds).flat().length > 0 && [...Object.values(clouds)].every((list) => [...list].every(Number.isFinite)));
});

test('blades of grass: around the child, none on ways and houses, tufts at the feet of the trees, leaves from trees with leaves', () => {
    const center = { lat: 48.1517, lon: 11.5923 }, grass = () => [{ layer: 'landcover', class: 'grass' }], trees = [[5, 5, 14, CELLS.oak], [12, -8, 18, CELLS.fir]];
    const { tufts, leaves } = bladesAround(center, frame, grass, trees);
    assert.ok(tufts.length / 4 > 300 && tufts.every(Number.isFinite));
    for (let i = 0; i < tufts.length; i += 4) assert.ok(Math.hypot(tufts[i], tufts[i + 1]) < BLADES_M[1] + 40 && tufts[i + 2] > 0.4 && tufts[i + 2] < 2 && tufts[i + 3] < 5);
    for (let i = 4; i < tufts.length; i += 4) assert.ok(Math.hypot(tufts[i], tufts[i + 1]) >= Math.hypot(tufts[i - 4], tufts[i - 3]) - 1e-3, 'the nearest first: where only a part is drawn it stands all around the child');
    assert.deepEqual([...leaves].slice(0, 3), [5, 5, 14]);
    assert.equal(leaves.length, 4, 'none falls from a fir');
    assert.equal(bladesAround(center, frame, () => [{ layer: 'transportation', class: 'path' }], []).tufts.length, 0);
    assert.equal(bladesAround(center, frame, () => null, []).tufts.length, 0, 'where the map is not there yet');
    assert.deepEqual(bladesAround(center, frame, grass, trees).tufts, tufts);
});
