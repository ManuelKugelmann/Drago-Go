// Where a fin lies along the tail and the back in every picture of a dragon. Pure.
import { BOXES } from '../../../data/dragonArt.js';
import { BACKS } from '../../../data/dragonBackLines.js';
import { BACK_FINS, NO_BACK_FINS, RISE } from '../../../data/dragonBackFins.js';
import { TAIL_ENDS } from '../../../data/dragonTailEnds.js';
import { VIEW, VIEWS } from '../views.js';

const CELL = 448, COLUMNS = 26, ROWS = 2, FOLDS = 0.45, SMOOTH = 0.12; // FOLDS: how high it may be in a bend, times its radius; SMOOTH: over how much of the line its direction is taken
export const ROOT = 9, EDGE = 4; // so far its root reaches into the body, so much room is round it, px of a cell
export const RIDGE = { from: 0.36, wide: 15 }; // from behind only its narrow edge is seen, down from the root of the tail: height of the dragon; px of a cell

/** The fins a dragon of this species can have on its back. */
export const backFinsFor = (species) => (Object.hasOwn(BACKS, species) && !NO_BACK_FINS.includes(species) ? Object.keys(BACK_FINS) : []);

/** The fin on this dragon's back, null: none but what is painted. */
export const backFinOf = ({ species, look }) => (backFinsFor(species).includes(look?.back) ? look.back : null);

/** How high it is at a place of its line (0 at the end of the tail .. 1 where the wing covers it): 0..1 */
export function riseAt(at) {
    const { from, top } = RISE;
    if (at <= from || at >= 1) return 0;
    return at < top ? Math.sin((Math.PI / 2) * ((at - from) / (top - from))) ** 0.8 : 1 - ((at - top) / (1 - top)) ** 2;
}

const pairs = (row) => Array.from({ length: row.length / 2 }, (_, i) => [row[2 * i], row[2 * i + 1]]);

function net(columns, place) {
    const points = [], uv = [], triangles = [];
    for (let r = 0; r <= ROWS; r++) for (let c = 0; c <= columns; c++) {
        points.push(place(c / columns, r / ROWS));
        uv.push(c / columns, r / ROWS);
        if (r < ROWS && c < columns) { const i = r * (columns + 1) + c, below = i + columns + 1; triangles.push(i, i + 1, below, i + 1, below + 1, below); }
    }
    return { points, uv: Float32Array.from(uv), triangles };
}

/** Lines through many points: where they are and which way is out of the body, at a share of their length. */
function along(row, side) {
    const known = pairs(row), last = known.length - 1;
    const at = (t) => { const f = Math.max(0, Math.min(1, t)) * last, i = Math.min(last - 1, Math.floor(f)); return known[i].map((v, k) => v + (known[i + 1][k] - v) * (f - i)); };
    const out = (t) => { const a = at(t - SMOOTH), b = at(t + SMOOTH), dx = b[0] - a[0], dy = b[1] - a[1], long = Math.hypot(dx, dy); return [(side * dy) / long, (-side * dx) / long]; };
    return { at, out, whole: known.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - known[i][0], y - known[i][1]), 0) };
}

/** The net that carries the picture of a fin (layers.js) along the back; null where none is to be seen. roots: where each of its points is held, on the back. long: how much of the back is seen, px of a cell. */
export function netOnBack(species, name, picture) {
    const line = BACKS[species]?.[picture];
    if (!line) return null;
    const { stand } = BOXES[species], turned = VIEWS.includes(picture), unit = (turned ? VIEW.tall / (stand[3] - stand[1]) : 1) / CELL, side = turned ? -1 : 1, { high } = BACK_FINS[name], { at, out, whole } = along(line, side), step = 1 / COLUMNS;
    // where the tail bends round it the fin is folded lower, or its tips would cross: never higher than a share of the radius of the bend
    const radius = Array.from({ length: COLUMNS + 1 }, (_, c) => { const a = out((c - 1) * step), b = out((c + 1) * step), turn = Math.asin(Math.max(-1, Math.min(1, side * (b[0] * a[1] - b[1] * a[0])))); return turn > 0 ? (2 * step * whole) / unit / turn : Infinity; });
    const least = radius.map((_, c) => Math.min(1, (FOLDS * Math.min(...radius.slice(Math.max(0, c - 2), c + 3))) / (high + EDGE))), room = least.map((_, c) => { const near = least.slice(Math.max(0, c - 2), c + 3); return near.reduce((sum, v) => sum + v, 0) / near.length; });
    const roots = [], carried = net(COLUMNS, (t, down) => {
        const root = at(t), [nx, ny] = out(t), tall = high + EDGE - (high + EDGE + ROOT) * down, up = tall * (tall > 0 ? room[Math.round(t * COLUMNS)] : 1) * unit;
        roots.push(root);
        return [root[0] + nx * up, root[1] + ny * up];
    });
    return { ...carried, roots, long: Math.round(whole / unit) };
}

/** The same from behind: its edge on the middle of the hanging tail. */
export function netOnTailRidge(species) {
    const [, , endX, endY] = TAIL_ENDS[species].back, { stand } = BOXES[species], unit = VIEW.tall / (stand[3] - stand[1]) / CELL, top = VIEW.floor - RIDGE.from * VIEW.tall, low = endY - 0.05;
    return net(6, (across, down) => {
        const y = top + (low - top) * down, x = 0.5 + (endX - 0.5) * ((y - top) / (endY - top)) ** 1.5;
        return [x + (across - 0.5) * (RIDGE.wide + 2 * EDGE) * unit, y];
    });
}
