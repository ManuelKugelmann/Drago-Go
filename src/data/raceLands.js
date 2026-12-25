// The land under the "Drachenflug", by the category of the dragon that flies: its home, painted in calm colours.
// painting: what hangs behind it (public/art/<name>.webp) and where its horizon is (share of its height); from: so much of its width at the left is left out;
// veil: so much of the haze lies over all of it; own: the land keeps its `haze` instead of the light over the painting's horizon; wide: another one for windows that are wider than tall. Until it is there, or without it, drawn by code:
// sky: top, middle, at the horizon. sun: its colour. ridges: far to near, with `shape` of the skyline
// (peaks, hills, dunes, woods, volcano). haze: what far things fade into where no painting gives its own light (hazeOf in games/race/far.js).
// ground, way: painted textures (public/art/<name>.webp) with the colour drawn when a picture is missing, and
// `wash`, a veil of colour over the texture. edge: [dark rim, light rim] of the way. flow: the way is a river.
// blade: dark and light of the grass at its rim. dots: small things on the ground (colours of flowers or pebbles). bands: how strongly the ground is striped.
// plants, far: what stands beside the way: [picture, width in metres, how often, look ('autumn': its leaves turned; 'sunk': its foot is under water)]; row: what stands in rows; strip: the low things on the two strips between the lanes.
const SPRITES = 'sprites/', ADVENTURE = 'adventure/';
const flowers = [`${SPRITES}flowers`, 1.9, 3], bush = [`${SPRITES}bush`, 2.4, 2], rock = [`${SPRITES}rock`, 2, 1], berries = [`${SPRITES}berry-bush`, 2.3, 1], grass = [`${SPRITES}grass`, 1.6, 2], fence = `${SPRITES}fence`;
const tuft = ['encounter/grass', 0.9, 1], blooms = ['encounter/flowers', 0.9, 1]; // the quieter paintings of the meeting places

