// How a painted thing stands in the ground (data/extents.js): what is ground itself grows out of it and throws no shadow at its foot, a rock
// lies deep in it, a plant only darkens it a little, and what was built stands on it. Pure.
import { EXTENT, EXTENTS } from '../data/extents.js';

const RUNS_OUT = 0.09; // of its height: over so much of it it goes over into the ground
const BURIED = 1.25; // of what lies in the ground: up to there

/** The mean colour of those points (unpacked.js: pointsOf) that are painted; from, to: rows, as shares of the height. -> [r, g, b], 0 to 255 */
export function meanOf(points, from = 0, to = 1) {
    const sum = [0, 0, 0], rows = points.length / 4;
    let seen = 0;
    for (let i = Math.floor(from * rows); i < to * rows; i++) {
        const solid = points[i * 4 + 3];
        for (const c of [0, 1, 2]) sum[c] += points[i * 4 + c] * solid;
        seen += solid;
    }
    return sum.map((one) => one / Math.max(1, seen));
}

const MOST = 1.35, LEAST = 0.55;
/** What a thing's colours are multiplied by so that it takes on those of the ground. ground, own: [r, g, b]. */
export const tintTo = (ground, own, takes = 1) => ground.map((one, c) => 1 + takes * (Math.max(LEAST, Math.min(MOST, one / Math.max(1, own[c]))) - 1));

/** art: picture in public/art/, height: of the thing. -> shade: how strong its shadow is, 0 to 1; takes: how much of
 * the ground's colour it takes on, 0 to 1; sheet: for stage.sheet */
export function rootedIn(art, height) {
    const { sunk, shade, soft, takes = 0, runs = RUNS_OUT } = EXTENTS[art] ?? EXTENT;
    return { shade, takes, sheet: { below: sunk, foot: height * runs, cut: Math.max(0, sunk * BURIED - runs), soft } };
}
