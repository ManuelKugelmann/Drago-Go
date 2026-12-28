// "Wanderkarte": a piece of land for the map, made anew every time: crossings on a loose grid, ways between them, a lake, woods and hills. Pure; chance is handed in.
// Units: crossings lie about 1 apart to the side and `tall` apart downwards; y grows downwards (north is up).
import { DIRECTIONS } from '../../data/hike.js';
import { integer, pick } from '../../tasks/chance.js';

export const STROKE = 0.17;  // units: so long is a stroke of a way with the gap behind it
const LEAVE = 0.13;          // units: a way begins and ends so far from the middle of a crossing
const LOOSE = { straight: 0.11, between: 0.07 }; // units a crossing lies off the grid at most: less where eight directions are told apart
const BEND = [0.05, 0.3];    // units a way swings out to the side
const POINTS = 24;           // of a way's curve
const LEVELS = 6;            // steps of height on a map
const CLEAR = 0.2;           // of a step of height: so far from a line every crossing lies at least
const BUMP = 0.3;            // units: so wide is the land lifted or sunk a little for that
const APART = 0.13;          // units between the middles of two ways, away from their crossings
const TRIES = 60, BENDS = 8;

const between = (random, from, to) => from + random() * (to - from);
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** The curve of a way from a to b that swings out by `bend`. */
function curve(a, b, bend) {
    const long = gap(a, b), nx = -(b.y - a.y) / long, ny = (b.x - a.x) / long;
    return Array.from({ length: POINTS + 1 }, (_, i) => {
        const t = i / POINTS, out = bend * Math.sin(Math.PI * t) * (1 + 0.35 * Math.sin(2 * Math.PI * t));
        return { x: a.x + (b.x - a.x) * t + nx * out, y: a.y + (b.y - a.y) * t + ny * out };
    });
}
const touches = (one, other) => one.slice(4, -4).some((point) => other.slice(4, -4).some((there) => gap(point, there) < APART));
export const lengthOf = (points) => points.slice(1).reduce((sum, point, i) => sum + gap(points[i], point), 0);
/** Without its two ends, which lie under the rings of the crossings. */
function shortened(points) {
    const whole = lengthOf(points), from = LEAVE, to = whole - LEAVE;
    let gone = 0;
    const cut = [];
    for (let i = 1; i < points.length; i++) {
        const long = gap(points[i - 1], points[i]), at = (far) => ({ x: points[i - 1].x + ((points[i].x - points[i - 1].x) * (far - gone)) / long, y: points[i - 1].y + ((points[i].y - points[i - 1].y) * (far - gone)) / long });
        if (gone <= from && gone + long > from) cut.push(at(from));
        if (gone + long > from && gone + long < to) cut.push(points[i]);
        if (gone < to && gone + long >= to) { cut.push(at(to)); break; }
        gone += long;
    }
    return cut;
}

