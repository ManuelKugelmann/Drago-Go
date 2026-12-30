// How far the class has come in the topics of the running school year: not yet, at it just now, or the child can do it. What the child has said counts; where it
// has said nothing, it is guessed by the time of the year (withGuess). Pure rules; the day comes in as a number (days since some fixed day, local time), so
// nothing here reads the clock.
// Stored as `topics`, only what the child has said: { grade, had: [topic ids], now: [those of them the class is at], asked: { id: day of the last "Noch nicht",
// or since when the class is at it }, said: { id: day the list was left at "noch nicht" }, next: day from
// which the next question may come, gifts: [ids that already brought a berry], ahead: by which share of the year the class is ahead of others, less than 0: behind them }.
import { GOES_ON, USUAL_FROM } from '../data/schoolYear.js';
import { TOPIC_SAMPLES } from '../data/topicSamples.js';
import { notYet, orderIn, samplesHere } from '../tasks/school.js';
import { AT_IT, topicsOf, MATHS } from '../tasks/topics.js';
import { GRADES } from './grade-value.js';
import { SWITCHES } from './subjects-value.js';

/** Days between two questions. */
export const EVERY_DAYS = 3;
/** A topic answered with "Noch nicht" is asked again after this many days. */
export const AGAIN_DAYS = 14;
/** A "Noch nicht" so many days old says nothing any more: whoever plays is asked long before that. */
export const OLD_DAYS = 60;
/** So long a class is at a topic, a share of the school year: about six weeks. */
const AT_IT_FOR = 0.15;
/** What goes on from the year before does so to the end of this one. */
const goesOn = ({ usual }) => usual === GOES_ON;
const atItUntil = (topic) => (goesOn(topic) ? 1 : Math.min(1, topic.usual + AT_IT_FOR));
/** The stage of a topic when so much of the year is over. */
export const stageAt = (topic, gone) => (topic.usual > gone ? 'not' : gone < atItUntil(topic) ? 'now' : 'can');

const ALL_SUBJECTS = [MATHS, 'german', ...SWITCHES.map(({ id }) => id)];
const learnedSubjects = (subjects) => ALL_SUBJECTS.filter((id) => subjects?.[id] !== false);

/** The topics of a subject in the order a class usually comes to them, each with the share of the school year at which it does: usual. */
function inTurn(subject, grade) {
    const order = subject === MATHS ? orderIn(grade) : null, place = ({ id }) => order.indexOf(id); // at another school than the Gymnasium
    const topics = order ? topicsOf(subject, grade).sort((a, b) => place(a) - place(b)) : topicsOf(subject, grade), from = order ? {} : USUAL_FROM[grade] ?? {}, spread = topics.filter(({ id, sort }) => sort !== 'items' && !(id in from));
    const usualOf = (topic) => from[topic.id] ?? (topic.sort === 'items' ? GOES_ON : (spread.indexOf(topic) + 0.5) / spread.length);
    return topics.map((topic) => ({ subject, ...topic, usual: usualOf(topic) })).sort((a, b) => a.usual - b.usual);
}

/** The topics of a grade in the subjects the child learns: [{ subject, id, sort, kind?, name, usual }], subject by subject. */
export const topicsFor = (grade, subjects) => learnedSubjects(subjects).flatMap((subject) => inTurn(subject, grade));

/** A finished example of a topic, as this grade has it. */
export const sampleOf = (id, grade) => { const sample = samplesHere()[id] ?? TOPIC_SAMPLES[id]; return typeof sample === 'string' ? sample : sample?.[grade] ?? ''; };

/** A child who just entered the grade: nothing of it has come up yet. The first question waits a few days. */
export function freshTopics(grade, day) {
    return { grade, had: [], now: [], asked: {}, said: {}, next: day + EVERY_DAYS, gifts: [] };
}

