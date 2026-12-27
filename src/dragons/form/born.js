// How a dragon of a kind is built that is born now: on two legs or on four, and how its neck goes into its skull. Told by its own number, so the same dragon is always built the same. Pure.
import { BUILT } from '../../data/dragonForms.js';
import { NECKS } from '../../data/dragonNecks.js';
import { hashText, seeded } from '../random.js';

const LOW = 'raptor'; // on four legs its face would be in the grass
const LONG = ['swan', 'long']; // statures (dragonStatures.js) with a long neck already

/** seed: its number, species, stature: what it has of that -> { gait?, neck? } for its look */
export function builtAtBirth(seed, species, stature, { shown, four, neck: necked } = BUILT) {
    if (!shown) return {};
    const chanceOf = (what) => seeded((seed ^ hashText(what)) >>> 0), legs = chanceOf('gait')() * 100 < (four[species] ?? four.others), chance = chanceOf('neck');
    const names = Object.keys(NECKS).filter((name) => !(legs && name === LOW)), has = !LONG.includes(stature) && chance() * 100 < necked;
    return { ...(legs && { gait: 'four' }), ...(has && { neck: names[Math.floor(chance() * names.length)] }) };
}
