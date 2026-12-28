// The chapters of the school year on the device: every right answer, wherever a dragon has asked, lights the lamps of its chapter. Shown in the exercise book (src/lessons/).
import { load, save } from './storage.js';
import { chaptersState, withRight, wordsForTasks } from './chapters-value.js';
import { yearGone } from './topics-value.js';
import { topicDone } from './topics.js';
import { practice, setClosedWords } from './learned.js';
import { GAME_CHAPTERS, GAME_RIGHT } from '../data/lessons.js';
import { on } from '../events.js';
import { FULL, chaptersOf } from '../tasks/chapters.js';

const KEY = 'chapters';
let state = null;

const tell = () => setClosedWords(wordsForTasks(state, yearGone(new Date().getMonth())));

const store = () => save(KEY, state).catch((error) => console.warn(error));

/** Loads what this child has done in its grade. */
export async function ensureChapters(grade) {
    state = chaptersState(await load(KEY, null), grade);
    practice.keep(state.weak, (weak) => { state = { ...state, weak }; store(); });
    tell();
}

/** How often the child was right in a chapter, at most FULL. */
export const rightIn = (id) => state?.right[id] ?? 0;

function count(id, many) {
    const before = rightIn(id);
    if (!state || !id || before >= FULL) return;
    state = withRight(state, id, many);
    store();
    if (rightIn(id) < FULL) return;
    tell(); // the next words are open
    const { topic } = chaptersOf(id.split(':')[0], state.grade).find((chapter) => chapter.id === id) ?? {};
    if (topic) topicDone(topic).catch((error) => console.warn(error));
}

on('task:right', ({ chapter }) => count(chapter, 1));
on('game:won', ({ game }) => { const id = GAME_CHAPTERS[game]; if (id && state && chaptersOf(id.split(':')[0], state.grade).some((chapter) => chapter.id === id)) count(id, GAME_RIGHT); });
