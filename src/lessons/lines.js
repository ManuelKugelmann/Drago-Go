// What stands on the pages of the exercise book (lessons.js): a line for every chapter of a subject, and what a chapter teaches. Pure.
import { MORE_WORDS } from '../data/english.js';
import { THEMES_ITALIAN } from '../data/italianThemes.js';
import { GROWING, GROWING_SUBJECT, HELP, OPENING_WORKS } from '../data/growing.js';
import { LESSONS } from '../data/lessons.js';
import { NATURE_CHAPTERS, NATURE_NAME, NATURE_SUBJECT, OLDER_FROM } from '../data/natureLessons.js';
import { READING, readingRows, readingSteps } from '../data/reading.js';
import { ADJECTIVES, NOUNS, VERBS } from '../data/words.js';
import { LAMPS, chaptersOf, lampsOf, readingChapter } from '../tasks/chapters.js';
import { pick, shuffled } from '../tasks/chance.js';
import { MOST, natureQuestion } from '../tasks/nature.js';
import { endings } from '../tasks/notation.js';
import { answeredText, explained, questionText, whyText } from '../tasks/question.js';
import { isAdult } from '../tasks/school.js';
import { taskKey } from '../tasks/tasks.js';
import { AT_IT } from '../tasks/topics.js';

/** How far a chapter is, in the words of the page. 'again': known from the years before, or words that were open earlier; 'weak': it had to be explained lately. */
export const SAYS = { full: 'geschafft', not: 'kommt noch', now: 'gerade dran', can: 'kann ich', again: 'zum Üben', weak: 'nochmal üben', read: 'zum Lesen', shut: 'öffnet sich mit einer Frage' };

function stateOf({ id, topic, words }, lamps, { stageOf, closed, isWeak }) {
    if (isWeak(id)) return 'weak';
    if (lamps === LAMPS) return 'full';
    if (topic) return stageOf(topic);
    if (!words) return 'again';
    return closed.includes(id) ? 'not' : closed.includes(AT_IT + id) ? 'now' : 'again';
}

/** rightIn(id): how often the child was right; stageOf(topic id): 'not', 'now', 'can'; closed: what the task engine leaves out; isWeak(id): tasks/practice.js. -> [{ chapter, lamps, state: a key of SAYS }]
 *  Reading comes first, all year long; what the class has not come to yet stands at the end. */
export function linesOf(subject, grade, { rightIn, ...told }) {
    const chapters = chaptersOf(subject, grade), reading = chapters.length ? readingChapter(subject, grade) : null;
    const lines = [...(reading ? [reading] : []), ...chapters].map((chapter) => {
        const lamps = lampsOf(rightIn(chapter.id));
        return { chapter, lamps, state: stateOf(chapter, lamps, told) };
    });
    return [...lines.filter(({ state }) => state !== 'not'), ...lines.filter(({ state }) => state === 'not')];
}

const FOR_CHILDREN = ['mine'];
/** The chapters on growing up (data/growing.js), at the end of the book about nature: only to be read, without lamps, and no dragon offers them. opened: the kinds this child has opened; without `from` a chapter is open, and for adults all are. As linesOf() */
export const quietLines = (grade, opened = []) => Object.entries(GROWING).filter(([kind, parts]) => parts[partOf(grade)] && !(isAdult() && FOR_CHILDREN.includes(kind)))
    .map(([kind, { name, from }]) => ({ chapter: { id: `${GROWING_SUBJECT}:${kind}`, subject: GROWING_SUBJECT, kind, name, topic: null, words: null }, lamps: null, state: from && !isAdult() && !opened.includes(kind) ? 'shut' : 'read' }));
export const isQuiet = (chapter) => chapter?.subject === GROWING_SUBJECT;
export const isReading = (chapter) => chapter?.kind === READING;
/** Its questions in another order every time. -> [{ question, answer, choices, why }] */
export const quietQuestions = ({ kind }, grade, random) => shuffled(random, GROWING[kind][partOf(grade)].asks).map(([question, answer, wrong, why]) => ({ question, answer, choices: shuffled(random, [answer, ...wrong]), why }));

/** The chapter a dragon would show next: what the class is at, with the fewest lamps; then what has to be shown once more. lines: of linesOf(). -> one of them, or null */
export function nextNew(lines) {
    const fewest = (list) => list.reduce((least, line) => (!least || line.lamps < least.lamps ? line : least), null);
    return ['now', 'weak', 'again', 'can'].reduce((found, state) => found ?? fewest(lines.filter((line) => line.state === state)), null);
}

const FIELD = { english: 'en', italian: 'it' };
const FIRST = [...NOUNS, ...VERBS, ...ADJECTIVES], byGerman = Object.fromEntries(Object.entries({ english: MORE_WORDS.flat(), italian: THEMES_ITALIAN.flatMap(({ words }) => words) }).map(([subject, later]) => [subject, new Map([...later, ...FIRST].map((word) => [word.de, word]))]));

/** The words of a chapter: [{ de, other: in its language }], none in a chapter that is no list of words. */
export const wordsOf = ({ subject, words }) => (words ?? []).map((de) => ({ de, other: byGerman[subject].get(de)[FIELD[subject]] }));

const partOf = (grade) => (grade < OLDER_FROM ? 'primary' : 'older');
/** The one question that opens it: about nature, of the class the chapter is first meant for or of the child's own if that is higher, with all its answers. seen: as in natureQuestion() */
export const openingQuestion = ({ kind }, grade, random, seen) => natureQuestion({ work: pick(random, OPENING_WORKS), grade: Math.max(grade, GROWING[kind].from), random, seen, least: MOST });
/** The steps in which a dragon explains it. */
export const stepsOf = ({ subject, kind }, grade) => (subject === GROWING_SUBJECT ? [...GROWING[kind][partOf(grade)].steps, ...HELP] : subject === NATURE_SUBJECT ? NATURE_CHAPTERS[kind][partOf(grade)] : kind === READING ? readingSteps(subject, grade) : (LESSONS[kind] ?? []).map((step) => explained(endings(step))));
/** What stands on the book about nature. */
export const natureName = (grade) => NATURE_NAME[partOf(grade)];

const EXAMPLES = 2, DRAWS = 12;

/** Two tasks of a chapter that are worked out. draw(): one of its tasks. -> [{ text, answer: where it does not stand in the text already, why, figure: how it looks, or null, picture, seen: what it asks about, or null }] */
export function examplesOf(draw) {
    const tasks = new Map();
    for (let n = 0; n < DRAWS && tasks.size < EXAMPLES; n++) { const task = draw(); tasks.set(taskKey(task), task); }
    return [...tasks.values()].map((task) => {
        const text = answeredText(task);
        return { text, answer: text === questionText(task) ? task.answer : '', why: whyText(task), figure: task.figure ?? null, picture: task.picture ?? null, seen: task.seen ?? null };
    });
}

/** The same for the chapter on reading: two short texts with a question about each. */
export const readExamples = ({ subject }, grade, random) => shuffled(random, readingRows(subject, grade)).slice(0, EXAMPLES)
    .map(({ text, ask, answer, at, why = `Das steht im ${at} Satz.` }) => ({ text: `${text} ${ask}`, answer, why, figure: null, picture: null, seen: null }));
