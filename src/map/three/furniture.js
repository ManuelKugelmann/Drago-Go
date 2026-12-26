// Wooden and planted things that stand on flat roofs and on squares: decks of planks, arbours of beams, planters, a hut over stairs, skylights. Pure.
// Each is at its place (box.js, placeAt) and stands on the height z; roof: { lid, along, surface, color } of the roof it throws its shadow on, null: on the ground, where shadows.js lays it.
// vines: a list for the painted leaves, which belong to another mesh (houses.js, edging).
import { box, slab } from './box.js';
import { GABLE } from './marks.js';
import { shade } from './light.js';
import { shadowWay } from './shadows.js';
import { SURFACE } from './surfaces.js';

/** Half the side of the room a thing takes, in metres. */
export const HALF = 2.5;
/** What a thing shades is so much darker, and lies so far above the roof. */
const SHADED = 0.7, ABOVE = 0.05;
export const WOODS = [[0.62, 0.45, 0.30], [0.55, 0.41, 0.29], [0.67, 0.52, 0.37]], LEAVES = [[0.40, 0.52, 0.25], [0.46, 0.56, 0.28], [0.34, 0.47, 0.27]];
const DARK = [0.33, 0.24, 0.17], PANE = [0.62, 0.74, 0.77], FRAME = [0.86, 0.82, 0.72];

export const shaded = (color, by) => color.map((part) => part * by);
/** Numbers from 0 to 1, always the same for the same number of a house or a place. */
export function rolls(seed) {
    let state = (seed ^ 0x9e3779b9) >>> 0;
    return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return (state >>> 8) / 2 ** 24; };
}

/** The shadow of a box of this outline and height on the roof, painted as the roof itself, only darker. */
function cast(builder, place, [u0, v0, u1, v1], from, to, roof) {
    if (!roof) return;
    const { lid, along: [ax, ay], surface, color } = roof;
    const light = shade(0, 0, 1) * SHADED, dark = color.map((part) => part * light), [wx, wy] = shadowWay(), corners = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => place(u, v));
    const at = (height) => corners.map(([x, y]) => [x + wx * height, y + wy * height]), near = at(from), far = at(to), z = lid + ABOVE;
    builder.paint(surface);
    for (const piece of [near, far, ...near.map((p, i) => [p, near[(i + 1) % 4], far[(i + 1) % 4], far[i]])]) {
        const [a, b, c] = piece, turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), first = builder.count;
        if (Math.abs(turn) < 1e-6) continue;
        for (const [x, y] of turn > 0 ? piece : [...piece].reverse()) builder.vertex(x, y, z, x * ax + y * ay, y * ax - x * ay, ...dark);
        builder.triangle(first, first + 1, first + 2);
        builder.triangle(first, first + 2, first + 3);
    }
    builder.paint(SURFACE.plain);
}

/** Green in a box or on beams, as it is seen from far away and on a slow device: the leaves are painted ones, laid over it by `vines`. */
const thicket = (builder, place, rect, low, high, color) => box(builder, place, rect, low, high, shaded(color, 0.8), { foot: 0.6, narrow: Math.min(rect[2] - rect[0], rect[3] - rect[1]) * 0.2 });

/**
 * Painted leaves for the strips of the houses (edge-strips.js), thick along the one rim, ragged at the other. vines: the list they go to, or null; thick, ragged: [[u, v, z], [u, v, z]], both rims from
 * the same side; at: which part of the painting; light: how bright.
 */
function leaves(vines, place, thick, ragged, at, light = 1.1) {
    const point = ([u, v, z]) => [...place(u, v), z], [a, b] = thick;
    vines?.push({ upper: ragged.map(point), lower: thick.map(point), long: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), at, light });
}

/** Planks side by side on a dark frame, some lighter, some darker. */
export function deck(builder, place, z, roll, wood, roof) {
    const wide = HALF, deep = HALF, planks = 9, step = (deep * 2) / planks;
    cast(builder, place, [-wide, -deep, wide, deep], 0, 0.6, roof);
    box(builder, place, [-wide, -deep, wide, deep], z - 0.1, z + 0.2, DARK);
    for (let i = 0; i < planks; i++) slab(builder, place, [-wide + 0.06, -deep + i * step + 0.05, wide - 0.06, -deep + (i + 1) * step - 0.05], z + 0.22, shaded(wood, 0.9 + roll() * 0.24));
}

