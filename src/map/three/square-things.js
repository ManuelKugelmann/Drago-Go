// What stands on paved squares and in courtyards: a well, a deck with benches around a tree, an arbour, planters, a stall. Low, wooden or of stone, of the same make as
// the things on flat roofs (furniture.js). Which one stands where: square-life.js. Pure.
import { box, slab } from './box.js';
import { HALF, WOODS, arbour, deck, planters, rolls, shaded } from './furniture.js';
import { shade } from './light.js';
import { CELLS } from './sheet-cells.js';
import { SURFACE } from './surfaces.js';

const STONES = [[0.74, 0.70, 0.62], [0.70, 0.67, 0.63], [0.76, 0.70, 0.58]], WATER = [0.42, 0.58, 0.60], WET = [0.55, 0.69, 0.70], EARTH = [0.36, 0.27, 0.19];
/** Cloth over a stall: always one muted colour beside undyed linen. */
const CLOTHS = [[0.62, 0.34, 0.27], [0.36, 0.48, 0.50], [0.52, 0.53, 0.33], [0.70, 0.55, 0.31]], LINEN = [0.86, 0.81, 0.70];
/** So far everything reaches into the ground, so that nothing floats on a slope. */
const ROOTS = 0.5;
const SIDES = 10;

/** An upright round body, wider or narrower at its top: from [radius, height] to the next one, each with its colour. Closed at the top unless it is `open`. */
function turned(builder, place, [u, v], rings, { open = false } = {}) {
    const at = ([radius], i) => { const angle = (i / SIDES) * Math.PI * 2; return place(u + Math.cos(angle) * radius, v + Math.sin(angle) * radius); };
    const put = ([x, y], z, light, color) => builder.vertex(x, y, z, x, y, ...color.map((part) => part * light));
    for (let k = 1; k < rings.length; k++) {
        const low = rings[k - 1], high = rings[k], rise = high[1] - low[1], out = low[0] - high[0], steep = Math.hypot(rise, out) || 1;
        for (let i = 0; i < SIDES; i++) {
            const a = at(low, i), b = at(low, i + 1), c = at(high, i + 1), d = at(high, i), long = Math.hypot(b[0] - a[0], b[1] - a[1]) || Math.hypot(c[0] - d[0], c[1] - d[1]) || 1, along = Math.hypot(b[0] - a[0], b[1] - a[1]) ? [b[0] - a[0], b[1] - a[1]] : [c[0] - d[0], c[1] - d[1]];
            const light = shade((along[1] / long) * (rise / steep), (-along[0] / long) * (rise / steep), out / steep), first = builder.count;
            put(a, low[1], light, high[2]); put(b, low[1], light, high[2]); put(c, high[1], light, high[2]); put(d, high[1], light, high[2]);
            builder.triangle(first, first + 1, first + 2);
            builder.triangle(first, first + 2, first + 3);
        }
    }
    if (open) return;
    const last = rings.at(-1), light = shade(0, 0, 1), first = put(place(u, v), last[1], light, last[2]);
    for (let i = 0; i <= SIDES; i++) put(at(last, i), last[1], light, last[2]);
    for (let i = 1; i <= SIDES; i++) builder.triangle(first, first + i, first + i + 1);
}

/** A round basin on a step, in its middle a column with a bowl from which it runs over. */
function well(builder, place, roll) {
    const stone = STONES[Math.floor(roll() * STONES.length)], dark = shaded(stone, 0.8);
    turned(builder, place, [0, 0], [[2.55, -ROOTS, dark], [2.55, 0.18, dark]]);
    turned(builder, place, [0, 0], [[2.05, 0.18, dark], [2.05, 0.75, stone], [2.2, 0.8, stone], [2.2, 0.98, stone], [1.8, 0.98, shaded(stone, 1.08)], [1.8, 0.72, dark]], { open: true });
    turned(builder, place, [0, 0], [[1.82, 0.7, WATER], [1.82, 0.74, WATER]]);
    turned(builder, place, [0, 0], [[1.05, 0.745, WET], [0.98, 0.75, WET]]); // where the water falls in it is lighter
    turned(builder, place, [0, 0], [[0.4, 0.7, dark], [0.26, 1, stone], [0.22, 1.75, stone], [0.85, 2.02, dark], [0.92, 2.14, stone]]);
    turned(builder, place, [0, 0], [[0.78, 2.14, WET], [0.78, 2.17, WET]]);
    turned(builder, place, [0, 0], [[0.16, 2.1, stone], [0.12, 2.55, stone], [0.24, 2.68, stone], [0.12, 2.86, stone]]);
}

