// The heights of the 3D map: one net for all that stands on the land, and the ground cut along it. Made-up hills.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { tileAt } from '../src/map/geo.js';
import { createBuilder } from '../src/map/three/builder.js';
import { addArea } from '../src/map/three/area.js';
import { eyeOf, overLand } from '../src/map/three/eye.js';
import { blurred, hillshade } from '../src/map/three/hillshade.js';
import { HEIGHT_PX, HEIGHT_ZOOM, NET_M, NET_SIDE, createHeights, createRelief, heightsOf, hitLand, SHADE_SIDE } from '../src/map/three/relief.js';
import { PER_STRIP, STRIPS } from '../src/map/three/borders.js';
import { curved, junctionsOf } from '../src/map/three/bends.js';
import { BEGINS_M, groundOf } from '../src/map/three/ground.js';
import { WAY_M } from '../src/map/three/scale.js';
import { CURRENT, CURRENT_STEPS, NOWHERE, SQUARE_M, WAY_STEPS, cutSquare, squaresOf } from '../src/map/three/squares.js';
import { SURFACE } from '../src/map/three/surfaces.js';
import { createFrame } from '../src/map/tiles/frame.js';

const HERE = { lat: 48, lon: 11 };
const frame = createFrame(HERE);
const own = (() => { const at = tileAt(HERE.lat, HERE.lon, HEIGHT_ZOOM); return { x: Math.floor(at.x), y: Math.floor(at.y) }; })();
const { left, size } = frame.ofTile(own.x, own.y, HEIGHT_ZOOM);
/** Heights over a tile, from a function of metres. */
const tileOf = (tile, of) => {
    const corner = frame.ofTile(tile.x, tile.y, HEIGHT_ZOOM), step = size / HEIGHT_PX;
    return Float32Array.from({ length: HEIGHT_PX ** 2 }, (_, i) => of(corner.left + ((i % HEIGHT_PX) + 0.5) * step, corner.top - (Math.floor(i / HEIGHT_PX) + 0.5) * step));
};
const hills = (x, y) => 520 + 25 * Math.sin(x / 210) + 18 * Math.cos(y / 170);
const close = (a, b, by) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
function hilly(x = 0, y = 0) {
    const heights = createHeights(frame), relief = createRelief();
    heights.add(own, tileOf(own, hills));
    relief.take(heights.around(x, y));
    return { heights, relief };
}

test('heights: the colours of a picture are metres, and a hole in it is no abyss', () => {
    assert.deepEqual([...heightsOf([128, 0, 0, 255, 130, 8, 128, 255, 0, 0, 0, 255])], [0, 520.5, -500]);
});

test('relief: flat until heights are there, then the anchor is at 0 and the land follows what was measured', () => {
    const { heights, relief } = hilly(), gain = heights.gain();
    assert.ok(gain > 1.8 && gain <= 3.6, `gentle hills are built steeper, or nobody would see them: ${gain}`);
    assert.equal(createRelief().at(40, -90), 0);
    close(relief.at(0, 0), 0, 0.01);
    for (let i = 0; i < 200; i++) { const x = (i * 37) % 900 - 450, y = (i * 53) % 700 - 350; close(relief.at(x, y), (hills(x, y) - hills(0, 0)) * gain, 1.6 * gain); }
    relief.share = 0.5;
    close(relief.at(200, 100), ((hills(200, 100) - hills(0, 0)) * gain) / 2, gain);
});

test('heights: hills are as steep whichever tile comes first', () => {
    const near = createHeights(frame), next = { x: own.x + 1, y: own.y };
    near.add(next, tileOf(next, () => 4000));
    near.add(own, tileOf(own, hills));
    assert.equal(near.gain(), hilly().heights.gain());
});

test('heights: mountains are as high as they are', () => {
    const heights = createHeights(frame), relief = createRelief(), slope = (x) => 900 + x * 0.6;
    heights.add(own, tileOf(own, slope));
    relief.take(heights.around(0, 0));
    assert.equal(heights.gain(), 1);
    close(relief.at(600, 0), 360, 1);
});

