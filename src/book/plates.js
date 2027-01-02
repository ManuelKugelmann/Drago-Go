// What a dragon does in its picture in the book (data/bookPlates.js). Pure.
import { DRAWN_AS, PLATES } from '../data/bookPlates.js';

/** dragon: { species, look }; does: on the page of its land, 'fly', 'stand', 'sit' or 'lie', or null: on its own page, where it stands; at: the how manieth there, so that two in the air do not beat their wings alike. -> a row of PLATES */
export function plateFor({ species, look }, does = null, at = 0) {
    if (does === 'fly') return PLATES[at % 2 ? 'glides' : 'flies'];
    if (does === 'lie') return PLATES.lies;
    const plate = PLATES[DRAWN_AS[species][does ? 0 : 1]];
    return (does !== 'sit' && look?.gait === 'four' && PLATES[plate.fours]) || plate;
}

/** How it stands on its own page: options of dragonImage(). */
export const standsIn = (dragon) => ({ mood: 'happy', facing: DRAWN_AS[dragon.species][2] ?? 'right', plate: plateFor(dragon) });
