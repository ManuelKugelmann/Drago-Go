// Draws what is built, a piece for a cell, in layers: the joint, the body with the painting of its material, its tone, shade, light, marks. Canvas 2D: one path for a layer.
import { BLOCKS } from '../../data/land.js';
import { chance } from '../ground.js';
import { boards } from './board.js';
import { masonry } from './masonry.js';
import { straw } from './straw.js';

// shapes(any, beside, seed, x, y) -> [piece]; soft: of the way to the next corner: so far the corners of a body are rounded; hangs: a row lies over the one below
const KINDS = { stone: { shapes: masonry, soft: 0.28 }, plank: { shapes: boards, soft: 0 }, thatch: { shapes: straw, soft: 0.2, hangs: true } };
const LAYERS = ['joint', 'body', 'shade', 'light', 'marks'];
const LINE = 3, CAST = 0.5; // px round a body that are joint; how strong the shade is that a hanging row casts on the one below
const DARK = '40 30 24', DAY = '255 250 235'; // the strokes of shade, and of light by day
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
 * seed: of the land; spotOf(x, y): where a point of the land lies from the land's nought, px; line: of the joint round a piece, px.
 * -> draw(kind, cells, kindAt(x, y): what is built there or null, { look: the material's in the light (data/land.js), body: its painting as a pen takes it that stands at the land's nought, gleam: the light on things, 'r g b' },
 *         left, top: where the nought lies)
 */
export function createBuilt(pen, { seed, spotOf, line = LINE }) {
    const kept = new Map(), joined = new Map(); // the paths of a cell; those of a whole course, as long as the same cells are in sight
    const pathsFor = (kind) => ({ all: Object.fromEntries(LAYERS.map((layer) => [layer, new Path2D()])), toned: BLOCKS[kind].tints.map(() => new Path2D()) });
    /** What stands in a cell, layer by layer; toned: the bodies again, by their tint. */
    function cellOf(kind, x, y, kindAt) {
        const there = (dx, dy) => Boolean(kindAt(x + dx, y + dy)), corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([dx, dy]) => there(dx, 0) && there(0, dy) && there(dx, dy));
        const beside = { right: there(1, 0), below: there(0, 1), sameLeft: kindAt(x - 1, y) === kind, sameRight: kindAt(x + 1, y) === kind }, { shapes, soft } = KINDS[kind];
        const key = `${kind} ${x} ${y} ${[...corners, ...Object.values(beside)].map(Number).join('')}`;
        let made = kept.get(key);
        if (!made) {
            made = { key, ...pathsFor(kind) };
            for (const { tone, ...layers } of shapes((n) => chance(seed, 401 + n, x, y), { ...beside, corners }, seed, x, y)) {
                const spot = (u, v) => spotOf(x + u, y + v), tint = made.toned[Math.floor(tone * (made.toned.length + 1))]; // one in so many and one keeps the material's own tone
                for (const layer of LAYERS) for (const points of layers[layer] ?? []) add(made.all[layer], points, spot, layer === 'marks' ? 0.5 : layer === 'joint' && !KINDS[kind].hangs ? 0 : soft);
                if (tint) for (const points of layers.body) add(tint, points, spot, soft);
            }
            if (kept.size > KEPT) kept.clear();
            kept.set(key, made);
        }
        return made;
    }
    /** The cells of a course joined layer by layer: made anew only when others come into sight or something is built beside them. */
    function pathsOf(kind, row, cells, kindAt) {
        const found = cells.map(([x, y]) => cellOf(kind, x, y, kindAt)), key = found.map((one) => one.key).join(), last = joined.get(`${kind} ${row}`);
        if (last?.key === key) return last;
        const made = { key, ...pathsFor(kind) };
        for (const { all, toned } of found) {
            for (const layer of LAYERS) made.all[layer].addPath(all[layer]);
            toned.forEach((path, n) => made.toned[n].addPath(path));
        }
        joined.set(`${kind} ${row}`, made);
        return made;
    }
    /** One row of pieces, or all of them where none lies over another. */
    function course(kind, row, cells, kindAt, { look, body, gleam = DAY }) {
        const { tints, light, shade } = BLOCKS[kind], { all, toned } = pathsOf(kind, row, cells, kindAt), paint = (colour, path) => { pen.fillStyle = colour; pen.fill(path); };
        pen.globalAlpha = KINDS[kind].hangs ? CAST : 1;
        paint(look.joint, all.joint);
        pen.globalAlpha = 1;
        pen.strokeStyle = look.joint;
        pen.lineWidth = line;
        pen.lineJoin = 'round';
        pen.stroke(all.body);
        paint(body, all.body);
        toned.forEach((path, n) => paint(tints[n], path));
        paint(`rgb(${DARK} / ${shade})`, all.shade);
        paint(`rgb(${gleam} / ${light})`, all.light);
        paint(look.rim, all.marks);
    }
    return function draw(kind, cells, kindAt, colours, left, top) {
        const rows = new Map([[0, cells]]);
        if (KINDS[kind].hangs) { rows.clear(); for (const cell of cells) rows.set(cell[1], [...(rows.get(cell[1]) ?? []), cell]); }
        pen.save();
        pen.translate(left, top);
        for (const [row, of] of [...rows].sort(([a], [b]) => b - a)) course(kind, row, of, kindAt, colours); // the lowest first
        pen.restore();
    };
}
