// A wall of boards: two lie in the height of a cell, no two rows equally high, and a board runs on over several cells; nails only where it ends. Pure; layers as draw.js takes them.
import { chance } from '../ground.js';

const LONG = 4; // cells a board is long; its ends are set off from row to row
const GAP = 0.012, ENDS = [0.012, 0.05]; // of the cell: over and under a board; at its end, where nothing stands beside it so uneven
const LIGHT = 0.03, SHADE = 0.05; // of the cell: the light upper edge, the shade at the lower one
const NAIL = 0.026, IN = 0.075, APART = 0.13; // its half width; so far from the end of a board; so far over and under its middle
const HIGH = [0.38, 0.62], WAVE = 0.014; // where the line between the two boards of a row lies; so far a line goes up and down

/** seed: of the land; x, y: the cell; any(n): as for a stone; beside: { sameLeft, sameRight }: whether boards are there, too. -> two pieces, the upper and the lower one */
export function boards(any, beside, seed, x, y) {
    const share = HIGH[0] + (HIGH[1] - HIGH[0]) * chance(seed, 434, y), line = (n) => { const row = y * 2 + n, off = 6.3 * chance(seed, 435, row); return (u) => [0, share, 1][n] + WAVE * Math.sin((x + u) * 1.7 + off); };
    return [0, 1].map((half) => {
        const off = Math.floor(chance(seed, 431, y * 2 + half) * LONG), from = Math.floor((x + off) / LONG), ends = (at) => (at + off) % LONG === 0;
        const left = !beside.sameLeft ? ENDS[0] + (ENDS[1] - ENDS[0]) * any(half) : ends(x) ? ENDS[0] : 0, right = 1 - (!beside.sameRight ? ENDS[0] + (ENDS[1] - ENDS[0]) * any(2 + half) : ends(x + 1) ? ENDS[0] : 0);
        const [above, below] = [line(half), line(half + 1)], us = [left, (left + right) / 2, right], strip = (a, b) => [...us.map((u) => [u, a(u)]), ...[...us].reverse().map((u) => [u, b(u)])];
        const top = (u) => above(u) + GAP, low = (u) => below(u) - GAP, nail = (at, way) => { const v = (top(at) + low(at)) / 2 + way * APART * (0.8 + 0.4 * any(6 + half)); return [[at - NAIL, v], [at, v - NAIL], [at + NAIL, v], [at, v + NAIL]]; };
        return {
            joint: [strip(above, below)],
            body: [strip(top, low)],
            shade: [strip((u) => low(u) - SHADE, low)],
            light: [strip(top, (u) => top(u) + LIGHT)],
            marks: [...(left ? [left + IN] : []), ...(right < 1 ? [right - IN] : [])].flatMap((at) => [nail(at, -1), nail(at, 1)]),
            tone: chance(seed, 433, from, y * 2 + half),
        };
    });
}
