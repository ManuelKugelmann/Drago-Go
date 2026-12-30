// Draws the land: what lies behind it (behind.js), the wall of earth that stays where something was dug away, the natural ground as clods (clods.js): one
// outline round all cells of a material, rounded; what is built as stones on the net of cells (corners.js); all of it a little uneven (sway.js); then what
// stands in single cells, the garden's things (stood.js), and what the finger is about to do. Canvas 2D: one path and one fill for a material.
import { BLOCKS, CELL_PX as CELL, DEPTH, LOOKS, LUMPS, PIECES } from '../data/land.js';
import { fidelity } from '../fidelity.js';
import { createBehind } from './behind.js';
import { cellAt, isGround } from './cells.js';
import { createClods, maskOf, outlinesOf } from './clods.js';
import { cornerOf, rimsOf, shapesOf } from './corners.js';
import { strandsRound } from './fringe.js';
import { chance } from './ground.js';
import { createPainted } from './painted.js';
import { createStood } from './stood.js';
import { swayOf, unswayed } from './sway.js';
import { drawLadder, drawLamp, glow, lightEdges } from './things.js';
import { createTiles } from './tiles.js';

const SHARP = { full: 2, light: 1.5 }; // px of the sheet for one of the screen, at most
const RANKS = { deep: 1, clay: 2, earth: 3 }; // what lies under what: a kind is drawn under all of a higher rank too, so no gap shows between them
const SOFT = Object.keys(PIECES).filter((kind) => kind !== 'earth' && !PIECES[kind].open), OPEN = Object.keys(PIECES).filter((kind) => PIECES[kind].open);
const LUMP_LOOKS = LUMPS.kinds.map(({ look }) => look);
const SPOTS = 0.5; // cells round a clod's point in which its small spots lie
const GRASS = 5, KNOTS_KEPT = 40000, FRINGES_KEPT = 200; // px the lawn stands over the earth; pushes, and lumps with strands, that are remembered
const SEAM = { wide: 4, strong: 0.32, colour: 'rgb(46 32 22)' }; // the darkening inside an edge, px; between two built materials and round all that is built
const HOLLOW = { wide: [30, 26, 22, 18, 14, 10, 6], strong: 0.05 }; // px, one line over the other
const AROUND = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [dx, dy]));
const FOOT = 0.3, UNDER = 0.1; // of a cell: so far down the ground under a built piece fills its own square, and so far it reaches up under the piece
const BEYOND = 2; // cells round the window that are drawn too: there the outlines close, out of sight
const isSoil = (cell) => isGround(cell) && !SOFT.includes(cell.kind); // natural ground, and earth that was set back: drawn as clods
const isPiece = ({ kind }) => SOFT.includes(kind) || OPEN.includes(kind); // drawn on the net of cells
const SIDES = [[1, 0, [1, 0], [1, 1]], [0, 1, [0, 1], [1, 1]], [-1, 0, [0, 0], [0, 1]], [0, -1, [0, 0], [1, 0]]]; // of a cell: the neighbour there, and the edge towards it
const BLADES = { many: 9, tall: [5, 20], lean: 7, wide: 1.8 }; // of grass on a cell of lawn; px
// strokes in a cell of a built piece that has no painted tile, in shares of the cell: the gaps between boards, straws
const STROKES = {
    plank: [[[0, 0.34], [1, 0.34]], [[0, 0.67], [1, 0.67]]],
    thatch: [[[0.1, 0.2], [0.3, 0.8]], [[0.42, 0.15], [0.62, 0.85]], [[0.72, 0.2], [0.92, 0.8]]],
};

const area = (shape) => shape.reduce((sum, [x, y], n) => { const [nextX, nextY] = shape[(n + 1) % shape.length]; return sum + x * nextY - nextX * y; }, 0);
const turned = (shape) => (area(shape) < 0 ? [...shape].reverse() : shape); // all the same way round, so two that touch are one
const WHOLE = [[0, 0], [0.5, 0], [1, 0], [1, 0.5], [1, 1], [0.5, 1], [0, 1], [0, 0.5]];
const SHAPES = Array.from({ length: 16 }, (_, code) => (code === 15 ? [WHOLE] : shapesOf(code).map(turned))), RIMS = Array.from({ length: 16 }, (_, code) => rimsOf(code));

