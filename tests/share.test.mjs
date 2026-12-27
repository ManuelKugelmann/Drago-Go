import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { GAMES_SHARE, SHARE } from '../src/data/share.js';
import { START, isThere, spent, tasksDue } from '../src/tasks/share.js';

const PER_TASK = 14; // s a child takes about for one

/** So many seconds in a place where `task` of the time is questions -> which part of all the time went into tasks */
function afternoon(seconds, task = 0) {
    let owed = START, tasks = 0, all = 0, rest = 0, runs = 0;
    while (all < seconds) {
        owed = spent(owed, 1, task);
        all += 1; tasks += task; rest -= 1;
        const many = tasksDue(owed);
        if (!many || rest > 0) continue;
        owed = spent(owed, many * PER_TASK, 1);
        all += many * PER_TASK; tasks += many * PER_TASK; rest = SHARE.rest; runs += 1;
    }
    return { share: tasks / all, runs };
}

test('whoever only plays gets three quarters of tasks in between, after a free start', () => {
    const { share } = afternoon(3600);
    assert.ok(share > 0.68 && share < 0.8, String(share));
    assert.equal(afternoon(SHARE.first + SHARE.due - 1).runs, 0, 'the first minutes are free');
});

test('where the questions are part of the place, tasks come seldom or never', () => {
    assert.equal(afternoon(3600, SHARE.tasks).runs, 0);
    assert.ok(afternoon(3600, 0.7).runs < 5);
    for (const task of [0.25, 0.5, 0.6]) assert.ok(Math.abs(afternoon(3600, task).share - SHARE.tasks) < 0.07, String(task));
});

test('play is earned by tasks, three seconds for one, within limits', () => {
    assert.ok(Math.abs(spent(50, 30, 1) - 40) < 1e-9);
    assert.equal(spent(50, 30, 0), 80);
    assert.equal(spent(SHARE.most, 600, 0), SHARE.most);
    assert.equal(spent(0, 1e5, 1), -SHARE.ahead);
    assert.equal(tasksDue(START), 0);
    assert.equal(tasksDue(SHARE.due), SHARE.run);
    assert.equal(tasksDue(SHARE.most), SHARE.long);
});

test('over a task one may think, in a garden nobody is there after a short while', () => {
    assert.ok(isThere(40, 1) && !isThere(40, 0) && isThere(5, 0) && !isThere(200, 1));
});

test('every game says how much of it is tasks', () => {
    const games = readdirSync(new URL('../src/games/', import.meta.url), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map(({ name }) => name);
    for (const id of games) assert.ok(GAMES_SHARE[id] > 0 && GAMES_SHARE[id] <= 1, id);
});
