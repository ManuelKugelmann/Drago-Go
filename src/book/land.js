// The ways from one land of the dragon book to the others, and what the dragons not met yet hide behind. Pure.
import { varied } from '../kit/varied.js';

const EDGE = 10; // px: free edge
export const STONE = 48; // the things that lead to the other lands

/**
 * A row of things at the lower edge, one per land; where that is too narrow only the land before and the one after.
 * -> [{ x, y (their middles), land (its number) or step (-1, 1) }]
 */
export function waysOf(count, width, height) {
    const y = height - EDGE - STONE / 2, free = width - 2 * EDGE - STONE;
    if (free < (count - 1) * STONE) return [-1, 1].map((step) => ({ x: step < 0 ? EDGE + STONE / 2 : width - EDGE - STONE / 2, y, step }));
    const step = Math.min(STONE + 12, free / (count - 1));
    return Array.from({ length: count }, (_, land) => ({ x: width / 2 + (land - (count - 1) / 2) * step, y, land }));
}

const BESIDE = 3; // metres between two of them, for the choice of their pictures
/**
 * What the dragons not met yet hide behind: the two things of a meeting there in turn, each time in another picture. hides: of meetings.js; many: how many hide.
 * -> [{ kind: the thing, art: its picture, turned: seen in the mirror }]
 */
export function hidesFor(hides, many) {
    const things = Array.from({ length: many }, (_, n) => ({ art: hides[n % hides.length].art, x: n * BESIDE, z: 0, height: 1 }));
    return varied(things).map(({ art, turned }, n) => ({ kind: things[n].art, art, turned }));
}
