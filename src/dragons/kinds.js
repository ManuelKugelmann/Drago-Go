// Kinds of dragons that have no painting of their own: they use the one of another species and always have a look of
// their own on it (data/dragons.js: painted, look), or one of the looks of their family (maned). In here a dragon turns into that; whoever draws it need not know. Pure.
import { MANED_KINDS } from '../data/dragonManes.js';
import { SPECIES } from '../data/dragons.js';
import { BUILDS } from '../data/dragonStatures.js';

const composed = new Map(SPECIES.filter((kind) => kind.painted || kind.maned).map((kind) => [kind.id, kind]));

/** The looks a dragon of this kind can be born with, [{ species, look }], or null: all of its kind have the same. */
export const looksOf = (species) => MANED_KINDS[composed.get(species)?.maned] ?? null;
const manedAs = ({ maned }, look) => MANED_KINDS[maned].find(({ species }) => species === look?.painted) ?? MANED_KINDS[maned][0];

/** The species whose painting this one uses: most have their own, one with a mane has that of its first look. */
export const paintingOf = (species, kinds = composed) => kinds.get(species)?.painted ?? looksOf(species)?.[0].species ?? species;

/** What is fixed for the kind stays, the rest differs from one dragon to the next. own, wild: { painted?: which look of its family, element?, style?, shape?, horns?, wings?, stature?, eyes?, tail?, fins?, back?, wears? } */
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
    if (!kind) return dragon;
    const { species, look: own } = kind.maned ? manedAs(kind, dragon.look) : { species: kind.painted, look: kind.look }, { painted, ...look } = lookOf(own, dragon.look);
    return { ...dragon, species, category: dragon.category ?? kind.category, look };
}