test('heights in stairs of half a metre: a gentle slope is lit evenly, a real bank still shows', () => {
    const side = 60, step = 13, rounded = (height) => Float32Array.from({ length: side * side }, (_, i) => Math.round(height(i % side, Math.floor(i / side)) * 2) / 2);
    const inside = (heights) => { const seen = hillshade(heights, side, step, 0.06, 3); return Array.from({ length: 900 }, (_, i) => seen[((15 + Math.floor(i / 30)) * side + 15 + (i % 30)) * 2]); };
    const meadow = inside(rounded((x, y) => 500 + 0.17 * x + 0.11 * y)), bank = inside(rounded((x) => (x < 30 ? 500 : 503)));
    assert.ok(Math.max(...meadow) - Math.min(...meadow) < 24, `${Math.min(...meadow)} to ${Math.max(...meadow)}`);
    assert.ok(Math.max(...bank) - Math.min(...bank) > 60, `${Math.min(...bank)} to ${Math.max(...bank)}`);
});

test('light on the hills: the slope to the sun is bright, the one behind the hill dark, and flat land as it is', () => {
    const side = 60, step = 13, ridge = Float32Array.from({ length: side * side }, (_, i) => 20 * Math.exp(-((((i % side) + Math.floor(i / side) - side) / 9) ** 2)));
    const seen = hillshade(ridge, side, step, 0.15, 2), at = (i, j) => [seen[(j * side + i) * 2], seen[(j * side + i) * 2 + 1]];
    assert.ok(at(26, 26)[0] > 170, `the sun comes from the lower left: ${at(26, 26)}`);
    assert.ok(at(34, 34)[0] < 90, `behind the ridge lies shade: ${at(34, 34)}`);
    assert.ok(at(26, 26)[1] > 20 && at(5, 5)[1] < 5, 'steep on the ridge, not beside it');
    assert.ok(Math.abs(at(5, 5)[0] - 128) < 3);
    const mean = blurred(Float32Array.from({ length: 100 }, (_, i) => i % 10), 10, 2);
    assert.ok(Math.abs(mean[54] - 4) < 1e-5 && mean[50] < 1.5 && Math.abs(mean[50] - 0.6) < 1e-5, 'the edge goes on beyond the edge');
    const { shade } = (() => { const heights = createHeights(frame); heights.add(own, tileOf(own, hills)); return heights.around(0, 0); })();
    assert.equal(shade.length, SHADE_SIDE ** 2 * 2);
    const suns = shade.filter((_, i) => i % 2 === 0);
    assert.ok(suns.some((sun) => sun > 200) && suns.some((sun) => sun < 60));
});

test('heights: a neighbour that comes first does not say what 0 is', () => {
    const heights = createHeights(frame), next = { x: own.x + 1, y: own.y };
    heights.add(next, tileOf(next, hills));
    assert.equal(heights.around(0, 0), null);
    heights.add(own, tileOf(own, hills));
    const relief = createRelief();
    relief.take(heights.around(0, 0));
    close(relief.at(0, 0), 0, 0.01);
});

test('heights: a new net only when the child has gone far or a tile has arrived, and the land stays the same under it', () => {
    const { heights, relief } = hilly(), before = [100, 700, 1300].map((x) => relief.at(x, 40));
    assert.equal(heights.around(300, 0), null);
    const net = heights.around(1300, 0);
    assert.ok(net && net.heights.length === NET_SIDE ** 2);
    relief.take(net);
    [100, 700, 1300].forEach((x, i) => close(relief.at(x, 40), before[i], 0.01));
    heights.add({ x: own.x + 1, y: own.y }, tileOf({ x: own.x + 1, y: own.y }, hills));
    assert.ok(heights.around(1300, 0));
});

