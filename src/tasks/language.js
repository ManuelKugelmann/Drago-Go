// German, English and Italian tasks. The child taps one of three answers.
// The kinds are data (src/data/tasks/); which kinds a grade gets is in src/data/curriculum.js.
// Here are only the shapes: how a kind and one of its items become a task. Question texts are German
// because the player reads them.
// Where a kind has further wrong answers, the task names up to two of them in `more`: for games that offer four or five (src/games/how-many.js).
import { LANGUAGE_KINDS } from '../data/tasks/index.js';
import { CLOSED, MORE } from '../data/tasks/more.js';
import { HINTS, RULE_HINTS } from '../data/tasks/hints.js';
import { RULES } from '../data/tasks/rules.js';
import { MEANS, WHY } from '../data/tasks/why.js';
import { pick, shuffled, weighted } from './chance.js';
import { tapped } from './answers.js';
import { unlike } from './alike.js';
import { givesAway } from './help.js';
import { endings } from './notation.js';
import { articleTip, lastPartTip, pluralTip, syllablesTip } from './noun-why.js';
import { MATHS, classesFor, onSchool, wordsClass } from './school.js';
import { AT_IT, levelOf } from './topics.js';
import { isWords, unitId } from './units.js';
import { compoundTip, familyTip, numberTip } from './word-why.js';

const CHOICES = 3;

const inBand = (kind, grade) => (item) => { const [from, to] = classesFor(kind, item); return from <= grade && grade <= to; };
// The items a kind has for a grade, for `translate` list by list: every single task asks for them, so they are looked for once.
const bands = new Map();
onSchool(() => bands.clear());
function bandOf(kind, grade) {
    if (!bands.has(kind)) bands.set(kind, new Map());
    const grades = bands.get(kind);
    if (!grades.has(grade)) grades.set(grade, kind.lists ? kind.lists.map((list) => list.filter(inBand(kind, grade))) : kind.items.filter(inBand(kind, grade)));
    return grades.get(grade);
}
const filled = (question, item) => question.replace(/\{(\w+)\}/g, (_, field) => item[field]);
/** What is asked about an item: most say it as their kind does, some in their own way (src/data/tasks/turned.js). */
export const questionOf = (kind, item) => filled(item.asks ?? kind.question, item);

// Why the answer is the right one, for whoever has missed the task (task.why).
const whyOf = new Map(Object.entries(WHY).map(([id, why]) => [LANGUAGE_KINDS[id], why]));
const FIELD = { topic: 'en', italianTopic: 'it' };
const meansOf = new Map(Object.entries(MEANS).map(([id, words]) => [LANGUAGE_KINDS[id], new Map([
    ...Object.values(LANGUAGE_KINDS).flatMap((kind) => kind.lists?.flat() ?? []).reverse().map((word) => [word[FIELD[id]], word.de]), ...Object.entries(words)
])]));
const rules = Object.assign({}, ...Object.values(RULES));
const large = (word) => word[0].toUpperCase() + word.slice(1);
const numbersOf = new Map([LANGUAGE_KINDS.numberWord, LANGUAGE_KINDS.italianNumber].map((kind) => [kind, new Map(kind.items.filter(({ asks }) => !asks).map(({ word, forms }) => [Number(forms[0]), word]))]));
// What the lines about an answer are filled in with.
function factsOf(kind, item, answer) {
    const text = item.text ?? '';
    return {
        ...item, answer, means: meansOf.get(kind)?.get(text),
        get full() { return text.replace(answer.endsWith('’') ? '___ ' : '___', answer).replace(/ \([^)]*\)$/, ''); },
        get capital() { return text.replace(answer, large(answer)); },
        get plain() { return item.forms[1]; },
        get second() { return item.forms[2]; },
        get lastPart() { return lastPartTip(text); },
        get begins() { return item.series.split(',')[0]; },
        get gender() { return articleTip(text, answer); },
        get change() { return pluralTip(item.word, answer); },
        get clapped() { return syllablesTip(item.parts); },
        get joined() { return compoundTip(item.word, answer); },
        get family() { return familyTip(item.word, answer); },
        get made() { return item.said ? numberTip(item.said, Number(item.word), numbersOf.get(kind)) : numberTip(item.word, Number(answer), numbersOf.get(kind)); },
        get part() { return text.match(/\[(.+?)\]/)[1]; },
        get rule() { return filled(rules[item.rule], item); },
        get comma() { return text.replace(answer.replaceAll(',', ''), answer); }
    };
}
export function explained(kind, item, answer) {
    const why = item.why ?? whyOf.get(kind), line = typeof why === 'string' ? why : why?.[answer];
    return line && endings(filled(line, factsOf(kind, item, answer)));
}

