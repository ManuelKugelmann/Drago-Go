import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CHORES_PER_DAY, FIRST_DAY, QUESTS, QUESTS_PER_DAY } from '../src/data/quests.js';
import { VERSION, atTheFire, dayOf, drawGoals, today, count, board, glowOf, lightsOf, starsAt } from '../src/quests/rules.js';
import { QUEST_EVENTS, createQuestKeeper } from '../src/quests/keeper.js';
import { createStore } from '../src/storage/store.js';

const DAY = 24 * 60 * 60 * 1000;
const NOON = 20000 * DAY + DAY / 2;
const ALL = { friend: true, hungry: true, game: true, room: true, crystal: true, gems: true, meal: true, field: true, ripe: true, litter: true, tidy: true, market: true, library: true, sea: true };
const NEW_PLAYER = { friend: false, hungry: false, game: false, room: true };
const byId = (id) => QUESTS.find((goal) => goal.id === id);
const fresh = (now = NOON, possible = ALL) => today(null, now, possible, QUESTS, QUESTS_PER_DAY);

test('the pool is well formed', () => {
    assert.equal(new Set(QUESTS.map((goal) => goal.id)).size, QUESTS.length);
    for (const goal of QUESTS) {
        assert.ok(QUEST_EVENTS.includes(goal.event), `${goal.id}: known event`);
        assert.ok(Number.isInteger(goal.target) && goal.target >= 1);
        assert.ok(goal.needs.every((need) => need in ALL), `${goal.id}: known needs`);
        assert.ok(goal.text.length <= 28, `${goal.id}: short text`);
    }
});

test('every day gets three reachable goals, no event twice, one outside goal at most when others exist', () => {
    const states = [ALL, NEW_PLAYER, { ...ALL, hungry: false }, { ...ALL, game: false }, { ...ALL, room: false }, { friend: true, hungry: false, game: false, room: false, market: true, library: true, sea: true }];
    const seen = new Set();
    for (const possible of states) {
        for (let day = 20000; day < 20060; day++) {
            const goals = drawGoals(QUESTS, day, possible, QUESTS_PER_DAY).map(byId);
            assert.equal(goals.length, QUESTS_PER_DAY, `day ${day}: ${goals.map((goal) => goal.id)}`);
            assert.equal(new Set(goals.map((goal) => goal.event)).size, goals.length);
            for (const goal of goals) assert.ok(goal.needs.every((need) => possible[need]), `${goal.id} cannot be reached`);
            if (possible.friend) assert.ok(goals.filter((goal) => goal.outside).length <= 1, `day ${day}: ${goals.map((goal) => goal.id)}`);
            if (possible === ALL) assert.deepEqual(goals.map((goal) => Boolean(goal.chore)), [true, true, false], `day ${day}: work about the house, and something else`);
            goals.forEach((goal) => seen.add(goal.id));
        }
    }
    assert.equal(seen.size, QUESTS.filter((goal) => !goal.first).length); // every goal of the draw comes up some day
    assert.deepEqual(drawGoals(QUESTS, 20003, ALL, QUESTS_PER_DAY), drawGoals(QUESTS, 20003, ALL, QUESTS_PER_DAY));
    const week = new Set(Array.from({ length: 7 }, (_, n) => drawGoals(QUESTS, 20000 + n, ALL, QUESTS_PER_DAY).join()));
    assert.ok(week.size >= 4, 'the days differ');
});

test('today keeps the goals of the day and draws new ones the next day, or from a broken save', () => {
    const state = fresh();
    assert.deepEqual([state.version, state.day, state.full, state.fullDays], [VERSION, dayOf(NOON), false, 0]);
    // what is possible changes during the day: the goals stay
    assert.deepEqual(today(JSON.parse(JSON.stringify(state)), NOON + 3600e3, NEW_PLAYER, QUESTS, QUESTS_PER_DAY), state);
    const played = { ...state, goals: state.goals.map((goal) => ({ ...goal, count: 1 })), full: true, fullDays: 4 };
    const next = today(played, NOON + DAY, ALL, QUESTS, QUESTS_PER_DAY);
    assert.deepEqual([next.day, next.full, next.fullDays], [state.day + 1, false, 4]);
    assert.ok(next.goals.every((goal) => goal.count === 0 && !goal.done));
    for (const broken of [undefined, 'x', {}, { ...state, version: 0 }, { ...state, goals: 'no' }, { ...state, goals: [{ id: 'gone', count: 1 }] }]) {
        assert.deepEqual(today(broken, NOON, ALL, QUESTS, QUESTS_PER_DAY).goals, state.goals);
    }
    assert.equal(today({ ...state, fullDays: -3 }, NOON, ALL, QUESTS, QUESTS_PER_DAY).fullDays, 0);
    assert.equal(today({ ...state, goals: [{ id: 'gone', count: 1 }], fullDays: 12 }, NOON, ALL, QUESTS, QUESTS_PER_DAY).fullDays, 12, 'a goal that is not in the game any more takes no stars away');
});

