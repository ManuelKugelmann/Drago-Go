// "Drachenflug": which question stands over the course, what its gates show (two to five of them, not always three), how long
// the child has, and when a race is won. The questions come from the task engine; here they are only made fit for gates.
// Pure: chance comes from the injected `random`.
import { SEVERAL_STEPS } from '../../data/curriculum.js';
import { newTask, taskKey } from '../../tasks/tasks.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { ambiguous } from '../../tasks/oneRight.js';
import { asked, questionText, whyText } from '../../tasks/question.js';
import { createFresh } from '../fresh.js';
import { othersInQuestion } from '../in-question.js';
import { toRead } from '../../pause.js';
import { howMany, MOST } from '../how-many.js';

/**
 * A gate's question as it is written on the sign over the boards. What is asked and the sentence it is about (two spaces between them in the data) have a
 * line each where the sign has room for two; on a low sign what is asked is left out where the sentence has a gap, which says it by itself.
 */
export function signText(question, twoLines, chapter) {
    const parts = question.split(/ {2,}/);
    if (twoLines || parts.length < 2) return questionText({ input: 'choice', question, chapter });
    return questionText({ input: 'choice', question: parts.at(-1).includes('___') ? parts.at(-1) : parts.join(' '), chapter });
}

/** A gate's board holds two lines of this many characters; longer answers are not asked here. */
export const BOARD_LINE = 13;
/** With four boards side by side each is narrow: one line of this many characters. With five: of SHORTEST_BOARD. */
export const SHORT_BOARD = 7, SHORTEST_BOARD = 5;
export const QUESTION_LENGTH = 72;
/** How many gates fit side by side in a window so wide (css px): a narrow board still holds its few characters in letters of 14 px and more. */
export const gatesAcross = (width) => Math.max(3, Math.min(MOST, Math.floor(width / 72)));

// think: seconds from the question to its gates; perSign: more for every character there is to read beyond a
// short sum. With `needed` of `gates` a child who guesses wins one race in fifty with three gates each; where the gates
// vary, only so many questions have just two gates that it stays under BLIND.
// longestSum: a longer maths question is a word problem; reading it and working it out takes more time than the way to the
// gates, so it is not asked in flight.
const LEVELS = [
    { from: 1, gates: 8, needed: 6, think: 7.4, perSign: 0.03, pace: 0.86, longestSum: 48 },
    { from: 3, gates: 8, needed: 6, think: 6.9, perSign: 0.025, pace: 0.95, longestSum: 48 },
    { from: 5, gates: 10, needed: 7, think: 4.6, perSign: 0.02, pace: 1.05 },
];
const READ_FREE = 12, LONGEST = 8.6, PER_BOARD = 0.4; // PER_BOARD: seconds more for every board beyond three
const BLIND = 0.03;

export const levelFor = (grade) => LEVELS.findLast((level) => level.from <= (Math.round(Number(grade)) || 1)) ?? LEVELS[0];

/** Seconds the child gets for a question, reading included. */
export function thinkSeconds(gate, grade) {
    const { think, perSign } = levelFor(grade);
    const signs = gate.question.length + gate.choices.join('').length;
    return Math.min(LONGEST, think + Math.max(0, signs - READ_FREE) * perSign + Math.max(0, gate.choices.length - 3) * PER_BOARD);
}

// ---- which questions fit the gates ----

/** The lines of a board: broken at spaces only, so no word is ever cut. null when it does not fit. */
export function boardLines(text) {
    if (text.length <= BOARD_LINE) return [text];
    const words = text.split(' ');
    let best = null;
    for (let i = 1; i < words.length; i++) {
        const lines = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
        const longest = Math.max(lines[0].length, lines[1].length);
        if (longest <= BOARD_LINE && (!best || longest < best.longest)) best = { lines, longest };
    }
    return best?.lines ?? null;
}

const fits = (gate, longest) => gate.question.length <= longest && gate.choices.every(boardLines) && !ambiguous(gate);

// ---- a typed sum becomes numbers on boards ----

