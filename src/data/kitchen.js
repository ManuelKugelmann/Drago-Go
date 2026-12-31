// "Drachenküche" (src/games/kitchen): what the recipes ask for, by grade. For every meal the child buys, measures twice, and says how long it cooks.
// Amounts are kept as whole numbers of the smallest unit: pieces, grams, millilitres, cents, minutes; for `twelfths` twelfths of a litre, for `h` whole hours.
// buy, measure, cook: kind of order (src/games/kitchen/orders.js) -> how often it comes. topic: the topic of the running year a kind
// stands on (src/data/topics.js); while the class has not had it, the kind is left out.
// Placed after LehrplanPLUS: numbers taken apart to 20 and 100 (Mathematik 1/2, 1.1), the core rows (1.2); kilogram and gram,
// litre and millilitre from 3; ½, ¼, ¾ together with quantities (3/4, "im Alltag gebräuchliche einfache Bruchzahlen");
// Gymnasium: quantities with a comma and multiples 5, parts of a whole and percent 6, proportion and percent 7, two prices out of two bills and two fires at work together 8,
// how much more fits into a tin of twice the length 9, what doubles or halves again and again 10.
// Money and time ("Größen und Messen"): whole euros, spans of time over beginning and end in 1/2; cents with a comma, beginning and end by the minute
// ("Zeitspannen sowie Anfangs- und Endzeitpunkte berechnen"), units turned into each other in 3/4; "Schlussrechnung" from 5.
// Owner, 2026-12-25: "Focus on verliebte zahlen and basic 1×1", "Inversion of 1×1, too .. division under 100". In grades 1 to 4 these are most of what is
// asked: number pairs (toTen, toHundred), rows (each, rows, eachRow, allRows, rounds) and the way back (shared*, oneOf, oneRound).
export const KITCHEN_BY_GRADE = [
    { from: 1, buy: { prices: 1 }, measure: { pieces: 1, toTen: 3 }, cook: { hours: 1 } },
    { from: 2, buy: { each: 4, oneOfCore: 2, together: 1 }, measure: { rows: 4, sharedCore: 3, toHundredTens: 2, doubled: 1 }, cook: { quarters: 1, roundsCore: 1 } },
    { from: 3, buy: { eachRow: 4, oneOf: 4, eachCents: 1, comma: 1, change: 1 }, measure: { allRows: 4, sharedOut: 4, toHundred: 3, grams: 1, millilitres: 1, kilos: 1 }, cook: { span: 2, rest: 1, rounds: 2, oneRound: 2 } },
    { from: 4, buy: { eachRow: 3, oneOf: 3, eachMore: 1, change: 1, byWeight: 1 }, measure: { allRows: 3, sharedOut: 3, toHundred: 2, parts: 2, kilos: 1, less: 1 }, cook: { long: 2, mixed: 1, rounds: 1, oneRound: 2 } },
    { from: 5, buy: { eachMore: 1, eachEuros: 2, unitPrice: 3 }, measure: { decimals: 3, times: 3, less: 2, parts: 1, sharedOut: 1 }, cook: { long: 1, mixed: 1, again: 2, shorter: 2 } },
    { from: 6, buy: { unitPrice: 2, perKilo: 2, cheaper: 2 }, measure: { twelfths: 3, share: 3, percent: 2, decimals: 1 }, cook: { partOfHour: 3, shorter: 1 } },
    { from: 7, buy: { cheaper: 2, otherWeight: 3, before: 2 }, measure: { guests: 3, percent: 3, mix: 2, share: 1 }, cook: { fires: 3, partOfHour: 1 } },
    { from: 8, buy: { otherWeight: 2, before: 2, twoBills: 3 }, measure: { guests: 2, percent: 2, mix: 2 }, cook: { fires: 2, bothFires: 3 } },
    { from: 9, buy: { before: 1, otherWeight: 1, twoBills: 3 }, measure: { tin: 4, mix: 1, percent: 1 }, cook: { bothFires: 2, fires: 1 } },
    { from: 10, buy: { before: 1, twoBills: 2 }, measure: { rising: 4, tin: 3, mix: 1, percent: 1 }, cook: { cooling: 3, bothFires: 1 } },
];
export const ORDER_TOPICS = {
    toHundredTens: 'math:range', toHundred: 'math:range', rows: 'math:times', allRows: 'math:times', eachRow: 'math:times', roundsCore: 'math:times', rounds: 'math:times',
    sharedCore: 'math:divide', sharedOut: 'math:divide', oneOfCore: 'math:divide', oneOf: 'math:divide', oneRound: 'math:divide', grams: 'math:weights', kilos: 'math:weights', millilitres: 'math:litres',
    parts: 'math:everydayFractions', twelfths: 'math:fractionSums', percent: 'math:percent',
    each: 'math:times', together: 'math:range', eachCents: 'math:money', comma: 'math:money', change: 'math:money', eachMore: 'math:money', byWeight: 'math:everydayFractions',
    perKilo: 'math:decimalTimes', cheaper: 'math:percent', quarters: 'math:timeSpans', span: 'math:timeSpans', rest: 'math:timeSpans', long: 'math:timeSpans', mixed: 'math:timeSpans',
    unitPrice: 'math:ruleOfThree', otherWeight: 'math:ruleOfThree', guests: 'math:ruleOfThree', mix: 'math:ruleOfThree', fires: 'math:ruleOfThree', before: 'math:percentTurned', twoBills: 'math:equationPair',
    bothFires: 'math:fractionEquation', tin: 'math:similar', rising: 'math:growth', cooling: 'math:growth',
};
// Where an order counts in the exercise book if that is another chapter than its topic; of several the first one the class has.
const ORDER_CHAPTERS = {
    toTen: 'math:numberPairs', toHundredTens: 'math:numberPairs', toHundred: 'math:numberPairs', prices: 'math:plus', together: 'math:plus', doubled: 'math:times', hours: 'math:timeSpans',
    less: ['math:weights', 'math:unitsComma'], decimals: ['math:unitsComma', 'math:decimalSums'], again: 'math:times', times: 'math:timesTens', eachMore: ['math:money', 'math:times'], eachEuros: 'math:times',
    shorter: 'math:minus', share: 'math:fractionTimes', partOfHour: 'math:fractionTimes',
};
/** The chapter of the exercise book for an order, or null. has: tells whether the class has a chapter. */
export function orderChapter(kind, has = () => true) {
    const all = [ORDER_CHAPTERS[kind] ?? ORDER_TOPICS[kind] ?? []].flat();
    return all.find(has) ?? all[0] ?? null;
}