/** fit: { across, down, tall }: crossings beside and under each other, and how far they are apart downwards; between: ways lead askew, too; heights: whether it has lines of height. -> the land, or null when it came out badly */
function attempt(random, { across, down, tall }, { between: askew = false, heights = false }) {
    const loose = askew ? LOOSE.between : LOOSE.straight, id = (column, row) => `${column}-${row}`, corner = id(0, 0); // the compass rose lies in the upper left corner
    const inside = [];
    for (let row = 1; row < down - 1; row++) for (let column = 1; column < across - 1; column++) inside.push(id(column, row));
    const lakeAt = across * down >= 12 && inside.length ? pick(random, inside) : null, nodes = new Map();
    for (let row = 0; row < down; row++) for (let column = 0; column < across; column++) {
        const key = id(column, row);
        if (key !== corner && key !== lakeAt) nodes.set(key, { id: key, column, row, x: column + between(random, -loose, loose), y: row * tall + between(random, -loose, loose) * tall });
    }
    const ways = [], near = new Map([...nodes.keys()].map((key) => [key, []]));
    const join = (a, b, direction) => {
        for (let t = 0; t < BENDS; t++) { // a way that would touch another one swings less, or is not there
            const swing = (1 - t / BENDS) * (askew && direction % 2 ? 0.5 : 1) * between(random, ...BEND) * (random() < 0.5 ? -1 : 1), points = curve(a, b, swing);
            if (ways.some((other) => touches(points, other.points))) continue;
            const bare = shortened(points), strokes = Math.round(lengthOf(bare) / STROKE), way = { from: a.id, to: b.id, points, bare, strokes };
            ways.push(way);
            near.get(a.id).push({ to: b.id, direction, way, strokes });
            near.get(b.id).push({ to: a.id, direction: (direction + 4) % 8, way, strokes });
            return;
        }
    };
    for (const node of nodes.values()) for (const direction of [2, 4]) {
        const { x, y } = DIRECTIONS[direction], other = nodes.get(id(node.column + x, node.row + y));
        if (other && random() < 0.88) join(node, other, direction);
    }
    if (askew) for (let row = 0; row < down - 1; row++) for (let column = 0; column < across - 1; column++) {
        const falls = random() < 0.5, one = nodes.get(id(falls ? column : column + 1, row)), other = nodes.get(id(falls ? column + 1 : column, row + 1));
        if (one && other && random() < 0.45) join(one, other, falls ? 3 : 5);
    }
    if ([...near.values()].some((list) => !list.length)) return null;
    const lake = lakeAt && (() => { const [column, row] = lakeAt.split('-').map(Number); return { x: column, y: row * tall, wide: between(random, 0.34, 0.44), high: between(random, 0.26, 0.36) * tall, turn: between(random, -0.5, 0.5) }; })();
    const land = { across, down, tall, nodes, ways, near, lake, rose: { x: 0, y: 0 }, hills: null, level: () => 0 };
    return heights ? Object.assign(land, raised(random, land)) : land;
}

/** Two or three hills; under every crossing the land is lifted or sunk a little until it lies clearly between two lines. -> { hills, level(point): 0 .. LEVELS, the whole part counts the lines below it } */
function raised(random, { across, down, tall, nodes }) {
    const hills = Array.from({ length: integer(random, 2, 3) }, () => ({ x: between(random, 0, across - 1), y: between(random, 0, (down - 1) * tall), high: between(random, 0.55, 1), wide: between(random, 0.9, 1.7) }));
    const swell = (list, { x, y }) => list.reduce((sum, { x: hx, y: hy, high, wide }) => { const far = (x - hx) ** 2 + (y - hy) ** 2; return far > 16 * wide * wide ? sum : sum + high * Math.exp(-far / (2 * wide * wide)); }, 0);
    let low = Infinity, high = -Infinity;
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const h = swell(hills, { x: (i / 12) * (across - 1), y: (j / 12) * (down - 1) * tall }); low = Math.min(low, h); high = Math.max(high, h); }
    const bumps = [...nodes.values()].map(({ x, y }) => ({ x, y, high: 0, wide: BUMP }));
    const level = (point) => Math.max(0, ((swell(hills, point) - low) / (high - low)) * (LEVELS - 0.5) + 0.25 + swell(bumps, point));
    for (let t = 0; t < 6; t++) for (const bump of bumps) { const part = level(bump) % 1; bump.high += Math.max(0, CLEAR - part) - Math.max(0, part - (1 - CLEAR)); }
    return { hills, level };
}

