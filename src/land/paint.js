// Draws the land: what lies behind it (behind.js), the wall of earth that stays where something was dug away, the natural ground as clods (clods.js): one
// outline round all cells of a material, rounded; what is built as stones on the net of cells (corners.js); all of it a little uneven (sway.js); then what
// stands in single cells, the garden's things (stood.js), and what the finger is about to do. Canvas 2D: one path and one fill for a material.
import { CELL_PX as CELL, DEPTH, LOOKS, LUMPS, PIECES } from '../data/land.js';
import { fidelity } from '../fidelity.js';
import { bladeOn } from '../kit/grass.js';
import { createBehind } from './behind.js';
import { createBuilt } from './built/draw.js';
import { cellAt, isGround, isSoil } from './cells.js';
import { createClods, maskOf, outlinesOf } from './clods.js';
import { carriedIn } from './footing.js';
import { chance } from './ground.js';
import { createHollows } from './hollows.js';
import { lawnOn } from './lawn.js';
import { lipsIn } from './lips.js';
import { createPainted } from './painted.js';
import { createSheets } from './sheets.js';
import { createSlope, keepsEdge } from './slope.js';
import { createStood } from './stood.js';
import { createStrands, LINE } from './strands.js';
import { swayOf, unswayed } from './sway.js';
import { drawLadder, drawLamp, glow } from './things.js';
import { createTiles } from './tiles.js';
import { drawTurf } from './turf.js';

const SHARP = { full: 2, light: 1.5 }; // px of the sheet for one of the screen, at most
const RANKS = { deep: 1, clay: 2, earth: 3 }; // what lies under what: a kind is drawn under all of a higher rank too, so no gap shows between them
const SOFT = Object.keys(PIECES).filter((kind) => kind !== 'earth' && !PIECES[kind].open), OPEN = Object.keys(PIECES).filter((kind) => PIECES[kind].open);
const LUMP_LOOKS = LUMPS.kinds.map(({ look }) => look);
const SPOTS = 0.5; // cells round a clod's point in which its small spots lie
const GRASS = 5, KNOTS_KEPT = 40000; // px the lawn stands over the earth; pushes that are remembered
const SEAM = { wide: 4, strong: 0.32 }; // the darkening inside the edge of a natural ground, px
const AROUND = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].map((dx) => [dx, dy]));
const FOOT = 0.3, UNDER = 0.1, DRAWN_IN = 0.12; // of a cell: so far down the ground under a built piece fills its own square, so far it reaches up under the piece, and so much narrower it is at its lower end: beside a hole the earth is round
const BEYOND = 2; // cells round the window that are drawn too: there the outlines close, out of sight
const isPiece = ({ kind }) => SOFT.includes(kind) || OPEN.includes(kind); // drawn on the net of cells
const GROWN = 400; // cells of lawn whose grass is remembered
const WHOLE = [[0, 0], [0.5, 0], [1, 0], [1, 0.5], [1, 1], [0.5, 1], [0, 1], [0, 0.5]];

const parts = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
/** A colour in the light of the hour: [r, g, b, faded] as in data/light.js. -> [r, g, b] */
function shade(colour, [r, g, b, faded = 0]) {
    const own = typeof colour === 'string' ? parts(colour) : colour, grey = own[0] * 0.3 + own[1] * 0.59 + own[2] * 0.11;
    return [r, g, b].map((part, i) => Math.min(255, part * (faded * grey + (1 - faded) * own[i])));
}
const rgb = (colour) => `rgb(${colour.map(Math.round).join(' ')})`;

/**
 * ground: of ground.js; field: of field.js; seed: of the land; time: 'day', 'dusk' or 'night'; light: of data/light.js; the land is what is tapped, so it keeps the light of the things there.
 * changed(): a picture has come, the land wants to be painted again.
 * -> { paint(scene), cellOf(x, y): the cell under a point of the canvas, pointOf(x, y): the point of the land there, in cells, spotOf(x, y): where a point of the land is, px, footOf(x, y): where somebody's feet are
 *      who stands there, on the ground as it is drawn, floorOf(x, y): the same for who goes about, in a hole on its floor, leave() }
 * scene: { land, view: { x, y, near }: the point of the land in the middle of the window, in cells, and how large the land is seen (1, or less from far),
 *          ghost: { cells, kind: 'dig' or a piece, wide, high, left, top }, { things, not: garden things held over their places } (stood.js) or null, frame: [x, y] of the cell the keys are at, or null, counts: [{ x, y, text }], digs: whether the shovel is at work: only the hole changes from picture to picture }
 */
