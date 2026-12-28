// "Wanderkarte": a piece of land for the map, made anew every time: crossings scattered freely, ways to the near ones, a lake with a brook, hills. Pure; chance is handed in.
// Units: two crossings lie about 1 apart; x grows to the right, y downwards (north is up), from the upper left corner of the printed map.
import { integer } from '../../tasks/chance.js';

export const LEVELS = 6;     // steps of height on a map
const APART = 0.84;          // units between two crossings at least
const MARGIN = 0.44;         // of the map round the outermost crossings: their signs stand there
const FARTHEST = 1.75;       // no way is longer than that from crossing to crossing
const NARROW = Math.PI / 4;  // two ways of a crossing never lie closer together
const SWING = 0.1;           // of its length a way swings out at most
const POINTS = 24;           // of a way's curve
const FREE = 0.13, ROUND = 0.3; // units between the middles of two ways, away from their crossings; round a crossing no other way passes
const CLEAR = 0.2, BUMP = 0.3; // of a step of height: so far from a line every crossing lies at least; so wide is the land lifted or sunk a little for that
const LEAST = 7, TRIES = 90, BENDS = 6;
const OFF = { 8: 0.29, 4: 0.5 }; // radians a way may lead beside the direction it is called by, with eight and with four of them

export const between = (random, from, to) => from + random() * (to - from);
export const gap = (a, b) => Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2); // Math.hypot takes ten times as long, and this is asked a million times for a map
export const lengthOf = (points) => points.slice(1).reduce((sum, point, i) => sum + gap(points[i], point), 0);
const turned = (angle) => Math.atan2(Math.sin(angle), Math.cos(angle));
const bearing = (a, b) => Math.atan2(b.x - a.x, a.y - b.y); // clockwise from north

/** Which of `many` directions, as an index of DIRECTIONS (data/hike.js), a bearing is nearest to, and how far it is off. */
function nearest(angle, many) { const step = (2 * Math.PI) / many, n = Math.round(angle / step); return { direction: (((n % many) + many) % many) * (8 / many), off: Math.abs(turned(angle - n * step)) }; }

function scattered(random, { wide, high }, kept) {
    const all = [];
    for (let t = 0; t < 500; t++) {
        const spot = { x: between(random, MARGIN, wide - MARGIN), y: between(random, MARGIN, high - MARGIN) };
        if (all.every((other) => gap(other, spot) >= APART) && kept.every((one) => gap(one, spot) >= one.round)) all.push(spot);
    }
    return all;
}
/** Pairs with nobody between them: ways along these never cross. */
function pairsOf(nodes) {
    const pairs = [];
    nodes.forEach((a, i) => nodes.slice(i + 1).forEach((b) => {
        const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, long = gap(a, b);
        if (long <= FARTHEST && nodes.every((other) => other === a || other === b || gap(other, middle) > long / 2)) pairs.push({ a, b, long });
    }));
    return pairs.sort((one, other) => one.long - other.long);
}
/** Every crossing moves a little until more ways lead clearly in one of the directions there are words for. */
function straightened(nodes, { wide, high }, many, kept) {
    for (let t = 0; t < 8; t++) for (const { a, b, long } of pairsOf(nodes)) {
        const angle = bearing(a, b), step = (2 * Math.PI) / many, off = turned(angle - Math.round(angle / step) * step);
        if (Math.abs(off) > OFF[many] * 1.5) continue;
        const to = angle - off * 0.25, middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, half = long / 2;
        for (const [node, side] of [[a, -1], [b, 1]]) {
            const x = Math.min(wide - MARGIN, Math.max(MARGIN, middle.x + side * Math.sin(to) * half)), y = Math.min(high - MARGIN, Math.max(MARGIN, middle.y - side * Math.cos(to) * half));
            if (nodes.every((other) => other === node || gap(other, { x, y }) >= APART * 0.94) && kept.every((one) => gap(one, { x, y }) >= one.round * 0.94)) Object.assign(node, { x, y });
        }
    }
}
/** The curve of a way from a to b that swings out to one side, and a little to the other. */
function curve(random, a, b, much) {
    const long = gap(a, b), nx = -(b.y - a.y) / long, ny = (b.x - a.x) / long, one = between(random, -1, 1) * SWING * long * much, two = between(random, -0.5, 0.5) * SWING * long * much;
    return Array.from({ length: POINTS + 1 }, (_, i) => { const t = i / POINTS, out = one * Math.sin(Math.PI * t) + two * Math.sin(2 * Math.PI * t); return { x: a.x + (b.x - a.x) * t + nx * out, y: a.y + (b.y - a.y) * t + ny * out }; });
}
const touches = (one, other) => one.slice(5, -5).some((point) => other.slice(5, -5).some((there) => gap(point, there) < FREE));

