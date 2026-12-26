// A bed of dug earth in the hill: a low heap of irregular outline with furrows across it. Pure, for stage.mesh (see scene3d/ground.js).
import { facing } from '../scene3d/ground.js';

const ACROSS = 22, DOWN = 14, FURROWS = 3, FURROW = 0.05, RUNS_OUT = 0.9;
const LIGHT = [-0.45, 0.8, 0.4];

/** at: [x, z] of its middle; high: of the heap; colour: [r, g, b]; seed: gives it its outline. The outer edge runs out into the grass: for a soft mesh. */
export function bedMesh(height, { at: [x, z], wide, deep, high, colour, seed, tile = 1.5 }) {
    const reach = (turn) => 1 + 0.05 * Math.sin(turn * 3 + seed) + 0.04 * Math.sin(turn * 5 + seed * 2.3);
    /** a, b: -1 .. 1 across and down; a square is bent into a rounded one */
    const knot = (a, b) => {
        const far = Math.max(Math.abs(a), Math.abs(b)), long = Math.hypot(a, b) || 1, round = far / long, bend = 1 - 0.34 * (1 - round) * far, turn = Math.atan2(b, a), more = reach(turn);
        return { x: x + a * bend * more * wide / 2, z: z + b * bend * more * deep / 2, far };
    };
    const over = (far, b) => high * (1 - far ** 4) + FURROW * Math.cos(b * FURROWS * Math.PI) * (1 - far ** 4);
    const ground = (px, pz) => { // the heap as a height of its own, for its light
        const a = ((px - x) * 2) / wide, b = ((pz - z) * 2) / deep, far = Math.min(1, Math.max(Math.abs(a), Math.abs(b)));
        return height(px, pz) + over(far, b);
    };
    const knots = Array.from({ length: (ACROSS + 1) * (DOWN + 1) }, (_, i) => {
        const a = ((i % (ACROSS + 1)) / ACROSS) * 2 - 1, b = (Math.floor(i / (ACROSS + 1)) / DOWN) * 2 - 1, { x: px, z: pz, far } = knot(a, b);
        const n = facing(ground, px, pz, 0.06), light = Math.max(0, n[0] * LIGHT[0] + n[1] * LIGHT[1] + n[2] * LIGHT[2]), shade = (0.36 + 0.78 * light) * (1 - 0.3 * far ** 8) + 0.05 * Math.sin(px * 9 + pz * 13);
        const alpha = far <= RUNS_OUT ? 1 : Math.max(0, (1 - far) / (1 - RUNS_OUT));
        return { at: [px, height(px, pz) + 0.03 + over(far, b), pz], uv: [px / tile, pz / tile], colour: [...colour.map((one) => one * shade * alpha), alpha] };
    });
    const positions = [], uvs = [], colors = [];
    for (let row = 0; row < DOWN; row++) for (let column = 0; column < ACROSS; column++) {
        const one = row * (ACROSS + 1) + column, next = one + ACROSS + 1;
        for (const i of [one, next, one + 1, one + 1, next, next + 1]) { positions.push(...knots[i].at); uvs.push(...knots[i].uv); colors.push(...knots[i].colour); }
    }
    return { positions, uvs, colors };
}

/** How high the earth stands over the grass at a place of the bed (from its middle), so that a plant stands on it. */
export const heapAt = (high, { wide, deep }, x, z) => high * (1 - Math.min(1, Math.max(Math.abs(x) * 2 / wide, Math.abs(z) * 2 / deep)) ** 4);