test('relief: no step anywhere, also where two tiles meet, one is missing or the net ends', () => {
    const smooth = (relief, x0, y0) => { let last = relief.at(x0, y0); for (let s = 0.25; s < 300; s += 0.25) { const next = relief.at(x0 + s, y0 + s * 0.4); close(next, last, 0.2); last = next; } };
    const edge = left + size, { heights, relief } = hilly(edge, 0);
    smooth(relief, edge - 150, 15);
    heights.add({ x: own.x + 1, y: own.y }, tileOf({ x: own.x + 1, y: own.y }, hills));
    relief.take(heights.around(edge, 0));
    smooth(relief, edge - 150, 15);
    smooth(relief, edge + (NET_SIDE / 2) * NET_M - 150, 0);
});

test('squares: paving follows its way, metre by metre, and everything else lies in the open', () => {
    const street = { layer: 'transportation', kind: 'line', class: 'minor', props: {}, parts: [[[20, 20], [320, 60]]] }, meadow = { layer: 'park', kind: 'area', class: 'park', props: {}, parts: [[[[0, 0], [340, 0], [340, 340], [0, 340]]]] };
    const mesh = groundOf([street, meadow]), square = squaresOf(mesh, [0, 0, SQUARE_M, SQUARE_M]).find((one) => one.col === 0 && one.row === 0), cut = cutSquare(mesh, square);
    const long = Math.hypot(300, 40), [dx, dy] = [300 / long, 40 / long];
    let paved = 0;
    for (let i = 0; i < cut.points.length / 2; i++) {
        const surface = cut.looks[i * 4 + 3], [u, v] = [cut.ons[i * 2], cut.ons[i * 2 + 1]];
        if (surface === SURFACE.border) { assert.equal(Math.floor(v / WAY_STEPS / PER_STRIP), STRIPS.cobbles); continue; }
        if (surface !== SURFACE.paving) { assert.equal(u, NOWHERE); continue; }
        const [x, y] = place(cut, square, i), along = (x - 20) * dx + (y - 20) * dy;
        paved++;
        if (along > 0 && along < long) close(u / WAY_STEPS, along + BEGINS_M, 0.1);
        assert.ok(u > 0, 'its round ends have metres, too');
        assert.ok(v / WAY_STEPS <= WAY_M.minor + 0.1);
    }
    assert.ok(paved > 12, 'cut along the net');
});

test('squares: a river runs with its line, a lake lies still', () => {
    const water = (type, y) => ({ layer: 'water', kind: 'area', class: type, props: {}, parts: [[[[10, y], [300, y], [300, y + 40], [10, y + 40]]]] }), line = { layer: 'waterway', kind: 'line', class: 'river', props: {}, parts: [[[300, 40], [10, 40]]] };
    const mesh = groundOf([water('river', 20), water('lake', 200), line]), square = squaresOf(mesh, [0, 0, SQUARE_M, SQUARE_M]).find((one) => one.col === 0 && one.row === 0), cut = cutSquare(mesh, square);
    const seen = { river: 0, lake: 0 };
    for (let i = 0; i < cut.points.length / 2; i++) {
        if (cut.looks[i * 4 + 3] !== SURFACE.water) continue;
        const [, y] = place(cut, square, i), [u, v] = [cut.ons[i * 2], cut.ons[i * 2 + 1]];
        if (y > 100) { seen.lake++; assert.equal(u, NOWHERE); } else if (u > CURRENT - CURRENT_STEPS - 1) { seen.river++; close((u - CURRENT) / CURRENT_STEPS, -1, 0.01); close((v - CURRENT) / CURRENT_STEPS, 0, 0.01); }
    }
    assert.ok(seen.river > 4 && seen.lake > 4, JSON.stringify(seen));
});

test('squares: the furrows of a field run along its longest edge, but not along the cut between two pieces of the map', () => {
    const field = (ring) => ({ layer: 'landcover', kind: 'area', class: 'farmland', props: {}, parts: [[ring]] });
    const mesh = groundOf([field([[10, 10], [110, 60], [90, 100], [10, 60]])]), square = squaresOf(mesh, [0, 0, SQUARE_M, SQUARE_M]).find((one) => one.col === 0 && one.row === 0), cut = cutSquare(mesh, square), long = Math.hypot(100, 50);
    assert.ok(cut.ons.length > 8);
    for (let i = 0; i < cut.ons.length; i += 2) if (cut.looks[i * 2 + 3] === SURFACE.field) { close((cut.ons[i] - CURRENT) / CURRENT_STEPS, 100 / long, 0.01); close((cut.ons[i + 1] - CURRENT) / CURRENT_STEPS, 50 / long, 0.01); }
});

