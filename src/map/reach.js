// How far the child can reach from where it is. On foot the circle is small; on a bike, in a bus or a car the
// world passes quickly, so the circle grows with the speed – otherwise a dragon is gone before it can be tapped.
// Pure: the speed is worked out from two fixes and smoothed, nothing is stored.

/** Reach on foot, in metres. */
export const REACH_WALK_M = 60;
/** The largest reach, at the speed of a car in town and above: nearly as far as dragons are seen (VIEW_RADIUS_M in map.js). */
export const REACH_MAX_M = 340;
/** Up to this speed (m/s) it is walking; from FAST_SPEED on the reach is at its largest. */
const WALK_SPEED = 2;
const FAST_SPEED = 14;

/** -> metres of reach at a speed in m/s. Grows evenly between walking and driving, in steps of 10 m. */
export function reachFor(speed) {
    const pace = Number.isFinite(speed) ? Math.max(0, speed) : 0;
    const share = Math.min(1, Math.max(0, (pace - WALK_SPEED) / (FAST_SPEED - WALK_SPEED)));
    return Math.round((REACH_WALK_M + share * (REACH_MAX_M - REACH_WALK_M)) / 10) * 10;
}

/**
 * -> the smoothed speed after a new fix. meters: way since the last fix, seconds: time since then.
 * A single jumping fix must not blow the circle up, so the new measure only counts for a part, and it is
 * capped; standing still lets the speed fall again.
 */
export function nextSpeed(old, meters, seconds) {
    const before = Number.isFinite(old) ? Math.max(0, old) : 0;
    if (!(seconds > 0) || !(meters >= 0)) return before;
    const measured = Math.min(40, meters / seconds);
    return before * 0.6 + measured * 0.4;
}
