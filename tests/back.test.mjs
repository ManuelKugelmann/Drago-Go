import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STEPS_KEPT, guardBack } from '../src/back.js';

/** A browser with a history: before the game another page was open. open: the screens over the map, the last one on top. kept: places from before the page was loaded anew. */
function browser({ open = [], kept = 0 } = {}) {
    const listeners = {}, places = ['other page', null, ...Array.from({ length: kept }, (_, n) => ({ dragoGo: n + 1 }))], pops = [];
    let at = places.length - 1;
    const go = (steps) => { if (at + steps < 0) return; at += steps; pops.push(() => { if (at > 0) listeners.popstate.forEach((run) => run({ state: places[at] })); }); };
    const settle = () => { while (pops.length) pops.shift()(); };
    globalThis.window = { addEventListener: (name, run) => { (listeners[name] ??= []).push(run); } };
    globalThis.history = { get state() { return places[at]; }, pushState(next) { places.splice(++at, Infinity, next); }, go, back: () => go(-1) };
    globalThis.document = { querySelectorAll: () => open.map(() => ({ querySelectorAll: () => [{ click() { listeners.click.forEach((run) => run({ isTrusted: false })); open.pop(); } }] })) };
    return { open, back() { go(-1); settle(); }, forward() { go(1); settle(); }, touch: () => listeners.pointerup.forEach((run) => run({ isTrusted: true })), kept: () => places[at]?.dragoGo ?? 0, left: () => at === 0 };
}

test('back twice in a row, without a touch in between, closes two screens and does not leave the game', () => {
    const phone = browser({ open: ['home', 'visit'] });
    let told = 0;
    guardBack({ onMap() { told++; } });
    phone.touch();
    phone.back();
    assert.deepEqual(phone.open, ['home']);
    assert.equal(phone.kept(), STEPS_KEPT - 1, 'the way out that the game taps itself is no touch');
    phone.back();
    assert.deepEqual(phone.open, []);
    assert.equal(phone.left(), false);
    phone.back();
    assert.equal(told, 1, 'on the map the first one is told');
    assert.equal(phone.left(), false);
    phone.back();
    assert.equal(phone.left(), true, 'the second one leaves');
});

test('a touch lays the kept places down again, on the map as well', () => {
    const phone = browser();
    let told = 0;
    guardBack({ onMap() { told++; } });
    for (let round = 1; round <= 3; round++) {
        phone.touch();
        phone.back();
        assert.equal(told, round);
    }
    phone.touch();
    phone.open.push(...Array(STEPS_KEPT).fill('screen'));
    for (let n = 0; n < STEPS_KEPT; n++) phone.back();
    assert.equal(phone.open.length, 0);
    assert.equal(phone.left(), false);
});

test('the start screen is left at once', () => {
    const phone = browser();
    guardBack({ onMap: () => true });
    phone.touch();
    phone.back();
    assert.equal(phone.left(), true);
});

test('a page that was loaded anew knows its kept places, and "forward" closes nothing', () => {
    const phone = browser({ open: ['home', 'visit'], kept: 3 });
    guardBack({ onMap() {} });
    phone.back();
    phone.forward();
    assert.deepEqual(phone.open, ['home']);
});
