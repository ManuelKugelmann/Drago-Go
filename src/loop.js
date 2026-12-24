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

/** The loops that rest between their pictures, the one that began first in front: loop -> { at: when it wakes, rest: for how long it wanted to }. */
const resting = new Map();
/** What `resting` knows of those that began before this one. */
function* before(loop) {
    for (const [one, its] of resting) { if (one === loop) return; yield its; }
}
/**
 * Four dragons side by side would wake the browser at four different moments, and each time it goes through the whole page. So a loop waits
 * once, for less than the time between two of its pictures, to wake together with the first of the others that rests as long as it does.
 * every: ms from picture to picture as it is on this screen, whole pictures of it: a rest of 30 ms is 33 at sixty a second. -> when to wake
 */
export function together(at, rest, every, others) {
    for (const one of others) {
        if (one.rest !== rest || one.at < at - 3 * every) continue; // that one has not rested for a while
        const later = (((one.at - at) % every) + every) % every;
        return later > every - 1 ? at : at + later;
    }
    return at;
}

/**
 * picture(now, anew): called for every picture of the screen; anew: it is the first one, or the first after a sleep, so
 * the time since the one before says nothing. It may give back how many ms from now nothing new is wanted.
 * covered(): nobody sees it now. -> { start(), stop() }, both may be called at any time.
 */
export function createLoop(picture, covered) {
    let on = false, frame = 0, timer = 0, anew = true, waited = -Infinity;
    // what it has seen of the screen since it woke: when it asked last and painted last, the shortest time between two of either
    let asked, painted, step, every;
    const loop = {
        start() { on = true; if (!frame && !timer) next(); },
        stop() {
            on = false;
            cancelAnimationFrame(frame);
            clearTimeout(timer);
            resting.delete(loop);
            frame = timer = 0;
            anew = true;
        },
    };
    function next() {
        timer = 0;
        if (covered()) {
            anew = true;
            resting.delete(loop);
            timer = setTimeout(next, LOOK_MS);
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
            if (on && !frame && !timer) { if (rest > EARLY_MS) sleep(now, rest); else next(); } // it may have been stopped in the picture, or begun anew
        }
    }
    function sleep(now, rest) {
        if (painted !== undefined) every = Math.max(rest, Math.min(every, now - painted));
        painted = now;
        const known = every < 2 * rest, own = now + (known ? every : rest) - Math.min(EARLY_MS, step * EARLY_SHARE);
        const at = known && now - waited > PATIENCE_MS ? together(own, rest, every, before(loop)) : own;
        if (at > own) waited = now;
        resting.set(loop, { at, rest }); // it keeps its place in the row
        timer = setTimeout(next, Math.max(0, at - performance.now()));
    }
    return loop;
}
