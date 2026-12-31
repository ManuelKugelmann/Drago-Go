// "Schatzkarte": what lies on the island: a range of mountains and the hills at its foot, a river from there to the sea, woods, a lake, dunes at the
// shore, grass. Everything keeps to the squares between the crossings: those are read and tapped. Pure: the same map always looks the same.
import { seeded } from '../../dragons/random.js';
import { rounded } from './lines.js';

const FULL = 52, LEAST = 28; // px between two crossings where a drawing has its full size, and where there is room for one at all
const SHARE = { peaks: 0.12, hills: 0.1, firs: 0.13, leafy: 0.12, dunes: 0.7, grass: 0.45 }; // of the squares that are free; dunes, grass: of those that are left then, on sand and on a meadow
const TREES = 5, TREE_ROOM = 0.19, WOOD = [0.6, 0.5]; // trees in a square of wood at the most; shares of a square: from tree to tree, and how much of it (across, down) they stand in: along the lines round it a child counts its steps
const LONG = 3, BEND = 0.16; // squares the river runs through at least, where it can; of a square: so far it leaves the middle
const WASHES = [1.2, 1.09, 0.98, 0.87, 0.74], RIM = 34; // how far each wash of a meadow reaches: one over the other they fade out to the sand; points along its rim
const MEADOWS = [[0.26, 0.3, 0.27, 0.24], [0.74, 0.62, 0.25, 0.3], [0.3, 0.86, 0.2, 0.12]]; // middle and reach, shares of the picture
const ASIDE = [[1, 0], [0, 1], [-1, 0], [0, -1]];

/** Washes of a brush one over the other round a middle, all with the same bays. -> paths */
function washes(random, [x, y], [wide, high]) {
    const bays = Array.from({ length: 4 }, () => random() * 2 * Math.PI);
    return WASHES.map((much) => rounded(Array.from({ length: RIM }, (_, i) => {
        const turn = (i / RIM) * 2 * Math.PI, far = much * (1 + bays.reduce((sum, begins, n) => sum + 0.07 * Math.sin((n + 2) * turn + begins), 0) + 0.09 * (random() - 0.5));
        return [x + wide * far * Math.cos(turn), y + high * far * Math.sin(turn)];
    })));
}

/** Squares by their place. free(column, row): whether something may be drawn there. */
function squaresOf({ pad, pitch, columns, rows, free = () => true }) {
    const all = new Map();
    for (let row = 0; row < rows; row++) for (let column = 0; column < columns; column++) if (free(column, row)) {
        all.set(`${column} ${row}`, { column, row, x: pad + (column + 0.5) * pitch, y: pad + (row + 0.5) * pitch, atShore: !column || !row || column === columns - 1 || row === rows - 1, kind: null });
    }
    return all;
}

/**
 * -> { meadows, heights: paths of washes, things: [{ kind, n, x, y, size }], trees: the same, of kind 'firs' or 'leafy'. The ones behind come first in both,
 *      river: [[x, y]] from the mountains to beyond the shore, or null }
 * squares: { pad, pitch, columns, rows, free(column, row): whether a square may have something }.
 */
export function country(width, height, squares) {
    const { pad, pitch, columns, rows } = squares, random = seeded(columns * 31 + rows), pick = (list) => list[Math.floor(random() * list.length)];
    const meadows = MEADOWS.flatMap(([x, y, wide, high]) => washes(random, [width * x, height * y], [width * wide, height * high]));
    const all = pitch < LEAST ? new Map() : squaresOf(squares), list = [...all.values()], many = (kind) => Math.round(SHARE[kind] * list.length);
    const beside = ({ column, row }) => ASIDE.map(([dx, dy]) => all.get(`${column + dx} ${row + dy}`)).filter(Boolean), bare = (square) => !square.kind;
    /** A kind spreads from one square to the ones beside it. from: where it may begin. */
    function spread(kind, count, from) {
        const taken = [];
        for (let next = pick(from.filter(bare)); next && taken.length < count; next = pick(taken.flatMap(beside).filter(bare))) taken.push(Object.assign(next, { kind }));
        return taken;
    }
    /** A way over bare squares from the foot of the mountains to one at the shore, LONG squares or as long as there is one. */
    function flow(from) {
        const seen = new Map(from.map((square) => [square, [square]])), rest = [...from];
        for (const square of rest) if (!square.atShore) for (const next of beside(square).filter(bare).sort((a, b) => a.turn - b.turn)) if (!seen.has(next)) { seen.set(next, [...seen.get(square), next]); rest.push(next); }
        const ways = [...seen.values()].filter((way) => way.at(-1).atShore), most = Math.max(...ways.map(({ length }) => length));
        return pick(ways.filter(({ length }) => length >= Math.min(most, LONG))) ?? null;
    }

    for (const square of list) square.turn = random();
    const inland = list.filter(({ atShore }) => !atShore), peaks = spread('peaks', many('peaks'), inland.length ? inland : list);
    const way = flow([...new Set(peaks.flatMap(beside).filter(bare))]);
    for (const square of way ?? []) square.kind = 'river';
    spread('hills', many('hills'), peaks.flatMap(beside));
    spread('firs', many('firs'), peaks.flatMap(beside).flatMap(beside));
    spread('leafy', many('leafy'), list);
    if (list.length > 20) spread('lake', 1, inland);
    if (list.length > 12) spread('rose', 1, list.filter(({ atShore }) => atShore));
    const green = ({ x, y }) => MEADOWS.some(([mx, my, wide, high]) => Math.hypot((x / width - mx) / wide, (y / height - my) / high) < 1);
    for (const square of list.filter(bare)) { const kind = green(square) ? 'grass' : 'dunes'; if (random() < SHARE[kind]) square.kind = kind; }

    const size = pitch / FULL, wood = list.filter(({ kind }) => kind === 'firs' || kind === 'leafy'), trees = [];
    for (const { kind, x, y } of wood) {
        const here = [];
        for (let tries = 0; tries < 40 && here.length < TREES; tries++) {
            const [u, v] = WOOD.map((share) => share * (random() - 0.5));
            if (here.every((one) => Math.hypot(one.u - u, one.v - v) > TREE_ROOM)) here.push({ u, v });
        }
        for (const { u, v } of here) trees.push({ kind, n: Math.floor(random() * 2), x: x + u * pitch, y: y + v * pitch, size: size * (0.95 + 0.25 * random()) });
    }
    const middle = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
    const bent = (square) => [square.x + BEND * pitch * (2 * random() - 1), square.y + BEND * pitch * (2 * random() - 1)];
    const out = ({ column, row, x, y }) => (!column ? [0, y] : column === columns - 1 ? [width, y] : !row ? [x, 0] : [x, height]);
    const source = way && beside(way[0]).find(({ kind }) => kind === 'peaks');
    return {
        meadows,
        heights: peaks.length ? washes(random, [middle(peaks.map(({ x }) => x)), middle(peaks.map(({ y }) => y))], ['x', 'y'].map((side) => (Math.max(...peaks.map((one) => one[side])) - Math.min(...peaks.map((one) => one[side]))) / 2 + pitch * 0.62)) : [],
        things: list.filter(({ kind }) => kind && !['firs', 'leafy', 'river'].includes(kind)).map(({ kind, column, row, x, y }) => ({ kind, n: (column + row) % 2, x, y, size })).sort((a, b) => a.y - b.y),
        trees: trees.sort((a, b) => a.y - b.y),
        river: way && [[(source.x + way[0].x) / 2, (source.y + way[0].y) / 2], ...way.map(bent), out(way.at(-1))],
    };
}
