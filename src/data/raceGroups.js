// What grows together along the way of the "Drachenflug" and is one picture there (games/race/together.js), made of the pictures of the map.
// px: how wide its picture is; tall: its height as a share of that. foot: the colour of the ground it grows out of, tint: so much of it lies over everything; shade: how dark its shade is.
// parts, far to near: [picture, its middle, its width, its foot over the lower edge – all shares of the width –, how much haze lies over it, turned round].
const S = 'sprites/', leaf = `${S}tree-afar-linden`, oak = `${S}tree-afar-oak`, fir = `${S}tree-afar-fir`, bush = `${S}tree-afar-bush`, shrub = `${S}tree-afar-shrub`, grass = `${S}grass`, tuft = `${S}grass-tall`;
const MEADOW = '#8fa65a';
/** Blades at the foot of trees, none like the next. */
const blades = (many) => Array.from({ length: many }, (_, i) => [i % 3 ? grass : tuft, (i + 0.5) / many + 0.03 * Math.sin(i * 7), 0.1 * (0.8 + 0.3 * Math.sin(i * 5)), 0.012 * Math.max(0, Math.sin(i * 3)), 0, i % 2 === 1]);
const trees = (tall, parts) => ({ px: 384, tall, foot: MEADOW, tint: 0.05, shade: 0.42, parts: [...parts, ...blades(9)] });
const bank = (parts) => ({ px: 256, tall: 0.42, foot: MEADOW, tint: 0.24, shade: 0.2, parts });

export const RACE_GROUPS = {
    'meadow-grove': trees(0.8, [[fir, 0.2, 0.34, 0.09, 0.3], [leaf, 0.74, 0.46, 0.1, 0.28], [oak, 0.46, 0.6, 0.06, 0.1], [bush, 0.8, 0.34, 0.04, 0.06], [leaf, 0.24, 0.44, 0.03], [shrub, 0.5, 0.3, 0.02]]),
    'meadow-wood': trees(0.8, [[leaf, 0.3, 0.42, 0.1, 0.3, true], [fir, 0.82, 0.32, 0.09, 0.3], [fir, 0.66, 0.4, 0.07, 0.12], [oak, 0.31, 0.56, 0.05, 0.05, true], [bush, 0.62, 0.34, 0.03], [shrub, 0.13, 0.24, 0.02, 0, true]]),
    'meadow-thicket': trees(0.62, [[bush, 0.3, 0.5, 0.07, 0.2], [oak, 0.66, 0.5, 0.05, 0.1], [bush, 0.7, 0.46, 0.03, 0, true], [shrub, 0.28, 0.44, 0.02]]),
    'meadow-bank': bank([[grass, 0.16, 0.26, 0.03], [tuft, 0.38, 0.34, 0.04], [grass, 0.62, 0.3, 0.03, 0, true], [grass, 0.84, 0.24, 0.03], [tuft, 0.24, 0.3, 0, 0, true], [grass, 0.5, 0.24], [tuft, 0.76, 0.32]]),
    'meadow-blooms': bank([[tuft, 0.2, 0.34, 0.04], [`${S}flowers`, 0.52, 0.4, 0.03], [grass, 0.82, 0.28, 0.03], [grass, 0.3, 0.24, 0, 0, true], [tuft, 0.7, 0.3]]),
    'meadow-stones': bank([[tuft, 0.2, 0.36, 0.04], [`${S}rock`, 0.5, 0.26, 0.01], ['plants/fern', 0.76, 0.42, 0.03], [grass, 0.36, 0.22], [grass, 0.62, 0.2, 0, 0, true], [tuft, 0.87, 0.26]]),
};