test('events count towards their goal only, sums add up, and a goal finishes exactly once', () => {
    const state = { version: VERSION, day: dayOf(NOON), full: false, fullDays: 2, goals: [{ id: 'berries-5', count: 0, done: false }, { id: 'walk-600', count: 0, done: false }, { id: 'game-1', count: 0, done: false }] };
    assert.equal(count(state, 'dragon:fed', { friendId: 'a' }, QUESTS).state, state);
    assert.equal(count(state, 'berries:picked', { count: 0 }, QUESTS).state, state);
    let step = count(state, 'berries:picked', { count: 3 }, QUESTS);
    assert.deepEqual([step.state.goals[0].count, step.finished, step.full], [3, [], false]);
    assert.equal(state.goals[0].count, 0); // the given state is not changed
    step = count(step.state, 'berries:picked', { count: 3 }, QUESTS);
    assert.deepEqual([step.state.goals[0], step.finished], [{ id: 'berries-5', count: 5, done: true }, ['berries-5']]);
    const again = count(step.state, 'berries:picked', { count: 3 }, QUESTS);
    assert.deepEqual([again.state, again.finished], [step.state, []]);
    for (let n = 0; n < 6; n++) step = count(step.state, 'walk:stretch', { meters: 100 }, QUESTS);
    assert.deepEqual([step.finished, step.full, step.state.fullDays], [['walk-600'], false, 2]);
    step = count(step.state, 'game:won', { friendId: 'a', game: 'ride' }, QUESTS);
    assert.deepEqual([step.finished, step.full, step.state.full, step.state.fullDays], [['game-1'], true, true, 3]);
    assert.deepEqual(board(step.state, QUESTS).map((goal) => [goal.text, goal.count, goal.target, goal.done]),
        [['Pflücke 5 Beeren', 5, 5, true], ['Laufe 600 Meter', 600, 600, true], ['Gewinne ein Spiel', 1, 1, true]]);
});

test('full days only ever count up: a missed day or week takes nothing away', () => {
    let state = fresh(NOON);
    const finishDay = (from) => {
        let now = from;
        for (const goal of board(now, QUESTS)) for (let n = 0; n < goal.target; n++) now = count(now, byId(goal.id).event, { count: 1, meters: 1, ...byId(goal.id).only }, QUESTS).state;
        return now;
    };
    state = finishDay(state);
    assert.equal(state.fullDays, 1);
    state = today(state, NOON + 9 * DAY, ALL, QUESTS, QUESTS_PER_DAY); // more than a week later
    assert.equal(state.fullDays, 1);
    state = finishDay(state);
    assert.equal(state.fullDays, 2);
    assert.equal(finishDay(state).fullDays, 2); // one day counts once
});

// A keeper on a store in memory, a small event bus and a clock that the test moves.
function setUp({ possible = ALL } = {}) {
    const memory = new Map();
    const store = createStore({ get: async (key) => memory.get(key), set: async (key, text) => { memory.set(key, text); } });
    const listeners = new Map(), emitted = [], paid = [];
    const on = (name, fn) => { listeners.set(name, [...(listeners.get(name) ?? []), fn]); return () => listeners.set(name, listeners.get(name).filter((one) => one !== fn)); };
    const emit = (name, data) => { emitted.push([name, data]); for (const fn of listeners.get(name) ?? []) fn(data); };
    const clock = { now: NOON };
    const keeper = createQuestKeeper({
        ...store, on, emit, now: () => clock.now, possible: async () => possible, pool: QUESTS, perDay: QUESTS_PER_DAY,
        chores: CHORES_PER_DAY, earnStars: async (reason) => { paid.push(reason); return 2; }, startFood: 3, addFood: (have, gain) => Math.min(20, have + gain),
    });
    const settle = async () => { for (let n = 0; n < 20; n++) await new Promise((done) => setImmediate(done)); };
    return { keeper, store, emit, emitted, paid, clock, settle };
}

