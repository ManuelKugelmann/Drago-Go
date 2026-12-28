// What is seen through an opening of the home. The caverns have no seasons; the openings that lead out under the sky show how it is out there: the hill of the start
// screen in its season, and the garden in snow while snow lies. Pure.
import { HILLS, SEEN_FROM_HOME } from '../../data/hills.js';

const OUTDOORS = {
    sky: (season, snow) => ({ art: `deep/${HILLS[snow ? 'winter' : season].day.art}-behind`, part: SEEN_FROM_HOME }),
    garden: (season, snow) => ({ art: snow ? 'base/view-garden-winter' : 'base/view-garden' }),
};

/** view: of a room (data/base.js); season: as in data/hills.js; snow: whether it lies outside. -> { art, part: only this field of it (unpacked.js) } */
export const vistaOf = (view, season, snow) => OUTDOORS[view]?.(season, snow) ?? { art: `base/view-${view}` };