function reached(near, from) { const seen = new Set([from]); for (const id of seen) for (const { to } of near.get(id)) seen.add(to); return seen; }

function attempt(random, { wide, high }, { between: askew = false, heights = false }) {
    const rose = { x: 0.5, y: 0.52 }, kept = [{ ...rose, round: 0.86 }], many = askew ? 8 : 4;
    let lake = null;
    if (wide * high > 14) {
        const across = between(random, 0.36, 0.5);
        lake = { x: between(random, 1.1, wide - 1), y: between(random, 1.1, high - 1), wide: across, high: across * between(random, 0.62, 0.85), turn: between(random, -0.6, 0.6), seed: random() * 6 };
        if (gap(lake, rose) < 1.1) return null;
        kept.push({ ...lake, round: lake.wide + 0.3 });
    }
    const spots = scattered(random, { wide, high }, kept);
    straightened(spots, { wide, high }, many, kept);
    spots.forEach((spot, i) => { spot.id = String(i); });
    const ways = [], near = new Map(spots.map(({ id }) => [id, []]));
    for (const { a, b } of pairsOf(spots)) {
        const narrow = (from, to) => near.get(from.id).some((edge) => Math.abs(turned(edge.bearing - bearing(from, to))) < NARROW);
        if (narrow(a, b) || narrow(b, a)) continue;
        for (let t = 0; t < BENDS; t++) { // a way that would come too near to something swings less, or is not there
            const points = curve(random, a, b, 1 - t / BENDS);
            if (ways.some((other) => touches(points, other.points)) || spots.some((node) => node !== a && node !== b && points.some((point) => gap(point, node) < ROUND)) || (lake && points.some((point) => gap(point, lake) < lake.wide + 0.1))) continue;
            const way = { from: a.id, to: b.id, points, length: lengthOf(points) };
            ways.push(way);
            near.get(a.id).push({ to: b.id, way, bearing: bearing(a, b) });
            near.get(b.id).push({ to: a.id, way, bearing: bearing(b, a) });
            break;
        }
    }
    const whole = [...near.keys()].map((id) => reached(near, id)).reduce((one, other) => (other.size > one.size ? other : one), new Set());
    if (whole.size < Math.max(LEAST, spots.length * 0.8)) return null;
    for (const id of near.keys()) if (!whole.has(id)) near.delete(id);
    const nodes = new Map(spots.filter(({ id }) => whole.has(id)).map((node) => [node.id, node]));
    for (const list of near.values()) for (const edge of list) {
        edge.seen = { 8: nearest(edge.bearing, 8), 4: nearest(edge.bearing, 4) };
        edge.clear = Object.fromEntries([8, 4].map((count) => [count, edge.seen[count].off <= OFF[count] && list.every((other) => other === edge || nearest(other.bearing, count).direction !== edge.seen[count].direction) ? edge.seen[count].direction : null]));
    }
    const land = { wide, high, nodes, ways: ways.filter(({ from }) => whole.has(from)), near, lake, rose, brook: null, bridges: [] };
    if (lake) Object.assign(land, brookOf(random, land));
    for (const way of roadOf(land, random)) way.road = true;
    return Object.assign(land, raised(random, land, heights));
}

/** Some ways after each other are a road: the shortest line between two crossings far from each other. */
function roadOf({ nodes, near }, random) {
    const from = [...nodes.keys()][integer(random, 0, nodes.size - 1)], back = new Map([[from, null]]);
    for (const [id] of back) for (const { to, way } of near.get(id)) if (!back.has(to)) back.set(to, { id, way });
    const road = [];
    for (let at = [...back.keys()].at(-1); back.get(at); at = back.get(at).id) road.push(back.get(at).way);
    return road;
}

