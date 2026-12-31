// How much of the ground under a built piece carries it: where a hole goes down beside it or under it, nothing does. Pure.
import { DIG } from '../data/land.js';

const { fine: FINE } = DIG, ROWS = [1, 2]; // the rows of points that are asked, the lower one only where the upper one finds no ground: a floor may lie a little lower, but not further down than this

/** x, y: the cell under the piece; farAt(x, y): the points of a cell (field.js at()). -> [[from, to] ...], shares of the cell's width */
export function carriedIn(x, y, farAt) {
    const [left, own, right] = [-1, 0, 1].map((aside) => farAt(x + aside, y)), placeOf = (n) => (n - 0.5) / FINE;
    for (const row of ROWS) {
        const at = row * FINE, fars = [left[at + FINE - 1], ...own.subarray(at, at + FINE), right[at]], spans = [];
        let from = fars[0] >= 0 ? 0 : null;
        for (let n = 0; n + 1 < fars.length; n++) {
            if (fars[n] >= 0 === fars[n + 1] >= 0) continue;
            const edge = Math.max(0, Math.min(1, placeOf(n) + fars[n] / (fars[n] - fars[n + 1]) / FINE));
            if (from === null) from = edge; else { spans.push([from, edge]); from = null; }
        }
        if (from !== null) spans.push([from, 1]);
        const wide = spans.filter(([a, b]) => b > a);
        if (wide.length) return wide;
    }
    return [];
}
