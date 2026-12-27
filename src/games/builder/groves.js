// What grows on the banks of the bridge, for every land. Pure data. [picture (public/art/sprites/, or with its folder), cells from the edge of the bank
// outwards, cells behind the bridge, cells high, turned round]; light: the colour of the light there. The first ones are what a narrow window sees; the others stand farther out.
export const GROVES = {
    forest: {
        light: '#fff2d4',
        left: [['tree-oak', 2.3, 4, 4.7], ['tree-beech', 0.8, 6.8, 3.7], ['bush-wide', 4.1, 3.4, 1.2], ['tree-elm', 6, 6.4, 5.8, true], ['tree-poplar', 8.7, 5.2, 4.6], ['bush-tall', 10.2, 3.6, 1.5], ['tree-linden', 12.6, 6, 5.4, true]],
        right: [['tree-beech', 1.9, 4, 4.4], ['tree-elm', 4.9, 6.6, 5.6], ['bush-tall', 3.4, 3.3, 1.3], ['tree-poplar', 7.4, 4.8, 4.5], ['bush-wide', 9, 3.4, 1.2, true], ['tree-oak', 10.8, 6.2, 5.3, true]],
    },
    water: {
        light: '#e2ece4',
        left: [['tree-linden', 2.2, 4.2, 4.5], ['encounter/reeds-2', 3.9, 3.2, 1.5], ['tree-poplar', 5.4, 6.4, 5.4], ['bush-wide', 7.4, 3.5, 1.2], ['tree-beech', 9.2, 5.4, 4.5, true], ['tree-elm', 12.4, 6.4, 5.4, true]],
        right: [['tree-poplar', 1.9, 4.4, 4.6, true], ['tree-linden', 4.8, 6.4, 5.3, true], ['bush-wide', 3.3, 3.3, 1.2, true], ['encounter/reeds-2', 7, 3.2, 1.5, true], ['tree-beech', 8.6, 5, 4.4], ['tree-elm', 11.6, 6.2, 5.4]],
    },
    ice: {
        light: '#f2f6fb',
        left: [['adventure/snow-fir', 2.2, 4, 4.4], ['adventure/snow-fir-3', 0.9, 6.8, 3.6], ['adventure/snow-bush', 3.8, 3.3, 1.1], ['adventure/snow-fir-2', 4.6, 6, 4.9], ['adventure/snow-fir', 7.2, 4.8, 4.8, true], ['adventure/snow-fir-3', 9.4, 6.4, 5], ['adventure/snow-fir-2', 12, 5, 4.7, true]],
        right: [['adventure/snow-fir-2', 1.9, 4.2, 4.2], ['adventure/snow-fir-3', 3.9, 6.2, 4.8, true], ['adventure/snow-bush', 3.2, 3.3, 1.1, true], ['adventure/snow-fir', 6.6, 5, 4.8], ['adventure/snow-fir-2', 9, 6.4, 5, true], ['adventure/snow-fir-3', 11.8, 4.8, 4.6]],
    },
    desert: {
        light: '#f3d3a6',
        left: [['adventure/desert-palm', 2.3, 4, 4.4], ['adventure/desert-bush', 4.2, 3.2, 0.9], ['encounter/rock-sand-3', 6.4, 5.8, 1.9], ['adventure/desert-palm-3', 9, 5.2, 5, true], ['encounter/rock-sand', 11.8, 4.8, 1.6]],
        right: [['adventure/desert-palm-2', 1.9, 4.2, 4.1], ['encounter/rock-sand-2', 4.4, 5.2, 1.1], ['adventure/desert-palm-3', 7.6, 6, 5.2], ['adventure/desert-bush', 9.4, 3.3, 0.9, true], ['encounter/rock-sand-3', 11.4, 5.4, 2, true]],
    },
    fire: {
        light: '#b8968c',
        left: [['encounter/spikes-fire', 2.4, 4, 3.6], ['encounter/spikes-fire-slim', 1, 6.6, 3.2], ['encounter/rock-fire-3', 4.6, 3.6, 1.4], ['encounter/spikes-fire-slim', 6, 5.8, 4.2, true], ['encounter/rock-fire-2', 8.4, 4.4, 1.6], ['encounter/spikes-fire', 10.6, 5.6, 4.2, true]],
        right: [['encounter/spikes-fire-slim', 1.9, 4.2, 3.9], ['encounter/spikes-fire', 4.4, 6.2, 4.1, true], ['encounter/rock-fire', 3.4, 3.4, 1.2], ['encounter/rock-fire-2', 7.2, 4.6, 1.7], ['encounter/spikes-fire-slim', 9.2, 5.8, 4.4]],
    },
    mountain: {
        light: '#eceee6',
        left: [['tree-fir', 2.2, 4, 4.4], ['tree-spruce', 0.9, 6.8, 3.7], ['bush-tall', 3.9, 3.3, 1.2], ['tree-spruce', 4.7, 6, 5.1, true], ['tree-fir', 7.4, 5, 4.9, true], ['encounter/rock-2', 9.2, 3.8, 1.2], ['tree-elm', 10.8, 6.2, 5]],
        right: [['tree-spruce', 1.9, 4.2, 4.2], ['tree-fir', 3.9, 6.2, 5, true], ['bush-wide', 3.2, 3.3, 1.1], ['tree-spruce', 6.8, 4.8, 4.7, true], ['tree-elm', 9.4, 6.2, 5, true]],
    },
    sky: {
        light: '#d9daf3',
        left: [['tree-blossom', 2.3, 4, 4.4], ['tree-spruce', 0.9, 6.8, 3.6], ['tree-spruce', 5, 6, 5, true], ['tree-blossom', 8, 5, 4.7, true], ['tree-spruce', 10.8, 6, 5]],
        right: [['tree-spruce', 1.9, 4.2, 4.2], ['tree-blossom', 4.4, 6.2, 4.9, true], ['tree-spruce', 7.2, 5, 4.7, true], ['tree-blossom', 10, 6, 4.9]],
    },
};
