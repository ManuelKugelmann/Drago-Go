// "Drachenküche": the orders of a recipe, pure. An order says how much of something goes into the pot, what the shopping costs or how long
// it cooks, in words that have to be worked out first ("¾ l Milch", "4 Zitronen zu je 40 ct", "von 14:40 bis 15:25 Uhr"), and which four scoops –
// measures, coins or hourglasses – lie ready to put the amount together.
import { FOODS, GOODS, SCOOPS } from '../../data/kitchen.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { euros } from '../../tasks/money.js';
import { decimal, whole } from '../../tasks/notation.js';
import { reachOf, within } from '../../tasks/reach.js';

const GAP = '\u00a0'; // number and unit stay on one line
const PARTS = { 2: '⅙', 3: '¼', 4: '⅓', 6: '½', 8: '⅔', 9: '¾', 10: '⅚' }; // twelfths
const BIG = { g: 'kg', ml: 'l' };
export const TAPS = { least: 2, most: 5 }; // scoops an order takes when it is put together well

const stepped = (random, from, to, step) => integer(random, Math.ceil(from / step), Math.floor(to / step)) * step;
const twelfths = (number) => `${number >= 12 ? Math.floor(number / 12) : ''}${PARTS[number % 12] ?? ''}`;

/** An amount the way it stands on a scoop: 5, 250 g, 1 l, ⅓ l. */
export function amount(unit, value) {
    if (unit === 'pieces') return whole(value);
    if (unit === 'twelfths') return `${twelfths(value)}${GAP}l`;
    if (unit === 'h') return `${value}${GAP}Std.`;
    if (unit === 'min') return `${value}${GAP}min`;
    if (unit === 'ct') return euros(value);
    return value % 1000 === 0 && value ? `${whole(value / 1000)}${GAP}${BIG[unit]}` : `${whole(value)}${GAP}${unit}`;
}

/** The same in the smallest unit, as the scoops are added up: 750 ml, 1 200 g; what has none (euros, minutes, twelfths of a litre) as it is. */
export const inSmall = (unit, value) => (unit in BIG ? `${whole(value)}${GAP}${unit}` : amount(unit, value));

/** The fewest scoops that make the amount, or null. */
export function fewest(scoops, target) {
    let ways = new Map([[0, []]]);
    for (let count = 1; count <= TAPS.most + 1; count++) {
        const next = new Map();
        for (const [sum, way] of ways) for (const scoop of scoops) if (sum + scoop <= target && !next.has(sum + scoop)) next.set(sum + scoop, [...way, scoop]);
        if (next.has(target)) return next.get(target);
        ways = next;
    }
    return null;
}

const heavy = (random) => pick(random, ['g', 'ml']);
const mixed = (unit, value) => [value >= 1000 ? amount(unit, value - (value % 1000)) : '', value % 1000 ? `${value % 1000}${GAP}${unit}` : ''].filter(Boolean).join(GAP);

const clock = (minutes) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
/** A quarter of an hour the way one says it: 3 Uhr, Viertel nach 3, halb 4, Viertel vor 4. */
function said(minutes) {
    const hour = Math.floor(minutes / 60), next = (hour % 12) + 1;
    return [`${hour}${GAP}Uhr`, `Viertel nach${GAP}${hour}`, `halb${GAP}${next}`, `Viertel vor${GAP}${next}`][(minutes % 60) / 15];
}
const twoOf = (random, goods) => { const [one, other] = shuffled(random, goods); return [one, other]; };
const buys = (target, ask, set = 'ct') => ({ unit: 'ct', target, ask, set, food: 'Einkauf' }), cooks = (target, ask, unit = 'min', set = unit) => ({ unit, target, ask, set, food: 'Kochzeit' });
const priced = (random, count, price, goods, set) => buys(count * price, `${count} ${pick(random, goods)} zu je ${euros(price)}`, set);
const listed = (random, a, b, set, goods = GOODS.all) => { const [one, other] = twoOf(random, goods); return buys(a + b, `${one} ${euros(a)} und ${other} ${euros(b)}`, set); };

