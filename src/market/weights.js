// What is weighed and reckoned at the stall with the scales. Pure; chance comes from the injected `random`. A question: as in deals.js; `laid`: the weights it is about, which stand on the scales.
import { SCALES, WEIGHED } from '../data/market.js';
import { SCALE_SUMS } from '../data/scaleSums.js';
import { integer, pick, weighted } from '../tasks/chance.js';
import { typedSum } from '../tasks/drawn.js';
import { euros, laidWith, moneyEntry } from '../tasks/money.js';
import { decimal, whole } from '../tasks/notation.js';
import { reachOf } from '../tasks/reach.js';
import { missingWhy, timesWhy } from '../tasks/why.js';

const GAP = '\u00a0', KILO = 1000, TIMES = 'math:times', DIVIDE = 'math:divide';
/** So many weights stand on the scales at most. */
export const MOST_LAID = 8;

/** What a grade weighs with: a row of SCALES with its weights as numbers. closed: topics the class has not had yet. */
export function scalesOf(grade, closed = []) {
    const number = Math.max(1, Math.round(Number(grade)) || 1), row = SCALES.findLast(({ from, needs }) => from <= number && !closed.includes(needs)), { kilos, parts, ...kinds } = row.kinds, [least, most, step] = row.all;
    return {
        ...row,
        grade: number,
        open: (chapter) => !closed.includes(chapter),
        all: [least, Math.min(most, reachOf(number, closed).most), step],
        kinds: { ...kinds, ...(kilos && !closed.includes(TIMES) && { kilos }), ...(parts && !closed.includes(DIVIDE) && { parts }) },
        kindsOf: Object.keys(row.weights).map(Number),
    };
}

const plain = (level) => !level.said;
export const sumOf = (laid) => laid.reduce((all, one) => all + one, 0);
/** A weight as it is written on it: 5, 200 g, 1 kg. */
export const weightName = (one, level) => (plain(level) ? String(one) : one % KILO ? `${one}${GAP}g` : `${one / KILO}${GAP}kg`);
/** So much, as one says it: 17, 750 g, 1 kg 250 g, or 1,25 kg where the grade writes a comma. */
export function muchOf(all, level) {
    if (plain(level)) return String(all);
    if (all < KILO) return `${all}${GAP}g`;
    if (level.said === 'kg') return `${decimal(all / 10)}${GAP}kg`;
    return [weightName(all - (all % KILO), level), ...(all % KILO ? [`${all % KILO}${GAP}g`] : [])].join(GAP);
}
/** The weights that stand there, the heaviest first. */
export const laidText = (laid, level) => [...laid].sort((a, b) => b - a).map((one) => weightName(one, level)).join(`${GAP}+ `);

/** What a thing weighs, or how much is wanted: never what a single weight is. */
export function drawn(random, { all: [least, most, step], kindsOf }) {
    for (;;) { const all = integer(random, least / step, most / step) * step; if (!kindsOf.includes(all)) return all; }
}

/** What is to be done with what was tapped: 'weigh', 'pour', or one of the questions. */
export const drawnKind = (random, level) => weighted(random, level.kinds);

/** How heavy is it? The weights that hold it are counted together. laid: those the child laid; without them, others. */
export function together(random, level, laid = laidWith(level.kindsOf, drawn(random, level))) {
    const row = [...laid].sort((a, b) => b - a), all = sumOf(row), text = laidText(row, level), key = `weigh:${row.join(',')}`;
    let at = row[0];
    const steps = row.slice(1).map((one) => { const step = `${whole(at)} + ${whole(one)} = ${whole(at + one)}`; at += one; return step.replaceAll(' ', GAP); }).join('. '); // each on one line
    const kilos = row.some((one) => one >= KILO) ? `1${GAP}kg = ${whole(KILO)}${GAP}g. ` : '', base = { laid: row, key, chapter: level.chapter ?? null, gives: 500 };
    if (plain(level)) return { ...base, text: `${text}: Wie${GAP}viel ist das zusammen?`, entry: { between: ['', ''], numbers: [String(all)], signs: [] }, shown: `${text} = ${all}`, how: `${steps}.` };
    if (level.said === 'g') return { ...base, text: `${text}: Wie${GAP}viel Gramm sind das?`, entry: { between: ['', `${GAP}g`], numbers: [whole(all)], signs: [] }, shown: `${text} = ${whole(all)}${GAP}g`, how: `${kilos}${steps}.` };
    const comma = decimal(all / 10);
    return { ...base, text: `${text}: Wie${GAP}viel Kilogramm sind das?`, entry: { between: ['', `${GAP}kg`], numbers: [comma], signs: [','] }, shown: `${text} = ${comma}${GAP}kg`, how: `Zusammen ${whole(all)}${GAP}g. 1${GAP}kg = ${whole(KILO)}${GAP}g, also ${comma}${GAP}kg.` };
}

