// "Funkenfluss", pure rules of the gates: a task becomes two to five gates side by side, and exactly one of them is right.
// Tasks come from the task engine; what the river does with the gates is in sim.js.
import { SEVERAL_STEPS } from '../../data/curriculum.js';
import { newTask, taskKey } from '../../tasks/tasks.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { ambiguous } from '../../tasks/oneRight.js';
import { asked, whyText } from '../../tasks/question.js';
import { createFresh } from '../fresh.js';
import { LEAST, MOST } from '../how-many.js';
import { chapterOf } from '../../tasks/chapters.js';
import { EMBER_BY_GRADE, EMBER_TEXT, MORE_NEEDS, SPARK_SORTS } from '../../data/ember.js';

export const GATES = 3; // answers a task of the task engine brings; sums get up to MOST numbers
export const LONGEST_ANSWER = 15; // letters that can be read on a gate on a phone 360 px wide
// The gates stand in one row across the river, so many of them make each one narrow. [letters, gates]: an answer whose
// longest line has more letters than this stands on fewer gates. Meant for a phone 360 px wide; on a narrower one fewer letters
// have room (room: writingRoom in layout.js).
const ROOM = [[3, 5], [5, 4], [10, 3]];
export const LONGEST_QUESTION = 70;
const REDRAWS = 60; // tasks looked at before one of the plain sums is taken
const MORE_SHARE = 0.3; // of a maths dragon's gates ask where the sparks become the most
const MORE_GATES = 4; // "+ 300" has five letters
const MORE_TRIES = 200; // draws before a set of such gates is given up for a task of the engine
const MOST_SPARKS = 900, MOST_SUM = 999; // the gate that is no sum makes no more than this, a sum beside it no more than that: three digits

/**
 * The numbers of gates of a round's sets where only `most` have room: what is too many becomes each smaller number in
 * turn, so that all of them still come about as often.
 */
export function fewer(counts, most) {
    const kinds = Math.max(1, most - LEAST + 1);
    let turn = 0;
    return counts.map((count) => (count <= most ? count : LEAST + (turn++ % kinds)));
}

export const levelFor = (grade) => EMBER_BY_GRADE.findLast((level) => level.from <= (Math.round(Number(grade)) || 1)) ?? EMBER_BY_GRADE[0];

/** The number a text stands for ("3,40", "−7", "2/4", "340 000"), or null when it is no plain number. */
export function valueOf(text) {
    const plain = text.replace(/[\u00a0 ]/g, '').replace('−', '-').replace(',', '.');
    const [, top, bottom] = plain.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+))?$/) ?? [];
    return top === undefined ? null : Number(top) / Number(bottom ?? 1);
}

/** Whether two texts are the same number, or the same text. */
function equal(one, other) {
    const value = valueOf(one);
    return one === other || (value !== null && value === valueOf(other));
}

/** Whether a task can stand on the gates: two to five of them, readable, and only one of them right. */
export function isClear(task) {
    const { question, answer, choices } = task;
    return choices.length >= LEAST && choices.length <= MOST && choices.includes(answer)
        && question.length <= LONGEST_QUESTION && choices.every((each) => each.length <= LONGEST_ANSWER)
        && choices.filter((each) => each !== answer).every((other) => !equal(answer, other))
        && !ambiguous(task)
        && new Set(choices).size === choices.length;
}

// How wide an answer is on its gate, in letters: a number never breaks, words may stand in two lines.
function lineOf(text) {
    if (!text.includes(' ') || valueOf(text) !== null) return text.length;
    return Math.max(Math.ceil(text.length / 2), ...text.split(' ').map((word) => word.length));
}

/** How many gates there may be at most for these answers, so each of them can still be read. room: how much narrower than usual the writing on a gate is, 1 at the most. */
export function gatesFor(texts, room = 1) {
    const longest = Math.max(...texts.map(lineOf));
    return ROOM.find(([letters]) => longest <= letters * room)?.[1] ?? LEAST;
}

/**
 * Wrong numbers beside a right one: the slips children really make – one row off, ten off, one off. Each further one
 * lies beside the right number or beside a wrong one, so the right one cannot be told from how they look together.
 * count: how many wrong ones.
 */
export function nearMisses(question, answer, random, count = GATES - 1) {
    const right = Number(answer), [, a, b] = question.match(/^(\d+) · (\d+)$/) ?? [];
    const free = (numbers, taken) => numbers.filter((each) => each >= 0 && each !== right && !taken.includes(each));
    const rows = [Number(a), Number(b)].filter((each) => each > 0), ten = right >= 20 ? 10 : 2; // no row of 0
    const away = rows.length ? pick(random, rows) : ten;
    const wrong = [pick(random, free([right + away, right - away], []))];
    while (wrong.length < count) {
        const beside = pick(random, [right, ...wrong]);
        const near = free([beside + 1, beside - 1, beside + 1, beside - 1, right + 3, right - 3], wrong);
        let next = right + 1; // around nothing and one there are few numbers: the next free one above
        while (wrong.includes(next)) next += 1;
        wrong.push(near.length ? pick(random, near) : next);
    }
    return wrong.map(String);
}