test('streets: a bend becomes an arc within the corner, the ends stay, and junctions are found', () => {
    const corner = [[0, 0], [60, 0], [60, 60]], arc = curved(corner, 8);
    assert.deepEqual([arc[0], arc.at(-1)], [corner[0], corner.at(-1)]);
    assert.ok(arc.length > 6);
    for (let i = 1; i + 1 < arc.length; i++) {
        const [ax, ay] = [arc[i][0] - arc[i - 1][0], arc[i][1] - arc[i - 1][1]], [bx, by] = [arc[i + 1][0] - arc[i][0], arc[i + 1][1] - arc[i][1]];
        assert.ok(Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by)) < Math.PI / 10, 'no sharp turn is left');
        assert.ok(Math.hypot(arc[i][0] - 60, arc[i][1]) < 8.1 && arc[i][0] <= 60.001 && arc[i][1] >= -0.001);
    }
    assert.deepEqual(curved([[0, 0], [50, 3], [100, 0]], 8), [[0, 0], [50, 3], [100, 0]], 'a slight bend stays');
    const cross = junctionsOf([{ line: [[0, 0], [50, 0], [100, 0]], width: 8 }, { line: [[50, 0], [50, 40]], width: 6 }, { line: [[100, 0], [140, 0]], width: 6 }]);
    assert.deepEqual(cross, [{ x: 50, y: 0, width: 8 }]);
});

/** A flat mesh of areas [x, y, side, colour, surface], poured one after the other. */
function poured(list) {
    const builder = createBuilder({ colors: true, surfaces: true });
    for (const [x, y, side, color, surface] of list) { builder.paint(surface); addArea(builder, [[[x, y], [x + side, y], [x + side, y + side], [x, y + side]]], { color }); }
    return builder.mesh();
}
const place = ({ points }, { col, row }, i) => [(col + points[i * 2] / 65535) * SQUARE_M, (row + points[i * 2 + 1] / 65535) * SQUARE_M];
function areaOf(mesh, square) {
    let sum = 0;
    for (let i = 0; i < mesh.indices.length; i += 3) {
        const [a, b, c] = [0, 1, 2].map((k) => place(mesh, square, mesh.indices[i + k])), twice = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]);
        assert.ok(twice > 0, 'a piece of ground faces down');
        sum += twice / 2;
    }
    return sum;
}

test('squares: together they cover what was poured, and nothing beyond the edge of the piece', () => {
    const edges = [-500, -420, 630, 710], mesh = poured([[-900, -900, 1800, [1, 0.5, 0.25], 1], [-60, -50, 130, [0, 1, 0], 4]]), squares = squaresOf(mesh, edges);
    let sum = 0;
    for (const square of squares) {
        const cut = cutSquare(mesh, square);
        sum += areaOf(cut, square);
        for (let i = 0; i < cut.points.length / 2; i++) { const [x, y] = place(cut, square, i); assert.ok(x >= -500.01 && x <= 630.01 && y >= -420.01 && y <= 710.01); }
    }
    close(sum, 1130 * 1130 + 130 * 130, 60);
});

test('squares: every triangle lies in one mesh of the net, and what was poured later, on top, comes first', () => {
    const mesh = poured([[0, 0, SQUARE_M, [1, 0.5, 0.25], 1], [20, 30, 200, [0, 1, 0], 4]]), square = squaresOf(mesh, [0, 0, SQUARE_M, SQUARE_M]).find((one) => one.col === 0 && one.row === 0), cut = cutSquare(mesh, square);
    const { relief } = hilly();
    let last = Infinity;
    for (let i = 0; i < cut.indices.length; i += 3) {
        const corners = [0, 1, 2].map((k) => place(cut, square, cut.indices[i + k])), middle = [0, 1].map((k) => (corners[0][k] + corners[1][k] + corners[2][k]) / 3);
        close(corners.reduce((sum, [x, y]) => sum + relief.at(x, y), 0) / 3, relief.at(...middle), 0.02);
        const surface = cut.looks[cut.indices[i] * 4 + 3];
        assert.ok(surface === 1 || surface === 4);
        assert.ok(surface <= last);
        last = surface;
    }
    assert.deepEqual([...cut.looks.slice(0, 4)], [0, 255, 0, 4]);
    assert.deepEqual([...cut.looks.slice(-4)], [255, 128, 64, 1]);
});

