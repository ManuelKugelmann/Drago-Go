// The grass of the lawn, cell by cell: tufts of long blades, short grass between them, and some that hangs down over the earth. Always the same at one place. Pure.
import { bladeOf } from './fringe.js';
import { chance } from './ground.js';

const TUFTS = { many: 3, blades: [4, 8], long: [7, 23], wide: [0.7, 1.4], across: 10, fan: 1.5 }; // on a cell; px; fan: from its first blade to its last, radians
const SHORT = { many: 9, long: [3, 8], wide: [0.8, 1.4], lean: 0.9 }, HANGS = { many: 11, long: [5, 14], wide: [0.6, 1.1], lean: 1.5 };
const UP = -Math.PI / 2, HIGHER = 4; // px the feet of the blades stand over the earth: in the green, not on its edge
const between = ([least, most], share) => least + (most - least) * share;

/** x, y: a cell of lawn; seed: of the land. -> [{ at: 0..1 along the cell, blade: of bladeOf(), px from the earth's upper edge there }], from the back to the front */
export function lawnOn(x, y, seed) {
    const any = (salt, n = 0) => chance(seed, salt, x * 64 + n, y), all = [];
    for (let t = 0; t < TUFTS.many; t++) {
        const at = (t + any(83, t)) / TUFTS.many, size = 0.35 + 0.65 * any(89, t) ** 2, many = Math.round(between(TUFTS.blades, size));
        for (let k = 0; k < many; k++) {
            const n = t * 16 + k, share = (k + any(97, n)) / many - 0.5, reach = between(TUFTS.long, size * (0.5 + 0.5 * any(101, n)));
            all.push({ at, blade: bladeOf([share * TUFTS.across * size, -HIGHER], UP + share * TUFTS.fan, reach, between(TUFTS.wide, any(103, n)), Math.abs(share) * 0.5, any(107, n) * 0.8) });
        }
    }
    for (let k = 0; k < SHORT.many; k++) all.push({ at: (k + any(109, k)) / SHORT.many, blade: bladeOf([0, -HIGHER], UP + (any(113, k) - 0.5) * SHORT.lean, between(SHORT.long, any(127, k)), between(SHORT.wide, any(131, k)), 0.1, 0.3 + any(137, k) * 0.7) });
    for (let k = 0; k < HANGS.many; k++) all.push({ at: (k + any(139, k)) / HANGS.many, blade: bladeOf([0, -HIGHER - 2], -UP + (any(149, k) - 0.5) * HANGS.lean, between(HANGS.long, any(151, k) ** 2), between(HANGS.wide, any(157, k)), 0, 0.2 + any(163, k) * 0.6) });
    return all;
}
