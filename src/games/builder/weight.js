// What the train carries, pure: the task of a round with the train. It is asked once the deck is closed and its answer is
// written (clear/ask.js); what it comes to hangs on the wagon, and then there are struts.
// The number is the dress of what the bridge really bears (crossing.js: a wagon weighs 1, what lies in it `cart` of its
// level): `one` of a look stands for the weight 1, so the total is one · (1 + cart), and of two trains of a round the
// heavier never has the smaller number. How a total is shared between a wagon and what lies in it is free: were the wagon
// always `one`, a load of the same weight would give the sum away as a doubling.
import { BUILDER_SUPPLIES, BUILDER_TEXT, BUILDER_WEIGHTS } from '../../data/builder.js';
import { GEMS_NUMBER_WORDS } from '../../data/curriculum.js';
import { NUMBER_WORDS } from '../../data/numberwords.js';
import { pick } from '../../tasks/chance.js';
import { plusWhy } from '../../tasks/why.js';
import { kindsThatWeigh } from './load.js';
import { gradeNumber, numberText } from './planks.js';
import { BED_MOST } from './train.js';

export const WEIGHT_MOST = 28; // signs of the sum with what it comes to, at the most: its board has room for them
const FEWEST = 2, WAGONS = [2, 3]; // pieces on a wagon at the least; wagons of a train whose wagons all carry the same
const KINDS = BUILDER_SUPPLIES.map(({ id }) => id);

// Every task a look allows for a train of this weight. count: two wagons, a pieces and b. rows: so many wagons with k
// pieces each. load: one wagon that weighs `empty`, with so many pieces of `each` in it.
function tasksOf({ story, unit = '', one: ones, most: greatest = Infinity, empty: empties = [], each: [least, most] = [FEWEST, Infinity], step = 1 }, heavy) {
    const found = [];
    for (const one of ones.filter((each) => each * heavy <= greatest)) {
        const total = one * heavy, task = { story, unit, total };
        if (story === 'count') {
            for (let a = FEWEST; a <= BED_MOST; a++) if (total - a >= FEWEST && total - a <= BED_MOST) found.push({ ...task, wagons: 2, a, b: total - a });
        } else if (story === 'rows') {
            for (const wagons of WAGONS) if (total % wagons === 0 && total / wagons >= FEWEST && total / wagons <= BED_MOST) found.push({ ...task, wagons, each: total / wagons });
        } else {
            for (const empty of empties) for (let count = FEWEST; count <= BED_MOST; count++) {
                const each = (total - empty) / count;
                if (each % step === 0 && each >= least && each <= most && empty !== total - empty) found.push({ ...task, wagons: 1, empty, count, each });
            }
        }
    }
    const uneven = found.filter(({ a, b }) => a !== b); // two wagons with the same number are the other story
    return uneven.length ? uneven : found;
}

// The numbers of a task, in the order they are written.
const numbersOf = (task) => (task.story === 'count' ? [task.a, task.b, task.total] : task.story === 'rows' ? [task.wagons, task.each, task.total] : [task.empty, task.count, task.each, task.total]);

