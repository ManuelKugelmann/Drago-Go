// The land under the "Drachenflug", by the category of the dragon that flies: its home, painted in calm colours.
// painting: what hangs behind it (public/art/<name>.webp) and where its horizon is (share of its height); from: so much of its width at the left is left out;
// veil: so much of the haze lies over all of it; own: the land keeps its `haze` instead of the light over the painting's horizon; wide: another one for windows that are wider than tall. place: the meeting place (data/meetings.js)
// whose light of the hour lies on the land, where it is not the one of the same name: over an open meadow the light night of the dark wood would be a day. Until it is there, or without it, drawn by code:
// sky: top, middle, at the horizon. sun: its colour. ridges: far to near, with `shape` of the skyline
// (peaks, hills, dunes, woods, volcano). haze: what far things fade into where no painting gives its own light (hazeOf in games/race/far.js).
// ground, way: painted textures (public/art/<name>.webp) with the colour drawn when a picture is missing, and
// `wash`, a veil of colour over the texture. edge: [dark rim, light rim] of the way. flow: the way is a river.
// marks: how strong the light ones of the long marks along the way are (0.06 where nothing is said; on ice they are scratches and stay stronger).
// blade: dark and light of the grass at its rim. dots: small things on the ground (colours of flowers or pebbles). bands: how strongly the ground is striped.
// sheets: the land is painted from above (scripts/paint-race-land.py): its way with the banks, its ground without a way, and the ground's own colour, its light and its shade; then ground, way, edge, blade, dots, bands and marks are only for when they are missing.
// snow: the same colours while snow lies outside, and foot: what everything grows out of then (games/race/white.js).
// leafy: the shade of trees that are not in the picture lies over painted ground (games/race/dapples.js).
// rim: what grows on both edges of the way, all along it, as plants. wood: what stands where the ground ends, so that no straight line is seen there: a wood's edge, dunes, rocks, clouds (games/race/wood.js).
// plants, far: what stands beside the way: [picture or group (raceGroups.js), width in metres, how often, look ('autumn': its leaves turned; 'sunk': its foot is under water)]; row: what stands in rows.
const SPRITES = 'sprites/', ADVENTURE = 'adventure/', ENCOUNTER = 'encounter/';
const flowers = [`${SPRITES}flowers`, 1.9, 3], bush = [`${SPRITES}bush`, 2.4, 2], rock = [`${SPRITES}rock`, 2, 1], berries = [`${SPRITES}berry-bush`, 2.3, 1], grass = [`${SPRITES}grass`, 1.6, 2], fence = `${SPRITES}fence`;
const AFAR = Object.fromEntries(['linden', 'oak', 'poplar', 'fir', 'spruce', 'bush', 'shrub'].map((kind) => [kind, `${SPRITES}tree-afar-${kind}`]));

