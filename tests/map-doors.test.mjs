import test from 'node:test';
import assert from 'node:assert/strict';
import { hollowThings } from '../scripts/area/invent/hollow.mjs';
import { MATERIALS } from '../src/care/materials.js';
import { BEHIND, FINDS } from '../src/data/doors.js';
import { HOLLOW } from '../src/data/hollowWorld.js';
import { GAMES, gamesFor } from '../src/games/games.js';
import { beside, companion, doorKind, findsAt, findsText, gameBehind } from '../src/map/doors.js';
import { distanceMeters, offset } from '../src/map/geo.js';
import { PLACE_GRID_M, placesAround } from '../src/map/places.js';
import { tagOf } from '../src/map/tag.js';

const IDS = GAMES.map(({ id }) => id), at = (metres, of) => ({ ...offset(HOLLOW.start, metres, 90), class: of, subclass: of, rank: 1 });

test('behind every kind of place there are games that exist, and something to find', () => {
    for (const { at: classes, games, finds } of BEHIND) {
        assert.ok(classes.length && games.length >= 3 && games.every((id) => IDS.includes(id)), games.join());
        const kinds = Object.keys(finds);
        assert.ok(kinds.length && kinds.every((kind) => MATERIALS.includes(kind) && FINDS[kind]));
    }
    assert.equal(findsText({ stone: 1, crystal: 1 }), '1 Stein und 1 Kristall');
    assert.equal(findsText({ stone: 2 }), '2 Steine');
});

test('a portal floats at some places only, never at a graveyard, a hospital or a bus stop', () => {
    assert.equal(doorKind({ class: 'library', subclass: 'library' }), 'door');
    assert.equal(doorKind({ class: 'attraction', subclass: 'viewpoint' }), 'door');
    for (const of of ['cemetery', 'hospital', 'bar', 'swimming_pool', 'parking', 'railway', 'bus']) assert.equal(doorKind({ class: of, subclass: of }), null, of);
});

test('what waits behind it fits the place and the child, stays all day and changes from day to day', () => {
    const seen = new Set();
    for (let day = 0; day < 40; day++) {
        const tag = tagOf('door:1:2', `day${day}`), id = gameBehind({ class: 'bakery' }, tag, IDS);
        assert.equal(id, gameBehind({ class: 'bakery' }, tag, IDS));
        assert.ok(['kitchen', 'slice', 'compare'].includes(id));
        seen.add(id);
    }
    assert.equal(seen.size, 3);
    const first = gamesFor({ subject: 'math' }, 1).map(({ id }) => id);
    for (const { at: [of] } of BEHIND) assert.ok(first.includes(gameBehind({ class: of }, tagOf(of, 'x'), first)), of);
    assert.equal(gameBehind({ class: 'library' }, 't1', []), null);
});

test('who likes the game comes along, else another one', () => {
    const friends = [{ id: 1, subject: 'math' }, { id: 2, subject: 'german' }], tag = tagOf('a', 'b');
    assert.equal(companion(friends, tag, ({ subject }) => subject === 'german').id, 2);
    assert.ok(friends.includes(companion(friends, tag, () => false)));
    assert.equal(companion([], tag, () => true), null);
});

test('portals are far apart, and a bush does not stand in one', () => {
    const pois = [at(0, 'library'), at(60, 'bakery'), at(20, 'shop'), at(200, 'shop')], doors = placesAround(pois, HOLLOW.start, 900, doorKind);
    assert.ok(doors.length >= 1 && doors.length <= 2 && doors[0].class);
    const left = beside(placesAround(pois, HOLLOW.start, 900), doors, distanceMeters);
    for (const bush of left) for (const door of doors) assert.ok(distanceMeters(bush, door) > 40);
    assert.ok(left.length);
    assert.deepEqual(findsAt({ class: 'bakery' }), { wood: 2 });
});

test('in the hollow world there are portals of several kinds', () => {
    const things = hollowThings().filter(({ layer, props }) => layer === 'poi' && doorKind(props));
    assert.ok(new Set(things.map(({ props }) => props.class)).size >= 5);
    assert.ok(PLACE_GRID_M.door > PLACE_GRID_M.tower);
});
