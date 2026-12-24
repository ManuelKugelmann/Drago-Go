// A loop of pictures that sleeps while nobody can see them. Whoever asks for the next picture of the screen makes the
// browser go through the whole page once, with every css animation on it, even if nothing is drawn then: under a game,
// the home or the book the map cost more than what the child looked at.

/** While it is covered it looks so often whether it is seen again. */
export const LOOK_MS = 100;
/** It wakes so long before the next picture is due, ms: a timer may be late, and then the one picture of the screen that fits must not be missed. */
export const EARLY_MS = 12;
/** On a fast screen that would be one or two pictures of it too soon: this share of the time between two of them is enough. */
const EARLY_SHARE = 0.7;
/** After it waited for another loop it does not wait again for so long, ms. */
const PATIENCE_MS = 1000;

/** Two that want to wake within so many ms of each other do it together. */
const NEAR_MS = 6;
const sleepers = new Map(); // what is to be called -> when
let alarm = 0;
/** One alarm for all of them: with a timer each, a picture of the screen would now and then fall between two that belong together. */
function setAlarm() {
    clearTimeout(alarm);
    alarm = sleepers.size ? setTimeout(ring, Math.max(0, Math.min(...sleepers.values()) - performance.now())) : 0;
}
function ring() {
    const now = performance.now();
    try { for (const [wake, at] of [...sleepers]) if (at <= now + 1 && sleepers.delete(wake)) wake(); } finally { setAlarm(); }
}
const wakeAt = (at, wake) => { sleepers.set(wake, at); setAlarm(); };
const letSleep = (wake) => { if (sleepers.delete(wake)) setAlarm(); };

/** The loops that rest between their pictures, the one that began first in front: loop -> { at: when it wakes, rest: for how long it wanted to, every: ms from picture to picture }. */
const resting = new Map();
/** What `resting` knows of those that began before this one. */
function* before(loop) {
    for (const [one, its] of resting) { if (one === loop) return; yield its; }
}
/**
 * Four dragons side by side would wake the browser at four different moments, and each time it goes through the whole page. So a loop waits
 * once, for less than the time between two of its pictures, to wake together with the first of the others that rests as long as it does, or
 * twice, three times as long, or half as long; if that one wakes hardly sooner, it does so, too.
 * every: ms from picture to picture as it is on this screen, whole pictures of it: a rest of 30 ms is 33 at sixty a second. -> when to wake
 */
export function together(at, rest, every, others) {
    for (const one of others) {
        const beat = one.rest === rest ? every : beatOf(every, one.every);
        if (!beat || one.at < at - 3 * every) continue; // that one has not rested for a while
        const later = (((one.at - at) % beat) + beat) % beat;
        return later > beat - NEAR_MS ? at + later - beat : at + later;
    }
    return at;
}
/** Two times from picture to picture of which one fits into the other -> the shorter one, else 0. */
function beatOf(one, other) {
    const short = Math.min(one, other), times = Math.max(one, other) / short;
    return Math.abs(times - Math.round(times)) < 0.08 ? short : 0;
}

/**
 * picture(now, anew): called for every picture of the screen; anew: it is the first one, or the first after a sleep, so
 * the time since the one before says nothing. It may give back how many ms from now nothing new is wanted.
 * covered(): nobody sees it now. -> { start(), stop(), wake() }, all may be called at any time; wake(): something new is to be seen, it rests no longer.
 */
export function createLoop(picture, covered) {
    let on = false, frame = 0, asleep = false, anew = true, waited = -Infinity;
    // what it has seen of the screen since it woke: when it asked last and painted last, the shortest time between two of either
    let asked, painted, step, every;
    const loop = {
        start() { on = true; if (!frame && !asleep) next(); },
        wake() {
            if (!asleep) return;
            letSleep(next);
            painted = undefined; // the time until the next picture says nothing about how long it rests
            next();
        },
        stop() {
            on = false;
            cancelAnimationFrame(frame);
            letSleep(next);
            resting.delete(loop);
            frame = 0;
            asleep = false;
            anew = true;
        },
    };
    function next() {
        asleep = false;
        if (covered()) {
            anew = asleep = true;
            resting.delete(loop);
            wakeAt(performance.now() + LOOK_MS, next);
        } else frame = requestAnimationFrame(tick);
    }
    function tick(now) {
        frame = 0;
        if (covered()) { next(); return; }
        const first = anew;
        anew = false;
        if (first) { painted = undefined; step = every = Infinity; } else step = Math.min(step, now - asked);
        asked = now;
        let rest = 0;
        // the screen is asked again only afterwards: a picture asked for and called off still wakes the browser
        try { rest = picture(now, first); } finally {
            if (on && !frame && !asleep) { if (rest > EARLY_MS) sleep(now, rest); else next(); } // it may have been stopped in the picture, or begun anew
        }
    }
    function sleep(now, rest) {
        if (painted !== undefined) every = Math.max(rest, Math.min(every, now - painted));
        painted = now;
        const known = every < 2 * rest, own = now + (known ? every : rest) - Math.min(EARLY_MS, step * EARLY_SHARE);
        const best = known ? together(own, rest, every, before(loop)) : own, long = best > own + NEAR_MS, at = long && now - waited < PATIENCE_MS ? own : best;
        if (at > own + NEAR_MS) waited = now;
        resting.set(loop, { at, rest, every }); // it keeps its place in the row
        asleep = true;
        wakeAt(at, next);
    }
    return loop;
}
