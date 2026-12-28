// What the dragon asks when garden things are set: how many fit side by side, what they cost together, what is left in the purse. Pure.
import { MATERIALS } from '../care/materials.js';
import { SUM_GRADE } from '../data/land.js';
import { MATERIAL_WORDS, THING_SUMS, THING_WORDS } from '../data/landThings.js';

const mostFor = (grade) => THING_SUMS.most[Math.min(grade, THING_SUMS.most.length) - 1];
const among = (list, random) => list[Math.floor(random() * list.length)];

/** Whether setting these is asked about: several at once, or one that costs THING_SUMS.single pieces and more. price: of all of them together. */
export const isAsked = (many, price) => many > 1 || MATERIALS.reduce((sum, material) => sum + price[material], 0) >= THING_SUMS.single;

/**
 * The sums that can be asked of a child of this grade: [{ kind, material, wanted, numbers: for the words, line: the sum written out }].
 * many: things set at once; each: cells one is wide; span: cells the finger went over; one: the price of one; have: the purse.
 * planks: it is one thing laid out of `many` planks, each `each` long, `span` long together (a bridge): the same sums in the words for planks.
 */
export function sumsFor({ many, each, span, one, have, grade, planks = false }) {
    const most = mostFor(grade), sums = [], costs = MATERIALS.filter((material) => one[material]);
    const times = grade >= SUM_GRADE && many > 1 && many <= THING_SUMS.table;
    if (times && each > 1 && span === many * each && each <= THING_SUMS.table) {
        sums.push({ kind: planks ? 'planks' : 'fit', wanted: many, numbers: { span, each }, line: `${span} : ${each} = ${many}` });
    }
    for (const material of costs) {
        const all = one[material] * many, left = have[material] - all;
        if (times && one[material] > 1 && one[material] <= THING_SUMS.table) {
            sums.push({ kind: planks ? 'boards' : 'cost', material, wanted: all, numbers: { many, one: one[material] }, line: `${many} · ${one[material]} = ${all}` });
        }
        if (left >= 0 && have[material] <= most) {
            sums.push({ kind: 'left', material, wanted: left, numbers: { have: have[material], all }, line: `${have[material]} − ${all} = ${left}` });
        }
    }
    const pieces = costs.map((material) => one[material]), together = pieces.reduce((sum, part) => sum + part, 0);
    if (many === 1 && !planks && costs.length > 1 && together <= most) {
        sums.push({ kind: 'sum', wanted: together, numbers: { parts: costs.map((material) => `${one[material]} ${MATERIAL_WORDS[material].name}`) }, line: `${pieces.join(' + ')} = ${together}` });
    }
    return sums;
}

/**
 * The question for things that are about to be set, never of the kind that was asked last (if there is another); null: nothing fits this child, they are simply set.
 * -> { text, answers, right, key, typed, kind, line } as src/clear/ask.js takes it: the number is written, so the one answer is the right one; line: what the dragon says after a wrong answer.
 */
export function thingQuestion(set, last, random) {
    const all = sumsFor(set), others = all.filter(({ kind }) => kind !== last), sum = among(others.length ? others : all, random);
    if (!sum) return null;
    return { text: THING_WORDS[sum.kind]({ ...sum.numbers, material: sum.material }), answers: [String(sum.wanted)], right: 0, key: `land things ${sum.line}`, typed: true, kind: sum.kind, line: sum.line };
}
