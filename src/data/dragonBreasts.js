// How wide the breast of a dragon as a 3D form is in front (dragon.look.breast, src/dragons/form/reshape.js), a share of how its form was made: narrow with a keel like that of a bird, so its arms hang free beside it.
export const BREASTS = { bird: 0.58, lean: 0.68, broad: 0.74 };

const BROAD = ['kohlebauch', 'felsenpurzel', 'kieselkopf', 'moosruecken']; // these are stout by nature
export const breastOf = ({ species, look }) => BREASTS[Object.hasOwn(BREASTS, look?.breast ?? '') ? look.breast : BROAD.includes(species) || look?.stature === 'stocky' ? 'broad' : 'lean'];
