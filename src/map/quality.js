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
/** Spells that are still told to onSpell after the last step down, to see what it has brought: one minute. */
const SPELLS_AFTER = 24;

/** Pure: is this run of frame times (ms) too slow? Long single gaps (tab was away) are ignored. */
export function isSlow(frameTimes) {
    const real = frameTimes.filter((ms) => ms > 0 && ms < 400);
    if (real.length < MIN_FRAMES) return false;
    const sorted = [...real].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)] > SLOW_FRAME_MS;
}

/**
 * Starts watching. onStepDown(level) is called with 1, then 2, each time the frames stay slow for two
 * spells in a row; from: the level it has already; onSpell(times) hears the frame times of every spell. -> stop()
 */
export function watchFrameRate(onStepDown, from = 0, onSpell = null) {
    let level = from, last = 0, frame = 0, slowSpells = 0, spellStart = 0, after = onSpell ? SPELLS_AFTER : 0;
    let times = [];
    const tick = (now) => {
        if (last) times.push(now - last);
        else spellStart = now;
        last = now;
        if (now - spellStart >= SPELL_MS) {
            slowSpells = isSlow(times) ? slowSpells + 1 : 0;
            onSpell?.(times);
            if (level === MAX_LEVEL) after -= 1;
            times = [];
            spellStart = now;
            if (slowSpells >= 2 && level < MAX_LEVEL) {
                level += 1;
                slowSpells = 0;
                onStepDown(level);
            }
        }
        frame = level < MAX_LEVEL || after > 0 ? requestAnimationFrame(tick) : 0;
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