test('eye: over flat land it stays where it was, before a slope it goes up until nothing hides the child', () => {
    const view = { x: 0, y: 0, distance: 270, pitch: 65, bearing: 0 }, [, y, z] = eyeOf(view).at;
    close(overLand(view, () => 0), z, 1e-9);
    close(overLand(view, () => 70), z + 70, 1e-9);
    for (const slope of [0.2, 0.7, 1.1]) {
        const at = (_, north) => -north * slope, high = overLand(view, at);
        assert.ok(high >= z);
        for (let part = 0.1; part <= 1; part += 0.1) assert.ok(high * part > at(0, y * part), 'the hill is in the way');
        assert.ok(high >= at(0, y) + 44);
    }
    // a hill that falls away behind the child changes nothing
    close(overLand(view, (_, north) => north * 0.5), z, 1e-9);
});

test('hitLand: a finger finds the slope it points at; the sky is no land', () => {
    const { relief } = hilly(), at = (x, y) => relief.at(x, y), { at: eye } = eyeOf({ x: 0, y: 0, distance: 200, pitch: 60, bearing: 0 });
    for (const [x, y] of [[0, 0], [60, 90], [-75, 140]]) {
        const found = hitLand(at, eye, [x - eye[0], y - eye[1], at(x, y) - eye[2]], 2000);
        close(Math.hypot(found[0] - x, found[1] - y), 0, 0.5);
    }
    assert.equal(hitLand(at, eye, [0, 1, 0.2], 2000), null);
    assert.deepEqual(hitLand(() => 0, [0, 0, 100], [1, 0, -1], 500).map(Math.round), [100, 0]);
});

test('the lowest and the highest place of a square hold for every point in it', () => {
    const relief = createRelief();
    assert.deepEqual(relief.range(0, 0, 300), [0, 0], 'flat while nothing is known');
    relief.take({ col: -64, row: -64, heights: Float32Array.from({ length: NET_SIDE ** 2 }, (_, i) => 40 * Math.sin(i * 1.7) + (i % NET_SIDE)) });
    for (const [x, y, side] of [[0, 0, 320], [-731, 412, 160], [13, -7, 20], [2700, 2700, 400], [-9000, 0, 100]]) {
        const [low, high] = relief.range(x, y, side);
        assert.ok(Number.isFinite(low) && low <= high);
        for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const at = relief.at(x + (side * i) / 12, y + (side * j) / 12); assert.ok(at >= low - 1e-3 && at <= high + 1e-3, `${at} in ${low} to ${high}`); }
    }
    const [low, high] = relief.range(0, 0, 320);
    relief.share = 0.5;
    assert.deepEqual(relief.range(0, 0, 320), [low / 2, high / 2], 'while the land rises');
});

test('relief: a hill lies above the land around it, a slope and a plain do not, also while the land is still rising', () => {
    const relief = createRelief(), land = (height) => relief.take({ col: -64, row: -64, heights: Float32Array.from({ length: NET_SIDE ** 2 }, (_, i) => height(((i % NET_SIDE) - 64) * NET_M, (Math.floor(i / NET_SIDE) - 64) * NET_M)) });
    assert.equal(relief.rise(0, 0), 0);
    land((x, y) => 40 * Math.exp(-(x * x + y * y) / 150 ** 2));
    assert.ok(relief.rise(0, 0) > 35);
    relief.share = 0;
    assert.ok(relief.rise(0, 0) > 35);
    assert.ok(relief.rise(300, 0) < 0);
    land((x) => x * 0.3 + 100);
    assert.ok(Math.abs(relief.rise(200, 100)) < 1);
});
