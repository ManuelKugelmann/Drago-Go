// The map of the story (src/data/story.js): the island by night, with an ember light at every place and the great fire on the summit. One sheet
// (scripts/draw-ember-map.py), torn into a piece for every place that holds one.
// All numbers are shares of the sheet, x to the right, y down. corners: where tears meet; a piece goes round its corners, and two pieces
// with the same two corners share the tear between them. light: where the ember light of the place burns on the sheet.
export const EMBER_MAP = {
    art: 'adventure/ember-map',
    shape: 900 / 600, // width by height
    corners: {
        topLeft: [0, 0], topRight: [1, 0], lowRight: [1, 1], lowLeft: [0, 1],
        top1: [0.36, 0], top2: [0.76, 0], left: [0, 0.6], right: [1, 0.75], low: [0.43, 1],
        slope: [0.41, 0.46], grove: [0.655, 0.45], bend: [0.67, 0.66], cliff: [0.79, 0.64], thicket: [0.235, 0.69], glade: [0.46, 0.69],
    },
    pieces: {
        'four-stones': { light: [0.1825, 0.7441], round: ['left', 'thicket', 'glade', 'low', 'lowLeft'] },
        sea: { light: [0.5853, 0.7575], round: ['glade', 'bend', 'cliff', 'right', 'lowRight', 'low'] },
        cavern: { light: [0.3651, 0.611], round: ['topLeft', 'top1', 'slope', 'glade', 'thicket', 'left'] },
        crystal: { light: [0.6034, 0.5606], round: ['slope', 'grove', 'bend', 'glade'] },
        forest: { light: [0.7155, 0.5152], round: ['top1', 'top2', 'cliff', 'bend', 'grove', 'slope'] },
        snow: { light: [0.8588, 0.5194], round: ['top2', 'topRight', 'right', 'cliff'] },
    },
};
