// What is reckoned while a meal is cooked, for this grade: the answer is as many logs in the fire, jugs or vegetables in the pot, as the child lays there (src/errand/cook.js). Pure.
import { FIRES, MOST_LAID, WATERS } from '../data/cooking.js';
import { OLDER } from '../data/olderSums.js';
import { PIECE_GRAMS, WEIGHED_FROM } from '../data/errand.js';
import { counted } from '../market/deals.js';
import { integer, pick } from './chance.js';
import { chapterOf } from './chapters.js';
import { newestSum } from './drawn.js';

const PLUS = 'math:plus', TIMES = 'math:times', DIVIDE = 'math:divide';
const fits = (many) => Number.isInteger(many) && many > 1 && many <= MOST_LAID;
const minutes = (all) => { const hours = Math.floor(all / 60), rest = all % 60; return [hours && (hours === 1 ? '1\u00a0Stunde' : `${hours}\u00a0Stunden`), rest && `${rest}\u00a0Minuten`].filter(Boolean).join(' '); };
/** The newest row this grade has come to. */
const rowOf = (rows, grade, closed) => rows.findLast(({ from, chapter }) => from <= grade && !closed.includes(chapter)) ?? null;
const ready = ({ grade, closed = [] }) => { const number = Math.max(1, Math.round(Number(grade)) || 1); return { grade: number, closed: number > 1 && closed.includes(TIMES) ? null : closed }; }; // closed null: it only adds
/** A sum of the classes from 7 on, or null. */
const older = (rows, { grade, closed, random, about }) => { const sum = closed && newestSum(rows, { grade, open: (id) => !closed.includes(id), random, about }); return sum && { text: sum.text, many: sum.right, how: sum.how, chapter: sum.chapter }; };
const named = (sum, grade) => ({ ...sum, chapter: chapterOf(sum.chapter, grade) ? sum.chapter : null });

/** -> { text, many: logs, how: worked out, chapter: of the exercise book, or null } */
export function fireSum({ random, ...about }) {
    const { grade, closed } = ready(about), old = older(OLDER.fire, { grade, closed, random });
    if (old) return old;
    const row = closed && grade > 1 ? rowOf(FIRES, grade, closed) : null;
    if (!row) { const under = integer(random, 2, 6), over = integer(random, 1, 10 - under); return named({ text: `Unten liegen ${under} Scheite, oben ${over}.`, many: under + over, how: `${under} + ${over} = ${under + over}`, chapter: PLUS }, grade); }
    if (row.as) {
        const [logs, burn, soup] = pick(random, row.as), each = burn / logs;
        return named({ text: `${logs} Scheite brennen zusammen ${burn} Minuten. Die Suppe kocht ${soup} Minuten.`, many: soup / each, how: `Ein Scheit: ${burn} : ${logs} = ${each}. ${soup} : ${each} = ${soup / each}`, chapter: row.chapter }, grade);
    }
    const [soup, each] = pick(random, row.lasts ?? row.hours), many = soup / each, clock = row.hours ? `${minutes(soup)} = ${soup} Minuten. ` : '';
    const how = row.chapter === TIMES ? `${many} · ${each} = ${soup}, also ${many} Scheite` : `${clock}${soup} : ${each} = ${many}`;
    return named({ text: `Die Suppe kocht ${row.hours ? minutes(soup) : `${soup} Minuten`}. Ein Scheit brennt ${each} Minuten.`, many, how, chapter: row.chapter }, grade);
}

