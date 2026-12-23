// What the four bytes at every corner of a house say. Pure.

/**
 * Four bytes tell the material where on a wall a point lies, so it can shade corners and eaves (view/solid/materials.js): the colour of the shutters,
 * windows from the left corner, windows the wall is wide, windows it is high (+ STONES with stones at its corners). A gable has GABLE for the width and
 * for the left whether there is room for one of its own in it.
 */
export const STONES = 64, GABLE = 255;
/** In the second place of a gable: it is a wall of hewn stones, without any painting (castle.js). 1: one of the windows is in it. */
export const HEWN = 2;
