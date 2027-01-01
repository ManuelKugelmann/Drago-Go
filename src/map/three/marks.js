// What the four bytes at every corner of a house say. Pure.

/**
 * Four bytes tell the material where on a wall a point lies, so it can shade corners and eaves (view/solid/materials.js): the colour of the shutters,
 * windows from the left corner, windows the wall is wide, windows it is high (+ STONES with stones at its corners). A gable has GABLE for the width and
 * for the left whether there is room for one of its own in it.
 */
export const STONES = 64, GABLE = 255;
/** In the second place of a gable: it is a wall of hewn stones, without any painting (castle.js). 1: one of the windows is in it. */
export const HEWN = 2;
/** Of a thing on a square or a flat roof: it stands under a cloth, and no snow falls on it. In the open all four are 0. */
export const SHELTERED = [1, 0, 0, 0], OPEN = [0, 0, 0, 0];
