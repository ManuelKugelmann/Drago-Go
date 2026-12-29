// Which painting of the hill is seen: that of the season and the hour, and while one of them goes over into the next, two of them laid over each other. They are the same hill, point by point. Pure.
import { HILLS } from '../data/hills.js';
import { mix, nameOf } from '../map/three/sunlit.js';

const NAMES = ['day', 'dusk', 'night'];

/**
 * dark: of darkNow() (sunset.js); seasons: { from, to, share } of seasonsAt() (data/hills.js); whole: only one painting, the nearer one.
 * Never more than two paintings: in the evening it is the nearer season. -> as in HILLS, all numbers between the two, and arts: the two paintings, part: how much of the second one, 0 .. 1; a single one is arts[0] with part 0
 */
export function hillAt(dark, { from, to, share }, whole = false) {
    const near = share < 0.5 ? from : to, first = Math.min(2, Math.floor(dark)), hour = dark - first;
    const [one, other, part] = hour ? [HILLS[near][NAMES[first]], HILLS[near][NAMES[first + 1]], hour] : [HILLS[from][NAMES[first]], HILLS[to][NAMES[first]], share];
    if (whole) return { ...HILLS[near][nameOf(dark)], arts: [HILLS[near][nameOf(dark)].art], part: 0 };
    if (!part || one.art === other.art) return { ...one, arts: [one.art], part: 0 };
    if (part === 1) return { ...other, arts: [other.art], part: 0 };
    return { ...mix(one, other, part), arts: [one.art, other.art], part };
}