/** A deck, in its middle a box for a tree (TREE), benches on two sides. */
function seats(builder, place, roll, wood) {
    deck(builder, place, 0, roll, wood, null);
    box(builder, place, [-0.75, -0.75, 0.75, 0.75], 0.2, 0.85, shaded(wood, 0.88), { foot: 0.7 });
    slab(builder, place, [-0.62, -0.62, 0.62, 0.62], 0.87, EARTH);
    for (const side of [-1, 1]) {
        const v = side * (HALF - 0.55);
        for (const u of [-1.3, 1.3]) box(builder, place, [u - 0.09, v - 0.2, u + 0.09, v + 0.2], 0.2, 0.6, shaded(wood, 0.7), { lid: false });
        for (const part of [-0.17, 0.05]) box(builder, place, [-1.6, v + part, 1.6, v + part + 0.16], 0.6, 0.68, shaded(wood, 1.12));
    }
}

/** A table under cloth on four posts, with crates and baskets of fruit. */
function stall(builder, place, roll, wood) {
    const u = 1.75, v = 1.1, cloth = CLOTHS[Math.floor(roll() * CLOTHS.length)], strips = 7, wide = (u * 2 + 0.5) / strips;
    for (const [pu, pv] of [[-u, -v], [u, -v], [u, v], [-u, v]]) box(builder, place, [pu - 0.07, pv - 0.07, pu + 0.07, pv + 0.07], -ROOTS, pv < 0 ? 2.1 : 2.55, wood, { lid: false });
    box(builder, place, [-u + 0.1, -v + 0.1, u - 0.1, 0.1], -ROOTS, 0.85, shaded(wood, 0.8), { foot: 0.7 });
    slab(builder, place, [-u, -v, u, 0.2], 0.9, shaded(wood, 1.1));
    for (let i = 0; i < 4; i++) {
        const at = -u + 0.25 + i * 0.85, fruit = [[0.66, 0.30, 0.22], [0.76, 0.58, 0.26], [0.48, 0.54, 0.26], [0.50, 0.30, 0.40]][Math.floor(roll() * 4)];
        box(builder, place, [at, -v + 0.12, at + 0.65, -0.1], 0.9, 1.08, shaded(wood, 0.95));
        slab(builder, place, [at + 0.06, -v + 0.18, at + 0.59, -0.16], 1.1, fruit);
    }
    // the cloth slopes to the front, where it hangs down a hand's breadth
    for (let i = 0; i < strips; i++) {
        const left = -u - 0.25 + i * wide, color = i % 2 ? LINEN : cloth, front = [left, -v - 0.45, 2.05], back = [left, v + 0.2, 2.65];
        const [ax, ay] = place(0, 0), [bx, by] = place(0, -1), light = shade((bx - ax) * 0.3, (by - ay) * 0.3, 0.95);
        const sheet = (corners, bright) => {
            const first = builder.count;
            for (const [cu, cv, z] of corners) builder.vertex(...place(cu, cv), z, cu, cv, ...color.map((part) => part * bright));
            builder.triangle(first, first + 1, first + 2);
            builder.triangle(first, first + 2, first + 3);
        };
        const over = ([cu, cv, z]) => [cu + wide, cv, z], down = [left, -v - 0.45, 1.83];
        sheet([front, over(front), over(back), back], light);
        sheet([down, over(down), over(front), front], shade(bx - ax, by - ay, 0) * 0.94);
        sheet([back, over(back), over(front), front].map(([cu, cv, z]) => [cu, cv, z - 0.03]), 0.55); // from below
    }
}

/** The tree on a deck with benches: its kind and its height in metres; it is a plant like the others and stands on the ground. */
const TREE = { cells: [CELLS.linden, CELLS.oak, CELLS.apple], high: [5, 6.2] };
/** [x, y, height, cell] of the tree that belongs to a thing, or null. */
export const treeOf = ({ thing, at, pick }) => (thing === 'seats' ? [...at, TREE.high[0] + ((pick >>> 5) % 8) / 7 * (TREE.high[1] - TREE.high[0]), TREE.cells[(pick >>> 9) % TREE.cells.length]] : null);

/** What there is: half its length and half its breadth, how high it is, and how it is built. */
export const SQUARE_THINGS = {
    well: { half: [2.55, 2.55], high: 1.4, round: true, build: well },
    seats: { half: [HALF, HALF], high: 2.2, build: seats },
    arbour: { half: [HALF + 0.2, HALF + 0.1], high: 2.8, build: (builder, place, roll, wood, vines) => arbour(builder, place, 0, roll, wood, null, vines) },
    planters: { half: [HALF - 0.1, 1.5], high: 0.9, build: (builder, place, roll, wood, vines) => planters(builder, place, 0, roll, wood, null, vines) },
    stall: { half: [2, 1.5], high: 2.3, build: stall }
};

/** kind: one of SQUARE_THINGS; place: box.js; pick: its number, the same every time; vines: a list for painted leaves (furniture.js). */
export function addSquareThing(builder, kind, place, pick, vines) {
    builder.paint(SURFACE.plain);
    builder.mark(0, 0, 0, 0);
    SQUARE_THINGS[kind].build(builder, place, rolls(pick), WOODS[pick % WOODS.length], vines);
}