const hintsOf = new Map(Object.entries(HINTS).map(([id, lines]) => [LANGUAGE_KINDS[id], lines]));
/** How to find the answer, for whoever has missed the task once (task.hint), or null. */
export function hinted(kind, item, answer) {
    const facts = factsOf(kind, item, answer), given = item.word ?? item.text ?? '';
    for (const line of [...(RULE_HINTS[item.rule] ? [RULE_HINTS[item.rule]] : []), ...(item.hint ? [item.hint] : hintsOf.get(kind) ?? [])]) {
        const hint = filled(line, facts).trim();
        if (hint && (kind.groups || !givesAway(hint.replaceAll(`„${given}“`, ''), answer))) return endings(hint);
    }
    return null;
}

// wrong: all there are, the three shown are made of the first two.
function dealt(random, question, right, wrong, why) {
    const task = tapped(random, question, right, wrong, why), more = [...new Set(wrong)].filter((each) => !task.choices.includes(each)).slice(0, 2);
    return more.length ? { ...task, more } : task;
}

const setOf = new Map(CLOSED.map((id) => { // of each kind its sets of answers (item.set, src/data/tasks/turned.js)
    const sets = new Map();
    for (const { set, forms } of LANGUAGE_KINDS[id].items) sets.set(set, [...new Set([...(sets.get(set) ?? []), ...forms])]);
    return [LANGUAGE_KINDS[id], sets];
}));
const listOf = new Map(Object.entries(MORE).map(([id, list]) => [LANGUAGE_KINDS[id], list]));

const withHint = (kind, item, right) => { const hint = hinted(kind, item, right); return hint ? { hint } : {}; };

// An item with `forms`: the right one first, then two wrong ones.
function fromForms(random, kind, items) {
    const item = pick(random, items);
    const [right, ...wrong] = item.forms;
    const others = setOf.has(kind) ? shuffled(random, setOf.get(kind).get(item.set).filter((each) => !item.forms.includes(each))) : listOf.get(kind)?.get(item.word ?? item.text) ?? [];
    const task = dealt(random, questionOf(kind, item), right, [...wrong, ...others], explained(kind, item, right));
    return { ...task, ...withHint(kind, item, right), ...(item.rule ? { rule: item.rule } : {}) };
}

// The items of one group, each group that has items being as likely as the others.
function evenly(random, kind, items) {
    const group = pick(random, kind.groups.filter((each) => items.some((item) => item.group === each)));
    return items.filter((item) => item.group === group);
}

// The other way round (kind.turned): the group is named, and one of three words belongs to it. The two beside it come out of two other groups, and neither belongs to this one as well.
function wordOfGroup(random, kind, items, item) {
    const foreign = shuffled(random, items.filter(({ group, also }) => group !== item.group && !also?.includes(item.group)));
    const wrong = [foreign[0], foreign.find(({ group }) => group !== foreign[0].group)], more = foreign.filter((each) => !wrong.includes(each));
    const task = dealt(random, filled(kind.turned, item), item.text, [...wrong, ...more].map(({ text }) => text)), said = (text) => meansOf.get(kind).get(text);
    const beside = task.choices.filter((text) => text !== item.text).map((text) => `${text} = ${said(text)}`);
    return { ...task, why: `${item.text} = ${said(item.text)}. Die anderen: ${beside.join(', ')}.`, hint: `Eins davon heißt auf Deutsch „${said(item.text)}“.` };
}