const CORE = [2, 5, 10];
const factor = (random) => integer(random, 3, 9);
const counted = (target, ask, set = 'pieces') => ({ unit: 'pieces', target, ask, set });
const paired = (all, there) => counted(all - there, `${there} sind schon drin, ${all} sollen es sein`, all > 20 ? 'pieces' : 'few');
const oneOf = (random, count, price) => buys(price * 100, `${count} ${pick(random, GOODS.dear)} kosten ${euros(count * price * 100)}. Was kostet eins davon?`, 'euros');

// kind -> { unit, target, ask: what is to be worked out, set: the scoops where it is not those of the unit, plain: nothing to work out }
const KINDS = {
    pieces: (random, { most }) => { const target = integer(random, 6, Math.min(20, most)); return { unit: 'pieces', target, ask: whole(target), set: 'few', plain: true }; },
    // number pairs: what is there and what is missing
    toTen: (random, reach) => { const all = pick(random, [10, 10, 10, 20]), there = integer(random, 2, 7); return paired(within(reach, there, all) ? all : 10, there); },
    toHundredTens: (random) => (integer(random, 0, 1) ? paired(100, integer(random, 1, 8) * 10) : paired(20, integer(random, 3, 17))),
    toHundred: (random) => paired(100, integer(random, 11, 88)),
    rows: (random) => { const row = pick(random, [2, 5, 10]), by = integer(random, 3, 9); return { unit: 'pieces', target: row * by, ask: `${by} · ${row}` }; },
    allRows: (random) => { const by = factor(random), row = factor(random); return counted(by * row, `${by} · ${row}`); },
    sharedCore: (random) => { const by = pick(random, CORE), one = factor(random); return counted(one, `${by * one} : ${by}`, 'few'); },
    sharedOut: (random) => { const by = factor(random), one = factor(random); return counted(one, `${by * one} : ${by}`, 'few'); },
    doubled: (random) => {
        const half = integer(random, 6, 25);
        return integer(random, 0, 1) ? { unit: 'pieces', target: half * 2, ask: `das Doppelte von ${half}` } : { unit: 'pieces', target: half, ask: `die Hälfte von ${half * 2}` };
    },
    grams: (random) => { const target = stepped(random, 150, 950, 50); return { unit: 'g', target, ask: amount('g', target), plain: true }; },
    millilitres: (random) => { const target = stepped(random, 150, 950, 50); return { unit: 'ml', target, ask: amount('ml', target), plain: true }; },
    kilos: (random) => { const unit = heavy(random), target = stepped(random, 1100, 2500, 50); return { unit, target, ask: mixed(unit, target) }; },
    parts: (random) => {
        const unit = heavy(random), quarters = pick(random, [1, 2, 3, 3, 5, 6, 7, 9, 10]);
        return { unit, target: quarters * 250, ask: `${twelfths(quarters * 3)}${GAP}${BIG[unit]}` };
    },
    // the rest to a whole one
    less: (random) => { const unit = heavy(random), less = stepped(random, 150, 850, 50); return { unit, target: 1000 - less, ask: `${less}${GAP}${unit} weniger als 1${GAP}${BIG[unit]}` }; },
    decimals: (random) => { const unit = heavy(random), target = pick(random, [stepped(random, 300, 2800, 100), stepped(random, 250, 2750, 250), stepped(random, 1050, 1950, 100)]); return target % 1000 === 0 ? {} : { unit, target, ask: `${decimal(target / 10)}${GAP}${BIG[unit]}` }; },
    times: (random) => { const unit = heavy(random), by = integer(random, 2, 6), one = stepped(random, 150, 450, 50); return { unit, target: by * one, ask: `${by} · ${amount(unit, one)}` }; },
    twelfths: (random) => { const target = pick(random, [8, 9, 10, 14, 15, 16]); return { unit: 'twelfths', target, ask: `${twelfths(target)}${GAP}l` }; },
    share: (random) => {
        const unit = heavy(random), under = pick(random, [3, 4, 5, 8]), over = integer(random, 2, under - 1), one = pick(random, [50, 100, 150, 200]);
        return { unit, target: over * one, ask: `${over}/${under} von ${amount(unit, under * one)}` };
    },
    percent: (random) => {
        const unit = heavy(random), all = pick(random, [500, 1000, 2000, 3000, 5000]), rate = pick(random, [10, 15, 20, 25, 30, 40, 60, 70, 75, 80]);
        return { unit, target: (all * rate) / 100, ask: `${rate}${GAP}% von ${amount(unit, all)}` };
    },
    guests: (random) => {
        const unit = heavy(random), before = pick(random, [2, 3, 4, 5]), now = pick(random, [3, 5, 6, 7, 8].filter((count) => count !== before)), one = pick(random, [50, 100, 150]);
        return { unit, target: now * one, ask: `Für ${before} Drachen: ${amount(unit, before * one)}. Wir sind ${now}!` };
    },
    // a drink of two parts: how much of the second one
    mix: (random) => {
        const [first, second] = pick(random, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 2], [3, 5]]), one = pick(random, [50, 100, 150, 200]);
        return { unit: 'ml', target: second * one, ask: `Wasser und Saft ${first}${GAP}:${GAP}${second}, zusammen ${amount('ml', (first + second) * one)}`, food: 'Saft' };
    },

    // ---------- buying: what does it cost? ----------
    prices: (random, reach) => { const a = integer(random, 2, 9), b = integer(random, 2, 11); return within(reach, Math.max(a, b), a + b) ? listed(random, a * 100, b * 100, 'euros') : {}; },
    each: (random) => priced(random, factor(random), pick(random, CORE) * 100, GOODS.dear, 'euros'),
    eachRow: (random) => priced(random, factor(random), factor(random) * 100, GOODS.dear, 'euros'),
    oneOfCore: (random) => oneOf(random, pick(random, CORE), factor(random)),
    oneOf: (random) => oneOf(random, factor(random), factor(random)),
    together: (random) => { const a = integer(random, 12, 59); return listed(random, a * 100, integer(random, 11, 99 - a) * 100, 'euros', GOODS.tools); },
    eachCents: (random) => priced(random, integer(random, 2, 9), integer(random, 2, 9) * 10, GOODS.small),
    comma: (random) => listed(random, stepped(random, 110, 490, 10), stepped(random, 110, 390, 10)),
    change: (random) => { const paid = pick(random, [500, 1000, 1000, 2000]), price = stepped(random, paid - 480, paid - 110, 10); return price % 100 ? { ...buys(paid - price, `Es kostet ${euros(price)}, bezahlt sind ${euros(paid)}`), food: 'Rückgeld' } : {}; },
    eachMore: (random) => priced(random, integer(random, 3, 9), stepped(random, 15, 95, 5), GOODS.small),
    eachEuros: (random) => priced(random, integer(random, 2, 4), stepped(random, 115, 290, 5), GOODS.jars),
    byWeight: (random) => {
        const quarters = pick(random, [1, 2, 2, 3]), kilo = pick(random, [4, 6, 8, 10, 12, 16]) * 100;
        return buys((kilo * quarters) / 4, `${twelfths(quarters * 3)}${GAP}kg ${pick(random, GOODS.weighed)}, 1${GAP}kg kostet ${euros(kilo)}`);
    },
    unitPrice: (random) => {
        const before = integer(random, 2, 6), now = pick(random, [3, 4, 5, 6, 7, 8].filter((count) => count % before)), one = stepped(random, 20, 90, 5);
        return buys(now * one, `${before} ${pick(random, GOODS.small)} kosten ${euros(before * one)}. Wir brauchen ${now}!`);
    },
    perKilo: (random) => {
        const tenths = integer(random, 3, 25), kilo = stepped(random, 200, 900, 50), target = (kilo * tenths) / 10;
        return tenths % 10 && target % 5 === 0 ? buys(target, `${decimal(tenths * 10)}${GAP}kg ${pick(random, GOODS.weighed)}, 1${GAP}kg kostet ${euros(kilo)}`) : {};
    },
    cheaper: (random) => {
        const before = stepped(random, 200, 1200, 50), rate = pick(random, [10, 20, 25, 30, 40, 50]), target = before - (before * rate) / 100;
        return target % 5 === 0 ? buys(target, `${pick(random, GOODS.all)} für ${euros(before)}, heute ${rate}${GAP}% billiger`) : {};
    },
    otherWeight: (random) => {
        const before = pick(random, [200, 300, 400, 600]), now = pick(random, [100, 250, 300, 500, 700, 750].filter((grams) => grams !== before)), hundred = stepped(random, 40, 160, 20), target = (hundred * now) / 100;
        return target % 5 === 0 ? buys(target, `${before}${GAP}g kosten ${euros((hundred * before) / 100)}. Wir brauchen ${now}${GAP}g!`) : {};
    },

    // ---------- cooking: how long? ----------
    hours: (random) => { const from = integer(random, 1, 8), target = integer(random, 3, 12 - from > 8 ? 8 : 12 - from); return cooks(target, `von ${from} bis ${from + target}${GAP}Uhr`, 'h'); },
    quarters: (random) => { const from = integer(random, 4, 40) * 15, target = pick(random, [30, 45, 45, 60, 75]); return cooks(target, `von ${said(from)} bis ${said(from + target)}`); },
    span: (random) => { const from = stepped(random, 8 * 60, 18 * 60, 5), target = stepped(random, 20, 85, 5); return from % 60 ? cooks(target, `von ${clock(from)} bis ${clock(from + target)}${GAP}Uhr`) : {}; },
    rest: (random) => { const all = pick(random, [60, 75, 90, 100, 120]), gone = stepped(random, 15, all - 20, 5); return cooks(all - gone, `${all}${GAP}min, ${gone}${GAP}min sind schon um`); },
    long: (random) => { const from = stepped(random, 8 * 60, 18 * 60, 5), target = stepped(random, 65, 145, 5); return from % 60 ? cooks(target, `von ${clock(from)} bis ${clock(from + target)}${GAP}Uhr`) : {}; },
    mixed: (random) => { const target = stepped(random, 65, 145, 5); return target % 60 ? cooks(target, `${Math.floor(target / 60)}${GAP}h ${target % 60}${GAP}min`) : {}; },
    roundsCore: (random) => { const by = factor(random), one = pick(random, CORE); return cooks(by * one, `${by}-mal ${one}${GAP}min`); },
    rounds: (random) => { const by = factor(random), one = factor(random); return cooks(by * one, `${by}-mal ${one}${GAP}min`, 'min', 'one'); },
    oneRound: (random) => { const by = factor(random), one = factor(random); return cooks(one, `${by} Töpfe nacheinander: ${by * one}${GAP}min. Und einer?`, 'min', 'one'); },
    again: (random) => { const by = integer(random, 3, 6), one = pick(random, [15, 20, 25, 35]); return by * one <= 150 ? cooks(by * one, `${by}-mal ${one}${GAP}min`) : {}; },
    shorter: (random) => { const hours = integer(random, 1, 3), less = stepped(random, 15, 55, 5); return cooks(hours * 60 - less, `${less}${GAP}min weniger als ${hours}${GAP}h`); },
    partOfHour: (random) => { const parts = pick(random, [2, 3, 4, 8, 9, 10, 14, 15, 16, 18, 20]); return cooks(parts * 5, `${twelfths(parts)}${GAP}h`); },
    // the more fires, the shorter
    fires: (random) => {
        const before = integer(random, 2, 4), now = pick(random, [2, 3, 4, 5, 6].filter((count) => count !== before)), all = pick(random, [60, 90, 120, 180, 240, 300]);
        return all % before || all % now ? {} : cooks(all / now, `Mit ${before} Feuern ${all / before}${GAP}min. Wir haben ${now}!`);
    },
};

/** Whether an order can be put together well, and with which scoops. -> { scoops, way } or null */
function ready(random, { unit, target, set = unit }) {
    if (!Number.isInteger(target) || target <= 0) return null;
    const fits = SCOOPS[set].map((scoops) => ({ scoops, way: fewest(scoops, target) })).filter(({ way }) => way && way.length >= TAPS.least && way.length <= TAPS.most);
    return fits.length ? pick(random, fits) : null;
}

/** One order of a kind. reach: how far class 1 reckons (tasks/reach.js). -> { kind, unit, target, ask, plain, food, scoops, way: the fewest scoops } */
export function newOrder(random, kind, reach = reachOf(1)) {
    for (;;) {
        const order = KINDS[kind](random, reach), found = ready(random, order);
        if (!found) continue;
        const foods = FOODS[order.unit === 'twelfths' ? 'ml' : order.unit]; // what is bought and how long it cooks say so themselves
        return { kind, plain: false, food: order.food ?? pick(random, foods), ...order, ...found };
    }
}
