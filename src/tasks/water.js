// How much water the thirsty beds need, as a sum for this grade: the answer is as many buckets as are drawn up (src/farm/well.js). Pure.
import { OLDER } from '../data/olderSums.js';
import { MOST_BUCKETS, WATERINGS } from '../data/well.js';
import { integer, pick } from './chance.js';
import { chapterOf } from './chapters.js';
import { newestSum } from './drawn.js';

const PLUS = 'math:plus', TIMES = 'math:times', DIVIDE = 'math:divide';
const ADDED = 3; // beds whose buckets are added one by one
const fits = (many) => Number.isInteger(many) && many > 1 && many <= MOST_BUCKETS;
const litres = (number) => `${number} Liter`;

/** Beds that need different amounts, or one and the apple tree: added. */
function added(beds, random, most) {
    if (beds === 1) {
        const bed = integer(random, 2, most - 3), tree = integer(random, 2, Math.min(4, most - bed));
        return { beds: 1, text: `Das Beet braucht ${bed} Eimer, der Baum ${tree}.`, buckets: bed + tree, how: `${bed} + ${tree} = ${bed + tree}`, chapter: PLUS };
    }
    const many = Math.min(ADDED, beds), each = Array.from({ length: many }, () => integer(random, 2, many === 2 ? 5 : 4)), all = each.reduce((sum, one) => sum + one, 0);
    if (all > most) return added(beds, random, most);
    return { beds: many, text: many === 2 ? `Das eine braucht ${each[0]} Eimer, das andere ${each[1]}.` : `Eins braucht ${each[0]} Eimer, eins ${each[1]} und eins ${each[2]}.`, buckets: all, how: `${each.join(' + ')} = ${all}`, chapter: PLUS };
}

/** The same for every bed. */
function rows(beds, random) {
    if (beds === 1) return added(1, random, MOST_BUCKETS);
    const each = integer(random, beds > MOST_BUCKETS / 2 ? 1 : 2, Math.floor(MOST_BUCKETS / beds)), spare = MOST_BUCKETS - beds * each, tree = spare >= 2 && random() < 0.4 ? integer(random, 2, Math.min(3, spare)) : 0;
    return {
        beds, text: `Jedes braucht ${each} Eimer${tree ? `, der Baum ${tree}` : ''}.`, buckets: beds * each + tree,
        how: tree ? `${beds} · ${each} = ${beds * each} und ${beds * each} + ${tree} = ${beds * each + tree}` : `${beds} · ${each} = ${beds * each}`, chapter: TIMES,
    };
}

/** row: of WATERINGS. -> null where nothing in it comes out even for so many beds */
function watering({ chapter, litres: plain, area, more }, beds, random) {
    const all = (each) => (beds === 1 ? litres(each) : `${beds} · ${each} Liter = ${litres(beds * each)}`), goes = (each, bucket) => fits((beds * each) / bucket);
    const word = beds === 1 ? 'Es' : 'Jedes', end = (each, bucket) => ({ beds, buckets: (beds * each) / bucket, how: `${all(each)}, ${beds * each} : ${bucket} = ${(beds * each) / bucket}`, chapter });
    const choices = (plain ?? area ?? more).filter((one) => goes(...(plain ? one : area ? [one[0] * one[1], one[2]] : [(one[0] * (100 + one[1])) / 100, one[2]])));
    if (!choices.length) return null;
    const one = pick(random, choices);
    if (plain) return { ...end(...one), text: `${word} braucht ${litres(one[0])}. In einen Eimer passen ${litres(one[1])}.` };
    if (area) { const each = one[0] * one[1], sum = end(each, one[2]); return { ...sum, text: `${word} ist ${one[0]} m² groß. Ein m² braucht ${litres(one[1])}, in einen Eimer passen ${one[2]}.`, how: `${one[0]} · ${one[1]} = ${litres(each)}${beds === 1 ? '' : ` für ein Beet, ${beds} · ${each} = ${beds * each}`}. ${beds * each} : ${one[2]} = ${sum.buckets}` }; }
    const each = (one[0] * (100 + one[1])) / 100, sum = end(each, one[2]);
    return { ...sum, text: `${word} braucht sonst ${litres(one[0])}, heute ${one[1]} % mehr. In einen Eimer passen ${litres(one[2])}.`, how: `${one[1]} % von ${one[0]} sind ${each - one[0]}, also ${litres(each)}. ${beds === 1 ? '' : `${beds} · ${each} = ${beds * each}. `}${beds * each} : ${one[2]} = ${sum.buckets}` };
}

/** thirsty: how many beds; closed: chapters the class has not come to yet. -> { beds: for so many of them, text, buckets, how: worked out, chapter: of the exercise book, or null } */
export function waterSum({ thirsty, grade, closed = [], random }) {
    const number = Math.max(1, Math.round(Number(grade)) || 1), open = (id) => !closed.includes(id), few = Math.max(1, thirsty);
    const named = (sum) => ({ ...sum, chapter: chapterOf(sum.chapter, number) ? sum.chapter : null });
    if (number === 1 || !open(TIMES)) return named(added(few, random, number === 1 ? 10 : MOST_BUCKETS));
    if (number === 2 || !open(DIVIDE)) return named(rows(few, random));
    const older = newestSum(OLDER.well, { grade: number, open, random, about: { beds: few } });
    if (older) return named({ beds: few, text: older.text, buckets: older.right, how: older.how, chapter: older.chapter });
    const known = WATERINGS.filter(({ from, chapter }) => from <= number && open(chapter)), all = known.map((row) => watering(row, few, random));
    return named(all.at(-1) ?? all.findLast(Boolean) ?? rows(few, random)); // the last one is the newest of this grade
}
