// Draws what is built as one building: its walls, then the shade of its roof on them, its timber (timber.js), its roof. A wall and a roof are drawn a cell at a time, in
// layers: the joint, the body with the painting of its material, its tone, shade, light, marks; what they show runs on over the cells. Canvas 2D: one path for a layer.
import { BLOCKS } from '../../data/land.js';
import { chance } from '../ground.js';
import { boards } from './board.js';
import { masonry } from './masonry.js';
import { straw } from './straw.js';
import { hewnTimber, timberOf } from './timber.js';

// shapes(any, beside, seed, x, y) -> [piece]; soft: of the way to the next corner: so far the corners of a body are rounded; line: how much of a line is round it;
// hangs: a row lies over the one below, and only the layer `edge` has a line, open ones: the whole roof has one outline
const KINDS = { stone: { shapes: masonry, soft: 0.28, line: 1 }, plank: { shapes: boards, soft: 0, line: 0.55 }, thatch: { shapes: straw, soft: 0, line: 0.6, hangs: true } };
const LAYERS = ['joint', 'body', 'shade', 'light', 'marks', 'edge'], OPEN = 'edge';
const LINE = 3, CAST = 0.5; // px round a body that are joint; how strong the shade is that a hanging row casts on the one below
const ROOF = 'thatch', EAVES = [[0.2, 0.2], [0.34, 0.14], [0.52, 0.1]]; // under a roof: so far down a wall lies in its shade, and how dark, one over the other
const STRAIGHT = [[-1.5, 0.15], [-1, 0.2], [0, 0.3], [1, 0.2], [1.5, 0.15]]; // cells over and under a spot of a post, and how much each counts
const TIMBER = { of: 'plank', tone: 'rgb(74 42 20 / 0.3)', light: 0.26, shade: 0.24, cast: 0.2, line: 0.75 }; // darker than the boards it holds
const DARK = '40 30 24', DAY = '255 250 235'; // the strokes of shade, and of light by day
const KEPT = 6000; // cells whose pieces are remembered: a wide window from far shows some thousand

function add(path, points, spot, soft, open = false) {
    const px = points.map(([u, v]) => spot(u, v)), part = ([ax, ay], [bx, by]) => [ax + (bx - ax) * soft, ay + (by - ay) * soft];
    px.forEach((corner, n) => {
        const last = open && (n === 0 || n === px.length - 1), from = last ? corner : part(corner, px[(n + px.length - 1) % px.length]);
        if (n) path.lineTo(...from); else path.moveTo(...from);
        if (soft && !last) path.quadraticCurveTo(...corner, ...part(corner, px[(n + 1) % px.length]));
    });
    if (!open) path.closePath();
}

/**
 * seed: of the land; spotOf(x, y): where a point of the land lies from the land's nought, px; line: of the joint round a piece, px.
 * -> { draw(kind, cells, kindAt(x, y): what is built there or null, colours, left, top: where the nought lies),
 *      building(of: { [kind]: cells in sight }, kindAt, coloursOf(kind), left, top): all of it together }
 * colours: { look: the material's in the light (data/land.js), body: its painting as a pen takes it that stands at the land's nought, gleam: the light on things, 'r g b' }
 */
