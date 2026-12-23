// Which of the things in dragonDressing.js suit which species: not what it was painted with, nor what would lie on that or let it show beside.
import { DRESSING } from './dragonDressing.js';

const UNFIT = {
    echohorn: ['bigHorns'],
    pilzhuetchen: ['cap', 'flower', 'wreath', 'pebbles', 'bigHorns'],
    kieselkopf: ['flower', 'wreath', 'pebbles', 'bigHorns'],
    gipfelgucker: ['wreath', 'pebbles', 'bigHorns'],
    kaktuskralle: ['flower', 'bigHorns'],
    perlenauge: ['bigHorns'], // its own are as large
};

/** The things a dragon of this species may wear (dragon.look.wears). */
export const thingsFor = (species) => Object.keys(DRESSING).filter((thing) => !UNFIT[species]?.includes(thing));
