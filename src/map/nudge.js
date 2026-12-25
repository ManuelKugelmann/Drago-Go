// Where the device is wrong about the place the child pulls its pin to where it really is. How far the device was off goes along for a while and
// fades on the way: a new street has errors of its own. Pure; it lives in memory only.
import { createFrame } from './tiles/frame.js';

/** The pin can be pulled so far, metres: as far as the device may be off, at least and at most this much. */
const LEAST_M = 40, MOST_M = 120, VAGUE = 2;
/** After so many metres on foot half of it is left. */
const HALF_M = 200;

/** How far the pin can be pulled from a fix that is so vague. */
export const pullable = (accuracy) => Math.min(MOST_M, Math.max(LEAST_M, VAGUE * (accuracy || 0)));

/** to: where the child wants to be; fix: { lat, lon, accuracy } where the device sees it. -> that place, or the last one on the way there that can be */
export function within(fix, to) {
    const frame = createFrame(fix), [x, y] = frame.toXY(to.lat, to.lon), share = Math.min(1, pullable(fix.accuracy) / Math.max(1e-6, Math.hypot(x, y)));
    return frame.toPlace(x * share, y * share);
}

/** -> { pull(fix, to): from now on the child is there, at(fix): where it is when the device says so, walked(metres) } */
export function createNudge() {
    let off = [0, 0];
    return {
        pull(fix, to) { const place = within(fix, to); off = createFrame(fix).toXY(place.lat, place.lon); },
        at: (fix) => ({ ...fix, ...createFrame(fix).toPlace(...off) }),
        walked(metres) { const left = 0.5 ** (metres / HALF_M); off = off.map((one) => one * left); },
    };
}