// The gate of a set that is no sum: { text, count: sparks that go in, makes: what comes out, chapter }. In classes 2 to 6 it times ("· 4"), later it carries
// a number of the class (data/ember.js, SPARK_SORTS); null where the class has not had any of them yet.
function otherGate(random, { sparks, times, sorts }, grade, closed) {
    if (!sorts) { const count = integer(random, ...sparks), factor = integer(random, ...times); return { text: `· ${factor}`, count, makes: count * factor }; }
    const open = sorts.map((id) => SPARK_SORTS[id]).filter((sort) => !closed.includes(sort.chapter));
    if (!open.length) return null;
    const sort = pick(random, open), [text, top, bottom] = pick(random, sort.gates);
    const fewest = Math.ceil(sort.sparks[0] / bottom), count = bottom * integer(random, fewest, Math.max(fewest, Math.floor(Math.min(sort.sparks[1] / bottom, MOST_SPARKS / top))));
    return { text, count, makes: (count / bottom) * top, chapter: chapterOf(sort.chapter, grade) ? sort.chapter : undefined };
}

// So many different whole numbers out of 1 … most, or null where there are not so many.
function someOf(random, most, many) {
    return most < many ? null : shuffled(random, Array.from({ length: most }, (_, index) => index + 1)).slice(0, many);
}

// "25 Funken. Wo werden es am meisten?" – one gate times (or carries a number of the class), the others add. The largest result is right; no two are equal.
// The sums lie close to what the other gate makes, so the child has to work them out, and it is the best as often as any of them: so many of the sums lie over it.
function moreTask(random, level, many, room, grade, closed) {
    for (let tries = 0; tries < MORE_TRIES; tries++) {
        const other = otherGate(random, level, grade, closed);
        if (!other) return null;
        const { count, makes } = other, [least, largest] = level.plus, near = Math.max(2, Math.round(makes * 0.25));
        const letters = [other.text, `+ ${largest}`].map((text) => text.replaceAll(' ', '\u00a0')); // such a sign is never broken (ember.js): all its letters stand in one line
        const sums = Math.min(many, gatesFor(letters, room)) - 1, above = integer(random, 0, sums);
        const over = someOf(random, Math.min(near, largest - (makes - count), MOST_SUM - makes), above), under = someOf(random, Math.min(near, makes - count - least), sums - above);
        if (!over || !under) continue;
        const gates = [{ text: other.text, makes }, ...[...over, ...under.map((by) => -by)].map((by) => ({ text: `+ ${makes + by - count}`, makes: makes + by }))];
        const best = gates.reduce((a, b) => (b.makes > a.makes ? b : a));
        return { question: EMBER_TEXT.more(count), answer: best.text, choices: shuffled(random, gates.map((gate) => gate.text)), sparks: count, makes: best.makes, chapter: other.chapter };
    }
    return null;
}

// The answers of a task as gates: `many` of them, fewer where a task has no more or where they would be too narrow to read.
const AGAIN_DRAWS = 3; // so often a task of the chapter that comes back is drawn before any other will do

function toChoices(task, random, many, room) {
    const sum = task.input !== 'choice';
    const wrong = sum ? nearMisses(task.question, task.answer, random, many - 1) : shuffled(random, [...task.choices, ...(task.more ?? [])].filter((each) => each !== task.answer)); // more: further wrong answers a language task may bring
    const fit = Math.min(many, gatesFor([task.answer, ...wrong], room));
    return { ...task, question: sum ? asked(task.question) : task.question, input: 'choice', choices: shuffled(random, [task.answer, ...wrong.slice(0, fit - 1)]), of: task }; // of: as the engine made it
}

/** What the dragon says about the right answer: the sum with its result, the gap filled, or the answer itself. */
export function solutionOf({ question, answer, sparks, makes }) {
    if (makes) return `${sparks} ${answer} = ${makes}. Das ist am meisten.`;
    if (question.includes('= ?') || question.includes('? =')) return `${question.replace('?', answer)}.`;
    const gap = question.split('  ').at(-1).replace(/ \([^)]*\)$/, ''); // without "Was passt?" and without the hint behind it
    if (!gap.includes('___')) return EMBER_TEXT.solution(answer);
    return gap.replace('___', answer).replace(/([^.!?])$/, '$1.');
}

/**
 * The next gates. -> { question, gates: [texts], right: index, solution, why, chapter, task }; task: as the engine made it, for what comes after a miss (tasks/practice.js), null for the game's own question; chapter: of the exercise book (tasks/chapters.js); why: how one gets to the answer, where the task says it (tasks/why.js)
 * many: how many gates there shall be (games/how-many.js); fewer where a task has no more answers or they are long.
 * fresh: what came lately is not asked again so soon (games/fresh.js). closed: topics the class has not had yet. room: see gatesFor.
 * only: a chapter that was hard lately and comes back (tasks/practice.js), or null; left out where its tasks do not go through gates.
 */
export function newGates({ subject, grade, random, fresh = createFresh(), closed = [], many = GATES, room = 1, only = null }) {
    const recent = fresh.seen;
    const { more } = levelFor(grade);
    let task = null;
    if (!only && subject === 'math' && more && !closed.includes(MORE_NEEDS) && random() < MORE_SHARE) task = moreTask(random, more, Math.min(many, MORE_GATES), room, grade, closed);
    for (let tries = 0; !task && tries < REDRAWS; tries++) {
        const drawn = toChoices(newTask({ subject, grade, random, recent, closed, only: tries < AGAIN_DRAWS ? only : null }), random, many, room);
        if (isClear(drawn) && !SEVERAL_STEPS.includes(drawn.chapter)) task = drawn; // nothing that takes several steps while the spark runs
    }
    task ??= toChoices(newTask({ subject: 'math', grade: Math.min(grade, 2), random, recent, closed }), random, many, room);
    fresh.saw([taskKey(task)]);
    return {
        question: task.question, gates: task.choices, right: task.choices.indexOf(task.answer),
        solution: solutionOf(task), why: task.why ? whyText(task) : null, chapter: task.chapter, task: task.of ?? null,
    };
}
