// Shapes for a land that is made up: round blots, winding lines, soft hills. In metres, x east, y north. Always the same for the same number. Pure.

/** 0..1 for whole numbers. */
export function chance(...numbers) {
    let a = 0x9e3779b9;
    for (const n of numbers) { a = Math.imul(a ^ (n | 0), 0x85ebca6b); a ^= a >>> 13; a = Math.imul(a, 0xc2b2ae35); a ^= a >>> 16; }
    return (a >>> 0) / 4294967296;
}
const soft = (t) => t * t * (3 - 2 * t);
export const between = (from, to, at) => soft(Math.min(1, Math.max(0, (at - from) / (to - from))));

/** Soft hills between -1 and 1, one every so many metres. Slopes of any direction, and every sheet of them turned another way: else they lie in rows, one dark side behind the other. */
export function hills(x, y, metres, seed) {
    const c = Math.cos(seed * 2.4), s = Math.sin(seed * 2.4), px = (x * c - y * s) / metres, py = (x * s + y * c) / metres, ix = Math.floor(px), iy = Math.floor(py), fx = soft(px - ix), fy = soft(py - iy);
    const at = (i, j) => { const turn = chance(ix + i, iy + j, seed) * 2 * Math.PI; return 1.6 * (Math.cos(turn) * (px - ix - i) + Math.sin(turn) * (py - iy - j)); };
    return (at(0, 0) * (1 - fx) + at(1, 0) * fx) * (1 - fy) + (at(0, 1) * (1 - fx) + at(1, 1) * fx) * fy;
}

/** How far the rim of a blot is from its middle in this direction. rough: 0 is a circle */
export function rimOf({ r, rough = 0.2, seed = 1 }, turn) {
    let share = 1;
    for (let k = 2; k <= 6; k++) share += (rough / k) * 2 * (chance(seed, k) - 0.2) * Math.sin(k * turn + 6.283 * chance(seed, k, 7));
    return r * share;
}
/** A round blot { x, y, r, rough, seed } -> its outline, against the clock */
export const blot = (one, corners = Math.max(18, Math.round(one.r / 9)), more = 0) => Array.from({ length: corners }, (_, i) => {
    const turn = (i / corners) * 2 * Math.PI, far = rimOf(one, turn) + more;
    return [one.x + Math.cos(turn) * far, one.y + Math.sin(turn) * far];
});
/** So many metres a point lies outside a blot; less than 0: inside. */
export const outside = (one, x, y) => Math.hypot(x - one.x, y - one.y) - rimOf(one, Math.atan2(y - one.y, x - one.x));

/** A line that runs softly through the points and winds a little. every: metres from point to point. sway: so far it swings aside */
export function winding(points, { every = 14, sway = 5, seed = 1, closed = false } = {}) {
    const out = [], n = points.length, at = (i) => (closed ? points[(i + n) % n] : points[Math.min(n - 1, Math.max(0, i))]);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
        const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], steps = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / every));
        for (let k = 0; k < steps; k++) {
            const t = k / steps, on = [0, 1].map((v) => 0.5 * (2 * b[v] + (c[v] - a[v]) * t + (2 * a[v] - 5 * b[v] + 4 * c[v] - d[v]) * t * t + (3 * b[v] - a[v] - 3 * c[v] + d[v]) * t ** 3));
            // where lines meet nothing is moved
            const free = k === 0 ? 0 : Math.sin(Math.PI * t);
            out.push([on[0] + sway * free * hills(on[0], on[1], 60, seed), on[1] + sway * free * hills(on[0], on[1], 60, seed + 50)]);
        }
    }
    out.push(closed ? out[0] : points[n - 1]);
    return out;
}

/** Where two lines cross: [{ at: metres along the first one, x, y }] */
export function crossings(line, other) {
    const found = [];
    let gone = 0;
    for (let i = 1; i < line.length; i++) {
        const [ax, ay] = line[i - 1], dx = line[i][0] - ax, dy = line[i][1] - ay, long = Math.hypot(dx, dy);
        for (let j = 1; j < other.length; j++) {
            const [cx, cy] = other[j - 1], ex = other[j][0] - cx, ey = other[j][1] - cy, by = dx * ey - dy * ex;
            if (!by) continue;
            const t = ((cx - ax) * ey - (cy - ay) * ex) / by, u = ((cx - ax) * dy - (cy - ay) * dx) / by;
            if (t >= 0 && t < 1 && u >= 0 && u < 1) found.push({ at: gone + t * long, x: ax + dx * t, y: ay + dy * t });
        }
        gone += long;
    }
    return found;
}
export const lengthOf = (line) => line.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0), 0);
/** The stretch of a line from one place along it to another, metres. */
export function stretch(line, from, to) {
    const out = [];
    let gone = 0;
    for (let i = 1; i < line.length; i++) {
        const [ax, ay] = line[i - 1], [bx, by] = line[i], long = Math.hypot(bx - ax, by - ay), at = (metres) => [ax + ((bx - ax) * (metres - gone)) / long, ay + ((by - ay) * (metres - gone)) / long];
        if (gone + long > from && gone < to) {
            if (!out.length) out.push(gone >= from ? line[i - 1] : at(from));
            out.push(gone + long <= to ? line[i] : at(to));
        }
        gone += long;
    }
    return out;
}
/** Places along a line, every so many metres: [{ x, y, turn: the direction there }] */
export function along(line, every, from = every / 2) {
    const out = [], long = lengthOf(line);
    for (let at = from; at < long - 1; at += every) { const [[ax, ay], [bx, by]] = stretch(line, at, at + 1); out.push({ x: ax, y: ay, turn: Math.atan2(by - ay, bx - ax) }); }
    return out;
}
/** A box so long along `turn` and so deep, its middle at x, y. against the clock */
export function box(x, y, long, deep, turn) {
    const c = Math.cos(turn), s = Math.sin(turn);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + (a * long * c - b * deep * s) / 2, y + (a * long * s + b * deep * c) / 2]);
}
export function awayFromLine(x, y, line) {
    let best = Infinity;
    for (let i = 1; i < line.length; i++) {
        const [ax, ay] = line[i - 1], dx = line[i][0] - ax, dy = line[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        best = Math.min(best, Math.hypot(ax + t * dx - x, ay + t * dy - y));
    }
    return best;
}
