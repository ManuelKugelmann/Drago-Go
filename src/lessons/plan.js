// How a lesson of the exercise book goes: a dragon shows it, and the child does every step of it. Three rounds: with all steps, with the questions alone, and one task all by itself.
// A chapter with a script of its own (scripts/) is taught by that; every other one out of its steps (data/lessons.js) and its own tasks, a chapter of words by its words. Pure.
import { hintOf } from '../tasks/figures.js';
import { entryOf } from '../tasks/entry.js';
import { fittingStep, givesAway, stepHelp } from '../tasks/help.js';
import { FITTING_STEPS } from '../data/tasks/tips.js';
import { LESSON_TEXT as TEXT } from '../data/lessonText.js';
import { explained, heldNumbers, questionText, whyText, withUnits } from '../tasks/question.js';
import { taskKey } from '../tasks/tasks.js';
import { pick, shuffled } from '../tasks/chance.js';

const DRAWS = 40, WORDS = 3, GAP = '_';

/** What one step of a lesson is, for the page (lesson.js):
 *  { say: the dragon's words, draw: { figure | seen, solved | picture | words } or null, given: what it is about, at the head of the page as long as that lasts, or null, above: lines that stand there already, line: { before, after, long, answer: already in its gap } or null, note: small below it, or null,
 *    ask: null (the child reads and goes on) or { answer, choices: or null, entry: how it is written (tasks/entry.js), help: said after the first miss, helped: drawn then, why: said after the second, solved: drawn with the answer }, alone: this one counts for the chapter } */
const made = ({ say, draw = null, given = null, above = [], line = null, note = null, ask = null, alone = false }) => ({ say: explained(say), draw, given: given && heldNumbers(explained(given)), above, line, note, ask, alone });

const LONG = 24, WIDE = 17; // letters of a question that is no sum any more; WIDE: of a line that only fits on the page in smaller letters
export const isWide = (text) => text.split('\n').some((line) => line.length > WIDE);
/** A short sum after a word and a colon goes to the next line as a whole. */
const atOnce = (text) => text.replace(/(?<=\p{L}: )\d[\d +·:=−]{3,14}_$/gmu, (sum) => sum.replaceAll(' ', '\u00a0'));
const cut = (text, long = isWide(text)) => { const [before, after = ''] = atOnce(text).split(GAP).map(withUnits); return { before, after, long }; };
const filled = (text, answer) => text.replace(GAP, answer);

function askOf(random, { answer, wrong = null, help, why, signs = null, helped = null, solved = null, places = 0 }) {
    const text = String(answer), entry = wrong ? null : entryOf({ input: 'choice', question: '', answer: text, choices: [text] });
    return { answer: text, choices: wrong ? shuffled(random, [text, ...wrong.map(String)]) : null, entry: entry && { ...entry, signs: signs ?? entry.signs, ...(places && { places }) }, help: help ? explained(help) : null, helped, why: why ? explained(why) : null, solved };
}

/** The steps of one round of a script. of: { steps: [{ say, draw, line: with a "_" where the answer goes, answer, wrong, help, why, signs, once: only in the first round, note }],
 *  keep: so many of the last lines stand beside a drawing, which needs the room }; a drawing stays until the next one */
function round(random, steps, given, keep = 2) {
    let draw = null;
    const above = [];
    return steps.map((step) => {
        if (step.draw !== undefined) draw = step.draw;
        const asks = step.answer !== undefined, one = made({ say: step.say, draw, given, above: draw ? above.slice(-keep) : [...above], line: step.line ? cut(step.line) : null, note: step.note, ask: asks ? askOf(random, step) : null });
        if (step.line) above.push(asks ? filled(step.line, step.answer) : step.line);
        return one;
    });
}

/** Every step with the drawing that stands there just then: some of the steps before it may be left out. */
function drawnAt(steps) {
    let now = null;
    return steps.map((step) => ({ ...step, draw: step.draw === undefined ? now : (now = step.draw) }));
}

