// How old a wild dragon is, and how it differs from others of its kind: not all of them are children, and not all look the same. Both are told by its
// own number, so the same dragon is as old on the map, when it is met, and when it joins: then this is the experience it brings along (growth.js). Pure.
import { STYLES } from '../data/dragonElements.js';
import { SHAPES } from '../data/dragonShapes.js';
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

/** So many out of a hundred wear the colours of their kind in one of the styles, and so many, whatever they wear, have another shape. The rest is as painted. */
const IN_STYLE = 60, IN_SHAPE = 50;
/** Longer horns would pull at a cap and at a flower. */
const UNFIT = { pilzhuetchen: ['longHorned'], kaktuskralle: ['longHorned'] };

/** One of the names, or undefined for the share that has none. what: each choice has its own chance, so a new one changes none of the others. */
function pickOf(names, share, seed, what) {
    const chance = seeded((seed ^ hashText(what)) >>> 0);
    return chance() * 100 < share ? names[Math.floor(chance() * names.length)] : undefined;
}

/** -> how it differs from the painting of its species: { style?, shape? } (data/dragonElements.js, dragonShapes.js), or null. It is kept with a dragon that joins, so new styles and shapes never change one that is at home. */
export function wildLook(seed, species) {
    const style = pickOf(Object.keys(STYLES), IN_STYLE, seed, 'style');
    const shape = pickOf(Object.keys(SHAPES).filter((name) => !UNFIT[species]?.includes(name)), IN_SHAPE, seed, 'shape');
    return style || shape ? { ...(style && { style }), ...(shape && { shape }) } : null;
}
