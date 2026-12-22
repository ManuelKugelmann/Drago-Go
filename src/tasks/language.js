// German, English and Italian tasks. The child taps one of three answers.
// The kinds are data (src/data/tasks/); which kinds a grade gets is in src/data/curriculum.js.
// Here are only the shapes: how a kind and one of its items become a task. Question texts are German
// because the player reads them.
import { LANGUAGE_KINDS } from '../data/tasks/index.js';
import { pick, shuffled, weighted } from './chance.js';
import { tapped } from './answers.js';
import { unlike } from './alike.js';
import { levelOf, MATHS } from './topics.js';

const LAST_GRADE = 13;
const CHOICES = 3;

const inBand = (grade) => (item) => (item.from ?? 1) <= grade && grade <= (item.to ?? LAST_GRADE);
const filled = (question, item) => question.replace(/\{(\w+)\}/g, (_, field) => item[field]);

// An item with `forms`: the right one first, then two wrong ones.
function fromForms(random, kind, items) {
    const item = pick(random, items);
    const [right, ...wrong] = item.forms;
    return tapped(random, filled(kind.question, item), right, wrong);
}

// The items of one group, each group that has items being as likely as the others.
function evenly(random, kind, items) {
    const group = pick(random, kind.groups.filter((each) => items.some((item) => item.group === each)));
    return items.filter((item) => item.group === group);
}

const SHAPES = {
    gap: { pool: (kind, grade) => kind.items.filter(inBand(grade)), task: fromForms },
    pick: { pool: (kind, grade) => kind.items.filter(inBand(grade)), task: fromForms },
    sort: {
        pool: (kind, grade) => kind.items.filter(inBand(grade)),
        task(random, kind, items) {
            const item = pick(random, kind.even ? evenly(random, kind, items) : items);
            const question = filled(kind.question, item);
            // a group that is right for this item, too (item.also), counts as right where all groups are shown,
            // and is never dealt as a wrong answer where only some are
            if (kind.groups.length <= CHOICES) return { question, answer: item.group, input: 'choice', choices: [...kind.groups], ...(item.also ? { also: item.also } : {}) };
            return tapped(random, question, item.group, shuffled(random, kind.groups.filter((group) => group !== item.group && !item.also?.includes(group))));
        },
    },
    translate: {
        // a list needs enough words for one right and two wrong answers
        pool: (kind, grade) => kind.lists.map((list) => list.filter(inBand(grade))).filter((list) => list.length >= CHOICES),
        task(random, kind, lists) {
            const [word, ...others] = shuffled(random, pick(random, lists));
            // a word that is right for this one, too, is never a wrong answer
            return tapped(random, filled(kind.question, word), word[kind.field], unlike(word, others, kind.field).map((each) => each[kind.field]));
        },
    },
};

// -> a task with input 'choice', or null when the subject has no language tasks for this grade.
// closed (optional): topics of this grade the class has not had yet (src/tasks/topics.js).
export function languageTask(subject, grade, random, closed) {
    const number = Math.round(Number(grade)) || 1;
    const level = subject === MATHS ? null : levelOf(subject, number, closed);
    if (!level) return null;
    // a kind whose items are all outside this grade is not asked
    const pools = new Map(Object.keys(level.kinds).map((id) => [id, SHAPES[LANGUAGE_KINDS[id].shape].pool(LANGUAGE_KINDS[id], level.past.has(id) ? number - 1 : number)]));
    const kinds = Object.fromEntries(Object.entries(level.kinds).filter(([id]) => pools.get(id).length));
    if (!Object.keys(kinds).length) return null;
    const id = weighted(random, kinds);
    return SHAPES[LANGUAGE_KINDS[id].shape].task(random, LANGUAGE_KINDS[id], pools.get(id));
}
