import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_PLAYER, addPlayer, canAdd, canRemove, choosePlayer, removePlayer, currentName, playersFrom, proposeNames, saveSuffix } from '../src/storage/players-value.js';
import { MAX_PLAYERS, PLAYER_ADJECTIVES, PLAYER_ANIMALS } from '../src/data/players.js';

function seeded(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

test('players: the first player keeps the old save, every other gets a save of their own', () => {
    assert.equal(saveSuffix(FIRST_PLAYER), '');
    assert.equal(saveSuffix('b'), '#b');
    const fresh = playersFrom(null, 'Flinker Fuchs');
    assert.deepEqual(fresh, { current: FIRST_PLAYER, list: [{ id: FIRST_PLAYER, name: 'Flinker Fuchs' }] });
    const two = addPlayer(fresh, 'Mutige Eule');
    assert.equal(two.current, 'b', 'the new player plays at once');
    assert.equal(currentName(two), 'Mutige Eule');
    assert.equal(currentName(choosePlayer(two, FIRST_PLAYER)), 'Flinker Fuchs');
    assert.equal(choosePlayer(two, 'z'), two, 'an unknown player changes nothing');
});

test('players: a broken or foreign record never loses the first save', () => {
    for (const broken of [undefined, 'text', { list: 'no' }, { current: 'b', list: [] }, { current: 'a', list: [{ id: 'A1', name: 'x' }, { id: 'b' }] }]) {
        const players = playersFrom(broken, 'Schlaues Wiesel');
        assert.equal(players.current, FIRST_PLAYER, JSON.stringify(broken));
        assert.equal(players.list.length, 1);
    }
    const kept = playersFrom({ current: 'q', list: [{ id: 'a', name: 'Eins' }, { id: 'b', name: 'Zwei' }, { id: 'b', name: 'Doppelt' }] }, 'x');
    assert.deepEqual(kept, { current: 'a', list: [{ id: 'a', name: 'Eins' }, { id: 'b', name: 'Zwei' }] });
});

test('players: the device holds a handful of players, then no more', () => {
    let players = playersFrom(null, 'Eins');
    for (let i = 1; i < MAX_PLAYERS; i++) players = addPlayer(players, `Name ${i}`);
    assert.equal(players.list.length, MAX_PLAYERS);
    assert.equal(canAdd(players), false);
    assert.equal(addPlayer(players, 'Zu viel'), players);
    assert.equal(new Set(players.list.map((p) => p.id)).size, MAX_PLAYERS, 'every player has their own id');
});

test('players: another player can be taken off the device, the one who is playing never', () => {
    let players = addPlayer(addPlayer(playersFrom(null, 'Flinker Fuchs'), 'Mutige Eule'), 'Schlauer Dachs');
    assert.equal(players.current, 'c');
    assert.equal(canRemove(players, 'c'), false, 'not oneself');
    assert.equal(removePlayer(players, 'c'), players);
    assert.equal(removePlayer(players, 'x'), players, 'nobody of that name');
    players = removePlayer(players, 'b');
    assert.deepEqual(players.list.map((p) => p.id), ['a', 'c']);
    assert.equal(players.current, 'c');
    // the free letter is given out again – which is why the save is deleted with the player
    assert.equal(addPlayer(players, 'Leiser Igel').current, 'b');
    // the first player can go too; their save is the one without a suffix
    assert.deepEqual(removePlayer(players, 'a').list.map((p) => p.id), ['c']);
});

test('players: names are picked from proposals – different ones, none that is taken, with the right ending', () => {
    const names = proposeNames(seeded(7), 6, ['Flinker Fuchs']);
    assert.equal(names.length, 6);
    assert.equal(new Set(names).size, 6);
    assert.ok(!names.includes('Flinker Fuchs'));
    const endings = { m: 'er', f: 'e', n: 'es' };
    for (const name of proposeNames(seeded(3), 40)) {
        const [adjective, animal] = name.split(' ');
        const found = PLAYER_ANIMALS.find((each) => each.name === animal);
        assert.ok(found, name);
        const stem = PLAYER_ADJECTIVES.find((each) => adjective === each + endings[found.g]);
        assert.ok(stem, `${name}: the adjective must agree with the animal`);
        assert.ok(name.length <= 18, `${name}: fits on a button`);
    }
});
