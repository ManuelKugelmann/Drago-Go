// Dragons strolling on the map: where they may go, and where they are when. A made-up street in a public park in Munich.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { comesAt, nearestOf, stepNearer } from '../src/map/curious.js';
import { setsOff, strollAt, strollSpots, viewOf } from '../src/map/stroll.js';
import { createFrame } from '../src/map/tiles/frame.js';

const AT = { lat: 48.1517, lon: 11.5923 }, frame = createFrame(AT);
const GARDEN = [{ layer: 'landuse', class: 'residential' }], STREET = [{ layer: 'transportation', class: 'minor' }, ...GARDEN], MEADOW = [{ layer: 'park' }], LAKE = [{ layer: 'water' }];
/** of(x, y): what lies there, in metres from the place. */
const view = (of, ways = []) => ({ under: (lat, lon) => of(...frame.toXY(lat, lon)), around: () => ({ ways, houses: [], water: [] }) });

test('strolling: on a street between gardens a dragon goes up and down the street', () => {
    const spots = strollSpots(view((x) => (Math.abs(x) < 4 ? STREET : GARDEN), [[[0, -200], [0, 200]]]), AT);
    assert.equal(spots.length, 2);
    for (const [x, y] of spots) assert.ok(Math.abs(x) < 4 && Math.abs(y) >= 10 && Math.abs(y) <= 26, `${x} ${y}`);
    assert.ok(spots[0][1] * spots[1][1] < 0, 'both ways');
});

test('strolling: on a meadow in several directions, not into the lake, and out of the lake only over a bridge', () => {
    const shore = (x) => (x > 8 ? LAKE : MEADOW), spots = strollSpots(view(shore), AT);
    assert.ok(spots.length >= 3 && spots.every(([x]) => x <= 8.1));
    assert.ok(strollSpots(view(() => LAKE), AT).length >= 3, 'a water dragon swims about');
    assert.deepEqual(strollSpots(view(() => GARDEN), AT), []);
    assert.deepEqual(strollSpots(view(() => null), AT), [], 'the map is not there yet');
    const bridge = (x, y) => (Math.abs(y) < 3 ? [{ layer: 'transportation', class: 'path' }, ...LAKE] : LAKE);
    for (const [, y] of strollSpots(view(bridge, [[[-50, 0], [50, 0]]]), AT)) assert.ok(Math.abs(y) < 3, 'it stays on the bridge');
});

test('strolling: it stops where its picture has room, and does not squeeze past a wall', () => {
    const wall = (x0, y0, x1, y1) => [[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]], town = { ...view(() => MEADOW), around: () => ({ ways: [], houses: [wall(10, -40, 30, 40), wall(-40, 14, 9, 30)], water: [] }) };
    const spots = strollSpots(town, AT);
    assert.ok(spots.length >= 1);
    for (const [x, y] of spots) assert.ok(x <= 4 && y <= 8, `${x} ${y}`);
});

test('strolling: it walks without a jump, stands about more than it walks, and visits all its spots', () => {
    const spots = [[0, 20], [15, -5], [-12, -8]], seen = new Set();
    let last = strollAt(987654321, 0, spots), walking = 0;
    for (let i = 1; i <= 12000; i++) {
        const now = strollAt(987654321, i / 10, spots), went = Math.hypot(now.x - last.x, now.y - last.y);
        assert.ok(went < 0.7, `${went} metres in a tenth of a second`);
        if (now.goes) {
            walking++;
            assert.ok(Math.abs(Math.hypot(...now.goes) - 1) < 1e-9 && now.gone >= 0 && now.gone <= 21);
            if (went > 0.05 && last.goes) assert.ok((now.x - last.x) * now.goes[0] + (now.y - last.y) * now.goes[1] > 0, 'it looks where it goes');
        } else seen.add(`${now.x.toFixed(3)}/${now.y.toFixed(3)}`);
        last = now;
    }
    assert.ok(walking > 1200 && walking < 6000, String(walking));
    assert.equal(seen.size, 4, 'its place and three spots');
    assert.deepEqual(strollAt(5, 1234, []), { x: 0, y: 0, goes: null, gone: 0 });
});

