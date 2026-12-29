import assert from 'node:assert/strict';
import { HOLLOW } from '../src/data/hollow.js';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { test } from 'node:test';
import { STAGE } from '../src/data/meetings.js';
import { hangRelief, reliefMesh, reliefSpots, seenRow, unpackLayer } from '../src/scene3d/relief.js';

const eye = STAGE.eye, close = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) < by, `${a} is not ${b}`);
const COLUMNS = 4, ROWS = 10, flat = { horizon: 0.5, slope: 2, columns: COLUMNS, rows: ROWS };
/** A painting of nothing but floor: nearness grows evenly from the horizon down. */
const floorOnly = (more = {}) => Array.from({ length: (COLUMNS + 1) * (ROWS + 1) }, (_, i) => Math.max(1, 255 * 2 * (Math.floor(i / (COLUMNS + 1)) / ROWS - 0.5)) * (more.by ?? 1));
const points = ({ positions }) => Array.from({ length: positions.length / 3 }, (_, i) => positions.slice(i * 3, i * 3 + 3));

test('a painted floor lies in the plane y = 0', () => {
    const hung = hangRelief(flat, { eye, top: 5, bottom: -2.2, aspect: 0.57 }), low = points(reliefMesh(flat, floorOnly(), hung, eye)).filter(([, y]) => y < 1);
    assert.ok(low.length > 50);
    for (const [, y] of low) close(y, 0, 1e-6);
});

test('seen from where the eye rests, every point lies where it was painted, however near it is', () => {
    const hung = hangRelief(flat, { eye, top: 5, bottom: -2.2, aspect: 0.57 });
    // where a point is seen in the plane z = 0
    const seen = ([x, y, z]) => { const share = eye[2] / (eye[2] - z); return [eye[0] + (x - eye[0]) * share, eye[1] + (y - eye[1]) * share]; };
    const one = points(reliefMesh(flat, floorOnly(), hung, eye)), other = points(reliefMesh(flat, floorOnly({ by: 0.4 }), hung, eye));
    one.forEach((point, i) => { const [a, b] = [seen(point), seen(other[i])]; close(a[0], b[0], 1e-5); close(a[1], b[1], 1e-5); });
});

test('the painting reaches from the top down to the lowest place that is seen', () => {
    const { high, low, wide } = hangRelief(flat, { eye, top: 5, bottom: -2.2, aspect: 0.5 });
    close(eye[1] + 0.5 * high, 5);
    close(eye[1] - 0.5 * high * low, -2.2);
    close(wide, high / 2);
    close(hangRelief(flat, { eye, top: 5, bottom: 1, aspect: 0.5 }).low, 1); // never pressed together
});

test('where the window sees farther down, only the ground in front is drawn out to there, and it stays in its plane', () => {
    const usual = hangRelief(flat, { eye, top: 5, bottom: -2.2, aspect: 0.5 }), far = hangRelief(flat, { eye, top: 5, bottom: -2.2, reach: -4, aspect: 0.5 });
    assert.deepEqual({ ...far, ends: 0 }, { ...usual, ends: 0 });
    close(usual.ends, 1);
    const seen = ([, y, z]) => eye[1] + ((y - eye[1]) * eye[2]) / (eye[2] - z), was = reliefMesh(flat, floorOnly(), usual, eye), is = reliefMesh(flat, floorOnly(), far, eye);
    close(Math.min(...points(is).map(seen)), -4, 1e-5);
    for (const [, y] of points(is).filter(([, y]) => y < 1)) close(y, 0, 1e-6);
    // nothing of the painting is seen twice, and what is farther back stays where it was
    assert.deepEqual(is.uvs, was.uvs);
    points(is).forEach((point, i) => { if (is.uvs[i * 2 + 1] <= 0.6) assert.deepEqual(point, points(was)[i]); });
    for (let v = 0, before = -1; v <= 1; v += 0.05) { const now = seenRow(v, 1.6); assert.ok(now > before); before = now; }
});

test('a layer with holes has triangles only where there is something', () => {
    const near = floorOnly().map((n, i) => (i === 0 ? 200 : 0)), hung = hangRelief(flat, { eye, top: 5, bottom: -2.2, aspect: 0.5 });
    const { positions, uvs } = reliefMesh(flat, near, hung, eye, { holes: true, sides: 0.3 });
    assert.equal(positions.length / 3, uvs.length / 2);
    assert.equal(positions.length / 9, 4); // the corner's square and its mirror image beside it, two triangles each
});

test('a layer with holes is painted from far to near, whatever stands where in the painting', () => {
    const near = floorOnly().map((n, i) => 60 + ((i * 37) % 150)), hung = hangRelief(flat, { eye, top: 5, bottom: -2.2, aspect: 0.5 });
    const { positions } = reliefMesh(flat, near, hung, eye, { holes: true, sides: 0.3 }), depth = [];
    for (let i = 0; i < positions.length; i += 18) depth.push(Math.max(...[2, 5, 8, 11, 14, 17].map((z) => positions[i + z])));
    assert.ok(depth.length > 10 && new Set(depth).size > 5);
    assert.deepEqual(depth, [...depth].sort((a, b) => a - b));
});

