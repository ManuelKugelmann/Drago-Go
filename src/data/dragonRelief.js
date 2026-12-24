// What an element does with the forms of a dragon: the colour table (dragonElements.js) says which colour a spot has, this
// says how it changes where the skin bends, folds or stands out (src/dragons/painted/rig/relief.js; heights: public/art/dragons/relief/).
// What is flat stays as painted, and so do the dark lines and the eyes. All strengths 0..1 and a little more.
// light: lit from the upper left. dark: folds get darker. fold, proud: [colour, how much] of folds and of what stands out.
// sheen: [colour, how much, how small the spot is]. bands: light and dark runs over the bends, as on polished things.
// rainbow: the colours of the rainbow run along the body, as on mother-of-pearl.
export const RELIEF = {
    fire: { light: 0.5, fold: ['#ffcc40', 0.38], proud: ['#ffb359', 0.15] },
    ice: { light: 0.2, dark: 0.15, proud: ['#f5ffff', 0.65], sheen: ['#bfe6ff', 0.5, 26] },
    earth: { light: 0.6, dark: 0.45, proud: ['#edcc94', 0.45] },
    light: { light: 0.25, fold: ['#fff7bf', 0.2], proud: ['#fffff2', 0.7] },
    lightning: { light: 0.4, fold: ['#99edff', 0.32], proud: ['#fff299', 0.3] },
    poison: { light: 0.3, fold: ['#b3ff59', 0.28], sheen: ['#e6ffcc', 0.4, 20] },
    metal: { light: 0.6, dark: 0.4, proud: ['#cdd5de', 0.16], sheen: ['#dde4ec', 0.3, 5], bands: 0.04 },
    wood: { light: 0.5, dark: 0.2, fold: ['#6b9e33', 0.35], proud: ['#e6bd7a', 0.4] },
    plasma: { light: 0.3, fold: ['#80ffff', 0.3], sheen: ['#ffccff', 0.45, 14] },
    night: { light: 0.5, fold: ['#8c99ff', 0.3], proud: ['#bfccff', 0.45] },
    rainbow: { light: 0.4, rainbow: 0.24, proud: ['#ffffff', 0.35], sheen: ['#ffffff', 0.4, 20] },
};
