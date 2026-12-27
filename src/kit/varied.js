// The same picture is not seen several times side by side: things of one kind take turns in their pictures (data/alike.js), are mirrored and a little larger or smaller.
// The same places always give the same scene. Pure.
import { ALIKE } from '../data/alike.js';

const LIKE = 0.55, NEAR = 0.5; // how much less alike a mirrored picture is; at this distance and nearer all are equally near
const SIZES = 0.14; // the largest is so much larger than the smallest

/** 0..1, always the same for a place, and another one beside it */
const chance = (x, z, step) => { const far = Math.sin(x * 127.1 + z * 311.7 + step * 74.7) * 43758.5453; return far - Math.floor(far); };

/**
 * things: [{ art, x, z, height, built }] in any unit of length; built: made by hand, it keeps its picture and its size and is not mirrored.
 * -> the same in the same order with art, height and turned (mirrored) of their own; what has `turned` already keeps that
 */
export function varied(things) {
    const seen = [];
    return things.map((thing) => {
        const { art, x, z, height, built } = thing;
        const alike = (one, turned) => seen.reduce((sum, other) => sum + (other.art === one ? (other.turned === turned ? 1 : LIKE) / Math.max(NEAR, Math.hypot(other.x - x, other.z - z)) : 0), 0);
        const ways = built ? [false] : thing.turned === undefined ? [false, true] : [thing.turned];
        const looks = (built ? [[art, 1]] : ALIKE.get(art) ?? [[art, 1]]).flatMap(([one, part]) => ways.map((turned) => ({ art: one, part, turned })));
        const best = looks.map((look, i) => ({ ...look, much: alike(look.art, look.turned) + 0.001 * chance(x, z, i) })).reduce((a, b) => (b.much < a.much ? b : a));
        seen.push({ ...best, x, z });
        return { ...thing, art: best.art, turned: best.turned, height: height * best.part * (built ? 1 : 1 + SIZES * (chance(x, z, 9) - 0.5)) };
    });
}
