// The meshes of the 3D map: areas, ways and houses as plain triangles, worked out without a renderer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import {
    SLOPED, addArea, addHouse, addWay, areaMesh, createBuilder, houseMesh, merge, roofChoice, shade, shadeOf, wayMesh
} from '../src/map/three/mesh.js';

/* ---------- helpers ---------- */

const point = (mesh, i) => [mesh.positions[i * 3], mesh.positions[i * 3 + 1], mesh.positions[i * 3 + 2]];

/** -> [[a, b, c], …] with every corner as [x, y, z] */
function triangles(mesh) {
    const list = [];
    for (let i = 0; i < mesh.indices.length; i += 3) list.push([point(mesh, mesh.indices[i]), point(mesh, mesh.indices[i + 1]), point(mesh, mesh.indices[i + 2])]);
    return list;
}

/** Area seen from above: positive when the triangle runs anticlockwise. */
const plan = ([a, b, c]) => ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;

const planArea = (mesh) => triangles(mesh).reduce((sum, triangle) => sum + plan(triangle), 0);

function normal([a, b, c]) {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const length = Math.hypot(...n) || 1;
    return n.map((x) => x / length);
}

const middle = ([a, b, c]) => [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3];

/** Whether the mesh is sound: every index points at a vertex, no number is missing. */
function sound(mesh) {
    const count = mesh.positions.length / 3;
    assert.equal(mesh.uvs.length, count * 2);
    if (mesh.colors) assert.equal(mesh.colors.length, count * 3);
    assert.equal(mesh.indices.length % 3, 0);
    assert.ok(mesh.indices.every((i) => i < count), 'an index points beyond the vertices');
    for (const list of [mesh.positions, mesh.uvs, mesh.colors ?? []]) assert.ok(list.every(Number.isFinite), 'a number is missing');
}

/** Whether some triangle of the mesh lies over (x, y). */
function covers(list, x, y) {
    return list.some(([a, b, c]) => {
        const e = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
        return e(a, b) >= -1e-4 && e(b, c) >= -1e-4 && e(c, a) >= -1e-4;
    });
}

/** Distance from (x, y) to a line of points. */
function distanceTo(line, x, y) {
    let best = Infinity;
    for (let i = 0; i + 1 < line.length; i++) {
        const [px, py] = line[i], [qx, qy] = line[i + 1];
        const dx = qx - px, dy = qy - py;
        const t = Math.max(0, Math.min(1, ((x - px) * dx + (y - py) * dy) / (dx * dx + dy * dy || 1)));
        best = Math.min(best, Math.hypot(x - px - t * dx, y - py - t * dy));
    }
    return best;
}

/* ---------- builder and merge ---------- */

test('mesh builder: grows as needed and keeps every number', () => {
    const builder = createBuilder({ colors: true });
    for (let i = 0; i < 1000; i++) builder.vertex(i, i * 2, i * 3, i / 10, i / 20, 2, 0.5, 0.25);
    for (let i = 0; i + 2 < 1000; i++) builder.triangle(i, i + 1, i + 2);
    const mesh = builder.mesh();
    sound(mesh);
    assert.equal(mesh.positions.length, 3000);
    assert.deepEqual(point(mesh, 999), [999, 1998, 2997]);
    assert.deepEqual([...mesh.uvs.slice(-2)], [Math.fround(99.9), Math.fround(49.95)]);
    assert.deepEqual([...mesh.colors.slice(-3)], [1, 0.5, 0.25], 'a colour brighter than white is cut to white');
    assert.equal(mesh.indices.length, 998 * 3);
    assert.equal(createBuilder().mesh().colors, undefined);
});

test('mesh merge: counts add up, indices move along, a part without colours is white', () => {
    const meadow = areaMesh([[[0, 0], [10, 0], [10, 10], [0, 10]]]);
    const house = houseMesh([[20, 0], [30, 0], [30, 8], [20, 8]], null, 6, 0, { wall: [0.9, 0.8, 0.7], roof: [0.7, 0.3, 0.2] });
    const all = merge([meadow, areaMesh([[[0, 0], [1, 0]]]), null, house]);
    sound(all);
    assert.equal(all.positions.length, meadow.positions.length + house.positions.length);
    assert.equal(all.indices.length, meadow.indices.length + house.indices.length);
    assert.ok(all.colors.slice(0, 12).every((c) => c === 1));
    assert.deepEqual([...all.colors.slice(12)], [...house.colors]);
    assert.deepEqual([...all.indices.slice(meadow.indices.length)], [...house.indices].map((i) => i + 4));
    assert.ok(Math.abs(planArea(merge([meadow, meadow])) - 200) < 1e-3);
    const none = merge([]);
    assert.equal(none.positions.length + none.indices.length, 0);
    assert.equal(merge([meadow]).colors, undefined);
});

