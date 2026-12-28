// The natural ground as clods: every cell has one point, pushed away from its middle, and its clod is all that lies nearer to this point than to
// any other (Voronoi). Nothing here knows what a cell is made of: a clod has its shape before anybody digs, and keeps it. Pure.
// The points are pushed so little (CLODS.push) that the land stays a net of cells: the four cells round a corner of the grid meet there, two of them
// along a short edge, and two cells above or beside one another always share a long one. So a clod has four to eight corners, and no two are alike.
import { CLODS } from '../data/land.js';
import { chance } from './ground.js';

const KEPT = 24000; // corners of the grid that are remembered: every picture asks for the same ones again (a wide desk seen from far shows 8000 cells)
const keyOf = (x, y) => (x + 2e6) * 8e6 + y + 2e6;

/** The point that is as far from a as from b and from c. */
function middleOf([ax, ay], [bx, by], [cx, cy]) {
    const by2 = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by)), a = ax * ax + ay * ay, b = bx * bx + by * by, c = cx * cx + cy * cy;
    return [(a * (by - cy) + b * (cy - ay) + c * (ay - by)) / by2, (a * (cx - bx) + b * (ax - cx) + c * (bx - ax)) / by2];
}

/**
 * seed: of the land. All in cells, as the land counts them (a cell is from x to x + 1), before the land's sway. ->
 *   siteOf(x, y)        the cell's point
 *   shapeOf(x, y)       its clod: { points: [[x, y]], beside: [[x, y]] }: its corners clockwise from its upper left, and for every corner the cell on the
 *                       other side of the edge that begins there
 *   cellAt(x, y)        the cell whose clod a point lies in: the nearest point, exactly what is drawn
 *   edgeBetween(a, b)   the edge two cells share, [from, to] as a's clod goes round, or null where they do not touch
 *   floorAt(x, row)     where the line between the rows `row - 1` and `row` is drawn at x: through the middles of the edges there, straight between them
 */
export function createClods(seed) {
    const corners = new Map(), shapes = new Map();

    function siteOf(x, y) {
        const turn = chance(seed, 131, x, y) * Math.PI * 2, far = Math.sqrt(chance(seed, 137, x, y)) * CLODS.push; // evenly over a disc
        return [x + 0.5 + Math.cos(turn) * far, y + 0.5 + Math.sin(turn) * far];
    }
    /** The corner of the grid where (i-1, j-1), (i, j-1), (i-1, j) and (i, j) meet: { down: the upper left and the lower right touch (else the other two), p, q: the ends of their edge }. */
    function cornerOf(i, j) {
        const key = keyOf(i, j);
        let corner = corners.get(key);
        if (!corner) {
            const a = siteOf(i - 1, j - 1), b = siteOf(i, j - 1), c = siteOf(i - 1, j), d = siteOf(i, j), p = middleOf(a, b, d);
            // the two that are nearer to one another than the circle through the other three allows share the edge
            corner = Math.hypot(p[0] - c[0], p[1] - c[1]) >= Math.hypot(p[0] - a[0], p[1] - a[1]) ? { down: true, p, q: middleOf(a, c, d) } : { down: false, p: middleOf(a, b, c), q: middleOf(b, c, d) };
            if (corners.size > KEPT) corners.clear();
            corners.set(key, corner);
        }
        return corner;
    }
    function shapeOf(x, y) {
        const key = keyOf(x, y);
        let shape = shapes.get(key);
        if (!shape) {
            const points = [], beside = [], add = (point, dx, dy) => { points.push(point); beside.push([x + dx, y + dy]); };
            const upperLeft = cornerOf(x, y), upperRight = cornerOf(x + 1, y), lowerRight = cornerOf(x + 1, y + 1), lowerLeft = cornerOf(x, y + 1);
            if (upperLeft.down) add(upperLeft.q, -1, -1);
            add(upperLeft.down ? upperLeft.p : upperLeft.q, 0, -1);
            if (!upperRight.down) add(upperRight.p, 1, -1);
            add(upperRight.q, 1, 0);
            if (lowerRight.down) add(lowerRight.p, 1, 1);
            add(lowerRight.down ? lowerRight.q : lowerRight.p, 0, 1);
            if (!lowerLeft.down) add(lowerLeft.q, -1, 1);
            add(lowerLeft.p, -1, 0);
            shape = { points, beside };
            if (shapes.size > KEPT) shapes.clear();
            shapes.set(key, shape);
        }
        return shape;
    }
    function cellAt(x, y) {
        const column = Math.floor(x), row = Math.floor(y);
        let best = [column, row], least = Infinity;
        for (let v = row - 1; v <= row + 1; v++) {
            for (let u = column - 1; u <= column + 1; u++) {
                const [sx, sy] = siteOf(u, v), far = (sx - x) ** 2 + (sy - y) ** 2;
                if (far < least) { least = far; best = [u, v]; }
            }
        }
        return best;
    }
    function edgeBetween([ax, ay], [bx, by]) {
        const { points, beside } = shapeOf(ax, ay), n = beside.findIndex(([x, y]) => x === bx && y === by);
        return n < 0 ? null : [points[n], points[(n + 1) % points.length]];
    }
    /** How far under its grid line the upper edge of a cell lies in its middle. */
    function sunk(x, row) {
        const left = cornerOf(x, row), right = cornerOf(x + 1, row);
        return ((left.down ? left.p : left.q)[1] + (right.down ? right.q : right.p)[1]) / 2 - row;
    }
    function floorAt(x, row) {
        const column = Math.floor(x - 0.5), along = x - 0.5 - column;
        return row + sunk(column, row) * (1 - along) + sunk(column + 1, row) * along;
    }

    return { siteOf, shapeOf, cellAt, edgeBetween, floorAt, sunk };
}