// Numbers a child gets by a typical slip: the neighbour in the times table, one or ten too many. far: more of them, for more than three gates.
function nearby(question, answer, far) {
    const table = /^(\d+) · (\d+)$/.exec(question);
    if (table) {
        const [a, b] = [Number(table[1]), Number(table[2])];
        const step = a >= 10 && a % 10 === 0 ? 10 : 1, other = b >= 10 && b % 10 === 0 ? 10 : 1;
        return [answer + a * other, answer - a * other, answer + b * step, answer - b * step, answer + 2 * a * other, answer - 2 * a * other, ...(far ? [answer + 2 * b * step, answer - 2 * b * step] : [])];
    }
    if (answer > 20) return [answer + 1, answer - 1, answer + 10, answer - 10, answer + 2, answer - 2, ...(far ? [answer + 20, answer - 20] : [])];
    return [answer + 1, answer - 1, answer + 2, answer - 2, answer + 3, answer - 3, ...(far ? [answer + 4, answer - 4] : [])];
}

/** `many` wrong numbers (fewer where so many are not near), on either side of the right one or all on one side, so its place among them tells nothing. */
export function wrongNumbers(random, question, answer, many = 2) {
    const seen = shuffled(random, othersInQuestion(question, answer)).slice(0, 1); // where the answer itself can be read in the question, another number of it is on offer
    const all = [...new Set(nearby(question, answer, many > 2))].filter((each) => each >= 0 && each !== answer && !seen.includes(each));
    const below = shuffled(random, all.filter((each) => each < answer)), above = shuffled(random, all.filter((each) => each > answer));
    const rest = many - seen.length, wanted = integer(random, 0, rest);
    const low = below.slice(0, Math.max(wanted, rest - above.length));
    return [...seen, ...low, ...above.slice(0, rest - low.length), ...below.slice(low.length)].slice(0, many);
}

// many: answers wanted. A question of the task engine that comes with its answers has as many as it has: three, and up to two further wrong ones (`more`).
function toGate(random, task, many) {
    if (task.input !== 'number') return { question: task.question, answer: task.answer, choices: [...task.choices, ...(task.more ?? [])], also: task.also };
    const wrong = wrongNumbers(random, task.question, Number(task.answer), many - 1);
    return { question: asked(task.question), answer: task.answer, choices: [task.answer, ...wrong.map(String)] };
}

// The right answer and `many` - 1 of the wrong ones, in a new order.
function kept(random, { answer, choices }, many) {
    const left = shuffled(random, [answer, ...shuffled(random, choices.filter((each) => each !== answer)).slice(0, many - 1)]);
    return { choices: left, right: left.indexOf(answer) };
}

const DRAWS = 60, AGAIN_DRAWS = 8;
const READ_MOST = 5; // seconds the flight waits at most for the line after a wrong gate

// As many gates as the question can fill, `count` at most and three at least (two are chosen later, createGates):
// more than three only where every answer is short enough for boards so narrow.
function gated(random, gate, count) {
    const longest = Math.max(...gate.choices.map((each) => each.length)), fit = longest <= SHORTEST_BOARD ? MOST : longest <= SHORT_BOARD ? 4 : 3;
    return kept(random, gate, Math.min(gate.choices.length, Math.max(3, Math.min(count, fit)))); // always a new order: some tasks list their answers in a fixed one
}

/**
 * One question with its gates, or null when none of many draws fits (tests/games-race.test.mjs shows that this
 * does not happen). count: gates wanted, 3 to MOST. -> { question, answer, choices: [left … right], right: its place, task }
 * (createGates keeps of the task: why – how one gets to the answer, said after a wrong gate –, read: the seconds that line gets, and its chapter)
 * readable(gate): whether its answers can be read on the boards of this screen (race.js measures); a question whose answers cannot is not asked here.
 */
export function drawGate({ subject, grade, random, recent, closed, count = 3, only = null, readable = () => true }) {
    const longest = (subject === 'math' && levelFor(grade).longestSum) || QUESTION_LENGTH;
    for (let draw = 0; draw < DRAWS; draw++) {
        const task = newTask({ subject, grade, random, recent, closed, only: draw < AGAIN_DRAWS ? only : null }); // only: a chapter that comes back (tasks/practice.js), as long as its tasks may fit
        if (SEVERAL_STEPS.includes(task.chapter)) continue; // not worked out in flight
        const gate = toGate(random, task, Math.max(3, count));
        if (!fits(gate, longest)) continue;
        const drawn = { ...gate, ...gated(random, gate, count), task };
        if (readable({ ...drawn, chapter: task.chapter })) return drawn;
    }
    return null;
}