test('the keeper counts events from the start, pays each finished goal once and tells the others', async () => {
    const { keeper, store, emit, emitted, paid, settle } = setUp({ possible: { friend: true, hungry: true, market: true, library: true, sea: true } }); // of the work about the house only the market and feeding, of the rest only learning, going out and adventures
    const stop = keeper.start();
    await settle();
    const goals = (await keeper.view()).goals;
    assert.equal(goals.length, 3);
    const at = goals.findIndex(({ id }) => id === 'feed-1'), first = byId(goals[at].id);
    for (let n = 0; n < first.target + 2; n++) emit(first.event, { count: 1, friendId: 'a' }); // two more than needed, at once
    await settle();
    const view = await keeper.view();
    assert.deepEqual([view.goals[at].count, view.goals[at].done], [first.target, true]);
    assert.deepEqual(paid, ['quest']);
    assert.equal(first.id, 'feed-1');
    assert.equal(await store.load('food', 3), 3, 'berries are only had for tasks');
    assert.deepEqual(emitted.filter(([name]) => name === 'quest:done').map(([, data]) => data), [{ id: first.id, stars: 2, berries: 0 }]);
    const market = view.goals.findIndex(({ id }) => id === 'market-1');
    emit('market:dealt');
    await settle();
    assert.equal(await store.load('food', 3), 3);
    assert.deepEqual(emitted.filter(([name]) => name === 'quest:done')[1][1], { id: 'market-1', stars: 2, berries: 0 });
    assert.ok(emitted.some(([name]) => name === 'quests:changed'));
    assert.ok(!emitted.some(([name]) => name === 'berries:picked' && first.event !== 'berries:picked')); // the reward is not a picked berry
    stop();
    const last = [0, 1, 2].find((n) => n !== at && n !== market);
    emit(byId(view.goals[last].id).event, { count: 9, friendId: 'a' });
    await settle();
    assert.equal((await keeper.view()).goals[last].count, 0); // stopped: nothing counts
});

test('the keeper brings new goals on a new day and keeps the count of full days', async () => {
    const { keeper, emit, clock, settle, paid } = setUp();
    keeper.start();
    await settle();
    for (const goal of (await keeper.view()).goals) for (let n = 0; n < goal.target; n++) emit(byId(goal.id).event, { count: 1, meters: 1, friendId: 'a', ...byId(goal.id).only });
    await settle();
    let view = await keeper.view();
    assert.deepEqual([view.full, view.fullDays, paid.length], [true, 1, 3]);
    clock.now += DAY;
    const [next] = drawGoals(QUESTS, dayOf(clock.now), ALL, QUESTS_PER_DAY, CHORES_PER_DAY, view.goals.map(({ id }) => id));
    emit(byId(next).event, { friendId: 'a', ...byId(next).only }); // the first event of the new day already counts for the new goals
    await settle();
    view = await keeper.view();
    assert.deepEqual([view.full, view.fullDays], [false, 1]);
    assert.deepEqual(view.goals.map(({ count: many }) => many), [1, 0, 0]);
});

test('learning gives berries, and how many sums it takes is nowhere told', async () => {
    const { keeper, store, emit, clock, settle } = setUp({ possible: { friend: true } });
    keeper.start();
    for (let day = 0; day < 9; day++, clock.now += DAY) {
        const { goals } = await keeper.view(), learning = goals.find(({ id }) => byId(id).berries);
        if (!learning) continue;
        const before = await store.load('food', 3);
        emit(byId(learning.id).event, {});
        await settle();
        assert.equal(await store.load('food', 3), Math.min(20, before + byId(learning.id).berries), learning.id);
    }
    assert.ok(await store.load('food', 3) > 5);
    for (const { text, wish, aim, unit = '' } of QUESTS) assert.doesNotMatch([text, wish, aim, unit].join(' '), /Aufgabe/);
});

test('the quest rules stay pure', () => {
    for (const file of ['rules.js', 'keeper.js']) {
        const source = readFileSync(new URL(`../src/quests/${file}`, import.meta.url), 'utf8');
        assert.ok(!/Math\.random|Date\.now|document\.|window\./.test(source), file);
    }
});

