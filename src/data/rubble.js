// What lies about in a cavern until somebody clears it away, piece by piece (rules: src/clear/heap.js; public/art/clear/, scripts/break-rocks.py).
// high: in world units, a grown dragon is 2; hits: right answers it takes; gives: what of it goes into the purse (src/care/materials.js). art: another picture, that neither cracks nor leaves a pile.
export const RUBBLE = {
    'boulder-1': { name: 'Felsbrocken', high: 1.1, hits: 2, gives: { stone: 2 } },
    'boulder-2': { name: 'Hoher Fels', high: 1.75, hits: 2, gives: { stone: 3 } },
    'boulder-3': { name: 'Stein', high: 0.95, hits: 1, gives: { stone: 1 } },
    log: { name: 'Baumstamm', high: 0.7, hits: 1, gives: { wood: 2 } },
    crystal: { name: 'Kristall', high: 1.25, hits: 2, gives: { crystal: 2 } },
    reeds: { name: 'Hohes Gras', high: 1.1, hits: 1, gives: { fibre: 2 }, art: 'encounter/reeds' },
};

// Where the pieces lie before a cavern is discovered (DISCOVERIES in data/base.js), seen in its painting (data/worlds.js): x: share of the width,
// tall: how high a grown dragon would be seen there, so how near it is.
export const HEAPS_IN = {
    play: [
        { id: 'a', kind: 'boulder-1', x: 0.36, tall: 0.18 },
        { id: 'b', kind: 'log', x: 0.61, tall: 0.15 },
        { id: 'c', kind: 'reeds', x: 0.69, tall: 0.115 },
        { id: 'd', kind: 'boulder-3', x: 0.42, tall: 0.115 },
        { id: 'e', kind: 'boulder-3', x: 0.55, tall: 0.085 },
    ],
    nook: [
        { id: 'a', kind: 'boulder-2', x: 0.37, tall: 0.18 },
        { id: 'b', kind: 'boulder-3', x: 0.63, tall: 0.17 },
        { id: 'c', kind: 'crystal', x: 0.6, tall: 0.115 },
        { id: 'd', kind: 'log', x: 0.42, tall: 0.1 },
        { id: 'e', kind: 'reeds', x: 0.52, tall: 0.085 },
    ],
    sea: [
        { id: 'a', kind: 'boulder-1', x: 0.36, tall: 0.18 },
        { id: 'b', kind: 'boulder-2', x: 0.66, tall: 0.15 },
        { id: 'c', kind: 'log', x: 0.46, tall: 0.125 },
        { id: 'd', kind: 'crystal', x: 0.62, tall: 0.105 },
        { id: 'e', kind: 'reeds', x: 0.36, tall: 0.1 },
        { id: 'f', kind: 'boulder-3', x: 0.52, tall: 0.085 },
        { id: 'g', kind: 'boulder-1', x: 0.6, tall: 0.07 },
    ],
};

// What comes by itself in an open cavern (src/clear/daily.js), by its view, and where there is room for it, away from who lives there.
export const GROWS = {
    'cave-ice': ['crystal', 'boulder-3'],
    'cave-fire': ['boulder-3', 'boulder-1'],
    'cave-mountain': ['crystal', 'boulder-3', 'boulder-1'],
    'cave-forest': ['log', 'reeds'],
    'cave-water': ['reeds', 'boulder-3', 'log'],
    play: ['log', 'reeds', 'boulder-3'],
    nook: ['boulder-3', 'crystal'],
    any: ['boulder-3', 'log', 'reeds'],
};
const BY_THE_WAY = [{ x: 0.4, tall: 0.15 }, { x: 0.63, tall: 0.15 }]; // the caverns with nests at both sides
export const SPOTS = {
    ...Object.fromEntries(['cave-fire', 'cave-ice', 'cave-water', 'cave-desert', 'cave-forest', 'cave-mountain', 'nests'].map((view) => [view, BY_THE_WAY])),
    pantry: [{ x: 0.5, tall: 0.15 }],
    play: [{ x: 0.54, tall: 0.15 }, { x: 0.36, tall: 0.15 }],
    nook: [{ x: 0.6, tall: 0.18 }, { x: 0.46, tall: 0.09 }],
};
