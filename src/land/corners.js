// Soft edges: what is built lies on a grid of cells, what is drawn lies on a second grid moved by half a cell, so every drawn piece lies over
// four cells and its look follows from these four alone (15 pieces and the empty one). Pure.
// A piece is a square from 0 to 1; its middle is the corner where the four cells meet.

/** has(x, y): whether the cell is of the material. -> 0..15 for the piece at the corner between (x-1, y-1), (x, y-1), (x-1, y) and (x, y). */
export const cornerOf = (has, x, y) => (has(x - 1, y - 1) ? 1 : 0) + (has(x, y - 1) ? 2 : 0) + (has(x - 1, y) ? 4 : 0) + (has(x, y) ? 8 : 0);

// the four quarters of a piece: which bit, to which side of the middle it lies, the bits of the quarters beside it (across the upright and the level line) and of the one opposite
const QUARTERS = [
    { bit: 1, side: [-1, -1], across: 2, below: 4, opposite: 8 },
    { bit: 2, side: [1, -1], across: 1, below: 8, opposite: 4 },
    { bit: 4, side: [-1, 1], across: 8, below: 1, opposite: 2 },
    { bit: 8, side: [1, 1], across: 4, below: 2, opposite: 1 },
];
const STEPS = 6;

/**
 * The outline of a piece as filled shapes: [[[x, y], ...], ...]. round: the radius of its corners, up to 0.5.
 * A quarter that stands alone has its corner at the middle rounded off; an empty quarter between two full ones is filled up to a round hollow.
 */
export function shapesOf(code, round = 0.3) {
    const shapes = [];
    for (const { bit, side: [sx, sy], across, below, opposite } of QUARTERS) {
        const full = Boolean(code & bit), a = Boolean(code & across), b = Boolean(code & below);
        const at = (x, y) => [0.5 + sx * x, 0.5 + sy * y]; // from the middle into this quarter
        const arc = (from, to) => Array.from({ length: STEPS + 1 }, (_, n) => { // round the middle's corner, its centre lies `round` into the quarter
            const turn = from + (to - from) * n / STEPS;
            return at(round - round * Math.cos(turn), round - round * Math.sin(turn));
        });
        if (full && (a || b)) shapes.push([at(0, 0), at(0.5, 0), at(0.5, 0.5), at(0, 0.5)]);
        else if (full) shapes.push([at(0.5, 0), at(0.5, 0.5), at(0, 0.5), ...arc(0, Math.PI / 2)]);
        else if (a && b && code & opposite) shapes.push([at(0, 0), ...arc(Math.PI / 2, 0)]); // two that meet at a corner only stay two
    }
    return shapes;
}

/** The free edges of a piece, where the material ends: lines [[[x, y], ...], ...] along the outline of shapesOf(code, round). */
export function rimsOf(code, round = 0.3) {
    const rims = [];
    for (const { bit, side: [sx, sy], across, below, opposite } of QUARTERS) {
        const full = Boolean(code & bit), a = Boolean(code & across), b = Boolean(code & below), far = Boolean(code & opposite);
        const at = (x, y) => [0.5 + sx * x, 0.5 + sy * y];
        const arc = Array.from({ length: STEPS + 1 }, (_, n) => { const turn = Math.PI / 2 * n / STEPS; return at(round - round * Math.cos(turn), round - round * Math.sin(turn)); });
        if (full && !a && !b) rims.push([at(0, 0.5), ...arc, at(0.5, 0)]);
        else if (full) {
            if (!b) rims.push([at(far && a ? round : 0, 0), at(0.5, 0)]); // a hollow that is filled up round begins further out
            if (!a) rims.push([at(0, far && b ? round : 0), at(0, 0.5)]);
        } else if (a && b && far) rims.push(arc);
    }
    return rims;
}