test('walking counts in metres towards the walking goal', () => {
    const state = { version: VERSION, day: 1, goals: [{ id: 'walk-600', count: 0, done: false }], full: false, fullDays: 0 };
    const half = count(state, 'walk:stretch', { meters: 300 }, QUESTS);
    assert.deepEqual([half.state.goals[0].count, half.finished], [300, []]);
    const whole = count(half.state, 'walk:stretch', { meters: 600 }, QUESTS);
    assert.deepEqual([whole.state.goals[0].count, whole.state.goals[0].done, whole.finished, whole.full], [600, true, ['walk-600'], true]);
    assert.equal(count(state, 'walk:stretch', {}, QUESTS).state, state);
    assert.ok(QUEST_EVENTS.includes('walk:stretch'));
    assert.ok(QUESTS.every((goal) => QUEST_EVENTS.includes(goal.event)));
});

test('a goal for one mini-game counts only that game, and a found crystal counts', () => {
    const state = { version: VERSION, day: 1, goals: [{ id: 'gems-1', count: 0, done: false }, { id: 'crystal-1', count: 0, done: false }], full: false, fullDays: 0 };
    assert.equal(count(state, 'game:won', { friendId: 'a', game: 'pairs' }, QUESTS).state, state);
    assert.equal(count(state, 'game:won', { friendId: 'a' }, QUESTS).state, state);
    const won = count(state, 'game:won', { friendId: 'a', game: 'gems' }, QUESTS);
    assert.deepEqual(won.finished, ['gems-1']);
    const found = count(won.state, 'secret:found', { friendId: 'a', level: 'sea' }, QUESTS);
    assert.deepEqual([found.finished, found.full], [['crystal-1'], true]);
    assert.ok(QUEST_EVENTS.includes('secret:found'));
});

test('the new goals are only drawn when they can be reached, and never next to a goal of the same kind', () => {
    const drawn = new Set();
    for (let day = 0; day < 400; day++) {
        const goals = drawGoals(QUESTS, day, ALL, QUESTS_PER_DAY).map((id) => QUESTS.find((goal) => goal.id === id));
        assert.equal(goals.length, QUESTS_PER_DAY);
        assert.equal(new Set(goals.map((goal) => goal.event)).size, goals.length, 'two goals of one kind');
        for (const goal of goals) drawn.add(goal.id);
        const without = drawGoals(QUESTS, day, { ...ALL, crystal: false, gems: false }, QUESTS_PER_DAY);
        assert.ok(!without.includes('crystal-1') && !without.includes('gems-1'));
    }
    assert.deepEqual([...drawn].sort(), QUESTS.filter((goal) => !goal.first).map((goal) => goal.id).sort(), 'every goal of the draw comes up some day');
});

test('the very first day shows the fixed goals in order, and only then', () => {
    const first = today(null, NOON, NEW_PLAYER, QUESTS, QUESTS_PER_DAY, FIRST_DAY.goals);
    assert.deepEqual(first.goals.map((goal) => goal.id), FIRST_DAY.goals);
    assert.equal(first.first, true);
    const rules = FIRST_DAY.goals.map((id) => QUESTS.find((goal) => goal.id === id));
    assert.ok(rules.every(Boolean), 'every first-day goal is in the pool');
    assert.equal(new Set(rules.map((goal) => goal.event)).size, rules.length, 'no event twice');
    assert.equal(rules[0].text, 'Finde einen Drachen');
    assert.ok(FIRST_DAY.welcome.length <= 80);
    // the same day keeps them, also after an event; the next day the draw takes over
    const found = count(first, 'friend:new', {}, QUESTS);
    assert.deepEqual(found.finished, ['find-first']);
    assert.equal(found.state.first, true);
    assert.deepEqual(today(JSON.parse(JSON.stringify(found.state)), NOON + 3600e3, ALL, QUESTS, QUESTS_PER_DAY, FIRST_DAY.goals), found.state);
    const next = today(found.state, NOON + DAY, ALL, QUESTS, QUESTS_PER_DAY, FIRST_DAY.goals);
    assert.equal(next.first, undefined);
    assert.equal(next.goals.length, QUESTS_PER_DAY);
    // a child who already has a dragon, or a broken save, gets the usual draw
    assert.equal(today(null, NOON, ALL, QUESTS, QUESTS_PER_DAY, FIRST_DAY.goals).first, undefined);
    assert.equal(today({ version: 0 }, NOON, NEW_PLAYER, QUESTS, QUESTS_PER_DAY, FIRST_DAY.goals).first, undefined);
    // a goal made for the first day is never drawn
    for (let day = 20000; day < 20200; day++) {
        for (const possible of [ALL, NEW_PLAYER]) assert.ok(!drawGoals(QUESTS, day, possible, QUESTS_PER_DAY).includes('find-first'));
    }
});