export const RACE_LANDS = {
    forest: {
        place: 'meadow',
        painting: { art: 'deep/meadow-wide-behind', horizon: 0.475 },
        sky: ['#5fb4e6', '#a9dcf0', '#f3f6dc'], sun: '#fffbe0', haze: '#dcefd9',
        ridges: [['hills', '#a9cfc9'], ['hills', '#8dc49a'], ['woods', '#69a968']],
        ground: { art: `${ADVENTURE}ground-forest-floor`, color: '#9ccb7a', wash: 'rgb(98 128 38 / 0.42)' }, way: { art: `${ADVENTURE}ground-forest-low`, color: '#cda878', wash: 'rgb(150 104 54 / 0.4)' },
        edge: ['#7a6a3c', '#cfe59a'], blade: ['#5f9c43', '#a5d46a'], dots: ['#ffffff', '#ffd34f', '#f59ac0', '#8db4f0'], bands: 0.07,
        leafy: true,
        sheets: { way: 'race/forest-way', ground: 'race/forest-ground', tone: '#a3b06a', light: '#cdd27c', shade: '#6f9468' },
        snow: { tone: '#dfe7ee', light: '#f6f9fb', shade: '#b4c6d8', foot: '#e4ebf1' },
        rim: [['meadow-bank', 5, 6], ['meadow-blooms', 4.6, 2], ['meadow-stones', 4.8, 1]],
        wood: [{ kinds: [[AFAR.linden, 46], [AFAR.oak, 52], [AFAR.fir, 30]], every: 26, up: 3, veil: 0.5 }, { kinds: [[AFAR.bush, 44], [AFAR.shrub, 40], [AFAR.linden, 34]], every: 24, up: 0, veil: 0.28 }],
        plants: [[flowers[0], 1.9, 2], [AFAR.bush, 3.4, 2], [AFAR.shrub, 3.2, 2], ['meadow-bank', 3.6, 3], ['meadow-blooms', 3.2, 1]], far: [['meadow-grove', 16, 4], ['meadow-wood', 16, 4], ['meadow-thicket', 12, 3], [AFAR.oak, 9, 1]], row: [fence, 3.4],
    },
    mountain: {
        painting: { art: 'deep/mountain-wide-behind', horizon: 0.6 },
        sky: ['#4f9fe0', '#9fd2f2', '#eef6f4'], sun: '#ffffff', haze: '#dbe8ee',
        ridges: [['peaks', '#a8c2da'], ['peaks', '#86a5be'], ['hills', '#93bb7c']],
        ground: { art: `${ADVENTURE}ground-island-floor`, color: '#a3cc6a', wash: 'rgb(120 132 52 / 0.4)' }, way: { art: `${ADVENTURE}ground-cave-low`, color: '#d2bd97', wash: 'rgb(140 118 88 / 0.45)' },
        edge: ['#80764f', '#e0e6a0'], blade: ['#6f9c3f', '#c3d96c'], dots: ['#ffffff', '#ffe27a', '#e58ab5', '#9fa6b2'], bands: 0.07,
        leafy: true,
        sheets: { way: 'race/mountain-way', ground: 'race/mountain-ground', tone: '#a6ab60', light: '#c1c06e', shade: '#7a8a55' },
        rim: [['meadow-bank', 5, 4], ['meadow-stones', 4.8, 3], ['meadow-blooms', 4.6, 2]],
        wood: [{ kinds: [[AFAR.fir, 34], [AFAR.spruce, 34]], every: 16, up: 3, veil: 0.5 }, { kinds: [[AFAR.fir, 30], [AFAR.shrub, 38]], every: 22, up: 0, veil: 0.28 }],
        plants: [flowers, flowers, rock, [`${ADVENTURE}boulder`, 2.6, 2], grass, [`${SPRITES}tree-spruce`, 4.2, 2]], far: [[`${SPRITES}tree-spruce`, 6.5, 4], [`${SPRITES}tree-fir`, 6.5, 3], [`${ADVENTURE}boulder`, 5, 2], rock], row: [fence, 3.4],
    },
    ice: {
        painting: { art: 'deep/ice-behind', horizon: 0.64, from: 0.13, own: true, wide: { art: 'deep/mountain-wide-behind', horizon: 0.53, veil: 0.5, own: true } }, // snow stays a cool white
        sky: ['#5aa6e2', '#b3def5', '#fdf3ee'], sun: '#ffffff', haze: '#e4f1fa',
        ridges: [['peaks', '#bcd8ee'], ['peaks', '#9cc3e2'], ['woods', '#a5c8d6']],
        ground: { art: `${ADVENTURE}ground-snow-floor`, color: '#f1f8fd', wash: 'rgb(200 220 238 / 0.4)' }, way: { art: `${ADVENTURE}ground-snow-low`, color: '#b6dcf3', wash: 'rgb(108 166 210 / 0.42)' },
        edge: ['#7fb2d6', '#ffffff'], blade: ['#a9d2ec', '#ffffff'], dots: ['#ffffff', '#d5e9f8', '#bcdcf2'], bands: 0.05, marks: 0.12,
        sheets: { way: 'race/ice-way', ground: 'race/ice-ground', tone: '#dbe4ec', light: '#e7ebec', shade: '#d0deeb' },
        rim: [['snow-bank', 5, 4], ['snow-stones', 4.6, 2]],
        wood: [{ kinds: [[`${ADVENTURE}snow-fir`, 30], [`${ADVENTURE}snow-fir-2`, 32], [`${ADVENTURE}snow-fir-3`, 32]], every: 16, up: 3, veil: 0.5 }, { kinds: [[`${ADVENTURE}snow-fir`, 26], [`${ADVENTURE}snow-bush-empty`, 26], [`${ADVENTURE}snow-rock-2`, 30]], every: 22, up: 0, veil: 0.25 }],
        plants: [[`${ADVENTURE}snow-bush`, 2.4, 2], [`${ADVENTURE}snow-bush-empty`, 2.4, 2], [`${ADVENTURE}snow-rock`, 2.3, 1], [`${ADVENTURE}snow-rock-2`, 2.9, 1], [`${ADVENTURE}snow-fir`, 4.2, 1], [`${ADVENTURE}snow-fir-3`, 4.2, 1]], far: [[`${ADVENTURE}snow-fir`, 7, 2], [`${ADVENTURE}snow-fir-2`, 7.7, 2], [`${ADVENTURE}snow-fir-3`, 7.7, 2], [`${ADVENTURE}snow-rock-3`, 4.4, 1], [`${ADVENTURE}cave-crystal-blue`, 4, 1]], row: [`${ADVENTURE}snow-bush`, 2],
    },
    desert: {
        painting: { art: 'deep/desert-wide-behind', horizon: 0.475 },
        sky: ['#5db3e0', '#f9e2b4', '#ffd9a0'], sun: '#fff7da', haze: '#f2c583',
        ridges: [['mesa', '#e5b98f'], ['dunes', '#efc283'], ['dunes', '#eab56a']],
        ground: { art: `${ADVENTURE}ground-island-low`, color: '#f0d092', wash: 'rgb(196 124 58 / 0.5)' }, way: { art: `${ADVENTURE}ground-forest-low`, color: '#d9a868', wash: 'rgb(168 108 56 / 0.45)' },
        edge: ['#a9713c', '#fbe7b4'], blade: ['#b8a04e', '#dfcf7c'], dots: ['#fff1cf', '#d9a15c', '#c98c4c'], bands: 0.06,
        sheets: { way: 'race/desert-way', ground: 'race/desert-ground', tone: '#daae78', light: '#e9bf82', shade: '#bd9366' },
        rim: [['sand-stones', 4.6, 3], ['sand-thorns', 4.4, 3], ['sand-drift', 5, 1]],
        wood: [{ kinds: [[`${ENCOUNTER}rock-sand-2`, 40], [`${ADVENTURE}spot-sand-heap`, 76]], every: 30, up: 2, veil: 0.6 }, { kinds: [[`${ADVENTURE}spot-sand-heap`, 64], [`${ENCOUNTER}rock-sand-3`, 16], [`${ADVENTURE}desert-palm`, 30], [`${ADVENTURE}desert-bush`, 18]], every: 34, up: 0, veil: 0.38 }],
        plants: [[`${ADVENTURE}desert-bush`, 2.4, 1], [`${ENCOUNTER}rock-sand`, 2.4, 1], [`${ENCOUNTER}rock-sand-2`, 3, 2], [`${ENCOUNTER}rock-sand-3`, 2.7, 1], [`${ADVENTURE}spot-sand-heap`, 2.6, 2], grass], far: [[`${ADVENTURE}desert-palm`, 7, 2], [`${ADVENTURE}desert-palm-2`, 7, 2], [`${ADVENTURE}desert-palm-3`, 7, 2], [`${ADVENTURE}desert-bush`, 4.4, 2], [`${ADVENTURE}spot-sand-heap`, 6, 2], [`${ENCOUNTER}rock-sand-3`, 4.6, 1]], row: [`${ADVENTURE}desert-bush`, 1.8],
    },
    water: {
        painting: { art: 'deep/meadow-behind', horizon: 0.49, wide: { art: 'deep/meadow-wide-behind', horizon: 0.475 } },
        sky: ['#4fa9e2', '#a7def0', '#f2f8e4'], sun: '#ffffff', haze: '#d9f0ee', flow: true,
        ridges: [['hills', '#a5d2da'], ['hills', '#86c4b0'], ['woods', '#6fb58a']],
        ground: { art: `${ADVENTURE}ground-forest-floor`, color: '#a5d488', wash: 'rgb(92 132 52 / 0.4)' }, way: { art: `${ADVENTURE}ground-island-water`, color: '#6aa9b0', wash: 'rgb(70 138 132 / 0.5)' },
        edge: ['#d9c48e', '#f3e6bd'], blade: ['#5a9f52', '#a9dc7c'], dots: ['#ffffff', '#ffd34f', '#f59ac0'], bands: 0.06,
        leafy: true,
        sheets: { way: 'race/water-way', ground: 'race/water-ground', tone: '#95a15f', light: '#b1b76e', shade: '#687f53' },
        rim: [['meadow-bank', 5, 3], ['river-reeds', 4.6, 3], ['meadow-stones', 4.8, 1]],
        wood: [{ kinds: [[AFAR.linden, 44], [AFAR.poplar, 40], [AFAR.bush, 44]], every: 24, up: 3, veil: 0.5 }, { kinds: [[AFAR.bush, 40], [AFAR.shrub, 40], [`${SPRITES}reeds`, 20]], every: 20, up: 0, veil: 0.25 }],
        plants: [[`${SPRITES}reeds`, 2.4, 1], [`${ENCOUNTER}reeds-2`, 2.6, 2], ['garden/things/reeds-green', 2.9, 1], flowers, bush, rock, grass], far: [[`${SPRITES}tree-poplar`, 7.5, 2], [`${SPRITES}tree-beech`, 8, 2], [`${SPRITES}tree-linden`, 7.5, 1], bush, [`${SPRITES}tree-blossom`, 6.5, 1]], row: [`${SPRITES}reeds`, 2],
    },
    fire: {
        painting: { art: 'deep/fire-wide-behind', horizon: 0.5 },
        sky: ['#5a6cb4', '#f3a679', '#ffdf9e'], sun: '#fff0be', haze: '#d08a58',
        ridges: [['volcano', '#a3718c'], ['hills', '#b9777a'], ['woods', '#a8705f']],
        ground: { art: `${ADVENTURE}ground-forest-low`, color: '#dba268', wash: 'rgb(160 92 62 / 0.62)' }, way: { art: `${ADVENTURE}ground-forest-low`, color: '#a9654c', wash: 'rgb(104 50 50 / 0.62)' },
        edge: ['#5c3a3c', '#f0b272'], blade: ['#a5552f', '#f0a04c'], dots: ['#ffd27a', '#ff9d4d', '#8a5a4c'], bands: 0.07,
        sheets: { way: 'race/fire-way', ground: 'race/fire-ground', tone: '#67534b', light: '#725d52', shade: '#59463e' },
        rim: [['ash-stones', 4.6, 3], ['ash-spikes', 4.4, 1]],
        // nothing green grows before a volcano: spikes of rock (4 and 4.5 m high) and lava rocks
        wood: [{ kinds: [[`${ENCOUNTER}rock-fire-2`, 60], [`${ENCOUNTER}rock-fire-2`, 44], [`${ENCOUNTER}spikes-fire`, 40]], every: 34, up: 1, veil: 0.6 }, { kinds: [[`${ENCOUNTER}rock-fire-2`, 34], [`${ENCOUNTER}rock-fire`, 20], [`${ENCOUNTER}rock-fire-3`, 16], [`${ENCOUNTER}spikes-fire-slim`, 24]], every: 30, up: 0, veil: 0.35 }],
        plants: [[`${ENCOUNTER}rock-fire`, 2.4, 1], [`${ENCOUNTER}rock-fire-2`, 3, 2], [`${ENCOUNTER}rock-fire-3`, 2.7, 1], [`${ENCOUNTER}spikes-fire`, 4.2, 2], [`${ENCOUNTER}spikes-fire-slim`, 4.2, 2]], far: [[`${ENCOUNTER}spikes-fire`, 5.4, 3], [`${ENCOUNTER}spikes-fire-slim`, 4.5, 2], [`${ENCOUNTER}rock-fire-2`, 5.4, 1], [`${ENCOUNTER}rock-fire-3`, 5, 1]], row: [`${ENCOUNTER}rock-fire`, 1.7],
    },
    sky: {
        painting: { art: 'encounter-sky', horizon: 0.64, wide: { art: 'encounter-sky-wide', horizon: 0.645 } },
        sky: ['#4f86d6', '#a9cdf2', '#fbdfd4'], sun: '#fffbe6', haze: '#f3e6f2',
        ridges: [['woods', '#efd9ea'], ['woods', '#dcd9f3'], ['woods', '#c9d5f4']],
        ground: { art: `${ADVENTURE}ground-snow-floor`, color: '#f3f4ff', wash: 'rgb(208 204 240 / 0.5)' }, way: { art: `${ADVENTURE}ground-snow-low`, color: '#f6d3e2', wash: 'rgb(228 164 198 / 0.5)' },
        edge: ['#a79fdc', '#ffffff'], blade: ['#cfd6f6', '#ffffff'], dots: ['#ffffff', '#ffe27a', '#f7bcd8', '#a9d3f7'], bands: 0.05,
        sheets: { way: 'race/sky-way', ground: 'race/sky-ground', tone: '#e5e2e3', light: '#f5ede3', shade: '#cbcedf' },
        rim: [['cloud-bank', 5, 4], ['cloud-heap', 4.2, 2]],
        wood: [{ kinds: [['encounter/cloud-high', 60], ['encounter/cloud-wide', 76]], every: 34, up: 2, veil: 0.3 }, { kinds: [['encounter/cloud-wide', 60]], every: 28, up: -2, veil: 0.08 }],
        plants: [['encounter/cloud-high', 2.8, 3], ['encounter/cloud-wide', 3, 3], [`${ADVENTURE}cave-crystal-violet`, 2.2, 1]], far: [['encounter/cloud-high', 7, 4], ['encounter/cloud-wide', 7, 4], [`${SPRITES}tree-blossom`, 6, 1]], row: ['encounter/cloud-wide', 2.2],
    },
};

/** The arches of a gate, left to right (a gate has two to five): colour of the arch, of its ribbon, and the dark of both. */
export const LANE_COLORS = [['#b8604b', '#e3c0b2', '#7a4234'], ['#c99a48', '#ecd9ab', '#7d5f30'], ['#5b8fae', '#c3d8e2', '#355d78'], ['#6f9560', '#cbdcc0', '#44663d'], ['#87719f', '#d5cade', '#544570']];