/* ---------- areas ---------- */

test('area: a square is two triangles that face up, uv is the place in metres', () => {
    const mesh = areaMesh([[[0, 0], [10, 0], [10, 10], [0, 10]]], { z: 0.5 });
    sound(mesh);
    assert.equal(mesh.indices.length, 6);
    assert.equal(mesh.positions.length, 12);
    assert.ok(Math.abs(planArea(mesh) - 100) < 1e-4);
    for (const triangle of triangles(mesh)) assert.ok(plan(triangle) > 0);
    for (let i = 0; i < 4; i++) {
        assert.equal(mesh.positions[i * 3 + 2], 0.5);
        assert.deepEqual([mesh.uvs[i * 2], mesh.uvs[i * 2 + 1]], [mesh.positions[i * 3], mesh.positions[i * 3 + 1]]);
    }
    assert.equal(mesh.colors, undefined);
    assert.deepEqual([...areaMesh([[[0, 0], [1, 0], [0, 1]]], { color: [0.2, 0.4, 0.6] }).colors.slice(0, 3)], [0.2, 0.4, 0.6].map(Math.fround));
});

test('area: a hole is cut out, whichever way the outlines run', () => {
    const outer = [[0, 0], [20, 0], [20, 20], [0, 20]], hole = [[5, 5], [15, 5], [15, 15], [5, 15]];
    const turned = (ring) => ring.slice().reverse();
    for (const rings of [[outer, hole], [turned(outer), hole], [outer, turned(hole)], [turned(outer), turned(hole)]]) {
        const mesh = areaMesh(rings);
        sound(mesh);
        assert.ok(Math.abs(planArea(mesh) - 300) < 1e-3, String(planArea(mesh)));
        for (const triangle of triangles(mesh)) assert.ok(plan(triangle) > 0);
        assert.ok(!covers(triangles(mesh), 10, 10), 'the hole is open');
        assert.ok(covers(triangles(mesh), 2, 10));
    }
});

test('area: closed outlines and repeated points are tidied, a line or a point gives nothing', () => {
    const mesh = areaMesh([[[0, 0], [0, 0], [10, 0], [10, 0.001], [10, 10], [0, 10], [0, 0]]]);
    sound(mesh);
    assert.equal(mesh.positions.length, 12);
    assert.ok(Math.abs(planArea(mesh) - 100) < 1e-3);
    for (const rings of [[[[0, 0], [5, 0]]], [[[0, 0], [5, 0], [0, 0]]], [[[3, 3], [3, 3], [3, 3]]], [[]], []]) {
        const empty = areaMesh(rings);
        assert.equal(empty.indices.length, 0);
        assert.equal(empty.positions.length, 0);
    }
    // three points in a row have no area: no triangle, no crash
    assert.equal(areaMesh([[[0, 0], [5, 0], [10, 0]]]).indices.length, 0);
    // a hole that is no hole is left out
    assert.ok(Math.abs(planArea(areaMesh([[[0, 0], [10, 0], [10, 10], [0, 10]], [[4, 4], [5, 5]]])) - 100) < 1e-3);
});

test('area: many areas go into one builder', () => {
    const builder = createBuilder();
    for (let i = 0; i < 50; i++) addArea(builder, [[[i * 20, 0], [i * 20 + 10, 0], [i * 20 + 10, 10], [i * 20, 10]]]);
    const mesh = builder.mesh();
    sound(mesh);
    assert.ok(Math.abs(planArea(mesh) - 5000) < 0.05);
});

/* ---------- ways ---------- */

test('way: a straight way is as large as length times width; round ends add about a circle', () => {
    const butt = wayMesh([[0, 0], [30, 0]], 4, { caps: 'butt' });
    sound(butt);
    assert.equal(butt.indices.length, 6);
    assert.ok(Math.abs(planArea(butt) - 120) < 1e-3);
    const round = wayMesh([[0, 0], [30, 0]], 4);
    sound(round);
    const ends = planArea(round) - 120;
    assert.ok(ends > Math.PI * 4 * 0.96 && ends <= Math.PI * 4, String(ends));
    assert.equal(wayMesh([[0, 0], [30, 0]], 4, { z: 0.2 }).positions[2], Math.fround(0.2));
});

