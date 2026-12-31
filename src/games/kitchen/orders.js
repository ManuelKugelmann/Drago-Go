// "Drachenküche": the orders of a recipe, pure. An order says how much of something goes into the pot, what the shopping costs or how long
// it cooks, in words that have to be worked out first ("¾ l Milch", "4 Zitronen zu je 40 ct", "von 14:40 bis 15:25 Uhr"), and which four scoops –
// measures, coins or hourglasses – lie ready to put the amount together.
import { COSTS_AT_MOST, FOODS, GOODS, KILO_AT_MOST, SCOOPS } from '../../data/kitchen.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { euros } from '../../tasks/money.js';
import { MINUS, decimal, whole } from '../../tasks/notation.js';
import { reachOf, within } from '../../tasks/reach.js';
import { divideWhy, minusWhy, missingWhy, pairWhy, plusWhy, timesWhy, togetherWhy } from '../../tasks/why.js';
import {
    changeHow, cheaperHow, commaHow, commaPlusHow, coolingHow, firesHow, fullPriceHow, guestsHow, halfHow, hourPartHow, hundredHow, mixHow, namedIn, overOneHow, partHow, percentHow, quarterKiloHow, spanHow, splitHow, tenthsHow, tinHow, togetherHow, twelfthsHow, twiceHow, twoBillsHow,
} from './how.js';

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
/** A good that may well cost so much (in cents). */
const goodFor = (random, goods, cents, most = COSTS_AT_MOST) => pick(random, goods.filter((good) => cents <= (most[good] ?? Infinity)));
const buys = (target, ask, how, set = 'ct') => ({ unit: 'ct', target, ask, how, set, food: 'Einkauf' }), cooks = (target, ask, how, unit = 'min', set = unit) => ({ unit, target, ask, how, set, food: 'Kochzeit' });
const priced = (random, count, price, goods, set) => buys(count * price, `${count} ${pick(random, goods)} zu je ${euros(price)}`, price % 100 ? splitHow(count, price, euros, price > 100 ? 100 : 10) : timesWhy(count, price / 100), set);
const listed = (random, a, b, set, goods = GOODS.all) => { const one = goodFor(random, goods, a), other = goodFor(random, goods.filter((good) => good !== one), b); return buys(a + b, `${one} ${euros(a)} und ${other} ${euros(b)}`, a % 100 || b % 100 ? commaPlusHow(a, b) : plusWhy(a / 100, b / 100), set); };

const CORE = [2, 5, 10];
const factor = (random) => integer(random, 3, 9);
const counted = (target, ask, how, set = 'pieces') => ({ unit: 'pieces', target, ask, how, set });
const paired = (all, there) => ({ there, ...counted(all - there, `${there} sind schon drin, ${all} sollen es sein`, pairWhy(there, all), all > 20 ? 'pieces' : 'few') });
const oneOf = (random, count, price) => buys(price * 100, `${count} ${pick(random, GOODS.dear)} kosten ${euros(count * price * 100)}. Was kostet eins davon?`, divideWhy(count * price, count), 'euros');

