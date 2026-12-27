// How far the class has come in the topics of the running school year: not yet, at it just now, or the child can do it. Pure rules; the day comes in as a number
// (days since some fixed day, local time), so nothing here reads the clock.
// Stored as `topics`: { grade, had: [topic ids], now: [those of them the class is at], asked: { id: day of the last "Noch nicht",
// or since when the class is at it }, next: day from
// which the next question may come, gifts: [ids that already brought a berry] }.
import { TOPIC_SAMPLES } from '../data/topicSamples.js';
import { AT_IT, topicsOf, MATHS } from '../tasks/topics.js';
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

/** A finished example of a topic, as this grade has it. */
export const sampleOf = (id, grade) => { const sample = TOPIC_SAMPLES[id]; return typeof sample === 'string' ? sample : sample?.[grade] ?? ''; };

/** A child who just entered the grade: nothing of it has come up yet. The first question waits a few days. */
export function freshTopics(grade, day) {
    return { grade, had: [], now: [], asked: {}, next: day + EVERY_DAYS, gifts: [] };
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
    const had = list(stored.had);
    return {
        grade,
        had,
        now: list(stored.now).filter((id) => had.includes(id)),
        asked: stored.asked && typeof stored.asked === 'object' ? { ...stored.asked } : {},
        next: Number.isFinite(stored.next) ? stored.next : day + EVERY_DAYS,
        gifts: list(stored.gifts),
    };
}

/** How much of the school year is over in a month (0: January): 0 when it begins in September, 1 in the last weeks and in the holidays after it. */
export const yearGone = (month) => Math.min(1, ((month + 4) % 12) / 10);

/** What to show a child who has said nothing yet: as many topics of every subject as a class has usually had by then, the last of them just now. It only has to put right what is wrong. */
export function usualBy(state, subjects, gone) {
    const had = [], now = [];
    for (const subject of learnedSubjects(subjects)) {
        const ids = topicsOf(subject, state.grade).map(({ id }) => id), count = Math.round(ids.length * gone);
        had.push(...ids.slice(0, count));
        if (count && gone < 1) now.push(ids[count - 1]);
    }
    return { ...state, had, now };
}

/** The ids the task engine must leave out: every topic of the grade that is not had, in all subjects. */
export function closedTopics(state) {
    return ALL_SUBJECTS.flatMap((subject) => topicsOf(subject, state.grade)).map(({ id }) => id).filter((id) => !state.had.includes(id));
}

/** What the task engine is told: the closed topics, and with a + before it what the class is at (tasks/topics.js). */
export const forTasks = (state) => [...closedTopics(state), ...state.now.map((id) => AT_IT + id)];

/** 'not': the class has not had it; 'now': it is at it; 'can': the child can do it. */
export const stageOf = ({ had, now }, id) => (now.includes(id) ? 'now' : had.includes(id) ? 'can' : 'not');
export const STAGES = ['not', 'now', 'can'];

/**
 * The topic to ask about today, or null: { ..., can: true when the question is whether it can do by now what the class was at }. One at a time, the subjects
 * taking turns; a topic that got "Noch nicht" rests for AGAIN_DAYS. A clock that was set back does not silence the questions for good.
 */
export function nextQuestion(state, subjects, day) {
    const waiting = state.next - day;
    if (waiting > 0 && waiting <= EVERY_DAYS) return null;
    const rested = (id) => !(id in state.asked) || day - state.asked[id] >= AGAIN_DAYS || day < state.asked[id];
    const those = (which) => learnedSubjects(subjects)
        .map((subject) => topicsOf(subject, state.grade).filter(({ id }) => which(id) && rested(id)).map((topic) => ({ subject, ...topic })))
        .filter((list) => list.length);
    const atIt = those((id) => state.now.includes(id));
    if (atIt.length) return { ...atIt[0][0], can: true };
    const bySubject = those((id) => !state.had.includes(id));
    if (!bySubject.length) return null;
    // never asked before the ones that were declined; among equals the subject that has waited longest
    const fresh = bySubject.filter((list) => !(list[0].id in state.asked));
    const turn = (fresh.length ? fresh : bySubject).map((list) => list[0]);
    const answered = new Set([...Object.keys(state.asked), ...state.had]).size;
    return turn[answered % turn.length];
}

/** The state after an answer to a question of nextQuestion(). -> { state, gift: true when this "Ja" brings a berry } */
export function answered(state, { id, can = false }, yes, day) {
    const next = day + EVERY_DAYS, asked = { ...state.asked, [id]: day };
    if (!yes) return { state: { ...state, asked, next }, gift: false };
    if (can) {
        delete asked[id];
        return { state: { ...state, now: state.now.filter((one) => one !== id), asked, next }, gift: false };
    }
    const gift = !state.gifts.includes(id);
    return { state: { ...state, had: [...new Set([...state.had, id])], now: [...new Set([...state.now, id])], asked, next, gifts: gift ? [...state.gifts, id] : state.gifts }, gift };
}

/** The state after the list was changed: the listed topics are where `stages` ({ id: stage }) says, the rest stays. day: today. */
export function withStages(state, stages, day) {
    const rest = (list) => list.filter((id) => !(id in stages)), those = (...which) => Object.keys(stages).filter((id) => which.includes(stages[id]));
    const now = [...rest(state.now), ...those('now')], asked = { ...state.asked };
    for (const id of now) if (!state.now.includes(id) || !(id in asked)) asked[id] = day; // it is asked in some weeks whether the child can do it
    return { ...state, had: [...rest(state.had), ...those('now', 'can')], now, asked };
}
