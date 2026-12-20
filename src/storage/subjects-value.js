// Which subjects a child learns. Pure rules: maths and German are always learned, the foreign languages
// are switches. Primary school 1–2 has no foreign language, so there is nothing to choose there.
export const SWITCHES = [
    { id: 'english', name: 'Englisch', defaultFromGrade: 3 },
    { id: 'italian', name: 'Italienisch', defaultFromGrade: null }, // off until the child switches it on
];
export const ALWAYS = ['math', 'german'];
export const CHOICE_FROM_GRADE = 3;

// What a dragon asks when the child does not learn its subject.
const INSTEAD = { english: 'math', italian: 'german' };

/** The switches as they stand when the child has not chosen: { english, italian }. */
export function defaultSubjects(grade) {
    const number = Math.round(Number(grade)) || 1;
    return Object.fromEntries(SWITCHES.map(({ id, defaultFromGrade }) => [id, defaultFromGrade !== null && number >= defaultFromGrade]));
}

/** The stored choice made whole: anything missing or broken (an old save) gets the default of the grade. */
export function subjectsFor(stored, grade) {
    const defaults = defaultSubjects(grade);
    const number = Math.round(Number(grade)) || 1;
    if (number < CHOICE_FROM_GRADE) return defaults;
    return Object.fromEntries(SWITCHES.map(({ id }) => [id, typeof stored?.[id] === 'boolean' ? stored[id] : defaults[id]]));
}

/** The subject a dragon of `subject` asks: its own when the child learns it, otherwise maths or German. */
export function askedSubject(subject, subjects) {
    if (!(subject in INSTEAD) || subjects?.[subject] === true) return subject;
    return INSTEAD[subject];
}
