import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BOXES } from '../src/data/dragonArt.js';
import { POINTS } from '../src/data/dragonPoints.js';
import { WING_SHAPES, WINGS } from '../src/data/dragonWears.js';
import { swell } from '../src/dragons/painted/body.js';
import { axisOf, foldedOf, shaped, wingPlaces, wingShapeOf, wingShift, wingsOf } from '../src/dragons/painted/wings.js';

const VIEWS = ['front', 'halfBack', 'back'], range = (from, to, by) => Array.from({ length: Math.round((to - from) / by) + 1 }, (_, i) => from + i * by);

test('without other wings nothing moves, an unknown name counts as none', () => {
    for (const look of [undefined, null, {}, { wings: 'toString' }, { wings: 'gone' }]) assert.equal(wingsOf(look), 1);
    assert.deepEqual(wingPlaces('sit', POINTS.frostling.sit, 1), []);
    for (const view of VIEWS) assert.deepEqual(wingShift([0.4, 0.6], view, 1), [0, 0]);
});

test('a wing of another shape grows from the same root, is longer or shorter along its way to the tip and wider or narrower across it', () => {
    for (const look of [undefined, null, {}, { wingShape: 'toString' }]) assert.deepEqual(wingShapeOf(look), { long: 1, wide: 1 });
    const root = [300, 200], points = [root, [180, 40], [250, 230], [200, 180]], axis = axisOf(points, root), from = ([x, y]) => [x - root[0], y - root[1]], along = (p) => from(p)[0] * axis[0] + from(p)[1] * axis[1], across = (p) => from(p)[1] * axis[0] - from(p)[0] * axis[1];
    assert.ok(Math.abs(Math.hypot(...axis) - 1) < 1e-9 && Math.abs(along([180, 40]) - 200) < 1e-9);
    for (const shape of [...Object.values(WING_SHAPES), wingShapeOf(null)]) for (const point of points) {
        const there = shaped(point, root, axis, shape);
        assert.ok(Math.abs(along(there) - along(point) * shape.long) < 1e-9 && Math.abs(across(there) - across(point) * shape.wide) < 1e-9);
    }
});

test('narrow wings are flatter from the front and from behind, as wide as painted, and folded a little smaller', () => {
    const { wide } = WING_SHAPES.narrow, tall = (flat) => { const [top, bottom] = [0.8, 0.5].map((y) => y + wingShift([0.45, y], 'front', 1, 1, flat)[1]); return top - bottom; };
    assert.ok(tall(wide) < 0.75 * tall(1) && tall(wide) > 0.5 * tall(1));
    for (const view of VIEWS) assert.equal(Math.abs(wingShift([0.45, 0.6], view, 1, 1, wide)[0]), 0);
    assert.ok(foldedOf(WING_SHAPES.narrow) < 1 && foldedOf(WING_SHAPES.narrow) > 0.8);
});

test('sitting, hungry and asleep a wing of every species grows or shrinks in its place', () => {
    for (const species of Object.keys(BOXES)) for (const cell of ['sit', 'hungry']) {
        const { wingTop, wingTip } = POINTS[species][cell], long = (size) => { const [a, b] = [wingTop, wingTip].map((at) => swell(at, wingPlaces(cell, POINTS[species][cell], size))); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
        assert.ok(long(WINGS.large) > 1.1 * long(1) && long(WINGS.small) < 0.9 * long(1), `${species} ${cell}`);
    }
    for (const species of Object.keys(BOXES)) assert.equal(wingPlaces('sleep', POINTS[species].sleep, WINGS.large).length, 1);
});

test('from the front and from behind large wings get taller, not wider: painted ones reach almost to the edge; the picture does not fold', () => {
    for (const view of VIEWS) for (const [size, narrowed] of [[WINGS.large, 1], [WINGS.small, 1], [1, 0.84], [WINGS.large, 0.84]]) for (const y of range(0, 1.2, 0.02)) {
        const slack = y > 0.82 ? 0.02 : 0; // beside the head nothing is painted where it folds a little
        const places = range(-0.6, 0.6, 0.02), row = places.map((x) => x + wingShift([x, y], view, size, narrowed)[0]);
        row.forEach((x, i) => assert.ok(Math.abs(x) <= Math.abs(places[i]) + 1e-9 && (!i || x > row[i - 1] - slack), `${view} ${size} ${y} ${x}`));
    }
    const tall = (size) => { const [top, bottom] = [0.8, 0.5].map((y) => y + wingShift([0.45, y], 'front', size)[1]); return top - bottom; };
    assert.ok(tall(WINGS.large) > 1.25 * tall(1) && tall(WINGS.small) < 0.8 * tall(1));
});

test('from the front and from behind face, belly, hands and feet stay where they are', () => {
    for (const view of VIEWS) for (const size of Object.values(WINGS)) for (const [x, y] of [[0, 0.8], [0.08, 0.95], [0.2, 0.9], [0, 0.4], [0.17, 0.42], [-0.17, 0.42], [0.15, 0.05]]) {
        assert.ok(Math.hypot(...wingShift([x, y], view, size)) < 0.012, `${view} ${size} ${x} ${y}`);
    }
});
