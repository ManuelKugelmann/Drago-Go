// What the child has gathered while clearing up: one purse for the whole home, garden and field. Pure.
// Stored under the key `materials` as { stone, wood, crystal, fibre }, whole numbers from 0 up.
export const MATERIALS = ['stone', 'wood', 'crystal', 'fibre'];

const whole = (value) => (Number.isInteger(value) && value > 0 ? value : 0);

/** A stored purse with everything unknown or broken removed; also of a price or a find, of which only some kinds are named. */
export const validMaterials = (value) => Object.fromEntries(MATERIALS.map((kind) => [kind, whole(value?.[kind])]));

/** The purse with what was found in it. */
export function gather(purse, found) {
    const have = validMaterials(purse), more = validMaterials(found);
    return Object.fromEntries(MATERIALS.map((kind) => [kind, have[kind] + more[kind]]));
}

/** Whether the purse holds all of a price. */
export function enough(purse, price) {
    const have = validMaterials(purse), costs = validMaterials(price);
    return MATERIALS.every((kind) => have[kind] >= costs[kind]);
}

/** The purse when the price is paid; the same purse if it does not hold all of it. */
export function spend(purse, price) {
    if (!enough(purse, price)) return purse;
    const have = validMaterials(purse), costs = validMaterials(price);
    return Object.fromEntries(MATERIALS.map((kind) => [kind, have[kind] - costs[kind]]));
}
