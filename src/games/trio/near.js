// What a swap that makes no sum came nearest to, so the game can say why it does not count. Pure.
import { TRIPLES, isOwn, onStone, written } from './rules.js';

const FEW = 3, PART = 0.1; // so far off at most, or this part of the number: further away nobody took it for a sum

const ROLES = [[0, 1, 2], [0, 2, 1], [1, 2, 0]]; // which two are put together, and which one ought to come out
const isAdded = (kind) => kind === 'plus' || kind === 'minus';
const together = (kind, a, b) => (isAdded(kind) ? a + b : a * b);
/** How far off; a sign that is wrong is the nearest of all misses, then the next one in a row of the times table. */
function offOf(kind, a, b, made, out) {
    if (made === -out && kind !== 'minus') return 0;
    return !isAdded(kind) && [Math.abs(a), Math.abs(b)].includes(Math.abs(made - out)) ? 1 : Math.abs(made - out);
}

// The sum the way the board writes it, and the number that lies there instead of what comes out.
function told(board, { a, b, made, out }) {
    const says = (sum, not, kind = board.kind) => ({ sum: written({ ...board, kind }, sum), not: onStone(board, not) });
    if (board.kind === 'minus') {
        const rest = out - a;
        return rest > 0 || Math.min(a, b, out) < 0 ? rest && says({ a, b: rest, c: out }, b) : says({ a, b, c: made }, out, 'plus');
    }
    if (board.kind === 'divide') return out % a === 0 ? says({ a, b: out / a, c: out }, b) : out % b === 0 ? says({ a: b, b: out / b, c: out }, a) : says({ a, b, c: made }, out, 'times');
    return says({ a, b, c: made }, out);
}

/**
 * values: the board after the swap, `changed`: the two cells. Of the stones that hang together there, the three that are nearest to a sum of the board's own.
 * -> { cells, sum: '7 · 8 = 56', not: '54' } or null
 */
export function nearest(values, board, changed) {
    let best = null;
    for (const cells of TRIPLES) {
        if (!changed.some((cell) => cells.includes(cell))) continue;
        for (const [one, other, third] of ROLES) {
            const [p, q, out] = [one, other, third].map((at) => values[cells[at]]), [a, b] = p < q ? [p, q] : [q, p], made = together(board.kind, a, b), off = offOf(board.kind, a, b, made, out);
            if (!made || off > Math.max(FEW, Math.abs(made) * PART) || (best && off >= best.off) || !isOwn(board, { a, b, c: made })) continue;
            const words = told(board, { a, b, made, out });
            if (words) best = { cells, off, ...words };
        }
    }
    return best && { cells: best.cells, sum: best.sum, not: best.not };
}
