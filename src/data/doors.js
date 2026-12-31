// What waits behind the magic portals on the map (src/map/doors.js), by the kind of place they float at: at a library something to read, at a bakery the kitchen.
// at: classes of the map's points of interest; games: ids (src/games/games.js); lands: places of the adventure (src/data/islands.js) that are there on some days instead of a
// game, as soon as one of the child's dragons may enter them; market: whether the dragons' market (src/market/) is there on some days; finds: what the dragon brings along from there (src/care/materials.js).
// The first line that knows a place counts. Left out on purpose: graveyards, hospitals, bars, water to swim in, stations with rails.
export const BEHIND = [
    { at: ['library', 'school', 'college', 'university', 'books'], games: ['story', 'bridge', 'sentence', 'articles', 'gems', 'trio', 'hike'], finds: { fibre: 2 } },
    { at: ['bakery', 'cafe', 'restaurant', 'fast_food', 'ice_cream'], games: ['kitchen', 'slice', 'compare'], finds: { wood: 2 } },
    { at: ['supermarket', 'marketplace', 'greengrocer', 'deli'], games: ['compare', 'slice', 'kitchen'], market: true, finds: { wood: 1, fibre: 1 } },
    { at: ['place_of_worship', 'town_hall'], games: ['clock', 'pyramid', 'gems'], lands: ['crystal', 'four-stones'], finds: { stone: 2 } },
    { at: ['castle', 'museum', 'monument', 'attraction', 'art_gallery', 'theatre'], games: ['dig', 'treasure', 'maze', 'pyramid', 'ember', 'gears'], lands: ['cavern', 'sea', 'crystal', 'four-stones'], finds: { stone: 1, crystal: 1 } },
    { at: ['pitch', 'stadium', 'sports_centre', 'playground', 'athletics', 'golf'], games: ['race', 'double', 'ride', 'lovers', 'pairs'], lands: ['snow', 'oasis'], finds: { fibre: 1, wood: 1 } },
    { at: ['park', 'garden', 'picnic_site', 'campsite', 'viewpoint'], games: ['sudoku', 'path', 'hike', 'builder', 'race', 'lovers', 'pairs'], lands: ['forest', 'four-stones', 'oasis', 'snow'], finds: { wood: 1, fibre: 1 } },
];

/** Games that lie in the land of a kind of dragon: behind a portal in a valley in the land of those who live there (landInside in src/map/outdoors.js), and so it is seen in the portal. */
export const IN_A_LAND = ['ride', 'builder', 'race'];
export const landSeen = (game, lives) => (lives && IN_A_LAND.includes(game) ? `encounter-${lives}` : null);

/** On one day of so many there is a place of the adventure behind a portal that can have one. */
export const LAND_EVERY = 3;
/** And on one day of so many the market, where it can be. */
export const MARKET_EVERY = 2;

/** What is in the purse, for one and for more: { stone: 2 } is „2 Steine“. */
export const FINDS = { stone: ['1 Stein', 'Steine'], wood: ['1 Stück Holz', 'Stück Holz'], crystal: ['1 Kristall', 'Kristalle'], fibre: ['1 Bündel Gras', 'Bündel Gras'] };
