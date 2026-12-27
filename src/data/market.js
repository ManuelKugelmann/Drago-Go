// The dragons' market (src/market/): what lies at its stalls, how it is counted, and what is said there.

/** What is traded. berry: the basket's berries (care/food.js); material: of the purse (care/materials.js); the others are treats (data/foods.js). one, many: how it is counted; loose: its name, uncounted; pack: what much of it comes in. small: cheap, see data/prices.js. */
export const GOODS = {
    chili: { art: 'things/food-chili', one: 'Chilischote', many: 'Chilischoten', loose: 'Chilischoten', pack: ['Korb', 'Körbe'], small: true },
    fig: { art: 'things/food-fig', one: 'Kaktusfeige', many: 'Kaktusfeigen', loose: 'Kaktusfeigen', pack: ['Korb', 'Körbe'] },
    nut: { art: 'things/food-nut', one: 'Haselnuss', many: 'Haselnüsse', loose: 'Haselnüsse', pack: ['Korb', 'Körbe'], small: true },
    berry: { art: 'things/berry', one: 'Beere', many: 'Beeren', loose: 'Beeren', pack: ['Korb', 'Körbe'], small: true },
    cress: { art: 'things/food-cress', one: 'Bund Kresse', many: 'Bund Kresse', loose: 'Kresse', pack: ['Kiste', 'Kisten'] },
    wood: { art: 'things/material-wood', material: true, one: 'Stück Holz', many: 'Stück Holz', loose: 'Holz', pack: ['Karren', 'Karren'], small: true },
    fibre: { art: 'things/material-fibre', material: true, one: 'Bund Fasern', many: 'Bund Fasern', loose: 'Fasern', pack: ['Ballen', 'Ballen'], small: true },
    stone: { art: 'things/material-stone', material: true, one: 'Stein', many: 'Steine', loose: 'Steine', pack: ['Karren', 'Karren'], small: true },
};

/** The stalls, side by side on the square, and what lies on their counters, from the left. to: the neighbour the arrow at its counter leads to. */
export const STALLS = {
    supplies: { goods: ['wood', 'fibre', 'stone'], to: 'fruit' },
    fruit: { goods: ['chili', 'fig', 'nut', 'berry', 'cress'], to: 'supplies' },
};

/** The till: what lies in its compartments, always in the same places. Whole euros, and from the grade on in which cents are reckoned with. */
export const TILL = { euros: [100, 200, 500, 1000, 2000, 5000], cents: [5, 10, 20, 50, 100, 200, 500, 1000] };

export const MARKET = {
    name: 'Markt',
    hello: 'Willkommen! Verkaufst du etwas, oder möchtest du etwas haben?',
    empty: 'Hast du nichts zum Verkaufen? Hilf mir an der Kasse, dann bekommst du Geld!',
    to: { supplies: 'Zum Stand mit Holz und Steinen', fruit: 'Zum Obststand' },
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
