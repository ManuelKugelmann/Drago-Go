// What the game reads from the pieces of the map: { layer: [names of the properties to keep, beside its class] } (decode.js). Used by the
// worker that builds the land and by the script that packs the map around the town (scripts/area/).
export const WANTED = { landuse: [], park: [], landcover: ['subclass'], water: [], waterway: ['brunnel'], transportation: ['brunnel', 'subclass'], building: ['render_height', 'render_min_height', 'hide_3d', 'colour'], poi: ['subclass', 'rank', 'name'] };
/** The names on the street signs. */
export const WANTED_NAMES = { transportation_name: ['name', 'subclass', 'brunnel', 'indoor'] };
/** From the coarse pieces for the land far away. */
export const WANTED_FAR = { landcover: [], landuse: [], place: [] };
/** From the Bavarian survey of trees. */
export const WANTED_TREES = { Baeume: ['hoehe', 'nicht_im_wald', 'im_wasser'] };
