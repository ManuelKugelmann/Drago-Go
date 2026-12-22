// "Drachenflug": which question stands over the course, what the three gates show, how long the child has, and
// when a race is won. The questions come from the task engine; here they are only made fit for three gates.
// Pure: chance comes from the injected `random`.
import { newTask, remembered } from '../../tasks/tasks.js';
import { integer, pick, shuffled } from '../../tasks/chance.js';
import { LANGUAGE_KINDS } from '../../data/tasks/index.js';
import { KINDS_WITH_OVERLAP } from '../../data/tasks/overlap.js';
import { alike } from '../../tasks/alike.js';

/** A gate's board holds two lines of this many characters; longer answers are not asked here. */
export const BOARD_LINE = 13;
export const QUESTION_LENGTH = 72;

// think: seconds from the question to its gates; perSign: more for every character there is to read beyond a
// short sum. With `needed` of `gates` a child who guesses wins about one race in fifty.
const LEVELS = [
    { from: 1, gates: 8, needed: 6, think: 7.4, perSign: 0.03, pace: 0.86 },
    { from: 3, gates: 8, needed: 6, think: 6.9, perSign: 0.025, pace: 0.95 },
    { from: 5, gates: 10, needed: 7, think: 4.6, perSign: 0.02, pace: 1.05 },
];
const READ_FREE = 12, LONGEST = 8.2;

export const levelFor = (grade) => LEVELS.findLast((level) => level.from <= (Math.round(Number(grade)) || 1)) ?? LEVELS[0];

/** Seconds the child gets for a question, reading included. */
export function thinkSeconds(gate, grade) {
    const { think, perSign } = levelFor(grade);
    const signs = gate.question.length + gate.choices.join('').length;
    return Math.min(LONGEST, think + Math.max(0, signs - READ_FREE) * perSign);
}

// ---- which questions fit three gates ----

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

const startOf = (kind) => LANGUAGE_KINDS[kind].question.split('{')[0];
const OVERLAPPING = KINDS_WITH_OVERLAP.map(startOf);

// The translation questions: how each is asked, and all words of its language. Which words can be taken for each
// other says src/tasks/alike.js, from the `also` of the word lists – the one place for it.
const LISTED = Object.values(LANGUAGE_KINDS).filter((kind) => kind.lists);
const TRANSLATIONS = [...new Set(LISTED.map((kind) => kind.question))].map((question) => {
    const { field } = LISTED.find((kind) => kind.question === question);
    return { ask: question.split('{de}'), field, words: LISTED.filter((kind) => kind.field === field).flatMap((kind) => kind.lists.flat()) };
});

/** True when two of the answers could be right for the question. */
export function ambiguous(task) {
    if (OVERLAPPING.some((start) => task.question.startsWith(start))) return true;
    if (task.also?.some((other) => task.choices.includes(other))) return true; // the task itself names a second right answer
    for (const { ask: [before, after], field, words } of TRANSLATIONS) {
        if (!task.question.startsWith(before) || !task.question.endsWith(after)) continue;
        const german = task.question.slice(before.length, -after.length);
        const asked = words.filter((word) => word.de === german);
        const wrong = words.filter((word) => word[field] !== task.answer && task.choices.includes(word[field]));
        if (asked.some((word) => wrong.some((other) => alike(word, other, field)))) return true;
    }
    return false;
}

const fits = (gate) => gate.question.length <= QUESTION_LENGTH && gate.choices.every(boardLines) && !ambiguous(gate);

// ---- a typed sum becomes three numbers ----

// Numbers a child gets by a typical slip: the neighbour in the times table, one or ten too many.
function nearby(question, answer) {
    const table = /^(\d+) · (\d+)$/.exec(question);
    if (table) {
        const [a, b] = [Number(table[1]), Number(table[2])];
        const step = a >= 10 && a % 10 === 0 ? 10 : 1, other = b >= 10 && b % 10 === 0 ? 10 : 1;
        return [answer + a * other, answer - a * other, answer + b * step, answer - b * step, answer + 2 * a * other, answer - 2 * a * other];
    }
    return answer > 20 ? [answer + 1, answer - 1, answer + 10, answer - 10, answer + 2, answer - 2] : [answer + 1, answer - 1, answer + 2, answer - 2, answer + 3, answer - 3];
}

/** Two wrong numbers, on either side of the right one or both on one side, so its place among them tells nothing. */
export function wrongNumbers(random, question, answer) {
    const all = [...new Set(nearby(question, answer))].filter((each) => each >= 0 && each !== answer);
    const below = shuffled(random, all.filter((each) => each < answer)), above = shuffled(random, all.filter((each) => each > answer));
    const wanted = integer(random, 0, 2);
    const low = below.slice(0, Math.max(wanted, 2 - above.length));
    return [...low, ...above.slice(0, 2 - low.length), ...below.slice(low.length)].slice(0, 2);
}

function toGate(random, task) {
    if (task.input !== 'number') return { question: task.question, answer: task.answer, choices: task.choices, also: task.also };
    const wrong = wrongNumbers(random, task.question, Number(task.answer));
    return { question: `${task.question} = ?`, answer: task.answer, choices: [task.answer, ...wrong.map(String)] };
}

const DRAWS = 60;

/**
 * One question with its three gates, or null when none of many draws fits (tests/games-race.test.mjs shows that this
 * does not happen). -> { question, answer, choices: [left, middle, right], right: 0..2, task }
 */
export function drawGate({ subject, grade, random, recent, closed }) {
    for (let draw = 0; draw < DRAWS; draw++) {
        const task = newTask({ subject, grade, random, recent, closed });
        const gate = toGate(random, task);
        if (!fits(gate)) continue;
        const choices = shuffled(random, gate.choices); // always anew: some tasks list their answers in a fixed order
        return { ...gate, choices, right: choices.indexOf(gate.answer), task };
    }
    return null;
}

function tableGate(random) { // the way out when nothing fits
    const [a, b] = [pick(random, [2, 5, 10]), integer(random, 2, 9)];
    const gate = toGate(random, { question: `${a} · ${b}`, answer: String(a * b), input: 'number' });
    const choices = shuffled(random, gate.choices);
    return { ...gate, choices, right: choices.indexOf(gate.answer) };
}

/** All questions of a race; none comes twice in a short while. */
export function createGates({ subject, grade, random, closed }) {
    const gates = [];
    let recent = [];
    for (let i = 0; i < levelFor(grade).gates; i++) {
        let gate = null;
        for (let again = 0; again < 6; again++) { // the engine remembers six tasks; a race asks more than that
            gate = drawGate({ subject, grade, random, recent, closed });
            if (!gate || !gates.some((each) => each.question === gate.question && each.answer === gate.answer)) break;
        }
        if (gate) recent = remembered(recent, gate.task);
        const { question, answer, choices, right } = gate ?? tableGate(random);
        gates.push({ question, answer, choices, right });
    }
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
