// How far the houses before the child are open: while one of them hides the child, they open around it (materials.js, houseMaterial).
import { isHidden } from '../../three/sight.js';

/** So often it is looked whether the child is hidden, where nothing has moved less often: a new piece of the map may have come. So long the houses stay open after that, or they would flicker while it walks by. */
const LOOK_MS = 200, LOOK_AGAIN_MS = 1500, STAY_MS = 900;
/** Less than this is no movement. */
const MOVED_M = 0.5;
/** The houses open in this time. */
const OPEN_MS = 350;

/** still: nothing may move, and the map is drawn only when something has changed: then every picture counts.
 *  housesNear(x, y, metres): the houses the map knows there. landAt(x, y): the height of the land. */
export function createOpening({ housesNear, landAt, still }) {
    let lookedAt = -Infinity, hiddenAt = -Infinity, hidden = false, from = null, share = 0, before = 0;
    /** now: ms; child, eye: [x, y, z]. -> 0 (closed) to 1 */
    return (now, child, eye) => {
        const places = [...child, ...eye], moved = !from || places.some((value, n) => Math.abs(value - from[n]) > MOVED_M);
        if (still || now - lookedAt >= (moved ? LOOK_MS : LOOK_AGAIN_MS)) {
            lookedAt = now;
            from = places;
            hidden = isHidden(housesNear(child[0], child[1], Math.hypot(eye[0] - child[0], eye[1] - child[1])), child, eye, landAt);
        }
        if (hidden) hiddenAt = now;
        const wanted = now - hiddenAt < (still ? 1 : STAY_MS) ? 1 : 0, step = still ? 1 : (now - before) / OPEN_MS;
        before = now;
        share = wanted > share ? Math.min(1, share + step) : Math.max(wanted, share - step);
        return share * share * (3 - 2 * share);
    };
}
