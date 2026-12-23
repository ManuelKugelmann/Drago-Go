// "Drachenküche": the orders of a recipe, pure. An order says how much of something goes into the pot, in words that have to
// be worked out first ("¾ l Milch"), and which four scoops lie ready to put the amount together.
import { FOODS, SCOOPS } from '../../data/kitchen.js';
import { integer, pick } from '../../tasks/chance.js';
import { decimal, whole } from '../../tasks/notation.js';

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
    return value % 1000 === 0 && value ? `${whole(value / 1000)}${GAP}${BIG[unit]}` : `${whole(value)}${GAP}${unit}`;
}

/** The same in the smallest unit, as the scoops are added up: 750 ml, 1 200 g; twelfths of a litre as they are. */
export const inSmall = (unit, value) => (unit === 'pieces' ? whole(value) : unit === 'twelfths' ? amount(unit, value) : `${whole(value)}${GAP}${unit}`);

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
const mixed = (unit, value) => [value >= 1000 ? amount(unit, value - (value % 1000)) : '', value % 1000 ? `${value % 1000}${GAP}${unit}` : ''].filter(Boolean).join(' ');

// kind -> { unit, target, ask: what is to be worked out, set: the scoops where it is not those of the unit, plain: nothing to work out }
const KINDS = {
    pieces: (random) => { const target = integer(random, 6, 20); return { unit: 'pieces', target, ask: whole(target), set: 'few', plain: true }; },
    many: (random) => { const target = integer(random, 23, 99); return { unit: 'pieces', target, ask: whole(target), plain: true }; },
    rows: (random) => { const row = pick(random, [2, 5, 10]), by = integer(random, 3, 9); return { unit: 'pieces', target: row * by, ask: `${by} · ${row}` }; },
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
    comma: (random) => { const unit = heavy(random), target = pick(random, [stepped(random, 300, 2800, 100), stepped(random, 250, 2750, 250), stepped(random, 1050, 1950, 100)]); return target % 1000 === 0 ? {} : { unit, target, ask: `${decimal(target / 10)}${GAP}${BIG[unit]}` }; },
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
        return { unit: 'ml', target: second * one, ask: `Wasser und Saft ${first} : ${second}, zusammen ${amount('ml', (first + second) * one)}`, food: 'Saft' };
    },
};

/** Whether an order can be put together well, and with which scoops. -> { scoops, way } or null */
function ready(random, { unit, target, set = unit }) {
    if (!Number.isInteger(target)) return null;
    const fits = SCOOPS[set].map((scoops) => ({ scoops, way: fewest(scoops, target) })).filter(({ way }) => way && way.length >= TAPS.least && way.length <= TAPS.most);
    return fits.length ? pick(random, fits) : null;
}

/** One order of a kind. -> { kind, unit, target, ask, plain, food, scoops, way: the fewest scoops } */
export function newOrder(random, kind) {
    for (;;) {
        const order = KINDS[kind](random), found = ready(random, order);
        if (!found) continue;
        const foods = FOODS[order.unit === 'twelfths' ? 'ml' : order.unit];
        return { kind, plain: false, food: pick(random, foods), ...order, ...found };
    }
}
