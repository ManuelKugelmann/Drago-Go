// One or two chimneys beside the ridge of a sloped roof. Pure.
import { shade } from './light.js';
import { SURFACE } from './surfaces.js';

/** Metres: half as wide, so high over the ridge, so far down into the roof, and so far beside the ridge; the slab on top reaches out a little. */
const SIDE = 0.42, OVER = 1.15, INTO = 1.6, BESIDE = 0.9, SLAB = { out: 0.14, high: 0.2 };
/** A shorter ridge has none, one from this length on may have two. */
const RIDGE = { least: 3, two: 14 };
const STONES = [[0.84, 0.46, 0.34], [0.97, 0.91, 0.80], [0.84, 0.74, 0.62]], CAP = [0.64, 0.56, 0.49];
/** Towards the roof it is darker. */
const FOOT = 0.72;

/** The longest level line at the very top of a roof: [a, b], or null. */
function ridgeOf(triangles) {
    let best = null, most = RIDGE.least, top = 0;
    for (const { points } of triangles) for (const p of points) top = Math.max(top, p[2]);
    for (const { kind, points } of triangles) {
        if (kind !== 'slope') continue;
        points.forEach((a, i) => {
            const b = points[(i + 1) % 3], long = Math.hypot(b[0] - a[0], b[1] - a[1]);
            if (Math.min(a[2], b[2]) > top - 0.05 && long > most) { most = long; best = [a, b]; }
        });
    }
    return best;
}

/** An upright box, open below; along: the direction of two of its sides. foot: how bright it is at its lower edge. lid: whether it has one. */
function box(builder, [x, y], along, half, low, high, color, { foot = 1, lid = true } = {}) {
    const [ax, ay] = along, corner = (s, t) => [x + (ax * s - ay * t) * half, y + (ay * s + ax * t) * half], ring = [corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1)];
    ring.forEach((a, i) => {
        const b = ring[(i + 1) % 4], light = shade((b[1] - a[1]) / (2 * half), (a[0] - b[0]) / (2 * half), 0), first = builder.count, paint = color.map((part) => part * light);
        builder.vertex(a[0], a[1], low, 0, low, ...paint.map((part) => part * foot));
        builder.vertex(b[0], b[1], low, 2 * half, low, ...paint.map((part) => part * foot));
        builder.vertex(b[0], b[1], high, 2 * half, high, ...paint);
        builder.vertex(a[0], a[1], high, 0, high, ...paint);
        builder.triangle(first, first + 1, first + 2);
        builder.triangle(first, first + 2, first + 3);
    });
    if (!lid) return;
    const first = builder.count, light = shade(0, 0, 1);
    for (const p of ring) builder.vertex(p[0], p[1], high, p[0], p[1], ...color.map((part) => part * light));
    builder.triangle(first, first + 1, first + 2);
    builder.triangle(first, first + 2, first + 3);
}

/** roof: { triangles, lid } of a house (house.js); pick: its number. Two houses in five have none. */
export function addChimneys(builder, { triangles, lid }, pick) {
    const ridge = pick % 5 > 1 ? ridgeOf(triangles) : null;
    if (!ridge) return;
    const [a, b] = ridge, long = Math.hypot(b[0] - a[0], b[1] - a[1]), along = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], top = lid + a[2];
    const places = long > RIDGE.two && (pick >>> 4) % 2 ? [0.2, 0.74] : [[0.24, 0.7, 0.5][(pick >>> 6) % 3]], side = (pick >>> 9) % 2 ? BESIDE : -BESIDE;
    for (const share of places) {
        const at = [a[0] + along[0] * long * share - along[1] * side, a[1] + along[1] * long * share + along[0] * side];
        builder.paint(SURFACE.plain);
        box(builder, at, along, SIDE, top - INTO, top + OVER, STONES[(pick >>> 12) % STONES.length], { foot: FOOT, lid: false });
        builder.paint(SURFACE.lid);
        box(builder, at, along, SIDE + SLAB.out, top + OVER, top + OVER + SLAB.high, CAP);
    }
}