export function createBuilt(pen, { seed, spotOf, line = LINE }) {
    const kept = new Map(), joined = new Map(); // the paths of a cell; those of a whole course, as long as the same cells are in sight
    let frame = null; // the same of the timber and the shade of the roof
    const pathsFor = (kind) => ({ all: Object.fromEntries(LAYERS.map((layer) => [layer, new Path2D()])), toned: BLOCKS[kind].tints.map(() => new Path2D()) });
    /** What stands in a cell, layer by layer; toned: the bodies again, by their tint. */
    function cellOf(kind, x, y, kindAt) {
        const there = (dx, dy) => Boolean(kindAt(x + dx, y + dy)), corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([dx, dy]) => there(dx, 0) && there(0, dy) && there(dx, dy));
        const same = (dx, dy) => kindAt(x + dx, y + dy) === kind, beside = { right: there(1, 0), below: there(0, 1), sameLeft: same(-1, 0), sameRight: same(1, 0), sameAbove: same(0, -1), sameBelow: same(0, 1) }, { shapes, soft } = KINDS[kind];
        const key = `${kind} ${x} ${y} ${[...corners, ...Object.values(beside)].map(Number).join('')}`;
        let made = kept.get(key);
        if (!made) {
            made = { key, ...pathsFor(kind) };
            for (const { tone, ...layers } of shapes((n) => chance(seed, 401 + n, x, y), { ...beside, corners }, seed, x, y)) {
                const spot = (u, v) => spotOf(x + u, y + v), tint = made.toned[Math.floor(tone * (made.toned.length + 1))]; // one in so many and one keeps the material's own tone
                for (const layer of LAYERS) for (const points of layers[layer] ?? []) add(made.all[layer], points, spot, layer === 'marks' ? (KINDS[kind].hangs ? 0 : 0.5) : layer === 'joint' && !KINDS[kind].hangs ? 0 : soft, layer === OPEN);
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
        const { tints, light, shade } = BLOCKS[kind], { all, toned } = pathsOf(kind, row, cells, kindAt), { hangs } = KINDS[kind];
        pen.globalAlpha = hangs ? CAST : 1;
        paint(look.joint, all.joint);
        pen.globalAlpha = 1;
        pen.strokeStyle = look.joint;
        pen.lineWidth = line * KINDS[kind].line;
        pen.lineJoin = pen.lineCap = 'round';
        if (!hangs) pen.stroke(all.body);
        paint(body, all.body);
        toned.forEach((path, n) => paint(tints[n], path));
        paint(`rgb(${DARK} / ${shade})`, all.shade);
        paint(`rgb(${gleam} / ${light})`, all.light);
        paint(look.rim, all.marks);
        if (hangs) pen.stroke(all.edge);
    }
    const paint = (colour, path) => { pen.fillStyle = colour; pen.fill(path); };
    /** A post is grown straight: it leans as the wall does, but does not go in and out with every cell. */
    const straightened = ({ from: [, first], to: [, last] }) => (x, y) => {
        const [, down] = spotOf(x, y), aside = STRAIGHT.map(([off, share]) => share * spotOf(x, Math.min(last, Math.max(first, y + off)))[0]);
        return [aside.reduce((sum, one) => sum + one, 0), down];
    };
    /** The shade of the roof on the walls under it, and the timber: worked out anew only when something else is in sight or built. */
    function frameOf(of, kindAt) {
        const cells = Object.values(of).flat(), key = cells.map(([x, y]) => `${x} ${y} ${kindAt(x, y)}`).join();
        if (frame?.key === key) return frame;
        const eaves = EAVES.map(() => new Path2D()), path = (points, spot, soft = 0) => { const made = new Path2D(); for (const one of points) add(made, one, spot, soft); return made; };
        for (const [x, y] of cells) if (kindAt(x, y) !== ROOF && kindAt(x, y - 1) === ROOF) EAVES.forEach(([down], n) => add(eaves[n], [[0, 0], [0.5, 0], [1, 0], [1, down], [0.5, down], [0, down]], (u, v) => spotOf(x + u, y + v), 0));
        const pieces = timberOf(cells, kindAt).map((one) => {
            const { upright, body, light, shade, cast, pegs } = hewnTimber(one, seed), spot = upright ? straightened(one) : spotOf;
            return { upright, body: path([body], spot), light: path([light], spot), shade: path([shade], spot), cast: path([cast], spot), pegs: path(pegs, spot, 0.5) };
        });
        return frame = { key, eaves, pieces };
    }
    function timber({ pieces }, { look, body, gleam = DAY }) {
        pen.lineJoin = 'round';
        pen.lineWidth = line * TIMBER.line;
        pen.strokeStyle = look.joint;
        for (const one of pieces) {
            paint(`rgb(${DARK} / ${TIMBER.cast})`, one.cast);
            pen.stroke(one.body);
            if (one.upright) { // its grain runs up
                const lying = new Path2D();
                lying.addPath(one.body, new DOMMatrix().rotate(-90));
                pen.save(); pen.rotate(Math.PI / 2); paint(body, lying); pen.restore();
            } else paint(body, one.body);
            paint(TIMBER.tone, one.body);
            paint(`rgb(${DARK} / ${TIMBER.shade})`, one.shade);
            paint(`rgb(${gleam} / ${TIMBER.light})`, one.light);
            paint(look.rim, one.pegs);
        }
    }
    function draw(kind, cells, kindAt, colours, left, top) {
        const rows = new Map([[0, cells]]);
        if (KINDS[kind].hangs) { rows.clear(); for (const cell of cells) rows.set(cell[1], [...(rows.get(cell[1]) ?? []), cell]); }
        pen.save();
        pen.translate(left, top);
        for (const [row, of] of [...rows].sort(([a], [b]) => b - a)) course(kind, row, of, kindAt, colours); // the lowest first
        pen.restore();
    }
    function building(of, kindAt, coloursOf, left, top) {
        const kinds = Object.keys(of).filter((kind) => of[kind].length), walls = kinds.filter((kind) => !KINDS[kind].hangs);
        for (const kind of walls) draw(kind, of[kind], kindAt, coloursOf(kind), left, top);
        if (walls.length) {
            const whole = frameOf(of, kindAt);
            pen.save();
            pen.translate(left, top);
            timber(whole, coloursOf(TIMBER.of));
            EAVES.forEach(([, dark], n) => paint(`rgb(${DARK} / ${dark})`, whole.eaves[n]));
            pen.restore();
        }
        for (const kind of kinds) if (KINDS[kind].hangs) draw(kind, of[kind], kindAt, coloursOf(kind), left, top);
    }
    return { draw, building };
}
