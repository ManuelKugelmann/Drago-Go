// The adventure's own map: a small level the dragon walks, with one spot for every place (src/data/islands.js).
// Ground as in islands.js with theme 'island': ~ sea   , sand path   . grass   T tree   R rock   = river   @ where a dragon stands
// that has not been anywhere yet. A digit is the spot of places[digit - 1]; * is the spot of the finale.
// A new place needs a digit here: tests/adventure-world.test.mjs is red until every place has a spot that can be reached.
// A spot blocks its tile; keep the tile in front of it (one row down) free of trees, or the place hides behind them.
// Places on the same side lie five rows apart, so the sign of one does not lie on the picture of the next.
export const WORLD = {
    id: 'world',
    name: 'Abenteuer',
    // How the map lies in the picture: so many tiles across where the dragon stands and never fewer than so many down, a tile
    // at most so many CSS px; the eye stays over the middle and stops following so far from the far and the near end (shares
    // of the picture's height), so the summit stands under the title, not under an empty sky, and the start not over empty water.
    fit: { across: 9, down: 8, most: 64, back: 0.66, front: 0.22 },

    spot: 1.4, // a place's picture against a thing's in a level: larger than the trees around it
    places: ['four-stones', 'sea', 'cavern', 'crystal', 'forest', 'snow', 'oasis'],
    rows: [
        '~~~~~~~~~',
        '~~RR*RR~~',
        '~~.R,R.~~',
        '~.7.,...~',
        '~..,,.T.~',
        '~T..,...~',
        '~...,.6.~',
        '~T..,,..~',
        '~.5.,..T~',
        '~..,,...~',
        '~T..,...~',
        '~...,.4.~',
        '~T..,,..~',
        '~.3.,..T~',
        '~..,,...~',
        '~...,..T~',
        '~T..,.2.~',
        '~...,,..~',
        '~.1.,..T~',
        '~..,,...~',
        '~~.@,..~~',
        '~~~~~~~~~',
    ],
};
