// What stands on a flat roof, so that it is no empty table: a hut over the stairs, decks of planks, arbours of beams, planters, skylights; and the ends of the beams that
// carry it, sticking out of the walls below its edge. Which ones where comes from the number of the house. Pure.
import { distanceToLine } from '../tiles/ask.js';
import { box, placeAt, slab } from './box.js';
import { GABLE } from './marks.js';
import { shade } from './light.js';
import { inside } from './rings.js';
import { shadowWay } from './shadows.js';
import { SURFACE } from './surfaces.js';

/** Metres: the roof is divided into fields of this side; a thing needs so much of it, and so much room to the edge; so many at most (fewer on a plain hall), and on this share of the fields. */
const FIELD = 7, HALF = 2.5, EDGE = 1.1, MOST = 14, ON_HALL = 7, SHARE = 0.4, LOOKS = 400;
/** What a thing shades is so much darker, and lies so far above the roof. */
const SHADED = 0.7, ABOVE = 0.05;
const WOODS = [[0.62, 0.45, 0.30], [0.55, 0.41, 0.29], [0.67, 0.52, 0.37]], DARK = [0.33, 0.24, 0.17], LEAVES = [[0.40, 0.52, 0.25], [0.46, 0.56, 0.28], [0.34, 0.47, 0.27]], PANE = [0.62, 0.74, 0.77], FRAME = [0.86, 0.82, 0.72];
/** The ends of beams: so far apart, so far out, so thick, so far below the edge of the roof; so many at most. */
const BEAM = { every: 2.4, out: 0.55, thick: 0.26, below: 0.55, most: 60, wall: 5 };

const shaded = (color, by) => color.map((part) => part * by);
/** Numbers from 0 to 1, always the same for the same house. */
function rolls(seed) {
    let state = (seed ^ 0x9e3779b9) >>> 0;
    return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return (state >>> 8) / 2 ** 24; };
}

