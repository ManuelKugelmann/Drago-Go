// What is reckoned at the stalls: what the harvest brings, what is to be paid, and the help at the till. Pure; chance comes from the injected `random`.
// A question: { text, entry: how the answer is written (tasks/entry.js), shown: with its answer, how: worked out, said after a miss, key, gives: cents that lie on the table then, chapter }
import { MAX_FOOD } from '../care/food.js';
import { MATERIALS, validMaterials } from '../care/materials.js';
import { MOST_TREATS, treatsOf } from '../care/treats.js';
import { GOODS, TILL } from '../data/market.js';
import { OLDER } from '../data/olderSums.js';
import { PRICES } from '../data/prices.js';
import { integer, pick } from '../tasks/chance.js';
import { typedSum } from '../tasks/drawn.js';
import { euros, laidWith, moneyEntry, shareWhy } from '../tasks/money.js';
import { reachOf, within } from '../tasks/reach.js';
import { divideWhy, minusWhy, plusWhy, timesWhy } from '../tasks/why.js';

/** So many berries stay in the basket for hungry dragons; so many pieces are sold or bought at once; for so many cents there is a star when the child goes, and so many stars at the most. */
export const LAST_BERRIES = 3, AT_ONCE = 9, MOST_MATERIAL = 99, STAR_CENTS = 500, MOST_STARS = 5;
export const MONEY = 'math:money';
const TIMES = 'math:times', DIVIDE = 'math:divide', PERCENT = 'math:percent';

/** Which prices a good has: the cheap ones their own, as far as the grade reckons with cents or they are whole euros. */
const listOf = (id, prices, cents) => (GOODS[id].small && prices.small && (cents || prices.small.whole) ? prices.small : prices);

/** What a grade reckons with. closed: topics the class has not had yet (storage/learned.js). -> { prices: of data/prices.js, open: whether it has had a chapter, rows: whether it multiplies, cents, shares: whether it divides, percent, till, pays(good): what the stall may pay, reach: how far class 1 reckons } */
export function levelOf(grade, closed = []) {
    const number = Math.max(1, Math.round(Number(grade)) || 1), rows = number > 1 && !closed.includes(TIMES), cents = number > 2 && !closed.includes(MONEY);
    const prices = PRICES.findLast(({ from }) => from <= (rows ? cents ? number : Math.min(number, 4) : 1));
    return { grade: number, prices, rows, cents, shares: rows && number > 1 && !closed.includes(DIVIDE), percent: number > 5 && cents && !closed.includes(PERCENT), open: (chapter) => !closed.includes(chapter), till: cents ? TILL.cents : TILL.euros, reach: reachOf(number, closed), pays: (id) => listOf(id, prices, cents).pays };
}

/** The prices of the day. -> { [good]: { pays, asks } }, in cents */
export function pricesOf(random, { prices, cents }) {
    return Object.fromEntries(Object.keys(GOODS).map((id) => {
        const { pays, asks } = listOf(id, prices, cents), one = pick(random, pays);
        return [id, { pays: one, asks: pick(random, asks.filter((more) => more > one)) }];
    }));
}

/** What of the goods of a stall the child has: { [good]: how many }. goods: what it deals in; basket: { food, treats, materials } as stored */
export function owned({ food, treats, materials }, goods) {
    const have = { ...treatsOf(treats), ...validMaterials(materials), berry: Number(food) || 0 };
    return Object.fromEntries(goods.map((id) => [id, have[id] ?? 0]).filter(([, many]) => many > 0));
}
/** How many of a good are sold at once; none of the last berries, the dragons at home need them. */
export const sellable = (basket, good) => Math.min(AT_ONCE, Math.max(0, (owned(basket, [good])[good] ?? 0) - (good === 'berry' ? LAST_BERRIES : 0)));
/** How many of a good the child still has room for. */
export function roomFor(id, { food, treats, materials }) {
    if (MATERIALS.includes(id)) return MOST_MATERIAL - validMaterials(materials)[id];
    return id === 'berry' ? MAX_FOOD - (Number(food) || 0) : MOST_TREATS - (treatsOf(treats)[id] ?? 0);
}

export const counted = (id, many) => `${many} ${many === 1 ? GOODS[id].one : GOODS[id].many}`;

