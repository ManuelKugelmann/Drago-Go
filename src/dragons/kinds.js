// Kinds of dragons that have no painting of their own: they use the one of another species and always have a look of
// their own on it (data/dragons.js: painted, look). In here a dragon turns into that; whoever draws it need not know. Pure.
import { SPECIES } from '../data/dragons.js';
import { BUILDS } from '../data/dragonStatures.js';

const composed = new Map(SPECIES.filter((kind) => kind.painted).map((kind) => [kind.id, kind]));

/** The species whose painting this one uses: most have their own. */
export const paintingOf = (species, kinds = composed) => kinds.get(species)?.painted ?? species;

/** What is fixed for the kind stays, the rest differs from one dragon to the next. own, wild: { element?, style?, shape?, horns?, wings?, stature?, eyes?, tail?, fins?, back?, wears? } */
export function lookOf(own, wild) {
    const { horns, wears, shape, stature, ...rest } = wild ?? {}, free = {};
    if (!own.horns && !own.wears) Object.assign(free, horns && { horns }, wears && { wears }); // two things on one head would lie on each other
    if (shape && !(own.horns && shape === 'longHorned')) free.shape = shape; // large horns are not made longer still
    if (stature && !BUILDS.includes(own.shape)) free.stature = stature;
    return { ...rest, ...free, ...own };
}

/** This dragon as it is drawn: { species: the one that is painted, category: its own, look, ... } */
export function asPainted(dragon, kinds = composed) {
    const kind = kinds.get(dragon.species);
    return kind ? { ...dragon, species: kind.painted, category: dragon.category ?? kind.category, look: lookOf(kind.look, dragon.look) } : dragon;
}