const WAYS = {
    'a right angle': [[0, 0], [20, 0], [20, 15]],
    'a left and a right turn': [[0, 0], [15, 0], [15, 12], [30, 12], [30, -5]],
    'a hairpin': [[0, 0], [20, 0], [0, 1]],
    'there and back': [[0, 0], [20, 0], [0, 0]],
    'a slight bend': [[0, 0], [20, 0], [40, 1.75]],
    'a slight bend the other way': [[0, 0], [20, 0], [40, -1.75]],
    'a loop': [[0, 0], [20, 0], [20, 20], [0, 20], [0, 0]],
    'a round loop': Array.from({ length: 25 }, (_, i) => [Math.cos((i / 24) * 2 * Math.PI) * 15, Math.sin((i / 24) * 2 * Math.PI) * 15]),
    'steps shorter than the way is wide': [[0, 0], [1, 0], [1.2, 0.9], [2, 1], [2.1, 3], [2.2, 3.1], [6, 3.3]]
};

test('way: no gaps at bends, nothing beyond half the width, every triangle faces up', () => {
    const width = 4, h = width / 2;
    for (const [name, line] of Object.entries(WAYS)) {
        const mesh = wayMesh(line, width);
        sound(mesh);
        const list = triangles(mesh);
        for (const triangle of list) assert.ok(plan(triangle) > -1e-4, `${name}: a triangle faces down`);
        for (let i = 0; i < mesh.positions.length; i += 3) {
            const far = distanceTo(line, mesh.positions[i], mesh.positions[i + 1]);
            assert.ok(far <= h * 1.02, `${name}: a point lies ${far.toFixed(3)} m from the line`);
        }
        const xs = line.map((p) => p[0]), ys = line.map((p) => p[1]);
        let looked = 0;
        for (let x = Math.min(...xs) - h; x <= Math.max(...xs) + h; x += 0.23) {
            for (let y = Math.min(...ys) - h; y <= Math.max(...ys) + h; y += 0.23) {
                // a round corner is cut from straight pieces: they keep within 3 % of the half width
                if (distanceTo(line, x, y) > h * 0.97) continue;
                looked++;
                assert.ok(covers(list, x, y), `${name}: a gap at ${x.toFixed(2)}, ${y.toFixed(2)}`);
            }
        }
        assert.ok(looked > 100, name);
    }
});

test('way: a loop has no ends, an open way has two', () => {
    const square = [[0, 0], [20, 0], [20, 20], [0, 20]];
    const loop = wayMesh([...square, [0, 0]], 4), open = wayMesh(square, 4);
    // the loop's fourth side and its two extra corners against the two round ends
    assert.ok(planArea(loop) > planArea(open) + 60);
    assert.ok(!covers(triangles(open), 0, 10) && covers(triangles(loop), 0, 10));
    assert.ok(covers(triangles(open), -1.5, 0) && covers(triangles(open), -1.5, 20), 'round ends reach beyond the last point');
    assert.ok(!covers(triangles(wayMesh(square, 4, { caps: 'butt' })), -0.5, 20));
});

test('way: u runs along the way in metres, v across it from 0 to 1', () => {
    const line = [[0, 0], [20, 0], [20, 15], [40, 16]];
    const length = 20 + 15 + Math.hypot(20, 1);
    const mesh = wayMesh(line, 4, { caps: 'butt' });
    const us = [], vs = [];
    for (let i = 0; i < mesh.uvs.length; i += 2) { us.push(mesh.uvs[i]); vs.push(mesh.uvs[i + 1]); }
    assert.ok(Math.abs(Math.min(...us)) < 1e-6 && Math.abs(Math.max(...us) - length) < 1e-3, `${Math.min(...us)} … ${Math.max(...us)}`);
    assert.ok(vs.every((v) => v >= 0 && v <= 1));
    // the left edge (north of a way that runs east) is v = 0
    assert.deepEqual([mesh.positions[1], mesh.uvs[1]], [2, 0]);
    assert.deepEqual([mesh.positions[4], mesh.uvs[3]], [-2, 1]);
    const round = wayMesh([[0, 0], [30, 0]], 4);
    const beyond = [];
    for (let i = 0; i < round.uvs.length; i += 2) beyond.push(round.uvs[i]);
    assert.ok(Math.abs(Math.min(...beyond) + 2) < 1e-6 && Math.abs(Math.max(...beyond) - 32) < 1e-5, 'a round end carries u on beyond the last point');
    assert.ok(round.uvs.every((value, i) => i % 2 === 0 || (value >= -1e-6 && value <= 1 + 1e-6)));
});

