// Woods and villages far behind the built land (src/map/three/far.js).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHURCH, FAR_M, FAR_PARTS, LEAVES, NEEDLES, VILLAGE, farAround, farPiece } from '../src/map/three/far.js';
import { EYE_M } from '../src/map/three/horizon.js';

const square = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const area = (layer, name, ...rings) => ({ layer, class: name, kind: 'area', parts: [rings] });
const place = (name, x, y) => ({ layer: 'place', class: name, kind: 'point', parts: [[x, y]] });
const flat = () => 500;
const listOf = (spots) => Array.from({ length: spots.length / FAR_PARTS }, (_, i) => { const [x, y, z, wide, kind, own] = spots.slice(i * FAR_PARTS); return { x, y, z, wide, kind, own, away: Math.hypot(x, y) }; });
const seen = (things, height = flat, x = 0, y = 0) => listOf(farAround([].concat(things).map(farPiece), height, x, y));

test('far land: woods stand where the map has them, not in their clearings, and the farthest come first', () => {
    const all = seen([[area('landcover', 'wood', square(2000, -1500, 8000, 1500), square(4000, -1000, 7000, 1000)), area('landcover', 'grass', square(-8000, -8000, -2000, 8000))]]);
    assert.ok(all.length > 40, String(all.length));
    // they stand a little beside the middle of their field
    for (const { x, y, kind } of all) assert.ok([LEAVES, NEEDLES].includes(kind) && x > 1800 && x < 8200 && Math.abs(y) < 1700 && !(x > 4200 && x < 6800 && Math.abs(y) < 800), `${x} ${y}`);
    assert.ok(all.every((one, i) => i === 0 || one.away <= all[i - 1].away + 1e-3));
    assert.ok(all.every((one) => one.away >= 1250 - 1 && one.away < FAR_M));
});

test('far land: two pieces of the map that overlap do not cancel each other out', () => {
    const wood = [area('landcover', 'wood', square(2000, -1500, 5000, 1500))];
    assert.equal(seen([wood, wood]).length, seen([wood]).length);
});

test('far land: a village has one church and houses, also where the map has only its name', () => {
    const all = seen([[place('village', 3000, 100), place('suburb', -3000, 0)]]);
    assert.equal(all.filter((one) => one.kind === CHURCH).length, 1);
    assert.equal(all.filter((one) => one.kind === VILLAGE).length, 4);
    assert.ok(all.every((one) => Math.hypot(one.x - 3000, one.y - 100) < 600));
});

test('far land: while the child walks a little, everything stays where it is', () => {
    const things = [[area('landcover', 'wood', square(-9000, -9000, 9000, 9000))]], key = (one) => `${one.x} ${one.y} ${one.kind} ${one.own}`;
    const before = new Set(seen(things).map(key)), after = seen(things, flat, 250, 0).map(key);
    assert.ok(after.filter((one) => before.has(one)).length > 0.9 * after.length);
});

test('far land: on a plain they stand on the ground, a hill lifts them, and what lies behind the hill is hidden', () => {
    const things = [[area('landcover', 'wood', square(2300, -400, 8000, 400))]], plain = seen(things);
    // the ground far away sinks a little behind the curve of the earth
    for (const { z, away } of plain) assert.ok(z < 0.001 && z > -away / 1500, `${z} at ${away}`);
    const hill = (x, y) => (Math.abs(x - 3000) < 500 && Math.abs(y) < 3000 ? 800 : 500), hilly = seen(things, hill);
    assert.ok(hilly.some((one) => one.x > 2600 && one.x < 3400 && one.z > EYE_M));
    assert.ok(!hilly.some((one) => one.x > 4200), 'behind the hill');
    assert.ok(plain.some((one) => one.x > 4200));
});
