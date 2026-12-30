// Which classes a player can pick: those of its school (data/schools.js). Pure.
import { SCHOOLS } from '../data/schools.js';

export const GRADES = Array.from({ length: 13 }, (_, index) => index + 1);
const LAST_OF_PRIMARY = 4;

const FINGER = 48; // px: no line is lower than that
/** In how many columns so many lines stand on a page that has `high` px for them: one, in a low window more. */
export function columnsFor(many, high) {
    let columns = 1;
    while (columns < many && Math.ceil(many / columns) * FINGER > high) columns += 1;
    return columns;
}

// Anything that is not one of GRADES (old data, a broken entry) counts as "not chosen yet".
export function validGrade(value) {
    return GRADES.includes(value) ? value : null;
}

export const schoolOf = (id) => SCHOOLS.find((school) => school.id === id);

/** The id of the school a class belongs to: the stored one if it has this class, else (saves older than 30 Dec 2026 have no school) Grundschule or Gymnasium. */
export const schoolFor = (stored, grade) => (schoolOf(stored)?.classes.includes(grade) ? stored : grade <= LAST_OF_PRIMARY ? 'primary' : 'gymnasium');

/** What a class is called: "7. Klasse", or the level of an adult. */
export const className = (id, grade) => schoolOf(id)?.names?.[grade] ?? `${grade}. Klasse`;

/** Whether another class comes after this one: after the fourth it does at another school. */
export const goesOn = (id, grade) => !schoolOf(id).adult && (id === 'primary' || grade < schoolOf(id).classes.at(-1));
