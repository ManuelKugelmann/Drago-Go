// The errand (src/errand/): what the dragons eat is reckoned in the kitchen, written on a list, fetched from the market and eaten together. How much they eat, by grade, and what is said.
// each: what one eats at a meal; days: for how many days is bought; rows: so many goods at the most; buy: so many of one good at the most (who does not multiply yet pays every piece by itself).
export const APPETITE = [
    { from: 1, each: [1, 2, 3], days: [1], rows: 2, buy: 4 },
    { from: 2, each: [2, 3, 4, 5], days: [1], rows: 2, buy: 9 },
    { from: 3, each: [1, 2, 3, 4, 5], days: [1, 2], rows: 3, buy: 9 },
    { from: 5, each: [1, 2, 3], days: [2, 3], rows: 3, buy: 9 },
];

/** From this class on it is said at the table how heavy a piece is, and asked how much everybody gets of that: to share out a handful is no sum there. What one piece may weigh, gram. */
export const WEIGHED_FROM = 5;
export const PIECE_GRAMS = { berry: [12, 15, 18], nut: [3, 4], fig: [90, 110, 120], chili: [15, 25], cress: [40, 45, 60], carrot: [60, 75, 80], potato: [100, 120, 150], tomato: [80, 90, 110], pumpkin: [800, 900, 1200], bread: [500, 750] };

/** Of these a meal can be a fruit salad as well as a soup, cut in the game Obstsalat. */
export const FRUITS = ['berry', 'fig', 'nut'];

export const ERRAND = {
    name: 'Einkauf',
    cook: 'Kochen',
    salad: 'Obstsalat',
    cuts: 'Heute machen wir Obstsalat! Hilfst du beim Schneiden?',
    list: 'Zettel',
    enough: 'Es ist genug für alle da. Heute müssen wir nicht einkaufen!',
    written: 'Fertig ist der Zettel! Kommst du mit zum Markt?',
    go: 'Zum Markt',
    meal: 'Essen ist fertig!',
    eaten: ['Mmh, war das gut!', 'Danke! Jetzt sind alle satt.', 'Mmh! Du kaufst gut ein!'],
    bought: 'Alles auf dem Zettel! Komm, wir tragen es heim.',
    purse: (money) => `Hier ist das Geld für den Einkauf: ${money}.`,
    // what a dragon says that would like to go shopping, and when a list is still waiting
    asks: ['In der Küche fehlt etwas. Schreiben wir einen Einkaufszettel?', 'Der Vorrat geht zu Ende. Rechnest du mit mir aus, was wir brauchen?', 'Wir haben fast nichts mehr zu essen. Gehen wir einkaufen?'],
    waits: ['Unser Einkaufszettel ist noch nicht fertig. Gehen wir zum Markt?', 'Es fehlt noch etwas vom Zettel. Kommst du mit einkaufen?'],
};
