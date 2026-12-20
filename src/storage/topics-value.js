// Which topics of the running school year the class has had. Pure rules; the day comes in as a number
// (days since some fixed day, local time), so nothing here reads the clock.
// Stored as `topics`: { grade, had: [topic ids], asked: { id: day of the last "Noch nicht" }, next: day from
// which the next question may come, gifts: [ids that already brought a berry] }.
import { topicsOf, MATHS } from '../tasks/topics.js';
import { SWITCHES } from './subjects-value.js';

/** Days between two questions. */
export const EVERY_DAYS = 3;
/** A topic answered with "Noch nicht" is asked again after this many days. */
export const AGAIN_DAYS = 14;

const ALL_SUBJECTS = [MATHS, 'german', ...SWITCHES.map(({ id }) => id)];
const learnedSubjects = (subjects) => ALL_SUBJECTS.filter((id) => subjects?.[id] !== false);

/** The topics of a grade in the subjects the child learns: [{ subject, id, sort, kind?, name }], subject by subject. */
export function topicsFor(grade, subjects) {
    return learnedSubjects(subjects).flatMap((subject) => topicsOf(subject, grade).map((topic) => ({ subject, ...topic })));
}

/** A child who just entered the grade: nothing of it has come up yet. The first question waits a few days. */
export function freshTopics(grade, day) {
    return { grade, had: [], asked: {}, next: day + EVERY_DAYS, gifts: [] };
}

/** A save from before topics existed keeps everything it was asked: the whole grade counts as had. */
export function allHad(grade, day) {
    const had = ALL_SUBJECTS.flatMap((subject) => topicsOf(subject, grade).map(({ id }) => id));
    return { ...freshTopics(grade, day), had };
}

/** The stored value made whole for this grade; anything stored for another grade starts fresh. */
export function topicsState(stored, grade, day) {
    if (stored?.grade !== grade) return freshTopics(grade, day);
    const list = (value) => (Array.isArray(value) ? value.filter((id) => typeof id === 'string') : []);
    return {
        grade,
        had: list(stored.had),
        asked: stored.asked && typeof stored.asked === 'object' ? { ...stored.asked } : {},
        next: Number.isFinite(stored.next) ? stored.next : day + EVERY_DAYS,
        gifts: list(stored.gifts),
    };
}

/** The ids the task engine must leave out: every topic of the grade that is not had, in all subjects. */
export function closedTopics(state) {
    return ALL_SUBJECTS.flatMap((subject) => topicsOf(subject, state.grade)).map(({ id }) => id).filter((id) => !state.had.includes(id));
}

/**
 * The topic to ask about today, or null. One at a time, the subjects taking turns; a topic that got
 * "Noch nicht" rests for AGAIN_DAYS. A clock that was set back does not silence the questions for good.
 */
export function nextQuestion(state, subjects, day) {
    const waiting = state.next - day;
    if (waiting > 0 && waiting <= EVERY_DAYS) return null;
    const rested = (id) => !(id in state.asked) || day - state.asked[id] >= AGAIN_DAYS || day < state.asked[id];
    const bySubject = learnedSubjects(subjects)
        .map((subject) => topicsOf(subject, state.grade).filter(({ id }) => !state.had.includes(id) && rested(id)).map((topic) => ({ subject, ...topic })))
        .filter((list) => list.length);
    if (!bySubject.length) return null;
    // never asked before the ones that were declined; among equals the subject that has waited longest
    const fresh = bySubject.filter((list) => !(list[0].id in state.asked));
    const turn = (fresh.length ? fresh : bySubject).map((list) => list[0]);
    const answered = Object.keys(state.asked).length + state.had.length;
    return turn[answered % turn.length];
}

/** The state after an answer. -> { state, gift: true when this "Ja" brings a berry } */
export function answered(state, id, yes, day) {
    const next = day + EVERY_DAYS;
    if (!yes) return { state: { ...state, asked: { ...state.asked, [id]: day }, next }, gift: false };
    const gift = !state.gifts.includes(id);
    const asked = { ...state.asked };
    delete asked[id];
    return { state: { ...state, had: [...new Set([...state.had, id])], asked, next, gifts: gift ? [...state.gifts, id] : state.gifts }, gift };
}

/** The state after the list was changed: `had` for the listed topics is exactly `on` (ids), the rest stays. */
export function withHad(state, listed, on) {
    const kept = state.had.filter((id) => !listed.includes(id));
    return { ...state, had: [...kept, ...listed.filter((id) => on.includes(id))] };
}
