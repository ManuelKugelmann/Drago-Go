// What the dragons say about the goals of the day: they ask for what is open, tell what has come nearer, and never repeat themselves at once.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GOAL_WORDS, QUESTS } from '../src/data/quests.js';
import { needMark } from '../src/kit/outlines.js';
import { callFor, newsOf, wishFor } from '../src/quests/telling.js';

const goal = (id, count = 0) => ({ id, count, done: count >= QUESTS.find((one) => one.id === id).target });
const news = (before, after, full = false) => newsOf({ before, after, full }, QUESTS, GOAL_WORDS);

test('every goal has words a dragon can say, and says how far it is at counts that are reached', () => {
    for (const { id, aim, unit, wish, part, tells = [], target, event } of QUESTS) {
        assert.ok(wish.length <= 74, `${id}: ${wish}`);
        assert.ok(GOAL_WORDS.call(aim).length <= 38, `${id}: ${aim}`);
        assert.ok(GOAL_WORDS.done(aim, 2).length <= 86 && GOAL_WORDS.done(aim, 0).toLowerCase().includes(aim.toLowerCase()), `${id}: ${GOAL_WORDS.done(aim, 2)}`);
        assert.equal(Boolean(part), tells.length > 0, id);
        assert.ok(tells.every((at, i) => at > 0 && at < target && (i === 0 || at > tells[i - 1])), id);
        if (unit) assert.ok(GOAL_WORDS.onWay(target - 1, target, unit).length <= 30, id);
        for (const at of tells) assert.doesNotMatch(part(at, target), /undefined|NaN/, id);
        assert.ok(event);
    }
    assert.ok(needMark('goal'));
});

test('the dragons ask for another open goal every time and now and then name the place; when all are reached they are quiet', () => {
    const goals = [goal('feed-1', 1), goal('berries-5', 4), goal('walk-600')], said = [0, 1, 2, 3].map((turn) => wishFor(goals, turn, QUESTS, GOAL_WORDS));
    assert.deepEqual(said, ['Schon 4 von 5 Beeren im Korb!', 'Laufen wir heute 600 Meter zusammen?', GOAL_WORDS.where, said[0]]);
    assert.equal(callFor(goals, 0, QUESTS, GOAL_WORDS), 'Schon 4 von 5 Beeren!');
    assert.equal(callFor(goals, 1, QUESTS, GOAL_WORDS), 'Heute dran: 600 Meter!');
    const all = [goal('feed-1', 1), goal('berries-5', 5)];
    assert.equal(wishFor(all, 0, QUESTS, GOAL_WORDS), null);
    assert.equal(callFor(all, 5, QUESTS, GOAL_WORDS), null);
});

test('progress is told at a few steps, also when a count jumps over one, and a goal that is reached at once', () => {
    assert.equal(news([goal('berries-5', 1)], [goal('berries-5', 2)]), null);
    assert.equal(news([goal('berries-5', 2)], [goal('berries-5', 4)]), 'Schon 4 von 5 Beeren im Korb!');
    assert.match(news([goal('walk-600', 150)], [goal('walk-600', 250)]), /250 von 600/);
    assert.match(news([goal('learn-1')], [goal('learn-1', 1)]), /geschafft.*2 Beeren/);
    assert.doesNotMatch(news([goal('game-1')], [goal('game-1', 1)]), /Beeren/);
    assert.equal(news([goal('game-1')], [goal('game-1', 1)], true), GOAL_WORDS.full);
});
