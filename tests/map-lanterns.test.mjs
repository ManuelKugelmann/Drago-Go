// The lanterns of the 3D map: where they stand, which are shown, how they shine and what they are made of. Made-up places.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PIECE_ZOOM, createLand } from '../src/map/three/land.js';
import { PART, lanternForm } from '../src/map/three/lantern-form.js';
import { APART_M, LANTERNS_AGAIN_M, LANTERNS_M, LONELY, MOST_LANTERNS, glowOf, lanternsAround, lanternsOf } from '../src/map/three/lanterns.js';
import { WAY_M } from '../src/map/three/scale.js';
import { tileAt } from '../src/map/geo.js';
import { createFrame } from '../src/map/tiles/frame.js';

const EDGES = [-800, -800, 800, 800], FAIR = { fog: 0, rain: 0, snow: 0 };
const boxOf = (points) => [Math.min(...points.map(([x]) => x)), Math.min(...points.map(([, y]) => y)), Math.max(...points.map(([x]) => x)), Math.max(...points.map(([, y]) => y))];
const way = (line, type = 'minor', props = {}) => ({ layer: 'transportation', class: type, kind: 'line', parts: [line], box: boxOf(line), props });
const area = (layer, type, x, y, wide, deep, props = {}) => { const ring = [[x, y], [x + wide, y], [x + wide, y + deep], [x, y + deep]]; return { layer, class: type, kind: 'area', parts: [[ring]], box: boxOf(ring), props }; };
const house = (x, y, wide = 10, deep = 10) => area('building', undefined, x, y, wide, deep, { render_height: 6 });
/** Houses along the x axis, on both sides, so far from its middle. */
const houses = (from, to, off = 10) => { const all = []; for (let x = from; x < to; x += 20) all.push(house(x, off), house(x, -off - 10)); return all; };
const among = (things) => (layer, x, y, gap) => things.filter(({ layer: own, box }) => (!layer || own === layer) && x > box[0] - gap && y > box[1] - gap && x < box[2] + gap && y < box[3] + gap);
const found = (things, edges = EDGES, lonely) => lanternsOf(things, among(things), edges, lonely);
const least = (all) => { let far = Infinity; for (const a of all) for (const b of all) if (a !== b) far = Math.min(far, Math.hypot(a.x - b.x, a.y - b.y)); return far; };

test('lanterns: along a street between houses, beside it in turn, facing it', () => {
    const things = [way([[-200, 0], [200, 0]]), ...houses(-200, 200)], all = found(things);
    assert.ok(all.length >= 9 && all.length <= 13, `${all.length} on 400 m`);
    assert.ok(least(all) >= APART_M);
    for (const { x, y, turn } of all) {
        assert.ok(Math.abs(y) >= WAY_M.minor / 2 + 1 && Math.abs(y) < 9, 'at the edge of the way, before the houses');
        assert.ok(Math.sin(turn) * y < -0.9 * Math.abs(y), 'its lamp looks to the way');
        assert.ok(Math.abs(x) < 200);
    }
    const sides = [...all].sort((a, b) => a.x - b.x).map(({ y }) => Math.sign(y));
    assert.ok(sides.every((side, i) => !i || side !== sides[i - 1]), 'left and right in turn');
    assert.deepEqual(found(things), all, 'always the same places');
});

test('lanterns: none where nobody lives, and none along rails, motorways, drives and tunnels', () => {
    const line = [[-200, 0], [200, 0]];
    assert.equal(found([way(line)]).length, 0, 'a street through the fields');
    assert.equal(found([way(line), house(0, 60)]).length, 0, 'the only house is far away');
    assert.ok(found([way(line), house(0, 60)], EDGES, LONELY).length > 0, 'in the hollow world it is near enough');
    for (const type of ['rail', 'motorway', 'trunk', 'service']) assert.equal(found([way(line, type), ...houses(-200, 200, 14)]).length, 0, type);
    assert.equal(found([way(line, 'primary', { brunnel: 'tunnel' }), ...houses(-200, 200)]).length, 0, 'it would stand on the roof of the tunnel');
    assert.equal(found([way(line, 'path'), ...houses(-200, 200, 30)]).length, 0, 'a path behind the gardens');
    assert.ok(found([way(line, 'path'), ...houses(-200, 200, 8)]).length > 4, 'a path between houses');
});

test('lanterns: never on a way that crosses, in a wall or in the water', () => {
    const cross = [-150, -110, -70, -30, 10, 50, 90, 130].map((x) => way([[x, -60], [x, 60]], 'primary')), pond = area('water', 'pond', -60, 1, 50, 8);
    const things = [way([[-200, 0], [200, 0]]), ...cross, pond, house(20, 4, 60, 10), house(-190, -14)], all = found(things);
    assert.ok(all.length > 5);
    for (const { x, y } of all) {
        for (const { parts: [[[at]]] } of cross) assert.ok(Math.abs(x - at) > WAY_M.primary / 2 + 0.9, 'beside the crossing street');
        assert.ok(!(x > -61.2 && x < -8.8 && y > -0.2 && y < 10.2), 'not in the pond');
        assert.ok(!(x > 18.8 && x < 81.2 && y > 2.8 && y < 15.2), 'not in the wall');
    }
});

