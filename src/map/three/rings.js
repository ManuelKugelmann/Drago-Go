// Small helpers for outlines and lines given as [[x, y], …] in metres. Pure.

/** Points closer than this (1 cm) count as one. */
const SAME = 0.01;

const apart = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) >= SAME;

/** The line without points that repeat the one before. -> a new list of the same points */
export function distinct(line) {
    const points = [];
    for (const p of line) {
        if (!points.length || apart(points.at(-1), p)) points.push(p);
    }
    return points;
}

/** An outline without repeated points and without the closing point that repeats the first. */
export function tidy(ring) {
    const points = distinct(ring);
    if (points.length > 1 && !apart(points[0], points.at(-1))) points.pop();
    return points;
}

/** Twice-halved shoelace: positive when the outline runs anticlockwise (x east, y north). */
export function signedArea(points) {
    let sum = 0;
    for (let i = 0; i < points.length; i++) {
        const p = points[i], q = points[(i + 1) % points.length];
        sum += p[0] * q[1] - q[0] * p[1];
    }
    return sum / 2;
}

/** The outline running the asked way round. -> the same list, or a turned copy */
export function wound(points, anticlockwise) {
    return (signedArea(points) > 0) === anticlockwise ? points : points.slice().reverse();
}

/** No corner moves further out than so many times the width. */
const SHARP = 2;

/** An anticlockwise outline without repeated points, its walls moved outwards by so many metres. by: a number (below 0: inwards), or one per wall (corner i to i + 1). -> as many corners */
export function widened(points, by) {
    const wide = (i) => (typeof by === 'number' ? by : by[i]), out = points.map((a, i) => {
        const b = points[(i + 1) % points.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        return [(b[1] - a[1]) / long, (a[0] - b[0]) / long];
    });
    return points.map(([x, y], i) => {
        const before = (i + points.length - 1) % points.length, [ax, ay] = out[before], [bx, by_] = out[i], turn = ax * by_ - ay * bx;
        // two walls almost in line: straight out
        if (Math.abs(turn) < 0.05) { const d = Math.max(wide(before), wide(i)); return [x + ((ax + bx) / 2) * d, y + ((ay + by_) / 2) * d]; }
        const mx = (wide(before) * by_ - wide(i) * ay) / turn, my = (wide(i) * ax - wide(before) * bx) / turn;
        const far = Math.hypot(mx, my), most = SHARP * Math.max(Math.abs(wide(before)), Math.abs(wide(i))), part = far > most ? most / far : 1;
        return [x + mx * part, y + my * part];
    });
}

/** The middle of the box around the outline. */
export const middle = (ring) => [0, 1].map((k) => (Math.min(...ring.map((p) => p[k])) + Math.max(...ring.map((p) => p[k]))) / 2);

/** Whether (x, y) lies inside the outline. */
export function inside(x, y, points) {
    let within = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i], [xj, yj] = points[j];
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) within = !within;
    }
    return within;
}

/** The direction of the longest side: what lies on a flat roof or stands on a square follows it. */
export function longest(outline) {
    let best = [1, 0], most = 0;
    outline.forEach(([x, y], i) => {
        const [nx, ny] = outline[(i + 1) % outline.length], long = Math.hypot(nx - x, ny - y);
        if (long > most) { most = long; best = [(nx - x) / long, (ny - y) / long]; }
    });
    return best;
}
