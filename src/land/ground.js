// The land as it lies there before anybody has dug: where the lawn is, what is under it, and the lumps of rock, roots and crystal in it. Pure.
// Everything follows from the seed and the cell alone, never from who asks or in which order: so the same land is there again every time.
import { LAND, LUMPS } from '../data/land.js';

/** A number from 0 up to (not including) 1 that belongs to these whole numbers. */
export function chance(seed, a, b = 0, c = 0) {
    let h = (seed ^ 0x9e3779b9) >>> 0;
    for (const value of [a, b, c]) {
        h = Math.imul(h ^ (value | 0), 0x85ebca6b) >>> 0;
        h = (h ^ (h >>> 13)) >>> 0;
        h = Math.imul(h, 0xc2b2ae35) >>> 0;
        h = (h ^ (h >>> 16)) >>> 0;
    }
    return h / 4294967296;
}

const BESIDE = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const LAWNS_KEPT = 4000; // columns

/**
 * seed: a whole number. ->
 *   lawnAt(x)        the row of the first cell of ground in this column (less than 0: above the garden's level)
 *   clayAt(x)        the row of the first cell of clay in this column: one slow wave under the lawn, never more than a cell from the column beside it
 *   clayLine(x)      the wave itself, in rows, for any x (a column's middle is x + 0.5 here): clayAt is its nearest whole row
 *   plainAt(x, y)    'air', 'earth', 'clay' or 'deep' (rock nobody digs), without the lumps
 *   lumpAt(x, y)     the lump this cell belongs to: { id, look, rubble, cells: [[x, y]] }, or null; id: of the box of the land it lies in, the same every time
 */
export function createGround(seed) {
    const phases = LAND.hills.map((_, n) => chance(seed, 7, n) * Math.PI * 2), deeper = LAND.depths.map((_, n) => chance(seed, 11, n) * Math.PI * 2);
    const lumps = new Map(), lawns = new Map(), clays = new Map(); // what was asked for is remembered: every picture asks again

    function lawnAt(x) {
        if (!lawns.has(x)) { if (lawns.size > LAWNS_KEPT) lawns.clear(); lawns.set(x, risen(x)); }
        return lawns.get(x);
    }
    /** How high the lawn lies in a column, before it is a whole row. */
    function lifted(x) {
        const wave = LAND.hills.reduce((sum, { long, high }, n) => sum + high * Math.sin(x / long + phases[n]), 0);
        const far = Math.min(1, Math.max(0, (Math.abs(x) - LAND.level) / LAND.level)); // level at the gate, then rising into the waves
        return -wave * far;
    }
    const risen = (x) => Math.round(lifted(x)) || 0; // never a nought with a minus
    /** The lawn's wave and the earth's depth as one line: a whole row of it steps one row at most, and lies no nearer to the lawn than the least and no further than the most. */
    function clayLine(x) {
        const [least, most] = LAND.earth, share = LAND.depths.reduce((sum, { long, share: part }, n) => sum + part * (0.5 + 0.5 * Math.sin(x / long + deeper[n])), 0);
        return lifted(x) + least + 0.5 + (most - least - 1) * share;
    }
    function clayAt(x) {
        if (!clays.has(x)) { if (clays.size > LAWNS_KEPT) clays.clear(); clays.set(x, Math.round(clayLine(x))); }
        return clays.get(x);
    }
    function plainAt(x, y) {
        if (y < lawnAt(x)) return 'air';
        if (y >= LAND.down) return 'deep';
        return y < clayAt(x) ? 'earth' : 'clay';
    }

    const [wide, high] = LUMPS.box, floor = (value, by) => Math.floor(value / by);
    const shift = (i) => Math.floor(chance(seed, 37, i) * high); // every column of boxes lies a little higher or lower, so the lumps make no rows
    /** The lump of one box of the land, or null. Its cells keep one cell away from the box's rim and lie under the lawn. */
    function lumpOf(i, j) {
        const id = `${i},${j}`;
        if (lumps.has(id)) return lumps.get(id);
        const top = j * high - shift(i), kind = LUMPS.kinds.find(({ from, to }, n) => top >= from && top < to && chance(seed, 13 + n, i, j) < LUMPS.kinds[n].share);
        let lump = null;
        if (kind) {
            const inside = (x, y) => x >= 1 && x <= wide - 2 && y >= 1 && y <= high - 2;
            const many = LUMPS.cells[0] + Math.floor(chance(seed, 17, i, j) * (LUMPS.cells[1] - LUMPS.cells[0] + 1));
            const cells = [[1 + Math.floor(chance(seed, 19, i, j) * (wide - 2)), 1 + Math.floor(chance(seed, 23, i, j) * (high - 2))]];
            for (let n = 0; cells.length < many && n < many * 6; n++) { // it grows from one of its cells to a free one beside it
                const [fromX, fromY] = cells[Math.floor(chance(seed, 29 + n, i, j) * cells.length)], [stepX, stepY] = BESIDE[Math.floor(chance(seed, 31 + n, i, j) * 4)];
                const x = fromX + stepX, y = fromY + stepY;
                if (inside(x, y) && !cells.some(([haveX, haveY]) => haveX === x && haveY === y)) cells.push([x, y]);
            }
            const placed = cells.map(([x, y]) => [i * wide + x, top + y]).filter(([x, y]) => y > lawnAt(x) && y < LAND.down);
            const rubble = Array.isArray(kind.rubble) ? kind.rubble[kind.larger.filter((from) => placed.length >= from).length] : kind.rubble;
            if (placed.length >= LUMPS.cells[0]) lump = { id, look: kind.look, rubble, cells: placed };
        }
        lumps.set(id, lump);
        return lump;
    }
    function lumpAt(x, y) {
        const i = floor(x, wide), lump = lumpOf(i, floor(y + shift(i), high));
        return lump?.cells.some(([haveX, haveY]) => haveX === x && haveY === y) ? lump : null;
    }

    return { lawnAt, clayAt, clayLine, plainAt, lumpAt };
}
