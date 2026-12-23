// How old a wild dragon is: not all of them are children. It is told by its own number, so the same dragon is as old on the map, when it is
// met, and when it joins: then this is the experience it brings along (growth.js). Pure.
import { hashText, seeded } from '../dragons/random.js';
import { growthOf } from './growth.js';

/** Out of a hundred, and with how much experience: half of them are children, some are young, a few are grown. None is at the top level: each can still grow. */
const KINDS = [[50, 0, 45], [32, 270, 600], [18, 860, 1000]];

/** seed: the number of the dragon itself (map/tag.js). -> experience */
export function wildXp(seed) {
    const chance = seeded((seed ^ hashText('age')) >>> 0), share = chance() * 100;
    let below = 0;
    const [, from, to] = KINDS.find(([many]) => (below += many) > share) ?? KINDS[0];
    return Math.round(from + (to - from) * chance());
}

/** -> 0 a hatchling … 1 fully grown, for its picture */
export const wildGrowth = (seed) => growthOf({ xp: wildXp(seed) }).growth;
