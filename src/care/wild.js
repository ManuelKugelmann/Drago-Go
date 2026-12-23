// How old a wild dragon is, and which colours it wears: not all of them are children, and not all of a kind look the same. Both are told by its own number, so the same dragon is as old on the map, when it is
// met, and when it joins: then this is the experience it brings along (growth.js). Pure.
import { STYLES } from '../data/dragonElements.js';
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

/** So many out of a hundred look as their kind is painted, the others wear its colours in one of the styles. */
const AS_PAINTED = 40;

/** -> what it wears: { style } (data/dragonElements.js), or null. It is kept with a dragon that joins, so new styles never change one that is at home. */
export function wildLook(seed) {
    const chance = seeded((seed ^ hashText('look')) >>> 0), styles = Object.keys(STYLES);
    return chance() * 100 < AS_PAINTED ? null : { style: styles[Math.floor(chance() * styles.length)] };
}
