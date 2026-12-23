// Which of the things in dragonDressing.js suit which species: not what it was painted with, nor what would lie on that.
import { DRESSING } from './dragonDressing.js';

const UNFIT = {
    pilzhuetchen: ['cap', 'flower', 'wreath', 'pebbles'],
    kieselkopf: ['flower', 'wreath', 'pebbles'],
    gipfelgucker: ['wreath', 'pebbles'],
    kaktuskralle: ['flower'],
};

/** The things a dragon of this species may wear (dragon.look.wears). */
export const thingsFor = (species) => Object.keys(DRESSING).filter((thing) => !UNFIT[species]?.includes(thing));
