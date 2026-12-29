// The flame of learning: grows by a day, never gets smaller, freezes and is cracked free.
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOST_ICE, SIZES, flameNow, learned } from '../src/quests/flame.js';

const DAY = 24 * 60 * 60 * 1000, at = (day, hour = 12) => (20000 + day) * DAY + hour * 60 * 60 * 1000;
const after = (days, from = null) => days.reduce((state, day) => learned(state, at(day)).state, from);

test('one right answer a day lets it grow, more on the same day do not', () => {
    assert.deepEqual(flameNow(null, at(0)), { days: 0, size: 0, ice: 0, today: false });
    const first = learned(null, at(0));
    assert.ok(first.grown && !first.cracked);
    assert.deepEqual(flameNow(first.state, at(0)), { days: 1, size: 1, ice: 0, today: true });
    assert.equal(learned(first.state, at(0, 20)).state, first.state);
    assert.deepEqual(flameNow(after([0, 1, 2]), at(3)), { days: 3, size: 2, ice: 0, today: false });
});

test('a missed day never takes anything away: ice, no thicker than three, a layer less with every right answer', () => {
    const state = after([0, 1, 2]);
    assert.deepEqual([4, 5, 6, 7, 400].map((day) => flameNow(state, at(day)).ice), [1, 2, 3, MOST_ICE, MOST_ICE]);
    assert.ok([4, 7, 400].every((day) => flameNow(state, at(day)).days === 3));
    let now = state;
    for (const left of [2, 1]) { const one = learned(now, at(9)); assert.ok(one.cracked && !one.grown); now = one.state; assert.equal(flameNow(now, at(9)).ice, left); }
    assert.equal(flameNow(now, at(30)).ice, 1, 'what is cracked does not freeze again');
    const free = learned(now, at(30));
    assert.ok(free.cracked && free.grown);
    assert.deepEqual(flameNow(free.state, at(30)), { days: 4, size: 2, ice: 0, today: true });
    assert.equal(flameNow(free.state, at(32)).ice, 1);
});

test('a broken save and a clock set back do no harm', () => {
    for (const broken of [{}, 'x', { version: 1, days: -3, last: 'a' }, { version: 9, days: 5 }]) assert.equal(flameNow(broken, at(0)).days, 0);
    const ahead = after([500]), back = learned(ahead, at(1));
    assert.equal(flameNow(back.state, at(1)).days, 1);
    assert.equal(flameNow(learned(back.state, at(2)).state, at(2)).days, 2);
});

test('the sizes rise', () => { assert.ok(SIZES.every((from, n) => !n || from > SIZES[n - 1])); assert.equal(flameNow(after(Array.from({ length: 60 }, (_, day) => day)), at(60)).size, 6); });
