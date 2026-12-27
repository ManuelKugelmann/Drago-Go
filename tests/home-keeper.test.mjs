import test from 'node:test';
import assert from 'node:assert/strict';
import { FOOD_LASTS } from '../src/care/care.js';
import { START_FOOD } from '../src/care/food.js';
import { EARNS } from '../src/care/growth.js';
import { FULL_REPLY, REPLIES, basketText, createKeeper } from '../src/home/keeper.js';
import { createStore } from '../src/storage/store.js';

const NOW = 1_800_000_000_000;
const FRIENDS = [
    { id: 'a', seed: 1, species: 'frostling', category: 'ice', subject: 'math', name: 'Frosti', since: NOW - 10 * FOOD_LASTS },
    { id: 'b', seed: 2, species: 'sandschnauz', category: 'desert', subject: 'math', name: 'Sandi', since: NOW },
];

async function keeperWith(friends = FRIENDS, more = {}) {
    const data = new Map();
    const store = createStore({ get: async (key) => data.get(key), set: async (key, text) => void data.set(key, text) });
    await store.save('friends', friends);
    for (const key in more) await store.save(key, more[key]);
    const stars = [], events = [];
    const keeper = await createKeeper({ ...store, earnStars: (reason) => stars.push(reason), emit: (name, data) => events.push([name, data]) });
    return { keeper, store, stars, events };
}

test('the residents carry mood, level and growth; nobody at home gives an empty list', async () => {
    const { keeper } = await keeperWith();
    const residents = keeper.residents(NOW);
    assert.deepEqual(residents.map((one) => one.friend.id).sort(), ['a', 'b']);
    for (const one of residents) {
        assert.equal(one.level, 1);
        assert.equal(one.friend.growth, 0);
        assert.ok(one.says.length > 0);
    }
    assert.deepEqual((await keeperWith([])).keeper.residents(NOW), []);
});

test('feeding a hungry dragon takes one berry, fills it and lets it grow a little', async () => {
    const { keeper, store, events } = await keeperWith();
    const hungry = keeper.residents(NOW).find((one) => one.canFeed);
    assert.equal(hungry.friend.id, 'a');
    const result = await keeper.feed('a', NOW);
    assert.deepEqual(result, { fed: true, thing: 'berry', says: REPLIES.feed });
    assert.equal(keeper.basket().food, START_FOOD - 1);
    assert.equal(await store.load('food', null), START_FOOD - 1);
    assert.equal((await store.load('growth', {})).a.xp, EARNS.feed);
    assert.equal(keeper.residents(NOW).find((one) => one.friend.id === 'a').canFeed, false);
    assert.deepEqual(events, [['dragon:fed', { friendId: 'a' }]]);
});

test('what it likes best comes first, lets it grow more and spares the berries', async () => {
    const friends = FRIENDS.map((one) => (one.id === 'a' ? { ...one, category: 'fire' } : one)), { keeper, store } = await keeperWith(friends, { food: 0, treats: { chili: 1, nut: 2 } });
    assert.deepEqual(keeper.basket(), { food: 0, treats: ['nut', 'chili'] });
    assert.equal(keeper.eats('a'), 'chili');
    assert.deepEqual(await keeper.feed('a', NOW), { fed: true, thing: 'chili', says: REPLIES.treat });
    assert.deepEqual(await store.load('treats', null), { nut: 2 });
    assert.equal((await store.load('growth', {})).a.xp, EARNS.treat);
    assert.equal(keeper.eats('a'), null, 'nuts are for others, berries there are none');
});

test('a full dragon and an empty basket keep the berries and say why', async () => {
    const { keeper, events } = await keeperWith();
    assert.deepEqual(await keeper.feed('b', NOW), { fed: false, says: FULL_REPLY });
    assert.equal(keeper.basket().food, START_FOOD);
    assert.deepEqual(events, []);
    const empty = await keeperWith(FRIENDS, { food: 0 });
    assert.deepEqual(await empty.keeper.feed('a', NOW), { fed: false, says: basketText(0) });
    assert.deepEqual(await empty.keeper.feed('nobody', NOW), { fed: false, says: '' });
});

test('a solved task and a won game give stars, care and growth; five tasks make level 2', async () => {
    const { keeper, stars, store, events } = await keeperWith();
    assert.equal(await keeper.learned('a', 'game', NOW, 'pyramid'), REPLIES.game);
    assert.deepEqual(stars, ['game']);
    assert.deepEqual(events, [['game:won', { friendId: 'a', game: 'pyramid' }]]);
    assert.equal((await store.load('growth', {})).a.xp, EARNS.game);
    const second = await keeperWith();
    const says = [];
    for (let i = 0; i < 5; i++) says.push(await second.keeper.learned('a', 'task', NOW));
    assert.equal(says[0], REPLIES.task);
    assert.equal(says[4], 'Ich bin gewachsen! Jetzt bin ich Stufe\u00a02.');
    assert.equal(second.keeper.residents(NOW).find((one) => one.friend.id === 'a').level, 2);
    assert.equal(await second.keeper.learned('a', 'cheating', NOW), '');
    assert.equal(second.stars.length, 5);
    assert.deepEqual(second.events[0], ['task:solved', { friendId: 'a' }]);
    assert.equal(second.events.length, 5);
});

test('after an adventure the keeper reads again what was stored', async () => {
    const { keeper, store } = await keeperWith();
    await store.save('growth', { a: { xp: 60, day: 0, today: 0 } });
    assert.equal(keeper.residents(NOW).find((one) => one.friend.id === 'a').level, 1);
    await keeper.reload();
    assert.equal(keeper.residents(NOW).find((one) => one.friend.id === 'a').level, 2);
});

test('back from an adventure the dragon tells that it has grown, or that it was fun, or nothing', async () => {
    const { keeper, store } = await keeperWith();
    assert.equal(await keeper.returned('a', 1, false), '');
    assert.equal(await keeper.returned('a', 1, true), REPLIES.adventure);
    await store.save('growth', { a: { xp: 60, day: 0, today: 0 } });
    await keeper.reload(); // a daily goal, finished on the way
    assert.equal(await keeper.returned('a', 1, true), 'Ich bin gewachsen! Jetzt bin ich Stufe\u00a02.');
    assert.equal(await keeper.returned('a', 2, true), REPLIES.adventure);
});

test('the basket tells its berries in proper German', () => {
    assert.equal(basketText(1), 'Im Korb: 1 Beere');
    assert.equal(basketText(7), 'Im Korb: 7 Beeren');
    assert.match(basketText(0), /leer/);
});

test('a ribbon is tied and taken off, and stays with the dragon', async () => {
    const { keeper, store } = await keeperWith();
    assert.equal(await keeper.tie('b'), true);
    assert.deepEqual((await store.load('friends', [])).map((one) => Boolean(one.ribbon)), [false, true]);
    assert.equal(keeper.residents(NOW).find((one) => one.friend.id === 'b').friend.ribbon, true);
    assert.equal(await keeper.tie('b'), false);
    assert.deepEqual(await store.load('friends', []), FRIENDS);
});
