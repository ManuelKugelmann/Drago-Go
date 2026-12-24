// How much room is left between two solids (solids.js): more than 0 they are apart by that much, less than 0 one is in the other. Pure.
// Exact where they are apart; where they overlap the number says about how deep, which is enough to find the way out.
import { turned } from './solids.js';

const minus = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const along = (from, way, t) => [from[0] + way[0] * t, from[1] + way[1] * t, from[2] + way[2] * t];
const within = (t) => Math.max(0, Math.min(1, t));
const TINY = 1e-12;

// The line in the middle of a round solid, and how thick it is round that line.
const core = (solid) => (solid.kind === 'ball' ? [solid.at, solid.at] : [solid.from, solid.to]);

/** The least distance between two pieces of a line (a point is a piece of no length). */
export function linesApart(p1, q1, p2, q2) {
    const d1 = minus(q1, p1), d2 = minus(q2, p2), r = minus(p1, p2);
    const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r), c = dot(d1, r), b = dot(d1, d2);
    let s = 0, t = 0;
    if (a > TINY && e > TINY) {
        const flat = a * e - b * b;
        s = flat > TINY ? within((b * f - c * e) / flat) : 0;
        t = (b * s + f) / e;
        if (t < 0) { t = 0; s = within(-c / a); } else if (t > 1) { t = 1; s = within((b - c) / a); }
    } else if (a > TINY) s = within(-c / a);
    else if (e > TINY) t = within(f / e);
    return Math.hypot(...minus(along(p1, d1, s), along(p2, d2, t)));
}

// A point as the box sees it, and how far it is from the box: less than 0 inside.
const seenBy = (box, point) => turned(minus(point, box.at), -box.turn);
function boxToPoint(box, point) {
    const q = seenBy(box, point).map((value, i) => Math.abs(value) - box.half[i]);
    return Math.hypot(...q.map((value) => Math.max(0, value))) + Math.min(0, Math.max(...q));
}

// Along a line that distance has one lowest place (a box has no dents), so it is found by closing in on it.
const GOLD = (Math.sqrt(5) - 1) / 2, CLOSE_IN = 40;
function boxToLine(box, from, to) {
    const way = minus(to, from), far = (t) => boxToPoint(box, along(from, way, t));
    let low = 0, high = 1, a = high - GOLD * (high - low), b = low + GOLD * (high - low), atA = far(a), atB = far(b);
    for (let n = 0; n < CLOSE_IN; n++) {
        if (atA < atB) { high = b; b = a; atB = atA; a = high - GOLD * (high - low); atA = far(a); } else { low = a; a = b; atA = atB; b = low + GOLD * (high - low); atB = far(b); }
    }
    return Math.min(atA, atB, far(0), far(1));
}

// Two boxes, both upright: seen from above they are two rectangles, and from the side two heights.
const cornersOf = (box) => [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const [px, , pz] = turned([x * box.half[0], 0, z * box.half[2]], box.turn); return [box.at[0] + px, 0, box.at[2] + pz]; });
function boxToBox(a, b) {
    const up = Math.max(a.at[1] - a.half[1] - (b.at[1] + b.half[1]), b.at[1] - b.half[1] - (a.at[1] + a.half[1]));
    const ours = cornersOf(a), theirs = cornersOf(b);
    // along the four directions of their sides: where the shadows of both do not touch, they are apart
    let over = -Infinity;
    for (const turn of [a.turn, a.turn + Math.PI / 2, b.turn, b.turn + Math.PI / 2]) {
        const axis = [Math.cos(turn), 0, Math.sin(turn)], [one, other] = [ours, theirs].map((all) => all.map((corner) => dot(corner, axis)));
        over = Math.max(over, Math.min(...one) - Math.max(...other), Math.min(...other) - Math.max(...one));
    }
    let flat = over;
    if (over > 0) {
        flat = Infinity;
        for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) flat = Math.min(flat, linesApart(ours[i], ours[(i + 1) % 4], theirs[j], theirs[(j + 1) % 4]));
    }
    return flat > 0 && up > 0 ? Math.hypot(flat, up) : Math.max(flat, up);
}

// What of a solid reaches farthest behind a plane: the ends of its middle line, or its corners.
function halfTo(plane, solid) {
    const far = (point) => dot(minus(point, plane.at), plane.normal);
    if (solid.kind === 'half') return -Infinity; // two of them always meet somewhere, or never matter
    if (solid.kind !== 'box') return Math.min(...core(solid).map(far)) - solid.radius;
    const corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => turned([x * solid.half[0], y * solid.half[1], z * solid.half[2]], solid.turn).map((value, i) => value + solid.at[i]))));
    return Math.min(...corners.map(far));
}

/** The room between two solids. */
export function gap(a, b) {
    if (a.kind === 'half') return halfTo(a, b);
    if (b.kind === 'half') return halfTo(b, a);
    if (a.kind === 'box' && b.kind === 'box') return boxToBox(a, b);
    if (a.kind === 'box') return boxToLine(a, ...core(b)) - b.radius;
    if (b.kind === 'box') return boxToLine(b, ...core(a)) - a.radius;
    return linesApart(...core(a), ...core(b)) - a.radius - b.radius;
}

/** The least room between any solid of one list and any of the other; Infinity where one list is empty. */
export function gapBetween(ours, theirs) {
    let least = Infinity;
    for (const one of ours) for (const other of theirs) least = Math.min(least, gap(one, other));
    return least;
}

// A ball round a solid that holds all of it; none round the room behind a plane.
function ballRound(solid) {
    if (solid.kind === 'ball') return solid;
    if (solid.kind === 'box') return { at: solid.at, radius: Math.hypot(...solid.half) };
    if (solid.kind === 'rod') return { at: along(solid.from, minus(solid.to, solid.from), 0.5), radius: Math.hypot(...minus(solid.to, solid.from)) / 2 + solid.radius };
    return null;
}

/** How far a body reaches from its own foot point, seen from above. */
export const reachOf = (body) => Math.max(0, ...body.map(ballRound).map((round) => (round ? Math.hypot(round.at[0], round.at[2]) + round.radius : 0)));

/** Those of the solids that can be nearer than `far` to the upright line through `at`: all others need not be asked. */
export const nearby = (solids, at, far) => solids.filter((solid) => { const round = ballRound(solid); return !round || Math.hypot(round.at[0] - at[0], round.at[2] - at[2]) - round.radius <= far; });

/** How far a point is from a solid: less than 0 inside it. */
export const distance = (solid, point) => gap(solid, { kind: 'ball', at: point, radius: 0 });
