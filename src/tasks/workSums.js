// The sums at a thing that is being built in a valley: drawn out of data/workSums.js for the child's grade. Pure; chance comes from the injected `random`.
import { WORK_SUMS } from '../data/workSums.js';
import { shuffled } from './chance.js';
import { numbersOf, say } from './drawn.js';
import { reachOf, within } from './reach.js';

const COMMAS_FROM = 6; // the grade from which an answer may have a comma: from there on the board has the key, whether it is needed or not

/** A number and its unit stay on one line. */
const held = (words) => words.replace(/(\d) (?=(?:cm|m|kg|€|Uhr)(?![a-zäöüß]))/g, '$1\u00a0');

/** The rows of a thing for a grade: the highest there are, without the chapters the class has not had yet (closed). */
export function rowsFor(name, grade, closed = []) {
    const open = WORK_SUMS[name].filter(({ from, chapter }) => from <= grade && !closed.includes(chapter)), top = Math.max(...open.map(({ from }) => from));
    return open.length ? open.filter(({ from }) => from === top) : WORK_SUMS[name].filter(({ from }) => from === 1);
}

function taskOf({ draw, text, right, how, fits: allowed = () => true, chapter = null }, random, grade, closed) {
    const reach = reachOf(grade, closed), fits = (numbers) => allowed(numbers) && (grade > 1 || within(reach, numbers.a, right(numbers))); // in class 1 every row is a + b or a − b
    const numbers = numbersOf({ draw, fits }, random) ?? numbersOf({ draw }, random);
    const answer = say(right(numbers)), sum = how(numbers, say);
    return { input: 'choice', question: held(text(numbers, say)), answer, choices: [], entry: { between: ['', ''], numbers: [answer], signs: grade >= COMMAS_FROM ? [','] : [] }, hint: `${sum} = ?`, why: `${sum} = ${answer}`, chapter };
}

/** Draws one sum after the other, first each kind of the grade once: -> a function that gives the next task (tasks/tasks.js). */
export function createWorkSums({ name, grade, random, closed = [] }) {
    const rows = rowsFor(name, grade, closed);
    let left = [];
    return () => {
        if (!left.length) left = shuffled(random, rows);
        return taskOf(left.pop(), random, grade, closed);
    };
}
