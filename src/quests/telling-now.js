// What the dragons have to tell right now, about the goals of the day and the exercise book. The newest news waits here until a dragon speaks next: after a task, at home or on the map.
import { on } from '../events.js';
import { GOAL_WORDS, QUESTS, QUEST_BERRIES } from '../data/quests.js';
import { TASK_TEXT } from '../data/taskWords.js';
import { callFor, newsOf, wishFor } from './telling.js';
import { questKeeper } from './watch.js';

const EVERY = 2; // of the times a dragon without a need of its own comes to the child it asks for a goal
let news = null, filled = [], came = 0; // filled: chapters of the exercise book that are full and have not been told of yet
on('quests:changed', (change) => { news = newsOf(change, QUESTS, GOAL_WORDS, QUEST_BERRIES) ?? news; });
on('chapter:full', ({ name }) => filled.push(name));

/** -> what has happened since it was last told, or null; it is told once */
export function goalNews() {
    if (filled.length) return TASK_TEXT.full(filled.shift());
    const words = news;
    news = null;
    return words;
}
/** What a dragon calls out about the goals, the turn-th time. -> words, or null */
export const goalCall = async (turn) => callFor((await questKeeper.view()).goals, turn, QUESTS, GOAL_WORDS);
/** A dragon that needs nothing itself has come. -> what it asks for, or null when it is not its turn */
export async function goalWish() {
    came += 1;
    return came % EVERY === 1 ? wishFor((await questKeeper.view()).goals, (came - 1) / EVERY, QUESTS, GOAL_WORDS) : null;
}
