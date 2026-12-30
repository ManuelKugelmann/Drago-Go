import test from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_PLAYER, addPlayer, addressed, canAdd, canRemove, choosePlayer, removePlayer, currentName, isTaken, onShelf, playersFrom, renameCurrent, saveSuffix, tidyName, wasAsked } from '../src/storage/players-value.js';
import { FORMER_DEFAULTS, MAX_PLAYERS, NAMELESS, NAME_LETTERS } from '../src/data/players.js';

test('players: the first player keeps the old save, every other gets a save of their own', () => {
    assert.equal(saveSuffix(FIRST_PLAYER), '');
    assert.equal(saveSuffix('b'), '#b');
    const fresh = playersFrom(null);
    assert.deepEqual(fresh, { current: FIRST_PLAYER, list: [{ id: FIRST_PLAYER, name: '' }] });
    const two = addPlayer(fresh, 'Mutige Eule');
    assert.equal(two.current, 'b', 'the new player plays at once');
    assert.equal(currentName(two), 'Mutige Eule');
    assert.equal(currentName(choosePlayer(two, FIRST_PLAYER)), '');
    assert.equal(choosePlayer(two, 'z'), two, 'an unknown player changes nothing');
});

test('players: a broken or foreign record never loses the first save', () => {
    for (const broken of [undefined, 'text', { list: 'no' }, { current: 'b', list: [] }, { current: 'a', list: [{ id: 'A1', name: 'x' }, { id: 'b' }] }]) {
        const players = playersFrom(broken);
        assert.equal(players.current, FIRST_PLAYER, JSON.stringify(broken));
        assert.equal(players.list.length, 1);
    }
    const kept = playersFrom({ current: 'q', list: [{ id: 'a', name: 'Eins', named: true }, { id: 'b', name: 'Zwei' }, { id: 'b', name: 'Doppelt' }] });
    assert.deepEqual(kept, { current: 'a', list: [{ id: 'a', name: 'Eins', named: true }, { id: 'b', name: 'Zwei' }] });
});

test('players: the device holds a handful of players, then no more', () => {
    let players = playersFrom(null);
    for (let i = 1; i < MAX_PLAYERS; i++) players = addPlayer(players, `Name ${i}`);
    assert.equal(players.list.length, MAX_PLAYERS);
    assert.equal(canAdd(players), false);
    assert.equal(addPlayer(players, 'Zu viel'), players);
    assert.equal(new Set(players.list.map((p) => p.id)).size, MAX_PLAYERS, 'every player has their own id');
});

test('players: another player can be taken off the device, the one who is playing never', () => {
    let players = addPlayer(addPlayer(playersFrom(null), 'Mutige Eule'), 'Schlauer Dachs');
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

test('players: nobody has to write a name, and names the game had made up are none', () => {
    const players = addPlayer(playersFrom(null), '');
    assert.ok(!wasAsked(playersFrom(null)) && wasAsked(renameCurrent(playersFrom(null), '')) && wasAsked(players), 'and is asked only once');
    assert.deepEqual(players.list.map(({ name }) => name), ['', '']);
    assert.deepEqual(playersFrom(JSON.parse(JSON.stringify(players))), players, 'two without a name stay two');
    assert.equal(currentName(playersFrom({ current: 'a', list: [{ id: 'a', name: 'Lustige Robbe' }] })), '');
    for (const name of FORMER_DEFAULTS) assert.equal(currentName(playersFrom({ current: 'b', list: [{ id: 'a', name: 'Mia', named: true }, { id: 'b', name, named: true }] })), '', name);
    assert.ok(NAMELESS.length <= NAME_LETTERS, 'fits on its sign');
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
    const two = addPlayer(playersFrom(null), 'Mia'), renamed = renameCurrent(two, 'Drachenmia');
    assert.deepEqual(renamed, { current: 'b', list: [{ id: 'a', name: '' }, { id: 'b', name: 'Drachenmia', named: true }] });
    assert.equal(addressed('Hallo {you}! Komm mit.', renamed), 'Hallo Drachenmia! Komm mit.');
    assert.equal(addressed('Glut freut sich auf dich{name}!', renamed), 'Glut freut sich auf dich, Drachenmia!');
    assert.equal(addressed('Hallo {you}!', renameCurrent(two, 'A $& B')), 'Hallo A $& B!', 'whatever a child types');
    assert.equal(addressed('Hallo {you}! Komm mit.', playersFrom(null)), 'Hallo du! Komm mit.');
    assert.equal(addressed('Glut freut sich auf dich{name}!', playersFrom(null)), 'Glut freut sich auf dich!');
    assert.equal(currentName(two), 'Mia', 'the old record is left alone');
    assert.deepEqual(playersFrom(JSON.parse(JSON.stringify(renamed))), renamed, 'and it is read back like that');
    assert.ok(isTaken(two, 'MIA') && !isTaken(two, ''));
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
