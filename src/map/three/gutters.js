// What closes the edges of a roof: the gutter under the tiles, the pipe from it down to the ground, the board along a gable, the sheet of metal where two roofs meet in a
// valley. Each is larger than in nature, or nobody would see it from up here. Pure. strip: strips() of edge-strips.js.
import { shade } from './light.js';

/** The gutter: how far from the wall its inner and its outer rim are and its bottom, and how high it is. */
const GUTTER = { inner: 0.46, outer: 0.68, foot: 0.60, high: 0.24, gap: 0.03 };
/** The pipe: half as wide, so far it stands out, so far from the corner of the house; the bend at its top, and the shoe at its end. */
const PIPE = { half: 0.14, out: [0.03, 0.27], off: 0.42, bend: 0.75, reach: 0.34, shoe: 0.5, kick: 0.26, foot: 0.08 };
/** The board along a gable: so far from the wall, so high; so far it goes on beyond the wall at its lower end. */
const BOARD = { out: 0.29, high: 0.40, beyond: 0.46 };
const VALLEY_M = 0.34;
/** Zinc, old copper, copper with its green rust, dark iron; and the paint of the boards: brown, dark, cream, grey green. The last board is as the roof, only darker. */
const METALS = [[0.50, 0.53, 0.55], [0.50, 0.35, 0.26], [0.40, 0.55, 0.49], [0.34, 0.34, 0.36]];
const BOARDS = [[0.45, 0.32, 0.22], [0.34, 0.26, 0.21], [0.78, 0.73, 0.62], [0.50, 0.55, 0.47]];

const lit = (color, light) => color.map((part) => part * light);
const metalOf = (pick) => METALS[(pick >>> 7) % METALS.length];

/** beside(p, by, z): the point beside the end p of the eaves, so far from the wall, mitred at the corners; low: how high the ends of the tiles are. */
export function addGutter(strip, [a, b], out, { low, long, at, pick, floor }, beside) {
    const color = metalOf(pick), top = low - GUTTER.gap, foot = top - GUTTER.high, rim = (by, z) => [beside(a, by, z), beside(b, by, z)];
    strip('metal', rim(GUTTER.outer, top), rim(GUTTER.foot, foot), long, at, lit(color, 1.12 * shade(out[0], out[1], 0)), floor);
    // what one sees in it from above, and from below its bottom with the closed eaves behind it
    strip('metal', rim(GUTTER.inner, top - 0.05), rim(GUTTER.outer, top), long, at, lit(color, 0.55), floor, [0.45, 0.55]);
    strip('board', rim(GUTTER.foot, foot), rim(0, foot - 0.04), long, at, lit(BOARDS[(pick >>> 9) % BOARDS.length], 0.62), floor);
}

/** a: the corner it stands at, along: the way along the wall away from it. */
export function addPipe(strip, a, along, out, { low, at, pick, floor }) {
    const top = low - GUTTER.gap - GUTTER.high + 0.04, color = metalOf(pick), way = [along[0], along[1]];
    if (top < 2) return;
    // seen from above it is a wedge: its two sides meet in front
    const point = (side, off, z) => { const beside = PIPE.off + side * PIPE.half, far = PIPE.out[side ? 0 : 1] + off; return [a[0] + way[0] * beside + out[0] * far, a[1] + way[1] * beside + out[1] * far, z]; };
    const levels = [[PIPE.reach, top], [0, top - PIPE.bend], [0, PIPE.shoe], [PIPE.kick, PIPE.foot]];
    for (const side of [-1, 1]) {
        const light = 1.1 * shade(out[0] * 0.75 + way[0] * side * 0.66, out[1] * 0.75 + way[1] * side * 0.66, 0);
        for (let i = 1; i < levels.length; i++) {
            const [[from, high], [to, deep]] = [levels[i - 1], levels[i]], down = (s) => [point(s, from, high), point(s, to, deep)];
            // along the pipe goes the length of the strip; its end stands on the ground beside the house, not on that in its middle
            pipe(strip, down(side), down(0), high - deep, at + top - high, lit(color, light), floor, i);
        }
    }
}

function pipe(strip, rim, front, long, at, color, floor, level) {
    const [[top, foot], [near, end]] = [rim, front];
    strip('metal', [top, foot], [near, end], long, at, color, level === 3 ? null : floor, [0, 0.5]);
}

/** low, high: the two ends of the line; out: away from the gable; lid: how high the walls are. */
export function addVergeBoard(strip, [low, high], out, { lid, at, pick, tone, floor }) {
    const flat = Math.hypot(high[0] - low[0], high[1] - low[1]) || 1, way = [0, 1, 2].map((k) => (high[k] - low[k]) / flat), start = low[2] < 0.02 ? low.map((part, k) => part - way[k] * BOARD.beyond) : low;
    const kind = (pick >>> 9) % (BOARDS.length + 1), color = BOARDS[kind] ?? lit(tone, 0.62), long = Math.hypot(...high.map((part, k) => part - start[k]));
    const line = (by, down) => [start, high].map((p) => [p[0] + out[0] * by, p[1] + out[1] * by, lid + p[2] - down]);
    strip('board', line(BOARD.out, 0), line(BOARD.out, BOARD.high), long, at, lit(color, 1.12 * shade(out[0], out[1], 0)), floor);
    strip('board', line(BOARD.out, BOARD.high), line(0, BOARD.high - 0.06), long, at, lit(color, 0.58), floor);
}

/** up: the directions both sides face; rise: the way up each of them, away from the valley. */
export function addValley(strip, [a, b], up, rise, { lid, at, pick, floor }) {
    const color = metalOf(pick), long = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    rise.forEach((way, side) => {
        const beside = (p) => [p[0] + way[0] * VALLEY_M, p[1] + way[1] * VALLEY_M, lid + p[2] + way[2] * VALLEY_M + 0.05], middle = (p) => [p[0], p[1], lid + p[2] + 0.05];
        strip('metal', [beside(a), beside(b)], [middle(a), middle(b)], long, at, lit(color, 0.92 * shade(...up[side])), floor, [0, 0.5]);
    });
}