/** Four posts, two beams on them and laths across that stick out; something green has climbed up at one corner and hangs over the edge. */
export function arbour(builder, place, z, roll, wood, roof, vines) {
    const u = HALF - 0.35, v = HALF - 0.5, top = z + 2.5, over = top + 0.44;
    cast(builder, place, [-u - 0.3, -v - 0.4, u + 0.3, v + 0.4], 2.2, 2.7, roof);
    deck(builder, place, z, roll, wood, roof);
    for (const [pu, pv] of [[-u, -v], [u, -v], [u, v], [-u, v]]) box(builder, place, [pu - 0.1, pv - 0.1, pu + 0.1, pv + 0.1], z + 0.2, top, wood, { foot: 0.75, lid: false });
    for (const pv of [-v, v]) box(builder, place, [-u - 0.5, pv - 0.1, u + 0.5, pv + 0.1], top, top + 0.22, shaded(wood, 0.95));
    for (let i = 0; i < 5; i++) {
        const at = -u + (i / 4) * u * 2;
        box(builder, place, [at - 0.09, -v - 0.6, at + 0.09, v + 0.6], top + 0.22, top + 0.4, shaded(wood, 1 + roll() * 0.12));
    }
    const leaf = LEAVES[Math.floor(roll() * LEAVES.length)], far = 0.4 + roll() * 1.4, deep = 0.2 + roll() * 0.9, at = Math.floor(roll() * 8) * 2.7, side = [-u - 0.55, far], front = -v - 0.62;
    thicket(builder, place, [side[0] + 0.15, front + 0.1, far - 0.7, deep - 0.8], top + 0.3, over, leaf);
    leaves(vines, place, [[side[0], front, over + 0.03], [far, front, over + 0.03]], [[side[0], deep, over + 0.05], [far, deep, over + 0.05]], at, 1.3);
    leaves(vines, place, [[side[0], front, over], [far, front, over]], [[side[0], front - 0.05, over - 1.15], [far, front - 0.05, over - 1.15]], at + 6);
    leaves(vines, place, [[side[0], deep, over], [side[0], front, over]], [[side[0] - 0.05, deep, over - 1], [side[0] - 0.05, front, over - 1]], at + 11, 1);
    for (const [from, to] of [[[-u - 0.6, -v - 0.12], [-u + 0.6, -v - 0.12]], [[-u - 0.12, -v + 0.6], [-u - 0.12, -v - 0.6]]]) leaves(vines, place, [[...from, z + 0.2], [...to, z + 0.2]], [[...from, top], [...to, top]], at + 15);
}

/** Long boxes of wood with something growing in them. */
export function planters(builder, place, z, roll, wood, roof, vines) {
    for (const v of [-1.3, 0.9]) {
        const long = 1.4 + roll() * 0.9, leaf = LEAVES[Math.floor(roll() * LEAVES.length)], at = Math.floor(roll() * 8) * 2.7, high = z + 1.2 + roll() * 0.4;
        cast(builder, place, [-long, v - 0.4, long, v + 0.4], 0, 1, roof);
        box(builder, place, [-long, v - 0.4, long, v + 0.4], z, z + 0.55, wood, { foot: 0.75 });
        thicket(builder, place, [-long + 0.08, v - 0.3, long - 0.08, v + 0.3], z + 0.5, z + 0.8, leaf);
        [-0.42, 0, 0.42].forEach((off, i) => leaves(vines, place, [[-long, v + off * 0.7, z + 0.45], [long, v + off * 0.7, z + 0.45]], [[-long, v + off, high], [long, v + off, high]], at + i * 5, 1 + i * 0.1));
    }
}

/** The hut over the stairs, with a door and a roof of boards that slopes a little. */
export function hut(builder, place, z, roll, wood, roof, { wall, facade, trim }) {
    cast(builder, place, [-1.6, -1.9, 1.6, 1.8], 0, 2.4, roof);
    builder.paint(facade);
    builder.mark(trim, 0, GABLE, 0);
    box(builder, place, [-1.3, -1.5, 1.3, 1.5], z, z + 2.3, wall, { foot: 0.85, lid: false });
    builder.paint(SURFACE.plain);
    box(builder, place, [-0.5, -1.56, 0.5, -1.4], z, z + 1.9, shaded(wood, 0.8), { lid: false });
    box(builder, place, [-1.6, -1.9, 1.6, 1.8], z + 2.3, z + 2.46, DARK);
    for (let i = 0; i < 6; i++) slab(builder, place, [-1.6 + i * 0.535 + 0.03, -1.9, -1.6 + (i + 1) * 0.535 - 0.03, 1.8], z + 2.48, shaded(wood, 0.92 + roll() * 0.2));
}

/** Panes in a light frame that let the day into the hall below. */
export function skylight(builder, place, z, roof) {
    cast(builder, place, [-2.2, -1, 2.2, 1], 0, 0.6, roof);
    box(builder, place, [-2.2, -1, 2.2, 1], z, z + 0.45, FRAME, { foot: 0.85 });
    for (let i = 0; i < 4; i++) slab(builder, place, [-2.08 + i * 1.06, -0.86, -2.08 + i * 1.06 + 0.94, 0.86], z + 0.47, shaded(PANE, 0.92 + (i % 2) * 0.14));
}
