// What grows together along the way of the "Drachenflug" and is one picture there (games/race/together.js), made of the pictures of the map.
// px: how wide its picture is; tall: its height as a share of that. foot: the colour of the ground it grows out of, tint: so much of it lies over everything; shade: how dark its shade is.
// parts, far to near: [picture, its middle, its width, its foot over the lower edge – all shares of the width –, how much haze lies over it, turned round].
const S = 'sprites/', leaf = `${S}tree-afar-linden`, oak = `${S}tree-afar-oak`, fir = `${S}tree-afar-fir`, bush = `${S}tree-afar-bush`, shrub = `${S}tree-afar-shrub`, grass = `${S}grass`, tuft = `${S}grass-tall`;
const A = 'adventure/', E = 'encounter/', CLOUD = `${E}cloud-wide`, HEAP = `${E}cloud-high`;
const MEADOW = '#8fa65a', SNOW = { foot: '#dbe4ec', tint: 0.12 }, SAND = { foot: '#daae78', tint: 0.18 }, ASH = { foot: '#67534b', tint: 0.12 }, SKY = { foot: '#ece8ee', tint: 0.1, shade: 0 }; // the ground of each land
/** Blades at the foot of trees, none like the next. */
const blades = (many) => Array.from({ length: many }, (_, i) => [i % 3 ? grass : tuft, (i + 0.5) / many + 0.03 * Math.sin(i * 7), 0.1 * (0.8 + 0.3 * Math.sin(i * 5)), 0.012 * Math.max(0, Math.sin(i * 3)), 0, i % 2 === 1]);
const trees = (tall, parts) => ({ px: 384, tall, foot: MEADOW, tint: 0.05, shade: 0.42, parts: [...parts, ...blades(9)] });
const bank = (parts, more = {}) => ({ px: 256, tall: 0.42, foot: MEADOW, tint: 0.24, shade: 0.2, ...more, parts });

export const RACE_GROUPS = {
    'meadow-grove': trees(0.8, [[fir, 0.2, 0.34, 0.09, 0.3], [leaf, 0.74, 0.46, 0.1, 0.28], [oak, 0.46, 0.6, 0.06, 0.1], [bush, 0.8, 0.34, 0.04, 0.06], [leaf, 0.24, 0.44, 0.03], [shrub, 0.5, 0.3, 0.02]]),
    'meadow-wood': trees(0.8, [[leaf, 0.3, 0.42, 0.1, 0.3, true], [fir, 0.82, 0.32, 0.09, 0.3], [fir, 0.66, 0.4, 0.07, 0.12], [oak, 0.31, 0.56, 0.05, 0.05, true], [bush, 0.62, 0.34, 0.03], [shrub, 0.13, 0.24, 0.02, 0, true]]),
    'meadow-thicket': trees(0.62, [[bush, 0.3, 0.5, 0.07, 0.2], [oak, 0.66, 0.5, 0.05, 0.1], [bush, 0.7, 0.46, 0.03, 0, true], [shrub, 0.28, 0.44, 0.02]]),
    'meadow-bank': bank([[grass, 0.16, 0.26, 0.03], [tuft, 0.38, 0.34, 0.04], [grass, 0.62, 0.3, 0.03, 0, true], [grass, 0.84, 0.24, 0.03], [tuft, 0.24, 0.3, 0, 0, true], [grass, 0.5, 0.24], [tuft, 0.76, 0.32]]),
    'meadow-blooms': bank([[tuft, 0.2, 0.34, 0.04], [`${S}flowers`, 0.52, 0.4, 0.03], [grass, 0.82, 0.28, 0.03], [grass, 0.3, 0.24, 0, 0, true], [tuft, 0.7, 0.3]]),
    'meadow-stones': bank([[tuft, 0.2, 0.36, 0.04], [`${S}rock`, 0.5, 0.26, 0.01], ['plants/fern', 0.76, 0.42, 0.03], [grass, 0.36, 0.22], [grass, 0.62, 0.2, 0, 0, true], [tuft, 0.87, 0.26]]),
    'river-reeds': bank([[tuft, 0.16, 0.3, 0.04], [`${E}reeds-2`, 0.4, 0.34, 0.03], [grass, 0.72, 0.3, 0.03, 0, true], [`${S}reeds`, 0.62, 0.3], [tuft, 0.88, 0.24]], { tall: 0.5 }),
    'snow-bank': bank([[`${A}snow-drift`, 0.3, 0.5, 0.03], [`${A}snow-bush-empty`, 0.66, 0.34, 0.03], [`${A}snow-drift`, 0.76, 0.4, 0, 0, true], [`${A}snow-rock-3`, 0.2, 0.18]], SNOW),
    'snow-stones': bank([[`${A}snow-rock-2`, 0.36, 0.4, 0.03], [`${A}snow-bush-empty-2`, 0.72, 0.36, 0.03, 0, true], [`${A}snow-drift`, 0.5, 0.42]], SNOW),
    'sand-stones': bank([[`${E}rock-sand-2`, 0.3, 0.4, 0.03], [`${A}desert-bush-empty`, 0.66, 0.26, 0.03], [`${E}rock-sand`, 0.84, 0.15], [`${E}rock-sand-2`, 0.56, 0.2, 0, 0, true]], SAND),
    'sand-thorns': bank([[`${S}valley-thorn`, 0.28, 0.3, 0.03], [`${E}rock-sand-3`, 0.6, 0.15, 0.03, 0, true], [`${A}desert-bush-empty-2`, 0.8, 0.24, 0.02], [`${E}rock-sand`, 0.44, 0.12]], SAND),
    'sand-drift': bank([[`${A}spot-sand-heap`, 0.42, 0.74, 0.02], [`${E}rock-sand-2`, 0.78, 0.2]], { ...SAND, tall: 0.34 }),
    'ash-stones': bank([[`${E}rock-fire-2`, 0.32, 0.42, 0.03], [`${E}rock-fire-3`, 0.66, 0.2, 0.03, 0, true], [`${E}rock-fire`, 0.82, 0.24], [`${E}rock-fire-2`, 0.52, 0.22]], ASH),
    'ash-spikes': bank([[`${E}spikes-fire-slim`, 0.24, 0.16, 0.03], [`${E}rock-fire`, 0.5, 0.18, 0.02, 0, true], [`${E}spikes-fire`, 0.76, 0.3, 0.02]], { ...ASH, tall: 0.5 }),
    'cloud-bank': bank([[CLOUD, 0.26, 0.5, 0.04, 0.12], [HEAP, 0.74, 0.36, 0.04, 0.12, true], [CLOUD, 0.66, 0.6, 0, 0, true], [HEAP, 0.22, 0.3]], SKY),
    'cloud-heap': bank([[HEAP, 0.3, 0.42, 0.05, 0.14, true], [HEAP, 0.62, 0.52, 0.02], [CLOUD, 0.42, 0.66]], { ...SKY, tall: 0.5 }),
};
