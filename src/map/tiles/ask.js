// What stands where on the decoded map. Pure. It answers in metres of the frame (see frame.js).

/** Half the width of a way or a stream in metres, for "what is under this point". */
export const HALF_WIDTH = { path: 1.2, track: 1.6, service: 2, minor: 2.8, tertiary: 3.4, secondary: 3.8, primary: 4.2, trunk: 5, motorway: 6, rail: 1.6, river: 6, canal: 4, stream: 1.5 };
const DEFAULT_HALF_WIDTH = 1.5;
/** A finger and the drawn width are not exact: a way counts a little wider than it is. */
const SLACK = 1.5;
/** From the top down, as the map is drawn. */
const TOP_DOWN = ['building', 'transportation', 'waterway', 'water', 'park', 'landcover', 'landuse'];

/** Whether the point lies in the polygon (outer ring first, then holes). */
export function inPolygon(x, y, rings) {
    let within = false;
    for (const ring of rings) {
        for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
            const [xi, yi] = ring[i], [xj, yj] = ring[j];
            if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) within = !within;
        }
    }
    return within;
}

/** The nearest point of a line: [x, y, and the direction of the line there, dx, dy]. */
export function nearestOn(x, y, line) {
    let best = null, least = Infinity;
    for (let i = 0; i + 1 < line.length; i++) {
        const [ax, ay] = line[i], dx = line[i + 1][0] - ax, dy = line[i + 1][1] - ay, long = dx * dx + dy * dy;
        const t = long ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / long)) : 0, px = ax + t * dx, py = ay + t * dy, away = Math.hypot(px - x, py - y);
        if (away < least) { least = away; best = [px, py, dx, dy]; }
    }
    return best;
}

/** Distance of a point from a line of points. */
export function distanceToLine(x, y, line) {
    let best = Infinity;
    for (let i = 0; i + 1 < line.length; i++) {
        const [ax, ay] = line[i], dx = line[i + 1][0] - ax, dy = line[i + 1][1] - ay;
        const length2 = dx * dx + dy * dy;
        const t = length2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length2));
        best = Math.min(best, Math.hypot(ax + t * dx - x, ay + t * dy - y));
    }
    return best;
}

/** Whether a line of points comes nearer than so many metres; closed: it leads from its last point back to the first. Much faster than measuring how far it is. */
export function comesWithin(x, y, line, metres, closed = false) {
    let [ax, ay] = line[closed ? line.length - 1 : 0];
    for (let i = closed ? 0 : 1; i < line.length; i++) {
        const [bx, by] = line[i];
        if ((ax < bx ? ax - metres < x && x < bx + metres : bx - metres < x && x < ax + metres) && (ay < by ? ay - metres < y && y < by + metres : by - metres < y && y < ay + metres)) {
            const dx = bx - ax, dy = by - ay, length2 = dx * dx + dy * dy, t = length2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length2)), px = ax + t * dx - x, py = ay + t * dy - y;
            if (px * px + py * py < metres * metres) return true;
        }
        ax = bx;
        ay = by;
    }
    return false;
}

/** Whether a box [x0, y0, x1, y1] comes within `gap` metres of the point. */
export const near = (box, x, y, gap) => x >= box[0] - gap && x <= box[2] + gap && y >= box[1] - gap && y <= box[3] + gap;
/** Whether two boxes touch. */
export const touch = (a, b) => a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1];

const CELLS = 24;

/**
 * Sorts the things of one piece into squares by their box, so a question about a point looks at a few of them only.
 * edges: [x0, y0, x1, y1] of the piece. -> near(x, y): the things that may lie there, near.box([x0, y0, x1, y1], layer): those whose box touches such a box, each once; of one layer, or of all
 */
export function sortIntoSquares(things, [x0, y0, x1, y1]) {
    const squares = new Map();
    const col = (x) => Math.max(0, Math.min(CELLS - 1, Math.floor(((x - x0) / (x1 - x0)) * CELLS)));
    const row = (y) => Math.max(0, Math.min(CELLS - 1, Math.floor(((y - y0) / (y1 - y0)) * CELLS)));
    const gapOf = (thing) => (thing.kind === 'line' ? (HALF_WIDTH[thing.class] ?? DEFAULT_HALF_WIDTH) + SLACK : 0);
    for (const thing of things) {
        const gap = gapOf(thing), box = thing.box;
        for (let c = col(box[0] - gap); c <= col(box[2] + gap); c++) {
            for (let r = row(box[1] - gap); r <= row(box[3] + gap); r++) {
                const key = c * CELLS + r;
                if (!squares.has(key)) squares.set(key, []);
                squares.get(key).push(thing);
            }
        }
    }
    const at = (x, y) => squares.get(col(x) * CELLS + row(y)) ?? [];
    at.box = (box, layer = null) => {
        const found = [], left = col(box[0]), right = col(box[2]), low = row(box[1]), high = row(box[3]), one = left === right && low === high;
        for (let c = left; c <= right; c++) {
            for (let r = low; r <= high; r++) {
                for (const thing of squares.get(c * CELLS + r) ?? []) {
                    if ((layer && thing.layer !== layer) || !touch(thing.box, box)) continue;
                    // a thing that lies in several squares counts in the first of them that is looked at
                    if (one || (c === Math.max(left, col(thing.box[0] - gapOf(thing))) && r === Math.max(low, row(thing.box[1] - gapOf(thing))))) found.push(thing);
                }
            }
        }
        return found;
    };
    return at;
}

/** -> [{ layer, class }] of everything under the point, topmost first – the form the game's rules read (terrain.js, publicLand.js, place.js). */
export function thingsUnder(things, x, y) {
    const hits = [];
    for (const thing of things) {
        const order = TOP_DOWN.indexOf(thing.layer);
        if (order < 0) continue;
        if (thing.kind === 'area') {
            if (near(thing.box, x, y, 0) && thing.parts.some((rings) => inPolygon(x, y, rings))) hits.push({ order, thing });
        } else if (thing.kind === 'line') {
            const reach = (HALF_WIDTH[thing.class] ?? DEFAULT_HALF_WIDTH) + SLACK;
            if (near(thing.box, x, y, reach) && thing.parts.some((line) => comesWithin(x, y, line, reach))) hits.push({ order, thing });
        }
    }
    // of one layer, what comes later in a piece is drawn over what came before
    return hits.reverse().sort((a, b) => a.order - b.order).map(({ thing }) => ({ layer: thing.layer, class: thing.class }));
}
