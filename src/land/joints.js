// A beam of the land as two joints: { a: [x, y], b: [x, y] }, cells; it runs from the middle of the floor of cell a to that of cell b. Pure.
// a is its left end, of an upright one the upper: so the same beam is always written the same way.
import { BEAMS, LAND } from '../data/land.js';

export const sameJoint = (p, q) => p[0] === q[0] && p[1] === q[1];
/** A beam between two joints, its ends in their order. */
export const beamOf = (p, q) => (p[0] < q[0] || (p[0] === q[0] && p[1] <= q[1]) ? { a: p, b: q } : { a: q, b: p });
/** How long a beam is, cells. */
export const longOf = ({ a, b }) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** Where a joint is in the land, cells: on the floor of its cell, in the middle. */
export const pointOf = ([x, y]) => [x + 0.5, y + 1];

const joint = (value) => Array.isArray(value) && value.length === 2 && value.every(Number.isInteger) && value[1] >= -LAND.up && value[1] < LAND.down;
/** Stored beams with everything unknown or broken removed. */
export function validBeams(value) {
    const beams = [];
    for (const one of Array.isArray(value) ? value : []) {
        if (!joint(one?.a) || !joint(one?.b) || sameJoint(one.a, one.b)) continue;
        const beam = beamOf([...one.a], [...one.b]);
        if (longOf(beam) <= BEAMS.most && !beams.some((other) => sameJoint(other.a, beam.a) && sameJoint(other.b, beam.b))) beams.push(beam);
    }
    return beams;
}
