// Draws the grass and the roots that reach out over the edge of their lumps (which strands: fringe.js), and the hollow grass lies in. Canvas 2D.
import { CELL_PX as CELL } from '../data/land.js';
import { maskOf, outlinesOf } from './clods.js';
import { strandsRound } from './fringe.js';

const KEPT = 200; // lumps whose strands are remembered
const HOLLOW = { wide: [30, 26, 22, 18, 14, 10, 6], strong: 0.05, colour: 'rgb(46 32 22)' }; // px, one line over the other
export const LINE = 0.6; // px round a strand

/** A strand (fringe.js) on a path. */
export function strandOn(path, { root, bend, tip }) {
    path.moveTo(...root[0]);
    path.quadraticCurveTo(...bend[0], ...tip);
    path.quadraticCurveTo(...bend[1], ...root[1]);
}

/**
 * looks: LOOKS of data/land.js in the light of the hour; clods: of clods.js; pushed(corner): where a corner of a clod is pushed to, in cells; seed: of the land.
 * -> { hollow(): the ground round the pen's path gets a little darker: what lies there lies in it, not on it,
 *      draw(lumps, kind, left, top): the strands of these lumps of one kind; left, top: where the land's nought lies in the window, px }
 */
export function createStrands(pen, { looks, clods, pushed, seed }) {
    const kept = new Map(); // a lump goes as a whole, so its strands stay the same until then

    /** The strands of a lump, one path for a tone, as they lie round the land's nought. */
    function pathsOf({ id, cells, look }) {
        let paths = kept.get(id);
        if (paths) return paths;
        const { fringe, strands } = looks[look], xs = cells.map(([x]) => x), ys = cells.map(([, y]) => y);
        const box = { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }, mask = maskOf(box, (x, y) => cells.some(([u, v]) => u === x && v === y));
        paths = strands.map(() => new Path2D());
        for (const { points } of outlinesOf(clods.shapeOf, box, mask)) {
            for (const strand of strandsRound(fringe, points.map((point) => pushed(point).map((part) => part * CELL)), points, seed)) strandOn(paths[Math.floor(strand.tone * paths.length)], strand);
        }
        if (kept.size > KEPT) kept.clear();
        kept.set(id, paths);
        return paths;
    }

    return {
        hollow() {
            pen.save();
            pen.strokeStyle = HOLLOW.colour;
            pen.lineJoin = 'round';
            pen.globalAlpha = HOLLOW.strong;
            for (const wide of HOLLOW.wide) { pen.lineWidth = wide; pen.stroke(); }
            pen.restore();
        },
        draw(lumps, kind, left, top) {
            pen.save();
            pen.translate(left, top);
            pen.strokeStyle = looks[kind].rim;
            pen.lineWidth = LINE;
            for (const lump of lumps) pathsOf(lump).forEach((path, n) => { pen.fillStyle = looks[kind].strands[n]; pen.fill(path); pen.stroke(path); });
            pen.restore();
        },
    };
}