function tableGate(random, count) { // the way out when nothing fits
    const [a, b] = [pick(random, [2, 5, 10]), integer(random, 2, 9)];
    const gate = toGate(random, { question: `${a} · ${b}`, answer: String(a * b), input: 'number' }, Math.max(3, count));
    return { ...gate, ...gated(random, gate, count) };
}

/** counts: how many gates each question has. -> the chance to pass `needed` of them right by guessing alone. */
export function guessWins(counts, needed) {
    let row = [1]; // row[k]: the chance of k right so far
    for (const count of counts) {
        const next = new Array(row.length + 1).fill(0);
        row.forEach((chance, k) => { next[k] += chance * (1 - 1 / count); next[k + 1] += chance / count; });
        row = next;
    }
    return row.slice(needed).reduce((sum, chance) => sum + chance, 0);
}

/**
 * What a race keeps of a drawn gate: why – how one gets to the answer, said after a wrong gate –, read: the seconds that line gets, and its chapter. */
const keptOf = ({ question, answer, choices, right }, task) => {
    const why = task?.why ? whyText(task) : null;
    return { question, answer, choices, right, why, read: why ? Math.min(READ_MOST, toRead(why) / 1000) : 0, chapter: task?.chapter, task: task ?? null }; // task: as the engine made it, for what comes after a miss (tasks/practice.js)
};

/**
 * After a wrong gate: another question of the same chapter for the gate that comes next, with as many gates as that one has (its arches stand already),
 * or null where the chapter has none that fits. only: the chapter (tasks/chapters.js); like: the gate it takes the place of.
 */
export function gateAgain({ subject, grade, random, recent, closed, only, like, readable }) {
    for (let again = 0; again < 6; again++) {
        const gate = drawGate({ subject, grade, random, recent, closed, count: like.choices.length, only, readable });
        if (!gate || gate.task.chapter !== only.id) return null;
        if (gate.choices.length < like.choices.length || gate.question === like.question) continue;
        return keptOf(gate.choices.length > like.choices.length ? { ...gate, ...kept(random, gate, like.choices.length) } : gate, gate.task); // two arches: a question is drawn with three at least
    }
    return null;
}

/**
 * All questions of a race; none comes twice in a short while. most: gates side by side at most (gatesAcross), 3 to MOST.
 * How many each one has changes from question to question (how-many.js), as far as its answers allow.
 * again(): a chapter that was hard lately and comes back with this question (tasks/practice.js), or null.
 */
export function createGates({ subject, grade, random, closed, fresh = createFresh(), most = MOST, again = () => null, readable }) {
    const { gates: many, needed } = levelFor(grade), plan = howMany(random, many, Math.max(3, Math.min(MOST, most)));
    const gates = [];
    for (const count of plan) {
        let gate = null;
        const only = again();
        for (let twice = 0; twice < 6; twice++) {
            gate = drawGate({ subject, grade, random, recent: fresh.seen, closed, count, only, readable });
            if (!gate || !gates.some((each) => each.question === gate.question && each.answer === gate.answer)) break;
        }
        if (gate) fresh.saw([taskKey(gate.task)]);
        gates.push(keptOf(gate ?? tableGate(random, count), gate?.task));
    }
    // two gates are half a guess: of the questions meant to have two, only so many get them that guessing still wins no race
    plan.forEach((count, i) => {
        if (count !== 2) return;
        const counts = gates.map((gate, k) => (k === i ? 2 : gate.choices.length));
        if (guessWins(counts, needed) <= BLIND) gates[i] = { ...gates[i], ...kept(random, gates[i], 2) };
    });
    return gates;
}

// ---- winning ----

export const isWon = (good, grade) => good >= levelFor(grade).needed;

/** Right gates it takes to pass the first, second and third of the other dragons; past the third the race is won. */
export function passMarks(grade) {
    const { needed } = levelFor(grade);
    return [2, needed - 2, needed];
}

/** The place among four, 1 to 4. */
export const placeFor = (good, grade) => 4 - passMarks(grade).filter((mark) => good >= mark).length;