test('the net is the same as when every corner of every piece is worked out by itself', () => {
    const mirrored = (i, count) => { const j = ((i % (2 * count)) + 2 * count) % (2 * count); return j > count ? 2 * count - j : j; };
    // the plain way: slow, and easy to read
    function plain({ horizon, slope, columns, rows }, near, { wide, high, low }, { holes = false, sides = 0 }) {
        const extra = Math.ceil(columns * sides), pieces = [], perUnit = (high * low) / (slope * eye[1] * eye[2]);
        const nearAt = (c, r) => near[r * (columns + 1) + mirrored(c, columns)] / 255;
        function point(c, r) {
            const v = r / rows, n = nearAt(c, r), distance = Math.min(70, 1 / Math.max(1e-4, n * perUnit)), share = distance / eye[2];
            return [eye[0] + (((c / columns - 0.5) * wide) - eye[0]) * share, eye[1] + (horizon - v) * high * (v > horizon ? low : 1) * share, eye[2] - distance];
        }
        for (let r = 0; r < rows; r++) for (let c = -extra; c < columns + extra; c++) {
            const corners = [[c, r], [c, r + 1], [c + 1, r], [c + 1, r], [c, r + 1], [c + 1, r + 1]];
            if (holes && corners.every(([x, y]) => !nearAt(x, y))) continue;
            pieces.push(corners.map(([x, y]) => ({ at: point(x, y), uv: [mirrored(x, columns) / columns, y / rows] })));
        }
        const depthOf = (corners) => Math.max(...corners.map(({ at }) => at[2]));
        if (holes) pieces.sort((a, b) => depthOf(a) - depthOf(b));
        return { positions: pieces.flat().flatMap(({ at }) => at), uvs: pieces.flat().flatMap(({ uv }) => uv) };
    }
    // number for number, as exactly as the graphics card takes them
    const same = (made, wanted) => { assert.equal(made.length, wanted.length); for (let i = 0; i < wanted.length; i++) if (made[i] !== Math.fround(wanted[i])) assert.fail(`number ${i}: ${made[i]} is not ${wanted[i]}`); };
    const hung = hangRelief(flat, { eye, top: 5, bottom: -2.2, aspect: 0.5 });
    const layers = [floorOnly(), floorOnly().map((n, i) => (i % 7 < 3 ? 0 : 40 + ((i * 53) % 200)))];
    for (const near of layers) for (const how of [{}, { sides: 0.3 }, { holes: true, sides: 0.6 }]) {
        const made = reliefMesh(flat, near, hung, eye, how), wanted = plain(flat, near, hung, how);
        same(made.positions, wanted.positions);
        same(made.uvs, wanted.uvs);
    }
    // and a real place, both of its layers, hung as a meeting hangs it
    const numbers = JSON.parse(readFileSync(new URL('../public/art/deep/meadow.json', import.meta.url), 'utf8'));
    const real = hangRelief(numbers, { eye, top: STAGE.tallest, bottom: STAGE.lowest, aspect: numbers.columns / numbers.rows, least: 6.6 });
    for (const [layer, how] of [['behind', { sides: 0.4 }], ['near', { sides: 0.4, holes: true }]]) {
        const near = unpackLayer(numbers[layer]), made = reliefMesh(numbers, near, real, eye, how), wanted = plain(numbers, near, real, how);
        assert.ok(made.positions.length > 9000);
        same(made.positions, wanted.positions);
        same(made.uvs, wanted.uvs);
    }
});

test('every place in depth has its pictures and numbers that fit', () => {
    const folder = new URL('../public/art/deep/', import.meta.url), places = readdirSync(folder).filter((name) => name.endsWith('.json') && name !== `${HOLLOW.picture}.json` && name !== 'island.json' && !name.startsWith('place-')).map((name) => name.slice(0, -5));
    assert.ok(places.length > 0);
    for (const place of places) {
        const relief = JSON.parse(readFileSync(new URL(`${place}.json`, folder), 'utf8'));
        assert.ok(relief.horizon > 0.2 && relief.horizon < 0.8 && relief.slope > 0.5, place);
        assert.equal(existsSync(new URL(`${place}-near.webp`, folder)), relief.near !== null, `${place}: only where something stands near is there a layer for it`);
        for (const layer of relief.near ? ['near', 'behind'] : ['behind']) {
            assert.equal(unpackLayer(relief[layer]).length, (relief.columns + 1) * (relief.rows + 1), `${place} ${layer}`);
            assert.ok(existsSync(new URL(`${place}-${layer}.webp`, folder)), `${place} ${layer}`);
        }
        assert.ok(unpackLayer(relief.behind).every((n) => n > 0), `${place}: the layer behind has no holes`);
    }
});

