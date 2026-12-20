// Picks a maths task for a grade from the table in src/data/curriculum.js.
import { MATHS_BY_GRADE, HIGHEST_GRADE } from '../data/curriculum.js';
import { weighted } from './chance.js';
import * as primary from './maths-primary.js';
import * as secondary from './maths-secondary.js';
import * as upper from './maths-upper.js';

const GENERATORS = { ...primary, ...secondary, ...upper };

// Callers may pass a number, a string from an input field, or nothing yet (before the grade is entered).
export function mathsLevel(grade) {
    const number = Math.round(Number(grade));
    const clamped = Math.min(Math.max(number || 1, 1), HIGHEST_GRADE);
    return MATHS_BY_GRADE.findLast((level) => level.from <= clamped);
}

export function mathsTask(grade, random) {
    const level = mathsLevel(grade);
    return GENERATORS[weighted(random, level.kinds)](random, level);
}
