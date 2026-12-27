// What a lantern of the 3D map is made of: outside an iron post with a lamp of glass and a little roof, in the hollow world a crooked staff with a lamp that hangs from it. Pure: numbers for the
// graphics card (view/solid/lanterns.js). In metres, z up, the way lies at positive x. A little larger than life, like everything the child shall find from up there.
import { shaded } from './furniture.js';

const IRON = [0.29, 0.31, 0.35], FOOT = [0.46, 0.46, 0.47], WOOD = [0.44, 0.33, 0.25];
/** What a corner belongs to: glass shines, a lid carries snow. */
export const PART = { plain: 0, glass: 1, lid: 2 };

/** Collects flat faces; every corner: x, y, z, the direction of its face, colour, part, and how far it is from the middle of the face to its edge (-1..1). */
function createShape() {
    const corners = [], indices = [];
    return {
        corners, indices,
        /** Four corners against the clock, seen from outside; the last one may be missing. */
        face(points, color, part = PART.plain) {
            const [a, b, c] = points, u = b.map((n, i) => n - a[i]), v = c.map((n, i) => n - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], long = Math.hypot(...n) || 1, first = corners.length / 11;
            points.forEach((point, i) => corners.push(...point, ...n.map((one) => one / long), ...color, part, i === 0 || i === 3 ? -1 : 1));
            indices.push(first, first + 1, first + 2);
            if (points.length > 3) indices.push(first, first + 2, first + 3);
        }
    };
}

/** A stretch of a post or of a lamp: from the ring below to the one above, each { at: its middle, r }; a ring without a radius is a tip. */
function stretch(shape, sides, low, high, color, part) {
    const ring = ({ at: [x, y, z], r }, i) => { const turn = ((i + 0.5) / sides) * Math.PI * 2; return [x + Math.cos(turn) * r, y + Math.sin(turn) * r, z]; };
    for (let i = 0; i < sides; i++) shape.face([ring(low, i), ring(low, i + 1), ring(high, i + 1), ...(high.r ? [ring(high, i)] : [])], color, part);
}
const upright = (x, ...steps) => steps.map(([z, r]) => ({ at: [x, 0, z], r }));

/** An iron post. */
function post() {
    const shape = createShape(), [a, b, c, d, e, f, g, h] = upright(0, [-0.6, 0.44], [0.5, 0.34], [0.55, 0.17], [4.5, 0.12], [4.72, 0.32], [5.62, 0.52], [6.12, 0.11], [6.45, 0]);
    stretch(shape, 6, a, b, FOOT);
    stretch(shape, 6, b, c, shaded(FOOT, 1.1), PART.lid);
    stretch(shape, 4, c, d, IRON);
    stretch(shape, 6, d, e, IRON);
    stretch(shape, 4, e, f, IRON, PART.glass);
    stretch(shape, 4, { ...f, r: 0.7 }, g, shaded(IRON, 1.15), PART.lid);
    stretch(shape, 4, g, h, IRON);
    return { ...shape, lamp: [0, 5.2] };
}

/** A staff that bends over the way. */
function staff() {
    const shape = createShape(), bend = [[0, -0.6, 0.2], [-0.08, 1.5, 0.17], [0.06, 3.2, 0.14], [0.42, 4.5, 0.12], [1.02, 5.0, 0.1], [1.5, 4.72, 0.08], [1.56, 4.4, 0.06]].map(([x, z, r]) => ({ at: [x, 0, z], r }));
    bend.slice(1).forEach((one, i) => {
        // each ring lies across the way the staff runs there
        const cross = (k) => { const [p, q] = [bend[Math.max(0, k - 1)], bend[Math.min(bend.length - 1, k + 1)]].map(({ at }) => at), long = Math.hypot(q[0] - p[0], q[2] - p[2]), { at, r } = bend[k]; return [0, 1, 2].map((n) => { const t = (n / 3) * Math.PI * 2, s = Math.cos(t) * r; return [at[0] + (s * (q[2] - p[2])) / long, Math.sin(t) * r, at[2] - (s * (q[0] - p[0])) / long]; }); };
        const low = cross(i), high = cross(i + 1);
        for (let n = 0; n < 3; n++) shape.face([low[n], low[(n + 1) % 3], high[(n + 1) % 3], high[n]], shaded(WOOD, 0.92 + 0.05 * (i % 3)));
    });
    const [a, b, c, d, e] = upright(1.56, [3.12, 0.14], [3.34, 0.36], [3.98, 0.42], [3.98, 0.56], [4.42, 0]);
    stretch(shape, 5, a, b, shaded(IRON, 0.9));
    stretch(shape, 5, b, c, IRON, PART.glass);
    stretch(shape, 5, d, e, shaded(WOOD, 1.1), PART.lid);
    return { ...shape, lamp: [1.56, 3.66] };
}

/** hollow: for the hollow world. -> { corners: eleven numbers each (createShape), indices, lamp: [towards the way, how high] where the light is } */
export const lanternForm = (hollow) => (hollow ? staff() : post());
