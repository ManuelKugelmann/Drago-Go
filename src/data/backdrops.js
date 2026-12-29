// What is seen far behind the places that lie inside the hollow world: rock, roots and light instead of a sky, by the land a place belongs to.
// The pictures: scripts/build-backdrops.py. Another land for a place is another word here.
import { FAR } from './schoolway.js';

/** Place -> land. The yard of the well belongs to the field. */
export const LIES_IN = { garden: 'forest', field: 'forest' };

/** Land -> far: the picture far back, wide: against its height; walls: what stands nearer at the left and at the right end; drawn: the colours of haze, rock and light where the picture is missing. */
export const BACKDROPS = {
    forest: { far: 'backdrops/forest-far', wide: 2944 / 896, walls: ['backdrops/forest-left', 'backdrops/forest-right'], drawn: { haze: '#cfdcc0', rock: '#8fa48c', light: '#f6f6dc' } },
};

export const backdropOf = (place) => BACKDROPS[LIES_IN[place]];
/** The same as what hangs behind the crest of a hill (scene3d/hillside.js): all of the picture. */
export const farBehind = (place) => { const { far, wide } = backdropOf(place); return { ...FAR, paintings: [{ art: far, wide }], part: 1 }; };
