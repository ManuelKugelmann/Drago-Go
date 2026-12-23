// The adventure's map (src/data/world.js) and walking by keys: every place has a spot that can be reached, the dragon stands
// where it was last, an arrow key leads where a tap would.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FINALE, ISLANDS } from '../src/data/islands.js';
import { WORLD } from '../src/data/world.js';
import { pathNextTo } from '../src/adventure/path.js';
import { levelChoices, newState, passable, readIsland } from '../src/adventure/rules.js';
import { keyStep } from '../src/adventure/steps.js';
import { finaleChoice, mapPlaces } from '../src/adventure/story.js';
import { readWorld, standBy, worldNow } from '../src/adventure/world.js';

const world = () => readWorld(WORLD, FINALE.id);
const now = (book = {}, at) => worldNow(world(), levelChoices(ISLANDS, book.me), finaleChoice(book, 'me', mapPlaces(ISLANDS), FINALE), at);

test('the map: rows of one width, a start tile, and a spot for every place and for the finale, none twice', () => {
    assert.equal(new Set(WORLD.rows.map((row) => row.length)).size, 1);
    const island = world(), spots = island.things.filter((thing) => thing.kind === 'place');
    assert.ok(island.start, 'no @ on the map');
    assert.deepEqual(spots.map((spot) => spot.level).sort(), [...ISLANDS.map((level) => level.id), FINALE.id].sort(), 'a place without a spot on the map, or a spot without a place: src/data/world.js');
    assert.equal(new Set(WORLD.places).size, WORLD.places.length);
    assert.equal(new Set(spots.map((spot) => `${spot.x},${spot.y}`)).size, spots.length);
    assert.equal(island.things.length, spots.length, 'nothing but places stands on the map');
});

test('the map: every spot can be walked to from the start and from every other spot, and the tile in front of it is free', () => {
    const island = world(), fresh = newState(island);
    for (const spot of island.things) {
        assert.ok(pathNextTo(island, fresh, spot), `${spot.level} cannot be reached`);
        const stand = standBy(island, fresh, spot);
        const onPath = { x: spot.x + 2 * Math.sign(island.width / 2 - (spot.x + 0.5)), y: spot.y }, front = { x: spot.x, y: spot.y + 1 };
        assert.deepEqual(stand, spot.level === FINALE.id ? front : onPath, `${spot.level}: the dragon stands on the path beside it, so it does not hide it`);
        assert.equal(island.tiles[stand.y][stand.x], 'sand', `${spot.level}: where the dragon stands is path`);
        assert.notEqual(island.tiles[spot.y + 1][spot.x], 'tree', `${spot.level} hides behind a tree`);
        for (const other of island.things) assert.ok(pathNextTo(island, { ...fresh, ...stand }, other), `${spot.level} -> ${other.level}`);
    }
});

test('the map: places on one side lie far enough apart for a sign between them', () => {
    const spots = world().things;
    for (const a of spots) for (const b of spots) if (a !== b && Math.abs(a.x - b.x) < 3) assert.ok(Math.abs(a.y - b.y) >= 2, `${a.level} and ${b.level} lie on each other's signs`);
});

test('what the map shows: a fresh child sees the first place and clouds; progress shows at the places and over the summit', () => {
    const fresh = now();
    assert.equal(fresh.spots.length, ISLANDS.length + 1);
    assert.deepEqual(fresh.spots.filter((spot) => spot.place.open).map((spot) => spot.place.id), [ISLANDS[0].id]);
    assert.equal(fresh.spots.at(-1).place.theme, 'summit');
    assert.equal(fresh.spots.at(-1).place.total, mapPlaces(ISLANDS).length);
    const book = { me: { version: 2, finished: { 'four-stones': true, sea: true }, secrets: { sea: true }, states: {} } };
    const later = now(book, 'sea'), by = Object.fromEntries(later.spots.map((spot) => [spot.place.id, spot]));
    assert.ok(by.sea.place.finished && by.sea.place.crystal && by['four-stones'].place.finished && !by['four-stones'].place.crystal);
    assert.ok(by.cavern.place.open && by.cavern.place.next && !by.crystal.place.open);
    assert.equal(by.summit.place.pieces, 2);
    // the picture of a spot is made again only when what it shows changes
    assert.notEqual(later.state.done[by.sea.thing.id], fresh.state.done[by.sea.thing.id]);
    assert.equal(later.state.done[by.snow.thing.id], fresh.state.done[by.snow.thing.id]);
    assert.notEqual(later.state.done[by.summit.thing.id], fresh.state.done[by.summit.thing.id], 'a new piece of the star map is drawn');
    for (const spot of later.spots) assert.equal(passable(world(), later.state, spot.thing.x, spot.thing.y), false, 'a spot is never walked over');
});

test('where the dragon stands on the map: beside the place it was at last; anything else is the start', () => {
    const island = world(), book = { me: { version: 2, finished: { 'four-stones': true }, secrets: {}, states: {} } };
    const sea = island.things.find((thing) => thing.level === 'sea');
    assert.deepEqual([now(book, 'sea').state.x, now(book, 'sea').state.y], [sea.x - 2, sea.y], 'on the path beside it');
    for (const broken of [undefined, null, 7, 'nowhere', {}, ['sea'], 'snow' /* still under clouds */]) {
        const { state } = now(book, broken);
        assert.deepEqual([state.x, state.y], [island.start.x, island.start.y], JSON.stringify(broken));
    }
});

test('arrow keys: one tile the way the key points, up is a row further back; a thing is visited, water and the rim stop', () => {
    const island = readIsland({ id: 't', name: 't', gems: 1, wish: 1, chests: ['gem'], rows: ['~~~~~', '~.C.~', '~.@.~', '~...~', '~~~~~'] });
    const state = newState(island);
    assert.deepEqual([state.x, state.y], [2, 2]);
    assert.deepEqual(keyStep(island, state, 'ArrowLeft'), { walk: { x: 1, y: 2 } });
    assert.deepEqual(keyStep(island, state, 'ArrowRight'), { walk: { x: 3, y: 2 } });
    assert.deepEqual(keyStep(island, state, 'ArrowDown'), { walk: { x: 2, y: 3 } });
    assert.equal(keyStep(island, state, 'ArrowUp').visit.kind, 'chest');
    assert.deepEqual(keyStep(island, { ...state, y: 3 }, 'ArrowDown'), { blocked: true });
    assert.deepEqual(keyStep(island, { ...state, x: 0, y: 0 }, 'ArrowLeft'), { blocked: true });
    for (const key of ['Enter', ' ', 'a', 'Escape', 'Tab']) assert.equal(keyStep(island, state, key), null);
    // on the map a place is visited, never walked over
    const map = world(), start = newState(map), spot = map.things[0];
    assert.equal(keyStep(map, { ...start, x: spot.x, y: spot.y + 1 }, 'ArrowUp').visit, spot);
});