test('the work about the house goes round: all of it comes within a few days, and nothing on two days running', () => {
    const chores = QUESTS.filter(({ chore }) => chore).map(({ id }) => id), days = Math.ceil(chores.length / CHORES_PER_DAY);
    for (const possible of [ALL, { ...ALL, hungry: false }, { ...ALL, field: false, ripe: false }]) {
        let state = null;
        const drawn = Array.from({ length: 60 }, (_, n) => { state = today(state, NOON + n * DAY, possible, QUESTS, QUESTS_PER_DAY); return state.goals.map(({ id }) => id); });
        drawn.forEach((ids, n) => {
            assert.ok(!n || !ids.some((id) => drawn[n - 1].includes(id)), `day ${n}: ${ids} after ${drawn[n - 1]}`);
            assert.ok(n + days >= drawn.length || new Set(drawn.slice(n, n + days + 1).flat().filter((id) => chores.includes(id))).size >= chores.filter((id) => byId(id).needs.every((need) => possible[need])).length - 1, `from day ${n}`);
        });
    }
    assert.ok(!drawGoals(QUESTS, 20003, { ...ALL, hungry: false }, QUESTS_PER_DAY).includes('feed-1'));
});

test('every goal has a picture for its lantern and a place where it is reached', () => {
    for (const goal of QUESTS) {
        assert.ok(['home', 'map'].includes(goal.at), goal.id);
        assert.ok(goal.picture === 'dragon' || existsSync(new URL(`../public/art/${goal.picture}.webp`, import.meta.url)), goal.picture);
        assert.equal(goal.outside === true, goal.at === 'map', `${goal.id}: outside is on the map`);
        assert.equal(typeof goal.go === 'string', goal.at === 'home', `${goal.id}: a tap leads there`);
    }
});

test('a lantern shows how near its goal is', () => {
    assert.deepEqual(lightsOf({ count: 0, target: 1, done: false }), { many: 0, lit: 0 });
    assert.deepEqual(lightsOf({ count: 3, target: 5, done: false }), { many: 5, lit: 3 });
    assert.deepEqual(lightsOf({ count: 250, target: 600, done: false }), { many: 6, lit: 2 });
    assert.deepEqual(lightsOf({ count: 599, target: 600, done: false }), { many: 6, lit: 5 });
    assert.deepEqual(lightsOf({ count: 600, target: 600, done: true }), { many: 6, lit: 6 });
    for (const goal of QUESTS) assert.ok(lightsOf({ count: 0, target: goal.target, done: false }).many <= 10, goal.id);
    assert.equal(glowOf({ count: 0, target: 5, done: false }), 0);
    assert.ok(glowOf({ count: 4, target: 5, done: false }) < 0.6, 'nearly done is not done');
    assert.equal(glowOf({ count: 5, target: 5, done: true }), 1);
});

test('at the fire who is up comes first and who sleeps lies beside; while all sleep there is room for one on a visit', () => {
    const late = { a: 'asleep', b: 'awake', c: 'asleep', d: 'tired' }, home = ['a', 'b', 'c', 'd'].map((id) => ({ friend: { id }, mood: 'happy' })), lateOf = ({ id }) => late[id];
    const names = ({ here }) => here.map(({ friend, late: how }) => `${friend.id} ${how}`);
    assert.deepEqual([atTheFire(home, lateOf, 3).visit, names(atTheFire(home, lateOf, 3))], [false, ['b awake', 'd tired', 'a asleep']]);
    const night = atTheFire(home, () => 'asleep', 3);
    assert.deepEqual([night.visit, names(night)], [true, ['a asleep', 'b asleep']]);
    assert.deepEqual(atTheFire([], lateOf, 3), { visit: true, here: [] });
});

test('the stars of the full days keep their places and do not lie on each other', () => {
    assert.deepEqual(starsAt(0), []);
    assert.deepEqual(starsAt(7), starsAt(8).slice(0, 7));
    const sky = starsAt(1000);
    assert.equal(sky.length, 40);
    for (const [n, star] of sky.entries()) {
        assert.ok(star.x >= 0 && star.x <= 1 && star.y >= 0 && star.y <= 1);
        for (const other of sky.slice(n + 1)) assert.ok(Math.hypot((star.x - other.x) * 360, (star.y - other.y) * 215) > 12, `${n}`);
    }
});
