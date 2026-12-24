// Eyes that look around in a painting from the front: a fine net lies over each eye and only the picture on it is moved,
// all of it in the middle, nothing at the rim. Pure. Places are shares of the cell, y down.
import { EYE_SHAPES } from '../../data/dragonEyeShapes.js';

const ROUND = { lid: 0, slant: 0, brow: 0 };
/** The shape of its eyes. light: they have a light iris (irises/) */
export function lidsOf(look, light = false) {
    const shape = Object.hasOwn(EYE_SHAPES, look?.eyes ?? '') ? EYE_SHAPES[look.eyes] : ROUND, share = shape.overLight;
    return light && share ? { ...shape, lid: shape.lid * share, slant: shape.slant * share } : shape;
}

const LINES = 12; // so many meshes across an eye
const MOVE = [0.4, 0.26]; // how far the pupil goes, shares of half the eye
const PUPIL = 0.4, RIM = 0.9; // so much of the eye moves as one piece; from here on its dark rim stays where it is

const evenly = (t) => Math.min(1, Math.max(0, t)); // steeper anywhere, and the picture would fold

/** box: [middle x, y, half width, half height] of data/dragonEyes.js. -> { shares, parts, triangles }: places in the cell, and how much of a look each goes along with */
export function netOnEye([x, y, wide, high]) {
    const shares = [], parts = [], triangles = [];
    for (let r = 0; r <= LINES; r++) for (let c = 0; c <= LINES; c++) {
        const across = (c / LINES) * 2 - 1, down = (r / LINES) * 2 - 1;
        shares.push([x + across * wide, y + down * high]);
        parts.push(1 - evenly((Math.hypot(across, down) - PUPIL) / (RIM - PUPIL)));
        if (r < LINES && c < LINES) { const i = r * (LINES + 1) + c, below = i + LINES + 1; triangles.push(i, i + 1, below, i + 1, below + 1, below); }
    }
    return { shares, parts, triangles };
}

/** How far the pupil goes for a look [x, y], -1..1, y down: shares of the cell. */
export const wayOfLook = ([, , wide, high], [x, y]) => [x * MOVE[0] * wide, y * MOVE[1] * high];
/** -> where in the cell the net takes its picture from for such a look */
export function lookThrough(net, box, look) {
    const [right, down] = wayOfLook(box, look);
    return net.shares.map(([u, v], i) => [u - right * net.parts[i], v - down * net.parts[i]]);
}