const SEAT = 0.43, SIGN = 0.24, LEAST = 0.12; // units from a crossing to the middle of its sign; half as wide is a sign; so much room it has at least
/** Where beside a crossing something has the most room, off ways, lake, rose and what stands there already (taken: [{ x, y }]). -> { x, y, room: units to the nearest of them, less than nothing where it covers one } */
export function besides({ across, down, tall, nodes, ways, lake }, id, taken = []) {
    const node = nodes.get(id), room = ({ x, y }) => Math.min(0.4, x + 0.5 - SIGN, across - 0.5 - x - SIGN, y + 0.62 * tall - SIGN, (down - 1) * tall + 0.5 - y - SIGN, x + y - 0.5,
        ...ways.map(({ points }) => Math.min(...points.map((point) => gap(point, { x, y })))), ...(lake ? [gap(lake, { x, y }) - lake.wide] : []), ...taken.map((other) => gap(other, { x, y }) - SIGN - 0.05), ...[...nodes.values()].filter((other) => other !== node).map((other) => gap(other, { x, y }) - SEAT));
    const spots = Array.from({ length: 16 }, (_, i) => ({ x: node.x + Math.sin((i * Math.PI) / 8) * SEAT, y: node.y - Math.cos((i * Math.PI) / 8) * SEAT })).map((spot) => ({ ...spot, room: room(spot) }));
    return spots.reduce((one, other) => (other.room > one.room + 0.01 ? other : one));
}
/** The places of the signs of these crossings. -> Map(crossing -> { x, y }), or null where one of them has none */
export function seats(land, ids) {
    const placed = new Map();
    for (const id of ids) { const spot = besides(land, id, [...placed.values()]); if (spot.room < LEAST) return null; placed.set(id, spot); }
    return placed;
}

/** Where nothing else is, stand trees: firs higher up, leafy ones below. signs: places of the signs. -> [{ x, y, kind: 'firs' or 'leafy', size }], the ones behind first */
export function woods(random, { across, down, tall, nodes, ways, lake, hills, level }, signs) {
    const all = [], free = (spot) => spot.x + spot.y > 0.9 && [...nodes.values()].every((node) => gap(node, spot) > 0.32) && signs.every((sign) => gap(sign, spot) > 0.46)
        && ways.every((way) => way.points.every((point) => gap(point, spot) > 0.21)) && (!lake || gap(lake, spot) > lake.wide + 0.2) && all.every((other) => gap(other, spot) > 0.3);
    for (let t = 0; t < 400 && all.length < across * down * 0.8; t++) {
        const spot = { x: between(random, -0.3, across - 0.7), y: between(random, -0.3, (down - 1) * tall + 0.3) };
        if (free(spot)) all.push({ ...spot, kind: (hills ? level(spot) > 2.6 : random() < 0.4) ? 'firs' : 'leafy', size: between(random, 0.8, 1.15) });
    }
    return all.sort((a, b) => a.y - b.y);
}

/** The lines of height as short pieces, for `lines` of them: [{ level, pieces: [[x1, y1, x2, y2], …] }]. */
export function contours({ across, down, tall, level }, fine = 14) {
    const step = 1 / fine, left = -0.6, top = -0.6 * tall, columns = Math.ceil((across + 0.2) / step), rows = Math.ceil(((down + 0.2) * tall) / step);
    const at = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: columns + 1 }, (_, i) => level({ x: left + i * step, y: top + j * step })));
    return Array.from({ length: LEVELS }, (_, k) => k + 1).map((line) => {
        const pieces = [];
        for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
            const x = left + i * step, y = top + j * step, corners = [[x, y, at[j][i]], [x + step, y, at[j][i + 1]], [x + step, y + step, at[j + 1][i + 1]], [x, y + step, at[j + 1][i]]], cuts = [];
            corners.forEach(([ax, ay, a], n) => { const [bx, by, b] = corners[(n + 1) % 4]; if ((a < line) !== (b < line)) { const t = (line - a) / (b - a); cuts.push([ax + (bx - ax) * t, ay + (by - ay) * t]); } });
            for (let n = 0; n + 1 < cuts.length; n += 2) pieces.push([...cuts[n], ...cuts[n + 1]]);
        }
        return { level: line, pieces };
    }).filter(({ pieces }) => pieces.length);
}

/** As attempt(), until one comes out well. */
export function newLand(random, fit, band = {}) {
    for (let t = 0; t < TRIES; t++) { const land = attempt(random, fit, { between: band.between, heights: Boolean(band.lines) }); if (land) return land; }
    throw new Error('no land');
}

/** The way from one crossing to a neighbour: { to, direction: 0 .. 7 (data/hike.js), way, strokes }, or null. */
export const edgeOf = ({ near }, from, to) => near.get(from).find((edge) => edge.to === to) ?? null;