const SHAPES = {
    gap: { pool: bandOf, task: fromForms },
    pick: { pool: bandOf, task: fromForms },
    sort: {
        pool: bandOf,
        task(random, kind, items) {
            const item = pick(random, kind.even ? evenly(random, kind, items) : items);
            if (kind.turned && random() < HALF) return wordOfGroup(random, kind, items, item);
            const question = filled(kind.question, item), why = explained(kind, item, item.group);
            // a group that is right for this item, too (item.also), counts as right where all groups are shown,
            // and is never dealt as a wrong answer where only some are
            if (kind.groups.length <= CHOICES) return { question, answer: item.group, input: 'choice', choices: [...kind.groups], ...(item.also ? { also: item.also } : {}), why, ...withHint(kind, item, item.group) };
            const known = kind.groups.filter((group) => items.some((one) => one.group === group)); // a name that comes up in a later class is no answer yet
            const task = dealt(random, question, item.group, shuffled(random, (known.length < CHOICES ? kind.groups : known).filter((group) => group !== item.group && !item.also?.includes(group))), why);
            return { ...task, ...withHint(kind, item, item.group) };
        },
    },
    picture: {
        pool: (kind, grade, _, shown) => (shown ? bandOf(kind, grade).filter(({ picture }) => shown(picture)) : []),
        /** Two of these beside it: the words that look like it, and one or two that belong to other pictures, but never a word for a later class; a sentence about the picture has its own. */
        task(random, kind, items) {
            const item = pick(random, items), [right, ...like] = item.forms;
            const others = item.text ? [] : shuffled(random, kind.items.filter(({ word, beside, group, from }) => beside && (from ?? 1) <= (item.from ?? 1) && !item.forms.includes(word) && ![...group].some((one) => item.group.includes(one)))).slice(0, like.length ? 1 : 2);
            const means = others[0]?.german ? ` Die anderen: ${others.map(({ word, german }) => `${word} = ${german}`).join(', ')}.` : '';
            return { ...tapped(random, questionOf(kind, item), right, shuffled(random, [...like, ...others.map(({ word }) => word)]), explained(kind, item, right) + means), ...withHint(kind, item, right), picture: item.picture };
        },
    },
    translate: {
        // a list needs enough words for one right and two wrong answers
        pool: (kind, grade, isOpen) => bandOf(kind, grade).map((list) => (isOpen ? list.filter(isOpen) : list)).filter((list) => list.length >= CHOICES),
        task(random, kind, lists, isAsked) {
            const asked = isAsked ? lists.filter((list) => list.some(isAsked)) : lists, sizes = asked.map((list) => Math.min(isAsked ? list.filter(isAsked).length : list.length, MANY));
            const all = shuffled(random, asked[weighted(random, sizes)]), word = isAsked ? all.find(isAsked) : all[0], others = all.filter((one) => one !== word);
            // a word that is right for this one, too, is never a wrong answer
            const task = dealt(random, filled(kind.question, word), word[kind.field], unlike(word, others, kind.field).map((each) => each[kind.field]));
            const shown = task.choices.filter((text) => text !== task.answer).map((text) => `${text} = ${others.find((each) => each[kind.field] === text).de}`);
            return { ...task, word, why: `${task.answer} = ${word.de}. Die anderen: ${shown.join(', ')}.` };
        },
    },
};

const MANY = 60; // lists of so many words are asked equally often (nouns, verbs, adjectives), shorter ones less, or their few words would come again and again
const HALF = 0.5; // so often a word comes out of the chapter the child is at

// -> a task with input 'choice' and `chapter`, the id of what it belongs to (a kind of task, or a chapter of words), or null when the subject has no language tasks for this grade.
// closed (optional): topics and chapters of words the class has not had yet, and what it is at (src/tasks/topics.js, units.js).
// only (optional): { id, kind } of the one chapter that is asked; with `rule`: a task with this rule behind it (data/tasks/rules.js), where there is more than one.
// shown (optional): as for newTask.
export function languageTask(subject, grade, random, closed = [], only = null, shown = null) {
    const number = Math.round(Number(grade)) || 1;
    const level = subject === MATHS ? null : levelOf(subject, number, only ? [] : closed);
    if (!level) return null;
    const chapterOf = (id, word) => (isWords(id) ? unitId(subject, id, word) : `${subject}:${id}`);
    const isOpen = (id) => (closed.length ? (word) => chapterOf(id, word) === only?.id || !closed.includes(chapterOf(id, word)) : null); // null: every word is
    const isAtIt = (id) => (word) => (only ? chapterOf(id, word) === only.id : closed.includes(AT_IT + chapterOf(id, word)));
    const yearOf = (id, grade) => (isWords(id) && subject === 'english' ? wordsClass(grade) : grade);
    // a kind whose items are all outside this grade is not asked
    const wanted = only ? { [only.kind]: 1 } : level.kinds;
    const pools = new Map(Object.keys(wanted).map((id) => [id, SHAPES[LANGUAGE_KINDS[id].shape].pool(LANGUAGE_KINDS[id], yearOf(id, level.past.has(id) ? number - 1 : number), isOpen(id), shown)]));
    const kinds = Object.fromEntries(Object.entries(wanted).filter(([id]) => pools.get(id).length));
    if (!Object.keys(kinds).length) return null;
    const id = weighted(random, kinds), all = pools.get(id), alike = only?.rule ? all.filter((item) => item.rule === only.rule) : [], pool = alike.length > 1 ? alike : all, isAt = only || closed.some((one) => one.startsWith(AT_IT));
    const atIt = isWords(id) && isAt && pool.some((list) => list.some(isAtIt(id))) && (only || random() < HALF);
    const { word, ...task } = SHAPES[LANGUAGE_KINDS[id].shape].task(random, LANGUAGE_KINDS[id], pool, atIt ? isAtIt(id) : null);
    return { ...task, chapter: chapterOf(id, word) };
}

/** The pictures the tasks of a subject may ask about in a grade: names under public/art/. */
export const picturesFor = (subject, grade) => Object.keys((subject === MATHS ? null : levelOf(subject, Math.round(Number(grade)) || 1))?.kinds ?? {})
    .map((id) => LANGUAGE_KINDS[id]).filter(({ shape }) => shape === 'picture').flatMap(({ items }) => items.map(({ picture }) => picture));