test('a spot of a hung painting is where its net is, and as far as what is painted there', () => {
    const eye = [0, 1.75, 8], flat = { horizon: 0.5, slope: 2, columns: 4, rows: 8 }, hung = hangRelief(flat, { eye, top: 5, bottom: -2.2, reach: -3.4, aspect: 0.5 });
    const near = new Uint8Array(5 * 9).map((_, i) => 40 + ((i * 53) % 180)), mesh = reliefMesh(flat, near, hung, eye), spots = reliefSpots(flat, [near], hung, eye);
    for (let n = 0; n < mesh.uvs.length / 2; n += 7) {
        const u = mesh.uvs[n * 2], v = mesh.uvs[n * 2 + 1], knot = [mesh.positions[n * 3], mesh.positions[n * 3 + 1], mesh.positions[n * 3 + 2]];
        const far = spots.depth(u, v), point = spots.pointAt(u, v, far);
        assert.ok(Math.abs(far - (eye[2] - knot[2])) < 1e-4, `depth ${far} against ${eye[2] - knot[2]}`);
        for (const i of [0, 1, 2]) assert.ok(Math.abs(point[i] - knot[i]) < 1e-3, `at ${u}, ${v}: ${point} against ${knot}`);
    }
    // nearer along the same line of sight: seen at the same place of the window
    const a = spots.pointAt(0.3, 0.7, 4), b = spots.pointAt(0.3, 0.7, 12), inWindow = ([x, y, z]) => [x * 8 / (8 - z), 1.75 + (y - 1.75) * 8 / (8 - z)];
    assert.ok(Math.abs(inWindow(a)[0] - inWindow(b)[0]) < 1e-9 && Math.abs(inWindow(a)[1] - inWindow(b)[1]) < 1e-9);
    // of two layers the nearer counts; where a layer has nothing, the other
    const hole = new Uint8Array(5 * 9);
    assert.equal(reliefSpots(flat, [near, hole], hung, eye).depth(0.5, 0.5), spots.depth(0.5, 0.5));
    assert.ok(reliefSpots(flat, [near, near.map((n) => n + 20)], hung, eye).depth(0.5, 0.5) < spots.depth(0.5, 0.5));
});
test('a wing hangs beside the painting it carries on, in the same plane, and goes on past its outer end only', () => {
    const hung = hangRelief(flat, { eye, top: 5, bottom: -2.2, aspect: 0.5 }), half = hung.wide / 2;
    const xs = (options) => points(reliefMesh(flat, floorOnly(), hung, eye, options)).map(([x, , z]) => eye[0] + ((x - eye[0]) * eye[2]) / (eye[2] - z)), reach = (options) => { const all = xs(options); return [Math.min(...all), Math.max(...all)]; };
    const [left, right] = reach({ from: -0.5, to: 0.25 });
    close(left, -half * 2, 1e-5); close(right, -half * 0.5, 1e-5);
    const [far, same] = reach({ from: -0.5, to: 0.25, sides: [1, 0] });
    close(far, -half * 3.5, 1e-5); close(same, right, 1e-5);
    for (const [, y] of points(reliefMesh(flat, floorOnly(), hung, eye, { from: -0.5, to: 0.25 })).filter(([, y]) => y < 1)) close(y, 0, 1e-6);
});

test('the wings of a painted place reach past its edges and lie before what is under them', () => {
    let found = 0;
    for (const file of readdirSync(new URL('../public/art/deep/', import.meta.url)).filter((name) => name.endsWith('.json'))) {
        const { wings, rows, columns, behind } = JSON.parse(readFileSync(new URL(`../public/art/deep/${file}`, import.meta.url), 'utf8'));
        if (!wings) continue;
        const middle = unpackLayer(behind);
        for (const [side, { from, to, columns: own, near }] of Object.entries(wings)) {
            found += 1;
            const layer = unpackLayer(near), name = file.replace('.json', '');
            assert.equal(layer.length, (own + 1) * (rows + 1), file);
            assert.ok(side === 'left' ? from < 0 && to > 0 && to < 0.3 : to > 1 && from < 1 && from > 0.7, `${file}: ${side}`);
            for (const picture of [`${name}-${side}.webp`, `${name}-${side}-shape.webp`]) assert.ok(existsSync(new URL(`../public/art/deep/${picture}`, import.meta.url)), picture);
            for (let r = 0; r <= rows; r++) for (let c = 0; c <= own; c++) {
                const number = layer[r * (own + 1) + c], share = from + (c / own) * (to - from);
                if (number && share > 0.01 && share < 0.99) assert.ok(number >= middle[r * (columns + 1) + Math.round(share * columns)] - 12, `${file}: ${side} at ${share.toFixed(2)}, ${r}`);
            }
        }
    }
    assert.ok(found >= 4);
});