test('way: equal points, repeated points and no width', () => {
    for (const line of [[[5, 5], [5, 5]], [[5, 5]], [], [[1, 1], [1, 1.004], [1, 1]]]) {
        const mesh = wayMesh(line, 4);
        assert.equal(mesh.indices.length, 0);
        assert.equal(mesh.positions.length, 0);
    }
    assert.equal(wayMesh([[0, 0], [10, 0]], 0).indices.length, 0);
    assert.equal(wayMesh([[0, 0], [10, 0]], -3).indices.length, 0);
    const plain = wayMesh([[0, 0], [30, 0]], 4, { caps: 'butt' });
    const stuttering = wayMesh([[0, 0], [0, 0], [30, 0], [30, 0], [30, 0]], 4, { caps: 'butt' });
    assert.deepEqual(stuttering, plain);
    const builder = createBuilder({ colors: true });
    addWay(builder, [[0, 0], [10, 0]], 2, { color: [0.5, 0.5, 0.25] });
    addWay(builder, [[0, 5], [10, 5]], 2);
    const both = builder.mesh();
    sound(both);
    assert.deepEqual([...both.colors.slice(0, 3)], [0.5, 0.5, 0.25]);
    assert.deepEqual([...both.colors.slice(-3)], [1, 1, 1]);
});

/* ---------- houses ---------- */

const COLOURS = { wall: [0.9, 0.85, 0.75], roof: [0.75, 0.35, 0.25] };
const HOUSE = [[0, 0], [10, 0], [10, 8], [0, 8]];
const upright = (triangle) => Math.abs(normal(triangle)[2]) < 1e-4;

test('house: walls face outward, the roof stands on them and faces up, gables face outward', () => {
    for (const ring of [HOUSE, HOUSE.slice().reverse(), [...HOUSE, HOUSE[0]]]) {
        const mesh = houseMesh(ring, null, 6, 0, COLOURS);
        sound(mesh);
        const list = triangles(mesh);
        const sides = list.filter(upright), slopes = list.filter((triangle) => !upright(triangle));
        assert.equal(sides.length, 4 * 2 + 2, 'four walls and two gables');
        for (const triangle of sides) {
            const n = normal(triangle), at = middle(triangle);
            assert.ok(n[0] * (at[0] - 5) + n[1] * (at[1] - 4) > 0, 'a wall or gable faces into the house');
        }
        assert.ok(slopes.length >= 4);
        for (const triangle of slopes) {
            assert.ok(normal(triangle)[2] > 0, 'a roof slope faces down');
            assert.ok(triangle.every((p) => p[2] >= 6 - 1e-5));
        }
        assert.ok(Math.abs(slopes.reduce((sum, triangle) => sum + plan(triangle), 0) - 80) < 1e-3, 'the roof covers the house');
        const top = Math.max(...list.flat().map((p) => p[2]));
        // half of the 8 m at 38 degrees
        assert.ok(Math.abs(top - (6 + 4 * Math.tan((SLOPED.pitch * Math.PI) / 180))) < 1e-4, String(top));
        assert.equal(Math.min(...list.flat().map((p) => p[2])), 0);
    }
});

test('house: colours stay within 0 and 1, a wall is darker at its foot, the lit side is brighter', () => {
    const mesh = houseMesh(HOUSE, null, 6, 0, { wall: [1, 1, 1], roof: [1, 1, 1] });
    assert.ok(mesh.colors.every((c) => c >= 0 && c <= 1));
    // the first wall: two vertices at the foot, two at the top
    assert.ok(mesh.colors[0] < mesh.colors[9] && mesh.colors[3] < mesh.colors[6]);
    assert.ok(Math.abs(mesh.colors[0] / mesh.colors[9] - 0.8) < 1e-6);
    // walls in the order of the outline: south, east, north, west; the light comes from the south-west
    const wall = (i) => mesh.colors[i * 12 + 9];
    assert.ok(wall(0) > wall(2) && wall(3) > wall(1));
    assert.equal(wall(0), Math.fround(shade(0, -1, 0)));
    // a part that stands on another has no dark foot
    const upper = houseMesh(HOUSE, null, 9, 6, { wall: [1, 1, 1], roof: [1, 1, 1] });
    assert.equal(upper.colors[0], upper.colors[9]);
    // wall uv: whole windows of 3 m, never a cut one: three on the 10 m side, three on the 8 m side, two floors
    assert.deepEqual([...mesh.uvs.slice(0, 8)], [0, 0, 9, 0, 9, 6, 0, 6]);
    assert.deepEqual([...mesh.uvs.slice(8, 12)], [9, 0, 18, 0]);
    // what stands on another part has no doors: it starts at the first floor
    assert.equal(upper.uvs[1], 3);
});

