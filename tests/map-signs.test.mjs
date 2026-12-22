// The street signs of the 3D map: which names, where, and how they are written. Made-up streets.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MOST_SIGNS, SIGNS_M, nameLines, signsAround, signsOf } from '../src/map/three/signs.js';

const EDGES = [-800, -800, 800, 800];
const street = (name, line, kind = 'minor', props = {}) => ({ layer: 'transportation_name', class: kind, kind: 'line', parts: [line], props: { name, ...props } });
const apart = (signs) => { let least = Infinity; for (const a of signs) for (const b of signs) if (a !== b) least = Math.min(least, Math.hypot(a.x - b.x, a.y - b.y)); return least; };

test('signs: one at the edge of a street, several along a long one, none for a stub', () => {
    const [sign, ...more] = signsOf([street('Kurze Gasse', [[0, 0], [100, 0]])], EDGES);
    assert.equal(more.length, 0);
    assert.equal(sign.x, 50);
    assert.ok(Math.abs(sign.y) > 2 && Math.abs(sign.y) < 6);
    assert.equal(signsOf([street('Stummel', [[0, 0], [30, 0]])], EDGES).length, 0);
    const long = signsOf([street('Lange Straße', [[-600, 0], [0, 0], [600, 0]])], EDGES);
    assert.ok(long.length >= 4 && apart(long) >= 190);
});

test('signs: tunnels, passages, nameless ways and what lies beyond the piece get none', () => {
    const line = [[0, 0], [200, 0]];
    assert.deepEqual(signsOf([street('Tunnel', line, 'primary', { brunnel: 'tunnel' }), street('Passage', line, 'path', { subclass: 'footway' }), street('Im Haus', line, 'service', { indoor: 1 }), street(undefined, line), street('Fähre', line, 'ferry'), street('Drüben', [[900, 0], [1100, 0]]), { ...street('Kreuzung', [10, 10]), kind: 'point' }], EDGES), []);
    assert.equal(signsOf([street('Marktplatz', line, 'path', { subclass: 'pedestrian' })], EDGES).length, 1);
});

test('signs: where there is no room for all, the larger street keeps its name', () => {
    const signs = signsOf([street('Gasse', [[0, 0], [100, 0]]), street('Hauptstraße', [[0, 20], [100, 20]], 'primary')], EDGES);
    assert.deepEqual(signs.map((one) => one.name), ['Hauptstraße']);
});

test('signs: around the child only so many, none too far and none on top of another, also from two pieces', () => {
    const grid = Array.from({ length: 400 }, (_, i) => ({ name: `Weg ${i}`, x: (i % 20) * 60 - 600, y: Math.floor(i / 20) * 60 - 600 }));
    const signs = signsAround([...grid, ...grid.map((one) => ({ ...one, x: one.x + 7 }))], 0, 0);
    assert.equal(signs.length, MOST_SIGNS);
    assert.ok(signs.every((one) => Math.hypot(one.x, one.y) <= SIGNS_M));
    assert.ok(apart(signs) >= 53);
});

test('signs: a long name stands in two lines, and no word is cut', () => {
    assert.deepEqual(nameLines('Schulstraße'), ['Schulstraße']);
    assert.deepEqual(nameLines('Balthasar-Neumann-Straße'), ['Balthasar-', 'Neumann-Straße']);
    assert.deepEqual(nameLines('Platz der Blumenkinder'), ['Platz der', 'Blumenkinder']);
    assert.deepEqual(nameLines('Unteilbarergemeindeweg'), ['Unteilbarergemeindeweg']);
});
