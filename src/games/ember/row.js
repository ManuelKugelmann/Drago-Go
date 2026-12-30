// Where the gates of a row stand in "Funkenfluss", and the opening between them. Pure.
// The gates never close the whole valley: in the lane the river is in, an opening stays, and the river goes on flowing through it.
import { LANES, laneX } from './flow.js';

/** How wide the opening is at least (valley widths): the river with a little room on both sides. */
export const OPENING = 1 / 8;

/**
 * row: { left, right } from where to where the gates may stand (valley widths). many: gates. lane: where the opening is.
 * -> { open: how many gates stand left of the opening, gap: { left, right } the opening, gates: [{ left, right }], wide: the width of the narrowest gate }.
 * As many stand on each side that the narrowest is as wide as it can be. The gates of a side share its room: beside an opening in the middle one gate
 * alone is as wide as the two on the other side together, so a long word has a gate to stand on (rules.js, onGates).
 */
export function rowPlan(row, many, lane) {
    const rooms = [Math.max(0, laneX(lane) - OPENING / 2 - row.left), Math.max(0, row.right - laneX(lane) - OPENING / 2)];
    let open = 0, wide = -1;
    for (let left = 0; left <= many; left++) {
        const least = Math.min(left ? rooms[0] / left : Infinity, many - left ? rooms[1] / (many - left) : Infinity);
        if (least > wide + 1e-9) [open, wide] = [left, least];
    }
    const each = [open ? rooms[0] / open : 0, many - open ? rooms[1] / (many - open) : 0]; // the width of a gate left and right of the opening
    const gates = Array.from({ length: many }, (_, gate) => {
        const side = gate < open ? 0 : 1, left = side ? row.right - (many - gate) * each[1] : row.left + gate * each[0];
        return { left, right: left + each[side] };
    });
    return { open, gap: { left: row.left + open * each[0], right: row.right - (many - open) * each[1] }, gates, wide };
}

/** The gate of a plan that stands at x: -1 in the opening and between it and a bank without gates; beside the row the outermost gate. */
export function gateAt({ open, gap, gates }, x) {
    if (x < gap.left) return open ? Math.max(0, gates.findIndex((gate, index) => index < open && x < gate.right)) : -1;
    if (x < gap.right || open === gates.length) return -1;
    const found = gates.findIndex((gate, index) => index >= open && x < gate.right);
    return found < 0 ? gates.length - 1 : found;
}

/** How many gates have room in every lane's row, each at least `least` wide: [for the opening in lane 0, 1, 2], none more than `most`. */
export function roomFor(row, least, most) {
    return Array.from({ length: LANES }, (_, lane) => {
        let many = most;
        while (many > 1 && rowPlan(row, many, lane).wide < least) many -= 1;
        return many;
    });
}
