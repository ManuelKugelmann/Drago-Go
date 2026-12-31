// The ways to the market. They begin round the ledge before the station of the main cavern and are tapped there (src/base/hollow/market-ways.js); by train one goes through the station itself.
// after: what must be known before a way is there (data/unlocks.js); from: the first grade it is there for.
// legs: such a way is one short piece of a game, another every day; from, to: the grades it is played in (games/games.js). What the cart does: station/trip.js.
export const WAYS = {
    foot: { name: 'Zu Fuß', after: 'market', legs: [{ id: 'path', from: 1 }, { id: 'hike', from: 1 }, { id: 'builder', from: 1, to: 1 }] },
    slide: { name: 'Rutsche', after: 'market', from: 2, legs: [{ id: 'ride', from: 2 }] },
    cart: { name: 'Karren', after: 'cart' },
};
export const WHICH_WAY = 'Wie kommen wir zum Markt?';
