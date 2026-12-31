// The dragons' market (src/market/): what lies at its stalls, how it is counted, and what is said there.

/** What is traded. berry: the basket's berries (care/food.js); material: of the purse (care/materials.js); the others are treats (data/foods.js); home: grown for one's own kitchen, no stall trades it. one, many: how it is counted; loose: its name, uncounted; pack: what much of it comes in. small: cheap, see data/prices.js. */
export const GOODS = {
    chili: { art: 'things/food-chili', one: 'Chilischote', many: 'Chilischoten', loose: 'Chilischoten', pack: ['Korb', 'Körbe'], small: true },
    fig: { art: 'things/food-fig', one: 'Kaktusfeige', many: 'Kaktusfeigen', loose: 'Kaktusfeigen', pack: ['Korb', 'Körbe'] },
    nut: { art: 'things/food-nut', one: 'Haselnuss', many: 'Haselnüsse', loose: 'Haselnüsse', pack: ['Korb', 'Körbe'], small: true },
    berry: { art: 'things/berry', one: 'Beere', many: 'Beeren', loose: 'Beeren', pack: ['Korb', 'Körbe'], small: true },
    cress: { art: 'things/food-cress', one: 'Bund Kresse', many: 'Bund Kresse', loose: 'Kresse', pack: ['Kiste', 'Kisten'] },
    carrot: { art: 'things/food-carrot', home: true, one: 'Karotte', many: 'Karotten', loose: 'Karotten', small: true },
    potato: { art: 'things/food-potato', home: true, one: 'Kartoffel', many: 'Kartoffeln', loose: 'Kartoffeln', small: true },
    tomato: { art: 'things/food-tomato', home: true, one: 'Tomate', many: 'Tomaten', loose: 'Tomaten', small: true },
    pumpkin: { art: 'things/food-pumpkin', home: true, one: 'Kürbis', many: 'Kürbisse', loose: 'Kürbis' },
    bread: { art: 'things/food-bread', home: true, one: 'Brot', many: 'Brote', loose: 'Brot' },
    wood: { art: 'things/material-wood', material: true, one: 'Stück Holz', many: 'Stück Holz', loose: 'Holz', pack: ['Karren', 'Karren'], small: true },
    fibre: { art: 'things/material-fibre', material: true, one: 'Bund Fasern', many: 'Bund Fasern', loose: 'Fasern', pack: ['Ballen', 'Ballen'], small: true },
    stone: { art: 'things/material-stone', material: true, one: 'Stein', many: 'Steine', loose: 'Steine', pack: ['Karren', 'Karren'], small: true },
};

/** What is weighed at the stall with the scales, for those who ask for it. heavy: how one asks how heavy it is; kilo: [least, most] cents for a kilogram: what it could cost; shape: it is one piece, larger or smaller; dries: it gets lighter with the days */
export const WEIGHED = {
    flour: { art: 'things/supply-flour', loose: 'Mehl', heavy: 'Wie schwer ist der Sack Mehl?', kilo: [80, 200] },
    cheese: { art: 'things/supply-cheese', loose: 'Käse', heavy: 'Wie schwer ist der Käse?', kilo: [800, 2000], shape: true, dries: true },
    pumpkin: { art: 'things/supply-pumpkin', loose: 'Kürbis', heavy: 'Wie schwer ist der Kürbis?', kilo: [200, 400], shape: true },
    honey: { art: 'things/supply-honey', loose: 'Honig', heavy: 'Wie schwer ist der Topf Honig?', kilo: [600, 1600] },
    apples: { art: 'things/supply-apples', loose: 'Äpfel', heavy: 'Wie schwer sind die Äpfel?', kilo: [200, 480], dries: true },
};

/** The light on whoever sells, as in data/light.js: they stand under the stall's lantern, which is warm at night, too. */
export const LAMPLIT = { day: [1, 1, 1, 0], dusk: [1, 0.95, 0.86, 0.06], night: [0.96, 0.9, 0.8, 0.08] };

/** The stalls, side by side on the square, and what lies on their counters, from the left. to: the neighbours the arrows at its counter lead to. sign: what stands on those arrows, else its first two goods; scales: what lies there is weighed, not traded. */
export const STALLS = {
    supplies: { goods: ['wood', 'fibre', 'stone'], to: ['fruit'] },
    fruit: { goods: ['chili', 'fig', 'nut', 'berry', 'cress'], to: ['supplies', 'scales'] },
    scales: { goods: ['flour', 'cheese', 'pumpkin', 'honey', 'apples'], to: ['fruit'], sign: ['things/toy-compare'], scales: true },
};

