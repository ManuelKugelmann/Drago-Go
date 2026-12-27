// The child's age, and what follows from it. Pure; the day comes in as a number (days since some fixed day, local time).
// Stored as `age`: { years, day: when the child said it }. No date of birth: a year later it simply counts one more.
import { GRADES } from './grade-value.js';

export const AGES = Array.from({ length: 14 }, (_, index) => index + 5); // the last one stands for all who are older
const YEAR = 365;
const SCHOOL = 6; // in the first class one is as old as this, or a year older

/** How old the child is today; null: it was never asked, or what is stored is broken. */
export function ageOn(stored, day) {
    if (!AGES.includes(stored?.years) || !Number.isFinite(stored.day)) return null;
    return Math.min(AGES.at(-1), stored.years + Math.max(0, Math.floor((day - stored.day) / YEAR)));
}

/** The classes a child of this age is most often in, one or two of them, the lower one first. */
export const classesAt = (age) => {
    const likely = [age - SCHOOL, age - SCHOOL + 1].filter((grade) => GRADES.includes(grade));
    return likely.length ? likely : [age < SCHOOL ? GRADES[0] : GRADES.at(-1)];
};

/** The class by whose bedtime a child of this age goes to bed (care/bedtime.js). */
export const bedYearAt = (age) => Math.min(GRADES.length, Math.max(1, age - SCHOOL + 1));
