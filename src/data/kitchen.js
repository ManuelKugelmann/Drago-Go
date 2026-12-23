// "Drachenküche" (src/games/kitchen): what the recipes ask for, by grade.
// Amounts are kept as whole numbers of the smallest unit: pieces, grams, millilitres; for `twelfths` twelfths of a litre.
// orders: kind of order (src/games/kitchen/orders.js) -> how often it comes. topic: the topic of the running year a kind
// stands on (src/data/topics.js); while the class has not had it, the kind is left out.
// Placed after LehrplanPLUS: numbers taken apart to 20 and 100 (Mathematik 1/2, 1.1), the core rows (1.2); kilogram and gram,
// litre and millilitre from 3; ½, ¼, ¾ together with quantities (3/4, "im Alltag gebräuchliche einfache Bruchzahlen");
// Gymnasium: quantities with a comma and multiples 5, parts of a whole and percent 6, proportion and percent 7.
export const KITCHEN_BY_GRADE = [
    { from: 1, orders: { pieces: 1 } },
    { from: 2, orders: { many: 2, rows: 3, doubled: 1 } },
    { from: 3, orders: { grams: 2, millilitres: 2, rows: 1, kilos: 2 } },
    { from: 4, orders: { parts: 4, kilos: 2, millilitres: 1, less: 2 } },
    { from: 5, orders: { comma: 3, times: 3, less: 2, parts: 1 } },
    { from: 6, orders: { twelfths: 3, share: 3, percent: 2, comma: 1 } },
    { from: 7, orders: { guests: 3, percent: 3, mix: 2, share: 1 } },
];
export const ORDER_TOPICS = {
    many: 'math:range', rows: 'math:times', grams: 'math:weights', kilos: 'math:weights', millilitres: 'math:litres',
    parts: 'math:everydayFractions', twelfths: 'math:fractionSums', percent: 'math:percent',
};

// The scoops that lie ready, four at a time; which set comes depends on what can be put together with it.
export const SCOOPS = {
    few: [[1, 2, 3, 5], [1, 2, 4, 5], [1, 3, 5, 10]],
    pieces: [[1, 2, 5, 10], [2, 5, 10, 20], [1, 5, 10, 50]],
    g: [[50, 100, 200, 500], [50, 100, 250, 500], [100, 200, 500, 1000], [50, 200, 250, 1000]],
    ml: [[50, 100, 200, 500], [100, 200, 250, 500], [100, 200, 500, 1000], [50, 200, 250, 1000]],
    twelfths: [[2, 3, 4, 6]], // a sixth, a quarter, a third, half a litre
};

export const FOODS = {
    pieces: ['Beeren', 'Nüsse', 'Kirschen', 'Pilze', 'Radieschen'],
    g: ['Mehl', 'Haferflocken', 'Kürbis', 'Möhren', 'Käse', 'Honig'],
    ml: ['Milch', 'Beerensaft', 'Wasser', 'Apfelsaft', 'Brühe'],
};
// What the child reads.
export const KITCHEN_TEXT = {
    goal: (needed, all) => `Schaffst du ${needed} von ${all} Zutaten?`,
    start: (meal) => `Wir kochen ${meal}!`,
    teach: 'Tippe unten etwas an, bis genau so viel im Topf ist!',
    stirNow: 'Noch zu wenig? Tippe weiter. Stimmt es? Dann rühr um!',
    next: (now, all) => `Zutat ${now} von ${all}`,
    empty: 'Der Topf ist noch leer.',
    full: 'Der Topf ist voll. Nimm mit „Eins heraus“ etwas weg!',
    right: ['Genau richtig!', 'Das passt genau!', 'Lecker, genau so viel!'],
    much: (have, off) => `Im Topf sind ${have}. Das sind ${off} zu viel.`,
    little: (have, off) => `Im Topf sind ${have}. Es fehlen noch ${off}.`,
    shown: 'Schau, so geht es:',
    ready: (meal, name) => `${meal} ist fertig! ${name} schleckt den Teller leer.`,
    won: (right, all, name) => `${right} von ${all} Zutaten gleich richtig! ${name} ist satt und froh.`,
    lost: (right, all, name, needed) => `${right} von ${all} Zutaten gleich richtig. ${name} hat es trotzdem geschmeckt. Schaffst du ${needed}?`,
};
export const MEALS = ['Beerensuppe', 'Wolkenpudding', 'Feuereintopf', 'Drachenbrei', 'Kürbissuppe', 'Glitzerkompott'];