// The scoops that lie ready, four at a time; which set comes depends on what can be put together with it.
export const SCOOPS = {
    few: [[1, 2, 3, 5], [1, 2, 4, 5], [1, 3, 5, 10]],
    pieces: [[1, 2, 5, 10], [2, 5, 10, 20], [1, 5, 10, 50]],
    g: [[50, 100, 200, 500], [50, 100, 250, 500], [100, 200, 500, 1000], [50, 200, 250, 1000]],
    ml: [[50, 100, 200, 500], [100, 200, 250, 500], [100, 200, 500, 1000], [50, 200, 250, 1000]],
    twelfths: [[2, 3, 4, 6]], // a sixth, a quarter, a third, half a litre
    euros: [[100, 200, 500, 1000], [200, 500, 1000, 2000], [500, 1000, 2000, 5000], [100, 200, 1000, 2000]], // coins and notes, in cents
    ct: [[10, 20, 50, 100], [5, 10, 50, 100], [10, 50, 100, 200], [20, 50, 100, 200], [5, 20, 100, 200], [50, 100, 200, 500], [10, 50, 200, 500]],
    min: [[5, 10, 15, 30], [5, 10, 15, 20], [10, 15, 20, 30], [5, 10, 20, 60], [5, 15, 30, 60]], // hourglasses
    one: [[1, 2, 5, 10], [1, 2, 10, 20], [2, 5, 10, 20], [1, 3, 10, 20]], // the same for single minutes
    h: [[1, 2, 3, 4], [1, 2, 3, 5]],
};

