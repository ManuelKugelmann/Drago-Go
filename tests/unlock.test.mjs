import test from 'node:test';
import assert from 'node:assert/strict';
import { closedRooms, dig, discover, homeNow, tasksLeft, validBase } from '../src/base/rules.js';
import { homeLayout } from '../src/base/layout.js';
import { DISCOVERIES, ROOMS } from '../src/data/base.js';
import { QUESTS, QUESTS_PER_DAY } from '../src/data/quests.js';
import { UNLOCKS } from '../src/data/unlocks.js';
import { STARS_FOR } from '../src/garden/stars.js';
import { drawGoals } from '../src/quests/rules.js';
import { createStore } from '../src/storage/store.js';
import { beginWith, isOpen, knownOf, nextToShow, reachable, withShown } from '../src/unlock/rules.js';
import { createOrder } from '../src/unlock/order.js';

const ALL = UNLOCKS.map(({ id }) => id), WAYS = DISCOVERIES.filter(({ shown }) => shown);
const newStore = () => { const data = new Map(), store = createStore({ get: async (key) => data.get(key), set: async (key, text) => void data.set(key, text) }); return { ...store, ...createOrder(store) }; };
const cleared = (base, id) => { let next = base; while (tasksLeft(next, id)) next = dig(next, id); return discover(next, 0, id, true); };

test('unlock: a save from before the order has everything open and is shown nothing', async () => {
    for (const [key, value] of [['friends', [{ id: 'a' }]], ['stars', 1], ['grade', 3]]) {
        const store = newStore();
        await store.save(key, value);
        if (key !== 'grade') await store.beginOrder(); // a save so old that it has no class yet
        const known = await store.knownNow(), open = await store.whatIsOpen();
        assert.equal(known, null, key);
        for (const id of [...ALL, 'sea']) assert.ok(open(id), id);
        for (const where of ['home', 'dragon', 'map']) assert.equal(nextToShow(known, 10_000, where), null);
        await store.keepShown('garden');
        assert.equal(await store.load('unlocks', null), null, 'and stays without a mark');
    }
    assert.deepEqual([...closedRooms(homeNow(null, null))].sort(), ['play', 'sea'], 'only what had to be dug before');
});

test('unlock: the pages for developing leave the save as it is', async () => {
    for (const [how, open] of [[{ all: true }, true], [{ anew: true }, false]]) {
        const store = newStore(), order = createOrder(store, how);
        await order.beginOrder();
        assert.equal((await order.whatIsOpen())('chest'), open);
        await order.keepShown('chest');
        assert.ok((await order.whatIsOpen())('chest'));
        assert.equal(await store.load('unlocks', null), null);
    }
});

test('unlock: every player on a device has a mark of their own', async () => {
    const [first, second] = [newStore(), newStore()];
    await first.save('grade', 2);
    await first.save('friends', [{ id: 'a' }]);
    await second.beginOrder();
    assert.equal(await first.knownNow(), null);
    assert.deepEqual(await second.knownNow(), []);
    const [older, newer] = [await first.whatIsOpen(), await second.whatIsOpen()];
    for (const id of ALL) assert.ok(older(id) && !newer(id), id);
});

test('unlock: a child that stops in the middle of the first questions still begins with the order, and goes on in it', async () => {
    const store = newStore();
    await store.beginOrder();
    await store.beginOrder(); // it comes back later, still without a class
    assert.deepEqual(await store.knownNow(), []);
    await store.update('stars', 0, (stars) => stars + 12);
    await store.save('friends', [{ id: 'a' }]);
    assert.deepEqual(await store.knownNow(), [], 'the first star and the first dragon do not make it an old save');
    await store.keepShown('library');
    await store.beginOrder();
    assert.deepEqual(await store.knownNow(), ['library']);
    assert.deepEqual(beginWith(null, [], 0), []);
    assert.deepEqual(knownOf(['garden', 'no such thing', 'library']), ['library', 'garden']);
});

test('unlock: one thing a visit, in the order, each where it is', () => {
    let known = [];
    assert.equal(nextToShow(known, UNLOCKS[0].stars - 1, 'home'), null);
    assert.equal(nextToShow(known, 1000, 'home').id, ALL[0], 'the first, however many stars there are');
    assert.equal(nextToShow(known, 1000, 'map').id, 'portals', 'what is at home does not hold it up');
    const met = [];
    for (let visit = 0; visit < ALL.length; visit++) {
        const one = nextToShow(known, 1000, 'home') ?? nextToShow(known, 1000, 'dragon') ?? nextToShow(known, 1000, 'map');
        met.push(one.id);
        known = withShown(known, one.id);
    }
    assert.deepEqual(known, ALL);
    assert.deepEqual([...met].sort(), [...ALL].sort());
    for (const where of ['home', 'dragon', 'map']) assert.equal(nextToShow(known, 1000, where), null);
});

test('unlock: a child whose dragons always need something when it comes still gets to everything in the home', () => {
    let known = [];
    for (let one; (one = nextToShow(known, 1000, 'home'));) known = withShown(known, one.id);
    assert.deepEqual(known, UNLOCKS.filter(({ where }) => where === 'home').map(({ id }) => id));
    for (const id of ['garden', 'market', 'train', 'hollow']) assert.ok(known.includes(id), id);
    assert.equal(nextToShow(known, 1000, 'dragon').id, 'chest', 'and what a dragon shows comes later');
});

