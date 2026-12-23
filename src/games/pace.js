// How often a game paints, and when it paints less. Pure: both are told the time of every frame.
//  - createPacer: a screen that offers 120 or more pictures a second gets every second one painted. A game gains
//    nothing from more, and the phone stays cool.
//  - createPace: looks how long the pictures take and says when to paint less (fewer pixels, fewer sparks). It
//    only ever steps down.
export const SHORTEST = 9.5; // ms between two pictures: a frame that comes sooner is left out (60 and 90 a second pass)
export const RATIOS = [2, 1.5, 1.25, 1]; // device pixels per px at most, by level of createPace

/** -> { due(ms, shortest), gap }: `due` is told the time of every frame the screen offers. */
export function createPacer(longest = 0.05) {
    let last = null;
    return {
        gap: 0, // ms since the picture before, as it was
        /** -> seconds since the last picture (at most `longest`: the game was out of sight), or null: leave this frame out. */
        due(ms, shortest = SHORTEST) {
            const gap = last === null ? 0 : ms - last;
            if (last !== null && gap >= 0 && gap < shortest) return null;
            last = ms;
            this.gap = gap;
            return Math.min(longest, Math.max(0, gap / 1000));
        },
    };
}

const LOOKED_AT = 50; // pictures in one look
const WARMING_UP = 1500; // ms at the start that say nothing: everything is being loaded and painted
const TOO_SLOW = 19.5; // ms a picture may take in the middle: a little over sixty a second
export const LAST_LEVEL = 3;
export const FIRST_WHEN_LIGHT = 1; // the level a game begins at on a device that is known to be slow (fidelity.js)

/** A game that began at `first` and is at `level` now had to step down so far that the device itself counts as slow. */
export const tellsDevice = (first, level) => level - first >= 2;

/** first: the level it begins at. -> { level, add(ms) }: add returns true when the level went down one step. */
export function createPace(first = 0) {
    let times = [], warm = 0;
    return {
        level: Math.max(0, Math.min(LAST_LEVEL, first)),
        add(ms) {
            if (this.level === LAST_LEVEL || !(ms > 0) || ms > 400) return false; // longer: the game was out of sight
            warm += ms;
            if (warm < WARMING_UP) return false;
            times.push(ms);
            if (times.length < LOOKED_AT) return false;
            const middle = times.sort((a, b) => a - b)[LOOKED_AT >> 1];
            times = [];
            if (middle <= TOO_SLOW) return false;
            this.level += 1;
            return true;
        },
    };
}
