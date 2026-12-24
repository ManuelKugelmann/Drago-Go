import test from 'node:test';
import assert from 'node:assert/strict';
import { EARLY_MS, LOOK_MS, createLoop } from '../src/loop.js';

/** A screen and a clock by hand: the browser's functions stand on globalThis while run() works. */
function byHand(run) {
    const names = ['requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'clearTimeout'], real = names.map((name) => globalThis[name]);
    let id = 0;
    const frames = new Map(), timers = new Map(), letGo = (map) => { const all = [...map.values()]; map.clear(); return all; };
    globalThis.requestAnimationFrame = (call) => { frames.set(++id, call); return id; };
    globalThis.cancelAnimationFrame = (one) => frames.delete(one);
    globalThis.setTimeout = (call, ms) => { timers.set(++id, Object.assign(call.bind(null), { ms })); return id; };
    globalThis.clearTimeout = (one) => timers.delete(one);
    try {
        run({ frames, timers, picture: (now) => letGo(frames).forEach((call) => call(now)), wait: () => letGo(timers).forEach((call) => call()) });
    } finally { names.forEach((name, i) => { globalThis[name] = real[i]; }); }
}

test('loop: a picture for every one of the screen, and the first one says that it is the first', () => byHand((screen) => {
    const seen = [], loop = createLoop((now, anew) => seen.push([now, anew]), () => false);
    loop.start();
    loop.start(); // no second loop
    for (const now of [1, 2, 3]) screen.picture(now);
    assert.deepEqual(seen, [[1, true], [2, false], [3, false]]);
}));

test('loop: covered it asks the screen for nothing, and goes on by itself when it is seen again', () => byHand((screen) => {
    let covered = false;
    const seen = [], loop = createLoop((now, anew) => seen.push([now, anew]), () => covered);
    loop.start();
    screen.picture(1);
    covered = true;
    screen.picture(2);
    assert.equal(screen.frames.size, 0);
    for (let i = 0; i < 5; i++) { screen.wait(); assert.equal(screen.frames.size, 0); assert.deepEqual([...screen.timers.values()].map((one) => one.ms), [LOOK_MS]); }
    covered = false;
    screen.wait();
    assert.equal(screen.timers.size, 0);
    screen.picture(9);
    screen.picture(10);
    assert.deepEqual(seen, [[1, true], [9, true], [10, false]]);
}));

test('loop: stopped it stays stopped, asleep or awake, also from within a picture', () => byHand((screen) => {
    let covered = false, calls = 0;
    const loop = createLoop(() => { calls++; if (calls === 2) loop.stop(); }, () => covered);
    loop.start();
    screen.picture(1);
    screen.picture(2);
    assert.equal(screen.frames.size + screen.timers.size, 0);
    covered = true;
    loop.start();
    assert.equal(screen.timers.size, 1);
    loop.stop();
    assert.equal(screen.frames.size + screen.timers.size, 0);
    assert.equal(calls, 2);
}));

test('loop: a picture that wants nothing new for a while lets it sleep until shortly before; a short while is not worth it', () => byHand((screen) => {
    let rest = 40;
    const seen = [], loop = createLoop((now, anew) => { seen.push(anew); return rest; }, () => false);
    loop.start();
    screen.picture(performance.now());
    assert.equal(screen.frames.size, 0);
    const [{ ms }] = [...screen.timers.values()];
    assert.ok(ms > 40 - EARLY_MS - 15 && ms <= 40 - EARLY_MS, String(ms));
    screen.wait();
    assert.equal(screen.frames.size, 1);
    rest = EARLY_MS;
    screen.picture(performance.now());
    assert.equal(screen.frames.size, 1);
    assert.equal(screen.timers.size, 0);
    assert.deepEqual(seen, [true, false]); // a rest is no sleep: the time between two pictures counts
}));

test('loop: stopped in a picture that asks for a rest it stays stopped', () => byHand((screen) => {
    const loop = createLoop(() => { loop.stop(); return 40; }, () => false);
    loop.start();
    screen.picture(performance.now());
    assert.equal(screen.frames.size + screen.timers.size, 0);
}));
