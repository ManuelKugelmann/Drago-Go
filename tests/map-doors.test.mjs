import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { hollowThings } from '../scripts/area/invent/hollow.mjs';
import { MATERIALS } from '../src/care/materials.js';
import { BEHIND, FINDS, IN_A_LAND, LAND_EVERY, MARKET_EVERY, landSeen } from '../src/data/doors.js';
import { HOLLOW } from '../src/data/hollowWorld.js';
import { ISLANDS } from '../src/data/islands.js';
import { GAMES, gamesFor } from '../src/games/games.js';
import { beside, companion, doorKind, findsAt, findsText, gameBehind, landBehind, marketBehind, mayEnter } from '../src/map/doors.js';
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
    const often = new Map(), days = 1800;
    for (let day = 0; day < days; day++) { const id = gameBehind({ class: 'park' }, tagOf('door:5:6', `day${day}`), IDS); often.set(id, (often.get(id) ?? 0) + 1); }
    assert.ok(often.size === 7 && [...often.values()].every((count) => Math.abs(count - days / 7) < 60), 'every game as often as the others: ' + [...often.values()]);
    const first = gamesFor({ subject: 'math' }, 1).map(({ id }) => id);
    for (const { at: [of] } of BEHIND) assert.ok(first.includes(gameBehind({ class: of }, tagOf(of, 'x'), first)), of);
    assert.equal(gameBehind({ class: 'library' }, 't1', []), null);
});

test('on some days a place of the adventure is behind a portal, only one that can be entered', () => {
    const ids = ISLANDS.map(({ id }) => id), days = Array.from({ length: 400 }, (_, day) => tagOf('door:3:4', `day${day}`));
    for (const { lands = [] } of BEHIND) for (const id of lands) assert.ok(ids.includes(id) && existsSync(new URL(`../public/art/things/behind-${id}.webp`, import.meta.url)), id);
    assert.deepEqual(ids.filter((id) => !BEHIND.some(({ lands }) => lands?.includes(id))), [], 'every place is behind some portal');
    const castle = days.map((tag) => landBehind({ class: 'castle' }, tag, ids)), some = castle.filter(Boolean);
    assert.ok(Math.abs(some.length / days.length - 1 / LAND_EVERY) < 0.08, `${some.length} of ${days.length}`);
    assert.equal(new Set(some).size, 4);
    assert.ok(days.every((tag) => [null, 'four-stones'].includes(landBehind({ class: 'castle' }, tag, ['four-stones', 'forest']))));
    assert.ok(days.every((tag) => landBehind({ class: 'bakery' }, tag, ids) === null && landBehind({ class: 'castle' }, tag, []) === null));
});

test('a dragon goes only where the adventure is open to it', () => {
    const friends = [{ id: 'a' }, { id: 'b' }], [first, second, third] = ISLANDS.map(({ id }) => id), who = (id, book) => mayEnter(friends, id, ISLANDS, book).map((friend) => friend.id);
    assert.deepEqual(who(first, {}), ['a', 'b']);
    assert.deepEqual(who(second, {}), []);
    const book = { a: { version: 2, count: 1, finished: { [first]: true } } };
    assert.deepEqual([who(first, book), who(second, book), who(third, book)], [['a', 'b'], ['a'], []]);
});

test('who likes the game comes along, else another one', () => {
    const friends = [{ id: 1, subject: 'math' }, { id: 2, subject: 'german' }], tag = tagOf('a', 'b');
    assert.equal(companion(friends, tag, ({ subject }) => subject === 'german').id, 2);
    assert.ok(friends.includes(companion(friends, tag, () => false)));
    assert.equal(companion([], tag, () => true), null);
});

test('portals are far apart, and neither a bush nor a signpost stands in one', () => {
    const pois = [at(0, 'library'), at(60, 'bakery'), at(20, 'shop'), at(200, 'shop'), at(700, 'playground')], doors = placesAround(pois, HOLLOW.start, 900, doorKind);
    assert.ok(doors.length >= 1 && doors.length <= 3 && doors.some((door) => door.class === 'playground'));
    const left = beside(placesAround(pois, HOLLOW.start, 900), doors, distanceMeters);
    assert.ok(!left.some(({ kind }) => kind === 'lure')); // at a playground dragons meet beside the portal
    for (const bush of left) for (const door of doors) assert.ok(distanceMeters(bush, door) > 40);
    assert.ok(left.length);
    assert.deepEqual(findsAt({ class: 'bakery' }), { wood: 2 });
});

test('in the hollow world there are portals of several kinds', () => {
    const things = hollowThings().filter(({ layer, props }) => layer === 'poi' && doorKind(props));
    assert.ok(new Set(things.map(({ props }) => props.class)).size >= 5);
    assert.ok(PLACE_GRID_M.door > PLACE_GRID_M.tower);
});

test('a game that lies in the land of a kind of dragon is seen so in the portals of its valley, at the lake as everywhere', () => {
    for (const id of IN_A_LAND) {
        assert.ok(GAMES.some((game) => game.id === id), id);
        for (const { lives } of HOLLOW.valleys.filter((valley) => valley.lives)) assert.ok(existsSync(new URL(`../public/art/${landSeen(id, lives)}.webp`, import.meta.url)), `${id} ${lives}`);
        assert.equal(landSeen(id, null), null);
    }
    assert.equal(landSeen('compare', 'fire'), null);
});

test('the market is behind a portal at shops on some days, and nowhere else', () => {
    const tags = Array.from({ length: 400 }, (_, day) => `m${day}`), there = tags.filter((tag) => marketBehind({ class: 'shop', subclass: 'supermarket' }, tag));
    assert.ok(Math.abs(there.length / tags.length - 1 / MARKET_EVERY) < 0.08, `${there.length}`);
    assert.ok(tags.every((tag) => !marketBehind({ class: 'library' }, tag) && !marketBehind({ class: 'nowhere' }, tag)));
});