/** Which cells of a box are of a kind, row by row: box: { left, right, top, bottom }; has(x, y). -> Uint8Array, 1 where it is. */
export function maskOf({ left, right, top, bottom }, has) {
    const mask = new Uint8Array((right - left + 1) * (bottom - top + 1));
    for (let y = top, n = 0; y <= bottom; y++) for (let x = left; x <= right; x++, n++) if (has(x, y)) mask[n] = 1;
    return mask;
}

/**
 * The outlines of all cells of a kind, as closed rings of clod corners: where one of them meets a cell that is not of the kind, the edge between
 * them is part of a ring. shapeOf: of createClods; box: { left, right, top, bottom }, the cells that are looked at (outside of it nothing is of the
 * kind); mask: of maskOf for this box. -> [{ points: [[x, y], ...], beside: [[[x, y]], ...] }]: clockwise round what is of the kind, the other way round a
 * hole in it; beside: for every point the cells that meet there and are not of the kind, one or two.
 */
export function outlinesOf(shapeOf, { left, right, top, bottom }, mask) {
    const wide = right - left + 1, gone = new Uint8Array(mask.length), rings = [];
    const held = (x, y) => x >= left && x <= right && y >= top && y <= bottom && mask[(y - top) * wide + x - left] === 1;
    for (let y = top, n = 0; y <= bottom; y++) {
        for (let x = left; x <= right; x++, n++) {
            if (!mask[n]) continue;
            // a cell with all eight round it of the kind has no free edge: most cells are such, and their clods are not even asked for
            if (x > left && x < right && y > top && y < bottom && mask[n - 1] && mask[n + 1] && mask[n - wide - 1] && mask[n - wide] && mask[n - wide + 1] && mask[n + wide - 1] && mask[n + wide] && mask[n + wide + 1]) continue;
            const first = shapeOf(x, y);
            for (let edge = 0; edge < first.points.length; edge++) {
                if (gone[n] & (1 << edge) || held(first.beside[edge][0], first.beside[edge][1])) continue;
                const ring = { points: [], beside: [] };
                let cx = x, cy = y, at = edge, shape = first;
                for (let steps = 0; steps < 1e5; steps++) { // along the edge, and at its end on round the cell, or over to the next cell of the kind
                    gone[(cy - top) * wide + cx - left] |= 1 << at;
                    const next = (at + 1) % shape.points.length, [nx, ny] = shape.beside[next];
                    ring.points.push(shape.points[next]);
                    ring.beside.push(held(nx, ny) ? [shape.beside[at]] : [shape.beside[at], shape.beside[next]]);
                    if (held(nx, ny)) {
                        const [ox, oy] = shape.beside[at], there = shapeOf(nx, ny), on = there.beside.findIndex(([bx, by]) => bx === ox && by === oy);
                        if (on < 0) break; // two clods that should touch and do not: the ring ends here
                        cx = nx; cy = ny; shape = there; at = on;
                    } else at = next;
                    if (cx === x && cy === y && at === edge) break;
                }
                rings.push(ring);
            }
        }
    }
    return rings;
}
