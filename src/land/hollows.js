// What is dug away, as it is drawn: the outlines of the holes (field.js, contour.js), rounded. The ground is cut off at them; its light comes from above, so floors catch it and what hangs over is in
// the shade, and the rim throws a shade on the wall of earth behind. Edges are fills moved up or down a little: broad where the ground lies, thin where it stands, as a brush draws them.
import { CELL_PX as CELL, DIG, HOLLOW } from '../data/land.js';
import { dugIn } from './cells.js';
import { outlines, roomIn } from './contour.js';

const { fine: FINE } = DIG;

/** The net with every point a little like those beside it: corners get round, straight edges stay where they are. */
function rounded(net, wide) {
    const soft = (from, step) => from.map((far, n) => (n < step || n >= from.length - step ? far : (from[n - step] + 2 * far + from[n + step]) / 4));
    return soft(soft(net, 1), wide);
}

/** field: of field.js; placeOf(x, y): where a point of the land is pushed to, in cells. left, top: where the land's nought lies, px. */
export function createHollows({ field, placeOf }) {
    let of = null, cuts = [], net = null, path = null, ground = null; // ground: all but the holes

    /** The holes in a box of cells: { left, right, top, bottom }. They are found anew only when something was dug or other cells come into sight, and only the cells that changed are asked. */
    function look(land, box) {
        const { left, right, top, bottom } = box, across = right - left + 1, down = bottom - top + 1, wide = across * FINE;
        const same = of && ['left', 'right', 'top', 'bottom'].every((side) => of.box[side] === box[side]) && ['cells', 'hits', 'things'].every((part) => of.land[part] === land[part]);
        if (same && of.land.dug === land.dug) return;
        if (!same) { cuts = Array(across * down); net = new Float32Array(cuts.length * FINE * FINE); }
        for (let y = top, n = 0; y <= bottom; y++) for (let x = left; x <= right; x++, n++) {
            const now = dugIn(land, x, y);
            if (same && cuts[n] === now) continue;
            cuts[n] = now;
            const points = field.at(land, x, y);
            for (let row = 0; row < FINE; row++) net.set(points.subarray(row * FINE, (row + 1) * FINE), ((y - top) * FINE + row) * wide + (x - left) * FINE);
        }
        of = { land, box: { ...box } };
        path = new Path2D();
        for (const found of outlines(rounded(net, wide), wide, down * FINE)) {
            if (Math.abs(roomIn(found)) < HOLLOW.crumb * FINE * FINE) continue;
            const ring = found.map(([i, j]) => placeOf(left + (i + 0.5) / FINE, top + (j + 0.5) / FINE).map((part) => part * CELL)), last = ring.at(-1);
            path.moveTo((last[0] + ring[0][0]) / 2, (last[1] + ring[0][1]) / 2);
            ring.forEach(([x, y], n) => { const [nextX, nextY] = ring[(n + 1) % ring.length]; path.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2); });
            path.closePath();
        }
        ground = new Path2D();
        ground.rect((left - 9) * CELL, (top - 9) * CELL, (across + 18) * CELL, (down + 18) * CELL);
        ground.addPath(path);
    }
    function moved(pen, x, y, draw) {
        pen.translate(x, y);
        draw();
        pen.translate(-x, -y);
    }
    return {
        look,
        /** From now on only the ground is drawn on, not the holes. */
        cut: (pen, left, top) => moved(pen, left, top, () => pen.clip(ground, 'evenodd')),
        /** What the rim throws on the wall behind: to be drawn before the ground, which covers what is too much of it. */
        shade(pen, left, top) {
            for (const [x, y, colour] of HOLLOW.shade) { pen.fillStyle = colour; moved(pen, left + x, top + y, () => pen.fill(ground, 'evenodd')); }
        },
        /** Where a hole is open to the lawn, what is seen over the wall of earth is the lawn behind it: it lies in the shade towards its edge, and under its edge the wall does. earth: all natural ground, px */
        beyond(pen, left, top, earth) {
            const air = new Path2D();
            air.rect(-1e4, -1e4, 2e4, 2e4);
            air.addPath(earth);
            pen.save();
            moved(pen, left, top, () => pen.clip(path));
            pen.save();
            pen.clip(air, 'evenodd');
            for (const [y, colour] of HOLLOW.beyond) { pen.fillStyle = colour; moved(pen, 0, y, () => pen.fill(earth)); }
            pen.restore();
            pen.clip(earth);
            for (const [y, colour] of HOLLOW.lip) { pen.fillStyle = colour; moved(pen, 0, y, () => pen.fill(air, 'evenodd')); }
            pen.restore();
        },
        /** The ground along the edges; cut() goes before it. */
        edge(pen, left, top) {
            for (const [x, y, colour] of HOLLOW.edge) { pen.fillStyle = colour; moved(pen, left + x, top + y, () => pen.fill(path)); }
        },
    };
}
