// What stands on flat roofs: on the roof, not over its edge, not in the yard, the same every time.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBuilder } from '../src/map/three/builder.js';
import { inside } from '../src/map/three/rings.js';
import { beamEnds, furnishRoof } from '../src/map/three/roof-life.js';

const LOOK = { wall: [0.9, 0.8, 0.7], facade: 9, trim: 0, floor: { surface: 21, color: [0.8, 0.75, 0.6] } }, LID = 9;
const outline = [[0, 0], [60, 0], [60, 40], [0, 40]], yard = [[20, 12], [20, 28], [40, 28], [40, 12]];
const build = (act) => { const builder = createBuilder({ colors: true, surfaces: true, marks: true }); act(builder); return builder.mesh(); };
const points = (mesh) => Array.from({ length: mesh.positions.length / 3 }, (_, i) => mesh.positions.slice(i * 3, i * 3 + 3));
const furnished = (pick, more = {}) => build((builder) => furnishRoof(builder, [outline, yard], LID, [1, 0], pick, { ...LOOK, ...more }));

test('things stand on the roof, inside its edge', () => {
    for (const pick of [1, 77, 4711, 90210]) {
        const all = points(furnished(pick, { hall: pick % 2 === 0 }));
        assert.ok(all.length > 100, `${pick}: ${all.length}`);
        for (const [x, y, z] of all) {
            assert.ok(inside(x, y, outline), `${pick}: ${x}, ${y}`);
            assert.ok(z >= LID - 0.2 && z < LID + 4, `height ${z}`);
        }
    }
});

test('the same house looks the same every time, another one different', () => {
    assert.deepEqual(furnished(5).positions, furnished(5).positions);
    assert.notDeepEqual(furnished(5).positions, furnished(6).positions);
});

test('one roof carries several kinds of things, and no two neighbours are the same', () => {
    const kindsOf = (pick, hall) => { const seen = []; furnishRoof(createBuilder({ colors: true, surfaces: true, marks: true }), [outline, yard], LID, [1, 0], pick, { ...LOOK, hall, seen }); return seen; };
    for (const pick of [1, 77, 4711, 90210]) {
        const seen = kindsOf(pick, false);
        assert.ok(new Set(seen.map(({ kind }) => kind)).size >= 6, `${pick}: ${seen.map(({ kind }) => kind)}`);
        for (const one of seen) for (const other of seen) if (one !== other && one.kind === other.kind) assert.ok(Math.hypot(one.at[0] - other.at[0], one.at[1] - other.at[1]) > 10, `${pick}: ${one.kind}`);
    }
    assert.ok(kindsOf(3, true).some(({ kind }) => kind === 'skylight'));
});

test('nothing stands where a tower is, and a small roof stays empty', () => {
    const tower = { at: [10, 6], room: 6 };
    for (const [x, y] of points(furnished(3, { busy: [tower] }))) assert.ok(Math.hypot(x - 10, y - 6) > tower.room - 0.5);
    assert.equal(build((builder) => furnishRoof(builder, [[[0, 0], [6, 0], [6, 6], [0, 6]]], LID, [1, 0], 3, LOOK)).positions.length, 0);
});

test('beam ends stick out of the walls below the edge, not too many of them', () => {
    const all = points(build((builder) => beamEnds(builder, outline, LID, 3)));
    assert.ok(all.length > 0 && all.every(([,, z]) => z < LID && z > LID - 1.2));
    assert.ok(all.some(([x, y]) => !inside(x, y, outline)));
    const long = build((builder) => beamEnds(builder, [[0, 0], [900, 0], [900, 900], [0, 900]], LID, 3));
    assert.ok(long.positions.length / 3 <= 60 * 20);
});