/** A brook from the lake to the edge of the map, with a bridge wherever a way goes over it. -> { brook: points or null, bridges: [{ x, y, turn: of the way }] } */
function brookOf(random, { wide, high, nodes, ways, lake, rose }) {
    for (let t = 0; t < 40; t++) {
        const [x, y] = [[-0.5, between(random, 0.3, high - 0.3)], [wide + 0.5, between(random, 0.3, high - 0.3)], [between(random, 0.3, wide - 0.3), high + 0.5], [between(random, 1.4, wide - 0.3), -0.5]][integer(random, 0, 3)];
        const brook = curve(random, lake, { x, y }, 2.2).flatMap((point, i, all) => (i ? [{ x: (point.x + all[i - 1].x) / 2, y: (point.y + all[i - 1].y) / 2 }, point] : [point]));
        if ([...nodes.values()].some((node) => brook.some((point) => gap(point, node) < 0.27)) || brook.some((point) => gap(point, rose) < 0.6)) continue;
        const bridges = ways.flatMap(({ points }) => points.slice(1).flatMap((b, i) => brook.slice(1).flatMap((d, j) => { const at = crossing(points[i], b, brook[j], d); return at ? [{ ...at, turn: Math.atan2(b.y - points[i].y, b.x - points[i].x), along: Math.atan2(d.y - brook[j].y, d.x - brook[j].x) }] : []; })));
        if (bridges.length <= 3 && bridges.every(({ turn, along }) => Math.abs(Math.sin(turn - along)) > 0.6)) return { brook, bridges };
    }
    return { brook: null, bridges: [] };
}
function crossing(a, b, c, d) {
    const under = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
    if (!under) return null;
    const t = ((c.x - a.x) * (d.y - c.y) - (c.y - a.y) * (d.x - c.x)) / under, s = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / under;
    return t >= 0 && t < 1 && s >= 0 && s < 1 ? { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t } : null;
}

/** Two or three hills; where heights are asked, the land is lifted or sunk a little under every crossing until it lies clearly between two lines. -> { hills, level(point): 0 .. LEVELS, the whole part counts the lines below it } */
function raised(random, { wide, high, nodes }, exact) {
    const hills = Array.from({ length: integer(random, 2, 3) }, () => ({ x: between(random, 0, wide), y: between(random, 0, high), high: between(random, 0.55, 1), wide: between(random, 0.9, 1.7) }));
    const swell = (list, { x, y }) => list.reduce((sum, { x: hx, y: hy, high: up, wide: far }) => { const away = (x - hx) ** 2 + (y - hy) ** 2; return away > 16 * far * far ? sum : sum + up * Math.exp(-away / (2 * far * far)); }, 0);
    let low = Infinity, top = -Infinity;
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 12; j++) { const h = swell(hills, { x: (i / 12) * wide, y: (j / 12) * high }); low = Math.min(low, h); top = Math.max(top, h); }
    const bumps = exact ? [...nodes.values()].map(({ x, y }) => ({ x, y, high: 0, wide: BUMP })) : [];
    const level = (point) => Math.max(0, ((swell(hills, point) - low) / (top - low)) * (LEVELS - 0.5) + 0.25 + swell(bumps, point));
    for (let t = 0; t < 6; t++) for (const bump of bumps) { const part = level(bump) % 1; bump.high += Math.max(0, CLEAR - part) - Math.max(0, part - (1 - CLEAR)); }
    return { hills, level };
}

/** The lines of height as short pieces, for `lines` of them: [{ level, pieces: [[x1, y1, x2, y2], …] }]. */
export function contours({ wide, high, level }, fine = 14) {
    const step = 1 / fine, columns = Math.ceil(wide / step), rows = Math.ceil(high / step);
    const at = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: columns + 1 }, (_, i) => level({ x: i * step, y: j * step })));
    return Array.from({ length: LEVELS }, (_, k) => k + 1).map((line) => {
        const pieces = [];
        for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
            const x = i * step, y = j * step, corners = [[x, y, at[j][i]], [x + step, y, at[j][i + 1]], [x + step, y + step, at[j + 1][i + 1]], [x, y + step, at[j + 1][i]]], cuts = [];
            corners.forEach(([ax, ay, a], n) => { const [bx, by, b] = corners[(n + 1) % 4]; if ((a < line) !== (b < line)) { const t = (line - a) / (b - a); cuts.push([ax + (bx - ax) * t, ay + (by - ay) * t]); } });
            for (let n = 0; n + 1 < cuts.length; n += 2) pieces.push([...cuts[n], ...cuts[n + 1]]);
        }
        return { level: line, pieces };
    }).filter(({ pieces }) => pieces.length);
}

/** size: { wide, high } of the map in units. band: a row of HIKE_BANDS. -> { wide, high, nodes: Map(id -> { id, x, y }), ways: [{ from, to, points, length, road }], near: Map(id -> [{ to, way, bearing, seen, clear: { 8, 4 }: the direction it is called by, or null }]), lake, brook, bridges, rose, hills, level } */
export function newLand(random, size, band = {}) {
    for (let t = 0; t < TRIES; t++) { const land = attempt(random, size, { between: band.between, heights: Boolean(band.lines) }); if (land) return land; }
    throw new Error('no land');
}

/** The way from one crossing to a neighbour, as in `near`, or null. */
export const edgeOf = ({ near }, from, to) => near.get(from).find((edge) => edge.to === to) ?? null;
