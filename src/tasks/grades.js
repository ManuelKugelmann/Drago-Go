// Which arithmetic a grade (Jahrgangsstufe) gets. Draft after LehrplanPLUS Bayern, Mathematik:
// grade 1 counts to 20, grade 2 to 100 and starts the times tables, from grade 3 on to 1000.
// The owner's brief stops at 1000, so higher grades stay on the top row for now.
export const ARITHMETIC_LEVELS = [
    { from: 1, max: 20, kinds: ['plus', 'minus'] },
    { from: 2, max: 100, kinds: ['plus', 'minus', 'times'] },
    { from: 3, max: 1000, kinds: ['plus', 'minus', 'times'] },
];

export const HIGHEST_GRADE = 13;

// Callers may pass a number, a string from an input field, or nothing yet (before the grade is entered).
export function arithmeticLevel(grade) {
    const number = Math.round(Number(grade));
    const clamped = Math.min(Math.max(number || 1, 1), HIGHEST_GRADE);
    return ARITHMETIC_LEVELS.findLast((level) => level.from <= clamped);
}
