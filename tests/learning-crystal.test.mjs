// The ember crystal of learning: grows by a day, is charged by right answers, never gets smaller, freezes and is cracked free.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FULL, MOST_ICE, SIZES, crystalNow, learned } from '../src/quests/crystal.js';

const DAY = 24 * 60 * 60 * 1000, at = (day, hour = 12) => (20000 + day) * DAY + hour * 60 * 60 * 1000;
const after = (days, from = null) => days.reduce((state, day) => learned(state, at(day)).state, from);

test('one right answer a day lets it grow, more on the same day charge it', () => {
    assert.deepEqual(crystalNow(null, at(0)), { days: 0, size: 0, charge: 0, ice: 0, today: false });
    const first = learned(null, at(0));
    assert.ok(first.grown && !first.cracked);
    assert.deepEqual(crystalNow(first.state, at(0)), { days: 1, size: 1, charge: 1 / FULL, ice: 0, today: true });
    const second = learned(first.state, at(0, 20));
    assert.ok(!second.grown && !second.cracked && !second.full);
    assert.deepEqual(crystalNow(second.state, at(0, 20)), { days: 1, size: 1, charge: 2 / FULL, ice: 0, today: true });
    assert.deepEqual(crystalNow(after([0, 1, 2]), at(3)), { days: 3, size: 2, charge: 0, ice: 0, today: false });
});

test('a missed day never takes anything away: ice, no thicker than three, a layer less with every right answer', () => {
    const state = after([0, 1, 2]);
    assert.deepEqual([4, 5, 6, 7, 400].map((day) => crystalNow(state, at(day)).ice), [1, 2, 3, MOST_ICE, MOST_ICE]);
    assert.ok([4, 7, 400].every((day) => crystalNow(state, at(day)).days === 3));
    let now = state;
    for (const left of [2, 1]) { const one = learned(now, at(9)); assert.ok(one.cracked && !one.grown); now = one.state; assert.equal(crystalNow(now, at(9)).ice, left); }
    assert.equal(crystalNow(now, at(30)).ice, 1, 'what is cracked does not freeze again');
    const free = learned(now, at(30));
    assert.ok(free.cracked && free.grown);
    assert.deepEqual(crystalNow(free.state, at(30)), { days: 4, size: 2, charge: 1 / FULL, ice: 0, today: true });
    assert.equal(crystalNow(free.state, at(32)).ice, 1);
});

test('a broken save and a clock set back do no harm', () => {
    for (const broken of [{}, 'x', { version: 1, days: -3, last: 'a' }, { version: 9, days: 5 }]) assert.equal(crystalNow(broken, at(0)).days, 0);
    const ahead = after([500]), back = learned(ahead, at(1));
    assert.equal(crystalNow(back.state, at(1)).days, 1);
    assert.equal(crystalNow(learned(back.state, at(2)).state, at(2)).days, 2);
});

test('the sizes rise', () => { assert.ok(SIZES.every((from, n) => !n || from > SIZES[n - 1])); assert.equal(crystalNow(after(Array.from({ length: 60 }, (_, day) => day)), at(60)).size, 6); });

test('it is charged to its tip once a day, and a save from before the charge counts as begun', () => {
    let state = null;
    const full = Array.from({ length: FULL + 2 }, () => { const one = learned(state, at(0)); state = one.state; return one.full; });
    assert.deepEqual(full.flatMap((is, n) => (is ? [n + 1] : [])), [FULL]);
    assert.equal(crystalNow(state, at(0)).charge, 1);
    assert.equal(learned(state, at(0)).state, state, 'nothing is stored any more that day');
    assert.equal(crystalNow(state, at(1)).charge, 0);
    assert.equal(crystalNow({ version: 1, days: 5, last: Math.floor(at(0) / DAY) }, at(0)).charge, 1 / FULL);
});