const parts = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
/** A colour in the light of the hour: [r, g, b, faded] as in data/light.js. -> [r, g, b] */
function shade(colour, [r, g, b, faded = 0]) {
    const own = typeof colour === 'string' ? parts(colour) : colour, grey = own[0] * 0.3 + own[1] * 0.59 + own[2] * 0.11;
    return [r, g, b].map((part, i) => Math.min(255, part * (faded * grey + (1 - faded) * own[i])));
}
const rgb = (colour) => `rgb(${colour.map(Math.round).join(' ')})`;

/**
 * ground: of ground.js; seed: of the land; time: 'day', 'dusk' or 'night'; light: of data/light.js; the land is what is tapped, so it keeps the light of the things there.
 * changed(): a picture has come, the land wants to be painted again.
 * -> { paint(scene), cellOf(x, y): the cell under a point of the canvas, spotOf(x, y): where a point of the land is, px, footOf(x, y): where somebody's feet are
 *      who stands there, on the ground as it is drawn, leave() }
 * scene: { land, view: { x, y, near }: the point of the land in the middle of the window, in cells, and how large the land is seen (1, or less from far),
 *          ghost: { cells, kind: 'dig' or a piece, wide, high, left, top }, { things, not: garden things held over their places } (stood.js) or null, frame: [x, y] of the cell the keys are at, or null, counts: [{ x, y, text }] }
 */
