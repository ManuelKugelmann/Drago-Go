import test from 'node:test';
import assert from 'node:assert/strict';
import { EARLY_MS, LOOK_MS, createLoop, together } from '../src/loop.js';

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
    screen.picture(performance.now());
    assert.equal(screen.frames.size + screen.timers.size, 1);
}));

/** A screen with so many pictures a second and its clock: loops that want one every 30 ms begin at these times. -> { woken: how often a second the browser was, pictures: of each loop, their times } */
function onScreen(hertz, begins, seconds, late = () => 0) {
    const names = ['requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'clearTimeout', 'performance'], real = names.map((name) => Object.getOwnPropertyDescriptor(globalThis, name));
    const put = (name, value) => Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
    let clock = 0, id = 0, woken = 0, wanted = false; // wanted: also by a picture that was called off again
    const frames = new Map(), timers = new Map(), pictures = begins.map(() => []);
    put('performance', { now: () => clock });
    put('requestAnimationFrame', (call) => { wanted = true; frames.set(++id, call); return id; });
    put('cancelAnimationFrame', (one) => frames.delete(one));
    put('setTimeout', (call, ms) => { timers.set(++id, { call, at: clock + ms + late() }); return id; });
    put('clearTimeout', (one) => timers.delete(one));
    const loops = begins.map((_, i) => createLoop((now) => {
        if (pictures[i].length && now - pictures[i].at(-1) < 30) return 0; // too soon: the pace a dragon keeps (games/pace.js)
        pictures[i].push(now);
        return 30;
    }, () => false));
    try {
        begins.forEach((at, i) => setTimeout(() => loops[i].start(), at));
        for (let k = 1; k <= seconds * hertz; k++) {
            const next = (k * 1000) / hertz;
            for (let [key, first] = soonest(); first && first.at <= next; [key, first] = soonest()) { clock = Math.max(clock, first.at); timers.delete(key); first.call(); }
            clock = next;
            const calls = [...frames.entries()];
            if (wanted && clock > (seconds - 1) * 1000) woken++;
            wanted = false;
            for (const [key, call] of calls) if (frames.delete(key)) call(clock);
        }
    } finally {
        loops.forEach((one) => one.stop());
        names.forEach((name, i) => Object.defineProperty(globalThis, name, real[i]));
    }
    return { woken, pictures };
    function soonest() { return [...timers].sort(([, a], [, b]) => a.at - b.at)[0] ?? []; }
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
    const { pictures: [times] } = onScreen(60, [0], 4, () => (turn = (turn + 3) % 10));
    assert.ok(times.length >= 4 * 30 - 2, String(times.length));
});

test('loop: one that rests longer or shorter waits for nobody, nor for one that is gone', () => {
    assert.equal(together(100, 30, 33, [{ at: 110, rest: 45 }]), 100);
    assert.equal(together(100, 30, 33, [{ at: 110, rest: 45 }, { at: 120, rest: 30 }, { at: 110, rest: 30 }]), 120, 'the first one leads');
    assert.equal(together(100, 30, 33, [{ at: 77, rest: 30 }]), 110, 'its next time counts');
    assert.equal(together(100, 30, 33, [{ at: 99.9, rest: 30 }]), 100, 'as good as together');
    assert.equal(together(1000, 30, 33, [{ at: 110, rest: 30 }]), 1000);
});
