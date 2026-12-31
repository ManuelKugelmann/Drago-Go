import test from 'node:test';
import assert from 'node:assert/strict';
import { HIKE_BANDS } from '../src/data/hike.js';
import { alongFrom, junctionsOf, PLACE } from '../src/games/hike/junction.js';
import { gap, newLand } from '../src/games/hike/land.js';
import { seeded } from './seeded.mjs';

const SIZES = [{ wide: 3.3, high: 3.7, writing: 0.177 }, { wide: 3.8, high: 5.9, writing: 0.148 }, { wide: 6.5, high: 2.9, writing: 0.148 }, { wide: 7, high: 5, writing: 0.134 }];
const lands = () => Array.from({ length: 40 }, (_, seed) => newLand(seeded(seed + 1), SIZES[seed % 4], seed % 2 ? HIKE_BANDS[4] : {}));
const turnTo = (node, point) => Math.atan2(point.y - node.y, point.x - node.x);

test('every crossing has a trodden place: it is seen and found, never round, and stays the same for the same land', () => {
    for (const land of lands()) {
        const worn = junctionsOf(land);
        assert.deepEqual(worn.map(({ id }) => id), [...land.nodes.keys()]);
        assert.deepEqual(junctionsOf(land), worn, 'no chance in it');
        for (const { id, place } of worn) {
            const node = land.nodes.get(id), far = place.outline.map((point) => gap(node, point)), least = PLACE[land.near.get(id).some(({ way }) => way.road) ? 'road' : 'path'];
            assert.ok(Math.min(...far) >= least - 1e-9 && Math.max(...far) < 0.17, `${Math.min(...far)} .. ${Math.max(...far)}`); // nothing else stands nearer than 0.2
            assert.ok(Math.max(...far) - Math.min(...far) > least * 0.2, 'a disc');
            assert.equal(place.road, land.near.get(id).every(({ way }) => way.road));
        }
        for (const { id, place } of junctionsOf(land, 0.11)) assert.ok(Math.min(...place.outline.map((point) => gap(land.nodes.get(id), point))) >= 0.11 - 1e-9, 'a small map asks for larger places');
    }
});

test('a corner is cut only between two ways that part sharply, it lies between them, near the crossing, and its two sides are never alike', () => {
    let corners = 0, without = 0;
    for (const land of lands()) for (const { id, corners: cut } of junctionsOf(land)) {
        const node = land.nodes.get(id), ways = land.near.get(id);
        if (!cut.length) without += 1;
        for (const { outline, road } of cut) {
            corners += 1;
            const [middle, a, ...rest] = outline, b = rest.at(-1);
            assert.equal(middle, node);
            const [one, other] = [a, b].map((point) => ways.find(({ way }) => [0.05, 0.1, 0.15, 0.2, 0.25].some((far) => gap(alongFrom(way, id, far), point) < 0.03)));
            assert.ok(one && other && one !== other, 'both ends lie on two ways of the crossing');
            assert.equal(road, Boolean(one.way.road && other.way.road));
            const apart = (turnTo(node, b) - turnTo(node, a) + Math.PI * 2) % (Math.PI * 2);
            assert.ok(apart > 0.15 && apart < 2.1, `${apart}`); // two ways may swing towards each other a little before they part
            assert.ok(Math.abs(gap(node, a) - gap(node, b)) > 0.012, 'both sides equally long');
            for (const point of outline.slice(1)) {
                assert.ok(gap(node, point) < 0.25, 'reaches where another way may pass');
                const turn = (turnTo(node, point) - turnTo(node, a) + Math.PI * 2) % (Math.PI * 2);
                assert.ok(turn < apart + 1e-6 || turn > Math.PI * 2 - 1e-6, 'outside of the two ways');
            }
        }
    }
    assert.ok(corners > 100 && without > 20, `${corners} corners, ${without} crossings without one`);
});

test('the land itself is left as it was', () => {
    const land = newLand(seeded(7), SIZES[3], {}), before = JSON.stringify([...land.nodes, land.ways]);
    junctionsOf(land, 0.1);
    assert.equal(JSON.stringify([...land.nodes, land.ways]), before);
});
