// Fins that grow along the tail and the back (dragon.look.back). high: px of a cell of the sheet (448), at the highest place; apart: from one ray or plate to the next;
// of: which colour of the dragon they have.
// sail: thin skin between soft rays. plates: a row of small smooth ones.
export const BACK_FINS = {
    sail: { high: 31, apart: 25, of: 'wing' },
    plates: { high: 27, apart: 21, of: 'horns' },
};

/** Where it begins, counted from the end of the tail, and where it is highest: shares of what is seen of the back (dragonBackLines.js). It ends where that ends, under the wing. */
export const RISE = { from: 0.1, top: 0.6 };

/** They were painted with stones on the back. */
export const NO_BACK_FINS = ['felsenpurzel', 'kieselkopf'];
