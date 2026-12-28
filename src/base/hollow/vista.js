// What is seen through an opening of the home. The hollow world has no seasons, and the garden lies in it; only the opening that leads out under the sky shows how it is
// out there: the hill of the start screen in its season. Pure.
import { HILLS, SEEN_FROM_HOME } from '../../data/hills.js';

const OUTDOORS = {
    sky: (season, snow) => ({ art: `deep/${HILLS[snow ? 'winter' : season].day.art}-behind`, part: SEEN_FROM_HOME }),
};

/** view: of a room (data/base.js); season: as in data/hills.js; snow: whether it lies outside. -> { art, part: only this field of it (unpacked.js) } */
export const vistaOf = (view, season, snow) => OUTDOORS[view]?.(season, snow) ?? { art: `base/view-${view}` };
