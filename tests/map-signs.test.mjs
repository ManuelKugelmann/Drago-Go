// The street names of the 3D map: which names, and where. Made-up streets.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MOST_SIGNS, SIGNS_M, keepCells, signsAround, signsOf } from '../src/map/three/signs.js';

const EDGES = [-800, -800, 800, 800];
const street = (name, line, kind = 'minor', props = {}) => ({ layer: 'transportation_name', class: kind, kind: 'line', parts: [line], props: { name, ...props } });
const apart = (signs) => { let least = Infinity; for (const a of signs) for (const b of signs) if (a !== b) least = Math.min(least, Math.hypot(a.x - b.x, a.y - b.y)); return least; };

test('signs: one in the middle of a street and along it, several on a long one, none for a stub', () => {
    const [sign, ...more] = signsOf([street('Kurze Gasse', [[0, 0], [100, 0]])], EDGES);
    assert.equal(more.length, 0);
    assert.deepEqual([sign.x, sign.y, sign.turn], [50, 0, 0]);
    assert.equal(sign.size, 1);
    const arc = Array.from({ length: 41 }, (_, i) => [Math.sin(i / 20) * 200, 200 - Math.cos(i / 20) * 200]), [round] = signsOf([street('Bogengasse', arc)], EDGES);
    assert.ok(Math.abs(round.bend - 1 / 200) < 0.0005, 'it follows the bend, to the left');
    assert.equal(signsOf([street('Sehr-lange-Namen-Straße-am-Graben', [[0, 0], [50, 0]])], EDGES).length, 0, 'no room for it');
    assert.equal(signsOf([street('Brückengasse', [[0, 0], [100, 0]])], EDGES, [{ line: [[40, 0], [60, 0]], width: 7 }]).length, 0, 'it would lie under the bridge');
    const [bent] = signsOf([street('Schräge Gasse', [[0, 0], [60, 60]])], EDGES);
    assert.ok(Math.abs(bent.turn - Math.PI / 4) < 1e-9);
    assert.equal(signsOf([street('B', [[0, 0], [100, 0]])], EDGES).length, 0, 'the way of an airfield');
    assert.equal(signsOf([street('Stummel', [[0, 0], [30, 0]])], EDGES).length, 0);
    const long = signsOf([street('Lange Straße', [[-600, 0], [0, 0], [600, 0]])], EDGES);
    assert.ok(long.length >= 8 && apart(long) >= 120);
    assert.ok(long.every((one) => Math.abs(one.x) < 600 - 9 - 12 * 2.9 / 2), 'none runs into the crossing at the end');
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

test('a name keeps its cell of the picture as long as it is written, and only new names are painted', () => {
    const cells = new Map();
    assert.deepEqual(keepCells(['Am Anger', 'Hauptstraße', 'Am Anger'], cells), ['Am Anger', 'Hauptstraße'], 'a name written twice is painted once');
    assert.deepEqual([...cells.values()], [0, 1]);
    assert.deepEqual(keepCells(['Hauptstraße', 'Lindenweg', 'Brunnenweg'], cells), ['Lindenweg', 'Brunnenweg']);
    assert.deepEqual([cells.get('Hauptstraße'), cells.get('Lindenweg'), cells.get('Brunnenweg'), cells.has('Am Anger')], [1, 0, 2, false], 'the free cell is used again');
    // a long walk: never two names in one cell, never a cell outside of the picture
    const name = (i) => `Weg ${i}`;
    for (let step = 0; step < 200; step++) {
        const list = Array.from({ length: MOST_SIGNS }, (_, i) => name(((step * 7) % 40) + i));
        keepCells(list, cells);
        assert.equal(new Set(cells.values()).size, MOST_SIGNS);
        assert.ok(Math.max(...cells.values()) < MOST_SIGNS && list.every((one) => cells.has(one)));
    }
    assert.deepEqual(keepCells([], cells), []);
    assert.equal(cells.size, 0);
});