// kind -> { unit, target, ask: what is to be worked out, how: the way to it (how.js), set: the scoops where it is not those of the unit, plain: nothing to work out, there: what the words say is in the pot already }
const KINDS = {
    pieces: (random, { most }) => { const target = integer(random, 6, Math.min(20, most)); return { unit: 'pieces', target, ask: whole(target), set: 'few', plain: true }; },
    // number pairs: what is there and what is missing
    toTen: (random, reach) => { const all = pick(random, [10, 10, 10, 20]), there = integer(random, 2, 7); return paired(within(reach, there, all) ? all : 10, there); },
    toHundredTens: (random) => (integer(random, 0, 1) ? paired(100, integer(random, 1, 8) * 10) : paired(20, integer(random, 3, 17))),
    toHundred: (random) => paired(100, integer(random, 11, 88)),
    rows: (random) => { const row = pick(random, [2, 5, 10]), by = integer(random, 3, 9); return counted(row * by, `${by} · ${row}`, timesWhy(by, row)); },
    allRows: (random) => { const by = factor(random), row = factor(random); return counted(by * row, `${by} · ${row}`, timesWhy(by, row)); },
    sharedCore: (random) => { const by = pick(random, CORE), one = factor(random); return counted(one, `${by * one} : ${by}`, divideWhy(by * one, by), 'few'); },
    sharedOut: (random) => { const by = factor(random), one = factor(random); return counted(one, `${by * one} : ${by}`, divideWhy(by * one, by), 'few'); },
    doubled: (random) => {
        const half = integer(random, 6, 25);
        return integer(random, 0, 1) ? counted(half * 2, `das Doppelte von ${half}`, halfHow(half, true)) : counted(half, `die Hälfte von ${half * 2}`, halfHow(half));
    },
    grams: (random) => { const target = stepped(random, 150, 950, 50); return { unit: 'g', target, ask: amount('g', target), plain: true }; },
    millilitres: (random) => { const target = stepped(random, 150, 950, 50); return { unit: 'ml', target, ask: amount('ml', target), plain: true }; },
    kilos: (random) => { const unit = heavy(random), target = stepped(random, 1100, 2500, 50); const big = Math.floor(target / 1000); return { unit, target, ask: mixed(unit, target), how: togetherWhy(big, BIG[unit], target % 1000, unit, 1000) }; },
    parts: (random) => {
        const unit = heavy(random), quarters = pick(random, [1, 2, 3, 3, 5, 6, 7, 9, 10]);
        return { unit, target: quarters * 250, ask: `${twelfths(quarters * 3)}${GAP}${BIG[unit]}`, how: quarters % 4 === 2 ? partHow(quarters / 2, 2, 1000, namedIn(BIG[unit], unit, 1000)) : partHow(quarters, 4, 1000, namedIn(BIG[unit], unit, 1000)) };
    },
    // the rest to a whole one
    less: (random) => { const unit = heavy(random), less = stepped(random, 150, 850, 50); return { unit, target: 1000 - less, ask: `${less}${GAP}${unit} weniger als 1${GAP}${BIG[unit]}`, how: missingWhy(BIG[unit], unit, 1000, less) }; },
    decimals: (random) => { const unit = heavy(random), target = pick(random, [stepped(random, 300, 2800, 100), stepped(random, 250, 2750, 250), stepped(random, 1050, 1950, 100)]); return target % 1000 === 0 ? {} : { unit, target, ask: `${decimal(target / 10)}${GAP}${BIG[unit]}`, how: commaHow(BIG[unit], unit, target) }; },
    times: (random) => { const unit = heavy(random), by = integer(random, 2, 6), one = stepped(random, 150, 450, 50); return { unit, target: by * one, ask: `${by} · ${amount(unit, one)}`, how: splitHow(by, one, whole, 100) }; },
    twelfths: (random) => { const target = pick(random, [8, 9, 10, 14, 15, 16]); return { unit: 'twelfths', target, ask: `${twelfths(target)}${GAP}l`, how: twelfthsHow(twelfths(target), target) }; },
    share: (random) => {
        const unit = heavy(random), under = pick(random, [3, 4, 5, 8]), over = integer(random, 2, under - 1), one = pick(random, [50, 100, 150, 200]);
        return { unit, target: over * one, ask: `${over}/${under} von ${amount(unit, under * one)}`, how: partHow(over, under, under * one, namedIn(BIG[unit], unit, under * one)) };
    },
    percent: (random) => {
        const unit = heavy(random), all = pick(random, [500, 1000, 2000, 3000, 5000]), rate = pick(random, [10, 15, 20, 25, 30, 40, 60, 70, 75, 80]);
        return { unit, target: (all * rate) / 100, ask: `${rate}${GAP}% von ${amount(unit, all)}`, how: percentHow(all, rate, namedIn(BIG[unit], unit, all)) };
    },
    guests: (random) => {
        const unit = heavy(random), before = pick(random, [2, 3, 4, 5]), now = pick(random, [3, 5, 6, 7, 8].filter((count) => count !== before)), one = pick(random, [50, 100, 150]);
        return { unit, target: now * one, ask: `Für ${before} Drachen: ${amount(unit, before * one)}. Wir sind ${now}!`, how: guestsHow(before, now, one, unit) };
    },
    // a drink of two parts: how much of the second one
    mix: (random) => {
        const [first, second] = pick(random, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 2], [3, 5]]), one = pick(random, [50, 100, 150, 200]);
        return { unit: 'ml', target: second * one, ask: `Wasser und Saft ${first}${GAP}:${GAP}${second}, zusammen ${amount('ml', (first + second) * one)}`, how: mixHow(first, second, one), food: 'Saft' };
    },

    // a tin of the same form, two or three times as long: a flat cake of the same height takes 4 or 9 times as much, a cube 8 or 27 times
    tin: (random) => {
        const flat = random() < 0.5, times = flat ? pick(random, [2, 2, 3]) : pick(random, [2, 2, 2, 3]), one = stepped(random, 50, times === 3 ? 150 : 400, 50), all = one * times ** (flat ? 2 : 3);
        return all > 4500 ? {} : { unit: 'g', target: all, ask: flat ? `Runder Fladen: ${one}${GAP}g. Nun ${times}-mal so breit, gleich dick!` : `Würfelform: ${one}${GAP}g. Nun ist die Kante ${times}-mal so lang!`, how: tinHow(one, times, flat ? 2 : 3), food: 'Teig' };
    },
    rising: (random) => {
        const one = pick(random, [50, 100, 150, 200, 250]), hours = integer(random, 2, 4), target = one * 2 ** hours;
        return target > 3000 ? {} : { unit: 'g', target, ask: `${one}${GAP}g, jede Stunde doppelt so viel. Nach ${hours}${GAP}h?`, how: twiceHow(one, hours), food: 'Drachenhefe' };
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
    change: (random) => { const paid = pick(random, [500, 1000, 1000, 2000]), price = stepped(random, paid - 480, paid - 110, 10); return price % 100 ? { ...buys(paid - price, `Es kostet ${euros(price)}, bezahlt sind ${euros(paid)}`, changeHow(price, paid)), food: 'Rückgeld' } : {}; },
    eachMore: (random) => priced(random, integer(random, 3, 9), stepped(random, 15, 95, 5), GOODS.small),
    eachEuros: (random) => priced(random, integer(random, 2, 4), stepped(random, 115, 290, 5), GOODS.jars),
    byWeight: (random) => {
        const quarters = pick(random, [1, 2, 2, 3]), kilo = pick(random, [4, 6, 8, 10, 12, 16]) * 100;
        return buys((kilo * quarters) / 4, `${twelfths(quarters * 3)}${GAP}kg ${goodFor(random, GOODS.weighed, kilo, KILO_AT_MOST)}, 1${GAP}kg kostet ${euros(kilo)}`, quarterKiloHow(quarters, kilo));
    },
    unitPrice: (random) => {
        const before = integer(random, 2, 6), now = pick(random, [3, 4, 5, 6, 7, 8].filter((count) => count % before)), one = stepped(random, 20, 90, 5);
        return buys(now * one, `${before} ${pick(random, GOODS.small)} kosten ${euros(before * one)}. Wir brauchen ${now}!`, overOneHow(before, now, one));
    },
    perKilo: (random) => {
        const tenths = integer(random, 3, 25), kilo = stepped(random, 200, 900, 50), target = (kilo * tenths) / 10;
        return tenths % 10 && target % 5 === 0 ? buys(target, `${decimal(tenths * 10)}${GAP}kg ${goodFor(random, GOODS.weighed, kilo, KILO_AT_MOST)}, 1${GAP}kg kostet ${euros(kilo)}`, tenthsHow(tenths, kilo)) : {};
    },
    cheaper: (random) => {
        const before = stepped(random, 200, 1200, 50), rate = pick(random, [10, 20, 25, 30, 40, 50]), target = before - (before * rate) / 100;
        return target % 5 === 0 ? buys(target, `${goodFor(random, GOODS.all, before)} für ${euros(before)}, heute ${rate}${GAP}% billiger`, cheaperHow(before, rate)) : {};
    },
    // what it cost before the price went down
    before: (random) => {
        const full = stepped(random, 200, 1200, 50), rate = pick(random, [10, 20, 25, 30, 40, 50]), now = full - (full * rate) / 100;
        return now % 5 === 0 ? buys(full, `${goodFor(random, GOODS.all, full)}: ${rate}${GAP}% billiger, nur noch ${euros(now)}. Und vorher?`, fullPriceHow(now, rate)) : {};
    },
    // two bills, each on its own line, that differ in one good only
    twoBills: (random) => {
        const [one, other] = shuffled(random, GOODS.small), same = integer(random, 2, 4), first = integer(random, 2, 4), more = integer(random, 2, 3), wanted = pick(random, [3, 5, 6]), a = stepped(random, 20, 60, 5), b = stepped(random, 20, 80, 5);
        const bill = (many) => same * a + many * b;
        return buys(wanted * b, `${same} ${one}, ${first} ${other}: ${euros(bill(first))}\n${same} ${one}, ${first + more} ${other}: ${euros(bill(first + more))}\nUnd ${wanted} ${other}?`, twoBillsHow(bill(first), bill(first + more), more, b, wanted, other));
    },
    otherWeight: (random) => {
        const before = pick(random, [200, 300, 400, 600]), now = pick(random, [100, 250, 300, 500, 700, 750].filter((grams) => grams !== before)), hundred = stepped(random, 40, 160, 20), target = (hundred * now) / 100;
        return target % 5 === 0 ? buys(target, `${before}${GAP}g kosten ${euros((hundred * before) / 100)}. Wir brauchen ${now}${GAP}g!`, hundredHow(before, now, hundred)) : {};
    },

    // ---------- cooking: how long? ----------
    hours: (random) => { const from = integer(random, 1, 8), target = integer(random, 3, 12 - from > 8 ? 8 : 12 - from); return cooks(target, `von ${from} bis ${from + target}${GAP}Uhr`, `Von ${from} bis ${from + target}: ${from + target} ${MINUS} ${from} = ${target}.`, 'h'); },
    quarters: (random) => { const from = integer(random, 4, 40) * 15, target = pick(random, [30, 45, 45, 60, 75]); return cooks(target, `von ${said(from)} bis ${said(from + target)}`, spanHow(from, from + target)); },
    span: (random) => { const from = stepped(random, 8 * 60, 18 * 60, 5), target = stepped(random, 20, 85, 5); return from % 60 ? cooks(target, `von ${clock(from)} bis ${clock(from + target)}${GAP}Uhr`, spanHow(from, from + target)) : {}; },
    rest: (random) => { const all = pick(random, [60, 75, 90, 100, 120]), gone = stepped(random, 15, all - 20, 5); return cooks(all - gone, `${all}${GAP}min, ${gone}${GAP}min sind schon um`, minusWhy(all, gone)); },
    long: (random) => { const from = stepped(random, 8 * 60, 18 * 60, 5), target = stepped(random, 65, 145, 5); return from % 60 ? cooks(target, `von ${clock(from)} bis ${clock(from + target)}${GAP}Uhr`, spanHow(from, from + target)) : {}; },
    mixed: (random) => { const target = stepped(random, 65, 145, 5); return target % 60 ? cooks(target, `${Math.floor(target / 60)}${GAP}h ${target % 60}${GAP}min`, togetherWhy(Math.floor(target / 60), 'h', target % 60, 'min', 60)) : {}; },
    roundsCore: (random) => { const by = factor(random), one = pick(random, CORE); return cooks(by * one, `${by}-mal ${one}${GAP}min`, timesWhy(by, one)); },
    rounds: (random) => { const by = factor(random), one = factor(random); return cooks(by * one, `${by}-mal ${one}${GAP}min`, timesWhy(by, one), 'min', 'one'); },
    oneRound: (random) => { const by = factor(random), one = factor(random); return cooks(one, `${by} Töpfe nacheinander: ${by * one}${GAP}min. Und einer?`, divideWhy(by * one, by), 'min', 'one'); },
    again: (random) => { const by = integer(random, 3, 6), one = pick(random, [15, 20, 25, 35]); return by * one <= 150 ? cooks(by * one, `${by}-mal ${one}${GAP}min`, splitHow(by, one)) : {}; },
    shorter: (random) => { const hours = integer(random, 1, 3), less = stepped(random, 15, 55, 5); return cooks(hours * 60 - less, `${less}${GAP}min weniger als ${hours}${GAP}h`, `${hours}${GAP}h = ${hours * 60}${GAP}min. ${minusWhy(hours * 60, less)}`); },
    partOfHour: (random) => { const parts = pick(random, [2, 3, 4, 8, 9, 10, 14, 15, 16, 18, 20]); return cooks(parts * 5, `${twelfths(parts)}${GAP}h`, hourPartHow(parts)); },
    // one is ready so many times while the other is ready once
    bothFires: (random) => {
        const times = pick(random, [1.5, 2, 2, 3, 4]), slow = pick(random, [30, 45, 60, 90, 120, 150, 180]), fast = slow / times, target = slow / (1 + times);
        return Number.isInteger(fast) && fast % 5 === 0 && target % 5 === 0 ? cooks(target, `Ein Feuer braucht ${slow}${GAP}min, das andere ${fast}${GAP}min. Und beide?`, togetherHow(slow, fast)) : {};
    },
    cooling: (random) => {
        const times = integer(random, 2, 4), rest = pick(random, [5, 10, 20]), one = pick(random, [5, 10, 15, 20]), hot = rest * 2 ** times;
        return hot > 80 ? {} : cooks(times * one, `Noch ${hot} Grad zu heiß, alle ${one}${GAP}min halb so viel. Bis ${rest} Grad?`, coolingHow(hot, rest, one));
    },
    // the more fires, the shorter
    fires: (random) => {
        const before = integer(random, 2, 4), now = pick(random, [2, 3, 4, 5, 6].filter((count) => count !== before)), all = pick(random, [60, 90, 120, 180, 240, 300]);
        return all % before || all % now ? {} : cooks(all / now, `Mit ${before} Feuern ${all / before}${GAP}min. Wir haben ${now}!`, firesHow(before, now, all));
    },
};

/** Whether an order can be put together well, and with which scoops. -> { scoops, way } or null */
function ready(random, { unit, target, set = unit }) {
    if (!Number.isInteger(target) || target <= 0) return null;
    const fits = SCOOPS[set].map((scoops) => ({ scoops, way: fewest(scoops, target) })).filter(({ way }) => way && way.length >= TAPS.least && way.length <= TAPS.most);
    return fits.length ? pick(random, fits) : null;
}

/** One order of a kind. reach: how far class 1 reckons (tasks/reach.js). -> { kind, unit, target, ask, how (not where it is plain), plain, food, scoops, way: the fewest scoops } */
export function newOrder(random, kind, reach = reachOf(1)) {
    for (;;) {
        const order = KINDS[kind](random, reach), found = ready(random, order);
        if (!found) continue;
        const foods = FOODS[order.unit === 'twelfths' ? 'ml' : order.unit]; // what is bought and how long it cooks say so themselves
        return { kind, plain: false, food: order.food ?? pick(random, foods), ...order, ...found };
    }
}
