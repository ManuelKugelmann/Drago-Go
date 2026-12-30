// The chapters of the school year on the device: every right answer, wherever a dragon has asked, lights the lamps of its chapter. Shown in the exercise book (src/lessons/).
import { load, save } from './storage.js';
import { chaptersState, withRight, wordsForTasks } from './chapters-value.js';
import { goneNow } from './today.js';
import { topicDone } from './topics.js';
import { closed, practice, setClosedWords } from './learned.js';
import { GAME_CHAPTERS, GAME_RIGHT } from '../data/lessons.js';
import { emit, on } from '../events.js';
import { FULL, chapterOf } from '../tasks/chapters.js';
import { isAdult } from '../tasks/school.js';
import { dayOf } from '../quests/rules.js';

const KEY = 'chapters';
let state = null;

const tell = () => setClosedWords(wordsForTasks(state, isAdult() ? 1 : goneNow())); // no school year holds an adult back

const store = () => save(KEY, state).catch((error) => console.warn(error));

/** Loads what this child has done in its grade. */
export async function ensureChapters(grade) {
    state = chaptersState(await load(KEY, null), grade);
    practice.keep(state, (change) => { state = { ...state, ...change }; store(); });
    tell();
}

/** How often the child was right in a chapter, at most FULL. */
export const rightIn = (id) => state?.right[id] ?? 0;

function count(id, many) {
    const before = rightIn(id);
    if (!state || !id || before >= FULL) return;
    const chapter = chapterOf(id, state.grade);
    if (!chapter) return; // what is asked at a stall or in a game may be from an earlier year
    state = withRight(state, id, many);
    store();
    if (rightIn(id) < FULL) return;
    tell(); // the next words are open
    emit('chapter:full', { name: chapter.name });
    if (chapter.topic) topicDone(chapter.topic).catch((error) => console.warn(error));
}

on('task:right', ({ chapter }) => count(chapter, 1));
// a sum of a game that went wrong is practised with the dragons afterwards, like one of theirs (tasks/practice.js)
on('task:missed', ({ chapter: id, fact }) => {
    const chapter = state && chapterOf(id, state.grade), shut = closed();
    if (chapter && !shut.includes(id) && !shut.includes(chapter.topic)) practice.missedInGame(id, dayOf(Date.now()), fact);
});
on('game:won', ({ game }) => count(GAME_CHAPTERS[game], GAME_RIGHT));
