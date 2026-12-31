// The ways to the market, and the landscape in which they lie (src/station/ways.js). One painting for upright windows and one for wide ones: public/art/deep/<art>-behind.webp with its distances (scripts/cut-places.py), under the valley of the hollow world (scripts/under-valley.py).
// legs: on foot it is one short piece of a game, another every day; from, to: the grades it is played in (games/games.js).
export const WAYS = {
    name: 'Zum Markt',
    ask: 'Wie kommen wir zum Markt?',
    foot: { name: 'Zu Fuß', legs: [{ id: 'path', from: 1 }, { id: 'hike', from: 1 }, { id: 'ride', from: 2 }, { id: 'builder', from: 1, to: 1 }] },
    cart: { name: 'Karrenweg' },
    train: { name: 'Bahnhof' },
};

// wide, high: its size, points; horizon and all spots in shares of it. top: this height of the painting lies at the same share of the window. stand: where the dragon waits, tall: how high it is there, as a share of the painting's height.
// sun: the magic sun over the valley behind the hills (scripts/under-valley.py), as in data/backdrops.js: by night it shines on.
// places: at: the middle of what is tapped, wide, high: how large that is; way: where the dragon walks to it.
export const WAY_PAINTINGS = {
    tall: {
        art: 'ways', wide: 1152, high: 2176, horizon: 0.52, top: 0.78, stand: [0.47, 0.877], tall: 0.15, sun: { at: [0.5, 0.37], reach: [0.34, 0.17] },
        places: {
            foot: { at: [0.15, 0.672], wide: 0.24, high: 0.12, way: [[0.43, 0.729], [0.22, 0.681], [0.12, 0.623]] },
            cart: { at: [0.48, 0.607], wide: 0.24, high: 0.1, way: [[0.49, 0.697], [0.49, 0.649]] },
            train: { at: [0.82, 0.58], wide: 0.24, high: 0.13, way: [[0.58, 0.697], [0.69, 0.649]] },
        },
    },
    wide: {
        art: 'ways-wide', wide: 2048, high: 1152, horizon: 0.4, top: 0.72, stand: [0.528, 0.87], tall: 0.25, sun: { at: [0.503, 0.17], reach: [0.15, 0.12] },
        places: {
            foot: { at: [0.17, 0.74], wide: 0.16, high: 0.22, way: [[0.4, 0.86], [0.213, 0.83], [0.2, 0.67], [0.174, 0.5]] },
            cart: { at: [0.483, 0.5], wide: 0.24, high: 0.18, way: [[0.5, 0.65], [0.483, 0.575]] },
            train: { at: [0.798, 0.5], wide: 0.17, high: 0.27, way: [[0.618, 0.8], [0.72, 0.62]] },
        },
    },
};
