// How a painted thing stands in the ground (data/extents.js): what is ground itself grows out of it and throws no shadow at its foot, a rock
// lies deep in it, a plant only darkens it a little, and what was built stands on it. Pure.
import { EXTENT, EXTENTS } from '../data/extents.js';

const RUNS_OUT = 0.09; // of its height: over so much of it it goes over into the ground
const BURIED = 1.25; // of what lies in the ground: up to there
const RIM = 0.7; // of what lies in the ground: there it is seen to begin

/** art: picture in public/art/, height: of the thing. -> shade: how strong its shadow is, 0 to 1, low: how far below its foot point that
 * lies, where it comes out of the ground; sheet: for stage.sheet */
export function rootedIn(art, height) {
    const { sunk, shade, soft, runs = RUNS_OUT } = EXTENTS[art] ?? EXTENT;
    return { shade, low: height * sunk * RIM, sheet: { below: sunk, foot: height * runs, cut: Math.max(0, sunk * BURIED - runs), soft } };
}
