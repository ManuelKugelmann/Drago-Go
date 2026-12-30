// The shopping list: who likes what, how much all of them eat, what is in the basket already and what has to be bought. Pure; chance comes from the injected `random`.
// A question is one of clear/ask.js: { text, entry, shown, how, key, chapter }. A row of the list: { good: of data/market.js, eaters: [ids], each: what one eats at a meal, days, more: what a single one eats on the second day,
// have: in the basket when it was written, need, buy: what stands on the list, got: of it }
import { FULL, LOW } from '../care/care.js';
import { MAX_FOOD } from '../care/food.js';
import { MOST_TREATS, favouriteOf, treatsOf } from '../care/treats.js';
import { APPETITE, FRUITS, PIECE_GRAMS, WEIGHED_FROM } from '../data/errand.js';
import { AT_HOME, GREENS } from '../data/foods.js';
import { GOODS, STALLS } from '../data/market.js';
import { FOOD_FACTS, PLATE_SUMS } from '../data/tableSums.js';
import { counted } from '../market/deals.js';
import { pick } from '../tasks/chance.js';
import { typedSum } from '../tasks/drawn.js';
import { divideWhy, minusWhy, plusWhy, timesWhy } from '../tasks/why.js';

const TIMES = 'math:times', DIVIDE = 'math:divide', PLUS = 'math:plus', MINUS = 'math:minus';
/** `closed` holds only topics of the class itself (storage/topics-value.js): class 1 has neither rows nor dividing. */
const rowsIn = (grade, closed) => grade > 1 && !closed.includes(TIMES), sharesIn = (grade, closed) => grade > 1 && !closed.includes(DIVIDE);
/** So many dragons sit down for one good; so many days a list waits. */
export const AT_TABLE = 4;
const WAITS = 4, DAY = 864e5, CRATE = 5; // CRATE: pieces in one basket on the cart
const MOST_EACH = 3, COURSES = 2; // of a meal out of the basket: so much for everybody, and so many goods, at the most

/** What a dragon eats that the market has: what it likes best, else berries. */
export function dishOf(category) {
    const best = favouriteOf(category);
    return STALLS.fruit.goods.includes(best) ? best : 'berry';
}
/** What is in the basket. stock: { food, treats } as stored */
export const haveOf = (good, { food, treats }) => (good === 'berry' ? Math.max(0, Number(food) || 0) : treatsOf(treats)[good] ?? 0);
const holds = (good) => (good === 'berry' ? MAX_FOOD : MOST_TREATS);

const appetiteOf = (grade, closed) => APPETITE.findLast(({ from }) => from <= (closed.includes(TIMES) ? 1 : Math.max(1, grade)));
const isSingle = ({ eaters, days }) => eaters.length === 1 && days === 1;

/** eaters: [{ id, category, food: 0 (hungry) .. 1 }], all that are at home and awake. -> the rows of a new list, the hungriest first; none if there is enough of everything */
export function planOf(random, { eaters, stock, grade, closed = [] }) {
    const { each: portions, days: spans, rows, buy: most } = appetiteOf(grade, closed), dishes = new Map();
    for (const { id, category } of [...eaters].sort((a, b) => a.food - b.food)) {
        const good = dishOf(category), at = dishes.get(good) ?? dishes.set(good, []).get(good);
        if (at.length < AT_TABLE) at.push(id);
    }
    return [...dishes].map(([good, ids]) => {
        const have = haveOf(good, stock), row = (each, days, more = 0) => { const need = ids.length * each * days + more; return { good, eaters: ids, each, days, more, have, need, buy: need - have, got: 0 }; };
        const all = portions.flatMap((each) => spans.map((days) => row(each, days)).concat(ids.length === 1 && spans.includes(1) ? portions.map((more) => row(each, 1, more)) : [])
            .filter((one) => one.need > 1 && one.need <= holds(good) && one.buy > 0 && one.buy <= most && !(isSingle(one) && !one.more)));
        const several = all.filter((one) => one.each > 1); // one for everybody is hardly a sum
        return all.length ? pick(random, several.length ? several : all) : null;
    }).filter(Boolean).slice(0, rows);
}

