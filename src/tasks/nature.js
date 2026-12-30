// The question that belongs to a work in the garden. Pure: all chance comes from the injected `random`.
import { NATURE, bandsOf } from '../data/nature.js';
import { NATURE_CHAPTERS, NATURE_SUBJECT } from '../data/natureLessons.js';
import { integer, pick, shuffled } from './chance.js';
import { chaptersOf } from './chapters.js';

export const LEAST = 2, MOST = 4;
const REMEMBERED = 40;

const chapterOf = new Map(Object.entries(NATURE_CHAPTERS).flatMap(([kind, { works }]) => works.map((work) => [work, `${NATURE_SUBJECT}:${kind}`])));
const bandOf = (work, grade) => Object.entries(bandsOf(work)).findLast(([, [from]], index) => !index || grade >= from)[0];

/** work: a list of NATURE; seen: questions asked lately, the latest last; it is written on; least: so many answers at least.
 *  -> { question, answer, choices, why, chapter: of the exercise book (chapters.js) }  two to four answers, mixed */
export function natureQuestion({ work, grade, random, seen = [], least = LEAST }) {
    const all = NATURE[work][bandOf(work, grade)], fresh = all.filter(([question]) => !seen.includes(question));
    const [question, answer, wrong, why] = fresh.length ? pick(random, fresh) : all.toSorted((a, b) => seen.lastIndexOf(a[0]) - seen.lastIndexOf(b[0]))[0];
    seen.push(question);
    seen.splice(0, seen.length - REMEMBERED);
    const most = Math.min(MOST, wrong.length + 1), many = integer(random, Math.min(least, most), most);
    return { question, answer, choices: shuffled(random, [answer, ...wrong.slice(0, many - 1)]), why, chapter: chapterOf.get(work) };
}

/** A chapter about nature with what newTask needs to draw a task of it. */
export const drawable = (chapter) => (chapter.subject === NATURE_SUBJECT ? { ...chapter, draw: (grade, random) => ({ input: 'choice', ...natureQuestion({ work: pick(random, NATURE_CHAPTERS[chapter.kind].works), grade, random }) }) } : chapter);
/** The chapter of that kind (data/natureLessons.js), ready to be drawn from: for what stands somewhere and makes a dragon ask. */
export const natureChapter = (kind) => drawable(chaptersOf(NATURE_SUBJECT).find((one) => one.kind === kind));