/** How sums of money are worked out: whole euros as with numbers. */
function plusHow(a, b) {
    if (a % 100 === 0 && b % 100 === 0) return plusWhy(a / 100, b / 100);
    const euro = Math.floor(a / 100) + Math.floor(b / 100), rest = (a % 100) + (b % 100);
    if (!euro) return `${a}\u00a0ct + ${b}\u00a0ct = ${rest}\u00a0ct${rest < 100 ? '' : ` = ${euros(rest)}`}.`;
    return `Erst die ganzen Euro: ${euros(euro * 100)}. Dazu ${a % 100 && b % 100 ? `${a % 100}\u00a0ct + ${b % 100}\u00a0ct = ` : ''}${euros(rest)}.`;
}
function timesHow(many, one) {
    if (one % 100 === 0) return timesWhy(many, one / 100);
    const all = many * one, cents = one % 10 === 0 && one < 100 ? `${many} · ${one / 10} = ${(many * one) / 10}, also ${many} · ${one} = ${all}` : `${many} · ${one} = ${all}`;
    return `Rechne in Cent: ${cents}. ${all >= 100 ? `${all}\u00a0ct = ${euros(all)}.` : ''}`.trim();
}

/** What the stall pays for what the child brings. */
export function sale(random, { id, many, pays }, { rows, cents, shares, percent, till, reach }) {
    if (rows && many > 1) {
        const all = many * pays;
        return { text: `${counted(id, many)}, ich zahle je ${euros(pays)}. Was bekommst du?`, entry: moneyEntry(all), shown: `${many} · ${euros(pays)} = ${euros(all)}`, how: timesHow(many, pays), key: `sale:${many}x${pays}`, gives: all, chapter: TIMES };
    }
    const extras = percent && shares ? [10, 20, 25, 50].filter((one) => laidWith(till, (pays * one) / 100)) : []; // whoever has had per cent gets a share more for a single one
    if (extras.length) {
        const extra = pick(random, extras), part = (pays * extra) / 100, all = pays + part;
        return { text: `${counted(id, many)}: Ich zahle ${euros(pays)} und lege ${extra}\u00a0% dazu. Was bekommst du?`, entry: moneyEntry(all), shown: `${euros(pays)} + ${euros(part)} = ${euros(all)}`, how: shareWhy(pays, extra), key: `sale:${pays}+${extra}%`, gives: all, chapter: PERCENT };
    }
    const more = cents ? integer(random, ...(pays < 100 ? [3, 9] : [11, 49])) * 10 : pick(random, [1, 2, 3, 4, 5].filter((one) => within(reach, pays / 100, pays / 100 + one))) * 100, all = pays + more; // who does not multiply yet, or has only one, gets two amounts
    return { text: `${counted(id, many)}: Ich zahle ${euros(pays)} und lege ${euros(more)} dazu. Was bekommst du?`, entry: moneyEntry(all), shown: `${euros(pays)} + ${euros(more)} = ${euros(all)}`, how: plusHow(pays, more), key: `sale:${pays}+${more}`, gives: all, chapter: null };
}

