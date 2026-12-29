// The mushroom a Pilzhuetchen as a 3D form wears (dragon.look.mushroom, src/dragons/form/cap.js); left out: the fly agaric, as it is painted.
// row: from under its rim up to its top: [how far out, how high over its seat, heights, how light, 0 .. 1]; below: up to this row it is seen from below, in the colour `under`, with gills (pores: with none); around: corners round it
// waves: [how many, how far they go out, how far up] at its rim; grain: what is drawn on it (shade.js), left out: strokes of a brush
// tints: of CAP_TINTS, those it has in nature as well; whole: the colour goes on under its rim
// warts: { rows: [[how far on its way up, how many]], size, high }: small lumps in the colour `wart`
export const MUSHROOMS = {
    fly: {
        tints: ['orange', 'yellow'],
        dark: '#8c2b20', light: '#dc7450', under: '#f1e6cf', wart: '#f1e5cd', around: 22, waves: [4, 0.006, 0.008], below: 2,
        row: [[0.12, 0.02, 0], [0.318, -0.03, 0], [0.34, -0.002, 0.05], [0.346, 0.07, 0.12], [0.333, 0.118, 0.3], [0.305, 0.168, 0.55], [0.24, 0.234, 0.85], [0.165, 0.274, 1], [0.08, 0.297, 1], [0, 0.302, 1]],
        warts: { rows: [[0.14, 8], [0.38, 7], [0.6, 5], [0.78, 3], [0.98, 1]], size: 0.043, high: 0.018 },
    },
    panther: {
        tints: ['grey', 'chestnut'],
        dark: '#5d3f2b', light: '#b48a5e', under: '#eadcc0', wart: '#ebdec4', around: 20, waves: [5, 0.008, 0.01], below: 2,
        row: [[0.12, 0.02, 0], [0.315, -0.022, 0], [0.336, 0.006, 0.05], [0.342, 0.075, 0.12], [0.326, 0.12, 0.32], [0.292, 0.17, 0.6], [0.225, 0.224, 0.85], [0.15, 0.259, 1], [0.075, 0.28, 1], [0, 0.285, 1]],
        warts: { rows: [[0.18, 10], [0.4, 8], [0.62, 6], [0.8, 3], [0.98, 1]], size: 0.034, high: 0.015 },
    },
    boletus: {
        tints: ['chestnut', 'bronze', 'cream'],
        dark: '#5f3820', light: '#ad7441', under: '#e3d3a0', around: 22, waves: [4, 0.012, 0.012], below: 3, pores: true,
        row: [[0.12, 0.02, 0], [0.27, -0.035, 0], [0.325, -0.018, 0], [0.342, 0.022, 0.05], [0.35, 0.075, 0.25], [0.33, 0.15, 0.5], [0.27, 0.225, 0.8], [0.17, 0.275, 1], [0, 0.297, 0.9]],
    },
    chanterelle: {
        tints: ['orange', 'grey', 'violet'], whole: true,
        dark: '#b8701c', light: '#eab64e', under: '#d9973a', around: 28, waves: [5, 0.026, 0.026], below: 3,
        row: [[0.17, -0.02, 0], [0.255, 0, 0], [0.31, 0.075, 0], [0.365, 0.165, 0.6], [0.374, 0.186, 1], [0.32, 0.196, 0.95], [0.21, 0.182, 0.7], [0.09, 0.168, 0.35], [0, 0.163, 0.2]],
    },
    parasol: {
        tints: ['tan', 'grey'],
        dark: '#a07a50', light: '#e6d5b2', under: '#f1e6cd', wart: '#8a6340', around: 20, waves: [5, 0.01, 0.014], below: 2,
        row: [[0.12, 0.03, 0], [0.34, 0.012, 0], [0.382, 0.022, 0.75], [0.378, 0.05, 1], [0.29, 0.12, 0.95], [0.17, 0.165, 0.8], [0.09, 0.19, 0.4], [0.055, 0.215, 0.05], [0, 0.228, 0]],
        warts: { rows: [[0.2, 13], [0.32, 11], [0.45, 8]], size: 0.026, high: 0.005 },
    },
    morel: {
        tints: ['grey', 'chestnut'],
        dark: '#8a6538', light: '#c8a468', under: '#e0cfa4', around: 16, waves: [3, 0.01, 0], below: 1, grain: 'comb',
        row: [[0.12, 0.02, 0], [0.3, -0.025, 0.3], [0.325, 0.03, 0.6], [0.318, 0.1, 0.8], [0.292, 0.17, 0.9], [0.252, 0.24, 1], [0.2, 0.305, 1], [0.135, 0.36, 1], [0.065, 0.398, 1], [0, 0.41, 1]],
    },
    russula: {
        tints: ['red', 'violet', 'green', 'yellow', 'blue'],
        dark: '#84405a', light: '#c98592', under: '#f4ead8', around: 24, waves: [5, 0.014, 0.018], below: 2,
        row: [[0.12, 0.03, 0], [0.32, 0.002, 0], [0.352, 0.022, 0.15], [0.356, 0.075, 0.5], [0.3, 0.14, 0.9], [0.19, 0.17, 0.8], [0.08, 0.162, 0.45], [0, 0.156, 0.3]],
    },
};
/** Other colours for a cap (dragon.look.capTint): [dark, light]. */
export const CAP_TINTS = {
    red: ['#8a2a22', '#cb5a45'], orange: ['#a4521f', '#e2934a'], yellow: ['#a58231', '#e8cb70'], green: ['#4e6540', '#98ad75'], blue: ['#42607a', '#8caec0'], violet: ['#553f6c', '#9a84b8'],
    chestnut: ['#54281c', '#99553a'], bronze: ['#3a3022', '#75624a'], tan: ['#87633f', '#c9a273'], grey: ['#4c4a4a', '#94908a'], cream: ['#a99473', '#eaddc0'],
};
/** Where it sits on the head it was painted for: the middle of its seat and which way is up there. */
export const CAP_SEAT = { middle: [0.058, 0.874, 0], up: [-0.314, 0.949, 0] };
/** Out of a hundred that are born now so many have a cap in another colour than usual. */
export const TINTED = 45;
/** Out of a hundred that are born now so many wear the fly agaric; the others share the rest evenly. */
export const FLY_AGARICS = 30;
/** species, look -> one of MUSHROOMS, or null: no kind for that */
export const mushroomOf = ({ species, look }) => (species === 'pilzhuetchen' ? MUSHROOMS[Object.hasOwn(MUSHROOMS, look?.mushroom ?? '') ? look.mushroom : 'fly'] : null);
