// Two boards lie in a cell, one over the other. A board runs on over several cells; a nail sits at every cell's edge, so one still sees how many cells a wall takes. Pure; layers as draw.js takes them.
import { chance } from '../ground.js';

const LONG = 3; // cells a board is long; its ends are set off from row to row
const GAP = 0.016, ENDS = [0.012, 0.05]; // of the cell: over and under a board; at its end, where nothing stands beside it so uneven
const LIGHT = 0.035, SHADE = 0.05; // of the cell: the light upper edge, the shade at the lower one
const NAIL = 0.032, IN = 0.075; // its half width; so far from the end of a board
const flat = (left, top, right, low) => [[left, top], [(left + right) / 2, top], [right, top], [right, low], [(left + right) / 2, low], [left, low]];

/** seed: of the land; x, y: the cell; any(n): as for a stone; beside: { sameLeft, sameRight }: whether boards are there, too. -> two pieces, the upper and the lower one */
export function boards(any, beside, seed, x, y) {
    return [0, 1].map((half) => {
        const off = Math.floor(chance(seed, 431, y * 2 + half) * LONG), from = Math.floor((x + off) / LONG), ends = (at) => (at + off) % LONG === 0;
        const left = !beside.sameLeft ? ENDS[0] + (ENDS[1] - ENDS[0]) * any(half) : ends(x) ? ENDS[0] : 0, right = 1 - (!beside.sameRight ? ENDS[0] + (ENDS[1] - ENDS[0]) * any(2 + half) : ends(x + 1) ? ENDS[0] : 0);
        const top = half / 2 + GAP, low = (half + 1) / 2 - GAP, middle = (top + low) / 2 + 0.05 * (any(4 + half) - 0.5);
        const nail = (at) => [[at - NAIL, middle], [at, middle - NAIL], [at + NAIL, middle], [at, middle + NAIL]];
        const nails = [left ? nail(left + IN) : nail(0)]; // over the edge itself where the board runs on: one nail for both cells
        if (right < 1) nails.push(nail(right - IN));
        return {
            joint: [flat(left + 0.01, half / 2, right - 0.01, (half + 1) / 2)],
            body: [flat(left, top, right, low)],
            shade: [flat(left, low - SHADE, right, low)],
            light: [flat(left, top, right, top + LIGHT)],
            marks: nails,
            tone: chance(seed, 433, from, y * 2 + half),
        };
    });
}
