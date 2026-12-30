// Draws what is built, a piece for a cell, in layers: the joint, the body with the painting of its material, its tone, shade, light, marks. Canvas 2D: one path for a layer.
import { BLOCKS } from '../../data/land.js';
import { chance } from '../ground.js';
import { boards } from './board.js';
import { stone } from './stone.js';
import { straw } from './straw.js';

// shapes(any, beside, seed, x, y) -> [piece]; soft: of the way to the next corner: so far the corners of a body are rounded; hangs: a row lies over the one below
const KINDS = { stone: { shapes: stone, soft: 0.28 }, plank: { shapes: boards, soft: 0 }, thatch: { shapes: straw, soft: 0.2, hangs: true } };
const LAYERS = ['joint', 'body', 'shade', 'light', 'marks'];
const LINE = 3, CAST = 0.5; // px round a body that are joint; how strong the shade is that a hanging row casts on the one below
const KEPT = 6000; // cells whose pieces are remembered: a wide window from far shows some thousand

function add(path, points, spot, soft) {
    const px = points.map(([u, v]) => spot(u, v)), part = ([ax, ay], [bx, by]) => [ax + (bx - ax) * soft, ay + (by - ay) * soft];
    px.forEach((corner, n) => {
        const from = part(corner, px[(n + px.length - 1) % px.length]);
        if (n) path.lineTo(...from); else path.moveTo(...from);
        if (soft) path.quadraticCurveTo(...corner, ...part(corner, px[(n + 1) % px.length]));
    });
    path.closePath();
}

/**
 * seed: of the land; spotOf(x, y): where a point of the land lies from the land's nought, px.
 * -> draw(kind, cells, kindAt(x, y): what is built there or null, colours: { body, joint, shade, light, marks }: as a pen takes them that stands at the land's nought, left, top: where the nought lies)
 */
export function createBuilt(pen, { seed, spotOf }) {
    const kept = new Map();
    function piecesOf(kind, x, y, kindAt) {
        const there = (dx, dy) => Boolean(kindAt(x + dx, y + dy)), corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([dx, dy]) => there(dx, 0) && there(0, dy) && there(dx, dy));
        const beside = { right: there(1, 0), below: there(0, 1), sameLeft: kindAt(x - 1, y) === kind, sameRight: kindAt(x + 1, y) === kind }, { shapes, soft } = KINDS[kind];
        const key = `${kind} ${x} ${y} ${[...corners, ...Object.values(beside)].map(Number).join('')}`;
        let pieces = kept.get(key);
        if (!pieces) {
            pieces = shapes((n) => chance(seed, 401 + n, x, y), { ...beside, corners }, seed, x, y).map(({ tone, ...layers }) => {
                const paths = Object.fromEntries(LAYERS.map((layer) => [layer, new Path2D()]));
                for (const layer of LAYERS) for (const points of layers[layer] ?? []) add(paths[layer], points, (u, v) => spotOf(x + u, y + v), layer === 'marks' ? 0.5 : layer === 'joint' && !KINDS[kind].hangs ? 0 : soft);
                return { tone, paths };
            });
            if (kept.size > KEPT) kept.clear();
            kept.set(key, pieces);
        }
        return pieces;
    }
    /** One row of pieces, or all of them where none lies over another. */
    function course(kind, cells, kindAt, colours) {
        const { tints } = BLOCKS[kind], all = Object.fromEntries(LAYERS.map((layer) => [layer, new Path2D()])), toned = tints.map(() => new Path2D());
        for (const [x, y] of cells) {
            for (const { tone, paths } of piecesOf(kind, x, y, kindAt)) {
                for (const layer of LAYERS) all[layer].addPath(paths[layer]);
                toned[Math.floor(tone * (tints.length + 1))]?.addPath(paths.body); // one in so many and one keeps the material's own tone
            }
        }
        const paint = (colour, path) => { pen.fillStyle = colour; pen.fill(path); };
        pen.globalAlpha = KINDS[kind].hangs ? CAST : 1;
        paint(colours.joint, all.joint);
        pen.globalAlpha = 1;
        pen.strokeStyle = colours.joint;
        pen.lineWidth = LINE;
        pen.lineJoin = 'round';
        pen.stroke(all.body);
        paint(colours.body, all.body);
        toned.forEach((path, n) => paint(tints[n], path));
        for (const layer of ['shade', 'light', 'marks']) paint(colours[layer], all[layer]);
    }
    return function draw(kind, cells, kindAt, colours, left, top) {
        const rows = new Map([[0, cells]]);
        if (KINDS[kind].hangs) { rows.clear(); for (const cell of cells) rows.set(cell[1], [...(rows.get(cell[1]) ?? []), cell]); }
        pen.save();
        pen.translate(left, top);
        for (const [, row] of [...rows].sort(([a], [b]) => b - a)) course(kind, row, kindAt, colours); // the lowest first
        pen.restore();
    };
}
