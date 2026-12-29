import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_PLAYER, addPlayer, addressed, canAdd, canRemove, choosePlayer, removePlayer, currentName, hasChosenName, isTaken, onShelf, playersFrom, proposeNames, renameCurrent, saveSuffix, tidyName } from '../src/storage/players-value.js';
import { MAX_PLAYERS, NAME_LETTERS, PLAYER_ADJECTIVES, PLAYER_ANIMALS } from '../src/data/players.js';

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

test('players: a typed name is tidied up, and nothing but spaces or marks is none', () => {
    assert.equal(tidyName('  Mia   Sofie '), 'Mia Sofie');
    assert.equal(tidyName('Jo\u0308rg\nX'), 'Jörg X', 'one letter for ö, no line break');
    assert.equal(tidyName('\u202egro\u202c'), 'gro', 'no hidden marks that turn the writing round');
    assert.equal(tidyName('🐉'), '🐉');
    for (const none of ['', '   ', '...', '\n', '-']) assert.equal(tidyName(none), '');
    const long = tidyName('Drachenreiterin von Hohenstein');
    assert.ok([...long].length <= NAME_LETTERS && !long.endsWith(' '));
    assert.equal(tidyName('<b>Max</b>'), '<b>Max</b>', 'only text: it is always written with textContent');
});

test('players: a new name keeps the player and the save; two of the same name are told apart', () => {
    const two = addPlayer(playersFrom(null, 'Flinker Fuchs'), 'Mia'), renamed = renameCurrent(two, 'Drachenmia');
    assert.deepEqual(renamed, { current: 'b', list: [{ id: 'a', name: 'Flinker Fuchs' }, { id: 'b', name: 'Drachenmia', named: true }] });
    assert.ok(hasChosenName(renamed) && hasChosenName(two), 'a new player has chosen a name');
    assert.ok(!hasChosenName(playersFrom(null, 'Flinker Fuchs')), 'the very first one is asked at the first start');
    assert.equal(addressed('Hallo{name}! Komm mit.', renamed), 'Hallo, Drachenmia! Komm mit.');
    assert.equal(addressed('Hallo{name}!', renameCurrent(two, 'A $& B')), 'Hallo, A $& B!', 'whatever a child types');
    assert.equal(addressed('Hallo{name}! Komm mit.', playersFrom(null, 'Flinker Fuchs')), 'Hallo! Komm mit.', 'the game does not call a child by a name it has not chosen');
    assert.equal(currentName(two), 'Mia', 'the old record is left alone');
    assert.deepEqual(playersFrom(JSON.parse(JSON.stringify(renamed)), 'x'), renamed, 'and it is read back like that');
    assert.ok(isTaken(two, 'flinker fuchs') && isTaken(two, 'MIA'));
    assert.ok(!isTaken(two, 'mia', 'b'), 'one may keep the own name');
});

test('on the shelf of a player stand the most grown dragons, the greatest in the middle', () => {
    const friends = ['a', 'b', 'c', 'd'].map((id, since) => ({ id, since })), ids = (sizes, most) => onShelf(friends, sizes, most).map(({ id }) => id).join('');
    assert.equal(ids({ d: 0.9, b: 0.5 }), 'bda');
    assert.equal(ids({}), 'bac', 'as old as each other: who came first');
    assert.equal(ids({ c: 1 }, 1), 'c');
    assert.deepEqual(onShelf([], {}), []);
    assert.equal(friends.map(({ id }) => id).join(''), 'abcd', 'the list itself stays as it is');
});