/** The stored value made whole for this grade; anything stored for another grade starts fresh. */
export function topicsState(stored, grade, day) {
    if (stored?.grade !== grade) return freshTopics(grade, day);
    const list = (value) => (Array.isArray(value) ? value.filter((id) => typeof id === 'string') : []), days = (value) => (value && typeof value === 'object' ? { ...value } : null);
    const had = list(stored.had);
    // Before there was `said` the list was shown to everybody but the first class, and what was left at "noch nicht" there was not stored as such: it still counts.
    const left = () => (grade === GRADES[0] ? {} : Object.fromEntries(ALL_SUBJECTS.flatMap((subject) => topicsOf(subject, grade)).filter(({ id }) => !had.includes(id)).map(({ id }) => [id, day])));
    return {
        grade,
        had,
        now: list(stored.now).filter((id) => had.includes(id)),
        asked: days(stored.asked) ?? {},
        said: days(stored.said) ?? left(),
        next: Number.isFinite(stored.next) ? stored.next : day + EVERY_DAYS,
        gifts: list(stored.gifts),
        ...(Number.isFinite(stored.ahead) && { ahead: stored.ahead }),
    };
}

/** How much of the school year is over on a day of a month (0: January): 0 when it begins in September, 1 in the last weeks and in the holidays after it. */
export const yearGone = (month, date = 1) => Math.min(1, ((month + 4) % 12 + (date - 1) / 31) / 10);

/** The school year a day lies in, by the year in which it began. */
export const schoolYear = (year, month) => (month >= 8 ? year : year - 1);

/**
 * What the game goes by: what the child has said, and where it has said nothing, or nothing for a long time, what a class has usually had by then. So it goes on with
 * the year by itself. gone: yearGone(); day: today. Never stored: the questions are about what was said.
 */
export function withGuess(state, gone, day) {
    const old = (id) => day - Math.max(state.asked[id] ?? -Infinity, state.said[id] ?? -Infinity) >= OLD_DAYS, ids = (topics) => topics.map(({ id }) => id);
    const here = Math.min(1, Math.max(0, gone + (state.ahead ?? 0)));
    const usual = topicsFor(state.grade).filter((topic) => stageAt(topic, here) !== 'not' && !state.had.includes(topic.id) && old(topic.id)), now = usual.filter((topic) => stageAt(topic, here) === 'now');
    return { ...state, had: [...state.had, ...ids(usual)], now: [...state.now, ...ids(now)] };
}

/** The ids the task engine must leave out: every topic of the grade that is not had, in all subjects, and what this school has later or never: a game may ask it by the class alone. */
export function closedTopics(state) {
    return ALL_SUBJECTS.flatMap((subject) => topicsOf(subject, state.grade)).map(({ id }) => id).filter((id) => !state.had.includes(id)).concat(notYet(state.grade));
}

/** What the task engine is told: the closed topics, and with a + before it what the class is at (tasks/topics.js), so there is more of it; not what goes on all year long. */
export function forTasks(state) {
    const steady = topicsFor(state.grade).filter(goesOn).map(({ id }) => id);
    return [...closedTopics(state), ...state.now.filter((id) => !steady.includes(id)).map((id) => AT_IT + id)];
}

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
        .map((subject) => inTurn(subject, state.grade).filter(({ id }) => which(id) && rested(id)))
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
    const now = [...rest(state.now), ...those('now')], asked = { ...state.asked }, said = { ...state.said, ...Object.fromEntries(those('not').map((id) => [id, day])) };
    for (const id of now) if (!state.now.includes(id) || !(id in asked)) asked[id] = day; // it is asked in some weeks whether the child can do it
    return { ...state, had: [...rest(state.had), ...those('now', 'can')], now, asked, said };
}

/** The same when the child has gone through the whole list: that is an answer to everything, so the next question waits as after any other. */
export const withList = (state, stages, day) => ({ ...withStages(state, stages, day), next: day + EVERY_DAYS });
