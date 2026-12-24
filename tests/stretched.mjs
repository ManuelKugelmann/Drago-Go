// How far a painting is pulled out of shape: by a field, or in the triangles of a net. For the tests of the dragons.

/** The two stretches of a little square that goes to the sides [a, b] and [c, d]: [the longer, the shorter one (below 0: turned over)] */
function sidesOf(a, b, c, d) {
    const det = a * d - b * c, sum = (a * a + b * b + c * c + d * d) / 2, root = Math.sqrt(Math.max(0, sum * sum - det * det)), long = Math.sqrt(sum + root);
    return [long, det / long];
}

/** field: ([x, y]) => [x, y]. places: where to look. -> [{ at, long, short }] */
export function stretchedAt(field, places, step = 1e-4) {
    return places.map(([x, y]) => {
        const [x0, y0] = field([x - step, y]), [x1, y1] = field([x + step, y]), [u0, v0] = field([x, y - step]), [u1, v1] = field([x, y + step]), by = 2 * step;
        const [long, short] = sidesOf((x1 - x0) / by, (y1 - y0) / by, (u1 - u0) / by, (v1 - v0) / by);
        return { at: [x, y], long, short };
    });
}

/** points: [x, y] each, row: where they went, x, y, x, y …; three: the triangles that count, [i, j, k] each. */
export function stretchedIn(points, row, three) {
    return three.map(([i, j, k]) => {
        const [[ax, ay], [bx, by], [cx, cy]] = [i, j, k].map((n) => points[n]), p = bx - ax, q = by - ay, r = cx - ax, s = cy - ay, area = p * s - q * r;
        const [ux, uy, vx, vy] = [row[2 * j] - row[2 * i], row[2 * j + 1] - row[2 * i + 1], row[2 * k] - row[2 * i], row[2 * k + 1] - row[2 * i + 1]];
        const [long, short] = sidesOf((ux * s - vx * q) / area, (uy * s - vy * q) / area, (vx * p - ux * r) / area, (vy * p - uy * r) / area);
        return { at: [(ax + bx + cx) / 3, (ay + by + cy) / 3], long, short };
    });
}

/** -> { bent: the longer side by the shorter one where that is worst, uneven: how many times as large as another a place is } */
export function worstOf(found) {
    const sizes = found.map(({ long, short }) => Math.sqrt(Math.max(1e-9, long * short)));
    return { bent: Math.max(...found.map(({ long, short }) => (short > 0 ? long / short : Infinity))), uneven: Math.max(...sizes) / Math.min(...sizes) };
}
