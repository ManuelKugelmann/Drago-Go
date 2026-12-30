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
    sea: [ // the last ones lie on the shore
        { id: 'a', kind: 'boulder-1', x: 0.45, tall: 0.19, small: 0.8 },
        { id: 'b', kind: 'boulder-2', x: 0.61, tall: 0.155 },
        { id: 'c', kind: 'log', x: 0.43, tall: 0.125 },
        { id: 'd', kind: 'crystal', x: 0.56, tall: 0.112 },
        { id: 'e', kind: 'reeds', x: 0.445, tall: 0.088 },
        { id: 'f', kind: 'boulder-3', x: 0.505, tall: 0.085 },
        { id: 'g', kind: 'boulder-1', x: 0.575, tall: 0.086 },
    ],
    // what a dragon leads the child to: three right answers. It stands beside the first piece, towards the middle; the others lie where it does not hide them
    library: [{ id: 'a', kind: 'boulder-1', x: 0.4, tall: 0.15 }, { id: 'b', kind: 'log', x: 0.52, tall: 0.115 }],
    garden: [{ id: 'a', kind: 'log', x: 0.38, tall: 0.16 }, { id: 'b', kind: 'boulder-3', x: 0.52, tall: 0.115 }, { id: 'c', kind: 'reeds', x: 0.45, tall: 0.085 }],
    market: [{ id: 'a', kind: 'boulder-2', x: 0.6, tall: 0.15 }, { id: 'b', kind: 'boulder-3', x: 0.49, tall: 0.105 }],
    hollow: [{ id: 'a', kind: 'crystal', x: 0.4, tall: 0.15 }, { id: 'b', kind: 'boulder-3', x: 0.52, tall: 0.105 }],
};

// What comes by itself in an open cavern (src/clear/daily.js), by its view, and where there is room for it, away from who lives there.
export const GROWS = {
    'cave-ice': ['crystal', 'boulder-3'],
    'cave-fire': ['boulder-3', 'boulder-1'],
    'cave-mountain': ['crystal', 'boulder-3', 'boulder-1'],
    'cave-forest': ['log', 'reeds'],
    'cave-water': ['reeds', 'boulder-3', 'log'],
    'cave-desert': ['boulder-3', 'boulder-1', 'log'],
    play: ['log', 'reeds', 'boulder-3'],
    nook: ['log', 'crystal'], // wood for the hearth
    any: ['boulder-3', 'log', 'reeds'],
};

// What the pieces look like in a cavern where no moss grows, by its view (src/clear/coat.js): their own colours times these, and what lies on them in its place.
export const COATS = {
    'cave-fire': { own: [0.64, 0.56, 0.53], moss: [0.6, 0.47, 0.41] }, // basalt under ash
    'cave-desert': { own: [1.08, 0.94, 0.76], moss: [1.5, 1.24, 0.9] }, // sand
    'cave-ice': { own: [1.12, 1.22, 1.34], moss: [2, 2.1, 2.2] }, // snow
};
export const SPOTS = {
    // on the way between the nests, one farther away and one nearer, but behind the dragon that comes to the child (flight.front in worlds.js)
    'cave-fire': [{ x: 0.56, tall: 0.11 }, { x: 0.48, tall: 0.18 }],
    'cave-ice': [{ x: 0.55, tall: 0.12 }, { x: 0.47, tall: 0.16 }],
    'cave-water': [{ x: 0.54, tall: 0.12 }, { x: 0.47, tall: 0.16 }],
    'cave-desert': [{ x: 0.55, tall: 0.1 }, { x: 0.59, tall: 0.16 }],
    'cave-forest': [{ x: 0.55, tall: 0.11 }, { x: 0.5, tall: 0.17 }],
    'cave-mountain': [{ x: 0.56, tall: 0.1 }, { x: 0.6, tall: 0.14 }],
    nests: [{ x: 0.5, tall: 0.1 }, { x: 0.57, tall: 0.16 }],
    pantry: [{ x: 0.5, tall: 0.15 }],
    play: [{ x: 0.54, tall: 0.15 }, { x: 0.36, tall: 0.15 }],
    nook: [{ x: 0.52, tall: 0.15 }], // before the hearth; elsewhere lanterns, lectern and slate are in the way
};
