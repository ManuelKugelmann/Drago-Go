// What grows on the ledges of the hollow world, beside the openings of the caverns: by the element of each (public/art/base/ledge-<name>.webp, scripts/paint-ledges.py).
// Left and right of it; null: nothing there. What hangs and climbs is painted in the rock itself (public/art/deep/home.webp).
export const GROWS = {
    'cave-fire': [null, 'branch'],
    'cave-desert': ['branch', null],
    'cave-water': ['reed', 'moss'],
    'cave-forest': ['fern', 'mushroom'],
    'cave-mountain': ['crystal', 'moss'],
    nest: ['moss', 'fern'],
    nest2: ['fern', null],
    nest3: [null, 'moss'],
    pantry: ['mushroom', null],
    play: [null, 'fern'],
    nook: ['moss', null],
    sea: ['reed', null],
    gate: [null, 'moss'],
};
// What lies in an opening until it is cleared (public/art/base/heap-<name>.webp, scripts/cut-heaps.py); the others are shut by bare rock (heap.webp).
export const HEAPS = {
    'cave-fire': 'fire', 'cave-desert': 'desert', 'cave-water': 'water', 'cave-forest': 'forest', 'cave-ice': 'ice', 'cave-mountain': 'mountain', sea: 'water', gate: 'forest',
};
// how wide (halves of the opening), and how deep its foot is sunk into the ground (share of its height)
export const PLANTS = {
    fern: { size: 0.95, sunk: 0.05 }, moss: { size: 0.8, sunk: 0.08 }, mushroom: { size: 0.62, sunk: 0.04 }, reed: { size: 0.75, sunk: 0.04 }, crystal: { size: 0.7, sunk: 0.05 }, branch: { size: 0.9, sunk: 0.05 },
};