test('strolling: who goes away shows its back, who comes shows its face, and nothing flickers in between', () => {
    const turn = (angle) => [Math.cos(angle), Math.sin(angle)], north = [1, 0]; // the eye looks north, east is to the right
    assert.deepEqual([[0, 1], [0, -1], [1, 0], [-1, 0], turn(0.8), turn(-0.8)].map((goes) => viewOf(goes, north)), ['halfBack', 'front', 'side', 'side', 'halfBack', 'side']);
    // the same way, seen by an eye that looks south
    assert.equal(viewOf([0, 1], [-1, 0]), 'front');
    let now = 'side', changes = 0;
    for (let i = 0; i < 400; i++) { const next = viewOf(turn(Math.PI / 6 + 0.05 * Math.sin(i)), north, now); if (next !== now) changes++; now = next; }
    assert.ok(changes <= 1, String(changes));
});

// ---------- curious about the child ----------
const PATH = [[[0, -400], [0, 400]]], at = (x, y) => frame.toPlace(x, y);
/** around() gives the ways as seen from the place that is asked about, as view/solid.js does */
const along = (of, ways, houses = []) => ({ under: (lat, lon) => of(...frame.toXY(lat, lon)), around: (lat, lon) => { const [x, y] = frame.toXY(lat, lon), from = ([a, b]) => [a - x, b - y]; return { ways: ways.map((way) => way.map(from)), houses: houses.map((rings) => rings.map((ring) => ring.map(from))), water: [] }; } });
/** Lets it come until it stops. -> where it was after every step */
function comes(ground, start, child, seed, others) {
    const stops = [start];
    for (let i = 0; i < 60; i++) {
        const here = stops.at(-1), step = stepNearer(ground, at(...here), at(...child), seed, others);
        if (!step) return stops;
        stops.push([here[0] + step[0], here[1] + step[1]]);
    }
    assert.fail('it never stops');
}

test('curious: a dragon comes nearer step by step on public ground, and stops as far off as it is shy', () => {
    for (const seed of [1, 77, 123456789, 4000000000]) {
        const stops = comes(along((x) => (Math.abs(x) < 4 ? STREET : GARDEN), PATH), [0, 200], [0, 0], seed), away = stops.map(([x, y]) => Math.hypot(x, y));
        assert.ok(away.every((now, i) => !i || now < away[i - 1]), String(away));
        assert.ok(away.at(-1) >= nearestOf(seed) - 1 && away.at(-1) < nearestOf(seed) + 5, `${away.at(-1)} of ${nearestOf(seed)}`);
        assert.ok(stops.length > 5 && stops.every(([x]) => Math.abs(x) < 4), 'on the street, not all at once');
        assert.ok(nearestOf(seed) >= 14 && nearestOf(seed) <= 38);
    }
});

test('curious: not from far away, not through gardens, not onto another dragon, and four are company enough', () => {
    const meadow = along(() => MEADOW, []);
    assert.equal(stepNearer(meadow, at(0, 300), at(0, 0), 5), null, 'too far away to notice the child');
    assert.ok(stepNearer(meadow, at(0, 200), at(0, 0), 5));
    assert.equal(stepNearer(along((x, y) => (y > 90 ? MEADOW : GARDEN), []), at(0, 95), at(0, 0), 5), null, 'gardens lie between');
    const [x, y] = stepNearer(meadow, at(0, 100), at(0, 0), 5, [at(0, 80)]);
    assert.ok(Math.hypot(x, 100 + y - 80) >= 14, 'it leaves room');
    const four = [[20, 0], [-20, 0], [0, -20], [0, 30]].map((one) => at(...one));
    assert.equal(stepNearer(meadow, at(0, 120), at(0, 0), 5, four), null);
    assert.ok(stepNearer(meadow, at(0, 120), at(0, 0), 5, four.slice(1)));
});

test('curious: it looks around first, then walks there without a jump and stays', () => {
    let last = comesAt(99, 3, 0, [12, -16]);
    assert.deepEqual([last.x, last.goes, last.there], [0, null, false]);
    for (let i = 1; i < 400; i++) {
        const now = comesAt(99, 3, i / 10, [12, -16]);
        assert.ok(Math.hypot(now.x - last.x, now.y - last.y) < 0.7);
        if (now.goes) assert.ok(now.goes[0] > 0 && now.goes[1] < 0);
        last = now;
    }
    assert.deepEqual([last.x, last.y, last.there], [12, -16, true]);
});

test('a dragon that sets off starts where it stands, never in the middle of a way', () => {
    for (let seed = 1; seed < 4e9; seed = seed * 3 + 7) {
        const start = strollAt(seed, setsOff(seed), [[20, 5], [-14, 9]]), soon = strollAt(seed, setsOff(seed) + 0.2, [[20, 5], [-14, 9]]);
        assert.deepEqual([start.x, start.y, start.goes], [0, 0, null]);
        assert.ok(Math.hypot(soon.x, soon.y) < 1);
    }
});
