// The grass of the lawn, cell by cell: tufts of long blades, short grass between them, and some that hangs down over the earth. Always the same at one place. Pure.
import { grassOf } from '../kit/grass.js';
import { chance } from './ground.js';

const LAWN = { // on a cell, px
    higher: 4, // over the earth: in the green, not on its edge
    tufts: { many: 3, blades: [4, 8], long: [7, 23], wide: [0.7, 1.4], across: 10, fan: 1.5 },
    short: { many: 9, long: [3, 8], wide: [0.8, 1.4], lean: 0.9 }, hangs: { many: 11, long: [5, 14], wide: [0.6, 1.1], lean: 1.5 },
};

/** x, y: a cell of lawn; seed: of the land. -> what grassOf() gives, px from the earth's upper edge */
export const lawnOn = (x, y, seed) => grassOf((salt, n) => chance(seed, salt, x * 64 + n, y), LAWN);