export const RACE_LANDS = {
    forest: {
        painting: { art: 'deep/meadow-wide-behind', horizon: 0.475 },
        sky: ['#5fb4e6', '#a9dcf0', '#f3f6dc'], sun: '#fffbe0', haze: '#dcefd9',
        ridges: [['hills', '#a9cfc9'], ['hills', '#8dc49a'], ['woods', '#69a968']],
        ground: { art: `${ADVENTURE}ground-forest-floor`, color: '#9ccb7a', wash: 'rgb(98 128 38 / 0.42)' }, way: { art: `${ADVENTURE}ground-forest-low`, color: '#cda878', wash: 'rgb(150 104 54 / 0.4)' },
        edge: ['#7a6a3c', '#cfe59a'], blade: ['#5f9c43', '#a5d46a'], dots: ['#ffffff', '#ffd34f', '#f59ac0', '#8db4f0'], bands: 0.07,
        plants: [flowers, bush, berries, grass, [`${SPRITES}tree-linden`, 7, 2], [`${SPRITES}tree-apple`, 5.6, 1]], far: [[`${SPRITES}tree-oak`, 8.5, 3], [`${SPRITES}tree-linden`, 8, 2], [`${SPRITES}tree-fir`, 6.5, 2], [`${SPRITES}tree-blossom`, 7, 1], bush], row: [fence, 3.4], strip: [tuft, tuft, blooms],
    },
    mountain: {
        painting: { art: 'deep/mountain-wide-behind', horizon: 0.6 },
        sky: ['#4f9fe0', '#9fd2f2', '#eef6f4'], sun: '#ffffff', haze: '#dbe8ee',
        ridges: [['peaks', '#a8c2da'], ['peaks', '#86a5be'], ['hills', '#93bb7c']],
        ground: { art: `${ADVENTURE}ground-island-floor`, color: '#a3cc6a', wash: 'rgb(120 132 52 / 0.4)' }, way: { art: `${ADVENTURE}ground-cave-low`, color: '#d2bd97', wash: 'rgb(140 118 88 / 0.45)' },
        edge: ['#80764f', '#e0e6a0'], blade: ['#6f9c3f', '#c3d96c'], dots: ['#ffffff', '#ffe27a', '#e58ab5', '#9fa6b2'], bands: 0.07,
        plants: [flowers, flowers, rock, [`${ADVENTURE}boulder`, 2.6, 2], grass, [`${SPRITES}tree-spruce`, 5, 2]], far: [[`${SPRITES}tree-spruce`, 6.5, 4], [`${SPRITES}tree-fir`, 6.5, 3], [`${ADVENTURE}boulder`, 5, 2], rock], row: [fence, 3.4], strip: [tuft, tuft, blooms],
    },
    ice: {
        painting: { art: 'deep/ice-behind', horizon: 0.64, from: 0.13, own: true, wide: { art: 'deep/mountain-wide-behind', horizon: 0.53, veil: 0.5, own: true } }, // snow stays a cool white
        sky: ['#5aa6e2', '#b3def5', '#fdf3ee'], sun: '#ffffff', haze: '#e4f1fa',
        ridges: [['peaks', '#bcd8ee'], ['peaks', '#9cc3e2'], ['woods', '#a5c8d6']],
        ground: { art: `${ADVENTURE}ground-snow-floor`, color: '#f1f8fd', wash: 'rgb(200 220 238 / 0.4)' }, way: { art: `${ADVENTURE}ground-snow-low`, color: '#b6dcf3', wash: 'rgb(108 166 210 / 0.42)' },
        edge: ['#7fb2d6', '#ffffff'], blade: ['#a9d2ec', '#ffffff'], dots: ['#ffffff', '#d5e9f8', '#bcdcf2'], bands: 0.05,
        plants: [[`${ADVENTURE}snow-bush`, 2.4, 2], [`${ADVENTURE}snow-bush-empty`, 2.4, 2], [`${ADVENTURE}snow-rock`, 2.3, 2], [`${ADVENTURE}snow-fir`, 5, 2]], far: [[`${ADVENTURE}snow-fir`, 7, 6], [`${ADVENTURE}snow-rock`, 4, 1], [`${ADVENTURE}cave-crystal-blue`, 4, 1]], row: [`${ADVENTURE}snow-bush`, 2], strip: [[`${ADVENTURE}snow-drift`, 1, 4], [`${ADVENTURE}snow-drift`, 0.7, 3], [`${ADVENTURE}snow-rock`, 0.7, 1]],
    },
    desert: {
        painting: { art: 'deep/desert-wide-behind', horizon: 0.475 },
        sky: ['#5db3e0', '#f9e2b4', '#ffd9a0'], sun: '#fff7da', haze: '#f2c583',
        ridges: [['mesa', '#e5b98f'], ['dunes', '#efc283'], ['dunes', '#eab56a']],
        ground: { art: `${ADVENTURE}ground-island-low`, color: '#f0d092', wash: 'rgb(196 124 58 / 0.5)' }, way: { art: `${ADVENTURE}ground-forest-low`, color: '#d9a868', wash: 'rgb(168 108 56 / 0.45)' },
        edge: ['#a9713c', '#fbe7b4'], blade: ['#b8a04e', '#dfcf7c'], dots: ['#fff1cf', '#d9a15c', '#c98c4c'], bands: 0.06,
        plants: [['cactus', 2.4, 3], [`${ADVENTURE}boulder`, 2.4, 2], [`${ADVENTURE}spot-sand-heap`, 2.6, 2], rock, grass], far: [['cactus', 4.4, 3], ['palm', 7, 3], [`${ADVENTURE}spot-sand-heap`, 6, 2], [`${ADVENTURE}boulder`, 4, 1]], row: ['cactus', 1.8], strip: [[`${SPRITES}grass-seed`, 1, 2], [`${SPRITES}grass-tall`, 0.9, 1]],
    },
    water: {
        painting: { art: 'deep/meadow-behind', horizon: 0.49, wide: { art: 'deep/meadow-wide-behind', horizon: 0.475 } },
        sky: ['#4fa9e2', '#a7def0', '#f2f8e4'], sun: '#ffffff', haze: '#d9f0ee', flow: true,
        ridges: [['hills', '#a5d2da'], ['hills', '#86c4b0'], ['woods', '#6fb58a']],
        ground: { art: `${ADVENTURE}ground-forest-floor`, color: '#a5d488', wash: 'rgb(92 132 52 / 0.4)' }, way: { art: `${ADVENTURE}ground-island-water`, color: '#5bb3dc', wash: 'rgb(48 128 176 / 0.34)' },
        edge: ['#d9c48e', '#f3e6bd'], blade: ['#5a9f52', '#a9dc7c'], dots: ['#ffffff', '#ffd34f', '#f59ac0'], bands: 0.06,
        plants: [[`${SPRITES}reeds`, 2.4, 4], flowers, bush, rock, grass], far: [[`${SPRITES}tree-poplar`, 7.5, 3], [`${SPRITES}tree-linden`, 7.5, 2], bush, [`${SPRITES}tree-blossom`, 6.5, 1]], row: [`${SPRITES}reeds`, 2], strip: [['encounter/lily-pad', 0.9, 3], ['encounter/lily-pad', 0.6, 2], ['encounter/lily-flower', 0.55, 2, 'sunk']],
    },
    fire: {
        painting: { art: 'deep/fire-wide-behind', horizon: 0.5 },
        sky: ['#5a6cb4', '#f3a679', '#ffdf9e'], sun: '#fff0be', haze: '#d08a58',
        ridges: [['volcano', '#a3718c'], ['hills', '#b9777a'], ['woods', '#a8705f']],
        ground: { art: `${ADVENTURE}ground-forest-low`, color: '#dba268', wash: 'rgb(160 92 62 / 0.62)' }, way: { art: `${ADVENTURE}ground-forest-low`, color: '#a9654c', wash: 'rgb(104 50 50 / 0.62)' },
        edge: ['#5c3a3c', '#f0b272'], blade: ['#a5552f', '#f0a04c'], dots: ['#ffd27a', '#ff9d4d', '#8a5a4c'], bands: 0.07,
        plants: [[`${ADVENTURE}boulder`, 2.6, 3], [`${SPRITES}bush`, 2.3, 2, 'autumn'], grass, rock, [`${SPRITES}tree-linden`, 5.6, 2, 'autumn']], far: [[`${SPRITES}tree-oak`, 7.5, 3, 'autumn'], [`${SPRITES}tree-linden`, 7, 2, 'autumn'], [`${ADVENTURE}boulder`, 4.6, 2]], row: [`${ADVENTURE}boulder`, 1.7], strip: [[`${SPRITES}grass-seed`, 1, 2], [`${SPRITES}grass-tall`, 0.9, 1]],
    },
    sky: {
        painting: { art: 'encounter-sky', horizon: 0.64 },
        sky: ['#4f86d6', '#a9cdf2', '#fbdfd4'], sun: '#fffbe6', haze: '#f3e6f2',
        ridges: [['woods', '#efd9ea'], ['woods', '#dcd9f3'], ['woods', '#c9d5f4']],
        ground: { art: `${ADVENTURE}ground-snow-floor`, color: '#f3f4ff', wash: 'rgb(208 204 240 / 0.5)' }, way: { art: `${ADVENTURE}ground-snow-low`, color: '#f6d3e2', wash: 'rgb(228 164 198 / 0.5)' },
        edge: ['#a79fdc', '#ffffff'], blade: ['#cfd6f6', '#ffffff'], dots: ['#ffffff', '#ffe27a', '#f7bcd8', '#a9d3f7'], bands: 0.05,
        plants: [['encounter/cloud-high', 2.8, 3], ['encounter/cloud-wide', 3, 3], [`${ADVENTURE}cave-crystal-violet`, 2.2, 1]], far: [['encounter/cloud-high', 7, 4], ['encounter/cloud-wide', 7, 4], [`${SPRITES}tree-blossom`, 6, 1]], row: ['encounter/cloud-wide', 2.2], strip: [['encounter/cloud-wide', 1, 1]],
    },
};

/** The three lanes, left to right: colour of the arch, of its ribbon, and the dark of both. */
export const LANE_COLORS = [['#cd6a53', '#efcabc', '#8a4636'], ['#d8a546', '#f3e2b7', '#86632c'], ['#5a9bbf', '#cee3ed', '#2f6180']];
