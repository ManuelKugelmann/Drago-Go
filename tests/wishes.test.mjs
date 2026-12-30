import assert from 'node:assert/strict';
import { test } from 'node:test';
import { proposals, wishes } from '../src/base/wishes.js';
import { QUIET_GAMES, WISH_LINES, wishLine } from '../src/data/wishes.js';
import { GAMES } from '../src/games/games.js';

const IDS = GAMES.map((game) => game.id);
const resident = (changes = {}, id = 'a') => ({ friend: { id }, food: 90, learning: 90, mood: 'happy', ...changes });
const SICK = { food: 0, learning: 0, mood: 'sick' };
const kinds = (list) => list.map((wish) => wish.kind);

test('the basket, the tasks and one more wish, none twice, the same all day', () => {
    for (let n = 1; n <= IDS.length; n++) for (let day = 0; day < 30; day++) for (const mood of [{}, SICK, { food: 10, mood: 'hungry' }]) {
        const list = wishes(resident(mood), IDS.slice(0, n), day);
        assert.equal(list.length, 3, `${n} games, day ${day}`);
        assert.deepEqual(kinds(list).slice(0, 2), ['basket', 'task']);
        assert.equal(new Set(list.map((wish) => wish.kind + wish.id)).size, list.length);
        assert.deepEqual(list, wishes(resident(mood), IDS.slice(0, n), day));
    }
});

test('one that is sick wants no adventure; basket and tasks are always there', () => {
    for (let day = 0; day < 15; day++) assert.equal(kinds(wishes(resident(SICK), IDS, day))[2], 'game');
    assert.deepEqual(kinds(wishes(resident(), [], 1)).slice(0, 2), ['basket', 'task']);
});

test('has something to be bought, that is the wish of the day, whoever is asked', () => {
    for (let day = 0; day < 15; day++) for (const mood of [{}, SICK]) assert.deepEqual(kinds(wishes(resident(mood), IDS, day, ['kitchen'], { first: 'errand' })), ['basket', 'task', 'errand']);
});

test('what the child does not know yet is not wished for: a game comes in its place, another one every day', () => {
    const days = Array.from({ length: 30 }, (_, day) => wishes(resident(), IDS, day, [], { shut: ['adventure', 'photo'] })[2]);
    assert.ok(days.every(({ kind }) => kind === 'game'));
    assert.ok(new Set(days.map(({ id }) => id)).size >= IDS.length / 2);
    assert.ok(Array.from({ length: 30 }, (_, day) => wishes(resident(), IDS, day, [], { shut: ['photo'] })[2]).some(({ kind }) => kind === 'adventure'));
});

test('a dragon that is worn out wishes for something quiet, wherever it is', () => {
    for (const id of QUIET_GAMES) assert.ok(IDS.includes(id), id);
    for (let day = 0; day < 40; day++) for (const here of [[], ['race', 'ride'], ['race', 'kitchen']]) assert.ok(QUIET_GAMES.includes(wishes(resident(SICK), IDS, day, here)[2].id), `day ${day}`);
    assert.equal(wishes(resident(SICK), ['race'], 3)[2].id, 'race', 'nothing quiet fits it');
});

test('every game comes up within as many days as there are games, and for a well one within four times as many', () => {
    for (let n = 1; n <= IDS.length; n++) for (const id of ['a', 'b', 'c', 'd']) for (const from of [0, 20444]) for (const [how, times] of [[SICK, 2], [{}, 4]]) {
        const seen = new Set();
        for (let day = from; day < from + times * n + 1; day++) for (const wish of wishes(resident(how, id), IDS.slice(0, n), day)) if (wish.id) seen.add(wish.id);
        const quiet = how === SICK ? IDS.slice(0, n).filter((one) => QUIET_GAMES.includes(one)).length : 0;
        assert.equal(seen.size, quiet || n, `${n} games for ${id}, ${times}`);
    }
});

test('tomorrow brings something else, and now and then the adventure', () => {
    const days = Array.from({ length: 9 }, (_, day) => wishes(resident(), IDS, day));
    for (let i = 1; i < days.length; i++) assert.notDeepEqual(days[i], days[i - 1]);
    assert.ok(days.filter((list) => kinds(list).includes('adventure')).length >= 2);
});

test('in a place a dragon thinks of what belongs there, and of something else only where that is not enough', () => {
    const here = ['race', 'ride', 'double'], played = (list) => list.filter(({ kind }) => kind === 'game').map(({ id }) => id);
    for (let day = 0; day < 20; day++) assert.ok(played(wishes(resident(), IDS, day, here)).every((id) => here.includes(id)), `day ${day}`);
    const all = (where) => new Set(Array.from({ length: 20 }, (_, day) => played(wishes(resident(), IDS, day, where))).flat());
    assert.ok(all(['race']).has('race') && all(['race']).size > 1);
    assert.ok(all(['nowhere']).size > 3);
});

test('every wish has a line; a game without one is wished for by its name', () => {
    for (const kind of ['basket', 'task', 'adventure', 'photo', 'errand']) assert.ok(wishLine({ kind }), kind);
    for (const id of Object.keys(WISH_LINES)) assert.ok(['basket', 'empty', 'task', 'adventure', 'photo', 'errand', 'other', ...IDS].includes(id), id);
    assert.deepEqual([{ food: 3 }, { food: 0 }].map((state) => wishLine({ kind: 'basket', ...state })), [WISH_LINES.basket, WISH_LINES.empty]);
    assert.equal(wishLine({ kind: 'game', id: 'new', name: 'Neues Spiel' }), 'Neues Spiel');
});

test('the child can propose every other game out of the chest, a few at a time, and comes back to the wishes', () => {
    const games = GAMES.map(({ id, name }) => ({ id, name })), own = wishes(resident(), IDS, 5), pages = proposals(own, games, true);
    assert.deepEqual(pages[0], [...own, { kind: 'other' }]);
    for (const page of pages) { assert.ok(page.length <= 4); assert.equal(page.at(-1).kind, 'other'); }
    const offered = pages.flat().filter((wish) => wish.kind === 'game').map((wish) => wish.id);
    assert.deepEqual([...offered].sort(), [...IDS].sort());
    assert.equal(pages.flat().filter((wish) => wish.kind === 'photo').length, 1, 'and a photo');
    const only = [{ kind: 'basket' }, { kind: 'game', id: IDS[0] }], posing = [...only, { kind: 'photo' }];
    assert.deepEqual(proposals(only, games.slice(0, 1), true), [[...only, { kind: 'other' }], [{ kind: 'photo' }, { kind: 'other' }]]);
    assert.deepEqual(proposals(posing, games.slice(0, 1), true), [posing], 'no chest without anything else');
    assert.deepEqual(proposals(only, games.slice(0, 1)), [only], 'no photo where the camera belongs to the meeting');
    assert.deepEqual(proposals([], []), [[]]);
});
