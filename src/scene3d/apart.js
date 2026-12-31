// Upright pictures and bodies must not cut through each other: a bush that a rock wall goes through shows its edge as a jagged line. Finds where they
// would, and a place near by where they do not. Pure.

const INSIDE = { most: 0.86, all: 0.97 }; // so much of the width of a picture is looked at: its corners are empty; all: where nothing at all of it may be cut
const FOOT = 0.1, HEAD = 0.92; // from so high up to so high: at its foot everything stands in something
const CUT = { most: 0.06, all: 0.01 }; // a line shorter than this share of the picture's height is no cut
const STEP = 0.1, ASIDE = 1.2, DEEPER = [0, -0.4, -0.8, -1.2, -1.6, -2, 0.4, 0.8]; // world units: so far it may be moved, to a side and along the way of the eye
const COST = { deeper: 0.5, outwards: 0.3 }; // a step along the way of the eye is seen less, and in the middle of the picture there is more room

/** Only the triangles of a body where its picture shows something. mesh: { positions, uvs }; solidAt(u, v) -> 0..1 */
export function solidOf({ positions, uvs }, solidAt) {
    const kept = [];
    for (let i = 0; i < positions.length / 9; i++) {
        const [u, v] = [0, 1].map((n) => (uvs[i * 6 + n] + uvs[i * 6 + 2 + n] + uvs[i * 6 + 4 + n]) / 3);
        if (solidAt(u, v) > 0.5) for (let n = 0; n < 9; n++) kept.push(positions[i * 9 + n]);
    }
    return kept;
}

/** -> line pieces [x0, y0, x1, y1] where a body goes through the depth z. positions: three numbers a corner, three corners a triangle */
export function cutAt(positions, z) {
    const lines = [];
    for (let i = 0; i < positions.length; i += 9) {
        const [a, b, c] = [positions[i + 2] - z, positions[i + 5] - z, positions[i + 8] - z];
        if ((a > 0) === (b > 0) && (b > 0) === (c > 0)) continue;
        const ends = [];
        for (const [p, q, from, to] of [[0, 3, a, b], [3, 6, b, c], [6, 0, c, a]]) {
            if ((from > 0) === (to > 0)) continue;
            const t = from / (from - to);
            ends.push(positions[i + p] + (positions[i + q] - positions[i + p]) * t, positions[i + p + 1] + (positions[i + q + 1] - positions[i + p + 1]) * t);
        }
        lines.push(ends);
    }
    return lines;
}

/** How much of these lines lies in a picture whose foot is at x, y = 0: their length */
export function cutLength(lines, { x, width, height, whole = false }) {
    const inside = INSIDE[whole ? 'all' : 'most'], box = [[x - (width * inside) / 2, x + (width * inside) / 2], [height * FOOT, height * HEAD]];
    let sum = 0;
    for (const [x0, y0, x1, y1] of lines) {
        let from = 0, to = 1;
        for (const [start, way, [least, most]] of [[x0, x1 - x0, box[0]], [y0, y1 - y0, box[1]]]) {
            if (!way) { if (start < least || start > most) to = -1; continue; }
            const [p, q] = [(least - start) / way, (most - start) / way];
            from = Math.max(from, Math.min(p, q));
            to = Math.min(to, Math.max(p, q));
        }
        if (to > from) sum += (to - from) * Math.hypot(x1 - x0, y1 - y0);
    }
    return sum;
}

/** Where a picture stands without a body going through it, as near to its own place as can be. card: { x, z, width, height, whole: nothing at all of it may be cut }; -> { x, z }, null where there is no such place near by */
export function standApart(positions, card) {
    const inward = card.x > 0 ? -1 : 1, places = [];
    for (const deeper of DEEPER) for (let n = 0; n <= ASIDE / STEP; n++) for (const way of n ? [inward, -inward] : [inward]) {
        places.push({ x: card.x + way * n * STEP, z: card.z + deeper, cost: Math.hypot(n * STEP, deeper * COST.deeper) + (way === inward ? 0 : COST.outwards) });
    }
    const lines = new Map(), linesAt = (z) => { if (!lines.has(z)) lines.set(z, cutAt(positions, z)); return lines.get(z); };
    const free = places.sort((a, b) => a.cost - b.cost).find(({ x, z }) => cutLength(linesAt(z), { ...card, x }) <= CUT[card.whole ? 'all' : 'most'] * card.height);
    return free ? { x: free.x, z: free.z } : null;
}
