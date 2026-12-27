// What the page of a dragon's parts (kit.js) works out. Pure, but for the chance.

/** The look without this part: there the dragon is again as its kind is. */
export const without = (look, part) => Object.fromEntries(Object.entries(look).filter(([key]) => key !== part));

const SOME = 0.4; // so many of all parts are others than those of the kind
/** Any look out of the parts there are. chance: () -> 0..1 */
export const anyLook = (parts, chance = Math.random) => Object.fromEntries(parts.filter(() => chance() < SOME).map(({ key, choices }) => [key, choices[Math.floor(chance() * choices.length)][1]]));

/** What it is made of, in one line. */
export const noteOf = ({ look }, triangles) => `${Object.entries(look).map(([key, value]) => `${key}: ${value}`).join(' · ') || 'wie gemalt'}\n${Math.round(triangles)} Dreiecke`;
