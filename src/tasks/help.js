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
export const fittingStep = (kind, { question, answer, seen }) => {
    const asks = `${seen ? `${[seen.kind, seen.step].filter(Boolean).join(' ')}: ` : ''}${question} | ${answer}`;
    return FITTING_STEPS[kind].find(([says]) => says.test(asks))?.[1];
};

/** What helps whoever has missed this maths task once: its own line (task.hint, or that of its kind), a step of its lesson, or how one begins; null where all of them name the answer. */
export function stepHelp(kind, task) {
    const own = task.hint ?? MATHS_HINTS[kind]?.find(([asks]) => asks.test(task.question))?.[1], steps = LESSONS[kind] ?? [];
    const fitting = FITTING_STEPS[kind] ? [steps[fittingStep(kind, task)]] : steps, line = [own, ...(own ? [] : fitting)].find((one) => one && !givesAway(one, task.answer));
    return line ? endings(line) : firstStep(task.why, task);
}

const ORDINAL = / [a-zäöüß]+ \d+\.$/; // "die 3. Wurzel": no end of a sentence
const STEPS = [/^.*?[.?!](?=[ \n])/, /^.*? = .*?(?=, .* = )/, /^.*?(?=, (?:dann|die Hälfte) )/]; // what comes first: a sentence, a sum, a way up to the next round number
const SUM = /^(.*) = (−?[\d\s]*\d(?:,\d+)?)(\s[^\s\d.]+)?\.?$/, COUNTED = /^([^=]*): (?:\d+, )*\d+\.$/; // "3 · 5 km = 15 km.", "Zähle von 8 zurück: 7, 6."
const plain = (text) => text.replace(/\s/g, '');

/** Would this step tell the answer? A number that stands in the question, too, may be reckoned with: only the end of a sum counts then. */
export function tells(line, { question, answer }) {
    const [, before, end, unit = ''] = SUM.exec(line) ?? [];
    if (!before || !givesAway(question, answer)) return givesAway(line, answer);
    return [end, end + unit].some((result) => plain(result) === plain(answer));
}

/** "14 − 7 = 7" -> "14 − 7 = ?", or null where it is no sum or the question shows it itself. */
function openSum(line, question) {
    const [, before, , unit = ''] = SUM.exec(line) ?? [];
    return before && !plain(question).includes(plain(before)) ? `${before} = ?${unit}` : null;
}

/** What helps out of how a sum is worked out: its first step where more follow, with a "?" for a number that is the answer, too; else all of it but the answer. null: nothing of it does. */
export function firstStep(how, task) {
    if (!how) return null;
    const free = (line) => (line && !tells(line, task) ? line : null), step = STEPS.map((begins) => begins.exec(how)?.[0]).find((one) => one && !ORDINAL.test(one));
    if (step) return (free(step) ?? free(openSum(step, task.question)))?.replace(/[^.?!€]$/, '$&.') ?? null;
    const last = `: ${task.answer}.`, counting = COUNTED.exec(how)?.[1] ?? (how.endsWith(last) ? how.slice(0, -last.length) : null);
    return free(how) ?? (counting ? free(`${counting}.`) : free(openSum(how, task.question)));
}