// The market was only reached through the station until 31 December 2026, and its stones were kept as `market`: { known, base } as such a save has them -> what is open today, and what is still shown.
test('unlock: whoever could go to the market can still go, by every way they had', () => {
    const upTo = (id) => ALL.slice(0, ALL.indexOf(id) + 1), before = ALL.slice(0, ALL.indexOf('market')), three = ['market', 'cart', 'train'];
    const rows = [
        ['a save from before the order', null, null, three, []],
        ['the station is not shown yet', before, null, [], three],
        ['it is shown, its stones still lie there', upTo('market'), null, ['market'], ['cart', 'train']],
        ['some of them are cleared', upTo('market'), { dug: { market: { a: 1 } } }, ['market'], ['cart', 'train']],
        ['all of them are', upTo('market'), { done: { market: true } }, three, []],
        ['cleared before anybody showed it', before, { done: { market: true } }, three, []],
        ['today: cart', upTo('cart'), null, ['market', 'cart'], ['train']],
        ['today: train, its stones lie', upTo('train'), null, ['market', 'cart'], []],
        ['today: train', upTo('train'), { done: { train: true } }, three, []],
    ];
    for (const [name, known, stored, open, shown] of rows) {
        const { done } = homeNow(stored, known);
        assert.deepEqual(three.filter((id) => isOpen(known, done, id)), open, name);
        const told = [];
        for (let now = known, one; (one = nextToShow(now, 1000, 'home', done)); now = withShown(now, one.id)) told.push(one.id);
        assert.deepEqual(told.filter((id) => three.includes(id)), shown, `${name}: what a dragon shows`);
    }
    assert.equal(tasksLeft(validBase({ dug: { market: { a: 1 } } }), 'train'), tasksLeft(validBase(null), 'train') - 1, 'what was cleared stays cleared');
});

test('unlock: nothing ever closes again', () => {
    let known = [], base = validBase(null), before = [];
    for (const id of ALL) {
        known = withShown(known, id);
        assert.deepEqual(withShown(known, id), known);
        if (WAYS.some((one) => one.id === id)) {
            assert.ok(!isOpen(known, base.done, id), `${id}: first the stones`);
            assert.equal(tasksLeft(base, id), 3, id);
            base = cleared(base, id);
        }
        const open = ALL.filter((one) => isOpen(known, base.done, one));
        assert.ok(before.every((one) => open.includes(one)) && open.includes(id), id);
        before = open;
    }
});

test('unlock: at every step the goals of a day name only what is open, and there are enough of them', () => {
    const rich = { friend: true, hungry: true, game: true, room: true, crystal: true, gems: true, meal: true, field: true, ripe: true, litter: true, tidy: true }, poor = { friend: true, game: true };
    for (let step = 0; step <= ALL.length; step++) for (const clears of [true, false]) {
        const known = ALL.slice(0, step), done = clears ? Object.fromEntries(known.map((id) => [id, true])) : {}, open = (id) => isOpen(known, done, id);
        for (const today of [rich, poor]) {
            const possible = reachable(today, open);
            for (let day = 20000; day < 20060; day++) {
                const goals = drawGoals(QUESTS, day, possible, QUESTS_PER_DAY).map((id) => QUESTS.find((goal) => goal.id === id));
                assert.equal(goals.length, QUESTS_PER_DAY, `step ${step}, day ${day}`);
                assert.ok(goals.filter(({ outside }) => outside).length <= 1, `step ${step}, day ${day}: ${goals.map(({ id }) => id)}`);
                for (const { id, go } of goals) {
                    if (go === 'market') assert.ok(open('market'), id);
                    if (go === 'farm') assert.ok(open('garden'), id);
                    if (go === 'lesson') assert.ok(open('library'), id);
                    if (go === 'island') assert.ok(open('sea'), id);
                }
            }
        }
    }
});

test('unlock: the things come after the first dragon and apart from each other, their words are short', () => {
    const first = 5 * STARS_FOR.task + STARS_FOR.dragon;
    for (const [i, { id, stars, line, where }] of UNLOCKS.entries()) {
        assert.ok(!i || stars >= UNLOCKS[i - 1].stars + 5, id);
        assert.ok(line.length <= 60 && ['home', 'dragon', 'map'].includes(where), id);
    }
    assert.ok(UNLOCKS.find(({ id }) => id === 'library').stars <= first, 'lessons are there as soon as somebody asks for tasks');
    for (const { id, cost, room } of WAYS) assert.ok(ALL.includes(id) && cost === 0 && ROOMS.some((one) => one.id === room), id);
    for (const { brings } of DISCOVERIES) assert.ok(!brings || ALL.includes(brings));
    assert.ok(!WAYS.some(({ room }) => ['pantry', 'nest', 'sky'].includes(room)), 'kitchen, nests and the way out are there from the start');
});

test('unlock: the dragon that shows a way stands before its stones, and nobody is in two places', () => {
    const friends = ['a', 'b', 'c'].map((id, since) => ({ friend: { id, category: 'fire', since }, mood: 'happy' })), closed = closedRooms(validBase(null));
    const rooms = homeLayout(friends, closed, new Map([['b', 'nest']]), '0/day', { friend: 'b', room: 'nook' });
    assert.deepEqual(rooms.find(({ id }) => id === 'nook').friends, ['b']);
    assert.deepEqual(rooms.flatMap((room) => room.friends).sort(), ['a', 'b', 'c']);
    assert.ok(homeLayout(friends, closed).find(({ id }) => id === 'nook').friends.length === 0);
});
