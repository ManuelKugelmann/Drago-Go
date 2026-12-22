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
