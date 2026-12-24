import test from 'node:test';
import assert from 'node:assert/strict';
import { EARLY_MS, LOOK_MS, createLoop, together } from '../src/loop.js';

/** The browser's functions that a loop uses, made by hand, stand on globalThis while run() works. */
function instead(own, run) {
    const real = Object.keys(own).map((name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)]);
    for (const [name, value] of Object.entries(own)) Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
    try { return run(); } finally { for (const [name, was] of real) if (was) Object.defineProperty(globalThis, name, was); else delete globalThis[name]; }
}

/** A screen and a clock by hand: picture(now) is the next picture of the screen, wait() lets the time pass until the next alarm. */
function byHand(run) {
    let id = 0, clock = 0;
    const frames = new Map(), timers = new Map();
    instead({
        performance: { now: () => clock },
        requestAnimationFrame: (call) => { frames.set(++id, call); return id; },
        cancelAnimationFrame: (one) => frames.delete(one),
        setTimeout: (call, ms) => { timers.set(++id, { call, ms, at: clock + ms }); return id; },
        clearTimeout: (one) => timers.delete(one),
    }, () => run({
        frames, timers,
        picture(now) { clock = now; const all = [...frames.values()]; frames.clear(); for (const call of all) call(now); },
        wait() { const all = [...timers.values()]; timers.clear(); for (const { call, at } of all) { clock = at; call(); } },
    }));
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
    screen.picture(5);
    assert.equal(screen.frames.size, 0);
    assert.deepEqual([...screen.timers.values()].map((one) => one.ms), [40 - EARLY_MS]);
    screen.wait();
    assert.equal(screen.frames.size, 1);
    rest = EARLY_MS;
    screen.picture(45);
    assert.equal(screen.frames.size, 1);
    assert.equal(screen.timers.size, 0);
    assert.deepEqual(seen, [true, false]); // a rest is no sleep: the time between two pictures counts
}));

test('loop: stopped in a picture that asks for a rest it stays stopped', () => byHand((screen) => {
    const loop = createLoop(() => { loop.stop(); return 40; }, () => false);
    loop.start();
    screen.picture(45);
    assert.equal(screen.frames.size + screen.timers.size, 0);
}));

test('loop: a picture that fails is told to the page, and the loop goes on', () => byHand((screen) => {
    let calls = 0;
    const loop = createLoop(() => { calls++; if (calls === 1) throw new Error('no picture'); }, () => false);
    loop.start();
    assert.throws(() => screen.picture(1), /no picture/);
    screen.picture(2);
    assert.equal(calls, 2);
}));

test('loop: begun anew from within a picture it does not run twice', () => byHand((screen) => {
    const loop = createLoop(() => { loop.stop(); loop.start(); return 40; }, () => false);
    loop.start();
    screen.picture(45);
    assert.equal(screen.frames.size + screen.timers.size, 1);
}));

/** A screen with so many pictures a second and its clock: loops that want one every 30 ms begin at these times. -> { woken: how often the browser was in the last second, pictures: of each loop, their times } */
function onScreen(hertz, begins, seconds, late = () => 0) {
    let clock = 0, id = 0, woken = 0, wanted = false; // wanted: also by a picture that was called off again
    const frames = new Map(), timers = new Map(), pictures = begins.map(() => []), soonest = () => [...timers].sort(([, a], [, b]) => a.at - b.at)[0] ?? [];
    return instead({
        performance: { now: () => clock },
        requestAnimationFrame: (call) => { wanted = true; frames.set(++id, call); return id; },
        cancelAnimationFrame: (one) => frames.delete(one),
        setTimeout: (call, ms) => { timers.set(++id, { call, at: clock + Math.floor(ms) + late() }); return id; },
        clearTimeout: (one) => timers.delete(one),
    }, () => {
        const loops = begins.map((_, i) => createLoop((now) => {
            if (pictures[i].length && now - pictures[i].at(-1) < 30) return 0; // too soon: the pace a dragon keeps (games/pace.js)
            pictures[i].push(now);
            clock += 1.7; // it takes a moment to paint it
            return 30;
        }, () => false));
        begins.forEach((at, i) => setTimeout(() => loops[i].start(), at));
        for (let k = 1; k <= seconds * hertz; k++) {
            const next = (k * 1000) / hertz;
            for (let [key, first] = soonest(); first && first.at <= next; [key, first] = soonest()) { clock = Math.max(clock, first.at); timers.delete(key); first.call(); }
            clock = Math.max(clock, next);
            if (wanted && next > (seconds - 1) * 1000) woken++;
            wanted = false;
            for (const [key, call] of [...frames]) if (frames.delete(key)) call(next);
        }
        loops.forEach((one) => one.stop());
        return { woken, pictures };
    });
}