const written = (number, unit = '') => ({ between: ['', unit && `\u00a0${unit}`], numbers: [String(number)], signs: [] });
/** What is asked about a row, one after the other. names: { [id]: name }; grade: the child's; closed: topics its class has not had yet. hides: how much one eats is not said, so it must not lie there either */
export function questionsOf(row, names, { grade, closed = [] }) {
    const { good, eaters, each, days, more, have, need, buy } = row, many = eaters.length, name = names[eaters[0]], open = rowsIn(grade, closed), asked = [];
    const add = (text, answer, shown, how, chapter, more = {}) => asked.push({ text, entry: written(answer), shown: `${shown} = ${answer}`, how, key: `${good}:${asked.length}:${answer}`, chapter, ...more });
    if (more) add(`${name} isst heute ${counted(good, each)} und morgen ${more}. Wie viele brauchen wir?`, need, `${each} + ${more}`, plusWhy(each, more), PLUS);
    else if (days > 1 && grade > 4 && open && sharesIn(grade, closed)) { // over what one of them eats in a day
        const single = many === 1, others = [2, 3, 4, 5].filter((one) => one !== (single ? days : many)), other = others[(need + have) % others.length], all = other * each;
        // what is in the basket belongs to the same question: taking it away by itself is no sum for these classes
        const eat = single ? `In ${other} Tagen isst ${name} ${counted(good, all)}.` : `${other} Drachen essen am Tag ${counted(good, all)}.`, left = have ? ` ${have} ${have === 1 ? 'ist' : 'sind'} noch da.` : '';
        const wanted = single ? `${have ? 'kaufen' : 'brauchen'} wir für ${days} Tage` : have ? `fehlen für ${many} Drachen und ${days} Tage` : `brauchen diese ${many} Drachen für ${days} Tage`;
        const how = single ? `An einem Tag: ${all} : ${other} = ${each}. In ${days} Tagen: ${days} · ${each} = ${need}.` : `Einer isst am Tag ${all} : ${other} = ${each}. ${many} Drachen in ${days} Tagen: ${many} · ${each} · ${days} = ${need}.`;
        add(`${eat}${left} Wie viele ${wanted}?`, buy, `${all} : ${other} · ${single ? days : `${many} · ${days}`}${have ? ` − ${have}` : ''}`, have ? `${how} ${need} − ${have} = ${buy}.` : how, DIVIDE, { hides: true });
        return asked;
    } else if (days > 1) {
        const text = many === 1 ? `${name} isst am Tag ${counted(good, each)}. Wie viele brauchen wir für ${days} Tage?` : `Jeder isst am Tag ${counted(good, each)}. Wie viele brauchen diese Drachen für ${days} Tage?`, a = many * each;
        add(text, need, many === 1 ? `${days} · ${each}` : `${days} · ${many} · ${each}`, many === 1 ? timesWhy(days, each) : `Am Tag: ${many} · ${each} = ${a}. In ${days} Tagen: ${days} · ${a} = ${need}.`, TIMES);
    } else if (open) add(`Diese Drachen haben Hunger. Jeder isst ${counted(good, each)}. Wie viele brauchen wir?`, need, `${many} · ${each}`, timesWhy(many, each), TIMES);
    else add(`Diese Drachen haben Hunger. Jeder isst ${counted(good, each)}. Wie viele brauchen wir?`, need, Array(many).fill(each).join(' + '), `${many} Drachen: ${Array.from({ length: many }, (_, i) => (i + 1) * each).join(', ')}.`, PLUS);
    if (have) add(`Wir brauchen ${counted(good, need)}. ${have} ${have === 1 ? 'ist' : 'sind'} noch im Korb. Wie viele kaufen wir?`, buy, `${need} − ${have}`, minusWhy(need, have), MINUS);
    return asked;
}

