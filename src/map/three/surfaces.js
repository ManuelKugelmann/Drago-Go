// What a surface of the 3D map is made of. Every vertex carries one of these numbers; the material lays the painting
// of that number on it (view/solid/skins.js), tinted by the colour of the vertex. Pure data.
export const SURFACE = { plain: 0, grass: 1, wood: 2, field: 3, water: 4, gravel: 5, paving: 6, earth: 7, tiles: 8, wall: 9, lid: 10, sky: 11, church: 12, rock: 13, timber: 14, lodge: 15, brick: 16, masonry: 17, shingles: 18, border: 19, edging: 20, terrace: 21, swabs: 22 };
/** From this number on there are more walls with windows, up to that one. */
export const FACADES = [SURFACE.timber, SURFACE.masonry];

/** Every painting is a square of this many points. */
export const SKIN_PX = 512;

/** How many metres one painting covers before it repeats, by number: so that all of them have one scale – a roof tile, a shingle, a brick, a cobble half a metre, a slab one metre, a tuft of grass 40 cm. */
export const REPEAT_M = [16, 11, 11, 20, 30, 7, 7, 12, 5, 12, 8, 1, 12, 14, 12, 12, 12, 12, 6, 1, 1, 5.5, 1];

/** One of the windows, with the wall around it, is this wide and this high; a wall painting shows four by four of them. */
export const WINDOW_M = 3;

/** A wall is so much brighter than its painting, so that light plaster can be light. */
export const WALL_LIGHT = 2.24;

/** The wall of a church: a painting shows four tall windows side by side, each with this much wall, and is one storey high. */
export const CHURCH = { bay: 5, storey: 8 };
