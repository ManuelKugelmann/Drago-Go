// What is built on the farm: what it costs, whether it can be built now, what it does for the harvest. Pure. Stored as `built` in the farm (crops.js).
import { BUILDS } from '../data/farmBuilds.js';
import { MATERIALS, enough, validMaterials } from './materials.js';

/** Only what there is, each once. */
export const validBuilt = (value) => Object.keys(BUILDS).filter((id) => Array.isArray(value) && value.includes(id));

/** Whether the farm shows what can be built: not before the child has anything to build with. */
export const buildsShown = (farm, purse) => farm.built.length > 0 || MATERIALS.some((kind) => validMaterials(purse)[kind] > 0);

/** What a purse lacks for it: { wood: 2 }; empty when it can be built. */
export function lacks(id, purse) {
    const have = validMaterials(purse), { price } = BUILDS[id];
    return Object.fromEntries(Object.entries(price).filter(([kind, many]) => have[kind] < many).map(([kind, many]) => [kind, many - have[kind]]));
}

/** The farm with it, or the same farm if it stands already or the purse does not hold its price. */
export const build = (farm, id, purse) => (BUILDS[id] && !farm.built.includes(id) && enough(purse, BUILDS[id].price) ? { ...farm, built: validBuilt([...farm.built, id]) } : farm);

/** So much more every harvest of this crop gives. */
export const extraOf = (crop, built) => built.filter((id) => BUILDS[id].helps.includes(crop)).length;
