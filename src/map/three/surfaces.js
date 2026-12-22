// What a surface of the 3D map is made of. Every vertex carries one of these numbers; the material lays the painting
// of that number on it (view/solid/skins.js), tinted by the colour of the vertex. Pure data.
export const SURFACE = { plain: 0, grass: 1, wood: 2, field: 3, water: 4, gravel: 5, paving: 6, earth: 7, tiles: 8, wall: 9, lid: 10, sky: 11, church: 12, rock: 13 };

/** Every painting is a square of this many points. */
export const SKIN_PX = 512;

/** How many metres one painting covers before it repeats, by number. */
export const REPEAT_M = [16, 18, 20, 20, 30, 8, 8, 18, 9, 12, 18, 1, 12, 22];

/** One of the windows, with the wall around it, is this wide and this high; a wall painting shows four by four of them. */
export const WINDOW_M = 3;

/** The wall of a church: a painting shows four tall windows side by side, each with this much wall, and is one storey high. */
export const CHURCH = { bay: 5, storey: 8 };
