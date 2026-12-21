// Judges whether a phone keeps up with a 3D scene. Pure. Unlike the map's judge (map/quality.js) it counts by time,
// not by frames: a phone that manages eight pictures a second would otherwise need half a minute to be found out.
import { SLOW_FRAME_MS } from '../map/quality.js';

/** A run is judged once it is this long (ms). */
export const RUN_MS = 2500;
const AWAY_MS = 400; // a longer gap means the tab was away, not that the phone is slow

/**
 * Takes the gaps between pictures (ms) one by one. -> { add(gap) } ; add returns true once two runs in a row were
 * too slow (half of their pictures took longer than SLOW_FRAME_MS).
 */
export function createPace() {
    let gaps = [], length = 0, slowRuns = 0;
    return {
        add(gap) {
            if (!(gap > 0) || gap >= AWAY_MS) return false;
            gaps.push(gap);
            length += gap;
            if (length < RUN_MS) return false;
            const sorted = gaps.sort((a, b) => a - b);
            slowRuns = sorted[Math.floor(sorted.length / 2)] > SLOW_FRAME_MS ? slowRuns + 1 : 0;
            gaps = [];
            length = 0;
            return slowRuns >= 2;
        },
    };
}
