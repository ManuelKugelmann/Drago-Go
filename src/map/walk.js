// Walking pays: every stretch walked outdoors brings a berry. Pure rules – only a number of metres is
// ever kept, never where they were walked.
import { distanceMeters } from './geo.js';

/** One berry per this many metres. */
export const STRETCH_M = 300;
/** Faster than this (m/s) is a bike, a car or a jumping GPS fix: it does not count. A child runs at about 4. */
export const MAX_SPEED = 4.5;
/** Shorter moves are GPS jitter while standing still. */
export const MIN_STEP_M = 4;

/**
 * Adds the way from one position to the next. walked: metres so far. seconds: time between the two fixes.
 * -> { walked, stretches } where stretches is how many full stretches were completed by this step.
 */
export function addStep(walked, from, to, seconds) {
    const before = Math.max(0, Number(walked) || 0);
    if (!from || !to || !(seconds > 0)) return { walked: before, stretches: 0 };
    const step = distanceMeters(from, to);
    if (step < MIN_STEP_M || step / seconds > MAX_SPEED) return { walked: before, stretches: 0 };
    const after = before + step;
    return { walked: after, stretches: Math.floor(after / STRETCH_M) - Math.floor(before / STRETCH_M) };
}

/**
 * Whether the start point of the next step moves on to this fix. A phone reports about one fix a second; at
 * walking pace that is a metre or two, less than the jitter of standing still. So the start point waits until
 * the child is far enough from it – at least MIN_STEP_M, and at least half of how vague the fix says it is.
 */
export function movesOn(from, to, accuracy) {
    if (!from) return true;
    return distanceMeters(from, to) >= Math.max(MIN_STEP_M, (Number(accuracy) || 0) / 2);
}
