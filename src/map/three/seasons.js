// The season on the real map: what turns with it is what grows. The painted tones of the map are those of summer; the other three are told here as tones what is green goes over into.
// The hollow world has no seasons (SUMMER). Pure numbers for the shaders (view/solid/season.js), which get how much of each season there is just now.

export const SUMMER = [0, 0, 0, 0];
/** from, to, share: of seasonsNow() (src/season.js). -> [spring, autumn, winter: 0 .. 1 each, summer is the rest, 1 when the leaves are off the trees] */
export function seasonMix({ from, to, share }) {
    const [spring, autumn, winter] = ['spring', 'autumn', 'winter'].map((season) => (from === season ? 1 - share : 0) + (to === season ? share : 0));
    return [spring, autumn, winter, winter >= 0.5 ? 1 : 0];
}

/** What meadows, hedges and gardens turn to: a factor in spring, else a tone for what is as light as the middle of a meadow, and how far they go over into it. Winter grass is pale, not dead. */
export const LAWN = { spring: [1.02, 1.03, 0.87], autumn: { tone: [1.16, 1.06, 0.58], much: 0.42 }, winter: { tone: [1.10, 1.05, 0.78], much: 0.86 } };
/** Tall grass and reeds, dry. */
export const STRAW = [0.83, 0.71, 0.46];
/** The leaves of autumn, from tree to tree: gold, amber, copper, a dull red, a green that yellows. */
export const TURNED = [[0.93, 0.74, 0.32], [0.90, 0.61, 0.28], [0.82, 0.50, 0.29], [0.76, 0.41, 0.31], [0.74, 0.74, 0.36]];
/** The first leaves of the year. */
export const YOUNG = [0.76, 0.84, 0.42];
/** Bare twigs in the light, as a crown of them is seen: a warm grey. */
export const TWIGS = [0.70, 0.60, 0.52];
/** The two sides of a bare bough: where the sunny one begins and is whole, in which light it lies, how dark the shady one is and the line along that. */
export const SIDES = { edge: [0.24, 0.38], lit: [1.06, 1.05, 1.00], shade: 0.84, line: 0.55 };
/** The shade of a crown in another colour than green, as a factor on that colour. */
export const SHADED = [0.44, 0.40, 0.50];
/** Bushes: how far they go over into the colours of the trees; some of them are evergreen. */
export const BUSHES = { much: 0.72, evergreen: 0.35 };
