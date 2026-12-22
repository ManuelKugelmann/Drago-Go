// Keeps the map smooth on slow phones: watches how long frames take and, when they take too long for a
// while, asks the map to show a little less (fewer trees, no sky life). It only ever steps down.

/** Frames slower than this (ms) on average count as stutter: under about 28 pictures a second. */
export const SLOW_FRAME_MS = 36;
/** How many frames a smooth phone shows in one spell – kept for the tests that speak in frames. */
export const WINDOW = 90;
/** Frames are judged in spells of this length. By time, not by count: a phone at eight pictures a second
 *  would otherwise take eleven seconds to fill one count of ninety, and the really slow ones waited longest. */
export const SPELL_MS = 2500;
/** A spell with fewer frames than this says nothing (the app was just coming to the front). */
export const MIN_FRAMES = 8;
export const MAX_LEVEL = 2;

/** Pure: is this run of frame times (ms) too slow? Long single gaps (tab was away) are ignored. */
export function isSlow(frameTimes) {
    const real = frameTimes.filter((ms) => ms > 0 && ms < 400);
    if (real.length < MIN_FRAMES) return false;
    const sorted = [...real].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)] > SLOW_FRAME_MS;
}

/**
 * Starts watching. onStepDown(level) is called with 1, then 2, each time the frames stay slow for two
 * spells in a row; from: the level it has already. -> stop()
 */
export function watchFrameRate(onStepDown, from = 0) {
    let level = from, last = 0, frame = 0, slowSpells = 0, spellStart = 0;
    let times = [];
    const tick = (now) => {
        if (last) times.push(now - last);
        else spellStart = now;
        last = now;
        if (now - spellStart >= SPELL_MS) {
            slowSpells = isSlow(times) ? slowSpells + 1 : 0;
            times = [];
            spellStart = now;
            if (slowSpells >= 2 && level < MAX_LEVEL) {
                level += 1;
                slowSpells = 0;
                onStepDown(level);
            }
        }
        frame = level < MAX_LEVEL ? requestAnimationFrame(tick) : 0;
    };
    const visible = () => {
        // a hidden tab gets no frames; start the count afresh when it comes back
        last = 0;
        times = [];
    };
    document.addEventListener('visibilitychange', visible);
    frame = requestAnimationFrame(tick);
    return () => {
        if (frame) cancelAnimationFrame(frame);
        document.removeEventListener('visibilitychange', visible);
    };
}