/** guests: how many eat. -> as fireSum(), many: jugs of water */
export function soupSum({ guests, random, ...about }) {
    const { grade, closed } = ready(about), few = Math.max(1, Math.min(4, guests)), old = older(OLDER.water, { grade, closed, random, about: { guests: few } });
    if (old) return old;
    const row = closed && grade > 1 ? rowOf(WATERS.filter(({ each, ml }) => (each ?? ml).some((one) => fits(each ? one * few : (one[0] / one[1]) * few))), grade, closed) : null;
    if (!row || (few === 1 && row.each)) { // for one alone so many for everybody would be the answer itself
        if (few === 1) { const first = integer(random, 2, 6), more = integer(random, 1, 4); return named({ text: `In den Topf kommen ${first} Krüge und dann noch ${more}.`, many: first + more, how: `${first} + ${more} = ${first + more}`, chapter: PLUS }, grade); }
        const each = integer(random, 2, few === 2 ? 5 : few === 3 ? 3 : 2), all = each * few;
        return named({ text: `Wir sind ${few} Drachen. Für jeden kommen ${each} Krüge in den Topf.`, many: all, how: `${Array(few).fill(each).join(' + ')} = ${all}`, chapter: PLUS }, grade);
    }
    const eat = few === 1 ? 'Ein Drache isst mit. Für ihn' : `Wir sind ${few} Drachen. Für jeden`;
    if (row.each) { const each = pick(random, row.each.filter((one) => fits(one * few))); return named({ text: `${eat} kommen ${each} Krüge in den Topf.`, many: each * few, how: `${few} · ${each} = ${each * few}`, chapter: row.chapter }, grade); }
    const index = pick(random, row.ml.flatMap(([each, jug], i) => (fits((each / jug) * few) ? [i] : []))), [each, jug] = row.ml[index], [much, spoon] = row.said?.[index] ?? [`${each} ml`, `${jug} ml`], times = each / jug;
    return named({ text: `${eat} braucht es ${much} Wasser. Ein Krug fasst ${spoon}.`, many: times * few, how: `${much} : ${spoon} = ${times}${few === 1 ? '' : `, ${few} · ${times} = ${times * few}`}`, chapter: row.chapter }, grade);
}

/** What of the garden goes into the soup: `each` pieces of a good for every guest, from class 3 on as in a cook book. -> as fireSum(), many: pieces */
export function greensSum({ good, guests, each, random, ...about }) {
    const { grade, closed } = ready(about), all = guests * each, eat = guests === 1 ? 'Ein Drache isst mit.' : `Wir sind ${guests} Drachen.`, name = (many) => counted(good, many);
    const divides = grade > 2 && closed && !closed.includes(DIVIDE), grams = PIECE_GRAMS[good], one = grams[(all + guests) % grams.length], much = one * each;
    if (!closed || grade === 1 || (guests === 1 && !divides)) {
        if (guests === 1) return named({ text: `In den Topf kommt ${name(1)} und dann noch ${all - 1}.`, many: all, how: `1 + ${all - 1} = ${all}`, chapter: PLUS }, grade);
        return named({ text: `${eat} Jeder isst ${name(each)}.`, many: all, how: `${Array(guests).fill(each).join(' + ')} = ${all}`, chapter: PLUS }, grade);
    }
    if (divides && grade >= WEIGHED_FROM) return named({ text: `${eat} ${guests === 1 ? 'Er' : 'Jeder'} bekommt ${much} g. ${name(1)} wiegt ${one} g.`, many: all, how: guests === 1 ? `${much} : ${one} = ${all}` : `${much} : ${one} = ${each}, ${guests} · ${each} = ${all}`, chapter: DIVIDE }, grade);
    const others = [2, 3, 4, 5].filter((many) => many !== guests);
    if (divides) { const table = pick(random, others); return named({ text: `Im Kochbuch steht: ${name(table * each)} für ${table} Drachen. ${eat}`, many: all, how: guests === 1 ? `${table * each} : ${table} = ${all}` : `${table * each} : ${table} = ${each}, ${guests} · ${each} = ${all}`, chapter: DIVIDE }, grade); }
    return named({ text: `${eat} Jeder isst ${name(each)}.`, many: all, how: `${guests} · ${each} = ${all}`, chapter: TIMES }, grade);
}