// The task as the child reads it. how.words: the number words of a dragon that wants them, where each number has one and nothing is weighed:
// they stand on the board (sum, solved); what the dragon says (text, how, said) stays German with digits.
function dressed(task, how, random) {
    const { story, total } = task, unit = task.unit ? `\u00a0${task.unit}` : ''; // a number and its unit never part at the end of a line
    const said = story !== 'load' && how?.words && numbersOf(task).every((value) => value <= how.most && how.words[value]) ? (value) => how.words[value] : numberText;
    const kind = pick(random, story === 'load' ? kindsThatWeigh(task.each) : KINDS), { many } = BUILDER_SUPPLIES.find(({ id }) => id === kind);
    const heap = (pieces) => Array(pieces).fill(kind);
    const parts = {
        count: () => ({ terms: `${said(task.a)} + ${said(task.b)}`, text: BUILDER_TEXT.weigh.count(task.a, task.b, many), how: plusWhy(task.a, task.b), carried: [heap(task.a), heap(task.b)] }),
        rows: () => ({ terms: `${said(task.wagons)} · ${said(task.each)}`, text: BUILDER_TEXT.weigh.rows(task.wagons, task.each, many), how: BUILDER_TEXT.weighRows(Array(task.wagons).fill(task.each).join(' + '), total), carried: Array.from({ length: task.wagons }, () => heap(task.each)) }),
        load: () => ({
            terms: `${task.empty}${unit} + ${task.count} · ${task.each}${unit}`, text: BUILDER_TEXT.weigh.load(`${task.empty}${unit}`, task.count, many, `${task.each}${unit}`),
            how: BUILDER_TEXT.weighHow(task.count, task.each, total - task.empty, task.empty, total, unit), carried: [heap(task.count)],
        }),
    }[story]();
    const plain = { count: `${task.a} + ${task.b}`, rows: `${task.wagons} · ${task.each}`, load: parts.terms }[story];
    const worded = said !== numberText, inDigits = `${plain} = ${total}${unit}`;
    return { ...task, kind, ...parts, worded, sum: `${parts.terms} = ?`, solved: `${parts.terms} = ${said(total)}${unit}`, said: inDigits, shown: worded ? `${inDigits} (${said(total)})` : inDigits, answer: String(total), tag: `${numberText(total)}${unit}` };
}

// Whether a train of this weight may come to this number beside the others of its round: [{ cart, total, unit }].
const besides = (task, cart, others) => others.every((other) => other.unit !== task.unit || Math.sign(task.total - other.total) === Math.sign(cart - other.cart) || cart === other.cart);

/**
 * The task of the train of a bridge: { story, unit, wagons, total, text: what is asked, sum: "3 + 4 = ?", solved: "3 + 4 = 7" (said: the same in digits; shown: after a miss, digits with the word of the result behind them; worded: the board has words),
 * answer: what is written, how: how one gets there, tag: what hangs on the wagon then, kind, carried: what lies on each wagon,
 * longest: the longest sum a train of so many wagons could have got here: the board has room for it }.
 * cart: of the level. turn: which look of the grade; the bridges of a round share it, so their numbers can be compared.
 * others: the trains of the round that are there already; the heaviest is asked for first, a smaller number is always left. closed: topics the class has not had yet.
 * After a miss another one of the same train is wanted: the same turn, wagons: as many as it has, not: another total.
 */
export function weightFor({ subject, grade, turn, random, cart, closed = [], others = [], wagons = null, not = null }) {
    const number = gradeNumber(grade), range = GEMS_NUMBER_WORDS.findLast((row) => row.from <= number);
    const hows = NUMBER_WORDS[subject] && range ? [{ words: NUMBER_WORDS[subject], most: range.max }, null] : [null]; // a number no word says is written in digits
    const fits = (task) => task.solved.length <= WEIGHT_MOST && (!wagons || task.wagons === wagons);
    const given = (task, all) => ({ ...task, cart, turn, longest: all.filter((each) => each.wagons === task.wagons).reduce((longest, each) => (each.solved.length > longest.length ? each.solved : longest), '') });
    for (const tied of [true, false]) for (const row of BUILDER_WEIGHTS.filter((each) => each.from <= number).reverse()) { // rather a number that does not fit the others than none
        const open = row.looks.filter((look) => !(look.needs ?? []).some((id) => closed.includes(id)));
        for (let i = 0; i < open.length; i++) {
            const tasks = tasksOf(open[(turn + i) % open.length], 1 + cart);
            for (const how of hows) {
                const all = tasks.map((task) => dressed(task, how, random)).filter(fits), able = all.filter((task) => task.total !== not && (!tied || besides(task, cart, others)));
                if (able.length) return given(pick(random, able), all);
            }
        }
    }
    const last = dressed(tasksOf(BUILDER_WEIGHTS[0].looks[0], 1 + cart)[0], null, random);
    return given(last, [last]);
}
