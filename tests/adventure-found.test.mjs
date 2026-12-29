import test from 'node:test';
import assert from 'node:assert/strict';
import { ISLANDS } from '../src/data/islands.js';
import { EMBER_MAP } from '../src/data/emberMap.js';
import { mapPlaces } from '../src/adventure/story.js';
import { FOUND, bow, foundAt, joyAt, outlineOf } from '../src/adventure/found.js';

const ids = Object.keys(EMBER_MAP.pieces);
const area = (points) => Math.abs(points.reduce((sum, [x, y], n) => { const [u, v] = points[(n + 1) % points.length]; return sum + x * v - u * y; }, 0)) / 2;
const holds = (points, [x, y]) => points.reduce((inside, [a, b], n) => { const [c, d] = points[(n + 1) % points.length]; return (b > y) !== (d > y) && x < ((c - a) * (y - b)) / (d - b) + a ? !inside : inside; }, false);

test('every place that holds a piece of the star map has one, and nobody else', () => {
    assert.deepEqual(ids, mapPlaces(ISLANDS));
});

test('the pieces cover the whole sheet without lying on one another', () => {
    const whole = ids.reduce((sum, id) => sum + area(outlineOf(id)), 0);
    assert.ok(Math.abs(whole - 1) < 0.02, `${whole}`);
    for (let x = 0.05; x < 1; x += 0.09) for (let y = 0.05; y < 1; y += 0.09) assert.equal(ids.filter((id) => holds(outlineOf(id), [x, y])).length, 1, `${x}, ${y}`);
});

test('every piece shows the ember light of its own place, clear of the tear', () => {
    for (const id of ids) {
        const { light } = EMBER_MAP.pieces[id], edge = outlineOf(id);
        assert.ok(holds(edge, light), id);
        for (const [x, y] of edge) assert.ok(Math.hypot((x - light[0]) * EMBER_MAP.shape, y - light[1]) > 0.045, `${id}: ${x}, ${y}`);
    }
});

test('the piece: first the map, then the way, then the light; nothing jumps, and at the end nothing moves', () => {
    const start = foundAt(0);
    assert.deepEqual([start.sheet, start.way, start.lit, start.seat], [0, 0, 0, 0]);
    let before = start;
    for (let s = 0; s <= FOUND; s += 1 / 60) {
        const now = foundAt(s);
        for (const key of ['sheet', 'way', 'lit', 'seat']) assert.ok(now[key] >= before[key] && now[key] - before[key] < 0.07, `${key} after ${s.toFixed(2)} s`);
        assert.ok(Math.abs(now.hop - before.hop) < 0.16, `hop after ${s.toFixed(2)} s: ${now.hop}`);
        if (now.way > 0.3) assert.equal(now.sheet, 1);
        if (now.lit > 0) assert.equal(now.way, 1);
        before = now;
    }
    const end = foundAt(FOUND);
    assert.deepEqual([end.sheet, end.way, end.lit, end.seat, end.hop], [1, 1, 1, 1, 0]);
    assert.deepEqual(foundAt(FOUND), foundAt(FOUND + 5));
    assert.ok(FOUND < 3, 'short');
});

test('an outing: Funkel hops and stands upright again', () => {
    assert.ok([0.2, 0.5, 0.8].some((s) => joyAt(s).hop > 0.5));
    assert.ok(joyAt(FOUND).hop === 0 && Math.abs(joyAt(FOUND).turn) < 1e-9 && [0.2, 0.5, 0.8].some((s) => Math.abs(joyAt(s).turn) > 0.2) && [0.2, 0.5, 0.8, 1.1].every((s) => Math.abs(joyAt(s).turn) <= 0.5), 'a flame leans for joy and stands upright again');
});

test('a bow begins and ends at its points and rises between them', () => {
    const from = { x: 0, y: 100 }, to = { x: 50, y: 100 };
    assert.deepEqual(bow(from, to, 0, 20), from);
    assert.ok(Math.abs(bow(from, to, 1, 20).y - 100) < 1e-9 && bow(from, to, 0.5, 20).y === 80);
});
