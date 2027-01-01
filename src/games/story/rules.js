// "Drachengeschichten", pure rules: a story is read page by page, and every page asks for something that stands in it. Chance comes in through `random`.
import { STORIES } from '../../data/stories.js';
import { shuffled } from '../../tasks/chance.js';
import { createFresh } from '../fresh.js';
import { howMany } from '../how-many.js';
import { BESTIARY } from './bestiary.js';

export const EACH = 2; // questions a page asks, of the three and more it has
export const NEEDED = 6; // of eight answered right at the first choice

/** The stories for a grade; where a subject has none for it, those of the nearest grade. */
export function storiesFor(subject, grade) {
    const all = STORIES[subject] && subject !== 'german' ? STORIES[subject] : [...STORIES.german, BESTIARY], number = Math.min(13, Math.max(1, Math.round(Number(grade)) || 1));
    const off = (story) => Math.max(0, story.from - number, number - story.to), least = Math.min(...all.map(off));
    return all.filter((story) => off(story) === least);
}

const SHORT = 14, ROWS = 3; // letters of an answer that shares its line with another; lines the page has for answers
const rows = (answers) => { const short = answers.filter((answer) => answer.length <= SHORT).length; return answers.length - short + Math.ceil(short / 2); };

/** `at` of a row as a list of sentence numbers. */
const places = (at) => (Array.isArray(at) ? at : [at]);

const wordsOf = (text) => text.toLowerCase().match(/[\p{L}\d]+/gu) ?? [];
/** Whether an answer can be found on a page: each of its words begins one of the page's ("drei Tage" in "Seit drei Tagen"). say: the sentences of the page. */
export function standsOn(say, answer) {
    const told = say.flatMap(wordsOf);
    return wordsOf(answer).every((word) => told.some((one) => one.startsWith(word)));
}

/** An ask of the data -> { ask, proof: [sentence], answers, right } or, where the sentence itself is tapped, { ask, proof, tap: true }.
 *  A wrong answer that can be found on the page is on offer before the others: else the one answer that stands there is the right one, and is found without reading the question. */
function question(random, say, [ask, at, right, wrong], many) {
    if (right === undefined) return { ask, proof: places(at), tap: true };
    const found = shuffled(random, wrong.filter((one) => standsOn(say, one))).slice(0, 1);
    const answers = [right, ...found, ...shuffled(random, wrong.filter((one) => !found.includes(one)))].slice(0, many);
    while (answers.length > 2 && rows(answers) > ROWS) answers.pop();
    return { ask, proof: places(at), right, answers: shuffled(random, answers) };
}

/** place: of the whole story, or a list with one for every page. -> { id, title, place, at, subject, pages: [{ say, asks }] }: another story than the last times, on every page other questions than the last time it was read. */
export function newRound({ subject, grade, random, fresh = createFresh() }) {
    const next = fresh.one(random, storiesFor(subject, grade), (one) => one.id), story = next.made?.(random, grade) ?? next, many = howMany(random, story.pages.length * EACH);
    const pages = story.pages.map((page, number) => {
        const rows = fresh.take(random, page.asks, EACH, (row) => `${story.id}:${row[0]}`);
        rows.sort((a, b) => places(a[1])[0] - places(b[1])[0]); // asked in the order it is told
        return { say: page.say, asks: rows.map((row, k) => question(random, page.say, row, many[number * EACH + k])) };
    });
    return { id: story.id, title: story.title, place: story.place, sky: story.sky, at: story.at, subject: STORIES[subject] ? subject : 'german', pages };
}

/** answer: the words of an answer, or the number of the tapped sentence. */
export const isRight = (question, answer) => (question.tap ? question.proof.includes(answer) : answer === question.right);
export const isWon = (right) => right >= NEEDED;
