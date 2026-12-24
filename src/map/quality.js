// Keeps the map smooth on slow phones: watches how long frames take and, when they take too long for a while, lets the map show a little
// less. What it leaves out at each step of detail (fidelity.js) stands here: first what nobody misses, then what one sees.

/**
 * ratio: pixels per CSS px at most; bodies: so far from the eye the trees have a body, metres (0: they are pictures); plants: how many of them are drawn;
 * relief: brush strokes stand out, walls show their age and houses have grass at their feet; life: birds and butterflies; far: woods and villages behind the land;
 * strolls: dragons walk about and get new pictures while one looks.
 */
export const STEPS = [
    { ratio: 2, bodies: 400, plants: 1, relief: true, life: true, far: true, strolls: true },
    { ratio: 1.5, bodies: 300, plants: 1, relief: true, life: true, far: true, strolls: true },
    { ratio: 1.25, bodies: 0, plants: 0.6, relief: false, life: false, far: true, strolls: true },
    { ratio: 1, bodies: 0, plants: 0.3, relief: false, life: false, far: false, strolls: false },
];

/** Frames slower than this (ms) on average count as stutter: under about 28 pictures a second. */
export const SLOW_FRAME_MS = 36;
/** The first step costs nothing one would see, so it is taken sooner: under about 40 pictures a second – but not while the map is still being built, in the first spells. */
const SOON_MS = 25, BUILDING_SPELLS = 4;
/** How many frames a smooth phone shows in one spell – kept for the tests that speak in frames. */
export const WINDOW = 90;
/** Frames are judged in spells of this length. By time, not by count: a phone at eight pictures a second
 *  would otherwise take eleven seconds to fill one count of ninety, and the really slow ones waited longest. */
export const SPELL_MS = 2500;
/** A spell with fewer frames than this says nothing (the app was just coming to the front). */
export const MIN_FRAMES = 8;
export const MAX_LEVEL = STEPS.length - 1;
/** Spells that are still told to onSpell after the last step down, to see what it has brought: one minute. */
const SPELLS_AFTER = 24;

/** Pure: is this run of frame times (ms) too slow? Long single gaps (tab was away) are ignored. */
export function isSlow(frameTimes, most = SLOW_FRAME_MS) {
    const real = frameTimes.filter((ms) => ms > 0 && ms < 400);
    if (real.length < MIN_FRAMES) return false;
    const sorted = [...real].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)] > most;
}

/**
 * Starts watching. stepDown() -> the step it is at then; called when the frames stay slow for two spells in a row.
 * from: the step it has already; onSpell(times) hears the frame times of every spell. -> stop()
 */
export function watchFrameRate(stepDown, from = 0, onSpell = null) {
    let level = from, last = 0, frame = 0, spells = 0, slowSpells = 0, spellStart = 0, after = onSpell ? SPELLS_AFTER : 0;
    let times = [];
    const tick = (now) => {
        if (last) times.push(now - last);
        else spellStart = now;
        last = now;
        if (now - spellStart >= SPELL_MS) {
            spells += 1;
            slowSpells = isSlow(times, level || spells <= BUILDING_SPELLS ? SLOW_FRAME_MS : SOON_MS) ? slowSpells + 1 : 0;
            onSpell?.(times);
            if (level === MAX_LEVEL) after -= 1;
            times = [];
            spellStart = now;
            if (slowSpells >= 2 && level < MAX_LEVEL) {
                level = stepDown();
                slowSpells = 0;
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
