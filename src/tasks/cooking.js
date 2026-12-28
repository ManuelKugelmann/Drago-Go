// What is reckoned while a meal is cooked, for this grade: the answer is as many logs in the fire, or jugs in the pot, as the child lays there (src/errand/cook.js). Pure.
import { FIRES, MOST_LAID, WATERS } from '../data/cooking.js';
import { integer, pick } from './chance.js';
import { chapterOf } from './chapters.js';

const PLUS = 'math:plus', TIMES = 'math:times';
const fits = (many) => Number.isInteger(many) && many > 1 && many <= MOST_LAID;
const minutes = (all) => { const hours = Math.floor(all / 60), rest = all % 60; return [hours && (hours === 1 ? '1\u00a0Stunde' : `${hours}\u00a0Stunden`), rest && `${rest}\u00a0Minuten`].filter(Boolean).join(' '); };
/** The newest row this grade has come to. */
const rowOf = (rows, grade, closed) => rows.findLast(({ from, chapter }) => from <= grade && !closed.includes(chapter)) ?? null;
const ready = ({ grade, closed = [] }) => { const number = Math.max(1, Math.round(Number(grade)) || 1); return { grade: number, closed: number > 1 && closed.includes(TIMES) ? null : closed }; }; // closed null: it only adds
const named = (sum, grade) => ({ ...sum, chapter: chapterOf(sum.chapter, grade) ? sum.chapter : null });

/** -> { text, many: logs, how: worked out, chapter: of the exercise book, or null } */
export function fireSum({ random, ...about }) {
    const { grade, closed } = ready(about), row = closed && grade > 1 ? rowOf(FIRES, grade, closed) : null;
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
    const { grade, closed } = ready(about), few = Math.max(1, Math.min(4, guests));
    const row = closed && grade > 1 ? rowOf(WATERS.filter(({ each, ml }) => (each ?? ml).some((one) => fits(each ? one * few : (one[0] / one[1]) * few))), grade, closed) : null;
    if (!row) {
        if (few === 1) { const first = integer(random, 2, 6), more = integer(random, 1, 4); return named({ text: `In den Topf kommen ${first} Krüge und dann noch ${more}.`, many: first + more, how: `${first} + ${more} = ${first + more}`, chapter: PLUS }, grade); }
        const each = integer(random, 2, few === 2 ? 5 : few === 3 ? 3 : 2), all = each * few;
        return named({ text: `Wir sind ${few} Drachen. Für jeden kommen ${each} Krüge in den Topf.`, many: all, how: `${Array(few).fill(each).join(' + ')} = ${all}`, chapter: PLUS }, grade);
    }
    const eat = few === 1 ? 'Ein Drache isst mit.' : `Wir sind ${few} Drachen.`;
    if (row.each) { const each = pick(random, row.each.filter((one) => fits(one * few))); return named({ text: `${eat} Für jeden kommen ${each} Krüge in den Topf.`, many: each * few, how: `${few} · ${each} = ${each * few}`, chapter: row.chapter }, grade); }
    const index = pick(random, row.ml.flatMap(([each, jug], i) => (fits((each / jug) * few) ? [i] : []))), [each, jug] = row.ml[index], [much, spoon] = row.said?.[index] ?? [`${each} ml`, `${jug} ml`], times = each / jug;
    return named({ text: `${eat} Für jeden braucht es ${much} Wasser. Ein Krug fasst ${spoon}.`, many: times * few, how: `${much} : ${spoon} = ${times}${few === 1 ? '' : `, ${few} · ${times} = ${times * few}`}`, chapter: row.chapter }, grade);
}
