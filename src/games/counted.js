// The exercise book (src/storage/chapters.js) hears of every answer in a game that belongs to one of its chapters: a right one counts there
// like one given to a dragon, a miss lets the dragons ask that chapter next. Once per answer, not per tap: the game sees to that.
import { emit } from '../events.js';
import { factIn } from '../tasks/facts.js';

/** chapter: null where the question belongs to none. right: at the first go. sum: as it is written ("56 : 7"), where a miss means that one sum: it comes back with a dragon, too (tasks/facts.js). */
export function answered(chapter, right, sum = '') {
    if (chapter) emit(right ? 'task:right' : 'task:missed', { chapter, fact: factIn(sum) });
}
