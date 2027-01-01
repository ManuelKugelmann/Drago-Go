// The free field of the farm (src/farm/free/): what stands round it, what the child is told. Metres; x to the right, z towards the child. Its beds: care/plots.js.

/** The wall of field stones behind it and at its sides, as it winds. */
export const WALL_LINE = [[-8.1, 7.5], [-7.7, 5], [-7.9, 2.2], [-7.3, -0.8], [-7.5, -3.6], [-7, -6.3], [-5.6, -8.3], [-3, -8.9], [-0.6, -8.5], [1.8, -9.1], [4.4, -8.8], [6.5, -7.6], [7.4, -5.4], [7.2, -2.6], [7.8, 0.2], [7.5, 2.4]];
/** The way that leads in from the front and ends among the beds. */
export const WAY_IN = [[4.6, 15], [4, 11], [2.7, 8.4], [1, 6.6], [-0.4, 5.4], [-1.2, 3.9]];
export const ROUND = [
    { art: 'sprites/tree-oak', x: -9.2, z: -10.4, high: 5.6 }, { art: 'sprites/tree-linden', x: -4.6, z: -11.6, high: 5 }, { art: 'sprites/tree-apple', x: 0.6, z: -10.7, high: 3.9 }, { art: 'sprites/tree-beech', x: 4.3, z: -12.4, high: 5.6 },
    { art: 'sprites/tree-apple', x: 8.4, z: -9.6, high: 3.7, turned: true }, { art: 'sprites/tree-elm', x: 12, z: -11.8, high: 5.4 }, { art: 'sprites/tree-fir', x: -13, z: -13, high: 6.2 }, { art: 'sprites/tree-spruce', x: -1.6, z: -15.6, high: 6.4 },
    { art: 'sprites/tree-fir', x: 7.6, z: -16, high: 6.4 }, { art: 'sprites/tree-oak', x: -7.4, z: -16.8, high: 6, turned: true }, { art: 'sprites/tree-spruce', x: 14.6, z: -17, high: 6.8 }, { art: 'sprites/tree-linden', x: 2.6, z: -19.5, high: 6 },
    { art: 'sprites/tree-beech', x: -14.4, z: -19.5, high: 6.4 }, { art: 'sprites/tree-elm', x: 10.5, z: -21, high: 6.4 }, { art: 'sprites/tree-fir', x: -4, z: -22.5, high: 6.8 },
    { art: 'sprites/tree-linden', x: -12.2, z: -4.8, high: 4.8 }, { art: 'encounter/bush', x: -9.4, z: -3, high: 1.4 }, { art: 'encounter/berry-bush', x: -9.5, z: 1.2, high: 1.3 }, { art: 'sprites/tree-oak', x: -12.6, z: 3.4, high: 5 },
    { art: 'encounter/bush', x: -9.9, z: 6.1, high: 1.5, turned: true }, { art: 'encounter/rock-2', x: 9, z: -3.7, high: 0.8 }, { art: 'encounter/bush', x: 9.6, z: -0.6, high: 1.5 }, { art: 'sprites/tree-apple', x: 11.8, z: -4.6, high: 4, turned: true },
    { art: 'encounter/rock-3', x: 8.2, z: 3.9, high: 0.9 }, { art: 'encounter/berry-bush', x: 9.5, z: 5.5, high: 1.3, turned: true }, { art: 'sprites/tree-beech', x: 13, z: 3, high: 5.2 }, { art: 'encounter/flowers', x: 7.1, z: 5.6, high: 0.75 },
    { art: 'encounter/flowers', x: -6.6, z: 7.3, high: 0.8 }, { art: 'encounter/flowers', x: -2.6, z: 9.2, high: 0.75, turned: true }, { art: 'encounter/flowers', x: 5.9, z: 9.4, high: 0.8 }, { art: 'sprites/reeds', x: -8.6, z: 9.4, high: 1.2 },
    { art: 'farm/well-far', x: 6.4, z: 5.1, high: 1.9 },
];

export const FREE = {
    name: 'Drachenacker', dig: 'Neues Beet', done: 'Fertig',
    start: 'Hier ist viel Platz! Mit der Schaufel legst du ein Beet an, wo du willst.',
    draw: 'Zieh mit dem Finger ein Beet auf die Wiese. Oder tipp ein Beet an.',
    chosen: 'Schieb es, dreh es am Fähnchen oder zieh an den Pflöcken.',
    away: 'Wieder Wiese', keep: 'So lassen', full: 'Mehr Beete passen hier nicht hin. Mach erst eins wieder zur Wiese.', tight: 'Da ist es zu eng. Hier passt es hin!',
    seeds: 'Was säen wir hier?',
};