test('lanterns: before and behind a bridge, not on it; around a square, inside of it', () => {
    const bridge = found([way([[-30, 0], [30, 0]], 'minor', { brunnel: 'bridge' }), house(-60, 10), house(50, 10)]);
    assert.equal(bridge.length, 2);
    assert.ok(bridge.every(({ x }) => Math.abs(x) > 30) && bridge[0].x * bridge[1].x < 0 && bridge[0].y * bridge[1].y < 0, 'one at each end, on opposite sides');
    const square = found([area('transportation', 'path', 0, 0, 60, 60, { subclass: 'pedestrian' }), house(20, 64)]);
    assert.ok(square.length >= 4);
    assert.ok(square.every(({ x, y }) => x > 1 && x < 59 && y > 1 && y < 59));
    assert.ok(square.every(({ x, y, turn }) => Math.cos(turn) * (30 - x) + Math.sin(turn) * (30 - y) > 0), 'the lamp looks into the square');
    assert.equal(found([area('transportation', 'path', 0, 0, 10, 10), house(12, 0)]).length, 0, 'too small');
});

test('lanterns: pieces of the map side by side never have the same one twice', () => {
    const things = [way([[-300, 0], [300, 0]]), ...houses(-300, 300)], whole = found(things), key = ({ x, y }) => `${x.toFixed(2)} ${y.toFixed(2)}`;
    const halves = [...found(things, [-800, -800, 0, 800]), ...found(things, [0, -800, 800, 800])];
    assert.equal(new Set(halves.map(key)).size, halves.length);
    assert.deepEqual(halves.map(key).sort(), whole.map(key).sort());
});

test('lanterns: around the child the nearest first, a limited number, no two too close', () => {
    const all = []; for (let x = -900; x <= 900; x += 20) for (let y = -900; y <= 900; y += 20) all.push({ x, y, turn: 0.5 });
    const spots = lanternsAround(all, 10, 10), shown = Array.from({ length: spots.length / 4 }, (_, i) => ({ x: spots[i * 4], y: spots[i * 4 + 1], own: spots[i * 4 + 3] }));
    assert.equal(shown.length, MOST_LANTERNS);
    const away = shown.map(({ x, y }) => Math.hypot(x - 10, y - 10));
    assert.ok(away.every((one, i) => !i || one >= away[i - 1] - 1e-3) && away.at(-1) <= LANTERNS_M);
    assert.ok(least(shown) >= APART_M);
    assert.ok(shown.every(({ own }) => own >= 0 && own <= 1));
    assert.equal(lanternsAround(all, 5000, 0).length, 0);
    const pair = [{ x: 0, y: 0, turn: 0 }, { x: 6, y: 0, turn: 0 }];
    assert.equal(lanternsAround(pair, -50, 0)[0], lanternsAround(pair, 50, 0)[0], 'of two at the seam of two pieces the same one stays, from wherever one looks');
});

test('lanterns: dark on a clear day, brighter by night, largest and strongest in fog', () => {
    assert.deepEqual([glowOf(0, FAIR).head, glowOf(0, FAIR).halo, glowOf(0, FAIR).cone, glowOf(0, FAIR).pool], [0, 0, 0, 0]);
    const day = glowOf(0, { ...FAIR, fog: 1 }), dusk = glowOf(0.7, FAIR), night = glowOf(1, FAIR), fog = glowOf(1, { ...FAIR, fog: 1 }), rain = glowOf(1, { ...FAIR, fog: 0.25, rain: 0.8 });
    assert.ok(day.head > 0.5 && day.halo > 0 && day.halo < dusk.halo, 'lit by day in fog, but small');
    for (const part of ['halo', 'cone']) assert.ok(dusk[part] < night[part] && night[part] < rain[part] && rain[part] < fog[part], part);
    assert.ok(night.reach < rain.reach && rain.reach < fog.reach);
    for (const one of [day, dusk, night, fog, rain]) for (const part of ['head', 'halo', 'cone', 'pool']) assert.ok(one[part] >= 0 && one[part] <= 1, part);
});

test('lanterns: the form is light, stands in the ground, and its lamp is where the light is', () => {
    for (const hollow of [false, true]) {
        const { corners, indices, lamp } = lanternForm(hollow), count = corners.length / 11, at = (i) => corners.slice(i * 11, i * 11 + 11);
        assert.ok(indices.length / 3 <= 80, `${indices.length / 3} triangles`);
        assert.ok(indices.every((i) => i < count) && corners.every(Number.isFinite));
        const heights = Array.from({ length: count }, (_, i) => at(i)[2]);
        assert.ok(Math.min(...heights) < -0.3 && Math.max(...heights) < 7);
        const glass = Array.from({ length: count }, (_, i) => at(i)).filter((one) => one[9] === PART.glass), middle = (n) => (Math.min(...glass.map((one) => one[n])) + Math.max(...glass.map((one) => one[n]))) / 2;
        assert.ok(Math.abs(middle(0) - lamp[0]) < 0.1 && Math.abs(middle(2) - lamp[1]) < 0.1);
    }
});

test('land: lanterns are sent once for a place, anew when the child has walked on, and taken away with their piece', () => {
    const HERE = { lat: 48, lon: 11 }, frame = createFrame(HERE), sent = [], land = createLand(frame, { counted: true }, (message) => sent.push(message)), at = tileAt(HERE.lat, HERE.lon, PIECE_ZOOM), tile = { x: Math.floor(at.x), y: Math.floor(at.y), z: PIECE_ZOOM };
    const lanterns = () => { while (land.step()); return sent.filter(({ what }) => what === 'lanterns'); };
    land.around(HERE.lat, HERE.lon);
    land.addPiece(tile, [way([[-200, 0], [200, 0]]), ...houses(-200, 200)], []);
    const [first, ...more] = lanterns();
    assert.ok(first.spots.length > 0 && !more.length);
    const north = (metres) => HERE.lat + metres / 111_320;
    land.around(north(LANTERNS_AGAIN_M / 2), HERE.lon);
    assert.equal(lanterns().length, 1);
    land.around(north(LANTERNS_AGAIN_M * 1.5), HERE.lon);
    assert.equal(lanterns().length, 2);
    land.dropPiece(tile);
    assert.equal(lanterns().at(-1).spots.length, 0);
});
