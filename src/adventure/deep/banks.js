// The outline of a layer of tiles as a bank runs: round where the tiles have corners, a little unsteady where they lie in a row.
// Every tile counts for the ground around it, most in its middle; the bank runs where land and what lies beside it weigh the same. Pure.

/** Pieces of a tile's side: the ground is made of so fine a net. */
export const PARTS = 4;
const OWN = 0.18; // so much more the middle of a tile counts for itself: one that lies alone stays large enough to stand on
const APART = 0.03; // two tiles that only touch at a corner do not meet, or, where the layer `joins`, they do
const UNSTEADY = 0.07;

const unsteady = (x, z) => UNSTEADY * (0.6 * Math.sin(x * 2.3 + 1.7 * Math.sin(z * 1.1)) * Math.cos(z * 2.9 - x * 0.7) + 0.4 * Math.sin(x * 5.1 - z * 4.3));
const pulls = (t) => [(1 - t) * (1 - t) / 2, 0.5 + t - t * t, t * t / 2]; // of the tile before, the own one and the one after

/** inside(x, y): does the tile belong to the layer? -> (x, z) => more than 0 on the layer, less beside it */
export function weightOf(inside, joins = false) {
    const known = new Map(), has = (x, y) => { const key = (x + 500) * 1000 + y + 500; if (!known.has(key)) known.set(key, inside(x, y) ? 1 : 0); return known.get(key); };
    return (x, z) => {
        const i = Math.floor(x), j = Math.floor(z), across = pulls(x - i), down = pulls(z - j);
        let sum = 0;
        for (let b = 0; b < 3; b++) for (let a = 0; a < 3; a++) sum += across[a] * down[b] * has(i + a - 1, j + b - 1);
        const middle = 16 * (x - i) * (i + 1 - x) * (z - j) * (j + 1 - z);
        return sum - 0.5 + (joins ? APART : -APART) + unsteady(x, z) + (has(i, j) ? OWN : -OWN) * middle * middle;
    };
}

const STEP = 0.05; // tiles: so far to each side it is asked which way the bank faces
const ROUND = [[0, 0], [1, 0], [1, 1], [0, 1]]; // the corners of a square, clockwise
// a whole tile: the corners of all its small squares that lie on its sides, so that it fits its neighbours when it is bent
const WHOLE = ROUND.flatMap(([a, b], n) => { const [c, d] = ROUND[(n + 1) % 4]; return Array.from({ length: PARTS }, (_, i) => [a + (c - a) * i / PARTS, b + (d - b) * i / PARTS]); });

/**
 * Every piece of a layer from tile x0, y0 up to x1, y1: [{ points: [[x, z]], clockwise, ways: [[from, to, its outward direction at from,
 * and at to]] for the edges that are a bank }].
 */
export function layerOf(inside, { x0, y0, x1, y1 }, joins = false) {
    const weight = weightOf(inside, joins), pieces = [];
    const facing = ([x, z]) => {
        const dx = weight(x - STEP, z) - weight(x + STEP, z), dz = weight(x, z - STEP) - weight(x, z + STEP), long = Math.hypot(dx, dz) || 1;
        return [dx / long, dz / long];
    };
    const same = (x, y) => { // is all around this tile as the tile itself? No bank runs there
        const mine = inside(x, y);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (inside(x + dx, y + dy) !== mine) return false;
        return true;
    };
    function shore(x, y) { // a tile that a bank may run through, in small squares
        const at = (i, j) => [x + i / PARTS, y + j / PARTS], weights = [];
        for (let j = 0; j <= PARTS; j++) for (let i = 0; i <= PARTS; i++) weights.push(weight(...at(i, j)));
        for (let square = 0; square < PARTS * PARTS; square++) {
            const points = [], ways = [];
            let left = null, first = null;
            const corners = ROUND.map(([a, b]) => [square % PARTS + a, Math.floor(square / PARTS) + b]);
            corners.forEach(([a, b], n) => {
                const [c, d] = corners[(n + 1) % 4], here = weights[b * (PARTS + 1) + a], next = weights[d * (PARTS + 1) + c];
                if (here > 0) points.push(at(a, b));
                if ((here > 0) === (next > 0)) return;
                const share = here / (here - next), [ax, az] = at(a, b), [cx, cz] = at(c, d), bank = [ax + (cx - ax) * share, az + (cz - az) * share];
                points.push(bank);
                if (here > 0) left = bank;
                else if (left) { ways.push([left, bank]); left = null; } else first = bank;
            });
            if (left && first) ways.push([left, first]);
            if (points.length > 2) pieces.push({ points, ways: ways.map(([from, to]) => [from, to, facing(from), facing(to)]) });
        }
    }
    for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
            if (!same(x, y)) shore(x, y);
            else if (inside(x, y)) pieces.push({ points: WHOLE.map(([a, b]) => [x + a, y + b]), ways: [] });
        }
    }
    return pieces;
}

/** The pieces as they lie on a bent map (space/bend.js). A bank keeps its direction, which is for the light on it: the bend turns it only a little. */
export const bentPieces = (pieces, { to }) => pieces.map(({ points, ways }) => ({
    points: points.map((point) => to(...point)), ways: ways.map(([from, end, ...out]) => [to(...from), to(...end), ...out]),
}));