/** The shadow of a box of this outline and height on the roof. roof: { lid, along, surface, color }, as it is painted itself, only darker. */
function cast(builder, place, [u0, v0, u1, v1], from, to, { lid, along: [ax, ay], surface, color }) {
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

/** A bush: broad below, narrower above. */
const bush = (builder, place, rect, low, high, color) => box(builder, place, rect, low, high, color, { foot: 0.62, narrow: Math.min(rect[2] - rect[0], rect[3] - rect[1]) * 0.26 });

/** Planks side by side on a dark frame, some lighter, some darker. */
function deck(builder, place, z, roll, wood, roof) {
    const wide = HALF, deep = HALF, planks = 9, step = (deep * 2) / planks;
    cast(builder, place, [-wide, -deep, wide, deep], 0, 0.6, roof);
    box(builder, place, [-wide, -deep, wide, deep], z - 0.1, z + 0.2, DARK);
    for (let i = 0; i < planks; i++) slab(builder, place, [-wide + 0.06, -deep + i * step + 0.05, wide - 0.06, -deep + (i + 1) * step - 0.05], z + 0.22, shaded(wood, 0.9 + roll() * 0.24));
}

/** Four posts, two beams on them and laths across that stick out; something green has grown over it. */
function arbour(builder, place, z, roll, wood, roof) {
    const u = HALF - 0.35, v = HALF - 0.5, top = z + 2.5;
    cast(builder, place, [-u - 0.3, -v - 0.4, u + 0.3, v + 0.4], 2.2, 2.7, roof);
    deck(builder, place, z, roll, wood, roof);
    for (const [pu, pv] of [[-u, -v], [u, -v], [u, v], [-u, v]]) box(builder, place, [pu - 0.1, pv - 0.1, pu + 0.1, pv + 0.1], z + 0.2, top, wood, { foot: 0.75, lid: false });
    for (const pv of [-v, v]) box(builder, place, [-u - 0.5, pv - 0.1, u + 0.5, pv + 0.1], top, top + 0.22, shaded(wood, 0.95));
    for (let i = 0; i < 5; i++) {
        const at = -u + (i / 4) * u * 2;
        box(builder, place, [at - 0.09, -v - 0.6, at + 0.09, v + 0.6], top + 0.22, top + 0.4, shaded(wood, 1 + roll() * 0.12));
    }
    const leaf = LEAVES[Math.floor(roll() * LEAVES.length)];
    // it climbs up at one corner and has spread from there
    for (let i = 0; i < 7; i++) {
        const far = roll() * 1.7, at = [-u - 0.5 + roll() * far * u * 0.9, -v - 0.5 + roll() * far * v * 0.9], side = 0.7 + roll() * 0.9;
        bush(builder, place, [at[0], at[1], at[0] + side, at[1] + side * 0.85], top + 0.1 - (i < 2 ? 1.6 : 0), top + 0.5 + roll() * 0.3, shaded(leaf, 0.84 + roll() * 0.34));
    }
}

/** Long boxes of wood with something growing in them. */
function planters(builder, place, z, roll, wood, roof) {
    for (const v of [-1.3, 0.9]) {
        const long = 1.4 + roll() * 0.9;
        cast(builder, place, [-long, v - 0.4, long, v + 0.4], 0, 1, roof);
        box(builder, place, [-long, v - 0.4, long, v + 0.4], z, z + 0.55, wood, { foot: 0.75 });
        for (let u = -long + 0.1; u < long - 0.3; u += 0.62) bush(builder, place, [u - 0.12, v - 0.46 + roll() * 0.12, u + 0.62, v + 0.4], z + 0.45, z + 0.8 + roll() * 0.6, shaded(LEAVES[Math.floor(roll() * LEAVES.length)], 0.9 + roll() * 0.25));
    }
}

/** The hut over the stairs, with a door and a roof of boards that slopes a little. */
function hut(builder, place, z, roll, wood, roof, { wall, facade, trim }) {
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
function skylight(builder, place, z, roof) {
    cast(builder, place, [-2.2, -1, 2.2, 1], 0, 0.6, roof);
    box(builder, place, [-2.2, -1, 2.2, 1], z, z + 0.45, FRAME, { foot: 0.85 });
    for (let i = 0; i < 4; i++) slab(builder, place, [-2.08 + i * 1.06, -0.86, -2.08 + i * 1.06 + 0.94, 0.86], z + 0.47, shaded(PANE, 0.92 + (i % 2) * 0.14));
}

/** The free fields of a roof, in the order in which something is put there. rings: the outline and its yards; busy: what stands there already [{ at, room }] */
function fields(rings, [ax, ay], busy, most, roll) {
    const [outline] = rings, along = outline.map(([x, y]) => x * ax + y * ay), across = outline.map(([x, y]) => y * ax - x * ay), u0 = Math.min(...along), v0 = Math.min(...across);
    const steps = [Math.floor((Math.max(...along) - u0) / FIELD), Math.floor((Math.max(...across) - v0) / FIELD)], free = [], need = HALF * Math.SQRT2 * 0.8 + EDGE;
    const start = [u0, v0].map((from, i) => from + ((i ? Math.max(...across) - v0 : Math.max(...along) - u0) - steps[i] * FIELD) / 2 + FIELD / 2);
    for (let i = 0; i < steps[0] && free.length < LOOKS; i++) {
        for (let k = 0; k < steps[1]; k++) {
            const u = start[0] + i * FIELD, v = start[1] + k * FIELD, at = [u * ax - v * ay, u * ay + v * ax];
            if (!inside(...at, outline) || rings.slice(1).some((yard) => inside(...at, yard)) || busy.some((one) => Math.hypot(one.at[0] - at[0], one.at[1] - at[1]) < one.room + need)) continue;
            if (rings.every((ring) => distanceToLine(...at, [...ring, ring[0]]) >= need)) free.push({ at, order: roll() });
        }
    }
    // well spread: always the field farthest from those already taken, with a little chance in it
    const wanted = Math.min(most, Math.ceil(free.length * SHARE)), first = [];
    const apart = ({ at, order }) => Math.min(...first.map((one) => Math.hypot(one.at[0] - at[0], one.at[1] - at[1]))) * (0.6 + order * 0.8);
    while (first.length < wanted) {
        const next = first.length ? free.reduce((a, b) => (apart(b) > apart(a) ? b : a)) : free.reduce((a, b) => (b.order > a.order ? b : a));
        free.splice(free.indexOf(next), 1);
        first.push(next);
    }
    return first;
}

/**
 * rings: the outline of the house, anticlockwise, and its yards; lid: how high its flat roof is; along: the direction of its longest wall; pick: its number;
 * look: { wall, facade, trim }, floor: { surface, color } of the roof itself, hall: a large plain one; busy: what stands on it already
 */
export function furnishRoof(builder, rings, lid, along, pick, { wall, facade, trim, floor, hall = false, busy = [] }) {
    const roll = rolls(pick), taken = fields(rings, along, busy, hall ? ON_HALL : MOST, roll), wood = WOODS[pick % WOODS.length];
    const roof = { lid, along, ...floor };
    taken.forEach(({ at }, i) => {
        const turned = roll() < 0.5 ? along : [-along[1], along[0]], place = placeAt(at, turned), draw = roll();
        builder.paint(SURFACE.plain);
        if (!i && taken.length > 1) hut(builder, place, lid, roll, wood, roof, { wall, facade, trim });
        else if (hall && draw < 0.45) skylight(builder, place, lid, roof);
        else if (draw < 0.62) arbour(builder, place, lid, roll, wood, roof);
        else if (draw < 0.8) deck(builder, place, lid, roll, wood, roof);
        else planters(builder, place, lid, roll, wood, roof);
    });
}

/** The ends of the beams under a flat roof. ring: the outline, anticlockwise. */
export function beamEnds(builder, ring, lid, pick) {
    const wood = shaded(WOODS[pick % WOODS.length], 0.8), { every, out, thick, below, most, wall } = BEAM;
    let left = most;
    builder.paint(SURFACE.plain);
    ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length], long = Math.hypot(b[0] - a[0], b[1] - a[1]), many = Math.min(left, long < wall ? 0 : Math.floor((long - 1) / every));
        if (many < 1) return;
        const place = placeAt(a, [(b[0] - a[0]) / long, (b[1] - a[1]) / long]), start = (long - (many - 1) * every) / 2;
        for (let k = 0; k < many; k++) box(builder, place, [start + k * every - thick / 2, -out, start + k * every + thick / 2, 0.1], lid - below - thick, lid - below, wood);
        left -= many;
    });
}
