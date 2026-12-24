// Where a fin lies along the tail and the back in every picture of a dragon. Pure.
import { BOXES } from '../../../data/dragonArt.js';
import { LINES } from '../../../data/dragonBackLines.js';
import { BACK_FINS, NO_BACK_FINS, RISE } from '../../../data/dragonBackFins.js';
import { TAIL_ENDS } from '../../../data/dragonTailEnds.js';
import { VIEW, VIEWS } from '../views.js';

const CELL = 448, COLUMNS = 26, ROWS = 2, FOLDS = 0.34, APART = 0.25; // how high it may be in a bend, times its radius, and where the back comes round to face it, times the way across
export const ROOT = 9, EDGE = 4; // so far its root reaches into the body, so much room is round it, px of a cell
export const RIDGE = { from: 0.36, wide: 15 }; // from behind only its narrow edge is seen, down from the root of the tail: height of the dragon; px of a cell

/** The fins a dragon of this species can have on its back. */
export const backFinsFor = (species) => (Object.hasOwn(LINES, species) && !NO_BACK_FINS.includes(species) ? Object.keys(BACK_FINS) : []);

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

/** A round line through the places of a row: where it is and which way is out of the body, at a share of its length. */
function along(row, side) {
    const known = pairs(row), last = known.length - 1, near = (i) => known[Math.max(0, Math.min(last, i))];
    const ways = known.map((_, i) => { const a = near(i - 1), b = near(i + 1), dx = b[0] - a[0], dy = b[1] - a[1], long = Math.hypot(dx, dy); return [(side * dy) / long, (-side * dx) / long]; });
    const soft = ways.map((way, i) => way.map((v, k) => (ways[Math.max(0, i - 1)][k] + 2 * v + ways[Math.min(last, i + 1)][k]) / 4));
    const place = (t) => { const f = Math.max(0, Math.min(1, t)) * last, i = Math.min(last - 1, Math.floor(f)); return [i, f - i]; };
    const at = (t) => { const [i, f] = place(t), [a, b, c, d] = [near(i - 1), near(i), near(i + 1), near(i + 2)]; return b.map((v, k) => v + 0.5 * f * (c[k] - a[k] + f * (2 * a[k] - 5 * v + 4 * c[k] - d[k] + f * (3 * (v - c[k]) + d[k] - a[k])))); };
    const out = (t) => { const [i, f] = place(t), way = soft[i].map((v, k) => v + (soft[i + 1][k] - v) * f), long = Math.hypot(...way); return way.map((v) => v / long); };
    return { at, out, whole: known.slice(1).reduce((sum, [x, y], i) => sum + Math.hypot(x - known[i][0], y - known[i][1]), 0) };
}

/** How far it is from a place in a direction to the next piece of the line, Infinity: it meets none. */
function across([x, y], [nx, ny], row) {
    let nearest = Infinity;
    const known = pairs(row);
    for (let i = 1; i < known.length; i++) {
        const [ax, ay] = known[i - 1], dx = known[i][0] - ax, dy = known[i][1] - ay, turn = nx * dy - ny * dx;
        if (Math.abs(turn) < 1e-9) continue;
        const far = ((ax - x) * dy - (ay - y) * dx) / turn, along = ((ax - x) * ny - (ay - y) * nx) / turn;
        if (far > 0.02 && along >= 0 && along <= 1) nearest = Math.min(nearest, far);
    }
    return nearest;
}

/** The net that carries the picture of a fin (layers.js) along the back; null where none is to be seen. roots: where each of its points is held, on the back. long: how much of the back is seen, px of a cell; room: at even distances along it, how much of its height it can have there, 0..1. */
export function netOnBack(species, name, picture) {
    const line = LINES[species]?.[picture];
    if (!line) return null;
    const { stand } = BOXES[species], turned = VIEWS.includes(picture), unit = (turned ? VIEW.tall / (stand[3] - stand[1]) : 1) / CELL, side = turned ? -1 : 1, { high } = BACK_FINS[name], { at, out, whole } = along(line, side), step = 1 / COLUMNS;
    const least = Array.from({ length: COLUMNS + 1 }, (_, c) => {
        const a = out((c - 1) * step), b = out((c + 1) * step), turn = Math.asin(Math.max(-1, Math.min(1, side * (b[0] * a[1] - b[1] * a[0])))), radius = turn > 0 ? (2 * step * whole) / turn : Infinity;
        return Math.min(1, Math.min(FOLDS * radius, APART * across(at(c * step), out(c * step), line)) / unit / high);
    });
    const room = [1, 2, 3, 4, 5].reduce((all) => all.map((v, c) => (all[Math.max(0, c - 1)] + 2 * v + all[Math.min(COLUMNS, c + 1)]) / 4), least.map((_, c) => Math.min(...least.slice(Math.max(0, c - 3), c + 4))));
    const roots = [], carried = net(COLUMNS, (t, down) => {
        const root = at(t), [nx, ny] = out(t), top = high * room[Math.round(t * COLUMNS)] + EDGE, up = (top - (top + ROOT) * down) * unit;
        roots.push(root);
        return [root[0] + nx * up, root[1] + ny * up];
    });
    carried.uv.forEach((v, i) => { if (i % 2) carried.uv[i] = (high * (1 - room[((i - 1) / 2) % (COLUMNS + 1)]) * (1 - v) + (high + EDGE + ROOT) * v) / (high + EDGE + ROOT); }); // the net ends shortly above it, or it would lie over itself in a bend
    return { ...carried, roots, room, long: Math.round(whole / unit) };
}

/** The same from behind: its edge on the middle of the hanging tail. */
export function netOnTailRidge(species) {
    const [, , endX, endY] = TAIL_ENDS[species].back, { stand } = BOXES[species], unit = VIEW.tall / (stand[3] - stand[1]) / CELL, top = VIEW.floor - RIDGE.from * VIEW.tall, low = endY - 0.05;
    return net(6, (across, down) => {
        const y = top + (low - top) * down, x = 0.5 + (endX - 0.5) * ((y - top) / (endY - top)) ** 1.5;
        return [x + (across - 0.5) * (RIDGE.wide + 2 * EDGE) * unit, y];
    });
}