const lastAsked = ({ steps }) => steps.findLast(({ answer }) => answer !== undefined), aloneOf = (one) => one.alone ?? lastAsked(one);
/** The last task is one the child has not just solved. -> 2: its line has stood there with the answer in it, 1: with another answer (often what is asked lies in the drawing beside it), 0: it is new, or about another sum at the head of the page */
function stoodThere(rounds, one) {
    const { line, answer, given = one.given } = aloneOf(one), asked = rounds.filter((each) => each.given === given).flatMap(({ steps }) => steps).filter((step) => step.answer !== undefined && step.line);
    return asked.some((step) => filled(step.line, step.answer) === filled(line, answer)) ? 2 : asked.some((step) => step.line === line) ? 1 : 0;
}

/** script(random, grade) -> { steps, given: the sum, function or equation all its steps are about (the last task has it too if it says something of its own), alone: { line, answer, wrong, draw: a drawing of its own, helped: what is drawn after a miss (else its own drawing, else the last one of the steps; null: none), … }, key: what tells it from another one } */
function taught(random, grade, script) {
    const rounds = [];
    let spare = null;
    for (let tries = 0; rounds.length < 3 && tries < DRAWS; tries++) {
        const one = script(random, grade);
        if (tries <= DRAWS / 2 && rounds.some(({ key }) => key === one.key)) continue;
        const stood = rounds.length < 2 ? 0 : stoodThere(rounds, one);
        if (!stood) rounds.push(one); else if (!spare || stood < spare.stood) spare = { one, stood };
    }
    const [first, second, last = spare.one] = rounds, asked = drawnAt(second.steps).filter(({ answer, once }) => answer !== undefined && !once), end = lastAsked(last), alone = aloneOf(last);
    asked[0] = { ...asked[0], say: `${TEXT.again} ${asked[0].say}` };
    return [...round(random, first.steps, first.given, first.keep), ...round(random, asked, second.given, second.keep), made({ say: alone.say ?? TEXT.alone, given: alone.given ?? (alone.say ? last.given : null), line: cut(alone.line), draw: alone.draw ?? null, ask: askOf(random, { ...alone, help: alone.help ?? end.help, helped: alone.helped !== undefined ? alone.helped : alone.draw ?? last.steps.findLast(({ draw }) => draw)?.draw ?? null }), alone: true })];
}

const drawOf = (task, solved) => (task.figure ? { figure: solved ? task.figure : hintOf(task.figure) } : task.seen ? { seen: task.seen, solved } : task.picture ? { picture: task.picture } : null);
/** A task as a line of the page: its gap where the "?" or the "___" stands, else behind it. */
function lineOf(task) {
    const text = questionText(task), long = text.length > LONG;
    if (text.includes('___')) return cut(text.replace('___', GAP), long);
    if (/(^|\s)\?/.test(text)) return cut(text.replace(/(^|\s)\?/, `$1${GAP}`), long);
    return cut(`${text}\n${GAP}`, long);
}
const helpFor = (kind, task, step) => {
    const line = [task.hint, step, task.figure ? null : stepHelp(kind, task)].find((one) => one && !givesAway(one, task.answer));
    return line ? whyText({ ...task, why: line }) : null;
};
const MOST = 3; // slabs there is room for
const fewer = ({ answer, choices }) => { const wrong = choices.filter((one) => one !== answer).slice(0, MOST - 1); return choices.filter((one) => one === answer || wrong.includes(one)); };
/** A task of the chapter for the child; step: what was just explained, said again after a miss if the answer is not in it. */
const asTask = (kind, task, { say, step = null, alone = false }) => made({
    say, line: lineOf(task), alone,
    draw: alone && task.figure ? null : drawOf(task, false),
    ask: { answer: task.answer, choices: task.entry ? null : fewer(task), entry: task.entry ?? null, help: helpFor(kind, task, step), helped: task.figure ? drawOf(task, false) : null, why: task.why ? whyText(task) : null, solved: drawOf(task, true) },
});