/** What a row of a meal is for the sums of data/tableSums.js. */
export const plateOf = ({ good, eaters: { length: many }, each }) => ({ all: counted(good, many * each), many, each, grams: PIECE_GRAMS[good][(many + each) % PIECE_GRAMS[good].length], ...FOOD_FACTS[good] }); // the facts may say what a piece weighs themselves
/** At the table: what lies there is shared out; null where there is nothing to be shared, or who has not divided yet. */
export function shareOf(row, { grade, random, closed = [] }) {
    const { good, eaters, each } = row, many = eaters.length, all = many * each;
    if (many < 2 || each < 2 || !sharesIn(grade, closed)) return null;
    if (grade >= WEIGHED_FROM) {
        const about = plateOf(row), older = typedSum(PLATE_SUMS, { grade, open: (chapter) => !closed.includes(chapter), random, about });
        if (older) return older;
        const one = about.grams, gets = each * one;
        return { text: `Es gibt ${counted(good, all)} für ${many} Drachen. ${counted(good, 1)} wiegt ${one}\u00a0g. Wie viel Gramm bekommt jeder?`, entry: written(gets, 'g'), shown: `${all} : ${many} · ${one} = ${gets}`, how: `Jeder bekommt ${all} : ${many} = ${each}. ${each} · ${one}\u00a0g = ${gets}\u00a0g.`, key: `share:${good}`, chapter: DIVIDE };
    }
    return { text: `Heute gibt es ${counted(good, all)}. Alle bekommen gleich viel. Wie viel bekommt jeder?`, entry: written(each), shown: `${all} : ${many} = ${each}`, how: divideWhy(all, many), key: `share:${good}`, chapter: DIVIDE };
}

/** A meal of what is in the basket, for those that could eat: what each likes best, else what the garden gave, most of all what there is most of, else berries. eaters, stock as for planOf(). -> rows of { good, eaters, each }, those with the most guests first; none when nobody is hungry or nothing is there */
export function dinnerOf({ eaters, stock }) {
    const dishes = new Map(), grown = AT_HOME.filter((good) => haveOf(good, stock)).sort((a, b) => haveOf(b, stock) - haveOf(a, stock));
    for (const { id, category, food } of [...eaters].sort((a, b) => a.food - b.food)) {
        if (food >= FULL) continue;
        const good = [dishOf(category), ...grown, 'berry'].filter((one, i, all) => one !== 'berry' || i === all.length - 1).find((one) => { const at = dishes.get(one)?.length ?? 0; return at < AT_TABLE && at < haveOf(one, stock); });
        if (good) dishes.set(good, [...(dishes.get(good) ?? []), id]);
    }
    return [...dishes].map(([good, ids]) => ({ good, eaters: ids, each: Math.min(MOST_EACH, Math.floor(haveOf(good, stock) / ids.length)) })).sort((a, b) => b.eaters.length - a.eaters.length).slice(0, COURSES);
}

/** What of a meal goes into the pot of soup, piece by piece: its first row of vegetables, if that is more than one piece; else null. rows: as of dinnerOf() */
export const potOf = (rows) => rows.find(({ good, eaters, each }) => GREENS.includes(good) && eaters.length * each > 1) ?? null;

/** Whether a meal is all fruit and nuts: it can be a salad then. rows: as of dinnerOf() */
export const isFruity = (rows) => rows.length > 0 && rows.every(({ good }) => FRUITS.includes(good));

/** The stored list in a sound shape, or null: none, all of it had and eaten, or too old. */
export function validList(stored, now) {
    if (!Array.isArray(stored?.rows) || !(now - stored.at < WAITS * DAY)) return null;
    const rows = stored.rows.filter((row) => STALLS.fruit.goods.includes(row?.good) && GOODS[row.good] && Array.isArray(row.eaters) && row.eaters.length && [row.each, row.buy].every((one) => Number.isInteger(one) && one > 0))
        .map((row) => ({ ...row, got: Math.min(row.buy, Math.max(0, Number(row.got) || 0)) }));
    return rows.length ? { at: stored.at, rows } : null;
}
export const missing = (list) => (list?.rows ?? []).reduce((sum, { buy, got }) => sum + buy - got, 0);
/** So many pieces of a good more have been bought. */
export const bought = (list, good, many) => ({ ...list, rows: list.rows.map((row) => (row.good === good ? { ...row, got: Math.min(row.buy, row.got + many) } : row)) });

/** The money that is given along, cents: what the list costs at the prices of the day ({ [good]: { asks } }), in whole notes. */
export const PURSE = 500;
export const purseFor = (list, prices) => Math.ceil(list.rows.reduce((sum, { good, buy, got }) => sum + (buy - got) * prices[good].asks, 0) / PURSE) * PURSE;

/** What lies on the cart: whole baskets. -> [{ kind, count }] */
export const cargoOf = (have) => Object.entries(have).filter(([, many]) => many > 0).map(([kind, many]) => ({ kind, count: Math.ceil(many / CRATE) }));

/** Whether somebody is hungry and what it eats is not in the basket. eaters, stock as for planOf() */
export const runsShort = (eaters, stock) => eaters.some(({ category, food }) => food < LOW && !haveOf(dishOf(category), stock));
