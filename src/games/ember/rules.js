// "Funkenfluss", pure rules of the gates: a task becomes three gates, and exactly one of them is right.
// Tasks come from the task engine; what the river does with the gates is in sim.js.
import { newTask, remembered } from '../../tasks/tasks.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { ALSO_RIGHT, UNSURE_QUESTIONS } from '../../data/alsoRight.js';
import { EMBER_BY_GRADE, EMBER_TEXT, MORE_NEEDS } from '../../data/ember.js';

export const GATES = 3;
export const LONGEST_ANSWER = 15; // letters that can be read on a gate on a phone 360 px wide
export const LONGEST_QUESTION = 70;
const REDRAWS = 60; // tasks looked at before one of the plain sums is taken
const MORE_SHARE = 0.3; // of a maths dragon's gates ask where the sparks become the most

export const levelFor = (grade) => EMBER_BY_GRADE.findLast((level) => level.from <= (Math.round(Number(grade)) || 1)) ?? EMBER_BY_GRADE[0];

/** The number a text stands for ("3,40", "−7", "2/4", "340 000"), or null when it is no plain number. */
export function valueOf(text) {
    const plain = text.replace(/[\u00a0 ]/g, '').replace('−', '-').replace(',', '.');
    const [, top, bottom] = plain.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/) ?? [];
    return top === undefined ? null : Number(top) / Number(bottom ?? 1);
}

/** The word a question asks about: the one in „…“, or the noun behind the gap of an article. */
export const askedWord = (question) => question.match(/„([^“]+)“/)?.[1] ?? question.match(/___ (\p{L}+)$/u)?.[1] ?? '';

/** Whether a wrong choice would be right too: it has the same value, or it is known to fit as well. */
export function fitsToo(question, answer, other) {
    const value = valueOf(answer);
    return other === answer || (value !== null && value === valueOf(other)) || (ALSO_RIGHT[askedWord(question)] ?? []).includes(other);
}

/** Whether a task can stand on the gates: three of them, readable, and only one of them right. */
export function isClear({ question, answer, choices }) {
    return choices.length === GATES && choices.includes(answer)
        && question.length <= LONGEST_QUESTION && choices.every((each) => each.length <= LONGEST_ANSWER)
        && !UNSURE_QUESTIONS.some((unsure) => unsure.test(question))
        && choices.filter((each) => each !== answer).every((other) => !fitsToo(question, answer, other))
        && new Set(choices).size === GATES;
}

/**
 * Two wrong numbers beside a right one: the slips children really make – one row off, ten off, one off. The second one
 * lies beside the right number or beside the first wrong one, so the right one cannot be told from how the three look.
 */
export function nearMisses(question, answer, random) {
    const right = Number(answer), [, a, b] = question.match(/^(\d+) · (\d+)$/) ?? [];
    const free = (numbers, taken = []) => numbers.filter((each) => each >= 0 && each !== right && !taken.includes(each));
    const rows = [Number(a), Number(b)].filter((each) => each > 0), ten = right >= 20 ? 10 : 2; // no row of 0
    const away = rows.length ? pick(random, rows) : ten;
    const first = pick(random, free([right + away, right - away]));
    const beside = integer(random, 0, 1) ? right : first;
    const second = pick(random, free([beside + 1, beside - 1, beside + 1, beside - 1, right + 3], [first]));
    return [String(first), String(second)];
}

// "25 Funken. Wo werden es am meisten?" – gates that times or add. The largest result is right; no two are equal.
function moreTask(random, { sparks, times, plus }) {
    for (;;) {
        const count = integer(random, ...sparks), factor = integer(random, ...times), most = count * factor;
        // the sums lie close to the product, on both sides, so the child has to work them out
        const near = Math.max(2, Math.round(most * 0.25));
        const sums = [most + integer(random, -near, near), most + integer(random, -near, near)].map((sum) => sum - count);
        if (sums.some((sum) => sum < plus[0] || sum > plus[1])) continue;
        const gates = [{ text: `· ${factor}`, makes: most }, ...sums.map((sum) => ({ text: `+ ${sum}`, makes: count + sum }))];
        if (new Set(gates.map((gate) => gate.makes)).size < GATES) continue;
        const best = gates.reduce((a, b) => (b.makes > a.makes ? b : a));
        return { question: EMBER_TEXT.more(count), answer: best.text, choices: shuffled(random, gates.map((gate) => gate.text)), sparks: count, makes: best.makes };
    }
}

const toChoices = (task, random) => (task.input === 'choice'
    ? task
    : { question: `${task.question} = ?`, answer: task.answer, choices: shuffled(random, [task.answer, ...nearMisses(task.question, task.answer, random)]) });

/** What the dragon says about the right answer: the sum with its result, the gap filled, or the answer itself. */
export function solutionOf({ question, answer, sparks, makes }) {
    if (makes) return `${sparks} ${answer} = ${makes}. Das ist am meisten.`;
    if (question.endsWith('= ?')) return `${question.slice(0, -1)}${answer}.`;
    const gap = question.split('  ').at(-1).replace(/ \([^)]*\)$/, ''); // without "Was passt?" and without the hint behind it
    if (!gap.includes('___')) return EMBER_TEXT.solution(answer);
    return gap.replace('___', answer).replace(/([^.!?])$/, '$1.');
}

/**
 * The next three gates. -> { question, gates: [three texts], right: index, solution, recent }
 * recent: hand it to the next call, so a task does not come twice in a row. closed: topics the class has not had yet.
 */
export function newGates({ subject, grade, random, recent, closed = [] }) {
    const { more } = levelFor(grade);
    let task = null;
    if (subject === 'math' && more && !closed.includes(MORE_NEEDS) && random() < MORE_SHARE) task = moreTask(random, more);
    for (let tries = 0; !task && tries < REDRAWS; tries++) {
        const drawn = toChoices(newTask({ subject, grade, random, recent, closed }), random);
        if (isClear(drawn)) task = drawn;
    }
    task ??= toChoices(newTask({ subject: 'math', grade: Math.min(grade, 2), random, recent, closed }), random);
    return {
        question: task.question, gates: task.choices, right: task.choices.indexOf(task.answer),
        solution: solutionOf(task), recent: remembered(recent, task),
    };
}