/** The same with other numbers, or with another word but the same rule. */
const sortOf = ({ question }) => question.replace(/\d+/g, '#');
const alike = (one, other) => (one.hint && one.hint === other.hint) || sortOf(one) === sortOf(other);

/** Out of the steps of its chapter and its own tasks: every step with an example, then one for the child, then one alone. deal(): a task of the chapter */
function shown(kind, steps, deal) {
    const used = new Set(), fits = FITTING_STEPS[kind] ? (task, n) => fittingStep(kind, task) === n : () => true;
    /** A task the step tells about (n: which one, null: any), at best of the same sort as `like`. */
    const next = (n, like = null) => {
        let found = null, best = -1;
        for (let tries = 0; tries < DRAWS && best < 2; tries++) {
            const task = deal(), good = used.has(taskKey(task)) ? -0.5 : n !== null && !fits(task, n) ? 0 : like && !alike(task, like) ? 1 : 2;
            if (good > best) [found, best] = [task, good];
        }
        used.add(taskKey(found));
        return found;
    };
    const parts = steps.flatMap((text, n) => {
        const example = next(n);
        return [
            made({ say: text, draw: drawOf(example, true), line: { ...lineOf(example), answer: example.answer }, note: example.figure || !example.why ? null : whyText(example) }),
            asTask(kind, next(n, example), { say: n ? TEXT.nowYou : TEXT.firstYou, step: text }),
        ];
    });
    return [...parts, ...(steps.length < 2 ? [asTask(kind, next(null), { say: TEXT.nowYou, step: steps[0] })] : []), asTask(kind, next(null), { say: TEXT.alone, alone: true })];
}

/** A chapter of words: three at a time, seen together, then asked one after the other; at the end from the other side. language: "Englisch" */
function named(random, words, language) {
    const known = shuffled(random, words).slice(0, 2 * WORDS), groups = [known.slice(0, WORDS), known.slice(WORDS)].filter((group) => group.length === WORDS);
    const parts = groups.flatMap((group) => [
        made({ say: TEXT.words, draw: { words: group.map(({ de, other }) => [de, other]) } }),
        ...shuffled(random, group).map(({ de, other }) => made({ say: TEXT.wordAsked(language), line: cut(`${de}\n${GAP}`), ask: { ...askOf(random, { answer: other, wrong: group.filter((one) => one.other !== other).map((one) => one.other) }), helped: { words: group.map((one) => [one.de, one.other]) }, help: TEXT.wordHelp } })),
    ]);
    const last = pick(random, known), others = shuffled(random, known.filter((one) => one.de !== last.de)).slice(0, 2);
    return [...parts, made({ say: TEXT.wordBack, line: cut(`${last.other}\n${GAP}`), ask: { ...askOf(random, { answer: last.de, wrong: others.map(({ de }) => de) }), helped: { words: [last, ...others].map(({ de, other }) => [de, other]) }, help: TEXT.wordHelp }, alone: true })];
}

/** The lessons of every chapter take turns. begun: any number, where their round begins. -> next(chapter id, its scripts, fresh: the child has not been right in this chapter yet, so its round begins with the first one, what it is all about) -> [the script] */
export function createTurns(begun) {
    const rounds = new Map(); // chapter id -> which one is next; where a round began stays, though the child is right in the chapter after its first lesson
    return (id, scripts, fresh) => {
        const next = rounds.get(id) ?? (fresh ? 0 : begun);
        rounds.set(id, next + 1);
        return scripts.slice(next % (scripts.length || 1)).slice(0, 1);
    };
}

/** The lesson of a chapter. scripts: those of its kind, or none; steps: of data/lessons.js; words: [{ de, other }] of a chapter of words; deal(): a task of the chapter. -> its steps, see made() */
export function lessonOf({ kind, grade, random, scripts = [], steps = [], words = [], language = '', deal }) {
    if (words.length >= WORDS) return named(random, words, language);
    if (scripts.length) return taught(random, grade, pick(random, scripts));
    return shown(kind, steps, deal);
}
