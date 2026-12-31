// Keeps the map smooth on slow phones: watches how long frames take and, when they take too long for a while, lets the map show a little
// less. What it leaves out at each step of detail (fidelity.js) stands here: first what nobody misses, then what one sees.

/**
 * ratio: pixels per CSS px at most; bodies: so far from the eye the trees have a body, metres (0: they are pictures); fine: from this distance on they have only the large masses of leaves, the fine ones come out as the eye comes nearer (COMING_OUT in three/crowns.js); plants: how many of them are drawn;
 * relief: brush strokes stand out, walls show their age and houses have grass at their feet; life: butterflies, fireflies and birds (rain and snow fall at every step);
 * strolls: dragons walk about and get new pictures while one looks; walk: pictures a second at most while the child walks (a finger on the view gets every one); never so few that the waiting itself counts as stutter (SLOW_FRAME_MS);
 * surfaces: how wide and high the paintings of ground, walls and roofs are, 1 or 0.5: 31 MB on the graphics card or 8 (as the map opens; a step down later leaves them).
 */
export const STEPS = [
    { ratio: 2, bodies: 400, fine: 390, plants: 1, relief: true, life: true, strolls: true, walk: Infinity, surfaces: 1 },
    { ratio: 1.5, bodies: 300, fine: 290, plants: 1, relief: true, life: true, strolls: true, walk: Infinity, surfaces: 1 },
    { ratio: 1.25, bodies: 0, fine: 0, plants: 0.6, relief: false, life: true, strolls: true, walk: 30, surfaces: 0.5 },
    { ratio: 1, bodies: 0, fine: 0, plants: 0.3, relief: false, life: false, strolls: false, walk: 30, surfaces: 0.5 },
];

/** Frames slower than this (ms) on average count as stutter: under about 28 pictures a second. */
export const SLOW_FRAME_MS = 36;
/** The first step costs nothing one would see, so it is taken sooner: under about 40 pictures a second. */
const SOON_MS = 25;
/** How many frames a smooth phone shows in one spell – kept for the tests that speak in frames. */
export const WINDOW = 90;
/** Frames are judged in spells of this length. By time, not by count: a phone at eight pictures a second
 *  would otherwise take eleven seconds to fill one count of ninety, and the really slow ones waited longest. */
export const SPELL_MS = 2500;
/** A spell with fewer frames than this says nothing (the app was just coming to the front). */
export const MIN_FRAMES = 8;
export const MAX_LEVEL = STEPS.length - 1;
/** So slow that one spell says enough on a phone that is a step down already: under about 14 pictures a second. The first step always takes two spells: it is kept
 *  for a week, and one heavy moment must not cost a good phone that. */
const FAR_MS = 72;
/** A gap as long as this is none: the app was away. What is shorter counts: a phone at two pictures a second has no other gaps. */
export const AWAY_MS = 2000;
/** So much of a spell a single gap fills at most: one that stumbles once is not judged by that. */
export const COUNTS_MS = 400;

/** Pure: is this run of frame times (ms) too slow? Long single gaps (tab was away) are ignored. */
export function isSlow(frameTimes, most = SLOW_FRAME_MS) {
    const real = frameTimes.filter((ms) => ms > 0 && ms < AWAY_MS);
    if (real.length < MIN_FRAMES) return false;
    const sorted = [...real].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)] > most;
}

/** Pure: is it so slow that this one spell is enough to show less? */
export const isFarTooSlow = (frameTimes) => isSlow(frameTimes, FAR_MS);

/**
 * Watches the pictures of the map. stepDown() -> the step it is at then; called when they were too slow for two spells in a row, or far too slow for one, once it is not at the first step any more. from: the step it has.
 * -> add(ms), to be told the time between two pictures that follow each other because something moves. At rest the map is painted only now and then,
 * and those gaps look smooth on every phone.
 */
export function watchPictures(stepDown, from = 0) {
    let level = from, times = [], length = 0, slowSpells = 0;
    return (ms) => {
        if (level === MAX_LEVEL || !(ms > 0) || ms >= AWAY_MS) return;
        times.push(ms);
        length += Math.min(ms, COUNTS_MS);
        if (length < SPELL_MS || times.length < MIN_FRAMES) return;
        slowSpells = level && isFarTooSlow(times) ? 2 : isSlow(times, level ? SLOW_FRAME_MS : SOON_MS) ? slowSpells + 1 : 0;
        times = [];
        length = 0;
        if (slowSpells < 2) return;
        slowSpells = 0;
        level = stepDown();
    };
}
