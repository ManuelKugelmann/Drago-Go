// How often the child was right in every chapter of its school year (src/tasks/chapters.js), and which chapters of words are open. Pure; stored as `chapters`:
// { grade, right: { chapter id: number of right answers }, weak: what has to be practised (src/tasks/practice.js), facts: single sums that come back (src/tasks/facts.js), known: the times tables known by heart (src/tasks/known.js); those two stay in the next year, too }.
import { AT_IT } from '../tasks/topics.js';
import { FULL, openUnits } from '../tasks/chapters.js';
import { factsOf } from '../tasks/facts.js';
import { knownOf } from '../tasks/known.js';
import { weakOf } from '../tasks/practice.js';
import { unitsOf } from '../tasks/units.js';

/** The stored value made whole for this grade; every school year begins with empty lamps. */
export function chaptersState(stored, grade) {
    const facts = factsOf(stored?.facts), known = knownOf(stored?.known);
    if (stored?.grade !== grade || !stored.right || typeof stored.right !== 'object') return { grade, right: {}, weak: {}, facts, known };
    return { grade, right: Object.fromEntries(Object.entries(stored.right).filter(([, number]) => Number.isFinite(number) && number > 0)), weak: weakOf(stored.weak), facts, known };
}

/** The state after `many` right answers in a chapter. More than fill it are not counted. */
export const withRight = (state, id, many = 1) => ({ ...state, right: { ...state.right, [id]: Math.min(FULL, (state.right[id] ?? 0) + many) } });

/**
 * What the task engine is told about the words: the chapters of English that are not open yet, and with a + before it the one the child is at, the first that is not full.
 * gone: 0..1 of the school year. Italian begins in another year at every school, so all of its words are open.
 */
export function wordsForTasks({ grade, right }, gone) {
    return ['english', 'italian'].flatMap((subject) => {
        const units = unitsOf(subject, grade), open = subject === 'italian' ? units.length : openUnits(units, right, gone), at = units.slice(0, open).find(({ id }) => (right[id] ?? 0) < FULL);
        return [...units.slice(open).map(({ id }) => id), ...(at ? [AT_IT + at.id] : [])];
    });
}