test('house: a courtyard gets walls that face into the yard and a lid with the hole, flat or sloped', () => {
    const outer = [[0, 0], [12, 0], [12, 12], [0, 12]], yard = [[4, 4], [8, 4], [8, 8], [4, 8]];
    for (const hole of [yard, yard.slice().reverse()]) {
        const mesh = houseMesh(outer, [hole], 7, 0, COLOURS, 'flat');
        sound(mesh);
        const list = triangles(mesh);
        const lid = list.filter((triangle) => !upright(triangle));
        assert.ok(lid.every((triangle) => triangle.every((p) => p[2] === 7) && plan(triangle) > 0));
        assert.ok(Math.abs(lid.reduce((sum, triangle) => sum + plan(triangle), 0) - (144 - 16)) < 1e-3);
        const sides = list.filter(upright);
        assert.equal(sides.length, 16);
        for (const triangle of sides) {
            const n = normal(triangle), at = middle(triangle);
            const inYard = at[0] > 3 && at[0] < 9 && at[1] > 3 && at[1] < 9;
            const outward = n[0] * (at[0] - 6) + n[1] * (at[1] - 6);
            assert.ok(inYard ? outward < 0 : outward > 0);
        }
        const roof = houseMesh(outer, [hole], 7, 0, COLOURS, 'hipped'), slopes = triangles(roof).filter((triangle) => !upright(triangle));
        sound(roof);
        assert.ok(slopes.every((triangle) => plan(triangle) > 0 && triangle.every((p) => p[2] >= 7)));
        assert.ok(Math.abs(slopes.reduce((sum, triangle) => sum + plan(triangle), 0) - (144 - 16)) < 1e-3, 'the yard stays open');
        assert.ok(Math.abs(Math.max(...slopes.flat().map((p) => p[2])) - 7 - 2 * Math.tan((38 * Math.PI) / 180)) < 1e-3, 'the ridge is in the middle of the wing');
    }
});

test('house: towers, huts, halls, parts on other parts and flat kinds get a flat lid', () => {
    const lidOnly = (mesh, z, area) => {
        sound(mesh);
        const list = triangles(mesh).filter((triangle) => !upright(triangle));
        assert.ok(list.length > 0);
        assert.ok(list.every((triangle) => triangle.every((p) => p[2] === z) && plan(triangle) > 0));
        assert.ok(Math.abs(list.reduce((sum, triangle) => sum + plan(triangle), 0) - area) < 1e-3);
        assert.equal(Math.max(...mesh.positions.filter((_, i) => i % 3 === 2)), z);
    };
    lidOnly(houseMesh(HOUSE, null, 20, 0, COLOURS), 20, 80);
    lidOnly(houseMesh([[0, 0], [2, 0], [2, 2], [0, 2]], null, 2.5, 0, COLOURS), 2.5, 4);
    lidOnly(houseMesh([[0, 0], [40, 0], [40, 30], [0, 30]], null, 6, 0, COLOURS), 6, 1200);
    lidOnly(houseMesh([[0, 0], [40, 0], [40, 20], [0, 20]], null, 8, 0, { ...COLOURS, modern: true }), 8, 800);
    lidOnly(houseMesh(HOUSE, null, 6, 0, COLOURS, 'flat'), 6, 80);
    const upper = houseMesh(HOUSE, null, 9, 6, COLOURS);
    lidOnly(upper, 9, 80);
    assert.equal(Math.min(...upper.positions.filter((_, i) => i % 3 === 2)), 6);
    // the lid takes the wall colour, or its own
    const light = shade(0, 0, 1);
    assert.deepEqual([...houseMesh(HOUSE, null, 20, 0, COLOURS).colors.slice(-3)], COLOURS.wall.map((c) => Math.fround(c * light)));
    assert.deepEqual([...houseMesh(HOUSE, null, 20, 0, { ...COLOURS, top: [0.5, 0.5, 0.5] }).colors.slice(-3)], [0.5, 0.5, 0.5].map((c) => Math.fround(c * light)));
});