test('loop: those that rest equally long soon paint in the same picture of the screen, and wake the browser for hardly any other', () => {
    for (const hertz of [50, 60, 72, 90, 120, 144, 165]) {
        const { woken, pictures } = onScreen(hertz, [0, 7, 13, 19, 26], 8), late = pictures.map((times) => times.filter((at) => at > 3000));
        for (const times of late) assert.deepEqual(times, late[0], `${hertz} a second`);
        const every = Math.ceil((30 * hertz) / 1000 - 1e-6) * (1000 / hertz);
        assert.ok(late[0].length >= 5000 / every - 2, `${hertz} a second: ${late[0].length} pictures`);
        assert.ok(woken <= 1000 / every + 2, `${hertz} a second: woken ${woken} times`);
        // nobody has waited long for it
        for (const times of pictures) for (let i = 1; i < times.length; i++) assert.ok(times[i] - times[i - 1] < every * 2, `${hertz} a second: ${times[i] - times[i - 1]} ms`);
    }
});

test('loop: a timer that comes late costs a loop on its own no picture at sixty a second', () => {
    let turn = 0;
    const { pictures: [times] } = onScreen(60, [0], 4, () => (turn = (turn + 3) % 9));
    assert.ok(times.length >= 4 * 30 - 2, String(times.length));
});

test('loop: one that rests longer or shorter waits for nobody, nor for one that is gone', () => {
    assert.equal(together(100, 30, 33, [{ at: 110, rest: 45 }]), 100);
    assert.equal(together(100, 30, 33, [{ at: 110, rest: 45 }, { at: 120, rest: 30 }, { at: 110, rest: 30 }]), 120, 'the first one leads');
    assert.equal(together(100, 30, 33, [{ at: 77, rest: 30 }]), 110, 'its next time counts');
    assert.equal(together(100, 30, 33, [{ at: 97, rest: 30 }]), 97, 'that one wakes hardly sooner');
    assert.equal(together(1000, 30, 33, [{ at: 110, rest: 30 }]), 1000);
    assert.equal(together(100, 30, 33, [{ at: 110, rest: 60, every: 66 }]), 110, 'twice as long: every second time both');
    assert.equal(together(100, 60, 66, [{ at: 160, rest: 30, every: 33 }]), 127, 'half as long');
    assert.equal(together(100, 30, 33, [{ at: 110, rest: 45, every: 50 }]), 100, 'one and a half does not fit');
});

test('loop: what is new wakes it at once, and it rests as before afterwards', () => byHand((screen) => {
    const seen = [], loop = createLoop((now) => { seen.push(now); return 40; }, () => false);
    loop.start();
    screen.picture(5);
    assert.equal(screen.frames.size, 0);
    loop.wake();
    loop.wake();
    assert.equal(screen.frames.size, 1);
    assert.equal(screen.timers.size, 0);
    screen.picture(12);
    assert.deepEqual(seen, [5, 12]);
    assert.deepEqual([...screen.timers.values()].map((one) => one.ms), [40 - 7 * 0.7]);
    loop.stop();
    loop.wake();
    assert.equal(screen.frames.size + screen.timers.size, 0);
}));
