// The exercise book (src/storage/chapters.js) hears of every answer in a game that belongs to one of its chapters: a right one counts there
// like one given to a dragon, a miss lets the dragons ask that chapter next. Once per answer, not per tap: the game sees to that.
import { emit } from '../events.js';

/** chapter: null where the question belongs to none. right: at the first go. */
export function answered(chapter, right) {
    if (chapter) emit(right ? 'task:right' : 'task:missed', { chapter });
}