test('house: no height gives a lid on the ground; a point, a line and a sliver give nothing', () => {
    const flat = houseMesh(HOUSE, null, 0, 0, COLOURS);
    sound(flat);
    assert.equal(flat.indices.length, 6);
    assert.ok(flat.positions.every((value, i) => i % 3 !== 2 || value === 0));
    for (const ring of [[], [[1, 1]], [[1, 1], [1, 1], [1, 1]], [[0, 0], [5, 0], [0, 0]], [[0, 0], [5, 0], [10, 0]], [[0, 0], [5, 0], [5, 0.001]]]) {
        assert.equal(houseMesh(ring, null, 6, 0, COLOURS).indices.length, 0, JSON.stringify(ring));
    }
    // a hole that is none does not take the roof away
    assert.ok(Math.max(...houseMesh(HOUSE, [[[2, 2], [3, 3]]], 6, 0, COLOURS).positions.filter((_, i) => i % 3 === 2)) > 6);
});

test('house: an L-shaped house and a hipped roof', () => {
    const ring = [[0, 0], [12, 0], [12, 6], [6, 6], [6, 14], [0, 14], [0, 0]];
    for (const kind of ['gabled', 'hipped']) {
        const mesh = houseMesh(ring, null, 6, 0, COLOURS, kind);
        sound(mesh);
        const list = triangles(mesh);
        const slopes = list.filter((triangle) => !upright(triangle));
        assert.ok(slopes.every((triangle) => normal(triangle)[2] > 0));
        const gables = list.filter((triangle) => upright(triangle) && triangle.some((p) => p[2] > 6 + 1e-3));
        assert.equal(gables.length, kind === 'gabled' ? 2 : 0);
        for (const triangle of gables) {
            const n = normal(triangle), at = middle(triangle);
            // the two ends of the L: the east end at x = 12 and the north end at y = 14
            assert.ok(at[0] > 11 ? n[0] > 0.99 : n[1] > 0.99, JSON.stringify(n));
        }
        assert.ok(Math.abs(slopes.reduce((sum, triangle) => sum + plan(triangle), 0) - (12 * 6 + 6 * 8)) < 1e-2);
    }
});

test('house: a street of houses goes into one builder; the roof of a house comes from its own number', () => {
    const builder = createBuilder({ colors: true });
    const tones = [[0.7, 0.3, 0.2], [0.5, 0.5, 0.55], [0.6, 0.4, 0.3]];
    let gabled = 0;
    for (let i = 0; i < 200; i++) {
        const { kind, tone } = roofChoice(i * 7919, tones);
        gabled += kind === 'gabled';
        assert.ok(tones.includes(tone));
        addHouse(builder, HOUSE.map(([x, y]) => [x + i * 15, y]), null, 6, 0, { wall: COLOURS.wall, roof: tone }, kind);
    }
    assert.ok(gabled > 120 && gabled < 160, String(gabled));
    const mesh = builder.mesh();
    sound(mesh);
    assert.ok(mesh.indices.length / 3 >= 200 * 12);
    assert.deepEqual(roofChoice(69, tones), { kind: 'gabled', tone: tones[0] });
    assert.deepEqual(roofChoice(70 + 256 * 4, tones), { kind: 'hipped', tone: tones[1] });
});

/* ---------- light and purity ---------- */

test('light: from the south-west and above; a roof is lit by its tilt, whichever way it is wound', () => {
    assert.ok(shade(0, -1, 0) > shade(0, 1, 0) && shade(-1, 0, 0) > shade(1, 0, 0) && shade(0, 0, 1) > shade(0, -1, 0));
    assert.equal(shade(0, 0, -1), shade(1, 0, 0), 'what the light does not reach is not black');
    const south = [[0, 0, 0], [10, 0, 0], [0, 4, 4]], north = [[0, 0, 4], [10, 0, 4], [0, 4, 0]];
    assert.ok(shadeOf(south) > shadeOf(north));
    assert.equal(shadeOf(south), shadeOf([south[0], south[2], south[1]]));
});

test('mesh modules: no renderer, no page, no chance, no clock', () => {
    const folder = new URL('../src/map/three/', import.meta.url);
    const files = readdirSync(folder).filter((name) => name.endsWith('.js'));
    assert.ok(files.length >= 7);
    for (const name of files) {
        const source = readFileSync(new URL(name, folder), 'utf8');
        assert.ok(!/from 'three|\bdocument\b|\bwindow\b|Math\.random|Date\.now|performance\./.test(source), name);
    }
});