/** The weights beside the scales: what they are drawn as, and how wide one is, px as on a counter (market/layout.js). */
const small = { art: 'things/scoop-weight-1', wide: 28 }, thin = { art: 'things/scoop-weight-2', wide: 22 }, bell = { art: 'market/weight-200', wide: 36 }, round = { art: 'things/scoop-weight-3', wide: 42 };
const block = (wide) => ({ art: 'things/scoop-weight-4', wide }), barrel = { art: 'things/scoop-weight-5', wide: 74 };
/** What a grade weighs with. Grades 1 and 2 have not had gram and kilogram: the weights just have numbers there, and so they have for a class that has not come to `needs` yet.
 *  weights: number or gram -> picture; all: [least, most, step] of what is weighed; kinds: how often what is asked (market/weights.js): weigh how heavy it is, pour as much as is wanted, what is missing to a kilogram, what so much costs, older: a sum of the upper classes (data/scaleSums.js);
 *  wanted: as `all`, for what is still missing to it, else that is always a kilogram; said: the unit an answer is written in; price: cents from one price for a kilogram to the next; chapter, partsChapter: what it counts for in the exercise book */
export const SCALES = [
    { from: 1, weights: { 1: small, 2: thin, 5: bell, 10: round }, all: [3, 19, 1], kinds: { weigh: 1, pour: 1 }, chapter: 'math:plus' },
    { from: 2, weights: { 1: small, 2: thin, 5: bell, 10: round, 20: block(58), 50: barrel }, all: [21, 99, 1], kinds: { weigh: 1, pour: 1 }, chapter: 'math:plus' },
    { from: 3, needs: 'math:weights', weights: { 50: small, 100: thin, 200: bell, 500: round, 1000: block(62) }, all: [150, 1950, 50], kinds: { weigh: 3, pour: 3, missing: 2, kilos: 2 }, said: 'g', price: 100, chapter: 'math:weights' },
    { from: 4, needs: 'math:weights', weights: { 50: small, 100: thin, 200: bell, 500: round, 1000: block(58), 2000: barrel }, all: [350, 3950, 50], kinds: { weigh: 3, pour: 3, missing: 2, parts: 3 }, said: 'g', price: 400, chapter: 'math:weights', partsChapter: 'math:weights' },
    { from: 5, needs: 'math:weights', weights: { 50: small, 100: thin, 200: bell, 500: round, 1000: block(58), 2000: barrel }, all: [350, 3950, 50], kinds: { weigh: 3, pour: 3, missing: 2, parts: 4 }, wanted: [1100, 2950, 50], said: 'kg', price: 200 },
    { from: 6, needs: 'math:weights', weights: { 50: small, 100: thin, 200: bell, 500: round, 1000: block(58), 2000: barrel }, all: [350, 3950, 50], kinds: { weigh: 2, pour: 2, missing: 2, parts: 5 }, wanted: [1100, 2950, 50], said: 'kg', price: 40, chapter: 'math:decimalSums', partsChapter: 'math:decimalTimes' },
    { from: 7, needs: 'math:weights', weights: { 50: small, 100: thin, 200: bell, 500: round, 1000: block(58), 2000: barrel }, all: [350, 3950, 50], kinds: { weigh: 1, pour: 1, parts: 2, older: 6 }, said: 'kg', price: 40, chapter: 'math:decimalSums', partsChapter: 'math:decimalTimes' },
];

/** The till: what lies in its compartments, always in the same places. Whole euros, and from the grade on in which cents are reckoned with. */
export const TILL = { euros: [100, 200, 500, 1000, 2000, 5000], cents: [5, 10, 20, 50, 100, 200, 500, 1000] };

export const MARKET = {
    name: 'Markt',
    hello: 'Willkommen! Verkaufst du etwas, oder möchtest du etwas haben?',
    empty: 'Hast du nichts zum Verkaufen? Hilf mir an der Kasse, dann bekommst du Geld!',
    to: { supplies: 'Zum Stand mit Holz und Steinen', fruit: 'Zum Obststand', scales: 'Zum Stand mit der Waage' },
    pay: 'Bezahlen',
    help: 'Beim Zählen helfen',
    lay: (goods, price) => `${goods}, je ${price}. Leg das Geld genau hin!`,
    layOne: (goods, price) => `${goods}: ${price}. Leg das Geld genau hin!`,
    dear: 'Dafür reicht dein Geld noch nicht. Verkauf mir etwas, oder hilf an der Kasse!',
    full: 'Davon passt nichts mehr in deinen Korb.',
    keep: (goods) => `Nur noch ${goods}? Die behalt lieber für deine Drachen!`,
    paid: ['Genau richtig!', 'Stimmt genau, danke!', 'Das passt genau!'],
    much: (have, off) => `Da liegen ${have}. Das sind ${off} zu viel.`,
    little: (have, off) => `Da liegen ${have}. Es fehlen noch ${off}.`,
    shown: 'Schau, so geht es:',
    // at the stall with the scales
    choose: 'Such dir etwas aus, dann wiegen wir es!',
    level: 'Mach die Waage gerade!',
    wanted: (much, goods) => `Ein Drache möchte ${much} ${goods}. Leg die Gewichte dafür hin!`,
    wantedPlain: (goods, number) => `Ein Drache möchte ${goods}. Leg genau ${number} auf die Waage!`,
    weigh: 'Abwiegen',
    light: (have) => `Das sind ${have}. Das ist noch zu leicht.`,
    heavy: (have) => `Das sind ${have}. Das ist zu schwer.`,
    bye: (stars) => (stars === 1 ? 'Für dein Geld bekommst du 1 Stern.' : `Für dein Geld bekommst du ${stars} Sterne.`),
};
