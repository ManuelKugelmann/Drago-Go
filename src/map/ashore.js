// Who walks by tapping the map does not walk out onto a lake: the way ends on its shore. Over a bridge it goes on. Pure.
import { isWet } from './publicLand.js';
import { createFrame } from './tiles/frame.js';

const STEP_M = 4, DRY_M = 3; // it is looked for in such steps, and so far from the water one stops

/** view: under(lat, lon) says what lies there (view/). from, to: { lat, lon }. -> to, or the last dry place on the way there; to as well where one stands in the water already */
export function ashore(view, from, to) {
    const frame = createFrame(from), [x, y] = frame.toXY(to.lat, to.lon), long = Math.hypot(x, y);
    const at = (metres) => frame.toPlace((x * metres) / long, (y * metres) / long), wet = (place) => isWet(view.under(place.lat, place.lon) ?? []);
    if (long < STEP_M || !wet(to) || wet(from)) return to;
    for (let metres = long - STEP_M; metres > 0; metres -= STEP_M) if (!wet(at(metres))) return at(Math.max(0, metres - DRY_M));
    return from;
}
