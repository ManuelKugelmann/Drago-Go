// Where the wooden signs of the caverns are fastened in the main cavern (public/art/deep/home.webp), in shares of the picture, chosen by eye in the painting.
// at: hangs: the edge of rock the ropes go over, in the middle between them; stands: where its posts are in the ground. turn: the way the wall there faces,
// degrees: above 0 its right end lies farther back (read off the slant of the painted edge); lean: how crooked it is, degrees.
export const HOLLOW_SIGNS = {
    'cave-ice': { at: [0.329, 0.238], turn: 24, lean: -0.75 },
    gate: { at: [0.618, 0.224], turn: -8, lean: 1 },
    nest3: { at: [0.104, 0.437], turn: 16, lean: 0.75 },
    sea: { at: [0.291, 0.442], turn: 12, lean: -1 },
    nest2: { at: [0.4875, 0.422], turn: -10, lean: 0.75 },
    'cave-mountain': { at: [0.758, 0.458], turn: -12, lean: -0.5 },
    'cave-forest': { at: [0.125, 0.727], turn: 12, lean: 1 },
    nook: { at: [0.367, 0.678], turn: 34, lean: -0.75 },
    play: { at: [0.5417, 0.573], turn: -22, lean: 0.5 },
    nest: { at: [0.508, 0.745], turn: -34, lean: -1 },
    'cave-water': { at: [0.825, 0.731], turn: 14, lean: 0.75 },
    pantry: { at: [0.462, 0.912], turn: -4, lean: 0.5 },
    'cave-fire': { at: [0.096, 0.929], turn: 22, lean: -1, stands: true },
    'cave-desert': { at: [0.637, 0.927], turn: -28, lean: 1, stands: true },
};
