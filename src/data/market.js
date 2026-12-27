// The dragons' market (src/market/): what lies at the stalls, how it is counted, and what is said there.

/** What the fruit stall has, from the left. food: 'berries' is the basket's berries (care/food.js), else a treat of data/foods.js. one, many: how it is counted. small: cheap, see data/prices.js. */
export const GOODS = {
    chili: { art: 'things/food-chili', one: 'Chilischote', many: 'Chilischoten', small: true },
    fig: { art: 'things/food-fig', one: 'Kaktusfeige', many: 'Kaktusfeigen' },
    nut: { art: 'things/food-nut', one: 'Haselnuss', many: 'Haselnüsse', small: true },
    berry: { art: 'things/berry', one: 'Beere', many: 'Beeren', small: true },
    cress: { art: 'things/food-cress', one: 'Bund Kresse', many: 'Bund Kresse' },
};

/** The till: what lies in its compartments, always in the same places. Whole euros, and from the grade on in which cents are reckoned with. */
export const TILL = { euros: [100, 200, 500, 1000, 2000, 5000], cents: [5, 10, 20, 50, 100, 200, 500, 1000] };

export const MARKET = {
    name: 'Markt',
    hello: 'Willkommen! Verkaufst du etwas, oder möchtest du etwas haben?',
    empty: 'Dein Korb ist leer. Hilf mir an der Kasse, dann bekommst du Geld!',
    pay: 'Bezahlen',
    help: 'Beim Zählen helfen',
    lay: (goods, price) => `${goods}, je ${price}. Leg das Geld genau hin!`,
    layOne: (goods, price) => `${goods}: ${price}. Leg das Geld genau hin!`,
    dear: 'Dafür reicht dein Geld noch nicht. Verkauf mir etwas, oder hilf an der Kasse!',
    full: 'Davon passt nichts mehr in deinen Korb.',
    paid: ['Genau richtig!', 'Stimmt genau, danke!', 'Das passt genau!'],
    much: (have, off) => `Da liegen ${have}. Das sind ${off} zu viel.`,
    little: (have, off) => `Da liegen ${have}. Es fehlen noch ${off}.`,
    shown: 'Schau, so geht es:',
    bye: (stars) => (stars === 1 ? 'Für dein Geld bekommst du 1 Stern.' : `Für dein Geld bekommst du ${stars} Sterne.`),
};