export function createPainter(canvas, { ground, field, seed, time, light, changed }) {
    const pen = canvas.getContext('2d'), push = swayOf(seed), clods = createClods(seed), knots = new Map(), grown = new Map();
    const inLight = (colour) => rgb(shade(colour, light.things)); // every colour in the light of the hour
    const looks = Object.fromEntries(Object.entries(LOOKS).map(([kind, look]) => [kind, Object.fromEntries(Object.entries(look).map(([part, colour]) => [part,
        part === 'glow' || part === 'tile' || part === 'fringe' ? colour : Array.isArray(colour) ? colour.map(inLight) : inLight(colour)]))]));
    let pictures = 0; // that have come
    const came = () => { pictures++; changed(); }, sheets = createSheets(canvas, pen);
    const behind = createBehind({ time, light: light.place, magic: light.magic, changed: came }), tiles = createTiles(pen, (kind) => shade(LOOKS[kind].fill, light.things), light.things, came);
    const painted = createPainted({ light: light.things, changed: came }), stood = createStood({ light: light.things, changed: came });
    const corners = new WeakMap(); // a clod's corner -> where it is pushed to: the clods round it share it, and every picture asks for it again
    let shown = null; // the land of the last picture: what a point of the canvas means follows from what is drawn there
    const edges = new Map(); // a step of the lawn -> whether it keeps its edge in that land (slope.js)
    const slope = createSlope(ground.lawnAt, (b) => { if (!shown) return true; if (!edges.has(b)) edges.set(b, keepsEdge(ground, shown, b)); return edges.get(b); });
    let slopes = ''; // the steps that were slopes in the last picture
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
    const hollows = createHollows({ field, placeOf: pushedTo });
    const strands = createStrands(pen, { looks, clods, pushed, seed });
    const pieces = createBuilt(pen, { seed, spotOf: (x, y) => pushedTo(x, y).map((part) => part * CELL) }), gleam = shade('#fffaeb', light.things).map(Math.round).join(' ');
    /** A point of the land (cells) on the screen (px). */
    function spotOf(x, y) {
        const at = pushedTo(x, y);
        return [left + at[0] * CELL, top + at[1] * CELL];
    }
    function pointOf(x, y) {
        const at = unswayed(push, (x - left) / CELL, (y - top) / CELL);
        return [at[0], slope.straight(...at)]; // on a slope the lawn is drawn off its row
    }
    /** The cell that is drawn under a point of the canvas: back through the push, then the clod there; a built piece is its square of the net, and lies on top. */
    function cellOf(x, y) {
        const at = pointOf(x, y);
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
        return spotOf(x, slope.bent(x, y) + (down ? sunkAt(x, row) * (1 - down) + sunkAt(x, row + 1) * down : sunkAt(x, row)));
    }
    /** The same for somebody who goes about: in a hole, on its floor. */
    const floorOf = (x, y) => { const floor = shown && field.floorAt(shown, x, y); return floor ? spotOf(x, floor) : footOf(x, y); };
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
     * bent(point, beside): where a corner lies instead, or null (beside: the cells that meet there and are not in the mask). path: another one than the pen's.
     */
    function clodsPath(box, has, rise = 0, bent = null, path = pen) {
        const far = top - rise;
        if (path === pen) pen.beginPath();
        for (const { points, beside } of outlinesOf(clods.shapeOf, box, maskOf(box, has))) {
            const ring = points.map((point, n) => { const moved = bent?.(point, beside[n]); return moved ? pushedTo(...moved) : pushed(point); }), last = ring.length - 1;
            let x = left + ring[last][0] * CELL, y = far + ring[last][1] * CELL, nextX = left + ring[0][0] * CELL, nextY = far + ring[0][1] * CELL;
            path.moveTo((x + nextX) / 2, (y + nextY) / 2);
            for (let n = 0; n <= last; n++) {
                x = nextX; y = nextY;
                const next = ring[n === last ? 0 : n + 1];
                nextX = left + next[0] * CELL; nextY = far + next[1] * CELL;
                path.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
            }
            path.closePath();
        }
        return path;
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
     * Right under a piece the ground fills the top of its own square too (FOOT), as far as there is ground (footing.js): its uneven upper edge would let the sky through.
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
            for (const [x, y] of feet) for (const [from, to] of carriedIn(x, y, (u, v) => field.at(shown, u, v))) {
                const middle = (from + to) / 2, less = Math.min(DRAWN_IN, (to - from) / 2);
                [[from, -UNDER], [middle, -UNDER], [to, -UNDER], [to - less, FOOT], [middle, FOOT], [from + less, FOOT]].forEach(([u, v], n) => { const [px, py] = spotOf(x + u, y + v); if (n) pen.lineTo(px, py); else pen.moveTo(px, py); });
                pen.closePath();
            }
            pen.fill();
        }
    }
    /** What is built: every material in pieces of its own, on ground that reaches up to them. */
    function built(at, of) {
        const kinds = SOFT.filter((kind) => of[kind].length), kindAt = (x, y) => { const { kind } = at(x, y); return SOFT.includes(kind) ? kind : null; };
        bedding(at, kinds.flatMap((kind) => of[kind]));
        pieces.building(Object.fromEntries(kinds.map((kind) => [kind, of[kind]])), kindAt, (kind) => ({ look: looks[kind], body: tiles(kind, 0, 0) ?? looks[kind].fill, gleam }), left, top);
    }

    /** Grass on the cells of lawn (lawn.js). The paths of a cell stay as long as the ground beside it does: they lie round the land's nought. */
    function blades(cells) {
        pen.save();
        pen.translate(left, top);
        pen.lineWidth = LINE;
        pen.strokeStyle = looks.lawn.rim;
        for (const [x, y] of cells) {
            const key = [x, y, ...[-1, 0, 1].map((aside) => isSoil(cellAt(ground, shown, x + aside, y))), slope.sloped(x, x + 1)].join(' '); // on a slope it grows along the line
            let paths = grown.get(key);
            if (!paths) {
                paths = looks.lawn.blades.map(() => new Path2D());
                for (const { at, blade } of lawnOn(x, y, seed)) {
                    const [px, py] = footOf(x + at, y), moved = ([u, v]) => [px - left + u, py - top + v];
                    bladeOn(paths[Math.floor(blade.tone * paths.length)], { root: blade.root.map(moved), bend: blade.bend.map(moved), tip: moved(blade.tip) });
                }
                if (grown.size > GROWN) grown.clear();
                grown.set(key, paths);
            }
            paths.forEach((path, n) => { pen.fillStyle = looks.lawn.blades[n]; pen.fill(path); pen.stroke(path); });
        }
        pen.restore();
    }

    /** Small spots in the cells of a natural ground that has no painting (yet). */
    function marks(cells, kind) {
        if (!looks[kind].marks || !cells.length || tiles(kind, left, top)) return;
        pen.beginPath();
        for (const [x, y] of cells) {
            const [middleX, middleY] = clods.siteOf(x, y); // round the clod's own point: they lie in it
            for (let n = 0; n < 3; n++) {
                const [px, py] = spotOf(middleX + SPOTS * (chance(seed, 61 + n, x, y) - 0.5), middleY + SPOTS * (chance(seed, 67 + n, x, y) - 0.5)), size = 1.2 + 2.6 * chance(seed, 71 + n, x, y);
                pen.moveTo(px + size, py);
                pen.ellipse(px, py, size, size * 0.7, 0, 0, Math.PI * 2);
            }
        }
        pen.fillStyle = looks[kind].marks;
        pen.fill();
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

    let earthly = null; // the outline of all natural ground, as if nothing had been dug, and of what was set back
    function paint({ land, view, ghost, frame, counts, digs = false }) {
        fit(view);
        if (shown !== land) edges.clear();
        shown = land;
        const span = { left: Math.floor(-left / CELL) - 1, right: Math.floor((wide - left) / CELL) + 1, top: Math.floor(-top / CELL) - 1, bottom: Math.floor((high - top) / CELL) + 1 };
        const box = { left: span.left - BEYOND, right: span.right + BEYOND, top: span.top - BEYOND, bottom: span.bottom + BEYOND }; // the clods that are drawn; one cell more is asked what it is
        const row = box.right - box.left + 3, seen = [], of = Object.fromEntries([...Object.keys(looks), 'air'].map((kind) => [kind, []]));
        for (let y = box.top - 1; y <= box.bottom + 1; y++) for (let x = box.left - 1; x <= box.right + 1; x++) seen.push(cellAt(ground, land, x, y));
        const within = (x, y) => x >= box.left - 1 && x <= box.right + 1 && y >= box.top - 1 && y <= box.bottom + 1;
        const at = (x, y) => (within(x, y) ? seen[(y - box.top + 1) * row + x - box.left + 1] : { kind: 'air' });
        for (let y = span.top; y <= span.bottom; y++) for (let x = span.left; x <= span.right; x++) of[at(x, y).kind]?.push([x, y]);
        const natural = (x, y) => y >= ground.lawnAt(x);
        const rank = (x, y) => { const { kind, lump } = at(x, y); return RANKS[lump || natural(x, y) && !RANKS[kind] ? ground.plainAt(x, y) : kind] ?? 0; }; // the ground is drawn whole, and cut off at the edges of the holes
        hollows.look(land, box);
        const sloped = slope.sloped(box.left - 1, box.right + 2); // where a step becomes a slope or gets its edge back, the ground lies elsewhere
        if (sloped !== slopes) { slopes = sloped; earthly = null; }
        const isLawn = (x, y) => y === ground.lawnAt(x) && at(x, y).kind === 'earth' && !at(x, y).built && !isGround(at(x, y - 1)); // under a wall or a block there is no grass
        // earth lies over clay as one slow wave (ground.clayLine): where nothing but clay meets a corner of it, the corner lies on the wave, not on the clod's own edge
        const onWave = ([x], beside) => (beside.every(([u, v]) => rank(u, v) === RANKS.clay) ? [x, ground.clayLine(x - 0.5)] : null);
        const bent = (point, beside) => onWave(point, beside) ?? slope.corner(point);

        /** What lies behind, and the wall of earth that stays where something was dug away or built. */
        function under() {
            behind(pen, { wide, high, view, cell: CELL });
            soil(box, natural, 'back', { rim: false, bent: slope.corner });
        }
        /** The ground as if nothing had been dug, with its grass. */
        function whole() {
            for (const kind of ['deep', 'clay']) { soil(box, (x, y) => rank(x, y) >= RANKS[kind], kind, { rim: kind === 'clay' }); marks(of[kind], kind); }
            soil(box, isLawn, 'lawn', { rim: false, rise: GRASS, bent: slope.corner });
            soil(box, (x, y) => rank(x, y) >= RANKS.earth, 'earth', { bent });
            marks(of.earth, 'earth');
            blades(of.earth.filter(([x, y]) => isLawn(x, y)));
        }
        /** What lies and stands in the ground, and in the holes. */
        function over() {
            const deeper = pen.createLinearGradient(0, top, 0, top + DEPTH.rows * CELL); // the ground gets slowly darker with depth
            deeper.addColorStop(0, 'rgb(24 14 10 / 0)');
            deeper.addColorStop(1, `rgb(24 14 10 / ${DEPTH.dark})`);
            soil(box, natural, 'back', { rim: false, fill: deeper, bent: slope.corner });
            for (const kind of LUMP_LOOKS) {
                if (!of[kind].length) continue;
                const here = (x, y) => at(x, y).kind === kind, grass = looks[kind].fringe === 'grass'; // it lies in a hollow and over its edge; roots come out from under theirs
                const fringe = () => strands.draw(new Set(of[kind].map(([x, y]) => at(x, y).lump)), kind, left, top);
                if (grass) { clodsPath(box, here); strands.hollow(); } else if (looks[kind].fringe) fringe();
                soil(box, here, kind, { rim: !grass });
                if (grass) fringe();
                marks(of[kind], kind);
            }
            built(at, of);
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
        }
        /** The turf at the edges of open holes: only where the ground beside the hole has grass. */
        function turf() {
            for (const lip of lipsIn({ from: box.left, to: box.right, lawnAt: ground.lawnAt, farAt: (x, y) => field.at(land, x, y) })) {
                const beside = lip.x - lip.side * 0.3, column = Math.floor(beside), row = ground.lawnAt(column);
                if (isLawn(column, row)) drawTurf(pen, { looks, seed, at: [spotOf(lip.x, row)[0], footOf(beside, row)[1]], lip });
            }
        }
        const layers = [under, whole, over], still = digs && sheets.steady([land.cells, land.hits, land.things, left, top, near, canvas.width, canvas.height, pictures, slopes]);
        if (still) sheets.make(layers); else if (!digs) sheets.drop();
        const lay = (n) => (still ? sheets.lay(n) : layers[n]());
        lay(0);
        if (!still || !earthly) earthly = clodsPath(box, (x, y) => natural(x, y) || isSoil(at(x, y)), 0, slope.corner, new Path2D());
        hollows.beyond(pen, left, top, earthly);
        pen.save();
        pen.clip(earthly);
        hollows.shade(pen, left, top);
        pen.restore();
        pen.save();
        hollows.cut(pen, left, top);
        lay(1);
        pen.clip(earthly);
        hollows.edge(pen, left, top);
        pen.restore();
        turf();
        lay(2);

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
    function leave() { behind.drop(); sheets.drop(); tiles.drop(); painted.drop(); stood.drop(); canvas.width = canvas.height = 0; }

    return { paint, cellOf: (x, y) => cellOf(x / near, y / near), pointOf: (x, y) => pointOf(x / near, y / near), spotOf: (x, y) => spotOf(x, y).map((part) => part * near), footOf: (x, y) => footOf(x, y).map((part) => part * near), floorOf: (x, y) => floorOf(x, y).map((part) => part * near), leave };
}
