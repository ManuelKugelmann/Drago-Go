// Hair, fins and leaves on a head keep clear of its horns: what would go through one is laid round it, as hair does. Pure.
// horns: each as its middle line with how thick it is there: [{ at: [x, y, z], wide }]
import { unit } from './parts.js';

const CLEAR = 0.006, GRAZES = 0.012, PLACES = [1 / 3, 2 / 3, 1]; // so far from a horn a card stays, once it has gone deeper into one than that: heights; places looked at from one row of a card to the next
const SPARE = 0.001, TRIES = 8, SHORTER = 0.72, LEAST = 0.2, ASIDE = 0.4; // so much more than it has to a row goes aside, heights, and how often until it is clear; after that the whole card is made so much shorter, again and again, down to that; ASIDE: one that comes straight at a horn goes round it, one that lies along it away from it
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mid = (row) => row[0].map((_, n) => row.reduce((sum, point) => sum + point[n], 0) / row.length);

/** The middle line of a tube of parts.js. at: its corners, ring: so many of them are round it */
export function coreOf(at, ring) {
    const line = [];
    for (let i = 0; i < at.length; i += ring * 3) {
        const around = Array.from({ length: ring }, (_, k) => [...at.slice(i + k * 3, i + k * 3 + 3)]), middle = mid(around);
        line.push({ at: middle, wide: Math.max(...around.map((point) => Math.hypot(...add(point, middle, -1)))) });
    }
    return line;
}

/** Where a point is deepest in a horn -> { deep, out: the shortest way out, axis: along the horn there } or null */
export function within([x, y, z], horns, clear = 0) {
    let deepest = 0, best = null;
    for (const line of horns) for (let i = 1; i < line.length; i++) {
        const { at: [a, b, c], wide: from } = line[i - 1], { at: [d, e, f], wide: to } = line[i], p = d - a, q = e - b, r = f - c;
        const t = Math.min(1, Math.max(0, ((x - a) * p + (y - b) * q + (z - c) * r) / (p * p + q * q + r * r || 1))), u = x - a - p * t, v = y - b - q * t, w = z - c - r * t, thick = from + (to - from) * t + clear;
        if (thick <= 0 || u * u + v * v + w * w > thick * thick * 1.0001) continue; // most are far outside: no root for them
        const off = Math.hypot(u, v, w), deep = thick - off;
        if (deep > deepest) { deepest = deep; best = [off ? [u / off, v / off, w / off] : [0, 0, 1], [p, q, r]]; }
    }
    return best && { deep: deepest, out: best[0], axis: unit(best[1]) };
}
const deepestOf = (points, horns) => points.map((point) => within(point, horns, CLEAR)).reduce((most, one) => (one && !(most?.deep >= one.deep) ? one : most), null);

/** One card with its rows from the root to the tip, or null while it is still in a horn. rows: [[point of each column]] */
function round(rows, horns) {
    const laid = [rows[0]];
    let gone = [0, 0, 0]; // so far aside it is by now
    for (let j = 1; j < rows.length; j++) {
        const before = laid[j - 1], from = mid(before), long = Math.hypot(...add(mid(rows[j]), mid(rows[j - 1]), -1));
        let row = rows[j].map((point) => add(point, gone));
        for (let tries = 0; ; tries++) {
            const [near, share] = PLACES.map((t) => [deepestOf(row.map((point, i) => add(before[i], add(point, before[i], -1), t)), horns), t]).reduce((most, one) => ((one[0]?.deep ?? 0) > (most[0]?.deep ?? 0) ? one : most));
            if (!near) break;
            if (tries === TRIES) return null;
            const here = mid(row), way = unit(add(here, from, -1)), beside = cross(near.axis, way), side = dot(near.out, unit(beside)), much = (near.deep + SPARE) / share, moved = Math.hypot(...beside) < ASIDE ? add(here, near.out, much) : add(here, unit(beside), much / (side < 0 ? Math.min(side, -ASIDE) : Math.max(side, ASIDE)));
            const aside = add(add(from, unit(add(moved, from, -1)), long), here, -1); // it stays as long as it is
            row = row.map((point) => add(point, aside));
            gone = add(gone, aside);
        }
        laid.push(row);
    }
    return laid;
}

/** Whether a card goes through a horn, and does not only touch it. */
const crosses = (rows, horns) => rows.some((row, j) => row.some((point, i) => (j ? PLACES : [1]).some((share) => (within(j ? add(rows[j - 1][i], add(point, rows[j - 1][i], -1), share) : point, horns)?.deep ?? 0) > GRAZES)));

/** at: the corners of one card, row after row from its root, in place; columns: so many in a row; joined: each side of it is one of its neighbour, too, and is laid by itself */
export function parted(at, columns, horns, joined = false) {
    if (!horns.length) return;
    const all = Array.from({ length: at.length / 3 / columns }, (_, j) => Array.from({ length: columns }, (_, i) => [...at.subarray((j * columns + i) * 3, (j * columns + i) * 3 + 3)]));
    for (const side of joined ? all[0].map((_, i) => i) : [null]) {
        let rows = side === null ? all : all.map((row) => [row[side]]);
        if (!crosses(rows, horns)) continue; // most are far from any
        for (let tries = 0; tries < TRIES; tries++) { // it comes out of the skin beside the horn
            const near = deepestOf(rows[0], horns);
            if (!near) break;
            rows = rows.map((row) => row.map((point) => add(point, near.out, near.deep)));
        }
        const base = mid(rows[0]);
        let laid = null;
        for (let small = 1; !laid && small > LEAST; small *= SHORTER) laid = round(rows.map((row) => row.map((point) => add(base, add(point, base, -1), small))), horns);
        (laid ?? rows.map((row) => row.map(() => base))) // no room for it between two horns: it is not there
            .forEach((row, j) => row.forEach((point, i) => at.set(point, (j * columns + (side ?? i)) * 3)));
    }
}
