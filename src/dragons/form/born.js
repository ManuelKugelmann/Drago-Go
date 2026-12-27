// How a dragon of a kind is built that is born now: as its kind usually is, or by chance on two legs or on four and with another neck. Told by its own number, so the same dragon is always built the same. Pure.
import { BORN, KIND_BUILDS, WINGS_OF_SORT } from '../../data/dragonBuilds.js';
import { MATERIALS, SORTS_OF } from '../../data/dragonGrowths.js';
import { FLY_AGARICS, MUSHROOMS, TINTED } from '../../data/dragonMushrooms.js';
import { NECKS } from '../../data/dragonNecks.js';
import { WING_TYPES } from '../../data/dragonWingTypes.js';
import { hashText, seeded } from '../random.js';

const LOW = 'raptor'; // on four legs its face would be in the grass
const LONG = ['swan', 'long']; // statures (dragonStatures.js) with a long neck already

/** seed: its number, species -> { mushroom, capTint } for its look, only what differs from a red fly agaric */
export function mushroomAtBirth(seed, species) {
    if (species !== 'pilzhuetchen') return {};
    const chance = seeded((seed ^ hashText('mushroom')) >>> 0), others = Object.keys(MUSHROOMS).filter((name) => name !== 'fly');
    const mushroom = chance() * 100 < FLY_AGARICS ? 'fly' : others[Math.floor(chance() * others.length)], { tints } = MUSHROOMS[mushroom], capTint = chance() * 100 < TINTED && tints[Math.floor(chance() * tints.length)];
    return { ...(mushroom !== 'fly' && { mushroom }), ...(capTint && { capTint }) };
}

/** seed: its number, species -> { sort, sortTint } for its look: which leaves, ferns or crystals grow on it; {}: those of its kind */
export function sortAtBirth(seed, species) {
    const { sorts, often } = SORTS_OF[species] ?? {}, chance = seeded((seed ^ hashText('sort')) >>> 0);
    if (!sorts || chance() * 100 >= often) return {};
    const sort = sorts[Math.floor(chance() * sorts.length)], { tints } = MATERIALS[sort], sortTint = tints[Math.floor(chance() * tints.length)];
    return { sort, ...(sortTint !== tints[0] && { sortTint }) };
}

/** seed: its number, kind -> the build of its kind, { gait?, neck?, stature?, wingType? }, or null: it is built by chance */
export const typicalAtBirth = (seed, kind, { shown, typical } = BORN) => (shown && seeded((seed ^ hashText('typical')) >>> 0)() * 100 < typical ? KIND_BUILDS[kind] ?? null : null);

/** Wings of leaves or crystals go with the sort of those that grow on it. */
export const wingsLike = (wingType, sort) => (WING_TYPES[wingType]?.grows && Object.hasOwn(WINGS_OF_SORT, sort ?? '') ? WINGS_OF_SORT[sort] : wingType);

/** seed: its number, species, stature: what it has of that -> { gait?, neck? } for its look */
export function builtAtBirth(seed, species, stature, { shown, four, neck: necked } = BORN) {
    if (!shown) return {};
    const chanceOf = (what) => seeded((seed ^ hashText(what)) >>> 0), legs = chanceOf('gait')() * 100 < (four[species] ?? four.others), chance = chanceOf('neck');
    const names = Object.keys(NECKS).filter((name) => !(legs && name === LOW)), has = !LONG.includes(stature) && chance() * 100 < necked;
    return { ...(legs && { gait: 'four' }), ...(has && { neck: names[Math.floor(chance() * names.length)] }) };
}