/** The help at the till: so nobody who has nothing to sell stands there in vain. goods: what the stall deals in; `lies`: coins that lie on the table and are counted */
export function help(random, level, goods) {
    const old = level.grade > 4 && level.shares; // whoever knows more than to count and to give change
    const older = old && level.cents ? typedSum(OLDER.till, { grade: level.grade, open: level.open, random, about: { good: GOODS[pick(random, goods)] } }) : null;
    if (older) return { ...older, gives: 500 };
    const kinds = old ? ['change', 'three', 'three', ...(level.percent ? ['less', 'less'] : [])] : ['count', ...(level.grade > 1 ? ['change', 'change'] : []), ...(level.shares ? ['one', 'one'] : [])];
    return { ...HELP[pick(random, kinds)](random, level, GOODS[pick(random, goods)]), gives: 500 };
}
const HELP = {
    count(random, { till, cents, reach }) {
        const all = cents ? integer(random, 12, 58) * 10 : integer(random, 6, Math.min(19, reach.most)) * 100, lies = laidWith(till, all).flatMap((one, i) => (i === 0 && one > till[1] ? laidWith(till.filter((kind) => kind < one), one) : [one])).sort((a, b) => b - a);
        let at = lies[0];
        const steps = lies.slice(1).map((one) => { const step = `${euros(at)} + ${euros(one)} = ${euros(at + one)}`; at += one; return step; });
        return { text: 'Zähl das Geld! Wie viel liegt da?', lies, entry: moneyEntry(all), shown: `Da liegen ${euros(all)}.`, how: steps.join('. ') + (steps.length ? '.' : ''), key: `count:${lies.join(',')}`, chapter: null };
    },
    change(random, { cents }, good) {
        const paid = pick(random, cents ? [500, 1000, 2000] : [1000, 2000]), price = cents ? integer(random, paid / 10 - 48, paid / 10 - 11) * 10 : integer(random, paid / 100 - 9, paid / 100 - 1) * 100, back = paid - price, euro = Math.ceil(price / 100) * 100;
        const how = price % 100 === 0 ? minusWhy(paid / 100, price / 100) : `Von ${euros(price)} bis ${euros(euro)} sind es ${euros(euro - price)}, dann bis ${euros(paid)} noch ${euros(paid - euro)}.`;
        return { text: `${good.loose} für ${euros(price)}. Ein Drache gibt mir ${euros(paid)}. Was bekommt er zurück?`, entry: moneyEntry(back), shown: `${euros(paid)} − ${euros(price)} = ${euros(back)}`, how, key: `change:${paid}-${price}`, chapter: null };
    },
    one(random, { grade }, { loose, pack }) {
        const by = grade === 2 ? pick(random, [2, 5, 10]) : integer(random, 3, 9), one = integer(random, 2, 9);
        return { text: `${by} ${pack[1]} ${loose} kosten ${euros(by * one * 100)}. Was kostet 1 ${pack[0]}?`, entry: moneyEntry(one * 100), shown: `${by * one} : ${by} = ${one}`, how: divideWhy(by * one, by), key: `one:${by * one}:${by}`, chapter: DIVIDE };
    },
    /** So many cost that much: what do more or fewer of them cost? */
    three(random, { cents }, { loose, pack }) {
        const have = integer(random, 2, 6), want = pick(random, [2, 3, 4, 5, 6, 7, 8, 9].filter((many) => many !== have)), one = cents ? integer(random, 3, 15) * 50 : integer(random, 2, 9) * 100, all = want * one;
        return {
            text: `${have} ${pack[1]} ${loose} kosten ${euros(have * one)}. Was kosten ${want} ${pack[1]}?`, entry: moneyEntry(all), shown: `${want} · ${euros(one)} = ${euros(all)}`,
            how: `1 ${pack[0]}: ${euros(have * one)} : ${have} = ${euros(one)}.\n${want} ${pack[1]}: ${want} · ${euros(one)} = ${euros(all)}.`, key: `three:${have}:${want}x${one}`, chapter: DIVIDE,
        };
    },
    less(random, level, { loose }) {
        const off = pick(random, [10, 20, 25, 50, 75]), price = pick(random, [400, 600, 800, 1200, 1500, 1600, 2000, 2400, 3000].filter((one) => (one * off) % 1000 === 0)), down = (price * off) / 100;
        return { text: `${loose} für ${euros(price)}, heute ${off}\u00a0% billiger. Was kostet das jetzt?`, entry: moneyEntry(price - down), shown: `${euros(price)} − ${euros(down)} = ${euros(price - down)}`, how: shareWhy(price, off), key: `less:${price}:${off}`, chapter: PERCENT };
    },
};

/** What many of a good cost, against what lies there. -> { right, off: how much too much, or below zero too little }, cents */
export const settle = (laid, price) => { const off = laid.reduce((sum, one) => sum + one, 0) - price; return { right: off === 0, off }; };
/** How what was paid is worked out. */
export const priceHow = (many, asks) => (many > 1 ? `${many} · ${euros(asks)} = ${euros(many * asks)}` : euros(asks));

/** Stars for the money that is left when the child goes. */
export const starsLeft = (cents) => Math.min(MOST_STARS, Math.floor(cents / STAR_CENTS));