/** A price for a kilogram that it could cost, cents. most: the dearest that is reckoned with */
function kiloPrice(random, id, step, most = Infinity) {
    const [from, to] = WEIGHED[id].kilo;
    return integer(random, Math.ceil(from / step), Math.floor(Math.min(to, most) / step)) * step;
}

/** The questions of whoever sells there: id: of WEIGHED. */
export const ASKED = {
    missing(random, level, id) {
        const goal = level.wanted ? drawn(random, { ...level, all: level.wanted }) : KILO, part = integer(random, 2, goal / 50 - 1) * 50, left = goal - part, [here, there] = [part, goal].map((one) => muchOf(one, level));
        const ways = [goal, part].filter((one) => one > KILO).map((one) => `${muchOf(one, level)} = ${whole(one)}${GAP}g`).join(' und '), how = level.wanted ? `${ways}. ${[whole(goal), '−', whole(part), '=', whole(left)].join(GAP)}.` : missingWhy('kg', 'g', KILO, part);
        return { text: `Hier ${part === KILO ? 'ist' : 'sind'} ${here} ${WEIGHED[id].loose}. Es ${goal === KILO ? 'soll' : 'sollen'} ${there} werden. Wie viel fehlt?`, entry: { between: ['', `${GAP}g`], numbers: [whole(left)], signs: [] }, shown: `${here} + ${whole(left)}${GAP}g = ${there}`, how, laid: laidWith(level.kindsOf, part), key: `missing:${goal}-${part}`, chapter: level.said === 'g' ? level.chapter : null, gives: 500 };
    },
    kilos(random, { price }, id) {
        const one = kiloPrice(random, id, price, 900) / 100, many = integer(random, 2, 9), all = one * many;
        return { text: `1${GAP}kg ${WEIGHED[id].loose} kostet ${euros(one * 100)}. Was kosten ${many}${GAP}kg?`, entry: moneyEntry(all * 100), shown: `${many} · ${euros(one * 100)} = ${euros(all * 100)}`, how: timesWhy(many, one), laid: [KILO], key: `kilos:${many}x${one}`, chapter: TIMES, gives: 500 };
    },
    /** A quarter, a half, three quarters of a kilogram, and more: over what a quarter costs. */
    parts(random, { price, partsChapter = null }, id) {
        const quarter = kiloPrice(random, id, price) / 4, quarters = pick(random, price < 100 ? [1, 2, 3, 5, 6] : [1, 2, 3]);
        const kilo = euros(quarter * 4), much = quarters > 4 ? muchOf(quarters * 250, { said: 'kg' }) : `${quarters * 250}${GAP}g`, all = quarter * quarters, by = quarters === 2 ? 2 : 4;
        const piece = `${by === 2 ? `500${GAP}g sind die Hälfte` : `250${GAP}g sind ein Viertel`} von 1${GAP}kg: ${kilo} : ${by} = ${euros((quarter * 4) / by)}.`;
        const more = quarters > 2 ? ` ${quarters}\u2011mal so viel: ${euros(all)}.` : '';
        return { text: `1${GAP}kg ${WEIGHED[id].loose} kostet ${kilo}. Was kosten ${much}?`, entry: moneyEntry(all), shown: `${much} kosten ${euros(all)}.`, how: piece + more, laid: [KILO], key: `parts:${quarter}x${quarters}`, chapter: partsChapter, gives: 500 };
    },
    /** From class 7 on: one of the newest sums that suit what was tapped, else what a part of a kilogram costs. */
    older(random, level, id) {
        const good = WEIGHED[id], sum = typedSum(SCALE_SUMS.filter(({ needs }) => !needs || good[needs]), { grade: level.grade, open: level.open, random, about: { good } });
        return sum ? { ...sum, laid: laidWith(level.kindsOf, sum.stands ?? KILO), gives: 500 } : ASKED.parts(random, level, id);
    },
};

const STEEP = 9, LEAST = 3; // degrees
/** How far the beam turns, degrees: below 0 the left bowl, with the goods, is the heavier one. */
export function tiltOf(goods, laid) {
    const off = laid - goods, more = Math.max(goods, laid);
    return off === 0 ? 0 : Math.sign(off) * (LEAST + (STEEP - LEAST) * Math.min(1, Math.abs(off) / more));
}