export const FOODS = {
    pieces: ['Beeren', 'Nüsse', 'Kirschen', 'Pilze', 'Radieschen'],
    g: ['Mehl', 'Haferflocken', 'Kürbis', 'Möhren', 'Käse', 'Honig'],
    ml: ['Milch', 'Beerensaft', 'Wasser', 'Apfelsaft', 'Brühe'],
};
// What is bought: with a price for all of it, things for the kitchen that cost more, by the piece for whole euros and for cents, by the jar, by weight.
export const GOODS = {
    all: ['Käse', 'Honig', 'Brot', 'Milch', 'Äpfel', 'Nüsse', 'Butter', 'Möhren'],
    tools: ['Kessel', 'Pfanne', 'Waage', 'Kanne', 'Schürze', 'Backform'],
    dear: ['Kuchenformen', 'Holzbretter', 'Honiggläser', 'Kräutertöpfe'],
    small: ['Zitronen', 'Äpfel', 'Birnen', 'Eier', 'Brezen', 'Zwiebeln'],
    jars: ['Gläser Honig', 'Gläser Pesto', 'Flaschen Saft', 'Stück Käse'],
    weighed: ['Käse', 'Nüsse', 'Kirschen', 'Pilze', 'Möhren'],
};
// What a good costs at most, in cents, so that nobody buys butter for eleven euros: for all of it that stands on the list, and by the kilo. A thing that is not here costs what it likes.
export const COSTS_AT_MOST = { Milch: 300, Möhren: 400, Brot: 600, Butter: 500, Äpfel: 700, Backform: 3500, Schürze: 4000, Kanne: 5000 };
export const KILO_AT_MOST = { Möhren: 400, Kirschen: 1000, Pilze: 1200 };
// What lies in the basket while the slate names it: public/art/<art>.webp, wide: hundredths of the basket's box, single: one of it is enough. Goods that are not here leave the basket empty.
const good = (art, wide, single = false) => ({ art, wide, single });
export const GOOD_ART = {
    Zitronen: good('goods/lemon', 25), Äpfel: good('goods/apple', 23), Birnen: good('goods/pear', 21), Eier: good('goods/egg', 18), Brezen: good('goods/pretzel', 27), Zwiebeln: good('goods/onion', 22),
    Möhren: good('goods/carrot', 27), Kirschen: good('goods/cherry', 23), Pilze: good('goods/mushroom', 23), Nüsse: good('things/food-nut', 25), Brot: good('goods/bread', 42, true), Butter: good('goods/butter', 34, true),
    Käse: good('things/supply-cheese', 42, true), Milch: good('goods/milk', 19, true), Saft: good('goods/juice', 19, true), Pesto: good('goods/pesto', 26, true), Honig: good('things/supply-honey', 29, true),
    Kessel: good('goods/kettle', 38, true), Pfanne: good('goods/pan', 46, true), Waage: good('goods/balance', 44, true), Kanne: good('goods/jug', 34, true), Schürze: good('goods/apron', 38, true),
    Backform: good('goods/tin', 40, true), Kuchenformen: good('goods/tin', 40, true), Holzbretter: good('goods/plank', 27, true), Kräutertöpfe: good('goods/herbs', 36, true),
};
// What the child reads. The three steps of a meal: buy, measure, cook.
export const KITCHEN_TEXT = {
    goal: (needed, all) => `${needed}\u00a0von\u00a0${all} sollen gleich stimmen.`,
    start: (meal) => `Wir kochen ${meal}!`,
    ask: {
        buy: 'Zuerst einkaufen! Lege das Geld genau hin.',
        measure: 'Das kommt in den Topf. Miss genau ab!',
        cook: 'Wie lange muss es kochen? Stell die Sanduhren dazu!',
    },
    enough: {
        buy: 'Noch zu wenig? Tippe weiter. Stimmt es? Dann bezahle!',
        measure: 'Noch zu wenig? Tippe weiter. Stimmt es? Dann rühr um!',
        cook: 'Noch zu kurz? Tippe weiter. Stimmt es? Dann koch los!',
    },
    // the game explains itself, in each of its three steps: the slate, what is tapped, the button that ends it
    steps: {
        buy: ['Auf der Tafel steht, was wir kaufen.', 'Tippe Geld an, bis genau der Preis da liegt.', 'Stimmt es? Dann bezahle!'],
        measure: ['Auf der Tafel steht, wie viel in den Topf soll.', 'Tippe an, was hineinkommt, bis es genau so viel ist.', 'Stimmt es? Dann rühr um!'],
        cook: ['Auf der Tafel steht, wie lange es kochen soll.', 'Tippe Sanduhren an, bis die Zeit genau stimmt.', 'Stimmt es? Dann koch los!'],
    },
    empty: { buy: 'Noch liegt kein Geld da.', measure: 'Der Topf ist noch leer.', cook: 'Noch läuft keine Sanduhr.' },
    nothingMore: 'Noch ist nichts dazugekommen.', // where the slate says that something is in the pot already
    full: 'Mehr passt nicht hin. Nimm mit „Eins zurück“ etwas weg!',
    back: 'Eins zurück',
    done: { buy: 'Bezahlen', measure: 'Umrühren', cook: 'Kochen' },
    right: {
        buy: ['Genau richtig bezahlt!', 'Das passt genau!'],
        measure: ['Genau richtig!', 'Das passt genau!', 'Lecker, genau so viel!'],
        cook: ['Genau lange genug!', 'Das passt genau!'],
    },
    // before the way to the answer, the first time it does not fit
    first: { much: { buy: 'Zu viel!', measure: 'Zu viel!', cook: 'Zu lang!' }, little: { buy: 'Zu wenig!', measure: 'Zu wenig!', cook: 'Zu kurz!' } },
    much: {
        buy: (have, off) => `Da liegen ${have}. Das sind ${off} zu viel.`,
        measure: (have, off) => `Im Topf sind ${have}. Das sind ${off} zu viel.`,
        cook: (have, off) => `Das sind ${have}. ${off} zu lang, da brennt es an!`,
    },
    little: {
        buy: (have, off) => `Da liegen ${have}. Es fehlen noch ${off}.`,
        measure: (have, off) => `Im Topf sind ${have}. Es fehlen noch ${off}.`,
        cook: (have, off) => `Das sind ${have}. Es fehlen noch ${off}.`,
    },
    shown: 'Schau, so geht es:',
    ready: (meal, name) => `${meal} ist fertig! ${name} schleckt den Teller leer.`,
    won: (right, all, name) => `${right} von ${all} gleich richtig! ${name} ist satt und froh.`,
    lost: (right, all, name, needed) => `${right} von ${all} gleich richtig. ${name} hat es trotzdem geschmeckt. Schaffst du ${needed}?`,
};
// What is poured and what it becomes, where it is not red as painted (juice of berries, soup of berries): the colour that is laid over it.
export const DRINKS = { Milch: '#fbf3e2', Wasser: '#cfe3e4', Apfelsaft: '#e6b65c', Brühe: '#c08c50' };
export const SOUPS = { Wolkenpudding: '#f3e6cf', Feuereintopf: '#c9683f', Drachenbrei: '#d2b47e', Kürbissuppe: '#dc9a48', Glitzerkompott: '#9c566c' };
export const MEALS = ['Beerensuppe', 'Wolkenpudding', 'Feuereintopf', 'Drachenbrei', 'Kürbissuppe', 'Glitzerkompott'];
