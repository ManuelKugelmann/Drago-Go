import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { test } from 'node:test';
import { STAGE } from '../src/data/meetings.js';
import { hangRelief, reliefMesh, unpackLayer } from '../src/scene3d/relief.js';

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

test('every place in depth has its two pictures and numbers that fit', () => {
    const folder = new URL('../public/art/deep/', import.meta.url), places = readdirSync(folder).filter((name) => name.endsWith('.json')).map((name) => name.slice(0, -5));
    assert.ok(places.length > 0);
    for (const place of places) {
        const relief = JSON.parse(readFileSync(new URL(`${place}.json`, folder), 'utf8'));
        assert.ok(relief.horizon > 0.2 && relief.horizon < 0.8 && relief.slope > 0.5, place);
        for (const layer of ['near', 'behind']) {
            assert.equal(unpackLayer(relief[layer]).length, (relief.columns + 1) * (relief.rows + 1), `${place} ${layer}`);
            assert.ok(existsSync(new URL(`${place}-${layer}.webp`, folder)), `${place} ${layer}`);
        }
        assert.ok(unpackLayer(relief.behind).every((n) => n > 0), `${place}: the layer behind has no holes`);
    }
});
