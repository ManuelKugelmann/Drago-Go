// "Funkenfluss", pure rules of the gates: a task becomes two to five gates side by side, and exactly one of them is right.
// Tasks come from the task engine; what the river does with the gates is in sim.js.
import { SEVERAL_STEPS } from '../../data/curriculum.js';
import { newTask, taskKey } from '../../tasks/tasks.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { ambiguous } from '../../tasks/oneRight.js';
import { asked, grouped, whyText } from '../../tasks/question.js';
import { sumParts } from '../sum-parts.js';
import { createFresh } from '../fresh.js';
import { othersInQuestion } from '../in-question.js';
import { LEAST, MOST } from '../how-many.js';
import { chapterOf } from '../../tasks/chapters.js';
import { EMBER_BY_GRADE, EMBER_TEXT, MORE_NEEDS, SPARK_SORTS } from '../../data/ember.js';

export const GATES = 3; // answers a task of the task engine brings; sums get up to MOST numbers
export const LONGEST_ANSWER = 15; // letters that can be read on a gate on a phone 360 px wide
// The gates stand in one row across the river, so many of them make each one narrow, and an answer stands only where it can be read in the
// smallest writing (14 px, fit.js). The screen says how much room that is (signs: { rooms(many) -> px of writing on each gate, measure(line) -> px });
// without a screen it is taken as this: gates of one width as on a phone 360 px wide with the opening in the middle, every letter as wide as a digit.
const PLAIN = { rooms: (many) => Array(many).fill({ 2: 130, 3: 64, 4: 56, 5: 38 }[many]), measure: (line) => line.length * 8 };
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

const WORDS = /\p{L}{3}/u;
/**
 * The pieces of an answer that a gate never breaks: a word, a number with its unit ("1 550 g"), a sign with what follows it ("+ 64").
 * A gate writes them in one line or in two: "25 Gruppen" as the number over its word, "x² − 16x" over "+ 64".
 */
export function piecesOf(text) {
    if (WORDS.test(text)) return text.replace(/\u00a0(?=\p{L}{3})/gu, ' ').split(' ');
    return sumParts(text) ?? [text];
}

// px an answer takes across in the smallest writing: all in one line, or in two where that is narrower
function across(text, measure) {
    const pieces = piecesOf(text), line = (from, to) => measure(pieces.slice(from, to).join(' '));
    return Math.min(line(0), ...pieces.slice(1).map((_, cut) => Math.max(line(0, cut + 1), line(cut + 1))));
}

/**
 * The answers in the order of their gates, each on one it can be read on: as they come where that works, else the long ones on the wide gates.
 * null: they have no room on so many gates. written: an answer as its gate writes it.
 */
export function onGates(texts, random, signs = PLAIN, written = (text) => text) {
    const room = signs.rooms(texts.length), needs = new Map(texts.map((text) => [text, across(written(text), signs.measure)]));
    if (texts.every((text, gate) => needs.get(text) <= room[gate])) return texts;
    const gates = shuffled(random, room.map((_, gate) => gate)).sort((a, b) => room[b] - room[a]), placed = [];
    [...texts].sort((a, b) => needs.get(b) - needs.get(a)).forEach((text, place) => { placed[gates[place]] = text; });
    return placed.every((text, gate) => needs.get(text) <= room[gate]) ? placed : null;
}

/** How many of these answers can be read side by side, the first ones of them: so many gates there may be at most. */
export function gatesFor(texts, signs = PLAIN) {
    const steady = () => 0;
    for (let many = Math.min(MOST, texts.length); many > LEAST; many--) if (onGates(texts.slice(0, many), steady, signs)) return many;
    return LEAST;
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
    const seen = othersInQuestion(question, right); // one of them first, where the answer itself can be read in the question
    const wrong = [pick(random, seen.length ? seen : free([right + away, right - away], []))];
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
// The sums lie close to what the other gate makes, so the child has to work them out, and it is the best every second time: who always takes the largest sum
// is wrong as often as right (tests/games-guessing.test.mjs).
function moreTask(random, level, many, signs, grade, closed) {
    for (let tries = 0; tries < MORE_TRIES; tries++) {
        const other = otherGate(random, level, grade, closed);
        if (!other) return null;
        const { count, makes } = other, [least, largest] = level.plus, near = Math.max(2, Math.round(makes * 0.25));
        const sums = gatesFor([other.text, ...Array(many - 1).fill(`+ ${largest}`)], signs) - 1, above = random() < 0.5 ? 0 : integer(random, 1, sums);
        const over = someOf(random, Math.min(near, largest - (makes - count), MOST_SUM - makes), above), under = someOf(random, Math.min(near, makes - count - least), sums - above);
        if (!over || !under) continue;
        const gates = [{ text: other.text, makes }, ...[...over, ...under.map((by) => -by)].map((by) => ({ text: `+ ${makes + by - count}`, makes: makes + by }))];
        const best = gates.reduce((a, b) => (b.makes > a.makes ? b : a));
        const texts = shuffled(random, gates.map((gate) => gate.text));
        return { question: EMBER_TEXT.more(count), answer: best.text, choices: onGates(texts, random, signs) ?? texts, sparks: count, makes: best.makes, chapter: other.chapter };
    }
    return null;
}

// The answers of a task as gates: `many` of them, fewer where a task has no more or where they would be too narrow to read.
const AGAIN_DRAWS = 3; // so often a task of the chapter that comes back is drawn before any other will do

// null: an answer of the task is too long for any gate.
function toChoices(task, random, many, signs) {
    const sum = task.input !== 'choice';
    const wrong = sum ? nearMisses(task.question, task.answer, random, many - 1) : shuffled(random, [...task.choices, ...(task.more ?? [])].filter((each) => each !== task.answer)); // more: further wrong answers a language task may bring
    for (let fit = Math.min(many, wrong.length + 1); fit >= LEAST; fit--) {
        const choices = onGates(shuffled(random, [task.answer, ...wrong.slice(0, fit - 1)]), random, signs, (text) => grouped(task, text));
        if (choices) return { ...task, question: sum ? asked(task.question) : task.question, input: 'choice', choices, of: task }; // of: as the engine made it
    }
    return null;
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
 * fresh: what came lately is not asked again so soon (games/fresh.js). closed: topics the class has not had yet. signs: how much room the gates of this screen have, see PLAIN.
 * only: a chapter that was hard lately and comes back (tasks/practice.js), or null; left out where its tasks do not go through gates.
 */
export function newGates({ subject, grade, random, fresh = createFresh(), closed = [], many = GATES, signs = PLAIN, only = null }) {
    const recent = fresh.seen;
    const { more } = levelFor(grade);
    let task = null;
    if (!only && subject === 'math' && more && !closed.includes(MORE_NEEDS) && random() < MORE_SHARE) task = moreTask(random, more, Math.min(many, MORE_GATES), signs, grade, closed);
    for (let tries = 0; !task && tries < REDRAWS; tries++) {
        const drawn = toChoices(newTask({ subject, grade, random, recent, closed, only: tries < AGAIN_DRAWS ? only : null }), random, many, signs);
        if (drawn && isClear(drawn) && !SEVERAL_STEPS.includes(drawn.chapter)) task = drawn; // nothing that takes several steps while the spark runs
    }
    task ??= toChoices(newTask({ subject: 'math', grade: Math.min(grade, 2), random, recent, closed }), random, many, signs);
    fresh.saw([taskKey(task)]);
    return {
        question: task.question, gates: task.choices, right: task.choices.indexOf(task.answer),
        solution: solutionOf(task), why: task.why ? whyText(task) : null, chapter: task.chapter, task: task.of ?? null,
    };
}
