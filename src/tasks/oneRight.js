// For games in which exactly one of the answers shown may be right (gates to fly or steer through): a dragon that asks can
// explain a second right answer, a gate cannot. Pure.
import { LANGUAGE_KINDS } from '../data/tasks/index.js';
import { KINDS_WITH_OVERLAP } from '../data/tasks/overlap.js';
import { alike } from './alike.js';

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