export function createPainter(canvas, { ground, seed, time, light, changed }) {
    const pen = canvas.getContext('2d'), push = swayOf(seed), clods = createClods(seed), knots = new Map(), fringes = new Map();
    const inLight = (colour) => rgb(shade(colour, light.things)); // every colour in the light of the hour
    const looks = Object.fromEntries(Object.entries(LOOKS).map(([kind, look]) => [kind, Object.fromEntries(Object.entries(look).map(([part, colour]) => [part,
        part === 'glow' || part === 'tile' || part === 'fringe' ? colour : Array.isArray(colour) ? colour.map(inLight) : inLight(colour)]))]));
    const behind = createBehind({ time, light: light.place, changed }), tiles = createTiles(pen, (kind) => shade(LOOKS[kind].fill, light.things), light.things, changed);
    const painted = createPainted({ light: light.things, changed }), stood = createStood({ light: light.things, changed });
    const corners = new WeakMap(); // a clod's corner -> where it is pushed to: the clods round it share it, and every picture asks for it again
    let shown = null; // the land of the last picture: what a point of the canvas means follows from what is drawn there
    let wide = 0, high = 0, left = 0, top = 0, near = 1; // of the window, px as the land is drawn; where the land's nought lies in it; near: how large the land is seen: less than 1 from far, more in a large window

    /** Where a corner of the half grid is pushed to, in cells. */
    function knot(i, j) {
        const key = (i + 2e6) * 8e6 + j + 2e6;
        let at = knots.get(key);
        if (!at) {
            const [dx, dy] = push(i / 2, j / 2);
            at = [i / 2 + dx, j / 2 + dy];
            knots.set(key, at);
        }
        return at;
    }
    /** Where a point of the land is pushed to like the grid around it, in cells. */
    function pushedTo(x, y) {
        const i = Math.floor(x * 2), j = Math.floor(y * 2), across = x * 2 - i, down = y * 2 - j, a = knot(i, j);
        if (!across && !down) return a; // most points of the pieces are corners of the half grid themselves
        const b = knot(i + 1, j), c = knot(i, j + 1), d = knot(i + 1, j + 1);
        const part = (n) => (a[n] * (1 - across) + b[n] * across) * (1 - down) + (c[n] * (1 - across) + d[n] * across) * down;
        return [part(0), part(1)];
    }
    /** A corner of a clod: where it is pushed to, in cells. */
    const pushed = (corner) => corners.get(corner) ?? corners.set(corner, pushedTo(...corner)).get(corner);
    /** A point of the land (cells) on the screen (px). */
    function spotOf(x, y) {
        const at = pushedTo(x, y);
        return [left + at[0] * CELL, top + at[1] * CELL];
    }
    /** The cell that is drawn under a point of the canvas: back through the push, then the clod there; a built piece is its square of the net, and lies on top. */
    function cellOf(x, y) {
        const at = unswayed(push, (x - left) / CELL, (y - top) / CELL);
        const square = at.map(Math.floor), clod = clods.cellAt(...at);
        return shown && (isPiece(cellAt(ground, shown, ...square)) || isPiece(cellAt(ground, shown, ...clod))) ? square : clod;
    }
    /** How far under the line over row `row` the ground is drawn at x, cells: the upper edge of a clod lies a little off the line, that of a built piece on it. */
    function sunkAt(x, row) {
        const column = Math.floor(x - 0.5), along = x - 0.5 - column, one = (c) => (isSoil(cellAt(ground, shown, c, row)) ? clods.sunk(c, row) : 0);
        return one(column) * (1 - along) + one(column + 1) * along;
    }
    /** Where the feet of somebody are who stands at a point of the land: on the ground as it is drawn there. */
    function footOf(x, y) {
        if (!shown) return spotOf(x, y);
        const row = Math.floor(y), down = y - row;
        return spotOf(x, y + (down ? sunkAt(x, row) * (1 - down) + sunkAt(x, row + 1) * down : sunkAt(x, row)));
    }
    /** A cell as a soft frame, lying where the cell is drawn: on the pen's path, or on all of `paths`. */
    function frameOf(x, y, rim = 0.07, paths = [pen]) {
        const far = 1 - rim, corners = [[rim, rim], [far, rim], [far, far], [rim, far]].map(([u, v]) => spotOf(x + u, y + v)), part = (a, b) => [a[0] + (b[0] - a[0]) * 0.22, a[1] + (b[1] - a[1]) * 0.22];
        corners.forEach((corner, n) => {
            const from = part(corner, corners[(n + 3) % 4]), to = part(corner, corners[(n + 1) % 4]);
            for (const path of paths) {
                if (n) path.lineTo(...from); else path.moveTo(...from);
                path.quadraticCurveTo(...corner, ...to);
            }
        });
        for (const path of paths) path.closePath();
    }

    function fit(view) {
        near = (view.near ?? 1) * (view.grow ?? 1); // a large window shows all of it larger, in the same way
        if (knots.size > KNOTS_KEPT) knots.clear(); // between two pictures, never within one
        const sharp = Math.min(window.devicePixelRatio || 1, SHARP[fidelity()]), ratio = sharp * near;
        wide = canvas.clientWidth / near; // seen from far the window holds more of the land: all is drawn as ever, only smaller
        high = canvas.clientHeight / near;
        if (canvas.width !== Math.round(canvas.clientWidth * sharp) || canvas.height !== Math.round(canvas.clientHeight * sharp)) { canvas.width = Math.round(canvas.clientWidth * sharp); canvas.height = Math.round(canvas.clientHeight * sharp); }
        pen.setTransform(ratio, 0, 0, ratio, 0, 0);
        left = Math.round((wide / 2 - view.x * CELL) * ratio) / ratio;
        top = Math.round((high / 2 - view.y * CELL) * ratio) / ratio;
        canvas.dataset.lies = `${left * near} ${top * near} ${CELL * near}`; // for a robot that has to find a cell: where the land's nought is, and how large a cell
    }

    /**
     * All clods of one mask as the pen's path: one outline round them, rounded through the middles of its edges. rise: px it stands higher.
     * bent(point, beside): where a corner lies instead, or null (beside: the cells that meet there and are not in the mask).
     */
    function clodsPath(box, has, rise = 0, bent = null) {
        const far = top - rise;
        pen.beginPath();
        for (const { points, beside } of outlinesOf(clods.shapeOf, box, maskOf(box, has))) {
            const ring = points.map((point, n) => { const moved = bent?.(point, beside[n]); return moved ? pushedTo(...moved) : pushed(point); }), last = ring.length - 1;
            let x = left + ring[last][0] * CELL, y = far + ring[last][1] * CELL, nextX = left + ring[0][0] * CELL, nextY = far + ring[0][1] * CELL;
            pen.moveTo((x + nextX) / 2, (y + nextY) / 2);
            for (let n = 0; n <= last; n++) {
                x = nextX; y = nextY;
                const next = ring[n === last ? 0 : n + 1];
                nextX = left + next[0] * CELL; nextY = far + next[1] * CELL;
                pen.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
            }
            pen.closePath();
        }
    }
    /** All clods of one mask, as one filled path, with the kind's painted tile or its colour, or with `fill`. rim: inside its outline it is a little darker, in its own tone. bent: of clodsPath. */
    function soil(box, has, kind, { rim = true, rise = 0, fill = null, bent = null } = {}) {
        const look = looks[kind];
        clodsPath(box, has, rise, bent);
        pen.fillStyle = fill ?? tiles(kind, left, top) ?? look.fill;
        pen.fill();
        if (!rim || !look.rim) return;
        pen.save();
        pen.clip();
        pen.strokeStyle = look.rim;
        pen.lineWidth = SEAM.wide * 2;
        pen.lineJoin = 'round';
        pen.globalAlpha = SEAM.strong;
        pen.stroke();
        pen.restore();
    }

    /** All pieces of one mask as the pen's path. lines: gathers its free edges, where near(x, y) says so. */
    function outline(span, has, lines = null, near = null) {
        // every cell is asked once; and a row of pieces that are full is one strip: seen from far there are four times as many
        const row = span.right - span.left + 3, mask = new Uint8Array(row * (span.bottom - span.top + 3));
        for (let y = span.top - 1, n = 0; y <= span.bottom + 1; y++) for (let x = span.left - 1; x <= span.right + 1; x++, n++) if (has(x, y)) mask[n] = 1;
        const held = (x, y) => mask[(y - span.top + 1) * row + x - span.left + 1];
        pen.beginPath();
        for (let y = span.top; y <= span.bottom + 1; y++) {
            for (let x = span.left; x <= span.right + 1; x++) {
                const code = cornerOf(held, x, y);
                if (!code) continue;
                if (code === 15) {
                    let end = x;
                    while (end < span.right + 1 && cornerOf(held, end + 1, y) === 15) end++;
                    // along every corner of the half grid, as the pieces beside it go: no gap opens between them
                    const to = (u, v, first) => { const [px, py] = spotOf(u, v); if (first) pen.moveTo(px, py); else pen.lineTo(px, py); };
                    for (let u = x - 0.5; u <= end + 0.5; u += 0.5) to(u, y - 0.5, u < x);
                    to(end + 0.5, y);
                    for (let u = end + 0.5; u >= x - 0.5; u -= 0.5) to(u, y + 0.5);
                    to(x - 0.5, y);
                    pen.closePath();
                    x = end;
                    continue;
                }
                for (const shape of SHAPES[code]) {
                    shape.forEach(([u, v], n) => { const [px, py] = spotOf(x - 0.5 + u, y - 0.5 + v); if (n) pen.lineTo(px, py); else pen.moveTo(px, py); });
                    pen.closePath();
                }
                if (lines && (!near || near(x, y))) for (const line of RIMS[code]) lines.push(line.map(([u, v]) => spotOf(x - 0.5 + u, y - 0.5 + v)));
            }
        }
    }
    /** A soft darkening along lines, `wide` px into the pen's path and never outside of it: no light edge lies round a thing. */
    function darken(lines, colour, wide = SEAM.wide, strong = SEAM.strong) {
        if (!lines.length) return;
        pen.save();
        pen.clip();
        pen.beginPath();
        for (const line of lines) line.forEach(([px, py], n) => (n ? pen.lineTo(px, py) : pen.moveTo(px, py)));
        pen.strokeStyle = colour;
        pen.lineWidth = wide * 2;
        pen.lineJoin = 'round';
        pen.globalAlpha = strong;
        pen.stroke();
        pen.restore();
    }
    /** Whole cells as the pen's path, their edges pushed like everything else. */
    function cellsPath(cells) {
        pen.beginPath();
        for (const [x, y] of cells) {
            WHOLE.forEach(([u, v], n) => { const [px, py] = spotOf(x + u, y + v); if (n) pen.lineTo(px, py); else pen.moveTo(px, py); });
            pen.closePath();
        }
    }
    /**
     * Where a built piece meets natural ground, the ground reaches up to the net's line: its material fills what the piece's clod takes of the
     * ground's own square. So no gap shows under a wall that stands on the uneven lawn, and a stone keeps its four sides.
     * Right under a piece the ground fills the top of its own square too (FOOT): its rounded shoulder beside a hole would let the sky through.
     * Both reach in under the piece itself, which is drawn over them: two edges that end on the same line would let a hair of the sky through.
     */
    function bedding(at, cells) {
        const beds = new Map();
        for (const [x, y] of cells) {
            for (const [dx, dy] of AROUND) {
                const other = at(x + dx, y + dy);
                if (!isSoil(other)) continue;
                const bed = beds.get(other.kind) ?? beds.set(other.kind, { pieces: new Set(), squares: [], feet: [] }).get(other.kind);
                bed.pieces.add(`${x} ${y}`);
                bed.squares.push([x + dx, y + dy]);
                if (!dx && dy === 1) bed.feet.push([x, y + 1]);
            }
        }
        for (const [kind, { pieces, squares, feet }] of beds) {
            pen.fillStyle = tiles(kind, left, top) ?? looks[kind].fill;
            pen.save();
            cellsPath([...squares, ...[...pieces].map((piece) => piece.split(' ').map(Number))]);
            pen.clip();
            pen.beginPath();
            for (const piece of pieces) {
                clods.shapeOf(...piece.split(' ').map(Number)).points.forEach(([u, v], n) => { const [px, py] = spotOf(u, v); if (n) pen.lineTo(px, py); else pen.moveTo(px, py); });
                pen.closePath();
            }
            pen.fill();
            pen.restore();
            pen.beginPath();
            for (const [x, y] of feet) {
                [[0, -UNDER], [0.5, -UNDER], [1, -UNDER], [1, FOOT], [0.5, FOOT], [0, FOOT]].forEach(([u, v], n) => { const [px, py] = spotOf(x + u, y + v); if (n) pen.lineTo(px, py); else pen.moveTo(px, py); });
                pen.closePath();
            }
            pen.fill();
        }
    }
    /**
     * What is built is one thing: every material fills its cells up to their edges, only the outer corners of all that is solid are round,
     * and where two materials meet, or a wall stands on the earth, there is a seam.
     */
    function built(span, at, of) {
        const kinds = SOFT.filter((kind) => of[kind].length), is = (x, y) => SOFT.includes(at(x, y).kind);
        if (!kinds.length) return;
        const rims = [], seams = [], cells = kinds.flatMap((kind) => of[kind]);
        bedding(at, cells);
        pen.save();
        outline(span, (x, y) => isGround(at(x, y)), rims, (x, y) => is(x - 1, y - 1) || is(x, y - 1) || is(x - 1, y) || is(x, y));
        pen.clip();
        cellsPath(cells);
        pen.clip();
        for (const kind of kinds) {
            const block = BLOCKS[kind], pieces = new Path2D(), tints = block.tints.map(() => new Path2D());
            cellsPath(of[kind]);
            pen.fillStyle = looks[kind].joint;
            pen.fill();
            // every piece by itself, a little inside its cell: the joint shows between two of them, and the net's pushed corners make each one another shape
            for (const [x, y] of of[kind]) {
                const tint = tints[Math.floor(chance(seed, 151, x, y) * (tints.length + 1))]; // one in so many and one keeps the material's own tone
                frameOf(x, y, block.gap, tint ? [pieces, tint] : [pieces]);
            }
            pen.fillStyle = tiles(kind, left, top) ?? looks[kind].fill;
            pen.fill(pieces);
            tints.forEach((path, n) => { pen.fillStyle = block.tints[n]; pen.fill(path); });
            marks(of[kind], kind);
            if (block.edge) lightEdges(pen, pieces, block.edge);
            pen.strokeStyle = looks[kind].rim; // a thin line round each one, as round every painted thing
            pen.lineWidth = 1.2;
            pen.stroke(pieces);
        }
        for (const [x, y] of cells) {
            const kind = at(x, y).kind;
            for (const [dx, dy, from, to] of SIDES) {
                const other = at(x + dx, y + dy);
                if (other.kind !== kind && isGround(other) && (dx + dy > 0 || !is(x + dx, y + dy))) seams.push([from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], to].map(([u, v]) => spotOf(x + u, y + v)));
            }
        }
        cellsPath(cells);
        darken([...seams, ...rims], SEAM.colour);
        pen.restore();
    }

    /** Grass on the cells of lawn: blades of several greens and heights, the same ones every time. */
    function blades(cells) {
        const paths = looks.lawn.blades.map(() => new Path2D()), [least, most] = BLADES.tall;
        for (const [x, y] of cells) {
            for (let n = 0; n < BLADES.many; n++) {
                const which = x * BLADES.many + n, [px, py] = footOf(x + (n + chance(seed, 83, which, y)) / BLADES.many, y), foot = py - GRASS + 2;
                const path = paths[Math.floor(chance(seed, 89, which, y) * paths.length)];
                path.moveTo(px - BLADES.wide, foot);
                path.lineTo(px + (chance(seed, 97, which, y) - 0.5) * BLADES.lean, foot - least - (most - least) * chance(seed, 101, which, y) ** 2);
                path.lineTo(px + BLADES.wide, foot);
                path.closePath();
            }
        }
        paths.forEach((path, n) => { pen.fillStyle = looks.lawn.blades[n]; pen.fill(path); });
    }

    /** The ground round a lump is a little darker: it lies in there, not on it. */
    function hollow(box, has) {
        clodsPath(box, has);
        pen.save();
        pen.strokeStyle = SEAM.colour;
        pen.lineJoin = 'round';
        for (const wide of HOLLOW.wide) { pen.lineWidth = wide; pen.globalAlpha = HOLLOW.strong; pen.stroke(); }
        pen.restore();
    }

    /** The strands of a lump, one path for a tone, as they lie round the land's nought: its shape stays, so they are made once. */
    function strandsOf({ id, cells, look }) {
        let paths = fringes.get(id);
        if (!paths) {
            const xs = cells.map(([x]) => x), ys = cells.map(([, y]) => y), box = { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) };
            paths = looks[look].strands.map(() => new Path2D());
            for (const { points } of outlinesOf(clods.shapeOf, box, maskOf(box, (x, y) => cells.some(([u, v]) => u === x && v === y)))) {
                for (const { tone, root, bend, tip } of strandsRound(looks[look].fringe, points.map((point) => pushed(point).map((part) => part * CELL)), points, seed)) {
                    const path = paths[Math.floor(tone * paths.length)];
                    path.moveTo(...root[0]);
                    path.quadraticCurveTo(...bend[0], ...tip);
                    path.quadraticCurveTo(...bend[1], ...root[1]);
                }
            }
            if (fringes.size > FRINGES_KEPT) fringes.clear();
            fringes.set(id, paths);
        }
        return paths;
    }
    /** Grass or roots reach out over the edge of their lumps, each strand with a thin line. */
    function fringe(lumps, { strands, rim }) {
        pen.save();
        pen.translate(left, top);
        pen.strokeStyle = rim;
        pen.lineWidth = 0.6;
        for (const lump of lumps) strandsOf(lump).forEach((path, n) => { pen.fillStyle = strands[n]; pen.fill(path); pen.stroke(path); });
        pen.restore();
    }

    /** Small spots in the cells of a kind, or the strokes of a built piece. */
    function marks(cells, kind) {
        const look = looks[kind], strokes = STROKES[kind];
        if (!look.marks || !cells.length || tiles(kind, left, top)) return; // a painted tile has its own spots and joints
        pen.beginPath();
        for (const [x, y] of cells) {
            if (strokes) { for (const [[ax, ay], [bx, by]] of strokes) { pen.moveTo(...spotOf(x + ax, y + ay)); pen.lineTo(...spotOf(x + bx, y + by)); } continue; }
            const [middleX, middleY] = clods.siteOf(x, y); // round the clod's own point: they lie in it
            for (let n = 0; n < 3; n++) {
                const [px, py] = spotOf(middleX + SPOTS * (chance(seed, 61 + n, x, y) - 0.5), middleY + SPOTS * (chance(seed, 67 + n, x, y) - 0.5)), size = 1.2 + 2.6 * chance(seed, 71 + n, x, y);
                pen.moveTo(px + size, py);
                pen.ellipse(px, py, size, size * 0.7, 0, 0, Math.PI * 2);
            }
        }
        if (strokes) { pen.strokeStyle = look.marks; pen.lineWidth = 1.5; pen.lineCap = 'round'; pen.stroke(); } else { pen.fillStyle = look.marks; pen.fill(); }
    }

    /** A lump that has taken a right answer has cracks. */
    function cracks(cells) {
        pen.beginPath();
        for (const [x, y] of cells) {
            const [middleX, middleY] = clods.siteOf(x, y), at = (u, v) => spotOf(middleX + (u - 0.5) * SPOTS * 1.4, middleY + (v - 0.5) * SPOTS * 1.4);
            pen.moveTo(...at(0.2, 0.15));
            for (const [u, v] of [[0.45, 0.4], [0.35, 0.6], [0.7, 0.85]]) pen.lineTo(...at(u, v));
        }
        pen.strokeStyle = 'rgb(30 22 18 / 0.6)';
        pen.lineWidth = 1.6;
        pen.stroke();
    }

    function plate(text, x, y) {
        pen.font = `700 19px ${getComputedStyle(canvas).fontFamily}`;
        const half = Math.max(15, pen.measureText(text).width / 2 + 8);
        pen.beginPath();
        pen.roundRect(x - half, y - 14, half * 2, 28, 9);
        pen.fillStyle = '#f3e3c2';
        pen.fill();
        pen.strokeStyle = '#7d5a34';
        pen.lineWidth = 1.5;
        pen.stroke();
        pen.fillStyle = '#2f1c10';
        pen.textAlign = 'center';
        pen.textBaseline = 'middle';
        pen.fillText(text, x, y + 1);
    }

    function showGhost({ cells, kind, wide: across, high: down, left: from, top: over }, at) {
        // what the shovel is about to take out of the natural ground is shown in its real shape: the clods; a piece, and where one will lie, as its square
        const soft = kind === 'dig' ? cells.filter(([x, y]) => isSoil(at(x, y))) : [], xs = soft.map(([x]) => x), ys = soft.map(([, y]) => y);
        if (soft.length) clodsPath({ left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }, (x, y) => soft.some(([u, v]) => u === x && v === y));
        else pen.beginPath();
        for (const [x, y] of cells) if (!soft.some(([u, v]) => u === x && v === y)) frameOf(x, y);
        pen.fillStyle = kind === 'dig' ? LOOKS.ghost.dig : LOOKS.ghost.set;
        pen.globalAlpha = kind === 'dig' ? 0.34 : 0.5;
        pen.fill();
        pen.globalAlpha = 0.9;
        pen.strokeStyle = pen.fillStyle;
        pen.lineWidth = 2;
        pen.setLineDash(kind === 'dig' ? [6, 5] : []);
        pen.stroke();
        pen.setLineDash([]);
        pen.globalAlpha = 1;
        if (cells.length < 2 || kind === 'dig') return;
        const [x, foot] = spotOf(from + across / 2, over + down), [side, y] = spotOf(from, over + down / 2); // how wide and how high it is: the two numbers of its sum
        if (across > 1) plate(String(across), x, Math.min(high - 20, foot + 18));
        if (down > 1) plate(String(down), Math.max(20, side - 20), y);
    }

    function paint({ land, view, ghost, frame, counts }) {
        fit(view);
        shown = land;
        const span = { left: Math.floor(-left / CELL) - 1, right: Math.floor((wide - left) / CELL) + 1, top: Math.floor(-top / CELL) - 1, bottom: Math.floor((high - top) / CELL) + 1 };
        const box = { left: span.left - BEYOND, right: span.right + BEYOND, top: span.top - BEYOND, bottom: span.bottom + BEYOND }; // the clods that are drawn; one cell more is asked what it is
        const row = box.right - box.left + 3, seen = [], of = Object.fromEntries([...Object.keys(looks), 'air'].map((kind) => [kind, []]));
        for (let y = box.top - 1; y <= box.bottom + 1; y++) for (let x = box.left - 1; x <= box.right + 1; x++) seen.push(cellAt(ground, land, x, y));
        const within = (x, y) => x >= box.left - 1 && x <= box.right + 1 && y >= box.top - 1 && y <= box.bottom + 1;
        const at = (x, y) => (within(x, y) ? seen[(y - box.top + 1) * row + x - box.left + 1] : { kind: 'air' });
        for (let y = span.top; y <= span.bottom; y++) for (let x = span.left; x <= span.right; x++) of[at(x, y).kind]?.push([x, y]);
        const rank = (x, y) => { const { kind, lump } = at(x, y); return RANKS[lump ? ground.plainAt(x, y) : kind] ?? 0; };

        behind(pen, { wide, high, view, cell: CELL });
        const natural = (x, y) => y >= ground.lawnAt(x);
        const dug = seen.map((cell, n) => (!isGround(cell) || !isSoil(cell)) && natural(box.left - 1 + n % row, box.top - 1 + Math.floor(n / row)));
        const dugAt = (x, y) => within(x, y) && dug[(y - box.top + 1) * row + x - box.left + 1];
        // the wall of earth behind what was dug away, and behind what was built there: it reaches under the cells around, so no sky shows where their outlines are rounded
        soil(box, (x, y) => natural(x, y) && AROUND.some(([dx, dy]) => dugAt(x + dx, y + dy)), 'back', { rim: false });
        for (const kind of ['deep', 'clay']) { soil(box, (x, y) => rank(x, y) >= RANKS[kind], kind, { rim: kind === 'clay' }); marks(of[kind], kind); }
        const isLawn = (x, y) => y === ground.lawnAt(x) && at(x, y).kind === 'earth' && !at(x, y).built && !isGround(at(x, y - 1)); // under a wall or a block there is no grass
        soil(box, isLawn, 'lawn', { rim: false, rise: GRASS });
        // earth lies over clay as one slow wave (ground.clayLine): where nothing but clay meets a corner of it, the corner lies on the wave, not on the clod's own edge
        const onWave = ([x], beside) => (beside.every(([u, v]) => rank(u, v) === RANKS.clay) ? [x, ground.clayLine(x - 0.5)] : null);
        soil(box, (x, y) => rank(x, y) >= RANKS.earth, 'earth', { bent: onWave });
        marks(of.earth, 'earth');
        blades(of.earth.filter(([x, y]) => isLawn(x, y)));
        const deeper = pen.createLinearGradient(0, top, 0, top + DEPTH.rows * CELL); // the ground gets slowly darker with depth
        deeper.addColorStop(0, 'rgb(24 14 10 / 0)');
        deeper.addColorStop(1, `rgb(24 14 10 / ${DEPTH.dark})`);
        soil(box, natural, 'back', { rim: false, fill: deeper });
        for (const kind of LUMP_LOOKS) {
            if (!of[kind].length) continue;
            const here = (x, y) => at(x, y).kind === kind, lumps = [...new Map(of[kind].map(([x, y]) => [at(x, y).lump.id, at(x, y).lump])).values()];
            const grass = looks[kind].fringe === 'grass'; // it lies in a hollow and over its edge; roots come out from under theirs
            if (grass) hollow(box, here); else if (looks[kind].fringe) fringe(lumps, looks[kind]);
            soil(box, here, kind, { rim: !grass });
            if (grass) fringe(lumps, looks[kind]);
            marks(of[kind], kind);
        }
        built(span, at, of);
        cracks(LUMP_LOOKS.flatMap((kind) => of[kind]).filter(([x, y]) => land.hits[at(x, y).lump.id]));
        for (const [x, y] of of.ladder) {
            // a ladder is one thing: all its pieces stand as its uppermost one does, and one ends where the next begins, however the net's corners are pushed
            let first = y;
            while (at(x, first - 1).kind === 'ladder') first--;
            const [from] = spotOf(x, first), [to] = spotOf(x + 1, first), spot = (u, v) => [from + (to - from) * u, spotOf(x + 0.5, y + v)[1]];
            if (!painted.ladder(pen, first === y, spot)) drawLadder(pen, looks.ladder, spot);
        }
        for (const [x, y] of of.lamp) { const spot = (u, v) => spotOf(x + u, y + v); if (!painted.lamp(pen, spot)) drawLamp(pen, looks.lamp, spot); }
        stood.draw(pen, land.things, footOf, { wide, high });
        if (time !== 'day') {
            for (const [x, y] of of.lamp) glow(pen, looks.lamp.glow, spotOf(x + 0.5, y + 0.45), PIECES.lamp.glows * CELL);
            stood.shine(pen, land.things, spotOf);
        }

        if (ghost?.things) stood.held(pen, ghost, footOf, { wide, high });
        if (ghost?.cells) showGhost(ghost, at);
        if (frame) {
            pen.beginPath();
            frameOf(...frame, 0.03);
            pen.strokeStyle = '#2f1c10';
            pen.lineWidth = 5;
            pen.stroke();
            pen.strokeStyle = '#fff6d8';
            pen.lineWidth = 2.5;
            pen.stroke();
        }
        for (const { x, y, text } of counts) { const [px, py] = spotOf(x, y + 0.5); plate(text, px + 20, py); }
    }

    /** The land is left: all sheets give their memory back at once. */
    function leave() { behind.drop(); tiles.drop(); painted.drop(); stood.drop(); canvas.width = canvas.height = 0; }

    return { paint, cellOf: (x, y) => cellOf(x / near, y / near), spotOf: (x, y) => spotOf(x, y).map((part) => part * near), footOf: (x, y) => footOf(x, y).map((part) => part * near), leave };
}
