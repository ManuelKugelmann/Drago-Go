// Walking pays: with every stretch walked outdoors another berry grows at the next bush. Pure rules – only a number of metres is
// ever kept, never where they were walked. Whoever drives does not walk, not even while the car stands at a light or creeps along.
import { distanceMeters } from './geo.js';

/** One more berry per this many metres. */
export const STRETCH_M = 300;
/** Faster than this (m/s) is a bike, a car or a jumping GPS fix: it does not count. A child runs at about 4. */
export const MAX_SPEED = 4.5;
/** Shorter moves are GPS jitter while standing still. */
export const MIN_STEP_M = 4;
const JUMP_SPEED = 60; // m/s: no car either, the fix is wrong
const FAST_STEPS = 2; // one fast step may be a wrong fix, two in a row are a ride
const ON_FOOT = { seconds: 90, meters: 60, gap: 20 }; // so long it goes at a walking pace, with a fix at least every `gap` seconds, until it is on foot again

/**
 * Adds the way from one position to the next. walked: metres so far. seconds: time between the two fixes. pace: of createPace, asked and told on the way.
 * -> { walked, stretches } where stretches is how many full stretches were completed by this step. With a ride the metres of the stretch begun are gone.
 */
export function addStep(walked, from, to, seconds, pace = createPace()) {
    const before = Math.max(0, Number(walked) || 0);
    if (!from || !to || !(seconds > 0)) return { walked: before, stretches: 0 };
    const step = distanceMeters(from, to);
    if (step < MIN_STEP_M) return { walked: before, stretches: 0 };
    if (pace.rides(step, seconds)) return { walked: Math.floor(before / STRETCH_M) * STRETCH_M, stretches: 0 };
    if (step / seconds > MAX_SPEED) return { walked: before, stretches: 0 };
    const after = before + step;
    return { walked: after, stretches: Math.floor(after / STRETCH_M) - Math.floor(before / STRETCH_M) };
}

/** Whether somebody rides, told by the steps one after the other. -> { rides(meters, seconds) } */
export function createPace() {
    let fast = 0, riding = false, calm = { seconds: 0, meters: 0 };
    return {
        rides(meters, seconds) {
            const speed = meters / seconds;
            if (speed > JUMP_SPEED) return riding;
            if (speed > MAX_SPEED) {
                fast += 1;
                calm = { seconds: 0, meters: 0 };
                if (fast >= FAST_STEPS) riding = true;
                return riding;
            }
            fast = 0;
            if (!riding) return false;
            if (seconds <= ON_FOOT.gap) calm = { seconds: calm.seconds + seconds, meters: calm.meters + meters }; // a light at which the car waits is no walk
            if (calm.seconds >= ON_FOOT.seconds && calm.meters >= ON_FOOT.meters) riding = false;
            return riding;
        },
    };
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
