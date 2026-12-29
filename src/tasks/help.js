// What leads to an answer without naming it: the step of a lesson (data/lessons.js) that fits a task. Pure.
import { LESSONS } from '../data/lessons.js';
import { MATHS_HINTS } from '../data/tasks/hints.js';
import { FITTING_STEPS } from '../data/tasks/tips.js';
import { endings } from './notation.js';

const wordsIn = (text) => text.toLowerCase().split(/[^\p{L}\d’']+/u).filter(Boolean);
const LONG = 4; // letters: so long an answer is not hidden between hyphens either

/** Would this line tell the child the answer? */
export function givesAway(line, answer) {
    const said = wordsIn(line), asked = wordsIn(answer), letters = asked.join('');
    if (!asked.length) return line.includes(answer); // only a sign: < = >
    return asked.every((word) => said.includes(word)) || (letters.length >= LONG && said.join('').includes(letters));
}

/** The number of the step that helps with this task, or undefined: none does. */
export const fittingStep = (kind, { question, answer }) => FITTING_STEPS[kind].find(([says]) => says.test(`${question} | ${answer}`))?.[1];

/** What helps whoever has missed this maths task once: its own line (task.hint, or that of its kind) or a step of its lesson, or null where all of them name the answer. */
export function stepHelp(kind, task) {
    const own = task.hint ?? MATHS_HINTS[kind]?.find(([asks]) => asks.test(task.question))?.[1], steps = LESSONS[kind] ?? [];
    const fitting = FITTING_STEPS[kind] ? [steps[fittingStep(kind, task)]] : steps, line = [own, ...(own ? [] : fitting)].find((one) => one && !givesAway(one, task.answer));
    return line ? endings(line) : null;
}
