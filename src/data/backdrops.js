// What is seen far behind the places that lie inside the hollow world: a land that goes up on all sides instead of a sky, with its sun in the middle, by the land a place belongs to.
// The pictures: scripts/build-valley.py (the valley with the magic sun), cut-cave-mouth.py (the cave it is seen from). Another land for a place is another word here.
import { FAR } from './schoolway.js';

/** Place -> land. The yard of the well belongs to the field. */
export const LIES_IN = { garden: 'forest', field: 'forest', land: 'forest' };

/** Land -> far: the picture far back, wide: against its height; sun: the magic sun in it (parallax/valleySun.js): where it hangs and how far its light reaches to the side and down, in shares of the picture (SUN in scripts/build-valley.py); walls: what stands nearer at the left and at the right end; drawn: the colours of haze, rock and light where the picture is missing. */
export const BACKDROPS = {
    forest: { far: 'backdrops/valley-far', wide: 2944 / 896, sun: { at: [1481 / 2944, 412 / 896], reach: [0.2, 0.42] }, walls: ['backdrops/valley-left', 'backdrops/valley-right'], drawn: { haze: '#cfdcc0', rock: '#8fa48c', light: '#f6f6dc' } },
};

/** Opening of the main cavern -> the magic sun in what is seen through it: base/view-world is the middle of the same painting. */
export const SUNS_BEHIND = { world: { at: [0.5, 0.46], reach: [0.534, 0.42] } };

export const backdropOf = (place) => BACKDROPS[LIES_IN[place]];
const FOOT = -6.9; // it hangs so low there that the magic sun stands over the crest and under the upper edge of every window
const ASIDE = 0.07; // of the window: so far to the right the picture hangs there, or its sun would stand exactly over the middle with the same mountain on both sides
/** The same as what hangs behind the crest of a hill (scene3d/hillside.js): all of the picture. */
export const farBehind = (place) => { const { far, wide, sun } = backdropOf(place); return { ...FAR, sun, paintings: [{ art: far, wide }], part: 1, foot: FOOT, aside: ASIDE }; };
