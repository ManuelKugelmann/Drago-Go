// How natural the colours of the dragons are. All of them pass one rule (dragons/painted/calm.js) that holds strong colours back, like pigments of earth, stone and plants.
/** The one number to turn: 0 as they were painted, 1 calm, 1.5 calmer still. */
export const HELD_BACK = 1;

/** Those that keep more of their colours, as a share of it: a species for its own colours, an element wherever it is. */
/** Whose strong reds get deeper and earthier, from the red of lacquer towards brick: 0..1. */
export const BRICK = { pilzhuetchen: 1 };

export const LESS = { species: { pilzhuetchen: 0.45 }, element: { plasma: 0.55 } }; // the red cap of a fly agaric; plasma has to be striking
