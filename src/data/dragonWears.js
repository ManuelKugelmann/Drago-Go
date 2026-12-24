// Which of the things in dragonDressing.js suit which species: not what it was painted with, nor what would lie on that or let it show beside.
import { DRESSING } from './dragonDressing.js';

/** The horns a dragon can have other than its own (dragon.look.horns) -> their picture in dragonDressing.js. */
export const HORNS = { big: 'bigHorns' };

/** The wings a dragon can have other than its own (dragon.look.wings) -> how many times as large as painted. */
export const WINGS = { large: 1.4, small: 0.7 };

/** Other shapes its wings can have (dragon.look.wingShape), whatever their size -> how many times as long and as wide as painted. */
export const WING_SHAPES = { narrow: { long: 1.4, wide: 0.6 } };

/** Painted wider from half behind than the picture of a walking dragon is: how wide the wing beside the free side is drawn there. */
export const NARROWED = { farnfluegel: 0.84, seerosenschweif: 0.86 };

const UNFIT = {
    echohorn: ['bigHorns'],
    pilzhuetchen: ['cap', 'flower', 'wreath', 'pebbles', 'bigHorns'],
    kieselkopf: ['flower', 'wreath', 'pebbles', 'bigHorns'],
    gipfelgucker: ['wreath', 'pebbles', 'bigHorns'],
    kaktuskralle: ['flower', 'bigHorns'],
    perlenauge: ['bigHorns'], // its own are as large
};

/** They were painted with something on the head: nothing more fits there. */
const DRESSED = ['pilzhuetchen', 'kieselkopf', 'gipfelgucker', 'kaktuskralle'];

const HIDES_HORNS = ['cap'];

/** The things a dragon of this species may wear (dragon.look.wears). What was drawn for one kind (drawn: true) no other gets by chance, unless `anyone` can wear it. horns: the ones it has instead of its own (dragon.look.horns), if any. */
export const thingsFor = (species, { horns } = {}) => Object.keys(DRESSING).filter((thing) => !DRESSING[thing].grows && (DRESSING[thing].anyone ? !DRESSED.includes(species) : !DRESSING[thing].drawn) && !UNFIT[species]?.includes(thing) && !(horns && HIDES_HORNS.includes(thing)));

/** The horns that suit a dragon of this species (dragon.look.horns). */
export const hornsFor = (species) => Object.keys(HORNS).filter((name) => !UNFIT[species]?.includes(HORNS[name]));
