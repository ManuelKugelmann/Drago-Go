// A loop of pictures that sleeps while nobody can see them. Whoever asks for the next picture of the screen makes the
// browser go through the whole page once, with every css animation on it, even if nothing is drawn then: under a game,
// the home or the book the map cost more than what the child looked at.

/** While it is covered it looks so often whether it is seen again. */
export const LOOK_MS = 100;

/**
 * picture(now, anew): called for every picture of the screen; anew: it is the first one, or the first after a sleep, so
 * the time since the one before says nothing. covered(): nobody sees it now. -> { start(), stop() }, both may be called at any time.
 */
export function createLoop(picture, covered) {
    let frame = 0, timer = 0, anew = true;
    function next() {
        timer = 0;
        if (covered()) {
            anew = true;
            timer = setTimeout(next, LOOK_MS);
        } else frame = requestAnimationFrame(tick);
    }
    function tick(now) {
        frame = 0;
        next();
        if (!frame) return; // covered since the last one
        const first = anew;
        anew = false;
        picture(now, first);
    }
    return {
        start() { if (!frame && !timer) next(); },
        stop() {
            cancelAnimationFrame(frame);
            clearTimeout(timer);
            frame = timer = 0;
            anew = true;
        },
    };
}
