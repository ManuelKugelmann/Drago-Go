import assert from 'node:assert/strict';
import { afterEach, beforeEach, mock, test } from 'node:test';

const heard = new Map();
globalThis.location = { search: '' };
globalThis.document = { addEventListener: (name, fn) => heard.set(name, fn), removeEventListener: (name) => heard.delete(name) };
const { darkNow, inSunlight, timeNow } = await import('../src/sunset.js');

const EVENING = Date.UTC(2026, 2, 20, 16, 0), MINUTE = 60_000;
beforeEach(() => mock.timers.enable({ apis: ['setInterval', 'Date'], now: EVENING }));
afterEach(() => { mock.timers.reset(); location.search = ''; });

test('a screen that stays open goes along with the evening, step by step, and nobody is told anything twice', () => {
    const seen = [], stop = inSunlight((dark) => seen.push(dark));
    assert.deepEqual(seen, [0], 'at once');
    for (let i = 0; i < 180; i++) mock.timers.tick(MINUTE);
    assert.ok(seen.length > 40 && seen.length <= 81, `${seen.length} steps`);
    assert.ok(seen.every((dark, i) => !i || (dark > seen[i - 1] && dark - seen[i - 1] < 0.08)), String(seen));
    assert.equal(seen.at(-1), 2);
    stop();
    assert.equal(heard.size, 0, 'nobody looks at the clock any more');
});

test('one who stops hears nothing any more, others go on', () => {
    const one = [], other = [], stop = inSunlight((dark) => one.push(dark)), stopOther = inSunlight((dark) => other.push(dark));
    stop();
    mock.timers.tick(120 * MINUTE);
    assert.equal(one.length, 1);
    assert.ok(other.length > 1);
    stopOther();
});

test('a covered screen is told nothing, and the latest as soon as it is seen again', () => {
    const seen = [];
    let covered = false;
    const stop = inSunlight((dark) => seen.push(dark), () => covered);
    covered = true;
    mock.timers.tick(180 * MINUTE);
    assert.deepEqual(seen, [0]);
    covered = false;
    mock.timers.tick(1000);
    assert.deepEqual(seen, [0, 2]);
    stop();
});

test('for developing the light can be asked for in the address', () => {
    for (const [search, dark, name] of [['?dark=0', 0, 'day'], ['?test&dark=1.2', 1.2, 'dusk'], ['?dark=9', 2, 'night'], ['?dark=x', 0, 'day']]) {
        location.search = search;
        assert.equal(darkNow(), dark);
        assert.equal(timeNow(), name);
    }
});
