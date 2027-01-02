// The lawn as it is drawn: where it steps up or down by a row and nobody has changed anything, it is a slope over the two columns of the step,
// one line from the middle of the step's height to the level on both sides. The cells stay what they are; this is only where their upper edge is
// seen. A step at which something was dug, built or set down keeps its edge: there the cells show. Pure.
import { cellAt, dugIn, isFree } from './cells.js';
import { thingAt } from './garden.js';

const HALF = 0.5; // rows a step's own columns are lifted at the step: half its height

/**
 * Whether the step between the columns b - 1 and b keeps its edge: something in the cells that meet there is not as the land's seed made it
 * (dug, built, cleared away), or a thing of the garden stands in them.
 */
export function keepsEdge(ground, land, b) {
    const before = ground.lawnAt(b - 1), after = ground.lawnAt(b);
    for (let x = b - 1; x <= b; x++) {
        for (let y = Math.min(before, after) - 1; y <= Math.max(before, after); y++) {
            const cell = cellAt(ground, land, x, y);
            if (cell.built || dugIn(land, x, y) || isFree(cell) !== (ground.plainAt(x, y) === 'air') || thingAt(land.things, x, y)) return true;
        }
    }
    return false;
}

/**
 * lawnAt(x): the row of the first ground in a column; steep(b): whether the step between the columns b - 1 and b keeps its edge. All in cells and rows,
 * rows count downwards. ->
 *   lineAt(x)        the row (not a whole one) the lawn is drawn at
 *   liftAt(x)        the same, less the row of the column x lies in: 0 on level ground, up to half a row at a step
 *   bent(x, y)       where a point of the land is drawn, its y: the lawn's row on the line, a row above and below it where they are, evenly between
 *   straight(x, y)   the other way round: the y of the point of the land that is drawn at (x, y)
 *   corner([x, y])   where a corner of a clod that lies on the lawn is drawn: [x, y], or null where it stays
 *   sloped(from, to) the steps between these columns that are drawn as slopes, as a text: another one means another picture
 */
export function createSlope(lawnAt, steep) {
    const slopes = (b) => Math.abs(lawnAt(b) - lawnAt(b - 1)) === 1 && !steep(b);
    /** How far a column's lawn is lifted at its left and its right end. */
    const ends = (column) => [slopes(column) ? (lawnAt(column - 1) - lawnAt(column)) * HALF : 0, slopes(column + 1) ? (lawnAt(column + 1) - lawnAt(column)) * HALF : 0];
    /** The line of one column at x, as a lift over its own row. Past its end the line goes on in the next column if the step there is a slope, and stays level at an edge. */
    function liftOn(x, column) {
        const along = x - column;
        if (along < 0 && slopes(column)) return liftOn(x, column - 1) + lawnAt(column - 1) - lawnAt(column);
        if (along > 1 && slopes(column + 1)) return liftOn(x, column + 1) + lawnAt(column + 1) - lawnAt(column);
        const [left, right] = ends(column), share = Math.min(1, Math.max(0, along));
        return left + (right - left) * share;
    }
    const liftAt = (x) => liftOn(x, Math.floor(x));
    function bent(x, y) {
        const lawn = lawnAt(Math.floor(x)), lift = y > lawn - 1 && y < lawn + 1 ? liftAt(x) : 0;
        return lift ? y + lift * (1 - Math.abs(y - lawn)) : y;
    }
    function straight(x, y) {
        const lawn = lawnAt(Math.floor(x)), lift = y > lawn - 1 && y < lawn + 1 ? liftAt(x) : 0;
        if (!lift) return y;
        const line = lawn + lift; // the row above reaches down to it, the lawn's own row up to it
        return y < line ? lawn - (line - y) / (1 + lift) : lawn + (y - line) / (1 - lift);
    }
    function corner([x, y]) {
        const i = Math.round(x), row = Math.round(y), before = lawnAt(i - 1), after = lawnAt(i);
        if (row !== before && row !== after) return null;
        const lift = liftOn(x, row !== after || (row === before && x < i) ? i - 1 : i);
        return lift ? [x, row + lift + (y - row) * (1 - Math.abs(lift) / HALF)] : null; // at the middle of a step both its corners lie on the line itself
    }
    function sloped(from, to) {
        let found = '';
        for (let b = from; b <= to; b++) if (slopes(b)) found += `${b} `;
        return found;
    }
    return { lineAt: (x) => lawnAt(Math.floor(x)) + liftAt(x), liftAt, bent, straight, corner, sloped };
}
