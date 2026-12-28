// What is found in the valleys of the hollow world: the kinds, how much a day, and where the places lie on the invented map.
import test from 'node:test';
import assert from 'node:assert/strict';
import { hollowThings } from '../scripts/area/invent/hollow.mjs';
import { MATERIALS } from '../src/care/materials.js';
import { COATED, FINDS_ON_MAP, FIND_WORDS, FOUND_IN, PIECES } from '../src/data/finds.js';
import { HOLLOW } from '../src/data/hollowWorld.js';
import { COATS, RUBBLE } from '../src/data/rubble.js';
import { FIND_CLASS, findKind, piecesOf, stateOfFind } from '../src/map/finds.js';
import { placeKind, placesAround } from '../src/map/places.js';
import { doorKind } from '../src/map/doors.js';
import { outsideOfLand } from '../src/map/valleys.js';

const places = hollowThings().filter(({ props }) => props.class === FIND_CLASS).map(({ parts: [[x, y]], props }) => ({ x, y, ...props }));

test('every material has a piece that gives it, and every valley knows what there is', () => {
    assert.deepEqual(Object.keys(FINDS_ON_MAP).sort(), [...MATERIALS].sort());
    for (const [material, { piece }] of Object.entries(FINDS_ON_MAP)) assert.ok(RUBBLE[piece].gives[material], piece);
    assert.deepEqual(Object.keys(FOUND_IN), HOLLOW.valleys.map(({ id }) => id));
    for (const kinds of Object.values(FOUND_IN)) for (const kind of kinds) assert.ok(FINDS_ON_MAP[kind], kind);
    for (const [valley, coat] of Object.entries(COATED)) assert.ok(FOUND_IN[valley] && COATS[coat], valley);
    for (const { one } of Object.values(FINDS_ON_MAP)) assert.ok(FIND_WORDS.hello(one).length <= 58, FIND_WORDS.hello(one)); // the bubble has room for two lines
});

test('three to five pieces a day, each number comes, and it is seen how far a place is taken away', () => {
    const many = new Set(Array.from({ length: 200 }, (_, i) => piecesOf(`t${i}`)));
    assert.deepEqual([...many].sort(), [PIECES.least, 4, PIECES.most]);
    assert.equal(piecesOf('tabc'), piecesOf('tabc'));
    assert.deepEqual([0, 1, 3, 4, 5].map((taken) => stateOfFind(taken, 4)), ['whole', 'cracked', 'cracked', 'rest', 'rest']);
});

test('such a place is no bush, no meeting point and no portal, and what is unknown is nothing at all', () => {
    const poi = { class: FIND_CLASS, subclass: 'stone' };
    assert.equal(findKind(poi), 'find');
    assert.equal(placeKind(poi), null);
    assert.equal(doorKind(poi), null);
    assert.equal(findKind({ class: FIND_CLASS, subclass: 'gold' }), null);
    assert.equal(findKind({ class: 'park' }), null);
    const here = { lat: 46.04, lon: -32.03 }, [found] = placesAround([{ ...here, ...poi }], here, 100, findKind);
    assert.equal(found.subclass, 'stone');
});

test('they lie in the valleys, well apart, in every valley each of its materials', () => {
    for (const { x, y } of places) assert.ok(outsideOfLand(x, y) < -60, `${Math.round(x)}, ${Math.round(y)} lies in the rock`);
    places.forEach((one, i) => places.slice(i + 1).forEach((other) => assert.ok(Math.hypot(one.x - other.x, one.y - other.y) >= 270)));
    for (const { id, x, y, r } of HOLLOW.valleys) {
        const here = places.filter((one) => Math.hypot(one.x - x, one.y - y) < r);
        assert.ok(here.length >= 8, `${id}: ${here.length}`);
        for (const kind of new Set(FOUND_IN[id])) assert.ok(here.some(({ subclass }) => subclass === kind), `${id}: ${kind}`);
    }
});
