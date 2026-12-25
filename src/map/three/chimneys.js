// One or two chimneys beside the ridge of a sloped roof. Pure.
import { box, placeAt } from './box.js';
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

/** roof: { triangles, lid } of a house (house.js); pick: its number. Two houses in five have none. */
export function addChimneys(builder, { triangles, lid }, pick) {
    const ridge = pick % 5 > 1 ? ridgeOf(triangles) : null;
    if (!ridge) return;
    const [a, b] = ridge, long = Math.hypot(b[0] - a[0], b[1] - a[1]), along = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], top = lid + a[2];
    const places = long > RIDGE.two && (pick >>> 4) % 2 ? [0.2, 0.74] : [[0.24, 0.7, 0.5][(pick >>> 6) % 3]], side = (pick >>> 9) % 2 ? BESIDE : -BESIDE;
    for (const share of places) {
        const at = [a[0] + along[0] * long * share - along[1] * side, a[1] + along[1] * long * share + along[0] * side];
        const place = placeAt(at, along), square = (half) => [-half, -half, half, half];
        builder.paint(SURFACE.plain);
        box(builder, place, square(SIDE), top - INTO, top + OVER, STONES[(pick >>> 12) % STONES.length], { foot: FOOT, lid: false });
        builder.paint(SURFACE.lid);
        box(builder, place, square(SIDE + SLAB.out), top + OVER, top + OVER + SLAB.high, CAP);
    }
}
