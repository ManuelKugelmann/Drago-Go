// The question that belongs to a work in the garden. Pure: all chance comes from the injected `random`.
import { NATURE, bandsOf } from '../data/nature.js';
import { integer, pick, shuffled } from './chance.js';

export const LEAST = 2, MOST = 4;
const REMEMBERED = 40;

const bandOf = (work, grade) => Object.entries(bandsOf(work)).findLast(([, [from]], index) => !index || grade >= from)[0];

/** work: a list of NATURE; seen: questions asked lately, the latest last; it is written on.
 *  -> { question, answer, choices, why }  two to four answers, mixed */
export function natureQuestion({ work, grade, random, seen = [] }) {
    const all = NATURE[work][bandOf(work, grade)], fresh = all.filter(([question]) => !seen.includes(question));
    const [question, answer, wrong, why] = fresh.length ? pick(random, fresh) : all.toSorted((a, b) => seen.lastIndexOf(a[0]) - seen.lastIndexOf(b[0]))[0];
    seen.push(question);
    seen.splice(0, seen.length - REMEMBERED);
    const many = integer(random, LEAST, Math.min(MOST, wrong.length + 1));
    return { question, answer, choices: shuffled(random, [answer, ...wrong.slice(0, many - 1)]), why };
}
